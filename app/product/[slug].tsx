import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Share,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FavoriteHeartButton } from '@/components/FavoriteHeartButton';
import { AppText } from '@/components/ui/AppText';
import { SHOP_NAME, WHATSAPP_NUMBER } from '@/constants/contact';
import { formatPiecesBadge, Strings } from '@/constants/strings';
import { BrandColors } from '@/constants/theme';
import { useProduct } from '@/lib/hooks/useProduct';
import { buildWhatsAppOrderUrl, formatPrice, resolveProductImage } from '@/lib/utils';

/**
 * Product details screen displaying Arabic product info, WhatsApp order action, and native share.
 */
export default function ProductDetailsScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string | string[] }>();
  const normalizedSlug = Array.isArray(slug) ? slug[0] : slug;
  const { product, status } = useProduct(normalizedSlug);

  const handleGoBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }, []);

  const handleWhatsAppPress = useCallback(async () => {
    if (!product) {
      return;
    }

    const url = buildWhatsAppOrderUrl(product, WHATSAPP_NUMBER);
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (!canOpen) {
        Alert.alert(Strings.alerts.whatsappErrorTitle, Strings.alerts.whatsappMissingMessage);
        return;
      }
      await Linking.openURL(url);
    } catch {
      Alert.alert(Strings.alerts.whatsappErrorTitle, Strings.alerts.whatsappOpenErrorMessage);
    }
  }, [product]);

  const handleSharePress = useCallback(async () => {
    if (!product) {
      return;
    }

    const message = `${product.nameAr}\n${Strings.product.sharePricePrefix} ${formatPrice(product.priceEgp)}\n${SHOP_NAME}`;
    try {
      await Share.share({ message });
    } catch {
      Alert.alert(Strings.alerts.shareErrorTitle, Strings.alerts.shareErrorMessage);
    }
  }, [product]);

  if (status === 'loading') {
    return (
      <SafeAreaView
        edges={['bottom', 'left', 'right']}
        className="flex-1 items-center justify-center bg-surface-light px-6 dark:bg-surface-dark"
      >
        <ActivityIndicator size="large" color={BrandColors.gold} />
        <AppText className="mt-4 text-center text-base font-medium text-ink-light dark:text-ink-dark">
          {Strings.product.loadingMessage}
        </AppText>
      </SafeAreaView>
    );
  }

  if (status === 'notFound') {
    return (
      <SafeAreaView
        edges={['bottom', 'left', 'right']}
        className="flex-1 items-center justify-center bg-surface-light px-6 dark:bg-surface-dark"
      >
        <AppText
          accessibilityRole="alert"
          className="text-center text-lg font-semibold text-ink-light dark:text-ink-dark"
        >
          {Strings.product.notFoundMessage}
        </AppText>
        <Pressable
          onPress={handleGoBack}
          accessibilityRole="button"
          accessibilityLabel={Strings.navigation.backToCatalogLabel}
          className="mt-6 min-h-[48px] items-center justify-center rounded-xl bg-accent-light px-6 py-3 dark:bg-accent-dark"
        >
          <AppText className="text-base font-bold text-navy">
            {Strings.navigation.backToCatalog}
          </AppText>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (status === 'error' || !product) {
    return (
      <SafeAreaView
        edges={['bottom', 'left', 'right']}
        className="flex-1 items-center justify-center bg-surface-light px-6 dark:bg-surface-dark"
      >
        <AppText
          accessibilityRole="alert"
          className="text-center text-base font-medium text-ink-light dark:text-ink-dark"
        >
          {Strings.product.errorMessage}
        </AppText>
        <Pressable
          onPress={handleGoBack}
          accessibilityRole="button"
          accessibilityLabel={Strings.navigation.backToCatalogLabel}
          className="mt-6 min-h-[48px] items-center justify-center rounded-xl bg-accent-light px-6 py-3 dark:bg-accent-dark"
        >
          <AppText className="text-base font-bold text-navy">
            {Strings.navigation.backToCatalog}
          </AppText>
        </Pressable>
      </SafeAreaView>
    );
  }

  const formattedPrice = formatPrice(product.priceEgp);
  const piecesLabel = product.pieces !== undefined ? formatPiecesBadge(product.pieces) : null;
  const whatsAppLabel = product.inStock
    ? Strings.product.orderWhatsApp
    : Strings.product.askAvailability;

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      className="flex-1 bg-surface-light dark:bg-surface-dark"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#E4DAC3] bg-surface-cardLight dark:border-[#2A3963] dark:bg-surface-cardDark">
          <Image
            source={resolveProductImage(product.images[0])}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
            className={`h-full w-full ${product.inStock ? '' : 'opacity-70'}`}
          />
          {!product.inStock ? (
            <View className="absolute start-3 top-3 rounded-full bg-navy/90 px-3 py-1.5 dark:bg-ink-dark/90">
              <AppText className="text-xs font-semibold text-cream dark:text-navy">
                {Strings.product.outOfStock}
              </AppText>
            </View>
          ) : null}
        </View>

        <View className="mt-4 flex-row items-start justify-between gap-3">
          <View className="min-w-0 flex-1">
            <AppText
              accessibilityRole="header"
              className="text-2xl font-bold leading-8 text-ink-light dark:text-ink-dark"
            >
              {product.nameAr}
            </AppText>
          </View>
          <FavoriteHeartButton
            productId={product.id}
            className="shrink-0 border border-[#E4DAC3] bg-surface-cardLight dark:border-[#2A3963] dark:bg-surface-cardDark"
          />
        </View>

        <View className="mt-4 flex-row flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E4DAC3] bg-surface-cardLight px-4 py-3 dark:border-[#2A3963] dark:bg-surface-cardDark">
          <AppText className="text-2xl font-bold text-accent-light dark:text-accent-dark">
            {formattedPrice}
          </AppText>

          {piecesLabel ? (
            <View className="rounded-full bg-secondary-light/10 px-3 py-1 dark:bg-secondary-dark/20">
              <AppText className="text-sm font-semibold text-secondary-light dark:text-secondary-dark">
                {piecesLabel}
              </AppText>
            </View>
          ) : null}
        </View>

        <AppText className="mt-5 text-base leading-7 text-ink-mutedLight dark:text-ink-mutedDark">
          {product.descriptionAr}
        </AppText>
      </ScrollView>

      <View className="gap-3 border-t border-[#E4DAC3] bg-surface-light px-4 py-3 dark:border-[#2A3963] dark:bg-surface-dark">
        <Pressable
          onPress={handleWhatsAppPress}
          accessibilityRole="button"
          accessibilityLabel={whatsAppLabel}
          className="min-h-[48px] items-center justify-center rounded-xl bg-accent-light px-5 py-3.5 active:opacity-90 dark:bg-accent-dark"
        >
          <AppText className="text-base font-bold text-navy">{whatsAppLabel}</AppText>
        </Pressable>

        <Pressable
          onPress={handleSharePress}
          accessibilityRole="button"
          accessibilityLabel={Strings.product.shareLabel}
          className="min-h-[48px] items-center justify-center rounded-xl border border-secondary-light bg-surface-cardLight px-5 py-3.5 active:opacity-90 dark:border-secondary-dark dark:bg-surface-cardDark"
        >
          <AppText className="text-base font-semibold text-secondary-light dark:text-secondary-dark">
            {Strings.product.share}
          </AppText>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
