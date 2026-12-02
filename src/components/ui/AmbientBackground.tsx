import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/constants/theme';

const styles = StyleSheet.create({
  orbTopStart: {
    position: 'absolute',
    top: '-8%',
    start: '-18%',
    width: '72%',
    aspectRatio: 1,
    borderRadius: 9999,
  },
  orbMiddleEnd: {
    position: 'absolute',
    top: '34%',
    end: '-22%',
    width: '68%',
    aspectRatio: 1,
    borderRadius: 9999,
  },
  orbBottomStart: {
    position: 'absolute',
    bottom: '-10%',
    start: '10%',
    width: '64%',
    aspectRatio: 1,
    borderRadius: 9999,
  },
});

/**
 * Full-screen gradient backdrop with large, very low-opacity ambient color orbs.
 */
export function AmbientBackground() {
  const { colors } = useTheme();

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={colors.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.orbTopStart, { backgroundColor: colors.orbPrimary }]} />
      <View style={[styles.orbMiddleEnd, { backgroundColor: colors.orbSecondary }]} />
      <View style={[styles.orbBottomStart, { backgroundColor: colors.orbPrimary }]} />
    </View>
  );
}
