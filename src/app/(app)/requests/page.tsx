'use client';
import { FormEvent, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { EmptyState, ErrorBanner, Skeleton } from '@/components/ui/States';
import { useGetMyAccountsQuery } from '@/store/api/accountsApi';
import {
  useApproveRequestMutation,
  useCreateRequestMutation,
  useGetAllRequestsQuery,
  useGetMyRequestsQuery,
  useRejectRequestMutation,
} from '@/store/api/requestsApi';
import { useAppSelector } from '@/store/hooks';

const fmtMoney = (cents: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(cents) / 100);

const statusTone = (s: string) =>
  s === 'APPROVED' ? 'ok' : s === 'REJECTED' ? 'bad' : 'warn';

export default function RequestsPage() {
  const user = useAppSelector((s) => s.auth.user);
  const isStaffOrAdmin = user?.role === 'ADMIN' || user?.role === 'STAFF';

  const { data: accounts } = useGetMyAccountsQuery(undefined, { skip: isStaffOrAdmin });
  const {
    data: myRequests,
    isLoading: myLoading,
    error: myError,
  } = useGetMyRequestsQuery(undefined, { skip: isStaffOrAdmin });
  const {
    data: allRequests,
    isLoading: allLoading,
    error: allError,
  } = useGetAllRequestsQuery(undefined, { skip: !isStaffOrAdmin });

  const [createRequest, { isLoading: creating }] = useCreateRequestMutation();
  const [approveRequest, { isLoading: approving }] = useApproveRequestMutation();
  const [rejectRequest, { isLoading: rejecting }] = useRejectRequestMutation();

  const [accountId, setAccountId] = useState('');
  const [type, setType] = useState<'DEPOSIT' | 'WITHDRAWAL'>('DEPOSIT');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedAccountId = accountId || accounts?.[0]?.id || '';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const cents = Math.round(Number(amount) * 100);
    if (!selectedAccountId || !cents || cents < 100) {
      setFeedback('Enter a valid amount (minimum $1.00).');
      return;
    }
    try {
      await createRequest({
        accountId: selectedAccountId,
        type,
        amountCents: cents,
        description,
      }).unwrap();
      setAmount('');
      setDescription('');
      setFeedback('Request submitted successfully.');
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message ?? 'Failed to submit request';
      setFeedback(msg);
    }
  }

  const list = isStaffOrAdmin ? allRequests : myRequests;
  const isLoading = isStaffOrAdmin ? allLoading : myLoading;
  const error = isStaffOrAdmin ? allError : myError;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deposits & Withdrawals"
        subtitle={
          isStaffOrAdmin
            ? 'Review and process customer deposit and withdrawal requests'
            : 'Submit deposit or withdrawal requests for staff/admin approval'
        }
      />

      {!isStaffOrAdmin && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">New Balance Request</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Account">
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={selectedAccountId}
                onChange={(e) => setAccountId(e.target.value)}
              >
                {accounts?.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.accountNumber} ({a.type})
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Request Type">
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={type}
                onChange={(e) => setType(e.target.value as 'DEPOSIT' | 'WITHDRAWAL')}
              >
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAWAL">Withdrawal</option>
              </select>
            </Field>
            <Field label="Amount (USD)">
              <input
                type="number"
                step="0.01"
                min="1"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="250.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Description">
            <input
              type="text"
              required
              minLength={3}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="e.g. Cash deposit at branch"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          {feedback && <p className="text-sm font-medium text-slate-700">{feedback}</p>}
          <Button type="submit" disabled={creating}>
            {creating ? 'Submitting...' : 'Submit Request'}
          </Button>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-base font-semibold text-slate-900">
            {isStaffOrAdmin ? 'All Customer Requests' : 'My Requests'}
          </h2>
        </div>
        {isLoading ? (
          <div className="p-5 space-y-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : error ? (
          <ErrorBanner message="Could not load requests." />
        ) : !list?.length ? (
          <EmptyState title="No requests yet" body="Deposit and withdrawal requests will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {isStaffOrAdmin && <th className="px-4 py-3">Customer</th>}
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  {isStaffOrAdmin && <th className="px-4 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    {isStaffOrAdmin && (
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {r.user?.fullName ?? r.userId}
                      </td>
                    )}
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {r.account?.accountNumber ?? r.accountId}
                    </td>
                    <td className="px-4 py-3 font-medium">{r.type}</td>
                    <td className="px-4 py-3 font-semibold">{fmtMoney(r.amountCents)}</td>
                    <td className="px-4 py-3 text-slate-600">{r.description}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    {isStaffOrAdmin && (
                      <td className="px-4 py-3 text-right space-x-2">
                        {r.status === 'PENDING' && r.userId !== user?.id && (
                          <>
                            <Button
                              size="sm"
                              disabled={approving}
                              onClick={() => approveRequest({ id: r.id })}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={rejecting}
                              onClick={() => rejectRequest({ id: r.id })}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
