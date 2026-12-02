import type { Product } from '@/lib/data';

import { normalizeArabic } from './normalizeArabic';

export interface SearchIndexEntry {
  product: Product;
  normalizedNameAr: string;
  normalizedNameEn: string;
  normalizedDescriptionAr: string;
  searchableText: string;
  tokens: ReadonlySet<string>;
}

export interface SearchIndex {
  entries: readonly SearchIndexEntry[];
}

/**
 * Precomputes normalized searchable strings and token sets for a product catalog.
 *
 * Time complexity: O(sum(L_i)) for i in 1..N, where N is the number of products
 * and L_i is the combined length of nameAr, nameEn, and descriptionAr for product i.
 */
export function buildSearchIndex(products: readonly Product[]): SearchIndex {
  const entries: SearchIndexEntry[] = products.map((product) => {
    const normalizedNameAr = normalizeArabic(product.nameAr);
    const normalizedNameEn = normalizeArabic(product.nameEn);
    const normalizedDescriptionAr = normalizeArabic(product.descriptionAr);
    const searchableText = [normalizedNameAr, normalizedNameEn, normalizedDescriptionAr]
      .filter(Boolean)
      .join(' ');
    const tokens = new Set(searchableText.split(' ').filter(Boolean));

    return {
      product,
      normalizedNameAr,
      normalizedNameEn,
      normalizedDescriptionAr,
      searchableText,
      tokens,
    };
  });

  return { entries };
}

/**
 * Searches a precomputed index using normalized AND-token substring matching.
 * Empty queries return all indexed products in original order.
 * Matches are ranked into three stable buckets:
 * 1. Name prefix match (Arabic or English name starts with the normalized query)
 * 2. Name contains match (all query tokens appear in Arabic or English name)
 * 3. Description match (remaining products where every token matches searchableText)
 *
 * Time complexity: O(Q + N * T * L_avg), where Q is query length, N is the number
 * of indexed products, T is the number of query tokens, and L_avg is average searchable
 * text length; 3-bucket partitioning preserves stable order without sorting.
 */
export function searchProducts(index: SearchIndex, query: string): Product[] {
  const normalizedQuery = normalizeArabic(query);
  if (normalizedQuery.length === 0) {
    return index.entries.map((entry) => entry.product);
  }

  const queryTokens = normalizedQuery.split(' ').filter(Boolean);
  const namePrefixMatches: Product[] = [];
  const nameContainsMatches: Product[] = [];
  const descriptionMatches: Product[] = [];

  for (const entry of index.entries) {
    const matchesAllTokens = queryTokens.every(
      (token) => entry.tokens.has(token) || entry.searchableText.includes(token),
    );
    if (!matchesAllTokens) {
      continue;
    }

    if (
      entry.normalizedNameAr.startsWith(normalizedQuery) ||
      entry.normalizedNameEn.startsWith(normalizedQuery)
    ) {
      namePrefixMatches.push(entry.product);
    } else if (
      queryTokens.every(
        (token) => entry.normalizedNameAr.includes(token) || entry.normalizedNameEn.includes(token),
      )
    ) {
      nameContainsMatches.push(entry.product);
    } else {
      descriptionMatches.push(entry.product);
    }
  }

  return [...namePrefixMatches, ...nameContainsMatches, ...descriptionMatches];
}
