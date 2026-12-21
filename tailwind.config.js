import forms from '@tailwindcss/forms';
import containerQueries from '@tailwindcss/container-queries';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './interno.html', './src/**/*.{js,css}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'alc-blue': '#3AB0FF',
        'alc-blue-deep': '#0091FF',
        'alc-blue-light': '#E8F5FF',
        'apple-dark': '#1E293B',
        'apple-body': '#475569',
        'apple-gray': '#6E6E73',
        'apple-light-gray': '#86868B',
        'apple-bg': '#F5F5F7'
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        brand: ['Montserrat', 'Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono Variable', 'JetBrains Mono', 'monospace']
      }
    }
  },
  plugins: [forms, containerQueries]
};
