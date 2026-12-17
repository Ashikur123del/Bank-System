import clsx from 'clsx';
import { titleCase } from '@/lib/format';

const tone: Record<string, string> = {
  COMPLETED: 'bg-brand-50 text-brand-800', ACTIVE: 'bg-brand-50 text-brand-800',
  PENDING: 'bg-warn-50 text-warn-700',
  FAILED: 'bg-danger-50 text-danger-700', BLOCKED: 'bg-danger-50 text-danger-700',
  REVERSED: 'bg-slate-100 text-slate-700', FROZEN: 'bg-sky-50 text-sky-800', INACTIVE: 'bg-slate-100 text-slate-700',
};
export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold', tone[status] ?? 'bg-slate-100 text-slate-700')}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />{titleCase(status)}
    </span>
  );
}
