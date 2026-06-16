/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        radiant: {
          ink: '#070B16',
          void: '#0A1020',
          panel: '#111A30',
          line: '#1F355B',
          blue: '#38BDF8',
          teal: '#2DD4BF',
          violet: '#8B5CF6',
          green: '#22C55E',
          amber: '#F59E0B',
        },
      },
      fontFamily: {
        display: ['Aptos Display', 'Segoe UI Variable Display', 'Segoe UI', 'sans-serif'],
        sans: ['Aptos', 'Segoe UI Variable Text', 'Segoe UI', 'sans-serif'],
        mono: ['Cascadia Code', 'Consolas', 'monospace'],
      },
      boxShadow: {
        radiant: '0 28px 80px rgba(8, 15, 33, 0.42)',
        glow: '0 0 40px rgba(56, 189, 248, 0.2)',
      },
      backgroundImage: {
        'radiant-shell':
          'radial-gradient(circle at top left, rgba(56, 189, 248, 0.18), transparent 28%), radial-gradient(circle at 85% 15%, rgba(139, 92, 246, 0.14), transparent 30%), radial-gradient(circle at 50% 100%, rgba(34, 197, 94, 0.12), transparent 28%), linear-gradient(180deg, rgba(7, 11, 22, 1) 0%, rgba(10, 16, 32, 1) 100%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        orbit: {
          '0%': { transform: 'translateX(0px)', opacity: '0.4' },
          '50%': { transform: 'translateX(16px)', opacity: '1' },
          '100%': { transform: 'translateX(0px)', opacity: '0.4' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
      },
      animation: {
        float: 'float 8s ease-in-out infinite',
        orbit: 'orbit 3.8s ease-in-out infinite',
        shimmer: 'shimmer 12s ease infinite',
      },
    },
  },
  plugins: [],
}
