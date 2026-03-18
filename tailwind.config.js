/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        atlas: {
          50: '#eef6ff',
          100: '#d9eaff',
          200: '#b9d8ff',
          300: '#8fc0ff',
          400: '#5b9dff',
          500: '#2e79f6',
          600: '#1d5fd6',
          700: '#184cac',
          800: '#183f89',
          900: '#1a376f',
          950: '#122247',
        },
        ink: {
          50: '#f5f8fd',
          100: '#e8eef7',
          200: '#cfd9ea',
          300: '#adbed9',
          400: '#8399bd',
          500: '#657ca3',
          600: '#506486',
          700: '#42526d',
          800: '#39455a',
          900: '#162033',
          950: '#0a1020',
        },
        canvas: {
          DEFAULT: '#f7fbff',
          card: '#ffffff',
          border: '#d9e5f4',
          muted: '#6f829f',
          tint: '#edf4fb',
        },
        signal: {
          50: '#fef7e8',
          100: '#fdeabf',
          200: '#fbd78a',
          300: '#f7bf4f',
          400: '#f2a826',
          500: '#e58b11',
          600: '#c46a0c',
          700: '#9c4d0d',
          800: '#813d12',
          900: '#6d3414',
          950: '#401907',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'Segoe UI', 'sans-serif'],
        display: ['Syne', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 24px 60px rgba(20, 43, 84, 0.10)',
        glow: '0 20px 45px rgba(46, 121, 246, 0.18)',
      }
    },
  },
  plugins: [],
}
