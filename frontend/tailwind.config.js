/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rpg: {
          bg: '#0a0d14',
          panel: '#111726',
          panelBorder: '#222f46',
          card: '#161f33',
          cardHover: '#1c2842',
          gold: '#f59e0b',
          goldLight: '#fde68a',
          goldDark: '#b45309',
          xp: '#3b82f6',
          xpLight: '#93c5fd',
          streak: '#f97316',
          accent: '#8b5cf6',
          accentHover: '#a78bfa',
          intellect: '#38bdf8',
          strength: '#ef4444',
          vitality: '#10b981',
          discipline: '#f59e0b',
          creativity: '#ec4899',
        },
      },
      fontFamily: {
        rpg: ['Cinzel', 'Cinzel Decorative', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'gold-glow': '0 0 25px rgba(245, 158, 11, 0.35)',
        'blue-glow': '0 0 25px rgba(59, 130, 246, 0.35)',
        'purple-glow': '0 0 25px rgba(139, 92, 246, 0.35)',
        'rpg-panel': '0 10px 30px -10px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
}
