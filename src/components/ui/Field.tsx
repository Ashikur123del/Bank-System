import clsx from 'clsx';
import { ReactNode } from 'react';

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-ink">{label}</label>
      {children}
      {error ? <p role="alert" className="mt-1.5 text-[13px] text-danger-600">{error}</p>
        : hint ? <p className="mt-1.5 text-[13px] text-muted">{hint}</p> : null}
    </div>
  );
}
export const fieldClass = (error?: string) => clsx('field', error && 'field-error');
