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
          blue: '#1e40af',       // Azul principal botones / stepper
          darkBlue: '#0f172a',   // Sidebar azul oscuro
          green: '#059669',      // Verdes de estado / completado
          accent: '#2563eb',     // Azul brillante
          bg: '#f8fafc',         // Fondo general claro
        }
      }
    },
  },
  plugins: [],
}