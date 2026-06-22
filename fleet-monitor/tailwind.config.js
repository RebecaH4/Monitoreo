/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: { bg: '#f8fafc', card: '#ffffff', hover: '#eef6ff', border: '#e6f0fb' },
      },
    },
  },
  plugins: [],
}
