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
<<<<<<< HEAD
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1', // Indigo
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Plus Jakarta Sans',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif'
        ],
      },
=======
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
>>>>>>> 38c1e147d611755ffa077acb9b72a4b2091a3065
    },
  },
  plugins: [],
}
