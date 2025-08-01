"use client";

import { Provider } from "react-redux";
import { useEffect, useState } from "react";
import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer, Persistor } from "redux-persist";
import storage from "redux-persist/lib/storage";
import cartReducer from "./cartSlice";
import themeReducer, { initializeTheme } from "./SliceTheme";
import authReducer from "./authSlice";
import Loader from "@/app/components/loader/loader";
import { PersistGate } from "redux-persist/integration/react";
import {
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from "redux-persist";

// --- Types
import { ReactNode } from "react";
import { Store } from "redux";

interface ReduxProviderProps {
  children: ReactNode;
}

const rootReducer = combineReducers({
  theme: themeReducer,
  auth: authReducer,
  cart: cartReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

const persistConfig = {
  key: "root",
  storage,
  whitelist: ["auth", "cart", "theme"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

function createStore() {
  const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
  });

  return store;
}

export function ReduxProvider({ children }: ReduxProviderProps) {
  const [store, setStore] = useState<ReturnType<typeof createStore>>();
  const [persistor, setPersistor] = useState<Persistor>();

  useEffect(() => {
    const newStore = createStore();
    const newPersistor = persistStore(newStore, undefined, () => {
      newStore.dispatch(initializeTheme());
    });
    setStore(newStore);
    setPersistor(newPersistor);
  }, []);

  if (!store || !persistor) return <Loader />;

  return (
    <Provider store={store}>
      <PersistGate loading={<Loader />} persistor={persistor}>
        {children}
      </PersistGate>
    </Provider>
  );
}
