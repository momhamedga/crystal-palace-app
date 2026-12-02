import { memo, useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItemInfo,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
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
      <Text
        style={{ writingDirection: 'rtl' }}
        className={`text-sm font-semibold ${
          isSelected ? 'text-navy' : 'text-ink-light dark:text-ink-dark'
        }`}
      >
        {label}
      </Text>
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
 * Crystal Palace catalog home screen with in-memory search, price-range filter,
 * category chips, favorites filter, and a 2-column product grid.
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
        <Text
          style={{ writingDirection: 'rtl' }}
          className="text-center text-base font-medium text-ink-mutedLight dark:text-ink-mutedDark"
        >
          لا توجد منتجات مطابقة للفلاتر الحالية.
        </Text>
        <Pressable
          onPress={handleClearAllFilters}
          accessibilityRole="button"
          accessibilityLabel="مسح الفلاتر"
          className="mt-4 min-h-[44px] items-center justify-center rounded-xl bg-accent-light px-5 py-2.5 dark:bg-accent-dark"
        >
          <Text style={{ writingDirection: 'rtl' }} className="text-sm font-bold text-navy">
            مسح الفلاتر
          </Text>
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
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text
              accessibilityRole="header"
              className="text-xl font-bold tracking-widest text-ink-light dark:text-ink-dark"
            >
              CRYSTAL PALACE
            </Text>
            <Text
              style={{ writingDirection: 'rtl' }}
              className="mt-0.5 text-xs font-medium text-secondary-light dark:text-secondary-dark"
            >
              تشكيلة الكريستال والضيافة الفاخرة
            </Text>
          </View>
          <View className="h-1 w-10 rounded-full bg-accent-light dark:bg-accent-dark" />
        </View>
      </View>

      {status === 'loading' ? (
        <View className="flex-1 items-center justify-center px-6">
          <ActivityIndicator size="large" color={BrandColors.gold} />
          <Text
            style={{ writingDirection: 'rtl' }}
            className="mt-4 text-center text-base font-medium text-ink-light dark:text-ink-dark"
          >
            جاري تحميل الكتالوج...
          </Text>
        </View>
      ) : status === 'error' ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text
            accessibilityRole="alert"
            style={{ writingDirection: 'rtl' }}
            className="text-center text-base font-medium text-ink-light dark:text-ink-dark"
          >
            عذرًا، تعذر تحميل المنتجات حاليًا. يرجى المحاولة لاحقًا.
          </Text>
        </View>
      ) : (
        <View className="flex-1">
          <View className="gap-2.5 border-b border-[#E4DAC3]/60 px-4 py-3 dark:border-[#2A3963]/60">
            <View className="min-h-[44px] flex-row items-center rounded-xl border border-[#E4DAC3] bg-surface-cardLight px-3 dark:border-[#2A3963] dark:bg-surface-cardDark">
              {searchQuery.length > 0 ? (
                <Pressable
                  onPress={handleClearSearch}
                  accessibilityRole="button"
                  accessibilityLabel="مسح البحث"
                  className="min-h-[44px] min-w-[44px] items-center justify-center"
                >
                  <Text className="text-base font-bold text-ink-mutedLight dark:text-ink-mutedDark">
                    ✕
                  </Text>
                </Pressable>
              ) : null}
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="ابحث عن منتج"
                placeholderTextColor={placeholderColor}
                accessibilityRole="search"
                accessibilityLabel="ابحث عن منتج"
                returnKeyType="search"
                style={{ writingDirection: 'rtl' }}
                className="min-h-[44px] flex-1 text-right text-sm text-ink-light dark:text-ink-dark"
              />
            </View>

            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={handleResetPriceRange}
                accessibilityRole="button"
                accessibilityLabel="إعادة تعيين السعر"
                className="min-h-[44px] items-center justify-center rounded-xl border border-secondary-light/40 bg-surface-cardLight px-3 dark:border-secondary-dark/40 dark:bg-surface-cardDark"
              >
                <Text
                  style={{ writingDirection: 'rtl' }}
                  className="text-xs font-semibold text-secondary-light dark:text-secondary-dark"
                >
                  إعادة تعيين
                </Text>
              </Pressable>

              <TextInput
                value={maxPriceText}
                onChangeText={handleMaxPriceChange}
                placeholder="إلى"
                placeholderTextColor={placeholderColor}
                keyboardType="number-pad"
                maxLength={MAX_PRICE_DIGITS}
                accessibilityLabel="الحد الأقصى للسعر"
                style={{ writingDirection: 'rtl' }}
                className="min-h-[44px] flex-1 rounded-xl border border-[#E4DAC3] bg-surface-cardLight px-3 text-right text-sm text-ink-light dark:border-[#2A3963] dark:bg-surface-cardDark dark:text-ink-dark"
              />

              <TextInput
                value={minPriceText}
                onChangeText={handleMinPriceChange}
                placeholder="من"
                placeholderTextColor={placeholderColor}
                keyboardType="number-pad"
                maxLength={MAX_PRICE_DIGITS}
                accessibilityLabel="الحد الأدنى للسعر"
                style={{ writingDirection: 'rtl' }}
                className="min-h-[44px] flex-1 rounded-xl border border-[#E4DAC3] bg-surface-cardLight px-3 text-right text-sm text-ink-light dark:border-[#2A3963] dark:bg-surface-cardDark dark:text-ink-dark"
              />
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
                label="الكل"
                isSelected={selectedCategoryId === null}
                onSelect={handleSelectCategory}
              />
              <FilterChip
                label="المفضلة"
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
