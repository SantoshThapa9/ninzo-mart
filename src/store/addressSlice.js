import { createSlice } from "@reduxjs/toolkit";

function createAddressId() {
  return `address-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const addressSlice = createSlice({
  name: "addresses",
  initialState: {
    items: [],
  },
  reducers: {
    addAddress: (state, action) => {
      const address = action.payload;
      const id = address.id || createAddressId();
      const existingIndex = state.items.findIndex((item) => item.id === id);
      const nextAddress = { ...address, id };

      if (existingIndex >= 0) {
        state.items[existingIndex] = nextAddress;
      } else {
        state.items.push(nextAddress);
      }
    },
    removeAddress: (state, action) => {
      state.items = state.items.filter(
        (address) => address.id !== action.payload,
      );
    },
    clearAddresses: (state) => {
      state.items = [];
    },
    replaceAddresses: (state, action) => {
      state.items = Array.isArray(action.payload?.items)
        ? action.payload.items
        : [];
    },
  },
});

export const { addAddress, removeAddress, clearAddresses, replaceAddresses } =
  addressSlice.actions;
export default addressSlice.reducer;
