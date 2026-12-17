import type { Account } from '@/types';
import { baseApi } from './baseApi';

export const accountsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getMyAccounts: b.query<Account[], void>({ query: () => '/accounts/mine', providesTags: ['Account'] }),
  }),
});
export const { useGetMyAccountsQuery } = accountsApi;
