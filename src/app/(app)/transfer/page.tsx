'use client';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Receipt } from '@/components/transactions/TransactionDetail';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field, fieldClass } from '@/components/ui/Field';
import { Card, ErrorBanner, Skeleton } from '@/components/ui/States';
import { errorMessage, groupAccountNumber, money, titleCase } from '@/lib/format';
import { useGetMyAccountsQuery } from '@/store/api/accountsApi';
import { useTransferMutation } from '@/store/api/transactionsApi';
import type { Transaction } from '@/types';

function TransferForm() {
  const params = useSearchParams();
  const { data: accounts, isLoading } = useGetMyAccountsQuery();
  const [transfer, { isLoading: sending }] = useTransferMutation();

  const [fromId, setFromId] = useState(params.get('from') ?? '');
  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [pin, setPin] = useState('');
  const [touched, setTouched] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState<Transaction | null>(null);
  const [key, setKey] = useState(() => crypto.randomUUID()); // one key per attempt: double clicks cannot send twice

  const from = accounts?.find((a) => a.id === fromId) ?? accounts?.[0];
  const num = Number(amount);
  const errors = useMemo(() => ({
    to: !/^[A-Z0-9]{8,20}$/.test(to.trim().toUpperCase().replace(/\s/g, '')) ? 'Enter the recipient’s account number' : from && to.replace(/\s/g, '').toUpperCase() === from.accountNumber ? 'Choose a different account from the one you are sending from' : '',
    amount: !amount || !(num > 0) ? 'Enter an amount' : !/^\d+(\.\d{1,2})?$/.test(amount) ? 'Use at most two decimal places' : from && num > Number(from.maxSingleTransaction) ? `The limit per transfer is ${money(from.maxSingleTransaction)}` : from && num > Number(from.balance) - Number(from.minimumBalance) ? 'This is more than your available balance' : '',
  }), [to, amount, num, from]);
  const valid = !errors.to && !errors.amount && !!from;

  async function confirm() {
    if (!from) return;
    setServerError('');
    try {
      const tx = await transfer({ fromAccountId: from.id, toAccountNumber: to.replace(/\s/g, '').toUpperCase(), amount: num, description: note.trim() || undefined, pin, idempotencyKey: key }).unwrap();
      setReviewing(false); setDone(tx);
    } catch (e) { setServerError(errorMessage(e)); setPin(''); }
  }
  function reset() { setDone(null); setTo(''); setAmount(''); setNote(''); setPin(''); setTouched(false); setKey(crypto.randomUUID()); }

  if (isLoading) return <Skeleton className="h-96" />;

  if (done) {
    return (
      <Card className="mx-auto max-w-md p-6 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <CheckCircle2 className="h-11 w-11 text-brand-600" aria-hidden />
          <h2 className="mt-3 text-xl font-extrabold">Transfer sent</h2>
          <p className="mt-1 text-sm text-muted">Both accounts have been updated.</p>
        </div>
        <Receipt t={done} />
        <div className="mt-5 grid grid-cols-2 gap-3"><Button variant="secondary" onClick={reset}>Send another</Button><Link href="/dashboard" className="inline-flex items-center justify-center rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">Back to overview</Link></div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card className="p-5 sm:p-7">
        <form className="space-y-5" noValidate onSubmit={(e) => { e.preventDefault(); setTouched(true); if (valid) { setServerError(''); setReviewing(true); } }}>
          <Field label="From account" htmlFor="from">
            <select id="from" className={fieldClass()} value={from?.id ?? ''} onChange={(e) => setFromId(e.target.value)}>
              {accounts?.map((a) => <option key={a.id} value={a.id}>{titleCase(a.type)} · {groupAccountNumber(a.accountNumber)} · {money(a.balance)}</option>)}
            </select>
          </Field>
          <Field label="Recipient account number" htmlFor="to" error={touched ? errors.to : ''} hint="Use another customer’s number, or one of your own accounts.">
            <input id="to" value={to} onChange={(e) => setTo(e.target.value)} className={`${fieldClass(touched ? errors.to : '')} font-mono uppercase`} placeholder="BNK0000000000" autoComplete="off" />
          </Field>
          <Field label="Amount" htmlFor="amount" error={touched ? errors.amount : ''}>
            <div className="relative"><span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-semibold text-muted">৳</span>
              <input id="amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} className={`${fieldClass(touched ? errors.amount : '')} money pl-8`} placeholder="0.00" /></div>
          </Field>
          <Field label="Note (optional)" htmlFor="note">
            <input id="note" maxLength={140} value={note} onChange={(e) => setNote(e.target.value)} className={fieldClass()} placeholder="What is this for?" />
          </Field>
          <Button type="submit" className="w-full sm:w-auto">Review transfer<ArrowRight className="h-4 w-4" aria-hidden /></Button>
        </form>
      </Card>

      <aside className="space-y-4">
        <Card className="p-5">
          <p className="flex items-center gap-2 text-sm font-bold"><Info className="h-4 w-4 text-brand-600" aria-hidden />Limits for this account</p>
          {from && <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted">Per transfer</dt><dd className="money font-semibold">{money(from.maxSingleTransaction)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Per day</dt><dd className="money font-semibold">{money(from.dailyTransferLimit)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Keep at least</dt><dd className="money font-semibold">{money(from.minimumBalance)}</dd></div>
          </dl>}
        </Card>
        <p className="px-1 text-[13px] leading-relaxed text-muted">Transfers between your own accounts are free. Sending to another customer costs 0.1%, up to ৳50. You will confirm with your PIN before anything moves.</p>
      </aside>

      <Dialog open={reviewing} onClose={() => !sending && setReviewing(false)} title="Confirm transfer"
        footer={<><Button variant="secondary" className="flex-1" onClick={() => setReviewing(false)} disabled={sending}>Cancel</Button>
          <Button className="flex-1" loading={sending} disabled={pin.length < 4} onClick={confirm}>Send {Number.isFinite(num) ? money(num) : ''}</Button></>}>
        <dl className="divide-y divide-line text-sm">
          <div className="flex justify-between gap-6 pb-3"><dt className="text-muted">From</dt><dd className="text-right font-semibold">{from && `${titleCase(from.type)} · …${from.accountNumber.slice(-4)}`}</dd></div>
          <div className="flex justify-between gap-6 py-3"><dt className="text-muted">To</dt><dd className="font-mono font-semibold">{to.replace(/\s/g, '').toUpperCase()}</dd></div>
          <div className="flex justify-between gap-6 pt-3"><dt className="text-muted">Amount</dt><dd className="money text-base font-extrabold">{money(num || 0)}</dd></div>
        </dl>
        <div className="mt-5">
          <Field label="Transaction PIN" htmlFor="pin">
            <input id="pin" type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} className={`${fieldClass()} tracking-[0.5em]`} />
          </Field>
        </div>
        {serverError && <div className="mt-4"><ErrorBanner message={serverError} /></div>}
      </Dialog>
    </div>
  );
}

export default function TransferPage() {
  return (
    <>
      <PageHeader title="Send money" subtitle="Transfer to your own accounts or to another customer of the bank." />
      <Suspense fallback={<Skeleton className="h-96" />}><TransferForm /></Suspense>
    </>
  );
}
