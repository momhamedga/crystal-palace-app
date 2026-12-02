import { Strings } from '@/constants/strings';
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
  const greeting = product.inStock
    ? Strings.whatsapp.orderGreeting
    : Strings.whatsapp.availabilityGreeting;

  const message = `${greeting} ${product.nameAr} - ${Strings.whatsapp.priceLabel} ${formattedPrice}\n${Strings.whatsapp.codeLabel} ${product.id}`;

  return `https://wa.me/${digitsOnlyNumber}?text=${encodeURIComponent(message)}`;
}
