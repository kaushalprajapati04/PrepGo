/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'prep-dark-bg': '#02191F',
        'prep-primary-dark': '#032B2C',
        'prep-deep-teal': '#006D63',
        'prep-teal': '#00BFA5',
        'prep-teal-light': '#14D4B5',
        'prep-pink': '#FF287A',
        'prep-orange': '#FF9E19',
        'prep-yellow': '#FFD21F',
        'prep-light-bg': '#F8FAFC',
        'prep-text-dark': '#17313C',
        'prep-muted': '#64748B',
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'],
      },
      backgroundImage: {
        'prep-gradient': 'linear-gradient(135deg, #FF287A 0%, #FF9E19 50%, #FFD21F 100%)',
        'prep-teal-gradient': 'linear-gradient(135deg, #00BFA5 0%, #14D4B5 100%)',
      }
    },
  },
  plugins: [],
}
