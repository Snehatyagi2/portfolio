/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Geist"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Geist Mono"', '"Azeret Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        condensed: ['"Asap Condensed"', 'sans-serif'],
      },
      colors: {
        obsidian: '#08090A',
        sidebar: '#0E1013',
        surface: '#14161A',
        navpill: '#1B1E24',
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        'spin-slow': 'spin 24s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'pulse-subtle': 'pulse-subtle 3s ease-in-out infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: '0.65' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
