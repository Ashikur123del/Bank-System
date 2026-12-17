'use client';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, ErrorBanner, Skeleton } from '@/components/ui/States';
import { money } from '@/lib/format';
import { useGetAdminOverviewQuery } from '@/store/api/analyticsApi';

const COLORS = ['#0f766e', '#0284c7', '#6366f1', '#f59e0b', '#ef4444'];

export function AdminOverview({ role }: { role: string }) {
  const { data, isLoading, error } = useGetAdminOverviewQuery();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`${role === 'ADMIN' ? 'Admin' : 'Staff'} Overview`} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title={`${role === 'ADMIN' ? 'Admin' : 'Staff'} Overview`} />
        <ErrorBanner message="Could not load banking analytics." />
      </div>
    );
  }

  const stats = [
    { label: 'Total Customers', value: String(data.totalCustomers) },
    { label: 'Total Bank Accounts', value: String(data.totalAccounts) },
    { label: 'Total Bank Balance', value: money(data.totalBalanceCents) },
    { label: 'Total Deposits', value: money(data.totalDepositsCents) },
    { label: 'Total Withdrawals', value: money(data.totalWithdrawalsCents) },
    { label: 'Total Transactions', value: String(data.totalTransactions) },
    { label: 'Pending Loans', value: String(data.pendingLoans) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${role === 'ADMIN' ? 'Admin' : 'Bank Staff'} Overview`}
        subtitle="Real-time banking metrics, transaction volume, and loan statistics"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">
            Monthly Transaction Volume (Deposits vs Withdrawals vs Transfers)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyVolume}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="deposits" name="Deposits" fill="#0f766e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="withdrawals" name="Withdrawals" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="transfers" name="Transfers" fill="#0284c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Account Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.accountDistribution}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {data.accountDistribution.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
