import { WHATSAPP_NUMBER } from '@/constants/contact';
import type { Product } from '@/lib/data';
import { buildWhatsAppOrderUrl, formatPrice } from '@/lib/utils';

const inStockProduct: Product = {
  id: 'cp-tc-01',
  slug: 'royal-gold-tea-coffee-set',
  nameAr: 'طقم شاي وقهوة رويال حافة ذهبي',
  nameEn: 'Royal Gold-Rimmed Tea & Coffee Set',
  descriptionAr: 'طقم فاخر من 12 قطعة من الكريستال النقي.',
  categoryId: 'tea-coffee-sets',
  priceEgp: 1450,
  pieces: 12,
  images: ['assets/products/placeholder.png'],
  featured: true,
  inStock: true,
};

const outOfStockProduct: Product = {
  ...inStockProduct,
  id: 'cp-tb-02',
  slug: 'gold-trim-mirror-crystal-tissue-box',
  nameAr: 'علبة مناديل كريستال بلمسة ذهبية',
  priceEgp: 950,
  inStock: false,
};

describe('buildWhatsAppOrderUrl', () => {
  it('uses an international digits-only WHATSAPP_NUMBER', () => {
    expect(WHATSAPP_NUMBER).toBe('201035236766');
    expect(WHATSAPP_NUMBER).toMatch(/^\d+$/);
  });

  it('builds the exact encoded WhatsApp order URL for an in-stock product', () => {
    const expectedMessage = `مرحبًا، عايز أطلب: ${inStockProduct.nameAr} - السعر ${formatPrice(inStockProduct.priceEgp)}\nالكود: ${inStockProduct.id}`;
    const expectedUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(expectedMessage)}`;

    const url = buildWhatsAppOrderUrl(inStockProduct, WHATSAPP_NUMBER);

    expect(url).toBe(expectedUrl);
    expect(url).not.toMatch(/[\s\u0600-\u06FF]/);
  });

  it('builds an availability inquiry message when product is out of stock', () => {
    const url = buildWhatsAppOrderUrl(outOfStockProduct, WHATSAPP_NUMBER);
    const decodedText = decodeURIComponent(url.split('?text=')[1]);

    expect(url.startsWith(`https://wa.me/${WHATSAPP_NUMBER}?text=`)).toBe(true);
    expect(decodedText).not.toContain('عايز أطلب');
    expect(decodedText).toContain('توفر');
    expect(decodedText).toContain(outOfStockProduct.nameAr);
    expect(decodedText).toContain(formatPrice(outOfStockProduct.priceEgp));
    expect(decodedText).toContain(`الكود: ${outOfStockProduct.id}`);
  });

  it('strips non-digit characters from the number and rejects empty numbers', () => {
    const url = buildWhatsAppOrderUrl(inStockProduct, '+20 103-523-6766');
    expect(url.startsWith('https://wa.me/201035236766?text=')).toBe(true);

    expect(() => buildWhatsAppOrderUrl(inStockProduct, '+---')).toThrow(
      'WhatsApp number must contain digits',
    );
  });
});
