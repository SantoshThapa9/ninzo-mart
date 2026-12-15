"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSupabaseAuth } from "./AuthProvider";

const PENDING_KEY = "ninzo_pending_database_writes";

const ShoppingContext = createContext({
  cartItems: [],
  wishlistItems: [],
  addresses: [],
  loading: true,
  refreshShopping: async () => {},
  addToCart: async () => {},
  setCartQuantity: async () => {},
  removeCartItem: async () => {},
  clearCart: async () => {},
  toggleWishlist: async () => {},
  removeWishlistItem: async () => {},
  addAddress: async () => {},
  removeAddress: async () => {},
});

function readPendingWrites() {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(PENDING_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writePendingWrites(writes) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PENDING_KEY, JSON.stringify(writes));
}

function createTempId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function ShoppingProvider({ children }) {
  const { status } = useSupabaseAuth();
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const pendingRef = useRef(readPendingWrites());
  const flushingRef = useRef(false);

  const refreshShopping = useCallback(async () => {
    if (status !== "authenticated") {
      setCartItems([]);
      setWishlistItems([]);
      setAddresses([]);
      setLoading(false);
      return;
    }

    const [cartResponse, wishlistResponse, addressResponse] = await Promise.all([
      fetch("/api/cart", { cache: "no-store", credentials: "same-origin" }),
      fetch("/api/wishlist", { cache: "no-store", credentials: "same-origin" }),
      fetch("/api/addresses", { cache: "no-store", credentials: "same-origin" }),
    ]);

    if (!cartResponse.ok) throw new Error("Failed to load cart");
    if (!wishlistResponse.ok) throw new Error("Failed to load wishlist");
    if (!addressResponse.ok) throw new Error("Failed to load addresses");

    const [cartResult, wishlistResult, addressResult] = await Promise.all([
      cartResponse.json(),
      wishlistResponse.json(),
      addressResponse.json(),
    ]);
    setCartItems(cartResult.cart?.items || []);
    setWishlistItems(wishlistResult.wishlist?.items || []);
    setAddresses(addressResult.addresses || []);
    setLoading(false);
  }, [status]);

  const queueWrite = useCallback((operation) => {
    pendingRef.current = [...pendingRef.current, operation];
    writePendingWrites(pendingRef.current);
  }, []);

  const flushPendingWrites = useCallback(async () => {
    if (status !== "authenticated" || flushingRef.current) return;
    flushingRef.current = true;

    while (pendingRef.current.length > 0) {
      const operation = pendingRef.current[0];
      let response;

      try {
        if (operation.type === "cart-add") {
          response = await fetch("/api/cart", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              productId: operation.productId,
              quantity: operation.quantity,
            }),
          });
        } else if (operation.type === "cart-set") {
          response = await fetch("/api/cart", {
            method: "PUT",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              productId: operation.productId,
              quantity: operation.quantity,
            }),
          });
        } else if (operation.type === "cart-remove" || operation.type === "cart-clear") {
          const suffix =
            operation.type === "cart-remove"
              ? `?productId=${encodeURIComponent(operation.productId)}`
              : "";
          response = await fetch(`/api/cart${suffix}`, {
            method: "DELETE",
            credentials: "same-origin",
          });
        } else if (operation.type === "wishlist-add") {
          response = await fetch("/api/wishlist", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId: operation.productId }),
          });
        } else if (operation.type === "wishlist-remove") {
          response = await fetch(
            `/api/wishlist?productId=${encodeURIComponent(operation.productId)}`,
            { method: "DELETE", credentials: "same-origin" },
          );
        } else if (operation.type === "address-add") {
          response = await fetch("/api/addresses", {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(operation.address),
          });
        } else if (operation.type === "address-remove") {
          response = await fetch(
            `/api/addresses?addressId=${encodeURIComponent(operation.addressId)}`,
            { method: "DELETE", credentials: "same-origin" },
          );
        }

        if (!response || !response.ok) throw new Error("Database write failed");

        if (operation.type === "address-add") {
          const result = await response.json().catch(() => ({}));
          const savedId = result.address?.id;
          if (savedId) {
            setAddresses((current) =>
              current.map((address) =>
                address.id === operation.tempId
                  ? { ...address, id: savedId }
                  : address,
              ),
            );
            pendingRef.current = pendingRef.current.map((pending) =>
              pending.type === "address-remove" &&
              pending.addressId === operation.tempId
                ? { ...pending, addressId: savedId }
                : pending,
            );
          }
        }

        pendingRef.current = pendingRef.current.slice(1);
        writePendingWrites(pendingRef.current);
      } catch {
        await new Promise((resolve) => window.setTimeout(resolve, 1000));
        break;
      }
    }

    flushingRef.current = false;
    if (pendingRef.current.length === 0) {
      await refreshShopping();
    }
  }, [status, refreshShopping]);

  useEffect(() => {
    if (status === "loading") return;

    refreshShopping()
      .catch((error) => {
        console.error("Failed to refresh shopping data:", error);
        setLoading(false);
      })
      .finally(() => {
        flushPendingWrites();
      });
  }, [status, refreshShopping, flushPendingWrites]);

  const addToCart = useCallback(async (productOrId, quantity = 1) => {
    const product =
      typeof productOrId === "object"
        ? productOrId
        : { id: String(productOrId), _id: String(productOrId) };
    const productId = String(product.id || product._id);
    const normalizedQuantity = Number(quantity) || 1;

    setCartItems((current) => {
      const existing = current.find(
        (item) => String(item.id || item._id) === productId,
      );
      if (existing) {
        return current.map((item) =>
          String(item.id || item._id) === productId
            ? { ...item, quantity: Number(item.quantity || 0) + normalizedQuantity }
            : item,
        );
      }
      return [
        ...current,
        {
          ...product,
          id: productId,
          _id: productId,
          quantity: normalizedQuantity,
          inStock: true,
        },
      ];
    });

    queueWrite({
      type: "cart-add",
      productId,
      quantity: normalizedQuantity,
    });
    void flushPendingWrites();
  }, [flushPendingWrites, queueWrite]);

  const setCartQuantity = useCallback(async (productId, quantity) => {
    const normalizedQuantity = Number(quantity);
    if (normalizedQuantity <= 0) {
      setCartItems((current) =>
        current.filter(
          (item) => String(item.id || item._id) !== String(productId),
        ),
      );
      queueWrite({
        type: "cart-remove",
        productId: String(productId),
      });
      void flushPendingWrites();
      return;
    }

    setCartItems((current) =>
      current.map((item) =>
        String(item.id || item._id) === String(productId)
          ? { ...item, quantity: normalizedQuantity }
          : item,
      ),
    );
    queueWrite({
      type: "cart-set",
      productId: String(productId),
      quantity: normalizedQuantity,
    });
    void flushPendingWrites();
  }, [flushPendingWrites, queueWrite]);

  const removeCartItem = useCallback(async (productId) => {
    setCartItems((current) =>
      current.filter(
        (item) => String(item.id || item._id) !== String(productId),
      ),
    );
    const response = await fetch(
      `/api/cart?productId=${encodeURIComponent(productId)}`,
      {
        method: "DELETE",
        credentials: "same-origin",
      },
    );
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.error || "Failed to remove cart item");
    }
  }, []);

  const clearCart = useCallback(async () => {
    setCartItems([]);
    queueWrite({ type: "cart-clear" });
    void flushPendingWrites();
  }, [flushPendingWrites, queueWrite]);

  const toggleWishlist = useCallback(async (product) => {
    const productId = String(product.id || product._id);
    const isSaved = wishlistItems.some(
      (item) => String(item.id || item._id) === productId,
    );

    setWishlistItems((current) =>
      isSaved
        ? current.filter((item) => String(item.id || item._id) !== productId)
        : [
            ...current,
            {
              ...product,
              id: productId,
              _id: productId,
              inStock: true,
            },
          ],
    );
    queueWrite({
      type: isSaved ? "wishlist-remove" : "wishlist-add",
      productId,
    });
    void flushPendingWrites();
  }, [flushPendingWrites, queueWrite, wishlistItems]);

  const removeWishlistItem = useCallback(async (productId) => {
    setWishlistItems((current) =>
      current.filter(
        (item) => String(item.id || item._id) !== String(productId),
      ),
    );
    queueWrite({
      type: "wishlist-remove",
      productId: String(productId),
    });
    void flushPendingWrites();
  }, [flushPendingWrites, queueWrite]);

  const addAddress = useCallback(async (address) => {
    const tempId = createTempId("address");
    const optimisticAddress = { ...address, id: tempId };
    setAddresses((current) => [optimisticAddress, ...current]);
    queueWrite({
      type: "address-add",
      tempId,
      address,
    });
    void flushPendingWrites();
    return tempId;
  }, [flushPendingWrites, queueWrite]);

  const removeAddress = useCallback(async (addressId) => {
    setAddresses((current) =>
      current.filter((address) => address.id !== addressId),
    );
    queueWrite({
      type: "address-remove",
      addressId: String(addressId),
    });
    void flushPendingWrites();
  }, [flushPendingWrites, queueWrite]);

  const value = useMemo(() => ({
    cartItems,
    wishlistItems,
    addresses,
    loading,
    refreshShopping,
    addToCart,
    setCartQuantity,
    removeCartItem,
    clearCart,
    toggleWishlist,
    removeWishlistItem,
    addAddress,
    removeAddress,
  }), [
    cartItems,
    wishlistItems,
    addresses,
    loading,
    refreshShopping,
    addToCart,
    setCartQuantity,
    removeCartItem,
    clearCart,
    toggleWishlist,
    removeWishlistItem,
    addAddress,
    removeAddress,
  ]);

  return (
    <ShoppingContext.Provider value={value}>
      {children}
    </ShoppingContext.Provider>
  );
}

export function useShopping() {
  return useContext(ShoppingContext);
}
