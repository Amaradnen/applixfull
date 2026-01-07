import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Google Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        applix: {
          bg: '#05060A',
          card: 'rgba(255,255,255,0.06)',
          border: 'rgba(255,255,255,0.10)',
          border2: 'rgba(255,255,255,0.14)',
          muted: 'rgba(255,255,255,0.72)',
          muted2: 'rgba(255,255,255,0.55)'
        }
      },
      boxShadow: {
        gem: '0 22px 90px rgba(0,0,0,0.65)',
        glow: '0 0 0 1px rgba(255,255,255,0.12), 0 20px 70px rgba(0,0,0,0.55)'
      }
    },
  },
  plugins: [],
}

export default config
