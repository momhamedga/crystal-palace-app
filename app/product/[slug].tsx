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
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FavoriteHeartButton } from '@/components/FavoriteHeartButton';
import { SHOP_NAME, WHATSAPP_NUMBER } from '@/constants/contact';
import { BrandColors } from '@/constants/theme';
import { useProduct } from '@/lib/hooks/useProduct';
import { buildWhatsAppOrderUrl, formatPrice, resolveProductImage } from '@/lib/utils';

/**
 * Product details screen displaying product info, WhatsApp order action, and native share.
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
        Alert.alert('تعذر فتح واتساب', 'يرجى التأكد من تثبيت تطبيق واتساب والمحاولة مرة أخرى.');
        return;
      }
      await Linking.openURL(url);
    } catch {
      Alert.alert('تعذر فتح واتساب', 'حدث خطأ أثناء محاولة فتح تطبيق واتساب.');
    }
  }, [product]);

  const handleSharePress = useCallback(async () => {
    if (!product) {
      return;
    }

    const message = `${product.nameAr}\nالسعر: ${formatPrice(product.priceEgp)}\n${SHOP_NAME}`;
    try {
      await Share.share({ message });
    } catch {
      Alert.alert('تعذر المشاركة', 'حدث خطأ أثناء محاولة مشاركة المنتج.');
    }
  }, [product]);

  if (status === 'loading') {
    return (
      <SafeAreaView
        edges={['bottom', 'left', 'right']}
        className="flex-1 items-center justify-center bg-surface-light px-6 dark:bg-surface-dark"
      >
        <ActivityIndicator size="large" color={BrandColors.gold} />
        <Text
          style={{ writingDirection: 'rtl' }}
          className="mt-4 text-center text-base font-medium text-ink-light dark:text-ink-dark"
        >
          جاري تحميل تفاصيل المنتج...
        </Text>
      </SafeAreaView>
    );
  }

  if (status === 'notFound') {
    return (
      <SafeAreaView
        edges={['bottom', 'left', 'right']}
        className="flex-1 items-center justify-center bg-surface-light px-6 dark:bg-surface-dark"
      >
        <Text
          accessibilityRole="alert"
          style={{ writingDirection: 'rtl' }}
          className="text-center text-lg font-semibold text-ink-light dark:text-ink-dark"
        >
          عذرًا، لم يتم العثور على هذا المنتج.
        </Text>
        <Pressable
          onPress={handleGoBack}
          accessibilityRole="button"
          accessibilityLabel="العودة إلى الكتالوج"
          className="mt-6 min-h-[48px] items-center justify-center rounded-xl bg-accent-light px-6 py-3 dark:bg-accent-dark"
        >
          <Text style={{ writingDirection: 'rtl' }} className="text-base font-bold text-navy">
            العودة للكتالوج
          </Text>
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
        <Text
          accessibilityRole="alert"
          style={{ writingDirection: 'rtl' }}
          className="text-center text-base font-medium text-ink-light dark:text-ink-dark"
        >
          عذرًا، تعذر تحميل تفاصيل المنتج. يرجى المحاولة لاحقًا.
        </Text>
        <Pressable
          onPress={handleGoBack}
          accessibilityRole="button"
          accessibilityLabel="العودة إلى الكتالوج"
          className="mt-6 min-h-[48px] items-center justify-center rounded-xl bg-accent-light px-6 py-3 dark:bg-accent-dark"
        >
          <Text style={{ writingDirection: 'rtl' }} className="text-base font-bold text-navy">
            العودة للكتالوج
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const formattedPrice = formatPrice(product.priceEgp);
  const piecesLabel = product.pieces !== undefined ? `${product.pieces} قطعة` : null;
  const whatsAppLabel = product.inStock ? 'اطلب على واتساب' : 'اسأل عن توفره';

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
            <View className="absolute right-3 top-3 rounded-full bg-navy/90 px-3 py-1.5 dark:bg-ink-dark/90">
              <Text
                style={{ writingDirection: 'rtl' }}
                className="text-xs font-semibold text-cream dark:text-navy"
              >
                غير متاح
              </Text>
            </View>
          ) : null}
        </View>

        <View className="mt-4 flex-row items-start justify-between gap-3">
          <FavoriteHeartButton
            productId={product.id}
            className="border border-[#E4DAC3] bg-surface-cardLight dark:border-[#2A3963] dark:bg-surface-cardDark"
          />
          <View className="flex-1">
            <Text
              accessibilityRole="header"
              style={{ writingDirection: 'rtl' }}
              className="text-right text-2xl font-bold leading-8 text-ink-light dark:text-ink-dark"
            >
              {product.nameAr}
            </Text>

            <Text className="mt-1 text-right text-sm font-medium text-secondary-light/85 dark:text-secondary-dark/90">
              {product.nameEn}
            </Text>
          </View>
        </View>

        <View className="mt-4 flex-row flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E4DAC3] bg-surface-cardLight px-4 py-3 dark:border-[#2A3963] dark:bg-surface-cardDark">
          <Text
            style={{ writingDirection: 'rtl' }}
            className="text-2xl font-bold text-accent-light dark:text-accent-dark"
          >
            {formattedPrice}
          </Text>

          {piecesLabel ? (
            <View className="rounded-full bg-secondary-light/10 px-3 py-1 dark:bg-secondary-dark/20">
              <Text
                style={{ writingDirection: 'rtl' }}
                className="text-sm font-semibold text-secondary-light dark:text-secondary-dark"
              >
                {piecesLabel}
              </Text>
            </View>
          ) : null}
        </View>

        <Text
          style={{ writingDirection: 'rtl' }}
          className="mt-5 text-right text-base leading-7 text-ink-mutedLight dark:text-ink-mutedDark"
        >
          {product.descriptionAr}
        </Text>
      </ScrollView>

      <View className="gap-3 border-t border-[#E4DAC3] bg-surface-light px-4 py-3 dark:border-[#2A3963] dark:bg-surface-dark">
        <Pressable
          onPress={handleWhatsAppPress}
          accessibilityRole="button"
          accessibilityLabel={whatsAppLabel}
          className="min-h-[48px] items-center justify-center rounded-xl bg-accent-light px-5 py-3.5 active:opacity-90 dark:bg-accent-dark"
        >
          <Text style={{ writingDirection: 'rtl' }} className="text-base font-bold text-navy">
            {whatsAppLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSharePress}
          accessibilityRole="button"
          accessibilityLabel="مشاركة المنتج"
          className="min-h-[48px] items-center justify-center rounded-xl border border-secondary-light bg-surface-cardLight px-5 py-3.5 active:opacity-90 dark:border-secondary-dark dark:bg-surface-cardDark"
        >
          <Text
            style={{ writingDirection: 'rtl' }}
            className="text-base font-semibold text-secondary-light dark:text-secondary-dark"
          >
            مشاركة
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
