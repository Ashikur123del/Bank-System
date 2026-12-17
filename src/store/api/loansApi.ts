import { baseApi } from './baseApi';

export interface LoanRepayment {
  id: string;
  loanId: string;
  installmentNumber: number;
  dueDate: string;
  amountCents: string;
  paidAmountCents: string;
  status: 'PENDING' | 'PAID';
  paidAt: string | null;
  transactionId: string | null;
}

export interface Loan {
  id: string;
  userId: string;
  accountId: string;
  loanType: 'PERSONAL' | 'HOME' | 'AUTO' | 'EDUCATION' | 'BUSINESS';
  requestedAmountCents: string;
  approvedAmountCents: string | null;
  interestRateBps: number;
  durationMonths: number;
  monthlyIncomeCents: string;
  employmentStatus: string;
  description: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'ACTIVE' | 'COMPLETED';
  staffNotes: string | null;
  remainingBalanceCents: string;
  disbursedAt: string | null;
  createdAt: string;
  repayments?: LoanRepayment[];
  user?: { id: string; fullName: string; email: string };
  account?: { id: string; accountNumber: string; type: string };
}

export const loansApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyLoans: builder.query<Loan[], void>({
      query: () => '/loans/my',
      providesTags: ['Loan'],
    }),
    getAllLoans: builder.query<Loan[], string | void>({
      query: (status) => (status && status !== 'ALL' ? `/loans?status=${status}` : '/loans'),
      providesTags: ['Loan'],
    }),
    getLoanById: builder.query<Loan, string>({
      query: (id) => `/loans/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Loan', id }],
    }),
    applyLoan: builder.mutation<
      Loan,
      {
        accountId: string;
        loanType: string;
        requestedAmountCents: number;
        durationMonths: number;
        monthlyIncomeCents: number;
        employmentStatus: string;
        description: string;
      }
    >({
      query: (body) => ({ url: '/loans', method: 'POST', body }),
      invalidatesTags: ['Loan'],
    }),
    staffReviewLoan: builder.mutation<Loan, { id: string; staffNotes: string }>({
      query: ({ id, staffNotes }) => ({
        url: `/loans/${id}/review`,
        method: 'PATCH',
        body: { staffNotes },
      }),
      invalidatesTags: ['Loan'],
    }),
    approveLoan: builder.mutation<
      Loan,
      { id: string; approvedAmountCents?: number; interestRateBps?: number; staffNotes?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/loans/${id}/approve`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Loan', 'Account', 'Transaction', 'Summary', 'Analytics'],
    }),
    rejectLoan: builder.mutation<Loan, { id: string; staffNotes?: string }>({
      query: ({ id, staffNotes }) => ({
        url: `/loans/${id}/reject`,
        method: 'PATCH',
        body: { staffNotes },
      }),
      invalidatesTags: ['Loan', 'Analytics'],
    }),
    repayLoan: builder.mutation<unknown, { id: string; accountId: string; repaymentId?: string }>({
      query: ({ id, ...body }) => ({
        url: `/loans/${id}/repay`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Loan', 'Account', 'Transaction', 'Summary', 'Analytics'],
    }),
  }),
});

export const {
  useGetMyLoansQuery,
  useGetAllLoansQuery,
  useGetLoanByIdQuery,
  useApplyLoanMutation,
  useStaffReviewLoanMutation,
  useApproveLoanMutation,
  useRejectLoanMutation,
  useRepayLoanMutation,
} = loansApi;
