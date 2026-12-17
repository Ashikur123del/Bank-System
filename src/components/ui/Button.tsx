import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import { ButtonHTMLAttributes, forwardRef } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; loading?: boolean; size?: 'md' | 'sm' };
const styles = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 active:bg-brand-800 disabled:bg-brand-700/50',
  secondary: 'bg-white text-ink shadow-card hover:bg-slate-50 disabled:text-slate-400',
  ghost: 'text-muted hover:bg-slate-100 hover:text-ink',
  danger: 'bg-danger-600 text-white hover:bg-danger-700',
};
export const Button = forwardRef<HTMLButtonElement, Props>(({ variant = 'primary', size = 'md', loading, className, children, disabled, ...rest }, ref) => (
  <button ref={ref} disabled={disabled || loading}
    className={clsx('inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed',
      size === 'md' ? 'px-4 py-2.5 text-sm' : 'px-3 py-1.5 text-[13px]', styles[variant], className)} {...rest}>
    {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
    {children}
  </button>
));
Button.displayName = 'Button';
