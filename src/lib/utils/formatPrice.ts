import { Strings } from '@/constants/strings';

// Price numerals stay in Western digits ('en-US') for readability; switch locale to 'ar-EG' for Arabic-Indic digits.
const PRICE_NUMBER_LOCALE = 'en-US';

const priceFormatter = new Intl.NumberFormat(PRICE_NUMBER_LOCALE, {
  maximumFractionDigits: 0,
});

/**
 * Formats a price in Egyptian Pounds using Western digits, comma separators, and "ج.م".
 */
export function formatPrice(priceEgp: number): string {
  if (!Number.isFinite(priceEgp) || priceEgp < 0) {
    throw new RangeError(`Invalid price: ${priceEgp}`);
  }
  return `${priceFormatter.format(Math.round(priceEgp))} ${Strings.product.currencySuffix}`;
}
