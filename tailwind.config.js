/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cream: '#F7F1E3',
        navy: '#101935',
        royal: '#2451B3',
        gold: '#C9A227',
        surface: {
          light: '#F7F1E3',
          dark: '#101935',
          cardLight: '#FFFDF8',
          cardDark: '#182447',
        },
        ink: {
          light: '#101935',
          dark: '#F7F1E3',
          mutedLight: '#3D4866',
          mutedDark: '#C8D0E4',
        },
        secondary: {
          light: '#2451B3',
          dark: '#4D7CE0',
        },
        accent: {
          light: '#C9A227',
          dark: '#DFBC48',
        },
      },
    },
  },
  plugins: [],
};
