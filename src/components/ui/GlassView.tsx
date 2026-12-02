import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '@/constants/theme';

/**
 * Controls whether GlassView uses native BlurView (default true on iOS, false on Android).
 * Switch to false to disable real-time blur globally across platforms.
 */
export const GLASS_USE_BLUR = Platform.OS === 'ios';

export interface GlassViewProps {
  intensity?: number;
  radius?: number;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  disableBlur?: boolean;
  isHighlighted?: boolean;
  pointerEvents?: ViewProps['pointerEvents'];
  testID?: string;
}

const styles = StyleSheet.create({
  shadow: {
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
  gradientBorder: {
    padding: 1,
  },
});

/**
 * Reusable translucent glass surface. Uses expo-blur BlurView on iOS when enabled,
 * and a performant gradient-bordered translucent fallback on Android or inside FlatList cells.
 */
export function GlassView({
  intensity = 32,
  radius = 16,
  children,
  style,
  contentStyle,
  disableBlur = false,
  isHighlighted = false,
  pointerEvents = 'box-none',
  testID,
}: GlassViewProps) {
  const { mode, colors } = useTheme();
  const useBlur = !disableBlur && GLASS_USE_BLUR && Platform.OS === 'ios';
  const borderColor = isHighlighted ? colors.borderStrong : colors.border;

  if (useBlur) {
    return (
      <View
        testID={testID}
        pointerEvents={pointerEvents}
        style={[
          styles.shadow,
          {
            borderRadius: radius,
            borderWidth: 1,
            borderColor,
            overflow: 'hidden',
            shadowColor: colors.shadowColor,
          },
          style,
        ]}
      >
        <BlurView
          testID="glass-blur-view"
          intensity={intensity}
          tint={mode === 'dark' ? 'systemMaterialDark' : 'systemMaterialLight'}
          style={[{ backgroundColor: colors.glassFill }, contentStyle]}
        >
          <View
            pointerEvents="none"
            style={[styles.topHighlight, { backgroundColor: colors.glassHighlight }]}
          />
          {children}
          {isHighlighted ? (
            <View
              testID="glass-hover-overlay"
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { backgroundColor: colors.hoverOverlay }]}
            />
          ) : null}
        </BlurView>
      </View>
    );
  }

  const borderGradient = isHighlighted ? colors.hoverBorderGradient : colors.glassBorderGradient;

  return (
    <View
      testID={testID}
      pointerEvents={pointerEvents}
      style={[
        styles.shadow,
        {
          borderRadius: radius,
          shadowColor: colors.shadowColor,
        },
        style,
      ]}
    >
      <LinearGradient
        testID="glass-fallback-view"
        pointerEvents={pointerEvents}
        colors={borderGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradientBorder, { borderRadius: radius }]}
      >
        <View
          pointerEvents={pointerEvents}
          style={[
            {
              borderRadius: Math.max(radius - 1, 0),
              backgroundColor: colors.glassFill,
              overflow: 'hidden',
            },
            contentStyle,
          ]}
        >
          <View
            pointerEvents="none"
            style={[styles.topHighlight, { backgroundColor: colors.glassHighlight }]}
          />
          {children}
          {isHighlighted ? (
            <View
              testID="glass-hover-overlay"
              pointerEvents="none"
              style={[StyleSheet.absoluteFill, { backgroundColor: colors.hoverOverlay }]}
            />
          ) : null}
        </View>
      </LinearGradient>
    </View>
  );
}
