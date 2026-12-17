/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        card: v('card'),
        ink: v('ink'),
        mute: v('mute'),
        accent: v('accent'),
        dai: v('dai'),
        gold: v('gold'),
        line: v('line'),
        // 固定色（日曆色點）
        dot: { gold: '#C5A265', dai: '#5B7078', tan: '#8C6A4A' },
      },
      fontFamily: {
        serif: ['"Noto Serif TC"', '"Songti TC"', 'serif'],
        sans: ['"Noto Sans TC"', '"PingFang TC"', 'system-ui', 'sans-serif'],
        num: ['Inter', '"Noto Sans TC"', 'sans-serif'],
      },
      borderRadius: { card: '20px', xl2: '24px' },
      transitionTimingFunction: { zen: 'cubic-bezier(0.45, 0, 0.55, 1)' },
      transitionDuration: { 400: '400ms', 500: '500ms', 600: '600ms' },
      letterSpacing: { sutra: '0.06em' },
      lineHeight: { sutra: '2', body: '1.65' },
      boxShadow: {
        glow: '0 0 40px -8px rgb(var(--gold) / 0.35)',
        soft: '0 8px 30px -12px rgb(var(--ink) / 0.12)',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'none' } },
        sheetUp: { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        shimmer: { '0%,100%': { opacity: 0.55 }, '50%': { opacity: 1 } },
      },
      animation: {
        fadeUp: 'fadeUp 500ms cubic-bezier(0.45,0,0.55,1) both',
        sheetUp: 'sheetUp 480ms cubic-bezier(0.45,0,0.55,1) both',
        fadeIn: 'fadeIn 400ms ease-in-out both',
        shimmer: 'shimmer 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
