import { useEffect, useState } from 'react';

import { type Product, productRepository } from '@/lib/data';

export type ProductStatus = 'loading' | 'ready' | 'notFound' | 'error';

export interface UseProductResult {
  product: Product | undefined;
  status: ProductStatus;
}

/**
 * Loads a single product by slug via productRepository.getBySlug.
 */
export function useProduct(slug: string | undefined): UseProductResult {
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [status, setStatus] = useState<ProductStatus>('loading');

  useEffect(() => {
    let isActive = true;

    async function loadProduct() {
      if (!slug) {
        setProduct(undefined);
        setStatus('notFound');
        return;
      }

      setStatus('loading');
      setProduct(undefined);

      try {
        const result = await productRepository.getBySlug(slug);
        if (!isActive) {
          return;
        }
        if (!result) {
          setProduct(undefined);
          setStatus('notFound');
          return;
        }
        setProduct(result);
        setStatus('ready');
      } catch {
        if (!isActive) {
          return;
        }
        setProduct(undefined);
        setStatus('error');
      }
    }

    void loadProduct();

    return () => {
      isActive = false;
    };
  }, [slug]);

  return { product, status };
}
