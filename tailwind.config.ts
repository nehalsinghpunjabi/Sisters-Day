import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          bg: '#09090B',
          surface: '#18181B',
          primary: '#FAFAFA',
          secondary: '#A1A1AA',
        },
        accent: '#F4C2C2',
        gold: '#E6C78B',
        paper: {
          DEFAULT: '#F2EDE4',
          shade: '#E4DCCE',
          ink: '#2A2622',
          faint: '#6B635A',
        },
        ember: '#FF8A3C',
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        hand: ['var(--font-caveat)', 'cursive'],
        receipt: [
          'var(--font-cutive)',
          'var(--font-courier)',
          'ui-monospace',
          'monospace',
        ],
      },
      letterSpacing: {
        widest2: '0.28em',
        widest3: '0.45em',
      },
      transitionTimingFunction: {
        cinematic: 'cubic-bezier(0.22, 1, 0.36, 1)',
        breathe: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          '50%': { transform: 'translate3d(0, -10px, 0) rotate(0.35deg)' },
        },
        breathe: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.75' },
        },
        shimmer: {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        float: 'float 9s ease-in-out infinite',
        breathe: 'breathe 5s ease-in-out infinite',
        shimmer: 'shimmer 3.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
