export interface ShowcaseItem {
  id: string;
  slug: string;
  label: string;
  imagePath: string;
}

/**
 * Up to 5 featured product thumbnails shown in the home header showcase strip.
 * Missing or unmapped image paths safely fall back to the product placeholder via resolveProductImage.
 */
export const SHOWCASE_ITEMS: readonly ShowcaseItem[] = [
  {
    id: 'cp-tc-01',
    slug: 'royal-gold-tea-coffee-set',
    label: 'طقم شاي وقهوة رويال حافة ذهبي',
    imagePath: 'assets/products/placeholder.png',
  },
  {
    id: 'cp-gs-01',
    slug: 'crystal-palace-32pc-engraved-glass-set',
    label: 'طقم كاسات كريستال بالاس محفور 32 قطعة',
    imagePath: 'assets/products/placeholder.png',
  },
  {
    id: 'cp-ac-01',
    slug: 'aurora-7pc-crystal-carafe-set',
    label: 'طقم دورق أورورا كريستال 7 قطع',
    imagePath: 'assets/products/placeholder.png',
  },
  {
    id: 'cp-tb-01',
    slug: 'royal-faceted-crystal-tissue-box',
    label: 'علبة مناديل كريستال رويال',
    imagePath: 'assets/products/placeholder.png',
  },
  {
    id: 'cp-ds-01',
    slug: 'palace-khoshaf-7pc-dessert-set',
    label: 'طقم خشاف كريستال بالاس 7 قطع',
    imagePath: 'assets/products/placeholder.png',
  },
];
