import { useEffect, useRef, useState } from 'react';

import { type Category, type Product, productRepository } from '@/lib/data';

export type CatalogStatus = 'loading' | 'ready' | 'error';

export interface UseCatalogResult {
  products: Product[];
  categories: Category[];
  status: CatalogStatus;
}

/**
 * Loads catalog categories and products from productRepository, filtering by category when selected.
 */
export function useCatalog(selectedCategoryId: string | null = null): UseCatalogResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<CatalogStatus>('loading');
  const categoriesLoadedRef = useRef(false);

  useEffect(() => {
    let isActive = true;

    async function loadCatalog() {
      if (!categoriesLoadedRef.current) {
        setStatus('loading');
      }

      try {
        const productsPromise =
          selectedCategoryId === null
            ? productRepository.getAll()
            : productRepository.getByCategory(selectedCategoryId);

        if (categoriesLoadedRef.current) {
          const nextProducts = await productsPromise;
          if (!isActive) {
            return;
          }
          setProducts(nextProducts);
          setStatus('ready');
          return;
        }

        const [nextProducts, nextCategories] = await Promise.all([
          productsPromise,
          productRepository.getCategories(),
        ]);

        if (!isActive) {
          return;
        }

        categoriesLoadedRef.current = true;
        setCategories(nextCategories);
        setProducts(nextProducts);
        setStatus('ready');
      } catch {
        if (!isActive) {
          return;
        }
        setStatus('error');
      }
    }

    void loadCatalog();

    return () => {
      isActive = false;
    };
  }, [selectedCategoryId]);

  return { products, categories, status };
}
