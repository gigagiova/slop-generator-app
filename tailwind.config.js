/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      keyframes: {
        'audio-wave-1': {
          '0%, 100%': { height: '16px' },
          '50%': { height: '36px' }
        },
        'audio-wave-2': {
          '0%, 100%': { height: '28px' },
          '50%': { height: '48px' }
        },
        'audio-wave-3': {
          '0%, 100%': { height: '20px' },
          '50%': { height: '40px' }
        }
      },
      animation: {
        'audio-wave-1': 'audio-wave-1 1.2s ease-in-out infinite',
        'audio-wave-2': 'audio-wave-2 1s ease-in-out infinite',
        'audio-wave-3': 'audio-wave-3 1.1s ease-in-out infinite'
      }
    }
  },
  plugins: []
}

