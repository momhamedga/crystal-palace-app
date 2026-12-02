import type { Product } from '@/lib/data';

import { type SearchIndex, searchProducts } from './search';

/**
 * Filters products by inclusive EGP price bounds, ignoring undefined bounds.
 * Returns an empty array when both bounds are provided and min > max.
 */
export function filterByPriceRange(
  products: readonly Product[],
  min?: number,
  max?: number,
): Product[] {
  const effectiveMin = min !== undefined && Number.isFinite(min) ? min : undefined;
  const effectiveMax = max !== undefined && Number.isFinite(max) ? max : undefined;

  if (effectiveMin !== undefined && effectiveMax !== undefined && effectiveMin > effectiveMax) {
    return [];
  }

  if (effectiveMin === undefined && effectiveMax === undefined) {
    return [...products];
  }

  return products.filter((product) => {
    if (effectiveMin !== undefined && product.priceEgp < effectiveMin) {
      return false;
    }
    if (effectiveMax !== undefined && product.priceEgp > effectiveMax) {
      return false;
    }
    return true;
  });
}

export interface ApplyCatalogFiltersParams {
  products: readonly Product[];
  index: SearchIndex;
  query?: string;
  categoryId?: string | null;
  min?: number;
  max?: number;
  favoritesOnly?: boolean;
  favoriteIds: ReadonlySet<string>;
}

/**
 * Composes search ranking, inclusive price range, category selection, and O(1) favorites lookup.
 */
export function applyCatalogFilters({
  products,
  index,
  query = '',
  categoryId = null,
  min,
  max,
  favoritesOnly = false,
  favoriteIds,
}: ApplyCatalogFiltersParams): Product[] {
  const searched = query.trim().length > 0 ? searchProducts(index, query) : [...products];
  const byPrice = filterByPriceRange(searched, min, max);

  if (categoryId === null && !favoritesOnly) {
    return byPrice;
  }

  return byPrice.filter((product) => {
    if (categoryId !== null && product.categoryId !== categoryId) {
      return false;
    }
    if (favoritesOnly && !favoriteIds.has(product.id)) {
      return false;
    }
    return true;
  });
}
