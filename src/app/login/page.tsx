'use client';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { Guilloche } from '@/components/layout/Guilloche';
import { Logo } from '@/components/layout/Logo';
import { Button } from '@/components/ui/Button';
import { Field, fieldClass } from '@/components/ui/Field';
import { ErrorBanner } from '@/components/ui/States';
import { errorMessage } from '@/lib/format';
import { useLoginMutation } from '@/store/api/authApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCredentials } from '@/store/slices/authSlice';

const demos = [
  { label: 'Customer', email: 'customer@bank.demo' },
  { label: 'Bank staff', email: 'staff@bank.demo' },
  { label: 'Admin', email: 'admin@bank.demo' },
];

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const [login, { isLoading, error }] = useLoginMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => { if (user) router.replace(user.role === 'CUSTOMER' ? '/dashboard' : '/transactions'); }, [user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const res = await login({ email: email.trim(), password });
    if ('data' in res && res.data) dispatch(setCredentials(res.data));
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink text-white lg:block">
        <Guilloche className="absolute inset-0 h-full w-full text-brand-500/25" id="login-g" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />
          <div className="max-w-md">
            <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight">Every transfer recorded, traceable and balanced to the cent.</h1>
            <p className="mt-5 text-[15px] leading-relaxed text-slate-300">Manage accounts, send money and follow every transaction with a full audit trail behind it.</p>
          </div>
          <p className="flex items-center gap-2 text-[13px] text-slate-400"><ShieldCheck className="h-4 w-4" aria-hidden />Simulated banking environment. No real money moves here.</p>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden"><Logo light={false} /></div>
          <h2 className="text-2xl font-extrabold tracking-tight">Sign in</h2>
          <p className="mt-1.5 text-sm text-muted">Use the email your bank registered for you.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
            {error && <ErrorBanner message={errorMessage(error)} />}
            <Field label="Email" htmlFor="email">
              <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass()} placeholder="name@example.com" />
            </Field>
            <Field label="Password" htmlFor="password">
              <div className="relative">
                <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`${fieldClass()} pr-11`} />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 px-3.5 text-muted hover:text-ink">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>
            <Button type="submit" loading={isLoading} className="w-full" disabled={!email || !password}>Sign in</Button>
          </form>

          <div className="mt-9 rounded-xl border border-dashed border-slate-300 p-4">
            <p className="text-[13px] font-semibold">Demo access</p>
            <p className="mt-0.5 text-[13px] text-muted">Fills the form. Password for every demo user: <span className="font-semibold text-ink">Password@123</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              {demos.map((d) => (
                <Button key={d.email} type="button" variant="secondary" size="sm" onClick={() => { setEmail(d.email); setPassword('Password@123'); }}>{d.label}</Button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
