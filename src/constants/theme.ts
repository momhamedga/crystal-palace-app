/**
 * Crystal Palace brand design tokens with light and dark theme variants.
 */
export const BrandColors = {
  cream: '#F7F1E3',
  navy: '#101935',
  royalBlue: '#2451B3',
  gold: '#C9A227',
} as const;

export const ThemeColors = {
  light: {
    background: BrandColors.cream,
    surface: '#FFFDF8',
    text: BrandColors.navy,
    textMuted: '#3D4866',
    secondary: BrandColors.royalBlue,
    accent: BrandColors.gold,
    border: '#E4DAC3',
  },
  dark: {
    background: BrandColors.navy,
    surface: '#182447',
    text: BrandColors.cream,
    textMuted: '#C8D0E4',
    secondary: '#4D7CE0',
    accent: '#DFBC48',
    border: '#2A3963',
  },
} as const;

export type ThemeMode = keyof typeof ThemeColors;
