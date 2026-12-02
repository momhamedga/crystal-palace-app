import { StyleSheet, Text, type TextProps } from 'react-native';

const styles = StyleSheet.create({
  rtlText: {
    writingDirection: 'rtl',
    textAlign: 'auto',
  },
});

/**
 * Shared Text wrapper enforcing RTL writing direction and automatic alignment across the app.
 */
export function AppText({ style, ...props }: TextProps) {
  return <Text {...props} style={[styles.rtlText, style]} />;
}
