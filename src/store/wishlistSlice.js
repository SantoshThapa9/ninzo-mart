import { createSlice } from "@reduxjs/toolkit";

function getWishlistItemId(item) {
  return String(item.id || item._id || item.slug || item.name || "");
}

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: {
    items: [],
  },
  reducers: {
    toggleWishlistItem: (state, action) => {
      const id = getWishlistItemId(action.payload);
      const existingIndex = state.items.findIndex((item) => item.id === id);

      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.push({ ...action.payload, id });
      }
    },
    removeWishlistItem: (state, action) => {
      const id = String(action.payload);
      state.items = state.items.filter((item) => item.id !== id);
    },
    clearWishlist: (state) => {
      state.items = [];
    },
    replaceWishlist: (state, action) => {
      state.items = Array.isArray(action.payload?.items)
        ? action.payload.items
        : [];
    },
  },
});

export const {
  toggleWishlistItem,
  removeWishlistItem,
  clearWishlist,
  replaceWishlist,
} = wishlistSlice.actions;
export default wishlistSlice.reducer;
