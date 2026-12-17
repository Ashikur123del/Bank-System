import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './index';

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
/** Centralised loading state: true while any RTK Query request is in flight. */
export const useIsBusy = () =>
  useAppSelector((s) =>
    Object.values(s.api.queries).some((q) => q?.status === 'pending') ||
    Object.values(s.api.mutations).some((m) => m?.status === 'pending'));
