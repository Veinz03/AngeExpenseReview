/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        rose: {
          50: '#fff7f9',
          100: '#fbe8ed',
          200: '#f4d0da',
          300: '#e8a0b4',
          400: '#d9829d',
          500: '#c97891',
          700: '#8e5065',
        },
        ink: '#40343a',
        sage: '#a8c9ae',
        peach: '#f2b9a5',
      },
      boxShadow: {
        soft: '0 12px 32px rgba(111, 69, 84, 0.07)',
      },
      fontFamily: {
        sans: ['Inter', 'Avenir Next', 'Segoe UI', 'sans-serif'],
        display: ['DM Serif Display', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
