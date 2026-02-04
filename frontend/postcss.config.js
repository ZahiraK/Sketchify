/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", 
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6366F1',
        secondary: '#A1A3FE',
        dark: '#000000',
        grayText: '#6B7280',
        inputBorder: '#D1D5DB'
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '40px',
        '5xl': '60px',
      }
    },
  },
  plugins: [],
}