import { type ReactNode, useCallback, useState } from 'react';
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/constants/theme';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

export interface PressableScaleProps extends Omit<PressableProps, 'children' | 'style'> {
  children: ReactNode | ((state: { pressed: boolean }) => ReactNode);
  pressedScale?: number;
  radius?: number;
  rippleColor?: string;
  flashColor?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  onPressStateChange?: (pressed: boolean) => void;
}

const DEFAULT_HIT_SLOP = { top: 6, bottom: 6, left: 6, right: 6 } as const;

const SPRING_CONFIG = {
  damping: 16,
  stiffness: 320,
  mass: 0.7,
};

/**
 * Reusable tactile pressable wrapper using Reanimated scale + opacity on the UI thread,
 * full-area Pressable target with hitSlop, Android ripple clipped to radius, and reduced-motion compliance.
 */
export function PressableScale({
  children,
  pressedScale = 0.965,
  radius = 16,
  rippleColor,
  flashColor,
  style,
  contentStyle,
  onPressIn,
  onPressOut,
  onPressStateChange,
  disabled,
  hitSlop = DEFAULT_HIT_SLOP,
  ...rest
}: PressableScaleProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const [isPressed, setIsPressed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const flashOpacity = useSharedValue(0);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const animatedFlashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      setIsPressed(true);
      onPressStateChange?.(true);

      if (reducedMotion) {
        opacity.set(0.85);
      } else {
        scale.set(withSpring(pressedScale, SPRING_CONFIG));
        opacity.set(withTiming(0.85, { duration: 90 }));
        if (flashColor) {
          flashOpacity.set(
            withSequence(withTiming(0.24, { duration: 75 }), withTiming(0, { duration: 180 })),
          );
        }
      }

      onPressIn?.(event);
    },
    [
      flashColor,
      flashOpacity,
      onPressIn,
      onPressStateChange,
      opacity,
      pressedScale,
      reducedMotion,
      scale,
    ],
  );

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      setIsPressed(false);
      onPressStateChange?.(isHovered);

      if (reducedMotion) {
        opacity.set(1);
      } else {
        scale.set(withSpring(1, SPRING_CONFIG));
        opacity.set(withTiming(1, { duration: 140 }));
      }

      onPressOut?.(event);
    },
    [isHovered, onPressOut, onPressStateChange, opacity, reducedMotion, scale],
  );

  const handleHoverIn = useCallback(() => {
    setIsHovered(true);
    onPressStateChange?.(true);
  }, [onPressStateChange]);

  const handleHoverOut = useCallback(() => {
    setIsHovered(false);
    onPressStateChange?.(isPressed);
  }, [isPressed, onPressStateChange]);

  const resolvedRipple = rippleColor ?? colors.ripple;

  return (
    <Animated.View style={[animatedContainerStyle, style]}>
      <Pressable
        {...rest}
        disabled={disabled}
        hitSlop={hitSlop}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        android_ripple={{ color: resolvedRipple, borderless: false }}
        style={[
          {
            minHeight: 44,
            minWidth: 44,
            borderRadius: radius,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          },
          contentStyle,
        ]}
      >
        {typeof children === 'function' ? children({ pressed: isPressed || isHovered }) : children}
        {flashColor ? (
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: flashColor, borderRadius: radius },
              animatedFlashStyle,
            ]}
          />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}
