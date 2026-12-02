import { memo, useCallback } from 'react';
import { type GestureResponderEvent, Pressable, Text } from 'react-native';

import { toggleFavorite, useIsFavorite } from '@/lib/hooks/useFavorites';

export interface FavoriteHeartButtonProps {
  productId: string;
  className?: string;
}

/**
 * Accessible 44px heart toggle button synchronized with the shared favorites store.
 */
export const FavoriteHeartButton = memo(function FavoriteHeartButton({
  productId,
  className = '',
}: FavoriteHeartButtonProps) {
  const isFav = useIsFavorite(productId);

  const handlePress = useCallback(
    (event?: GestureResponderEvent) => {
      event?.stopPropagation?.();
      toggleFavorite(productId);
    },
    [productId],
  );

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={isFav ? 'إزالة من المفضلة' : 'أضف إلى المفضلة'}
      accessibilityState={{ selected: isFav }}
      testID={`favorite-button-${productId}`}
      className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:opacity-80 ${className}`}
    >
      <Text
        className={`text-xl leading-6 ${
          isFav ? 'text-accent-light dark:text-accent-dark' : 'text-navy dark:text-ink-dark'
        }`}
      >
        {isFav ? '♥' : '♡'}
      </Text>
    </Pressable>
  );
});
