import { formatPrice, resolveProductImage } from '@/lib/utils';

describe('formatPrice', () => {
  it('formats 4-digit prices with comma separator and Arabic EGP suffix', () => {
    expect(formatPrice(1450)).toBe('1,450 ج.م');
    expect(formatPrice(12500)).toBe('12,500 ج.م');
  });

  it('formats prices under 1000 without thousands separators', () => {
    expect(formatPrice(850)).toBe('850 ج.م');
    expect(formatPrice(0)).toBe('0 ج.م');
  });

  it('throws on invalid negative or non-finite numbers', () => {
    expect(() => formatPrice(-1)).toThrow(RangeError);
    expect(() => formatPrice(Number.NaN)).toThrow(RangeError);
    expect(() => formatPrice(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe('resolveProductImage', () => {
  it('maps the known placeholder path and falls back for unknown or missing paths', () => {
    const placeholder = resolveProductImage('assets/products/placeholder.png');

    expect(placeholder).toBeDefined();
    expect(resolveProductImage('assets/products/unknown.png')).toBe(placeholder);
    expect(resolveProductImage(undefined)).toBe(placeholder);
  });
});
