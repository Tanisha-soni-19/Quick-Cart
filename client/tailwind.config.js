/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blinkit: {
          green: '#0c831f',
          darkgreen: '#086617',
          lightgreen: '#e8f5e9',
          yellow: '#f8cb46',
          bg: '#f4f6fb',
          card: '#ffffff',
          text: '#1c1c1c',
          muted: '#666666',
          border: '#e2e8f0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
