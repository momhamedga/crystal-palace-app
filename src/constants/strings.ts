/**
 * Single source of truth for all user-visible Arabic copy in Crystal Palace.
 * Keep this file Arabic-only (no Latin/English user-facing text).
 */
export const Strings = {
  brand: {
    name: 'كريستال بالاس',
    logoAlt: 'شعار كريستال بالاس',
    tagline: 'ورشة زجاج وكريستال',
    workshopSubtitle: 'ورشة الكريستال والزجاج الفاخر',
  },
  theme: {
    sunSymbol: '☀',
    moonSymbol: '☾',
    switchToDarkLabel: 'التبديل إلى الوضع الداكن',
    switchToLightLabel: 'التبديل إلى الوضع الفاتح',
  },
  navigation: {
    productDetailsTitle: 'تفاصيل المنتج',
    backTitle: 'رجوع',
    backToCatalog: 'العودة للكتالوج',
    backToCatalogLabel: 'العودة إلى الكتالوج',
  },
  catalog: {
    allCategory: 'الكل',
    favoritesChip: 'المفضلة',
    searchPlaceholder: 'ابحث عن منتج',
    clearSearchLabel: 'مسح البحث',
    minPricePlaceholder: 'من',
    minPriceLabel: 'الحد الأدنى للسعر',
    maxPricePlaceholder: 'إلى',
    maxPriceLabel: 'الحد الأقصى للسعر',
    resetPriceButton: 'إعادة تعيين',
    resetPriceLabel: 'إعادة تعيين السعر',
    loadingMessage: 'جاري تحميل الكتالوج...',
    errorMessage: 'عذرًا، تعذر تحميل المنتجات حاليًا. يرجى المحاولة لاحقًا.',
    emptyMessage: 'لا توجد منتجات مطابقة للفلاتر الحالية.',
    clearFilters: 'مسح الفلاتر',
  },
  product: {
    currencySuffix: 'ج.م',
    piecesUnit: 'قطعة',
    outOfStock: 'غير متاح',
    loadingMessage: 'جاري تحميل تفاصيل المنتج...',
    notFoundMessage: 'عذرًا، لم يتم العثور على هذا المنتج.',
    errorMessage: 'عذرًا، تعذر تحميل تفاصيل المنتج. يرجى المحاولة لاحقًا.',
    orderWhatsApp: 'اطلب على واتساب',
    askAvailability: 'اسأل عن توفره',
    share: 'مشاركة',
    shareLabel: 'مشاركة المنتج',
    sharePricePrefix: 'السعر:',
    addFavoriteLabel: 'أضف إلى المفضلة',
    removeFavoriteLabel: 'إزالة من المفضلة',
    heartFilled: '♥',
    heartOutline: '♡',
    clearSymbol: '✕',
  },
  alerts: {
    whatsappErrorTitle: 'تعذر فتح واتساب',
    whatsappMissingMessage: 'يرجى التأكد من تثبيت تطبيق واتساب والمحاولة مرة أخرى.',
    whatsappOpenErrorMessage: 'حدث خطأ أثناء محاولة فتح تطبيق واتساب.',
    shareErrorTitle: 'تعذر المشاركة',
    shareErrorMessage: 'حدث خطأ أثناء محاولة مشاركة المنتج.',
  },
  whatsapp: {
    orderGreeting: 'مرحبًا، عايز أطلب:',
    availabilityGreeting: 'مرحبًا، عايز أسأل عن توفر:',
    priceLabel: 'السعر',
    codeLabel: 'الكود:',
  },
} as const;

export function formatPiecesBadge(pieces: number): string {
  return `${pieces} ${Strings.product.piecesUnit}`;
}
