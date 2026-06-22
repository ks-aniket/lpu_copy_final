/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.06), 0 18px 50px rgba(15,23,42,0.16)',
      },
      colors: {
        ink: {
          50: '#f8fafc',
          100: '#eef2ff',
          200: '#dbe3f4',
          300: '#b8c4db',
          400: '#7f8faa',
          500: '#52627d',
          600: '#344158',
          700: '#223046',
          800: '#132134',
          900: '#0b1524',
        },
        accent: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
        },
        warm: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',
        },
      },
      backgroundImage: {
        'dashboard-radial': 'radial-gradient(circle at top left, rgba(16,185,129,0.22), transparent 33%), radial-gradient(circle at 85% 15%, rgba(249,115,22,0.18), transparent 28%), linear-gradient(180deg, #09111d 0%, #0f172a 45%, #111827 100%)',
      },
    },
  },
  plugins: [],
};