import {
  applyCatalogFilters,
  buildSearchIndex,
  filterByPriceRange,
  normalizeArabic,
  searchProducts,
} from '@/lib/catalog';
import type { Product } from '@/lib/data';

const sampleProducts: Product[] = [
  {
    id: 'p-desc',
    slug: 'desc-match',
    nameAr: 'علبة مناديل فاخرة',
    nameEn: 'Luxury Tissue Box',
    descriptionAr: 'تناسب تقديم القهوة العربية في المجالس.',
    categoryId: 'crystal-tissue-boxes',
    priceEgp: 900,
    images: ['assets/products/placeholder.png'],
    featured: false,
    inStock: true,
  },
  {
    id: 'p-contains',
    slug: 'contains-match',
    nameAr: 'طقم تقديم القهوة والشاي',
    nameEn: 'Serving Coffee Set',
    descriptionAr: 'تصميم أنيق للضيافة.',
    categoryId: 'tea-coffee-sets',
    priceEgp: 1400,
    pieces: 12,
    images: ['assets/products/placeholder.png'],
    featured: true,
    inStock: true,
  },
  {
    id: 'p-prefix-1',
    slug: 'prefix-match-1',
    nameAr: 'القهوة التركية طقم كريستال',
    nameEn: 'Coffee Royal Set',
    descriptionAr: 'كريستال نقي.',
    categoryId: 'tea-coffee-sets',
    priceEgp: 1600,
    pieces: 6,
    images: ['assets/products/placeholder.png'],
    featured: false,
    inStock: true,
  },
  {
    id: 'p-prefix-2',
    slug: 'prefix-match-2',
    nameAr: 'القهوة العربية طقم ذهبي',
    nameEn: 'Arabic Coffee Gold Set',
    descriptionAr: 'حافة ذهبية.',
    categoryId: 'tea-coffee-sets',
    priceEgp: 1700,
    pieces: 12,
    images: ['assets/products/placeholder.png'],
    featured: true,
    inStock: false,
  },
];

describe('normalizeArabic', () => {
  it('unifies alef/hamza forms, ta marbuta, alef maqsura, and strips tashkeel and tatweel', () => {
    expect(normalizeArabic('أُورُورا إِطَار آيَة ٱلْقَصْر')).toBe('اورورا اطار ايه القصر');
    expect(normalizeArabic('مـحـفـورة عَلى مَرْمَى')).toBe('محفوره علي مرمي');
  });

  it('converts Arabic-Indic digits to Western digits and lowercases/trims whitespace', () => {
    expect(normalizeArabic('  ٣٢ قِطْعَة — Royal   GOLD  ')).toBe('32 قطعه — royal gold');
    expect(normalizeArabic('٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789 0123456789');
  });
});

describe('buildSearchIndex & searchProducts', () => {
  const index = buildSearchIndex(sampleProducts);

  it('returns all products in original order when query is empty or whitespace', () => {
    expect(searchProducts(index, '')).toEqual(sampleProducts);
    expect(searchProducts(index, '   ')).toEqual(sampleProducts);
  });

  it('ranks name-prefix matches first, then name-contains, then description-only with stable order', () => {
    const results = searchProducts(index, 'القهوة');
    expect(results.map((p) => p.id)).toEqual(['p-prefix-1', 'p-prefix-2', 'p-contains', 'p-desc']);
  });

  it('uses AND semantics across multiple normalized tokens', () => {
    const results = searchProducts(index, 'طقم ذهبى');
    expect(results.map((p) => p.id)).toEqual(['p-prefix-2']);

    const crossFieldResults = searchProducts(index, 'مناديل القهوة');
    expect(crossFieldResults.map((p) => p.id)).toEqual(['p-desc']);
  });

  it('returns an empty array when no product matches all tokens', () => {
    expect(searchProducts(index, 'شربات غير موجود')).toEqual([]);
  });
});

describe('filterByPriceRange', () => {
  it('filters inclusively by min and max bounds and ignores undefined bounds', () => {
    expect(filterByPriceRange(sampleProducts, 1400, 1600).map((p) => p.id)).toEqual([
      'p-contains',
      'p-prefix-1',
    ]);
    expect(filterByPriceRange(sampleProducts, 1600, undefined).map((p) => p.id)).toEqual([
      'p-prefix-1',
      'p-prefix-2',
    ]);
    expect(filterByPriceRange(sampleProducts, undefined, 900).map((p) => p.id)).toEqual(['p-desc']);
    expect(filterByPriceRange(sampleProducts, undefined, undefined)).toHaveLength(4);
  });

  it('returns an empty array when min > max', () => {
    expect(filterByPriceRange(sampleProducts, 1700, 1400)).toEqual([]);
  });
});

describe('applyCatalogFilters', () => {
  const index = buildSearchIndex(sampleProducts);

  it('composes query, price range, categoryId, and O(1) favorites Set', () => {
    const favoriteIds = new Set(['p-contains', 'p-prefix-2', 'p-desc']);

    const combined = applyCatalogFilters({
      products: sampleProducts,
      index,
      query: 'القهوة',
      categoryId: 'tea-coffee-sets',
      min: 1400,
      max: 1700,
      favoritesOnly: true,
      favoriteIds,
    });

    expect(combined.map((p) => p.id)).toEqual(['p-prefix-2', 'p-contains']);
  });
});
