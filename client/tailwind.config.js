/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142D4E',
          light: '#1E4273',
          dark: '#0D1E36',
        },
        teal: {
          DEFAULT: '#1CA6A3',
          light: '#24C7C3',
          dark: '#147D7B',
        },
        sand: '#F8FAFC',
        accent: {
          DEFAULT: '#F4A261',
          hover: '#E78F48',
        },
        slateDark: '#263445',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
