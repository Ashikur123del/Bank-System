'use client';
import { FormEvent, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { EmptyState, ErrorBanner, Skeleton } from '@/components/ui/States';
import { useGetMyAccountsQuery } from '@/store/api/accountsApi';
import {
  Loan,
  useApplyLoanMutation,
  useApproveLoanMutation,
  useGetAllLoansQuery,
  useGetMyLoansQuery,
  useRejectLoanMutation,
  useRepayLoanMutation,
  useStaffReviewLoanMutation,
} from '@/store/api/loansApi';
import { useAppSelector } from '@/store/hooks';

const fmtMoney = (cents: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(cents) / 100);

const loanTone = (s: string) =>
  s === 'ACTIVE' || s === 'APPROVED' || s === 'COMPLETED'
    ? 'ok'
    : s === 'REJECTED'
      ? 'bad'
      : 'warn';

export default function LoansPage() {
  const user = useAppSelector((s) => s.auth.user);
  const isAdmin = user?.role === 'ADMIN';
  const isStaff = user?.role === 'STAFF';
  const isStaffOrAdmin = isAdmin || isStaff;

  const { data: accounts } = useGetMyAccountsQuery(undefined, { skip: isStaffOrAdmin });
  const { data: myLoans, isLoading: myLoading, error: myError } = useGetMyLoansQuery(undefined, {
    skip: isStaffOrAdmin,
  });
  const { data: allLoans, isLoading: allLoading, error: allError } = useGetAllLoansQuery(
    undefined,
    { skip: !isStaffOrAdmin },
  );

  const [applyLoan, { isLoading: applying }] = useApplyLoanMutation();
  const [staffReview, { isLoading: reviewing }] = useStaffReviewLoanMutation();
  const [approveLoan, { isLoading: approving }] = useApproveLoanMutation();
  const [rejectLoan, { isLoading: rejecting }] = useRejectLoanMutation();
  const [repayLoan, { isLoading: repaying }] = useRepayLoanMutation();

  const [accountId, setAccountId] = useState('');
  const [loanType, setLoanType] = useState('PERSONAL');
  const [amount, setAmount] = useState('');
  const [durationMonths, setDurationMonths] = useState('12');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('Employed');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [staffNoteInput, setStaffNoteInput] = useState('');

  const selectedAccountId = accountId || accounts?.[0]?.id || '';

  async function handleApply(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const cents = Math.round(Number(amount) * 100);
    const incomeCents = Math.round(Number(monthlyIncome) * 100);
    if (!selectedAccountId || !cents || cents < 10000) {
      setFeedback('Minimum loan amount is $100.00.');
      return;
    }
    try {
      await applyLoan({
        accountId: selectedAccountId,
        loanType,
        requestedAmountCents: cents,
        durationMonths: Number(durationMonths),
        monthlyIncomeCents: incomeCents,
        employmentStatus,
        description,
      }).unwrap();
      setAmount('');
      setDescription('');
      setFeedback('Loan application submitted.');
    } catch (err: unknown) {
      const msg = (err as { data?: { message?: string } })?.data?.message ?? 'Failed to apply';
      setFeedback(msg);
    }
  }

  const list = isStaffOrAdmin ? allLoans : myLoans;
  const isLoading = isStaffOrAdmin ? allLoading : myLoading;
  const error = isStaffOrAdmin ? allError : myError;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loan Management"
        subtitle={
          isAdmin
            ? 'Approve or reject loan applications and monitor repayments'
            : isStaff
              ? 'Review loan applications and forward to admin'
              : 'Apply for loans, track status, and manage repayments'
        }
      />

      {!isStaffOrAdmin && (
        <form
          onSubmit={handleApply}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900">Apply for a Loan</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Disbursement Account">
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
            <Field label="Loan Type">
              <select
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={loanType}
                onChange={(e) => setLoanType(e.target.value)}
              >
                <option value="PERSONAL">Personal Loan</option>
                <option value="HOME">Home Loan</option>
                <option value="AUTO">Auto Loan</option>
                <option value="EDUCATION">Education Loan</option>
                <option value="BUSINESS">Business Loan</option>
              </select>
            </Field>
            <Field label="Requested Amount (USD)">
              <input
                type="number"
                step="0.01"
                min="100"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="5000.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
            <Field label="Duration (Months)">
              <input
                type="number"
                min="3"
                max="360"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={durationMonths}
                onChange={(e) => setDurationMonths(e.target.value)}
              />
            </Field>
            <Field label="Monthly Income (USD)">
              <input
                type="number"
                step="0.01"
                min="0"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="4000.00"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
              />
            </Field>
            <Field label="Employment Status">
              <input
                type="text"
                required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={employmentStatus}
                onChange={(e) => setEmploymentStatus(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Application Description">
            <input
              type="text"
              required
              minLength={5}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Purpose of the loan"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          {feedback && <p className="text-sm font-medium text-slate-700">{feedback}</p>}
          <Button type="submit" disabled={applying}>
            {applying ? 'Submitting...' : 'Submit Application'}
          </Button>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-base font-semibold text-slate-900">
            {isStaffOrAdmin ? 'All Loan Applications' : 'My Loans'}
          </h2>
        </div>
        {isLoading ? (
          <div className="p-5 space-y-3">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        ) : error ? (
          <ErrorBanner message="Could not load loans." />
        ) : !list?.length ? (
          <EmptyState title="No loans found" body="Loan applications will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {isStaffOrAdmin && <th className="px-4 py-3">Customer</th>}
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Requested</th>
                  <th className="px-4 py-3">Remaining</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/60">
                    {isStaffOrAdmin && (
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {l.user?.fullName ?? l.userId}
                      </td>
                    )}
                    <td className="px-4 py-3 font-medium">{l.loanType}</td>
                    <td className="px-4 py-3 font-semibold">{fmtMoney(l.requestedAmountCents)}</td>
                    <td className="px-4 py-3">{fmtMoney(l.remainingBalanceCents)}</td>
                    <td className="px-4 py-3">{l.durationMonths} mo</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => setSelectedLoan(l)}>
                        Details
                      </Button>
                      {isStaff && (l.status === 'PENDING' || l.status === 'UNDER_REVIEW') && (
                        <Button
                          size="sm"
                          disabled={reviewing}
                          onClick={() =>
                            staffReview({
                              id: l.id,
                              staffNotes: staffNoteInput || 'Verified income & forwarded to admin.',
                            })
                          }
                        >
                          Forward
                        </Button>
                      )}
                      {isAdmin && (l.status === 'PENDING' || l.status === 'UNDER_REVIEW') && (
                        <>
                          <Button
                            size="sm"
                            disabled={approving}
                            onClick={() => approveLoan({ id: l.id })}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={rejecting}
                            onClick={() => rejectLoan({ id: l.id })}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {!isStaffOrAdmin && l.status === 'ACTIVE' && (
                        <Button
                          size="sm"
                          disabled={repaying}
                          onClick={() =>
                            repayLoan({ id: l.id, accountId: l.accountId })
                          }
                        >
                          Pay Next
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedLoan && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Loan Details — {selectedLoan.loanType}
            </h3>
            <Button size="sm" variant="ghost" onClick={() => setSelectedLoan(null)}>
              Close
            </Button>
          </div>
          <p className="text-sm text-slate-600">{selectedLoan.description}</p>
          {selectedLoan.staffNotes && (
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Staff Notes:</span> {selectedLoan.staffNotes}
            </p>
          )}
          {isStaff && (
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                placeholder="Add internal staff note..."
                value={staffNoteInput}
                onChange={(e) => setStaffNoteInput(e.target.value)}
              />
            </div>
          )}
          {selectedLoan.repayments && selectedLoan.repayments.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-800">Repayment Schedule</h4>
              <div className="max-h-64 overflow-y-auto border border-slate-100 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Due Date</th>
                      <th className="px-3 py-2">Amount</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedLoan.repayments.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2">{r.installmentNumber}</td>
                        <td className="px-3 py-2">{new Date(r.dueDate).toLocaleDateString()}</td>
                        <td className="px-3 py-2 font-medium">{fmtMoney(r.amountCents)}</td>
                        <td className="px-3 py-2">
                          <StatusBadge status={r.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
