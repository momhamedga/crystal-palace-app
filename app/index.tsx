import { memo, useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItemInfo,
  Pressable,
  ScrollView,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
import { AppText } from '@/components/ui/AppText';
import { Strings } from '@/constants/strings';
import { BrandColors, ThemeColors } from '@/constants/theme';
import { applyCatalogFilters, buildSearchIndex } from '@/lib/catalog';
import type { Product } from '@/lib/data';
import { useCatalog } from '@/lib/hooks/useCatalog';
import { DEFAULT_DEBOUNCE_MS, useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { useFavorites } from '@/lib/hooks/useFavorites';

interface FilterChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

const FilterChip = memo(function FilterChip({ label, isSelected, onPress }: FilterChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: isSelected }}
      className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-full border px-4 py-2.5 ${
        isSelected
          ? 'border-accent-light bg-accent-light dark:border-accent-dark dark:bg-accent-dark'
          : 'border-accent-light bg-surface-cardLight dark:border-accent-dark dark:bg-surface-cardDark'
      }`}
    >
      <AppText
        className={`text-sm font-semibold ${
          isSelected ? 'text-navy' : 'text-ink-light dark:text-ink-dark'
        }`}
      >
        {label}
      </AppText>
    </Pressable>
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

/**
 * Crystal Palace catalog home screen (Arabic-only RTL) with in-memory search,
 * price-range filter, category chips, favorites filter, and a 2-column product grid.
 */
export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const mode = colorScheme === 'dark' ? 'dark' : 'light';
  const placeholderColor = ThemeColors[mode].textMuted;

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [minPriceText, setMinPriceText] = useState('');
  const [maxPriceText, setMaxPriceText] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const debouncedQuery = useDebouncedValue(searchQuery, DEFAULT_DEBOUNCE_MS);
  const { products, categories, status } = useCatalog();
  const { favoriteIds } = useFavorites();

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
    setSelectedCategoryId(categoryId);
  }, []);

  const handleToggleFavoritesOnly = useCallback(() => {
    setFavoritesOnly((prev) => !prev);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const handleMinPriceChange = useCallback((text: string) => {
    setMinPriceText(sanitizeDigitsInput(text));
  }, []);

  const handleMaxPriceChange = useCallback((text: string) => {
    setMaxPriceText(sanitizeDigitsInput(text));
  }, []);

  const handleResetPriceRange = useCallback(() => {
    setMinPriceText('');
    setMaxPriceText('');
  }, []);

  const handleClearAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategoryId(null);
    setMinPriceText('');
    setMaxPriceText('');
    setFavoritesOnly(false);
  }, []);

  const keyExtractor = useCallback((item: Product) => item.id, []);

  const renderProductItem = useCallback(
    ({ item }: ListRenderItemInfo<Product>) => (
      <View className="w-1/2 p-1.5">
        <ProductCard product={item} />
      </View>
    ),
    [],
  );

  const emptyListComponent = useMemo(
    () => (
      <View className="items-center justify-center px-6 py-12">
        <AppText className="text-center text-base font-medium text-ink-mutedLight dark:text-ink-mutedDark">
          {Strings.catalog.emptyMessage}
        </AppText>
        <Pressable
          onPress={handleClearAllFilters}
          accessibilityRole="button"
          accessibilityLabel={Strings.catalog.clearFilters}
          className="mt-4 min-h-[44px] items-center justify-center rounded-xl bg-accent-light px-5 py-2.5 dark:bg-accent-dark"
        >
          <AppText className="text-sm font-bold text-navy">{Strings.catalog.clearFilters}</AppText>
        </Pressable>
      </View>
    ),
    [handleClearAllFilters],
  );

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className="flex-1 bg-surface-light dark:bg-surface-dark"
    >
      <View className="border-b border-[#E4DAC3] px-4 pb-3 pt-2 dark:border-[#2A3963]">
        <View className="flex-row items-center justify-between gap-3">
          <View className="min-w-0 flex-1">
            <AppText
              accessibilityRole="header"
              className="text-xl font-bold text-ink-light dark:text-ink-dark"
            >
              {Strings.brand.name}
            </AppText>
            <AppText className="mt-0.5 text-xs font-medium text-secondary-light dark:text-secondary-dark">
              {Strings.brand.tagline}
            </AppText>
          </View>
          <View className="h-1 w-10 shrink-0 rounded-full bg-accent-light dark:bg-accent-dark" />
        </View>
      </View>

      {status === 'loading' ? (
        <View className="flex-1 items-center justify-center px-6">
          <ActivityIndicator size="large" color={BrandColors.gold} />
          <AppText className="mt-4 text-center text-base font-medium text-ink-light dark:text-ink-dark">
            {Strings.catalog.loadingMessage}
          </AppText>
        </View>
      ) : status === 'error' ? (
        <View className="flex-1 items-center justify-center px-6">
          <AppText
            accessibilityRole="alert"
            className="text-center text-base font-medium text-ink-light dark:text-ink-dark"
          >
            {Strings.catalog.errorMessage}
          </AppText>
        </View>
      ) : (
        <View className="flex-1">
          <View className="gap-2.5 border-b border-[#E4DAC3]/60 px-4 py-3 dark:border-[#2A3963]/60">
            <View className="min-h-[44px] flex-row items-center rounded-xl border border-[#E4DAC3] bg-surface-cardLight px-3 dark:border-[#2A3963] dark:bg-surface-cardDark">
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={Strings.catalog.searchPlaceholder}
                placeholderTextColor={placeholderColor}
                accessibilityRole="search"
                accessibilityLabel={Strings.catalog.searchPlaceholder}
                returnKeyType="search"
                style={{ writingDirection: 'rtl', textAlign: 'right' }}
                className="min-h-[44px] flex-1 text-sm text-ink-light dark:text-ink-dark"
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  onPress={handleClearSearch}
                  accessibilityRole="button"
                  accessibilityLabel={Strings.catalog.clearSearchLabel}
                  className="min-h-[44px] min-w-[44px] items-center justify-center"
                >
                  <AppText className="text-base font-bold text-ink-mutedLight dark:text-ink-mutedDark">
                    {Strings.product.clearSymbol}
                  </AppText>
                </Pressable>
              ) : null}
            </View>

            <View className="flex-row items-center gap-2">
              <TextInput
                value={minPriceText}
                onChangeText={handleMinPriceChange}
                placeholder={Strings.catalog.minPricePlaceholder}
                placeholderTextColor={placeholderColor}
                keyboardType="number-pad"
                maxLength={MAX_PRICE_DIGITS}
                accessibilityLabel={Strings.catalog.minPriceLabel}
                style={{ writingDirection: 'rtl', textAlign: 'right' }}
                className="min-h-[44px] flex-1 rounded-xl border border-[#E4DAC3] bg-surface-cardLight px-3 text-sm text-ink-light dark:border-[#2A3963] dark:bg-surface-cardDark dark:text-ink-dark"
              />

              <TextInput
                value={maxPriceText}
                onChangeText={handleMaxPriceChange}
                placeholder={Strings.catalog.maxPricePlaceholder}
                placeholderTextColor={placeholderColor}
                keyboardType="number-pad"
                maxLength={MAX_PRICE_DIGITS}
                accessibilityLabel={Strings.catalog.maxPriceLabel}
                style={{ writingDirection: 'rtl', textAlign: 'right' }}
                className="min-h-[44px] flex-1 rounded-xl border border-[#E4DAC3] bg-surface-cardLight px-3 text-sm text-ink-light dark:border-[#2A3963] dark:bg-surface-cardDark dark:text-ink-dark"
              />

              <Pressable
                onPress={handleResetPriceRange}
                accessibilityRole="button"
                accessibilityLabel={Strings.catalog.resetPriceLabel}
                className="min-h-[44px] items-center justify-center rounded-xl border border-secondary-light/40 bg-surface-cardLight px-3 dark:border-secondary-dark/40 dark:bg-surface-cardDark"
              >
                <AppText className="text-xs font-semibold text-secondary-light dark:text-secondary-dark">
                  {Strings.catalog.resetPriceButton}
                </AppText>
              </Pressable>
            </View>
          </View>

          <View className="border-b border-[#E4DAC3]/60 py-3 dark:border-[#2A3963]/60">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              className="grow-0"
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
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

          <FlatList
            data={filteredProducts}
            numColumns={2}
            keyExtractor={keyExtractor}
            renderItem={renderProductItem}
            ListEmptyComponent={emptyListComponent}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 10, paddingTop: 10, paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </SafeAreaView>
  );
}
