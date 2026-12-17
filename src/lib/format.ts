const nf = new Intl.NumberFormat('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (v: string | number) => `৳${nf.format(Number(v))}`;
export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const dateOnly = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
export const titleCase = (s: string) => s.toLowerCase().replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
export const groupAccountNumber = (n: string) => n.replace(/^(\w{3})(\d{4})(\d{3,})$/, '$1 $2 $3');

/** Turns an RTK Query / NestJS error into one readable sentence. */
export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const e = err as { status?: number | string; data?: { message?: string | string[] } };
  if (e?.status === 'FETCH_ERROR') return 'Cannot reach the server. Check your connection and try again.';
  const m = e?.data?.message;
  if (Array.isArray(m)) return m[0];
  return m || fallback;
}
