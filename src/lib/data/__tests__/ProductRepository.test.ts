import { productRepository } from '@/lib/data';
import { LocalProductRepository } from '@/lib/data/LocalProductRepository';

describe('productRepository', () => {
  it('returns all 10 seeded products via getAll()', async () => {
    const products = await productRepository.getAll();

    expect(products).toHaveLength(10);
  });

  it('returns all 5 seeded categories via getCategories()', async () => {
    const categories = await productRepository.getCategories();

    expect(categories).toHaveLength(5);
    const categoryIds = categories.map((c) => c.id);
    expect(new Set(categoryIds).size).toBe(categories.length);
  });

  it('looks up products by id and returns undefined for an unknown id', async () => {
    const product = await productRepository.getById('cp-gs-01');

    expect(product).toBeDefined();
    expect(product?.slug).toBe('crystal-palace-32pc-engraved-glass-set');
    expect(await productRepository.getById('non-existent-id')).toBeUndefined();
  });

  it('looks up products by slug and returns undefined for an unknown slug', async () => {
    const product = await productRepository.getBySlug('aurora-7pc-crystal-carafe-set');

    expect(product).toBeDefined();
    expect(product?.id).toBe('cp-ac-01');
    expect(await productRepository.getBySlug('non-existent-slug')).toBeUndefined();
  });

  it('groups products by category and returns an empty array for an unknown category', async () => {
    const categories = await productRepository.getCategories();

    let totalGrouped = 0;
    for (const category of categories) {
      const items = await productRepository.getByCategory(category.id);
      expect(items.length).toBeGreaterThan(0);
      expect(items.every((item) => item.categoryId === category.id)).toBe(true);
      totalGrouped += items.length;
    }

    expect(totalGrouped).toBe(10);
    expect(await productRepository.getByCategory('unknown-category')).toEqual([]);
  });

  it('ensures every product references an existing category and has unique id and slug', async () => {
    const [products, categories] = await Promise.all([
      productRepository.getAll(),
      productRepository.getCategories(),
    ]);
    const categoryIds = new Set(categories.map((c) => c.id));
    const productIds = new Set<string>();
    const productSlugs = new Set<string>();

    for (const product of products) {
      expect(categoryIds.has(product.categoryId)).toBe(true);
      expect(productIds.has(product.id)).toBe(false);
      expect(productSlugs.has(product.slug)).toBe(false);
      productIds.add(product.id);
      productSlugs.add(product.slug);
    }
  });

  it('ensures all product prices are positive integers and set prices are 1300-1700 EGP', async () => {
    const products = await productRepository.getAll();

    for (const product of products) {
      expect(Number.isInteger(product.priceEgp)).toBe(true);
      expect(product.priceEgp).toBeGreaterThan(0);
      expect(product.images.length).toBeGreaterThan(0);
      if (product.categoryId !== 'crystal-tissue-boxes') {
        expect(product.priceEgp).toBeGreaterThanOrEqual(1300);
        expect(product.priceEgp).toBeLessThanOrEqual(1700);
      }
    }
  });

  it('returns defensive array copies so caller mutations do not affect repository state', async () => {
    const allBefore = await productRepository.getAll();
    allBefore.pop();
    const allAfter = await productRepository.getAll();

    expect(allAfter).toHaveLength(10);
  });

  it('validates catalog JSON at construction and rejects invalid entries', () => {
    const validCategories = [{ id: 'sets', nameAr: 'أطقم', nameEn: 'Sets' }];
    const validProduct = {
      id: 'p1',
      slug: 'p1-slug',
      nameAr: 'منتج',
      nameEn: 'Product',
      descriptionAr: 'وصف',
      categoryId: 'sets',
      priceEgp: 1500,
      images: ['assets/products/placeholder.png'],
      featured: true,
      inStock: true,
    };

    expect(
      () => new LocalProductRepository(validCategories, [{ ...validProduct, priceEgp: 1499.5 }]),
    ).toThrow(/Invalid product entry/);

    expect(
      () =>
        new LocalProductRepository(validCategories, [
          { ...validProduct, categoryId: 'missing-cat' },
        ]),
    ).toThrow(/unknown category/);

    expect(
      () =>
        new LocalProductRepository(validCategories, [
          validProduct,
          { ...validProduct, slug: 'other-slug' },
        ]),
    ).toThrow(/Duplicate product id/);

    expect(
      () =>
        new LocalProductRepository(validCategories, [validProduct, { ...validProduct, id: 'p2' }]),
    ).toThrow(/Duplicate product slug/);
  });
});
