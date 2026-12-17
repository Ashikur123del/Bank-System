import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface LoanState {
  selectedLoanId: string | null;
  statusFilter: string;
}

const initialState: LoanState = {
  selectedLoanId: null,
  statusFilter: 'ALL',
};

const loanSlice = createSlice({
  name: 'loan',
  initialState,
  reducers: {
    setSelectedLoanId: (state, action: PayloadAction<string | null>) => {
      state.selectedLoanId = action.payload;
    },
    setLoanStatusFilter: (state, action: PayloadAction<string>) => {
      state.statusFilter = action.payload;
    },
  },
});

export const { setSelectedLoanId, setLoanStatusFilter } = loanSlice.actions;
export default loanSlice.reducer;
