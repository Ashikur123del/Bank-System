import { baseApi } from './baseApi';

export interface BalanceRequest {
  id: string;
  userId: string;
  accountId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL';
  amountCents: string;
  description: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewNote: string | null;
  transactionId: string | null;
  createdAt: string;
  user?: { id: string; fullName: string; email: string };
  account?: { id: string; accountNumber: string; type: string };
}

export const requestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyRequests: builder.query<BalanceRequest[], void>({
      query: () => '/requests/my',
      providesTags: ['Request'],
    }),
    getAllRequests: builder.query<BalanceRequest[], string | void>({
      query: (status) => (status && status !== 'ALL' ? `/requests?status=${status}` : '/requests'),
      providesTags: ['Request'],
    }),
    createRequest: builder.mutation<
      BalanceRequest,
      { accountId: string; type: 'DEPOSIT' | 'WITHDRAWAL'; amountCents: number; description: string }
    >({
      query: (body) => ({ url: '/requests', method: 'POST', body }),
      invalidatesTags: ['Request'],
    }),
    approveRequest: builder.mutation<BalanceRequest, { id: string; reviewNote?: string }>({
      query: ({ id, reviewNote }) => ({
        url: `/requests/${id}/approve`,
        method: 'PATCH',
        body: { reviewNote },
      }),
      invalidatesTags: ['Request', 'Account', 'Transaction', 'Summary', 'Analytics'],
    }),
    rejectRequest: builder.mutation<BalanceRequest, { id: string; reviewNote?: string }>({
      query: ({ id, reviewNote }) => ({
        url: `/requests/${id}/reject`,
        method: 'PATCH',
        body: { reviewNote },
      }),
      invalidatesTags: ['Request'],
    }),
  }),
});

export const {
  useGetMyRequestsQuery,
  useGetAllRequestsQuery,
  useCreateRequestMutation,
  useApproveRequestMutation,
  useRejectRequestMutation,
} = requestsApi;
