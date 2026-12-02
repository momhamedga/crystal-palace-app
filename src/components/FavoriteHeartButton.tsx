import { memo, useCallback, useEffect, useRef } from 'react';
import { type GestureResponderEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { PressableScale } from '@/components/ui/PressableScale';
import { Strings } from '@/constants/strings';
import { useTheme } from '@/constants/theme';
import { toggleFavorite, useIsFavorite } from '@/lib/hooks/useFavorites';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

export interface FavoriteHeartButtonProps {
  productId: string;
  backgroundColor?: string;
  borderColor?: string;
}

/**
 * Accessible 44px heart toggle button synchronized with the shared favorites store,
 * featuring a Reanimated pop spring when favorited (disabled under reduced motion).
 */
export const FavoriteHeartButton = memo(function FavoriteHeartButton({
  productId,
  backgroundColor,
  borderColor,
}: FavoriteHeartButtonProps) {
  const isFav = useIsFavorite(productId);
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const prevFavRef = useRef(isFav);

  const heartScale = useSharedValue(1);

  useEffect(() => {
    if (!prevFavRef.current && isFav && !reducedMotion) {
      heartScale.value = withSequence(
        withSpring(1.3, { damping: 10, stiffness: 400 }),
        withSpring(1, { damping: 14, stiffness: 300 }),
      );
    } else if (reducedMotion) {
      heartScale.value = withTiming(1, { duration: 0 });
    }
    prevFavRef.current = isFav;
  }, [heartScale, isFav, reducedMotion]);

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handlePress = useCallback(
    (event?: GestureResponderEvent) => {
      event?.stopPropagation?.();
      toggleFavorite(productId);
    },
    [productId],
  );

  return (
    <PressableScale
      onPress={handlePress}
      pressedScale={0.96}
      radius={22}
      accessibilityRole="button"
      accessibilityLabel={
        isFav ? Strings.product.removeFavoriteLabel : Strings.product.addFavoriteLabel
      }
      accessibilityState={{ selected: isFav }}
      testID={`favorite-button-${productId}`}
      contentStyle={{
        width: 44,
        height: 44,
        minWidth: 44,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: backgroundColor ?? colors.glassFill,
        borderWidth: borderColor ? 1 : 0,
        borderColor,
        borderRadius: 22,
      }}
    >
      <Animated.View
        style={[{ alignItems: 'center', justifyContent: 'center' }, heartAnimatedStyle]}
      >
        <AppText
          weight="bold"
          style={{
            fontSize: 20,
            lineHeight: 22,
            textAlign: 'center',
            includeFontPadding: false,
            color: isFav ? colors.primaryIconActive : colors.text,
          }}
        >
          {isFav ? Strings.product.heartFilled : Strings.product.heartOutline}
        </AppText>
      </Animated.View>
    </PressableScale>
  );
});
