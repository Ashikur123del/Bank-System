import clsx from 'clsx';
import { AlertCircle } from 'lucide-react';
import { ReactNode } from 'react';

export const Skeleton = ({ className }: { className?: string }) => <div className={clsx('animate-pulse rounded-md bg-slate-200/70', className)} />;

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <p className="text-base font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-lg bg-danger-50 px-3.5 py-3 text-sm text-danger-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><span>{message}</span>
    </div>
  );
}

export const Card = ({ className, children }: { className?: string; children: ReactNode }) =>
  <div className={clsx('rounded-xl bg-white shadow-card', className)}>{children}</div>;
