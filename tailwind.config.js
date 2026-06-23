/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg:      { 1: '#0a0a0a', 2: '#111111', 3: '#1a1a1a', 4: '#222222' },
        brand:   { DEFAULT: '#f97316', dim: '#7c3a0d', light: '#fed7aa' },
        success: '#22c55e',
        warning: '#eab308',
        danger:  '#ef4444',
        ink:     { 1: '#ffffff', 2: '#a1a1aa', 3: '#52525b', 4: '#27272a' },
      },
      fontFamily: {
        sans:    ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
