/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-green': '#00ed64',
        'brand-green-dark': '#00684a',
        'brand-teal-deep': '#001e2b',
        'brand-teal': '#003d4f',
        'canvas': '#ffffff',
        'ink': '#001e2b',
        'on-dark': '#ffffff',
        'on-dark-muted': '#a8b3bc',
        'charcoal': '#1c2d38',
        'mongodb-slate': '#3d4f5b',
        'steel': '#5c6c7a',
        'hairline': '#e1e5e8',
        'hairline-dark': '#1c2d38',
        'on-primary': '#001e2b',
      },
      fontFamily: {
        'euclid': ['"Inter"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        'pill': '9999px',
        'card': '12px',
        'input': '8px',
      },
    },
  },
  plugins: [],
}
