import categoriesJson from './categories.json';
import type { ProductRepository } from './ProductRepository';
import productsJson from './products.json';
import type { Category, Product } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function isCategory(value: unknown): value is Category {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value.id) && isNonEmptyString(value.nameAr) && isNonEmptyString(value.nameEn)
  );
}

function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) {
    return false;
  }
  const hasValidPieces = value.pieces === undefined || isPositiveInt(value.pieces);
  const hasValidImages =
    Array.isArray(value.images) &&
    value.images.length > 0 &&
    value.images.every((img) => isNonEmptyString(img));

  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.slug) &&
    isNonEmptyString(value.nameAr) &&
    isNonEmptyString(value.nameEn) &&
    isNonEmptyString(value.descriptionAr) &&
    isNonEmptyString(value.categoryId) &&
    isPositiveInt(value.priceEgp) &&
    hasValidPieces &&
    hasValidImages &&
    typeof value.featured === 'boolean' &&
    typeof value.inStock === 'boolean'
  );
}

function parseCategories(raw: unknown): Category[] {
  if (!Array.isArray(raw)) {
    throw new Error('Invalid categories catalog: expected an array');
  }
  const seenIds = new Set<string>();
  return raw.map((entry, index) => {
    if (!isCategory(entry)) {
      throw new Error(`Invalid category entry at index ${index}`);
    }
    if (seenIds.has(entry.id)) {
      throw new Error(`Duplicate category id: ${entry.id}`);
    }
    seenIds.add(entry.id);
    return entry;
  });
}

function parseProducts(raw: unknown, categoryIds: Set<string>): Product[] {
  if (!Array.isArray(raw)) {
    throw new Error('Invalid products catalog: expected an array');
  }
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  return raw.map((entry, index) => {
    if (!isProduct(entry)) {
      throw new Error(`Invalid product entry at index ${index}`);
    }
    if (!categoryIds.has(entry.categoryId)) {
      throw new Error(`Product "${entry.id}" references unknown category "${entry.categoryId}"`);
    }
    if (seenIds.has(entry.id)) {
      throw new Error(`Duplicate product id: ${entry.id}`);
    }
    if (seenSlugs.has(entry.slug)) {
      throw new Error(`Duplicate product slug: ${entry.slug}`);
    }
    seenIds.add(entry.id);
    seenSlugs.add(entry.slug);
    return entry;
  });
}

/**
 * Local JSON-backed ProductRepository with runtime validation and O(1) indexed lookups.
 */
export class LocalProductRepository implements ProductRepository {
  private readonly categories: readonly Category[];
  private readonly products: readonly Product[];
  private readonly byId = new Map<string, Product>();
  private readonly bySlug = new Map<string, Product>();
  private readonly byCategory = new Map<string, Product[]>();

  constructor(rawCategories: unknown = categoriesJson, rawProducts: unknown = productsJson) {
    const validatedCategories = parseCategories(rawCategories);
    const categoryIds = new Set(validatedCategories.map((category) => category.id));
    const validatedProducts = parseProducts(rawProducts, categoryIds);

    for (const product of validatedProducts) {
      this.byId.set(product.id, product);
      this.bySlug.set(product.slug, product);

      const group = this.byCategory.get(product.categoryId);
      if (group) {
        group.push(product);
      } else {
        this.byCategory.set(product.categoryId, [product]);
      }
    }

    this.categories = validatedCategories;
    this.products = validatedProducts;
  }

  async getAll(): Promise<Product[]> {
    return [...this.products];
  }

  async getById(id: string): Promise<Product | undefined> {
    return this.byId.get(id);
  }

  async getBySlug(slug: string): Promise<Product | undefined> {
    return this.bySlug.get(slug);
  }

  async getByCategory(categoryId: string): Promise<Product[]> {
    return [...(this.byCategory.get(categoryId) ?? [])];
  }

  async getCategories(): Promise<Category[]> {
    return [...this.categories];
  }
}
