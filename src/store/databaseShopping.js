const pendingCartMutations = new Map();
const pendingWishlistMutations = new Map();

export function markCartMutation(productId, quantity, item = null) {
  pendingCartMutations.set(String(productId), {
    quantity,
    item,
  });
}

export function clearCartMutation(productId) {
  pendingCartMutations.delete(String(productId));
}

export function markWishlistMutation(productId, saved, item = null) {
  pendingWishlistMutations.set(String(productId), { saved, item });
}

export function clearWishlistMutation(productId) {
  pendingWishlistMutations.delete(String(productId));
}

export function getPendingCartMutations() {
  return [...pendingCartMutations.entries()].map(([productId, mutation]) => ({
    productId,
    ...mutation,
  }));
}

export function getPendingWishlistMutations() {
  return [...pendingWishlistMutations.entries()].map(
    ([productId, mutation]) => ({ productId, ...mutation }),
  );
}

export function applyPendingCartMutations(items) {
  const nextItems = new Map(
    (items || []).map((item) => [String(item.id || item._id), item]),
  );

  pendingCartMutations.forEach((mutation, productId) => {
    if (mutation.quantity === null) {
      nextItems.delete(productId);
      return;
    }
    const item = nextItems.get(productId);
    if (item) {
      nextItems.set(productId, {
        ...item,
        quantity: Number(mutation.quantity),
      });
    } else if (mutation.item) {
      nextItems.set(productId, {
        ...mutation.item,
        id: productId,
        quantity: Number(mutation.quantity),
      });
    }
  });

  return [...nextItems.values()];
}

export function applyPendingWishlistMutations(items) {
  const nextItems = new Map(
    (items || []).map((item) => [String(item.id || item._id), item]),
  );

  pendingWishlistMutations.forEach((mutation, productId) => {
    if (!mutation.saved) {
      nextItems.delete(productId);
    } else if (mutation.item) {
      nextItems.set(productId, {
        ...mutation.item,
        id: productId,
        _id: productId,
      });
    }
  });

  return [...nextItems.values()];
}

export async function saveCartItem(productId, quantity = 1) {
  const response = await fetch("/api/cart", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, quantity }),
  });
  if (response.status === 401) {
    throw new Error("Your session is still being established. Please retry.");
  }
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Cart item was not saved.");
  }
  return true;
}

export async function setCartItemQuantity(productId, quantity) {
  const response = await fetch("/api/cart", {
    method: "PUT",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, quantity }),
  });
  if (response.status === 401) {
    throw new Error("Your session is still being established. Please retry.");
  }
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Cart quantity was not saved.");
  }
  return true;
}

export async function removeCartItem(productId) {
  const response = await fetch(
    `/api/cart?productId=${encodeURIComponent(productId)}`,
    { method: "DELETE", credentials: "same-origin" },
  );
  if (response.status === 401) {
    throw new Error("Your session is still being established. Please retry.");
  }
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Cart item was not removed.");
  }
  return true;
}

export async function clearCartItems() {
  const response = await fetch("/api/cart", {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (response.status === 401) {
    throw new Error("Your session is still being established. Please retry.");
  }
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Cart was not cleared.");
  }
  return true;
}

export async function saveWishlistItem(productId) {
  const response = await fetch("/api/wishlist", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId }),
  });
  if (response.status === 401) {
    throw new Error("Your session is still being established. Please retry.");
  }
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Wishlist item was not saved.");
  }
  return true;
}

export async function removeWishlistItem(productId) {
  const response = await fetch(
    `/api/wishlist?productId=${encodeURIComponent(productId)}`,
    { method: "DELETE", credentials: "same-origin" },
  );
  if (response.status === 401) {
    throw new Error("Your session is still being established. Please retry.");
  }
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Wishlist item was not removed.");
  }
  return true;
}

export async function clearWishlistItems() {
  const response = await fetch("/api/wishlist", {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (response.status === 401) return false;
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Wishlist was not cleared.");
  }
  return true;
}
