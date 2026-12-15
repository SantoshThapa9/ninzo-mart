"use client";

import { Provider, useDispatch } from "react-redux";
import { useEffect, useState } from "react";
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";
import cartReducer from "./cartSlice";
import wishlistReducer from "./wishlistSlice";
import addressReducer from "./addressSlice";
import themeReducer, { initializeTheme } from "./SliceTheme";
import orderReducer from "./orderSlice";
import Loader from "@/app/components/loader/loader";
import { PersistGate } from "redux-persist/integration/react";
import { AuthProvider } from "@/lib/supabase/AuthProvider";
import { ShoppingProvider } from "@/lib/supabase/ShoppingProvider";
import {
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

const createNoopStorage = () => ({
  getItem: async () => null,
  setItem: async (_key, value) => value,
  removeItem: async () => undefined,
});

const storage =
  typeof window === "undefined"
    ? createNoopStorage()
    : createWebStorage("local");

const rootReducer = combineReducers({
  theme: themeReducer,
  cart: cartReducer,
  wishlist: wishlistReducer,
  addresses: addressReducer,
  order: orderReducer,
});

const persistConfig = {
  key: "root",
  version: 3,
  storage,
  whitelist: ["theme"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

function ThemeInitializer() {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(initializeTheme());
  }, [dispatch]);
  return null;
}

function createStore() {
  return configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
  });
}

export function ReduxProvider({ children }) {
  const [store, setStore] = useState(null);
  const [persistor, setPersistor] = useState(null);

  useEffect(() => {
    const newStore = createStore();
    const newPersistor = persistStore(newStore);
    setStore(newStore);
    setPersistor(newPersistor);
  }, []);

  if (!store || !persistor) return <Loader />;

  return (
    <Provider store={store}>
      <AuthProvider>
        <ShoppingProvider>
          <PersistGate loading={<Loader />} persistor={persistor}>
            <ThemeInitializer />
            {children}
          </PersistGate>
        </ShoppingProvider>
      </AuthProvider>
    </Provider>
  );
}
