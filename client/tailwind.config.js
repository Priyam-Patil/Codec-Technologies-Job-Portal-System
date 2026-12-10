/** @type {import('tailwindcss').Config} */
export default {
  content: { relative: true, files: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ] },
  theme: {
    extend: {
      // Preserve existing utility names while applying one accessible accent.
      colors: { brand: { DEFAULT:'#0f766e', soft:'#f0fdfa' }, accent: { DEFAULT:'#9a3412', soft:'#fff1eb', line:'#f4d4c8' }, blue: {
        50: '#f0fdfa', 100: '#ccfbf1', 200: '#99f6e4', 300: '#5eead4',
        400: '#2dd4bf', 500: '#0f766e', 600: '#0f766e', 700: '#115e59',
        800: '#134e4a', 900: '#0f172a', 950: '#042f2e',
      } },
    },
  },
  plugins: [],
}
