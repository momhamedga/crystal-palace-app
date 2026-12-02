import { useEffect, useState } from 'react';

import { type Category, type Product, productRepository } from '@/lib/data';

export type CatalogStatus = 'loading' | 'ready' | 'error';

export interface UseCatalogResult {
  products: Product[];
  categories: Category[];
  status: CatalogStatus;
}

/**
 * Loads all catalog products and categories once from productRepository so UI filters run in memory.
 */
export function useCatalog(): UseCatalogResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<CatalogStatus>('loading');

  useEffect(() => {
    let isActive = true;

    async function loadCatalog() {
      setStatus('loading');

      try {
        const [nextProducts, nextCategories] = await Promise.all([
          productRepository.getAll(),
          productRepository.getCategories(),
        ]);

        if (!isActive) {
          return;
        }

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
  }, []);

  return { products, categories, status };
}
