import { StyleSheet, Text, type TextProps } from 'react-native';

import { FontFamilies, type FontWeightVariant } from '@/constants/fonts';
import { MAX_FONT_SIZE_MULTIPLIER } from '@/lib/responsive';

export interface AppTextProps extends TextProps {
  weight?: FontWeightVariant;
}

const styles = StyleSheet.create({
  base: {
    writingDirection: 'rtl',
    textAlign: 'auto',
  },
  regular: {
    fontFamily: FontFamilies.regular,
  },
  semibold: {
    fontFamily: FontFamilies.semibold,
  },
  bold: {
    fontFamily: FontFamilies.bold,
  },
});

/**
 * Shared Text wrapper enforcing Cairo font family, RTL writing direction,
 * automatic text alignment, and bounded system font scaling.
 */
export function AppText({
  weight = 'regular',
  maxFontSizeMultiplier = MAX_FONT_SIZE_MULTIPLIER,
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      {...props}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[styles.base, styles[weight], style]}
    />
  );
}
