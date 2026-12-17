import type { Paginated, Summary, Transaction, TransferInput, TxQuery } from '@/types';
import { baseApi } from './baseApi';

export const transactionsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getTransactions: b.query<Paginated<Transaction>, TxQuery | void>({
      query: (params) => ({ url: '/transactions', params: Object.fromEntries(Object.entries(params ?? {}).filter(([, v]) => v !== '' && v != null)) }),
      providesTags: ['Transaction'],
    }),
    getSummary: b.query<Summary, void>({ query: () => '/transactions/summary', providesTags: ['Summary'] }),
    transfer: b.mutation<Transaction, TransferInput>({
      query: (body) => ({ url: '/transactions/transfer', method: 'POST', body }),
      // After a transfer, balances, history and dashboard charts all refetch automatically
      invalidatesTags: ['Account', 'Transaction', 'Summary'],
    }),
  }),
});
export const { useGetTransactionsQuery, useGetSummaryQuery, useTransferMutation } = transactionsApi;
