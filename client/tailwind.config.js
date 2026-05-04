/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bank: {
          primary: '#1a237e',
          secondary: '#283593',
          accent: '#7c4dff',
          gold: '#ffd700',
          dark: '#0d1117',
          card: '#161b22',
        }
      }
    },
  },
  plugins: [],
}
