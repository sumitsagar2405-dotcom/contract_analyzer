/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#07101E',
          900: '#0B182C',
          800: '#122540',
          700: '#1B355B',
          600: '#274A7A',
        },
        brass: {
          50: '#FBF8EE',
          100: '#F4ECDA',
          200: '#E8D5AA',
          300: '#D9BC77',
          400: '#CFA751',
          500: '#C59638',
          600: '#A67A27',
          700: '#845E20',
        },
        parchment: {
          50: '#FCFBF9',
          100: '#F7F5F0',
          200: '#EEEAE2',
          300: '#E2DCD0',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        executive: '0 10px 40px -10px rgba(11, 24, 44, 0.12)',
        'executive-lg': '0 24px 60px -15px rgba(11, 24, 44, 0.2)',
        brass: '0 10px 30px -8px rgba(197, 150, 56, 0.35)',
      },
      backgroundImage: {
        'navy-radial':
          'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(197,150,56,0.18), transparent 60%), linear-gradient(180deg, #07101E 0%, #0B182C 55%, #122540 100%)',
        'gold-gradient':
          'linear-gradient(135deg, #D9BC77 0%, #C59638 50%, #A67A27 100%)',
        'subtle-grid':
          'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
