/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
      colors: {
        brand: { DEFAULT: '#1a1a1a', muted: '#666', light: '#f5f5f3', border: '#e5e5e5', accent: '#2563eb' }
      }
    }
  },
  plugins: [],
};
