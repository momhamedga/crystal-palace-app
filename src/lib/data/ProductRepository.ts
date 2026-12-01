import type { Category, Product } from './types';

/**
 * Abstraction over the product catalog data source.
 * Async methods allow swapping the local JSON source for a remote API without changing screens.
 */
export interface ProductRepository {
  getAll(): Promise<Product[]>;
  getById(id: string): Promise<Product | undefined>;
  getBySlug(slug: string): Promise<Product | undefined>;
  getByCategory(categoryId: string): Promise<Product[]>;
  getCategories(): Promise<Category[]>;
}
