/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/renderer/src/**/*.{js,ts,jsx,tsx}', './src/renderer/index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cat1: '#dc2626',
        cat2: '#d97706',
        cat3: '#2563eb',
      }
    }
  },
  plugins: []
}
