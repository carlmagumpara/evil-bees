/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Orbitron"', '"Rajdhani"', 'system-ui', 'sans-serif'],
        sans: ['"Rajdhani"', 'system-ui', 'sans-serif']
      },
      colors: {
        hive: {
          amber: '#f59e0b',
          yellow: '#facc15',
          red: '#ef4444',
          cyan: '#06b6d4',
          purple: '#a855f7',
          dark: '#09090b'
        }
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'radar-sweep': 'spin 3s linear infinite'
      }
    }
  },
  plugins: []
};
