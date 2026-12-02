import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItemInfo,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LogoHeader } from '@/components/LogoHeader';
import { ProductCard } from '@/components/ProductCard';
import { AmbientBackground } from '@/components/ui/AmbientBackground';
import { AppText } from '@/components/ui/AppText';
import { GlassView } from '@/components/ui/GlassView';
import { PressableScale } from '@/components/ui/PressableScale';
import { FontFamilies } from '@/constants/fonts';
import { Strings } from '@/constants/strings';
import { useTheme } from '@/constants/theme';
import { applyCatalogFilters, buildSearchIndex } from '@/lib/catalog';
import type { Product } from '@/lib/data';
import { useCatalog } from '@/lib/hooks/useCatalog';
import { DEFAULT_DEBOUNCE_MS, useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { useFavorites } from '@/lib/hooks/useFavorites';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';
import { MAX_FONT_SIZE_MULTIPLIER, Spacing, useResponsiveLayout } from '@/lib/responsive';

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

const FilterChip = memo(function FilterChip({ label, isSelected, onPress }: FilterChipProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const { typography } = useResponsiveLayout();
  const selectionProgress = useSharedValue(isSelected ? 1 : 0);

  useEffect(() => {
    selectionProgress.value = reducedMotion
      ? isSelected
        ? 1
        : 0
      : withTiming(isSelected ? 1 : 0, { duration: 180 });
  }, [isSelected, reducedMotion, selectionProgress]);

  const animatedChipBg = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      selectionProgress.value,
      [0, 1],
      ['transparent', colors.primaryActionBg],
    ),
  }));

  return (
    <PressableScale
      onPress={onPress}
      radius={999}
      pressedScale={0.96}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isSelected }}
    >
      <GlassView
        disableBlur
        pointerEvents="none"
        radius={999}
        isHighlighted={isSelected}
        contentStyle={{ minHeight: 44, minWidth: 44 }}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            {
              minHeight: 44,
              minWidth: 44,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: Spacing.lg,
              paddingVertical: Spacing.sm,
            },
            animatedChipBg,
          ]}
        >
          <AppText
            weight="semibold"
            style={{
              fontSize: typography.cardTitle,
              textAlign: 'center',
              includeFontPadding: false,
              color: isSelected ? colors.primaryActionText : colors.text,
            }}
          >
            {label}
          </AppText>
        </Animated.View>
      </GlassView>
    </PressableScale>
  );
});

interface CategoryChipProps {
  id: string | null;
  label: string;
  isSelected: boolean;
  onSelect: (categoryId: string | null) => void;
}

const CategoryChip = memo(function CategoryChip({
  id,
  label,
  isSelected,
  onSelect,
}: CategoryChipProps) {
  const handlePress = useCallback(() => {
    onSelect(id);
  }, [id, onSelect]);

  return <FilterChip label={label} isSelected={isSelected} onPress={handlePress} />;
});

const MAX_PRICE_DIGITS = 6;

function sanitizeDigitsInput(raw: string): string {
  const normalizedDigits = raw
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
  return normalizedDigits.replace(/\D/g, '').slice(0, MAX_PRICE_DIGITS);
}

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
  filterSection: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  searchRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    fontFamily: FontFamilies.regular,
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  priceRow: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  priceInput: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontFamily: FontFamilies.regular,
    writingDirection: 'rtl',
    textAlign: 'right',
  },
  chipsSection: {
    paddingVertical: Spacing.sm,
  },
});

/**
 * Crystal Palace catalog home screen (Arabic-only RTL) with glass design,
 * responsive columns, Cairo typography, press feedback, and in-memory filtering.
 */
export default function HomeScreen() {
  const { colors } = useTheme();
  const { numColumns, typography } = useResponsiveLayout();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [minPriceText, setMinPriceText] = useState('');
  const [maxPriceText, setMaxPriceText] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [hasFiltered, setHasFiltered] = useState(false);
  const debouncedQuery = useDebouncedValue(searchQuery, DEFAULT_DEBOUNCE_MS);
  const { products, categories, status } = useCatalog();
  const { favoriteIds } = useFavorites();

  // Only animate the initial staggered card entrance on first mount before any filter changes.
  const shouldAnimateCards = status === 'ready' && !hasFiltered;

  const searchIndex = useMemo(() => buildSearchIndex(products), [products]);

  const minPrice = minPriceText.length > 0 ? Number(minPriceText) : undefined;
  const maxPrice = maxPriceText.length > 0 ? Number(maxPriceText) : undefined;

  const filteredProducts = useMemo(
    () =>
      applyCatalogFilters({
        products,
        index: searchIndex,
        query: debouncedQuery,
        categoryId: selectedCategoryId,
        min: minPrice,
        max: maxPrice,
        favoritesOnly,
        favoriteIds,
      }),
    [
      products,
      searchIndex,
      debouncedQuery,
      selectedCategoryId,
      minPrice,
      maxPrice,
      favoritesOnly,
      favoriteIds,
    ],
  );

  const handleSelectCategory = useCallback((categoryId: string | null) => {
    setHasFiltered(true);
    setSelectedCategoryId(categoryId);
  }, []);

  const handleToggleFavoritesOnly = useCallback(() => {
    setHasFiltered(true);
    setFavoritesOnly((prev) => !prev);
  }, []);

  const handleSearchChange = useCallback((text: string) => {
    setHasFiltered(true);
    setSearchQuery(text);
  }, []);

  const handleClearSearch = useCallback(() => {
    setHasFiltered(true);
    setSearchQuery('');
  }, []);

  const handleMinPriceChange = useCallback((text: string) => {
    setHasFiltered(true);
    setMinPriceText(sanitizeDigitsInput(text));
  }, []);

  const handleMaxPriceChange = useCallback((text: string) => {
    setHasFiltered(true);
    setMaxPriceText(sanitizeDigitsInput(text));
  }, []);

  const handleResetPriceRange = useCallback(() => {
    setHasFiltered(true);
    setMinPriceText('');
    setMaxPriceText('');
  }, []);

  const handleClearAllFilters = useCallback(() => {
    setHasFiltered(true);
    setSearchQuery('');
    setSelectedCategoryId(null);
    setMinPriceText('');
    setMaxPriceText('');
    setFavoritesOnly(false);
  }, []);

  const keyExtractor = useCallback((item: Product) => item.id, []);

  const cellWidthStyle = useMemo(
    () => ({ width: `${100 / numColumns}%` as const, padding: 6 }),
    [numColumns],
  );

  const renderProductItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Product>) => (
      <View style={cellWidthStyle}>
        <ProductCard product={item} index={index} animateEntrance={shouldAnimateCards} />
      </View>
    ),
    [cellWidthStyle, shouldAnimateCards],
  );

  const emptyListComponent = useMemo(
    () => (
      <View style={{ alignItems: 'center', justifyContent: 'center', padding: Spacing.xl }}>
        <AppText
          weight="semibold"
          style={{ fontSize: typography.body, textAlign: 'center', color: colors.textMuted }}
        >
          {Strings.catalog.emptyMessage}
        </AppText>
        <PressableScale
          onPress={handleClearAllFilters}
          radius={12}
          pressedScale={0.97}
          accessibilityRole="button"
          accessibilityLabel={Strings.catalog.clearFilters}
          style={{ marginTop: Spacing.lg, width: '100%', maxWidth: 220 }}
          contentStyle={{
            width: '100%',
            minHeight: 48,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.primaryActionBg,
            paddingHorizontal: Spacing.xl,
            paddingVertical: Spacing.sm + 2,
          }}
        >
          <AppText
            weight="bold"
            style={{
              fontSize: typography.cardTitle,
              textAlign: 'center',
              includeFontPadding: false,
              color: colors.primaryActionText,
            }}
          >
            {Strings.catalog.clearFilters}
          </AppText>
        </PressableScale>
      </View>
    ),
    [
      colors.primaryActionBg,
      colors.primaryActionText,
      colors.textMuted,
      handleClearAllFilters,
      typography.body,
      typography.cardTitle,
    ],
  );

  const listHeader = (
    <View>
      <LogoHeader />

      <View style={styles.filterSection}>
        <GlassView radius={16} contentStyle={{ padding: Spacing.md }}>
          <View
            style={[
              styles.searchRow,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
          >
            <TextInput
              value={searchQuery}
              onChangeText={handleSearchChange}
              placeholder={Strings.catalog.searchPlaceholder}
              placeholderTextColor={colors.textMuted}
              accessibilityRole="search"
              accessibilityLabel={Strings.catalog.searchPlaceholder}
              returnKeyType="search"
              maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
              style={[styles.searchInput, { fontSize: typography.cardTitle, color: colors.text }]}
            />
            {searchQuery.length > 0 ? (
              <PressableScale
                onPress={handleClearSearch}
                radius={22}
                accessibilityRole="button"
                accessibilityLabel={Strings.catalog.clearSearchLabel}
                contentStyle={{
                  minWidth: 44,
                  minHeight: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <AppText weight="bold" style={{ fontSize: 16, color: colors.textMuted }}>
                  {Strings.product.clearSymbol}
                </AppText>
              </PressableScale>
            ) : null}
          </View>

          <View style={styles.priceRow}>
            <TextInput
              value={minPriceText}
              onChangeText={handleMinPriceChange}
              placeholder={Strings.catalog.minPricePlaceholder}
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={MAX_PRICE_DIGITS}
              accessibilityLabel={Strings.catalog.minPriceLabel}
              maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
              style={[
                styles.priceInput,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  fontSize: typography.cardTitle,
                  color: colors.text,
                },
              ]}
            />

            <TextInput
              value={maxPriceText}
              onChangeText={handleMaxPriceChange}
              placeholder={Strings.catalog.maxPricePlaceholder}
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={MAX_PRICE_DIGITS}
              accessibilityLabel={Strings.catalog.maxPriceLabel}
              maxFontSizeMultiplier={MAX_FONT_SIZE_MULTIPLIER}
              style={[
                styles.priceInput,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  fontSize: typography.cardTitle,
                  color: colors.text,
                },
              ]}
            />

            <PressableScale
              onPress={handleResetPriceRange}
              radius={12}
              accessibilityRole="button"
              accessibilityLabel={Strings.catalog.resetPriceLabel}
              contentStyle={{
                minHeight: 44,
                minWidth: 88,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: colors.secondaryBorder,
                backgroundColor: colors.surface,
                paddingHorizontal: Spacing.md,
              }}
            >
              <AppText
                weight="semibold"
                style={{
                  fontSize: typography.caption,
                  textAlign: 'center',
                  includeFontPadding: false,
                  color: colors.secondary,
                }}
              >
                {Strings.catalog.resetPriceButton}
              </AppText>
            </PressableScale>
          </View>
        </GlassView>
      </View>

      <View style={styles.chipsSection}>
        <ScrollView
          testID="category-chips-scroll"
          horizontal
          showsHorizontalScrollIndicator
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingStart: Spacing.lg,
            paddingEnd: Spacing.xl + Spacing.sm,
            gap: Spacing.sm,
          }}
        >
          <CategoryChip
            id={null}
            label={Strings.catalog.allCategory}
            isSelected={selectedCategoryId === null}
            onSelect={handleSelectCategory}
          />
          <FilterChip
            label={Strings.catalog.favoritesChip}
            isSelected={favoritesOnly}
            onPress={handleToggleFavoritesOnly}
          />
          {categories.map((category) => (
            <CategoryChip
              key={category.id}
              id={category.id}
              label={category.nameAr}
              isSelected={selectedCategoryId === category.id}
              onSelect={handleSelectCategory}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <AmbientBackground />
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.root}>
        {status === 'loading' ? (
          <View style={styles.root}>
            <LogoHeader />
            <View style={styles.centeredState}>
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
                {Strings.catalog.loadingMessage}
              </AppText>
            </View>
          </View>
        ) : status === 'error' ? (
          <View style={styles.root}>
            <LogoHeader />
            <View style={styles.centeredState}>
              <AppText
                accessibilityRole="alert"
                weight="semibold"
                style={{ fontSize: typography.body, textAlign: 'center', color: colors.text }}
              >
                {Strings.catalog.errorMessage}
              </AppText>
            </View>
          </View>
        ) : (
          <FlatList
            key={`product-grid-${numColumns}`}
            data={filteredProducts}
            numColumns={numColumns}
            keyExtractor={keyExtractor}
            renderItem={renderProductItem}
            ListHeaderComponent={listHeader}
            ListEmptyComponent={emptyListComponent}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: Spacing.sm + 2, paddingBottom: Spacing.xl }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </View>
  );
}
