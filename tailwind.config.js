/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FBF8F3',
          100: '#F7F2E9',
          200: '#EFE6D4',
        },
        champagne: {
          50: '#F8F1E5',
          100: '#F0E3CC',
          200: '#E5D1AC',
          300: '#D7B98A',
          400: '#C9A26A',
          500: '#B6884E',
        },
        blush: {
          50: '#FBF0EE',
          100: '#F6DDD8',
          200: '#EFC6BD',
          300: '#E5A89C',
          400: '#D88679',
        },
        rosegold: {
          400: '#C29084',
          500: '#B07A6C',
          600: '#945F52',
        },
        plum: {
          700: '#3F2A3A',
          800: '#2E1F2B',
          900: '#1F141C',
        },
        ink: {
          700: '#2A2522',
          800: '#1C1916',
          900: '#0E0C0B',
        },
        taupe: {
          400: '#A6957F',
          500: '#8C7A63',
          600: '#6F5E48',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(60, 35, 25, 0.18)',
        card: '0 1px 0 0 rgba(195, 165, 130, 0.18), 0 18px 60px -20px rgba(80, 50, 30, 0.22)',
        ring: '0 0 0 1px rgba(195, 165, 130, 0.35)',
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.3 0 0 0 0 0.22 0 0 0 0 0.18 0 0 0 0.18 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
      },
      animation: {
        'fade-up': 'fadeUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fadeIn 0.6s ease-out both',
        'shine': 'shine 6s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shine: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
