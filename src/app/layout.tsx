import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const sans = Manrope({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
export const metadata: Metadata = { title: 'Meridian Bank', description: 'Digital banking for customers, staff and administrators' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="font-sans"><Providers>{children}</Providers></body>
    </html>
  );
}
