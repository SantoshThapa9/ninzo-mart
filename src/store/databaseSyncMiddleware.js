import { addToCart, clearCart, removeFromCart, updateQuantity } from "./cartSlice";
import {
  clearWishlist,
  removeWishlistItem,
  toggleWishlistItem,
} from "./wishlistSlice";
import {
  clearCartItems,
  clearWishlistItems,
  removeCartItem,
  removeWishlistItem as removeWishlistItemFromDatabase,
  saveWishlistItem,
  setCartItemQuantity,
  markCartMutation,
  clearCartMutation,
  markWishlistMutation,
  clearWishlistMutation,
} from "./databaseShopping";
import {
  addAddress,
  removeAddress,
} from "./addressSlice";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isDatabaseProductId(id) {
  return UUID_PATTERN.test(String(id || ""));
}

async function syncRequest(operation) {
  try {
    return await operation();
  } catch (error) {
    console.error("Database sync request failed:", error);
    throw error;
  }
}

export const databaseSyncMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  if (typeof window === "undefined") return result;

  if (addToCart.match(action)) {
    const productId = action.payload?.id || action.payload?._id;
    if (isDatabaseProductId(productId)) {
      const quantity = Number(
        store.getState().cart.items.find((item) => item.id === productId)
          ?.quantity || 1,
      );
      const cartItem = store
        .getState()
        .cart.items.find((item) => item.id === productId);
      markCartMutation(productId, quantity, cartItem);
      void syncRequest(() =>
        setCartItemQuantity(productId, quantity),
      ).then((saved) => {
        if (saved) clearCartMutation(productId);
      }).catch(() => {});
    }
  }

  if (removeFromCart.match(action)) {
    if (isDatabaseProductId(action.payload)) {
      markCartMutation(action.payload, null);
      void syncRequest(() => removeCartItem(action.payload)).then((saved) => {
        if (saved) clearCartMutation(action.payload);
      }).catch(() => {});
    }
  }

  if (updateQuantity.match(action)) {
    const productId = action.payload?.id;
    if (!isDatabaseProductId(productId)) return result;

    if (Number(action.payload?.quantity || 0) <= 0) {
      markCartMutation(productId, null);
      void syncRequest(() => removeCartItem(productId)).then((saved) => {
        if (saved) clearCartMutation(productId);
      }).catch(() => {});
    } else {
      markCartMutation(productId, Number(action.payload.quantity));
      void syncRequest(() =>
        setCartItemQuantity(productId, Number(action.payload.quantity)),
      ).then((saved) => {
        if (saved) clearCartMutation(productId);
      }).catch(() => {});
    }
  }

  if (clearCart.match(action)) {
    void syncRequest(clearCartItems);
  }

  if (toggleWishlistItem.match(action)) {
    const productId =
      action.payload?.id || action.payload?._id || action.payload?.slug;
    if (!isDatabaseProductId(productId)) return result;

    const isSaved = store
      .getState()
      .wishlist.items.some((item) => item.id === String(productId));
    markWishlistMutation(productId, isSaved, action.payload);
    void syncRequest(() =>
      isSaved
        ? saveWishlistItem(productId)
        : removeWishlistItemFromDatabase(productId),
    ).then((saved) => {
      if (saved) clearWishlistMutation(productId);
    }).catch(() => {});
  }

  if (removeWishlistItem.match(action)) {
    if (isDatabaseProductId(action.payload)) {
      markWishlistMutation(action.payload, false);
      void syncRequest(() =>
        removeWishlistItemFromDatabase(action.payload),
      ).then((saved) => {
        if (saved) clearWishlistMutation(action.payload);
      }).catch(() => {});
    }
  }

  if (clearWishlist.match(action)) {
    void syncRequest(clearWishlistItems);
  }

  if (addAddress.match(action)) {
    void syncRequest(async () => {
      const response = await fetch("/api/addresses", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action.payload),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Failed to save address");
      }
      return true;
    });
  }

  if (removeAddress.match(action)) {
    if (UUID_PATTERN.test(String(action.payload || ""))) {
      void syncRequest(async () => {
        const response = await fetch(
          `/api/addresses?addressId=${encodeURIComponent(action.payload)}`,
          {
            method: "DELETE",
            credentials: "same-origin",
          },
        );
        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.error || "Failed to delete address");
        }
        return true;
      });
    }
  }

  return result;
};
