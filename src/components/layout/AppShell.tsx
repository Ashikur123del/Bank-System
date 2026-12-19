'use client';
import clsx from 'clsx';
import { ArrowDownUp, ArrowLeftRight, Landmark, LayoutDashboard, ListTree, LogOut, Menu, Moon, Send, Sun, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/States';
import { useLogoutMutation } from '@/store/api/authApi';
import { baseApi } from '@/store/api/baseApi';
import { useAppDispatch, useAppSelector, useIsBusy } from '@/store/hooks';
import { loggedOut } from '@/store/slices/authSlice';
import { setSidebar } from '@/store/slices/uiSlice';
import { titleCase } from '@/lib/format';
import { Logo } from './Logo';

const nav = {
  CUSTOMER: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/transfer', label: 'Send money', icon: Send },
    { href: '/requests', label: 'Deposits & Withdrawals', icon: ArrowDownUp },
    { href: '/loans', label: 'Loans', icon: Landmark },
    { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  ],
  STAFF: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/transactions', label: 'Transactions', icon: ListTree },
    { href: '/requests', label: 'Requests', icon: ArrowDownUp },
    { href: '/loans', label: 'Loans', icon: Landmark },
  ],
  ADMIN: [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/transactions', label: 'Transactions', icon: ListTree },
    { href: '/requests', label: 'Requests', icon: ArrowDownUp },
    { href: '/loans', label: 'Loans', icon: Landmark },
  ],
} as const;

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const dispatch = useAppDispatch();
  const { user, initialized } = useAppSelector((s) => s.auth);
  const open = useAppSelector((s) => s.ui.sidebarOpen);
  const busy = useIsBusy();
  const [logout] = useLogoutMutation();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = typeof window !== 'undefined' && localStorage.getItem('theme') === 'dark';
    setDark(saved);
    document.documentElement.classList.toggle('dark', saved);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  }

  useEffect(() => { if (initialized && !user) router.replace('/login'); }, [initialized, user, router]);
  useEffect(() => { dispatch(setSidebar(false)); }, [path, dispatch]);

  if (!initialized || !user) {
    return <div className="flex min-h-screen items-center justify-center"><div className="w-64 space-y-3"><Skeleton className="h-6" /><Skeleton className="h-4 w-2/3" /></div></div>;
  }

  async function signOut() {
    await logout().unwrap().catch(() => undefined);
    dispatch(loggedOut());
    dispatch(baseApi.util.resetApiState()); // never leave one user's cached data for the next
  }

  const items = nav[user.role];
  const sidebar = (
    <div className="flex h-full flex-col bg-ink px-4 py-5 text-slate-300">
      <div className="flex items-center justify-between px-2"><Logo />
        <div className="flex items-center gap-1">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button className="rounded-md p-1 hover:bg-white/10 lg:hidden" onClick={() => dispatch(setSidebar(false))} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
      </div>
      <nav className="mt-9 space-y-1" aria-label="Main">
        {items.map(({ href, label, icon: Icon }) => {
          const active = path === href || path.startsWith(`${href}/`);
          return (
            <Link key={href} href={href} aria-current={active ? 'page' : undefined}
              className={clsx('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors',
                active ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white')}>
              <Icon className={clsx('h-[18px] w-[18px]', active && 'text-brand-200')} aria-hidden />{label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-xl bg-white/5 p-3.5">
        <p className="truncate text-sm font-semibold text-white">{user.name}</p>
        <p className="truncate text-xs text-slate-400">{titleCase(user.role)} · {user.email}</p>
        <button onClick={signOut} className="mt-3 flex items-center gap-2 text-[13px] font-semibold text-slate-300 hover:text-white"><LogOut className="h-4 w-4" aria-hidden />Sign out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <div className={clsx('fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-brand-500 transition-opacity duration-300', busy ? 'animate-pulse opacity-100' : 'opacity-0')} aria-hidden />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {open && <div className="fixed inset-0 z-40 lg:hidden"><div className="absolute inset-0 bg-ink/50" onClick={() => dispatch(setSidebar(false))} /><div className="absolute inset-y-0 left-0 w-72 max-w-[85vw]">{sidebar}</div></div>}

      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-canvas/90 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={() => dispatch(setSidebar(true))} aria-label="Open menu" className="rounded-md p-1.5 hover:bg-slate-200/60"><Menu className="h-5 w-5" /></button>
        <Logo light={false} />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
