'use client';
import clsx from 'clsx';
import { dateTime, money, titleCase } from '@/lib/format';
import type { Transaction } from '@/types';
import { StatusBadge } from '@/components/ui/Badge';

export function counterparty(t: Transaction) {
  if (t.direction === 'OUT') return t.receiver?.name ?? 'Bank';
  if (t.direction === 'IN') return t.sender?.name ?? 'Bank';
  if (t.direction === 'INTERNAL') return 'Between your accounts';
  return `${t.sender?.name ?? 'Bank'} to ${t.receiver?.name ?? 'Bank'}`;
}
export const signed = (t: Transaction) =>
  t.direction === 'OUT' ? `−${money(Number(t.amount) + Number(t.fee))}` : t.direction === 'IN' ? `+${money(t.amount)}` : money(t.amount);
export const amountTone = (t: Transaction) => (t.direction === 'IN' ? 'text-brand-700' : 'text-ink');

export function TransactionRows({ rows, onSelect, compact }: { rows: Transaction[]; onSelect?: (t: Transaction) => void; compact?: boolean }) {
  return (
    <ul className="divide-y divide-line">
      {rows.map((t) => (
        <li key={t.id}>
          <button onClick={() => onSelect?.(t)} className={clsx('flex w-full items-center justify-between gap-4 px-5 text-left transition-colors hover:bg-slate-50', compact ? 'py-3' : 'py-3.5')}>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{counterparty(t)}</p>
              <p className="mt-0.5 truncate text-[13px] text-muted">{titleCase(t.type)} · {dateTime(t.createdAt)}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className={clsx('money text-sm font-bold', amountTone(t))}>{signed(t)}</p>
              {t.status !== 'COMPLETED' && <div className="mt-1"><StatusBadge status={t.status} /></div>}
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}
