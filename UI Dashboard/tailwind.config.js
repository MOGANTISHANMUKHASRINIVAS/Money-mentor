/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6366F1',
        secondary: '#0EA5E9',
        background: '#0F172A',
        'bg-deep': '#020617',
        card: 'rgba(255, 255, 255, 0.06)',
        cardBorder: 'rgba(255, 255, 255, 0.12)',
      },
      fontFamily: {
        sans: ["'Inter'", "system-ui", "sans-serif"],
        display: ["'Poppins'", "sans-serif"],
        mono: ["'DM Mono'", "monospace"],
      },
      animation: {
        'wave': 'wave 0.5s ease-in-out infinite alternate',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'fade-in': 'fadeIn 0.3s ease forwards',
      },
      keyframes: {
        wave: {
          from: { height: '6px' },
          to: { height: '36px' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      }
    },
  },
  plugins: [],
}
