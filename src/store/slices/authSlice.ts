import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { User } from '@/types';

interface AuthState { user: User | null; accessToken: string | null; initialized: boolean }
const initialState: AuthState = { user: null, accessToken: null, initialized: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(s, a: PayloadAction<{ user: User; accessToken: string }>) {
      s.user = a.payload.user; s.accessToken = a.payload.accessToken; s.initialized = true;
    },
    loggedOut(s) { s.user = null; s.accessToken = null; s.initialized = true; },
    setInitialized(s) { s.initialized = true; },
  },
});
export const { setCredentials, loggedOut, setInitialized } = authSlice.actions;
export default authSlice.reducer;
