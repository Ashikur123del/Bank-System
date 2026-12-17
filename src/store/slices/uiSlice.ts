import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { sidebarOpen: false },
  reducers: { setSidebar(s, a: PayloadAction<boolean>) { s.sidebarOpen = a.payload; } },
});
export const { setSidebar } = uiSlice.actions;
export default uiSlice.reducer;
