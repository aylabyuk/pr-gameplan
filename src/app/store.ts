import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import planReducer from '../features/plan/planSlice';
import scoresReducer from '../features/scores/scoresSlice';
import crsReducer from '../features/crs/crsSlice';

const rootReducer = combineReducers({
  plan: planReducer,
  scores: scoresReducer,
  crs: crsReducer,
});

const persistConfig = {
  key: 'pr-gameplan',
  storage,
  whitelist: ['plan', 'scores', 'crs'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
