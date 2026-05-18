import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        terracotta: {
          50: '#FDF4ED',
          100: '#FAE5D3',
          200: '#F4C9A6',
          300: '#EBA871',
          400: '#E18548',
          500: '#D66A2C',
          600: '#C25420',
          700: '#A1431C',
          800: '#82371C',
          900: '#6B2F1A',
        },
        olive: {
          50: '#F6F7F1',
          100: '#EAEEDD',
          200: '#D6DEBC',
          300: '#BAC892',
          400: '#9DB46C',
          500: '#819A52',
          600: '#647A3F',
          700: '#4F5F33',
          800: '#404C2C',
          900: '#353F27',
        },
        cream: {
          50: '#FEFCF8',
          100: '#FBF6EB',
          200: '#F6ECD6',
          300: '#EFDDB8',
          400: '#E5C892',
          500: '#D9B26D',
        },
        azulejo: '#2C6B8A',
        saffron: '#F4A742',
        burgundy: '#7B2E2E',
        ink: '#2A2520',
        'ink-soft': '#5C544A',
        paper: '#FBF6EB',
      },
      fontFamily: {
        display: ['Fraunces', 'Cormorant Garamond', 'Georgia', 'serif'],
        body: ['Inter', 'DM Sans', '-apple-system', 'sans-serif'],
        spanish: ['Lora', 'Source Serif Pro', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '16px',
        xl: '24px',
        '2xl': '32px',
      },
      boxShadow: {
        warm: '0 4px 20px rgba(214, 106, 44, 0.08)',
        card: '0 2px 12px rgba(42, 37, 32, 0.08)',
        'card-hover': '0 8px 32px rgba(42, 37, 32, 0.12)',
      },
      backgroundImage: {
        'azulejo-pattern': `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%232C6B8A' fill-opacity='0.04' fill-rule='evenodd'%3E%3Cpath d='M0 0h20v20H0V0zm20 20h20v20H20V20z'/%3E%3C/g%3E%3C/svg%3E")`,
      },
      animation: {
        'envelope-open': 'envelopeOpen 0.6s ease forwards',
        'float-in': 'floatIn 0.4s ease forwards',
        'pulse-red': 'pulseRed 1.5s ease-in-out infinite',
      },
      keyframes: {
        envelopeOpen: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        floatIn: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseRed: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
