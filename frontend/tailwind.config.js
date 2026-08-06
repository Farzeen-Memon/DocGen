/** @type {import('tailwindcss').Config} */
const { tailwindColors } = require('./lib/design-system');

module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ...tailwindColors,
        // Spec Color Palette
        docgen: {
          bg:        '#021F21',
          sidebar:   '#014751',
          surface:   '#063238',
          accent:    '#37F4B5',
          text:      '#E6FEFF',
          secondary: '#9FD6D8',
          border:    'rgba(55,244,181,0.18)',
        },
        brand: {
          50: '#e6feff', 100: '#b5edee', 200: '#9fd6d8', 300: '#37f4b5',
          400: '#37f4b5', 500: '#014751', 600: '#063238', 700: '#021f21',
          800: '#01191a', 900: '#001112', 950: '#000a0b',
        },
        accent: {
          cyan: '#37f4b5', emerald: '#10b981', violet: '#8b5cf6',
          rose: '#f43f5e', amber: '#f59e0b',
        },
        dark: {
          bg: '#021F21', card: '#063238', border: 'rgba(55,244,181,0.18)', hover: '#014751',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass-gradient': 'linear-gradient(135deg, rgba(55,244,181,0.08) 0%, rgba(6,50,56,0.4) 100%)',
        'docgen-glow': 'radial-gradient(circle at 50% 0%, rgba(55,244,181,0.15) 0%, transparent 70%)',
        'stitch-grid': 'linear-gradient(to right, rgba(55,244,181,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(55,244,181,0.03) 1px, transparent 1px)',
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        inter: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'teal-sm': '0 0 12px rgba(55,244,181,0.15)',
        'teal-md': '0 0 20px rgba(55,244,181,0.25)',
        'teal-lg': '0 0 40px rgba(55,244,181,0.35)',
        'glass': '0 8px 32px 0 rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}
