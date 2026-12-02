import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FavoriteHeartButton } from '@/components/FavoriteHeartButton';
import { AmbientBackground } from '@/components/ui/AmbientBackground';
import { AppText } from '@/components/ui/AppText';
import { GlassView } from '@/components/ui/GlassView';
import { PressableScale } from '@/components/ui/PressableScale';
import { SHOP_NAME, WHATSAPP_NUMBER } from '@/constants/contact';
import { formatPiecesBadge, Strings } from '@/constants/strings';
import { useTheme } from '@/constants/theme';
import { useProduct } from '@/lib/hooks/useProduct';
import { Spacing, useResponsiveLayout } from '@/lib/responsive';
import { buildWhatsAppOrderUrl, formatPrice, resolveProductImage } from '@/lib/utils';

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  imageCard: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
    overflow: 'hidden',
    borderRadius: 16,
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  outOfStockPill: {
    position: 'absolute',
    top: Spacing.md,
    start: Spacing.md,
    borderRadius: 999,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  titleRow: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  pricePanelContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  piecesPill: {
    borderRadius: 999,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  actionsContent: {
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
});

/**
 * Product details screen displaying Arabic product info, glass price panel,
 * tactile WhatsApp order button, native share, and synchronized favorite button.
 */
export default function ProductDetailsScreen() {
  const { colors } = useTheme();
  const { typography } = useResponsiveLayout();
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
      <View style={styles.root}>
        <AmbientBackground />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.centeredState}>
          <ActivityIndicator size="large" color={colors.accent} />
          <AppText
            weight="semibold"
            style={{
              marginTop: Spacing.lg,
              fontSize: typography.body,
              textAlign: 'center',
              color: colors.text,
            }}
          >
            {Strings.product.loadingMessage}
          </AppText>
        </SafeAreaView>
      </View>
    );
  }

  if (status === 'notFound') {
    return (
      <View style={styles.root}>
        <AmbientBackground />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.centeredState}>
          <AppText
            accessibilityRole="alert"
            weight="semibold"
            style={{ fontSize: typography.title, textAlign: 'center', color: colors.text }}
          >
            {Strings.product.notFoundMessage}
          </AppText>
          <PressableScale
            onPress={handleGoBack}
            pressedScale={0.97}
            radius={12}
            accessibilityRole="button"
            accessibilityLabel={Strings.navigation.backToCatalogLabel}
            style={{ marginTop: Spacing.xl, width: '100%', maxWidth: 240 }}
            contentStyle={{
              width: '100%',
              minHeight: 48,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.primaryActionBg,
              paddingHorizontal: Spacing.xl,
              paddingVertical: Spacing.md,
            }}
          >
            <AppText
              weight="bold"
              style={{
                fontSize: typography.body,
                textAlign: 'center',
                includeFontPadding: false,
                color: colors.primaryActionText,
              }}
            >
              {Strings.navigation.backToCatalog}
            </AppText>
          </PressableScale>
        </SafeAreaView>
      </View>
    );
  }

  if (status === 'error' || !product) {
    return (
      <View style={styles.root}>
        <AmbientBackground />
        <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.centeredState}>
          <AppText
            accessibilityRole="alert"
            weight="semibold"
            style={{ fontSize: typography.body, textAlign: 'center', color: colors.text }}
          >
            {Strings.product.errorMessage}
          </AppText>
          <PressableScale
            onPress={handleGoBack}
            pressedScale={0.97}
            radius={12}
            accessibilityRole="button"
            accessibilityLabel={Strings.navigation.backToCatalogLabel}
            style={{ marginTop: Spacing.xl, width: '100%', maxWidth: 240 }}
            contentStyle={{
              width: '100%',
              minHeight: 48,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.primaryActionBg,
              paddingHorizontal: Spacing.xl,
              paddingVertical: Spacing.md,
            }}
          >
            <AppText
              weight="bold"
              style={{
                fontSize: typography.body,
                textAlign: 'center',
                includeFontPadding: false,
                color: colors.primaryActionText,
              }}
            >
              {Strings.navigation.backToCatalog}
            </AppText>
          </PressableScale>
        </SafeAreaView>
      </View>
    );
  }

  const formattedPrice = formatPrice(product.priceEgp);
  const piecesLabel = product.pieces !== undefined ? formatPiecesBadge(product.pieces) : null;
  const whatsAppLabel = product.inStock
    ? Strings.product.orderWhatsApp
    : Strings.product.askAvailability;

  return (
    <View style={styles.root}>
      <AmbientBackground />
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.root}>
        <ScrollView
          style={styles.root}
          contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.xl }}
          showsVerticalScrollIndicator={false}
        >
          <View
            testID="details-image-card"
            style={[
              styles.imageCard,
              { borderColor: colors.border, backgroundColor: colors.imagePlaceholderBg },
            ]}
          >
            <Image
              source={resolveProductImage(product.images[0])}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
              style={[styles.image, { opacity: product.inStock ? 1 : 0.7 }]}
            />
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

          <View style={styles.titleRow}>
            <View style={{ minWidth: 0, flex: 1 }}>
              <AppText
                accessibilityRole="header"
                weight="bold"
                style={{
                  fontSize: typography.hero,
                  lineHeight: Math.round(typography.hero * 1.4),
                  color: colors.text,
                }}
              >
                {product.nameAr}
              </AppText>
            </View>
            <FavoriteHeartButton
              productId={product.id}
              backgroundColor={colors.glassFill}
              borderColor={colors.border}
            />
          </View>

          <GlassView
            radius={16}
            style={{ marginTop: Spacing.lg }}
            contentStyle={styles.pricePanelContent}
          >
            <AppText
              weight="bold"
              style={{ fontSize: typography.detailPrice, color: colors.priceText }}
            >
              {formattedPrice}
            </AppText>

            {piecesLabel ? (
              <View
                testID="details-pieces-pill"
                style={[styles.piecesPill, { backgroundColor: colors.piecesPillBg }]}
              >
                <AppText
                  weight="semibold"
                  style={{ fontSize: typography.cardTitle, color: colors.piecesPillText }}
                >
                  {piecesLabel}
                </AppText>
              </View>
            ) : null}
          </GlassView>

          <AppText
            style={{
              marginTop: Spacing.xl,
              fontSize: typography.body,
              lineHeight: Math.round(typography.body * 1.7),
              color: colors.textMuted,
            }}
          >
            {product.descriptionAr}
          </AppText>
        </ScrollView>

        <GlassView radius={0} contentStyle={styles.actionsContent}>
          <PressableScale
            onPress={handleWhatsAppPress}
            pressedScale={0.97}
            flashColor={colors.flashColor}
            radius={12}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={whatsAppLabel}
            style={{ width: '100%' }}
            contentStyle={{
              width: '100%',
              minHeight: 48,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.primaryActionBg,
              paddingHorizontal: Spacing.xl,
              paddingVertical: Spacing.md,
            }}
          >
            <AppText
              weight="bold"
              style={{
                fontSize: typography.body,
                textAlign: 'center',
                includeFontPadding: false,
                color: colors.primaryActionText,
              }}
            >
              {whatsAppLabel}
            </AppText>
          </PressableScale>

          <PressableScale
            onPress={handleSharePress}
            pressedScale={0.97}
            flashColor={colors.flashColor}
            radius={12}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={Strings.product.shareLabel}
            style={{ width: '100%' }}
            contentStyle={{
              width: '100%',
              minHeight: 48,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: colors.secondaryBorder,
              backgroundColor: colors.surface,
              paddingHorizontal: Spacing.xl,
              paddingVertical: Spacing.md,
            }}
          >
            <AppText
              weight="semibold"
              style={{
                fontSize: typography.body,
                textAlign: 'center',
                includeFontPadding: false,
                color: colors.onSurface,
              }}
            >
              {Strings.product.share}
            </AppText>
          </PressableScale>
        </GlassView>
      </SafeAreaView>
    </View>
  );
}
