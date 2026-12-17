import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/** UI state for accounts: which account the customer is currently looking at. Data itself lives in RTK Query. */
const accountSlice = createSlice({
  name: 'account',
  initialState: { selectedAccountId: null as string | null },
  reducers: { selectAccount(s, a: PayloadAction<string | null>) { s.selectedAccountId = a.payload; } },
});
export const { selectAccount } = accountSlice.actions;
export default accountSlice.reducer;
