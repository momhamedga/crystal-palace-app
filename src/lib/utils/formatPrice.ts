const priceFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

/**
 * Formats a price in Egyptian Pounds using Western digits, comma separators, and "ج.م".
 */
export function formatPrice(priceEgp: number): string {
  if (!Number.isFinite(priceEgp) || priceEgp < 0) {
    throw new RangeError(`Invalid price: ${priceEgp}`);
  }
  return `${priceFormatter.format(Math.round(priceEgp))} ج.م`;
}
