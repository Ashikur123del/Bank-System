'use client';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { fieldClass } from '@/components/ui/Field';
import { Card, EmptyState, ErrorBanner, Skeleton } from '@/components/ui/States';
import { TransactionDetail } from '@/components/transactions/TransactionDetail';
import { amountTone, counterparty, signed, TransactionRows } from '@/components/transactions/TransactionList';
import { dateTime, errorMessage, titleCase } from '@/lib/format';
import { useGetMyAccountsQuery } from '@/store/api/accountsApi';
import { useGetTransactionsQuery } from '@/store/api/transactionsApi';
import { useAppSelector } from '@/store/hooks';
import type { Transaction } from '@/types';

const types = ['DEPOSIT', 'WITHDRAWAL', 'TRANSFER', 'LOAN_DISBURSEMENT', 'LOAN_REPAYMENT'];

export default function TransactionsPage() {
  const user = useAppSelector((s) => s.auth.user)!;
  const isCustomer = user.role === 'CUSTOMER';
  const accounts = useGetMyAccountsQuery(undefined, { skip: !isCustomer });
  const [q, setQ] = useState(''); const [debouncedQ, setDebouncedQ] = useState('');
  const [type, setType] = useState(''); const [from, setFrom] = useState(''); const [to, setTo] = useState('');
  const [accountId, setAccountId] = useState(''); const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Transaction | null>(null);

  useEffect(() => { const t = setTimeout(() => setDebouncedQ(q), 350); return () => clearTimeout(t); }, [q]);
  useEffect(() => setPage(1), [debouncedQ, type, from, to, accountId]);

  const { data, isFetching, isLoading, error } = useGetTransactionsQuery({ q: debouncedQ, type, from, to, accountId, page, limit: 10 });
  const filtered = !!(q || type || from || to || accountId);
  const clear = () => { setQ(''); setType(''); setFrom(''); setTo(''); setAccountId(''); };

  return (
    <>
      <PageHeader title="Transactions" subtitle={isCustomer ? 'Everything that moved in or out of your accounts.' : 'All bank transactions. Search by reference or filter by date and type.'} />
      <Card>
        <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input aria-label="Search by transaction ID" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by transaction ID" className={`${fieldClass()} pl-9`} /></div>
          <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} className={fieldClass()}>
            <option value="">All types</option>{types.map((t) => <option key={t} value={t}>{titleCase(t)}</option>)}</select>
          <input aria-label="From date" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={fieldClass()} />
          <input aria-label="To date" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={fieldClass()} />
          {isCustomer && accounts.data && accounts.data.length > 1 ? (
            <select aria-label="Account" value={accountId} onChange={(e) => setAccountId(e.target.value)} className={fieldClass()}>
              <option value="">All accounts</option>{accounts.data.map((a) => <option key={a.id} value={a.id}>{titleCase(a.type)} …{a.accountNumber.slice(-4)}</option>)}</select>
          ) : filtered ? <Button variant="ghost" onClick={clear}>Clear</Button> : <span />}
        </div>

        {error ? <div className="p-5"><ErrorBanner message={errorMessage(error)} /></div>
          : isLoading ? <div className="space-y-3 p-5">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12" />)}</div>
          : !data?.data.length ? <EmptyState title={filtered ? 'No transactions match these filters' : 'No transactions yet'} body={filtered ? 'Try a different date range or clear the filters.' : 'When money moves, it will be listed here.'} action={filtered ? <Button variant="secondary" onClick={clear}>Clear filters</Button> : undefined} />
          : (
            <div className={clsx('transition-opacity', isFetching && 'opacity-60')}>
              <div className="sm:hidden"><TransactionRows rows={data.data} onSelect={setDetail} /></div>
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-left text-sm">
                  <thead><tr className="border-b border-line text-[13px] text-muted">
                    {['Date', 'Details', 'Type', 'Status', 'Amount'].map((h, i) => <th key={h} scope="col" className={clsx('px-5 py-3 font-semibold', i === 4 && 'text-right')}>{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-line">
                    {data.data.map((t) => (
                      <tr key={t.id} tabIndex={0} onClick={() => setDetail(t)} onKeyDown={(e) => e.key === 'Enter' && setDetail(t)} className="cursor-pointer transition-colors hover:bg-slate-50">
                        <td className="whitespace-nowrap px-5 py-3.5 text-muted">{dateTime(t.createdAt)}</td>
                        <td className="px-5 py-3.5"><p className="font-semibold">{counterparty(t)}</p><p className="font-mono text-xs text-muted">{t.reference}</p></td>
                        <td className="px-5 py-3.5">{titleCase(t.type)}</td>
                        <td className="px-5 py-3.5"><StatusBadge status={t.status} /></td>
                        <td className={clsx('money whitespace-nowrap px-5 py-3.5 text-right font-bold', amountTone(t))}>{signed(t)}</td>
                      </tr>))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[13px] text-muted">
                <span>{data.meta.total} transaction{data.meta.total === 1 ? '' : 's'} · page {data.meta.page} of {data.meta.pages}</span>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
                  <Button variant="secondary" size="sm" disabled={page >= data.meta.pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
          )}
      </Card>
      <TransactionDetail tx={detail} onClose={() => setDetail(null)} />
    </>
  );
}
