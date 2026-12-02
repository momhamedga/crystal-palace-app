import { router } from 'expo-router';
import { memo, useCallback, useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { GlassView } from '@/components/ui/GlassView';
import { PressableScale } from '@/components/ui/PressableScale';
import { formatPiecesBadge, Strings } from '@/constants/strings';
import { useTheme } from '@/constants/theme';
import type { Product } from '@/lib/data';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { Spacing, useResponsiveLayout } from '@/lib/responsive';
import { formatPrice, resolveProductImage } from '@/lib/utils';

import { FavoriteHeartButton } from './FavoriteHeartButton';

export interface ProductCardProps {
  product: Product;
  index?: number;
  animateEntrance?: boolean;
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    width: '100%',
  },
  cardPressable: {
    flex: 1,
    width: '100%',
    alignItems: 'stretch',
    justifyContent: 'flex-start',
  },
  imageBox: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  heartSlot: {
    position: 'absolute',
    top: Spacing.sm,
    end: Spacing.sm,
  },
  outOfStockPill: {
    position: 'absolute',
    top: Spacing.sm,
    start: Spacing.sm,
    borderRadius: 999,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
    padding: Spacing.md,
  },
  metaRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  piecesPill: {
    borderRadius: 999,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 2,
  },
});

/**
 * Memoized pressable glass product card with staggered initial mount entrance,
 * scale+glow press feedback, and synchronized favorite toggle.
 */
export const ProductCard = memo(function ProductCard({
  product,
  index = 0,
  animateEntrance = false,
}: ProductCardProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const { typography } = useResponsiveLayout();
  const [isPressed, setIsPressed] = useState(false);

  const shouldAnimate = animateEntrance && index < 8 && !reducedMotion;
  const opacity = useSharedValue(shouldAnimate ? 0 : 1);
  const translateY = useSharedValue(shouldAnimate ? 12 : 0);

  useEffect(() => {
    if (!shouldAnimate) {
      opacity.value = 1;
      translateY.value = 0;
      return;
    }

    const delayMs = index * 40;
    opacity.value = withDelay(
      delayMs,
      withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }),
    );
    translateY.value = withDelay(
      delayMs,
      withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) }),
    );
    // Run entrance animation once on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const entranceStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  const formattedPrice = formatPrice(product.priceEgp);
  const piecesLabel = product.pieces !== undefined ? formatPiecesBadge(product.pieces) : null;

  const accessibilityParts = [product.nameAr, formattedPrice];
  if (piecesLabel) {
    accessibilityParts.push(piecesLabel);
  }
  if (!product.inStock) {
    accessibilityParts.push(Strings.product.outOfStock);
  }

  const handlePress = useCallback(() => {
    router.push(`/product/${product.slug}`);
  }, [product.slug]);

  return (
    <Animated.View style={[styles.wrapper, entranceStyle]}>
      <PressableScale
        onPress={handlePress}
        onPressStateChange={setIsPressed}
        pressedScale={0.965}
        radius={16}
        accessibilityRole="button"
        accessibilityLabel={accessibilityParts.join('، ')}
        testID={`product-card-${product.id}`}
        style={styles.wrapper}
        contentStyle={styles.cardPressable}
      >
        <GlassView
          disableBlur
          radius={16}
          isHighlighted={isPressed}
          style={styles.wrapper}
          contentStyle={styles.wrapper}
        >
          <View
            testID={`product-image-box-${product.id}`}
            style={[styles.imageBox, { backgroundColor: colors.imagePlaceholderBg }]}
          >
            <Image
              source={resolveProductImage(product.images[0])}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
              style={[styles.image, { opacity: product.inStock ? 1 : 0.7 }]}
            />
            <View style={styles.heartSlot}>
              <FavoriteHeartButton productId={product.id} />
            </View>
            {!product.inStock ? (
              <View style={[styles.outOfStockPill, { backgroundColor: colors.badgeBg }]}>
                <AppText
                  weight="semibold"
                  style={{ fontSize: typography.caption, color: colors.badgeText }}
                >
                  {Strings.product.outOfStock}
                </AppText>
              </View>
            ) : null}
          </View>

          <View style={styles.body}>
            <AppText
              weight="semibold"
              numberOfLines={2}
              ellipsizeMode="tail"
              style={{
                fontSize: typography.cardTitle,
                lineHeight: Math.round(typography.cardTitle * 1.45),
                color: colors.text,
              }}
            >
              {product.nameAr}
            </AppText>

            <View style={styles.metaRow}>
              <AppText
                weight="bold"
                style={{ fontSize: typography.price, color: colors.priceText }}
              >
                {formattedPrice}
              </AppText>

              {piecesLabel ? (
                <View
                  testID={`product-pieces-pill-${product.id}`}
                  style={[styles.piecesPill, { backgroundColor: colors.piecesPillBg }]}
                >
                  <AppText
                    weight="semibold"
                    style={{ fontSize: typography.caption, color: colors.piecesPillText }}
                  >
                    {piecesLabel}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>
        </GlassView>
      </PressableScale>
    </Animated.View>
  );
});
