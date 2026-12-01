export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
}

export interface Product {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  categoryId: string;
  /** Integer price in Egyptian Pounds (EGP). */
  priceEgp: number;
  pieces?: number;
  images: string[];
  featured: boolean;
  inStock: boolean;
}
