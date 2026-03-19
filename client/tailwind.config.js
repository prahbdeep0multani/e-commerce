/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#FDF5F0',
          100: '#FAEDE3',
          200: '#F4D5C1',
          300: '#EBB596',
          400: '#DF8C62',
          500: '#D06535',
          600: '#C1512A',
          700: '#A0421F',
          800: '#7E3318',
          900: '#612813',
        },
        forest: {
          50: '#EEF2EF',
          100: '#D5E0D7',
          200: '#ABBFAF',
          300: '#7D9D83',
          400: '#527A58',
          500: '#2B3A2F',
          600: '#253328',
          700: '#1D2B22',
          800: '#16221A',
          900: '#0F1A13',
        },
        cream: {
          50: '#FFFCF8',
          100: '#FAF7F2',
          200: '#F3EDE3',
          300: '#E8DDD0',
          400: '#D6C8B8',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Outfit"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-down': {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-out-right': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'bounce-in': {
          '0%': { opacity: '0', transform: 'scale(0.3)' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out forwards',
        'fade-in-down': 'fade-in-down 0.4s ease-out forwards',
        'slide-in-right': 'slide-in-right 0.35s cubic-bezier(0.32,0.72,0,1)',
        'slide-out-right': 'slide-out-right 0.35s cubic-bezier(0.32,0.72,0,1)',
        'scale-in': 'scale-in 0.2s ease-out forwards',
        'bounce-in': 'bounce-in 0.5s ease-out forwards',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0F1A13 0%, #1D2B22 50%, #3D1A0A 100%)',
        'card-gradient': 'linear-gradient(135deg, #FDF5F0 0%, #FFFCF8 100%)',
      },
    },
  },
  plugins: [],
};
