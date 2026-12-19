import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
      colors: {
        ink: { DEFAULT: '#0C1B2A', 800: '#13283B', 700: '#1D3A52', 600: '#2C4C66' },
        brand: { 50: '#EAF4F2', 100: '#CDE5E1', 200: '#9DCBC4', 500: '#12877A', 600: '#0B6B61', 700: '#0B5D55', 800: '#084A44' },
        canvas: '#F3F5F7',
        line: '#E2E7EC',
        muted: '#5B6B7A',
        warn: { 50: '#FDF5E6', 700: '#8A5A0B' },
        danger: { 50: '#FDEDEC', 600: '#B42318', 700: '#912018' },
      },
      boxShadow: { card: '0 1px 2px rgba(12,27,42,.04), 0 0 0 1px #E2E7EC', pop: '0 24px 60px -12px rgba(12,27,42,.35)' },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
} satisfies Config;
