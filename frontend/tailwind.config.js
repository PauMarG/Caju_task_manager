/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Colores de la marca Caju (basados en el logo)
        caju: {
          cyan: '#00D4FF',
          blue: '#0094FF',
          purple: '#7B2FFF',
          dark: '#1a1a2e',
          darker: '#16162a'
        }
      },
      backgroundImage: {
        'caju-gradient': 'linear-gradient(135deg, #00D4FF 0%, #0094FF 50%, #7B2FFF 100%)',
      }
    },
  },
  plugins: [],
}
