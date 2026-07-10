/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    // Dynamic color classes used in components
    'text-neon-blue', 'text-neon-green', 'text-neon-red', 'text-neon-amber',
    'text-purple-400', 'text-cyan-400', 'text-blue-400', 'text-red-400', 'text-green-400', 'text-indigo-400',
    'bg-neon-blue', 'bg-neon-green', 'bg-neon-red', 'bg-neon-amber',
    'bg-neon-blue/5', 'bg-neon-blue/10', 'bg-neon-blue/20', 'bg-neon-blue/30',
    'bg-neon-green/5', 'bg-neon-green/10', 'bg-neon-green/20', 'bg-neon-green/30',
    'bg-neon-red/5', 'bg-neon-red/10', 'bg-neon-red/20', 'bg-neon-red/30',
    'bg-neon-amber/5', 'bg-neon-amber/10', 'bg-neon-amber/20', 'bg-neon-amber/30',
    'bg-purple-400/10', 'bg-cyan-400/10', 'bg-blue-400/10', 'bg-red-400/10', 'bg-green-400/10',
    'border-neon-blue', 'border-neon-green', 'border-neon-red', 'border-neon-amber',
    'border-neon-blue/30', 'border-neon-blue/50',
    'border-neon-green/30', 'border-neon-green/50',
    'border-neon-red/30', 'border-neon-red/50',
    'border-neon-amber/30', 'border-neon-amber/50',
    'border-purple-400', 'border-purple-500/30', 'border-purple-500/50',
    'border-cyan-400', 'border-cyan-500/30',
    'border-blue-400', 'border-red-400', 'border-green-400', 'border-indigo-400',
  ],
  theme: {
    extend: {
      colors: {
        'neon-blue': '#00d4ff',
        'neon-green': '#00ff88',
        'neon-red': '#ff4757',
        'neon-amber': '#ffa502',
        'dark-900': '#0a0a0f',
        'dark-800': '#12121a',
        'dark-700': '#1a1a25',
        'dark-600': '#252533',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px currentColor, 0 0 10px currentColor' },
          '100%': { boxShadow: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
