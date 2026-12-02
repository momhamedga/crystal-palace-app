/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo_400Regular'],
        regular: ['Cairo_400Regular'],
        semibold: ['Cairo_600SemiBold'],
        bold: ['Cairo_700Bold'],
      },
      colors: {
        cream: '#F7F1E3',
        creamWhite: '#FFFBF2',
        navy: '#101935',
        deepBlue: '#0B1A4A',
        royal: '#2451B3',
        gold: '#C9A227',
        crimson: '#C8102E',
        surface: {
          light: '#FFFBF2',
          dark: '#0B1A4A',
          cardLight: '#FFFFFF',
          cardDark: '#12276B',
        },
        ink: {
          light: '#101935',
          dark: '#F7F1E3',
          mutedLight: '#4A5578',
          mutedDark: '#B8C4E6',
        },
        secondary: {
          light: '#2451B3',
          dark: '#7AA2F7',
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
