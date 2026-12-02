/**
 * Loaded @expo-google-fonts/cairo font family identifiers.
 * Use distinct family names per weight rather than fontWeight on Android.
 */
export const FontFamilies = {
  regular: 'Cairo_400Regular',
  semibold: 'Cairo_600SemiBold',
  bold: 'Cairo_700Bold',
} as const;

export type FontWeightVariant = keyof typeof FontFamilies;
