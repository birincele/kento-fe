/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: {
            50: '#f0f3f9',
            100: '#dde5f0',
            200: '#bfcee4',
            500: '#466c9f',
            800: '#1d2f47',
            950: '#0f172a', // Soft lacivert / deep slate
          },
          gold: {
            50: '#fbf8f3',
            100: '#f5edd9',
            200: '#eddcb5',
            500: '#c5a880', // Gold/Bronze accent
            600: '#b49363',
            700: '#9b7b4d',
          },
          sand: {
            50: '#faf9f6', // Kırık beyaz / Warm ivory
            100: '#f4f1ea', // Bej / Light sand
            200: '#e7e2d5',
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 8px -1px rgba(15, 23, 42, 0.03)',
        'premium-hover': '0 12px 30px -4px rgba(15, 23, 42, 0.08), 0 4px 12px -2px rgba(15, 23, 42, 0.04)',
      }
    },
  },
  plugins: [],
}
