'use client';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { API_URL } from '@/store/api/baseApi';
import { store } from '@/store';
import { setCredentials, setInitialized } from '@/store/slices/authSlice';

// Module-level so React StrictMode's double effect cannot fire two refreshes
// (refresh tokens rotate, so a second call would be treated as token reuse).
let bootstrap: Promise<void> | null = null;
function restoreSession() {
  bootstrap ??= fetch(`${API_URL}/auth/refresh`, { method: 'POST', credentials: 'include' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { store.dispatch(d ? setCredentials(d) : setInitialized()); })
    .catch(() => { store.dispatch(setInitialized()); });
  return bootstrap;
}

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => { void restoreSession(); }, []);
  return <Provider store={store}>{children}</Provider>;
}
