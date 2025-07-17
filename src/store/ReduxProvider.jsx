"use client";

import { Provider } from "react-redux";
import { useEffect, useState } from "react";
import { configureStore } from "@reduxjs/toolkit";
import { loadState, saveState } from "../utils/localStorage";
import cartReducer from "./cartSlice";
import themeReducer, { initializeTheme } from "@/store/themeSlice";
import Loader from "@/app/components/loader/loader";

function createStore(preloadedState = undefined) {
  const store = configureStore({
    reducer: {
      theme: themeReducer,
      cart: cartReducer,
    },
    preloadedState,
  });

  store.subscribe(() => {
    saveState({
      theme: store.getState().theme,
      cart: store.getState().cart,
    });
  });

  return store;
}

export function ReduxProvider({ children }) {
  const [store, setStore] = useState();

  useEffect(() => {
    const preloadedState = loadState();
    const newStore = createStore(preloadedState);
    newStore.dispatch(initializeTheme());
    setStore(newStore);
  }, []);

  if (!store) return <Loader />;

  return <Provider store={store}>{children}</Provider>;
}
