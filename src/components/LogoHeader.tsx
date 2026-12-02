import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { memo, useCallback, useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { GlassView } from '@/components/ui/GlassView';
import { PressableScale } from '@/components/ui/PressableScale';
import { SHOWCASE_ITEMS, type ShowcaseItem } from '@/constants/showcase';
import { Strings } from '@/constants/strings';
import { useTheme } from '@/constants/theme';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { Spacing, useResponsiveLayout } from '@/lib/responsive';
import { resolveProductImage } from '@/lib/utils';

const LOGO_ASSET = require('../../assets/images/logo.png');

const styles = StyleSheet.create({
  shimmerSweep: {
    position: 'absolute',
    top: -20,
    bottom: -20,
    width: 90,
  },
  shimmerGradient: {
    flex: 1,
    transform: [{ skewX: '-22deg' }],
  },
});

interface ShowcaseThumbnailProps {
  item: ShowcaseItem;
  size: number;
}

const ShowcaseThumbnail = memo(function ShowcaseThumbnail({ item, size }: ShowcaseThumbnailProps) {
  const { colors } = useTheme();
  const [isActive, setIsActive] = useState(false);

  const handlePress = useCallback(() => {
    router.push(`/product/${item.slug}`);
  }, [item.slug]);

  return (
    <PressableScale
      onPress={handlePress}
      onPressStateChange={setIsActive}
      radius={14}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      testID={`showcase-item-${item.id}`}
    >
      <GlassView
        disableBlur
        pointerEvents="none"
        radius={14}
        isHighlighted={isActive}
        contentStyle={{ padding: 4 }}
      >
        <Image
          source={resolveProductImage(item.imagePath)}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
          style={{
            width: size,
            height: size,
            borderRadius: 10,
            backgroundColor: colors.imagePlaceholderBg,
          }}
        />
      </GlassView>
    </PressableScale>
  );
});

/**
 * Home header featuring the centered Crystal Palace logo with entrance + subtle periodic shimmer,
 * theme toggle in the top end corner, glass tagline pill, and optional showcase thumbnails.
 */
export const LogoHeader = memo(function LogoHeader() {
  const { mode, colors, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const { width, logoHeight, typography } = useResponsiveLayout();

  const entranceOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const entranceScale = useSharedValue(reducedMotion ? 1 : 0.96);
  const shimmerProgress = useSharedValue(-1);

  useEffect(() => {
    if (reducedMotion) {
      entranceOpacity.value = 1;
      entranceScale.value = 1;
      shimmerProgress.value = -1;
      return;
    }

    entranceOpacity.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) });
    entranceScale.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) });

    shimmerProgress.value = withRepeat(
      withSequence(
        withDelay(5000, withTiming(1.4, { duration: 1000, easing: Easing.inOut(Easing.ease) })),
        withTiming(-1, { duration: 0 }),
      ),
      -1,
      false,
    );
  }, [entranceOpacity, entranceScale, reducedMotion, shimmerProgress]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: entranceOpacity.value,
    transform: [{ scale: entranceScale.value }],
  }));

  const shimmerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerProgress.value * width }],
    opacity: shimmerProgress.value > -0.9 && shimmerProgress.value < 1.3 ? 0.65 : 0,
  }));

  const isDark = mode === 'dark';
  const toggleLabel = isDark ? Strings.theme.switchToLightLabel : Strings.theme.switchToDarkLabel;
  const toggleIcon = isDark ? Strings.theme.sunSymbol : Strings.theme.moonSymbol;
  const thumbnailSize = Math.round(Math.min(Math.max(width * 0.13, 48), 68));

  return (
    <View
      style={{ paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, paddingBottom: Spacing.md }}
    >
      <View style={{ alignItems: 'flex-end' }}>
        <PressableScale
          onPress={toggleTheme}
          radius={22}
          accessibilityRole="button"
          accessibilityLabel={toggleLabel}
          testID="theme-toggle-button"
        >
          <GlassView
            radius={22}
            pointerEvents="none"
            contentStyle={{
              minWidth: 44,
              minHeight: 44,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: Spacing.sm,
            }}
          >
            <AppText
              weight="bold"
              style={{
                fontSize: 18,
                color: colors.accentText,
                lineHeight: 22,
                textAlign: 'center',
                includeFontPadding: false,
              }}
            >
              {toggleIcon}
            </AppText>
          </GlassView>
        </PressableScale>
      </View>

      <Animated.View
        style={[
          {
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          },
          logoAnimatedStyle,
        ]}
      >
        <Image
          source={LOGO_ASSET}
          resizeMode="contain"
          accessible
          accessibilityRole="image"
          accessibilityLabel={Strings.brand.logoAlt}
          testID="brand-logo-image"
          style={{ width: '100%', height: logoHeight }}
        />

        {!reducedMotion ? (
          <Animated.View pointerEvents="none" style={[styles.shimmerSweep, shimmerAnimatedStyle]}>
            <LinearGradient
              colors={colors.shimmerGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.4 }}
              style={styles.shimmerGradient}
            />
          </Animated.View>
        ) : null}
      </Animated.View>

      <View style={{ alignItems: 'center', marginTop: Spacing.sm }}>
        <GlassView
          radius={999}
          contentStyle={{
            paddingHorizontal: Spacing.lg,
            paddingVertical: Spacing.xs + 2,
          }}
        >
          <AppText
            weight="semibold"
            style={{
              fontSize: typography.caption,
              color: colors.secondary,
              textAlign: 'center',
            }}
          >
            {Strings.brand.tagline}
          </AppText>
        </GlassView>
      </View>

      {SHOWCASE_ITEMS.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          keyboardShouldPersistTaps="handled"
          style={{ marginTop: Spacing.md }}
          contentContainerStyle={{
            gap: Spacing.sm,
            paddingStart: Spacing.xs,
            paddingEnd: Spacing.lg,
            flexGrow: 1,
            justifyContent: 'center',
          }}
        >
          {SHOWCASE_ITEMS.slice(0, 5).map((item) => (
            <ShowcaseThumbnail key={item.id} item={item} size={thumbnailSize} />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
});
