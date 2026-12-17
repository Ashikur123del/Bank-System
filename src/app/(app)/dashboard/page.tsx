'use client';
import clsx from 'clsx';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AdminOverview } from '@/components/dashboard/AdminOverview';
import { BalanceCard } from '@/components/dashboard/BalanceCard';
import { CashflowChart } from '@/components/dashboard/CashflowChart';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, EmptyState, ErrorBanner, Skeleton } from '@/components/ui/States';
import { TransactionRows } from '@/components/transactions/TransactionList';
import { TransactionDetail } from '@/components/transactions/TransactionDetail';
import { errorMessage, money, titleCase } from '@/lib/format';
import { useGetMyAccountsQuery } from '@/store/api/accountsApi';
import { useGetSummaryQuery, useGetTransactionsQuery } from '@/store/api/transactionsApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAccount } from '@/store/slices/accountSlice';
import type { Transaction } from '@/types';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user)!;
  if (user.role !== 'CUSTOMER') {
    return <AdminOverview role={user.role} />;
  }
  const selectedId = useAppSelector((s) => s.account.selectedAccountId);
  const accounts = useGetMyAccountsQuery(undefined, { skip: user.role !== 'CUSTOMER' });
  const summary = useGetSummaryQuery(undefined, { skip: user.role !== 'CUSTOMER' });
  const selected = accounts.data?.find((a) => a.id === selectedId) ?? accounts.data?.[0];
  const recent = useGetTransactionsQuery({ limit: 6, accountId: selected?.id }, { skip: !selected });
  const [detail, setDetail] = useState<Transaction | null>(null);

  useEffect(() => { if (!selectedId && accounts.data?.[0]) dispatch(selectAccount(accounts.data[0].id)); }, [accounts.data, selectedId, dispatch]);

  if (user.role !== 'CUSTOMER') {
    return (
      <>
        <PageHeader title={`${greeting()}, ${user.name.split(' ')[0]}`} />
        <Card><EmptyState title="Management dashboards are coming next" body="Customer, account and loan management screens for staff and admins are the next build step. Transaction monitoring is available now." action={<Link href="/transactions" className="text-sm font-bold text-brand-700 hover:underline">Open transactions</Link>} /></Card>
      </>
    );
  }
  if (accounts.error) return <ErrorBanner message={errorMessage(accounts.error)} />;

  const total = (accounts.data ?? []).reduce((s, a) => s + Number(a.balance), 0);
  const stat = (label: string, value: string, hint: string) => (
    <Card className="p-5"><p className="text-sm font-semibold text-muted">{label}</p><p className="money mt-2 text-2xl font-extrabold">{value}</p><p className="mt-1 text-[13px] text-muted">{hint}</p></Card>
  );

  return (
    <>
      <PageHeader title={`${greeting()}, ${user.name.split(' ')[0]}`} subtitle="Here is where your money stands today." />

      {accounts.data && accounts.data.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Choose account">
          {accounts.data.map((a) => (
            <button key={a.id} role="tab" aria-selected={a.id === selected?.id} onClick={() => dispatch(selectAccount(a.id))}
              className={clsx('rounded-full px-4 py-2 text-sm font-semibold transition-colors', a.id === selected?.id ? 'bg-ink text-white' : 'bg-white text-muted shadow-card hover:text-ink')}>
              {titleCase(a.type)} <span className="ml-1 font-mono text-xs opacity-70">…{a.accountNumber.slice(-4)}</span>
            </button>
          ))}
        </div>
      )}

      {selected ? <BalanceCard account={selected} /> : <Skeleton className="h-52 rounded-xl2" />}

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {stat('Total balance', money(total), `Across ${accounts.data?.length ?? 0} account${accounts.data?.length === 1 ? '' : 's'}`)}
        {stat('Money in', money(summary.data?.totalIn ?? 0), 'Deposits and transfers received')}
        {stat('Money out', money(summary.data?.totalOut ?? 0), 'Withdrawals and transfers sent, with fees')}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h2 className="mb-4 text-base font-bold">Cash flow, last 6 months</h2>
          {summary.isLoading ? <Skeleton className="h-64" /> : summary.data?.monthly.length ? <CashflowChart data={summary.data.monthly} /> :
            <EmptyState title="No activity yet" body="Your monthly cash flow appears here after your first transaction." />}
        </Card>
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between px-5 py-4"><h2 className="text-base font-bold">Recent activity</h2>
            <Link href="/transactions" className="text-[13px] font-bold text-brand-700 hover:underline">View all</Link></div>
          {recent.isLoading ? <div className="space-y-3 p-5 pt-0"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div>
            : recent.data?.data.length ? <TransactionRows rows={recent.data.data} onSelect={setDetail} compact />
            : <EmptyState title="Nothing here yet" body="Transactions on this account will show up as they happen." />}
        </Card>
      </div>
      <TransactionDetail tx={detail} onClose={() => setDetail(null)} />
    </>
  );
}
