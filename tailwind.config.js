/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#A6A6A6',
        line: '#EBEBFF',
      },
      fontFamily: {
        sans: ['Quicksand', 'ui-rounded', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' } },
        'panel-in': { from: { opacity: '0', transform: 'translateY(12px)' } },
        'side-in': { from: { opacity: '0', transform: 'translateX(-16px)' } },
        'side-out': { to: { opacity: '0', transform: 'translateX(-16px)' } },
        'panel-out': { to: { opacity: '0', transform: 'translateY(12px)' } },
        // Shrinks toward the magnifying glass that replaces it.
        'gallery-out': { to: { opacity: '0', transform: 'scale(0.5)' } },
        'search-in': { from: { opacity: '0', transform: 'scale(0.6)' } },
        'scale-in': { from: { opacity: '0', transform: 'scale(0.7)' } },
        'pop-in': {
          '0%': { opacity: '0', transform: 'translateY(16px) scale(0.7)' },
          '60%': { opacity: '1', transform: 'translateY(-3px) scale(1.04)' },
          '100%': { opacity: '1', transform: 'none' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.95', transform: 'scale(1)' },
          '50%': { opacity: '0.35', transform: 'scale(0.75)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.8s ease-out',
        'panel-in': 'panel-in 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        'side-in': 'side-in 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        'side-out': 'side-out 0.25s ease-in forwards',
        'panel-out': 'panel-out 0.25s ease-in forwards',
        'gallery-out': 'gallery-out 0.22s cubic-bezier(0.4, 0, 1, 1) forwards',
        'search-in':
          'search-in 0.3s 0.12s cubic-bezier(0.22, 1, 0.36, 1) backwards',
        'scale-in': 'scale-in 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        'pop-in': 'pop-in 0.45s ease-out backwards',
        twinkle: 'twinkle 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
