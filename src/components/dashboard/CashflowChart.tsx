'use client';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { money } from '@/lib/format';

export function CashflowChart({ data }: { data: { month: string; in: number; out: number }[] }) {
  return (
    <div>
      <div className="mb-3 flex gap-5 text-[13px] text-muted">
        <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-brand-600" />Money in</span>
        <span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-ink-600" />Money out</span>
      </div>
      <div className="h-64" role="img" aria-label="Monthly money in versus money out for the last six months">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4} margin={{ left: -8, right: 4, top: 4 }}>
            <CartesianGrid vertical={false} stroke="#E2E7EC" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#5B6B7A' }} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#5B6B7A' }} tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)} />
            <Tooltip cursor={{ fill: '#F3F5F7' }} formatter={(v: number) => money(v)} contentStyle={{ borderRadius: 10, border: '1px solid #E2E7EC', fontSize: 13 }} />
            <Bar dataKey="in" name="Money in" fill="#0B6B61" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="out" name="Money out" fill="#2C4C66" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
