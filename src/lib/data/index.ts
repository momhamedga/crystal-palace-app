import { LocalProductRepository } from './LocalProductRepository';
import type { ProductRepository } from './ProductRepository';

export type { ProductRepository } from './ProductRepository';
export type { Category, Product } from './types';

/**
 * Singleton product catalog repository.
 * Screens must import only this instance and the data types.
 */
export const productRepository: ProductRepository = new LocalProductRepository();
