import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#d9e6ff',
          200: '#bcd3ff',
          300: '#8eb6ff',
          400: '#598eff',
          500: '#3366f5',
          600: '#1f47e0',
          700: '#1a37b5',
          800: '#1b3190',
          900: '#1c2e72',
        },
        accent: {
          50: '#fff8ec',
          100: '#ffefd3',
          200: '#ffdaa5',
          300: '#ffc06d',
          400: '#ff9b32',
          500: '#ff7d0a',
          600: '#f06000',
          700: '#c74702',
          800: '#9e380b',
          900: '#7f300c',
        },
        ink: {
          50: '#f6f7f9',
          100: '#eceef2',
          200: '#d5dae3',
          300: '#b0bacb',
          400: '#8494ad',
          500: '#647693',
          600: '#4f5e79',
          700: '#414c62',
          800: '#394253',
          900: '#111827',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.05), 0 8px 24px -12px rgba(16,24,40,.16)',
        lift: '0 12px 40px -16px rgba(16,24,40,.28)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up .5s cubic-bezier(.22,1,.36,1) both',
        'fade-in': 'fade-in .4s ease both',
      },
    },
  },
  plugins: [],
};

export default config;
