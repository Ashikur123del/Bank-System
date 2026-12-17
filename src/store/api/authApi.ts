import type { User } from '@/types';
import { baseApi } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    login: b.mutation<{ user: User; accessToken: string }, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    logout: b.mutation<{ ok: boolean }, void>({ query: () => ({ url: '/auth/logout', method: 'POST' }) }),
  }),
});
export const { useLoginMutation, useLogoutMutation } = authApi;
