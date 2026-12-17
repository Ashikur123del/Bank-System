'use client';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { dateTime, money, titleCase } from '@/lib/format';
import type { Transaction } from '@/types';
import { counterparty } from './TransactionList';

export function Receipt({ t }: { t: Transaction }) {
  const [copied, setCopied] = useState(false);
  const row = (k: string, v: React.ReactNode) => (
    <div className="flex items-start justify-between gap-6 py-2.5 text-sm"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
  );
  return (
    <div>
      <div className="mb-4 text-center">
        <p className="money text-3xl font-extrabold">{money(t.amount)}</p>
        <div className="mt-2"><StatusBadge status={t.status} /></div>
      </div>
      <dl className="divide-y divide-line border-y border-line">
        {row('Type', titleCase(t.type))}
        {row(t.direction === 'IN' ? 'From' : 'To', counterparty(t))}
        {t.sender && row('From account', t.sender.accountNumber)}
        {t.receiver && row('To account', t.receiver.accountNumber)}
        {row('Fee', money(t.fee))}
        {t.description && row('Note', t.description)}
        {row('Date', dateTime(t.createdAt))}
        {t.balanceAfter && row('Balance after', money(t.balanceAfter))}
        {row('Reference', <span className="font-mono text-[13px]">{t.reference}</span>)}
      </dl>
      <Button variant="secondary" size="sm" className="mt-4 w-full"
        onClick={() => { void navigator.clipboard.writeText(t.reference); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
        {copied ? <><Check className="h-4 w-4" />Copied</> : <><Copy className="h-4 w-4" />Copy reference</>}
      </Button>
    </div>
  );
}

export function TransactionDetail({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  return <Dialog open={!!tx} onClose={onClose} title="Transaction details">{tx && <Receipt t={tx} />}</Dialog>;
}
