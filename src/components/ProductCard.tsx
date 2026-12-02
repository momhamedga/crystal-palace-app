import { router } from 'expo-router';
import { memo, useCallback } from 'react';
import { Image, Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { formatPiecesBadge, Strings } from '@/constants/strings';
import type { Product } from '@/lib/data';
import { formatPrice, resolveProductImage } from '@/lib/utils';

import { FavoriteHeartButton } from './FavoriteHeartButton';

export interface ProductCardProps {
  product: Product;
}

/**
 * Memoized pressable product card displaying Arabic title, formatted EGP price, optional pieces badge, and stock status.
 */
export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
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
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityParts.join('، ')}
      testID={`product-card-${product.id}`}
      className="min-h-[44px] flex-1 overflow-hidden rounded-2xl border border-[#E4DAC3] bg-surface-cardLight active:opacity-90 dark:border-[#2A3963] dark:bg-surface-cardDark"
    >
      <View className="relative aspect-square w-full bg-surface-light dark:bg-surface-dark">
        <Image
          source={resolveProductImage(product.images[0])}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
          className={`h-full w-full ${product.inStock ? '' : 'opacity-70'}`}
        />
        <FavoriteHeartButton
          productId={product.id}
          className="absolute end-2 top-2 bg-surface-cardLight/90 dark:bg-surface-cardDark/90"
        />
        {!product.inStock ? (
          <View className="absolute start-2 top-2 rounded-full bg-navy/90 px-2.5 py-1 dark:bg-ink-dark/90">
            <AppText className="text-xs font-semibold text-cream dark:text-navy">
              {Strings.product.outOfStock}
            </AppText>
          </View>
        ) : null}
      </View>

      <View className="flex-1 justify-between p-3">
        <AppText
          numberOfLines={2}
          ellipsizeMode="tail"
          className="text-sm font-semibold leading-5 text-ink-light dark:text-ink-dark"
        >
          {product.nameAr}
        </AppText>

        <View className="mt-3 flex-row flex-wrap items-center justify-between gap-1.5">
          <AppText className="text-base font-bold text-accent-light dark:text-accent-dark">
            {formattedPrice}
          </AppText>

          {piecesLabel ? (
            <View className="rounded-full bg-secondary-light/10 px-2.5 py-0.5 dark:bg-secondary-dark/20">
              <AppText className="text-xs font-medium text-secondary-light dark:text-secondary-dark">
                {piecesLabel}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
});
