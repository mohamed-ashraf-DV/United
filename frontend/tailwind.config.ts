import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './features/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4F9FC', 'paper-2': '#E3F0F7', ink: '#0A2A42', 'ink-2': '#0F3853', graphite: '#1B4966',
        signal: '#0094AE', 'signal-dim': '#007F96', olive: '#2F7FA3', mute: '#587286', line: 'rgba(10,42,66,0.14)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui'],
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: { DEFAULT: '8px', md: '8px', lg: '12px' },
      boxShadow: { card: '0 1px 2px rgba(10,42,66,0.05), 0 4px 16px rgba(10,42,66,0.05)', pop: '0 8px 30px rgba(10,42,66,0.12)' },
      keyframes: { 'fade-in': { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } } },
      animation: { 'fade-in': 'fade-in 0.35s ease-out both' },
      letterSpacing: { tightest: '-0.03em' },
    },
  },
  plugins: [],
};
export default config;
