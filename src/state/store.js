import { configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
} from "redux-persist";
import storage from "redux-persist/lib/storage";
import authReducer from "./index";

const persistConfig = {
  // Data saved under the old "root" key had a different shape.
  key: "socialgram",
  version: 1,
  storage,
  whitelist: ["mode", "user", "token", "recentSearches"],
};

export const store = configureStore({
  reducer: persistReducer(persistConfig, authReducer),
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
