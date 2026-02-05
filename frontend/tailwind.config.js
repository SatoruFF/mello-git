/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#16151a',
        'bg-card': '#1e1d23',
        'bg-input': '#25242b',
        border: '#2d2c34',
        text: '#e8e4df',
        'text-muted': '#8a8694',
        accent: '#e8a84a',
        'accent-dim': '#c4923d',
        success: '#6bcf7f',
        danger: '#e07a7a',
      },
      borderRadius: {
        'radius': '12px',
        'radius-sm': '8px',
      },
    },
  },
  plugins: [],
}
