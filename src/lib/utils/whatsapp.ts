import type { Product } from '@/lib/data';

import { formatPrice } from './formatPrice';

/**
 * Builds an encoded WhatsApp click-to-chat URL for ordering or asking about a product's availability.
 */
export function buildWhatsAppOrderUrl(product: Product, number: string): string {
  const digitsOnlyNumber = number.replace(/\D/g, '');
  if (digitsOnlyNumber.length === 0) {
    throw new Error('WhatsApp number must contain digits');
  }

  const formattedPrice = formatPrice(product.priceEgp);
  const message = product.inStock
    ? `مرحبًا، عايز أطلب: ${product.nameAr} - السعر ${formattedPrice}\nالكود: ${product.id}`
    : `مرحبًا، عايز أسأل عن توفر: ${product.nameAr} - السعر ${formattedPrice}\nالكود: ${product.id}`;

  return `https://wa.me/${digitsOnlyNumber}?text=${encodeURIComponent(message)}`;
}
