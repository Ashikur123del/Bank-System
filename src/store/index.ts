import { configureStore } from '@reduxjs/toolkit';
import accountReducer from './slices/accountSlice';
import authReducer from './slices/authSlice';
import loanReducer from './slices/loanSlice';
import uiReducer from './slices/uiSlice';
import { baseApi } from './api/baseApi';

export const store = configureStore({
  reducer: { auth: authReducer, account: accountReducer, loan: loanReducer, ui: uiReducer, [baseApi.reducerPath]: baseApi.reducer },
  middleware: (gdm) => gdm().concat(baseApi.middleware),
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
