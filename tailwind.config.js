import forms from '@tailwindcss/forms'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#090b0f',
        panel: '#11141a',
        line: '#252a33',
        chalk: '#eef0e9',
        acid: '#d7ff3f',
        rust: '#e05f35',
      },
      fontFamily: {
        display: ['"Arial Narrow"', '"Roboto Condensed"', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        acid: '0 0 0 1px rgba(215, 255, 63, 0.45), 0 14px 36px rgba(0,0,0,0.35)',
      },
    },
  },
  plugins: [forms],
}
