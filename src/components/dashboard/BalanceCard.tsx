'use client';
import { Check, Copy, Send } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Guilloche } from '@/components/layout/Guilloche';
import { StatusBadge } from '@/components/ui/Badge';
import { groupAccountNumber, money, titleCase } from '@/lib/format';
import type { Account } from '@/types';

/** The signature element of the product: a passbook-style panel with banknote engraving. */
export function BalanceCard({ account }: { account: Account }) {
  const [copied, setCopied] = useState(false);
  return (
    <section className="relative overflow-hidden rounded-xl2 bg-brand-700 p-6 text-white shadow-pop sm:p-8" aria-label="Selected account">
      <Guilloche className="absolute inset-0 h-full w-full text-white/[0.09]" id="bal-g" />
      <div className="relative flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="text-sm font-semibold text-brand-100">{titleCase(account.type)} account</p>
          <p className="money mt-2 text-4xl font-extrabold sm:text-5xl">{money(account.balance)}</p>
          <p className="mt-1.5 text-[13px] text-brand-100">Available balance</p>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <span className={account.status === 'ACTIVE' ? '' : 'rounded-full bg-white px-0.5'}><StatusBadge status={account.status} /></span>
          <Link href={`/transfer?from=${account.id}`} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-brand-800 transition-colors hover:bg-brand-50">
            <Send className="h-4 w-4" aria-hidden />Send money
          </Link>
        </div>
      </div>
      <div className="relative mt-8 flex items-center gap-2 border-t border-white/15 pt-4">
        <span className="font-mono text-[15px] tracking-wider">{groupAccountNumber(account.accountNumber)}</span>
        <button aria-label="Copy account number" className="rounded-md p-1.5 text-brand-100 hover:bg-white/10 hover:text-white"
          onClick={() => { void navigator.clipboard.writeText(account.accountNumber); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </section>
  );
}
