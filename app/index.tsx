import { memo, useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItemInfo,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
import { BrandColors } from '@/constants/theme';
import type { Product } from '@/lib/data';
import { useCatalog } from '@/lib/hooks/useCatalog';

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

  return (
    <Pressable
      onPress={handlePress}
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

const EMPTY_LIST_COMPONENT = (
  <View className="items-center justify-center px-6 py-12">
    <Text
      style={{ writingDirection: 'rtl' }}
      className="text-center text-base text-ink-mutedLight dark:text-ink-mutedDark"
    >
      لا توجد منتجات في هذه الفئة حاليًا.
    </Text>
  </View>
);

/**
 * Crystal Palace catalog home screen with category filtering and a 2-column product grid.
 */
export default function HomeScreen() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const { products, categories, status } = useCatalog(selectedCategoryId);

  const handleSelectCategory = useCallback((categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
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
          <View className="border-b border-[#E4DAC3]/60 py-3 dark:border-[#2A3963]/60">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="grow-0"
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            >
              <CategoryChip
                id={null}
                label="الكل"
                isSelected={selectedCategoryId === null}
                onSelect={handleSelectCategory}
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
            data={products}
            numColumns={2}
            keyExtractor={keyExtractor}
            renderItem={renderProductItem}
            ListEmptyComponent={EMPTY_LIST_COMPONENT}
            contentContainerStyle={{ paddingHorizontal: 10, paddingTop: 10, paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}
    </SafeAreaView>
  );
}
