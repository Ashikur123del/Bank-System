import { baseApi } from './baseApi';

export interface AdminOverviewAnalytics {
  totalCustomers: number;
  totalAccounts: number;
  totalBalanceCents: string;
  totalDepositsCents: string;
  totalWithdrawalsCents: string;
  totalTransactions: number;
  pendingLoans: number;
  accountDistribution: { type: string; count: number }[];
  loanApprovalStats: { status: string; count: number }[];
  monthlyVolume: { month: string; deposits: number; withdrawals: number; transfers: number }[];
}

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminOverview: builder.query<AdminOverviewAnalytics, void>({
      query: () => '/analytics/overview',
      providesTags: ['Analytics'],
    }),
  }),
});

export const { useGetAdminOverviewQuery } = analyticsApi;
