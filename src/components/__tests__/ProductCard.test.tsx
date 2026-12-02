import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { ProductCard } from '@/components/ProductCard';
import type { Product } from '@/lib/data';
import { __resetFavoritesStoreForTests } from '@/lib/hooks/useFavorites';

const inStockWithPieces: Product = {
  id: 'cp-gs-01',
  slug: 'crystal-palace-32pc-engraved-glass-set',
  nameAr: 'طقم كاسات كريستال بالاس محفور 32 قطعة',
  nameEn: 'Crystal Palace 32-Piece Engraved Glass Set',
  descriptionAr: 'طقم شربات ومياه وعصير كامل 32 قطعة.',
  categoryId: 'glass-sets',
  priceEgp: 1650,
  pieces: 32,
  images: ['assets/products/placeholder.png'],
  featured: true,
  inStock: true,
};

const outOfStockWithoutPieces: Product = {
  id: 'cp-tb-02',
  slug: 'gold-trim-mirror-crystal-tissue-box',
  nameAr: 'علبة مناديل كريستال بلمسة ذهبية',
  nameEn: 'Gold-Trim Mirror Crystal Tissue Box',
  descriptionAr: 'علبة مناديل كريستال بقاعدة مرايا وحواف ذهبية مصقولة.',
  categoryId: 'crystal-tissue-boxes',
  priceEgp: 950,
  images: ['assets/products/placeholder.png'],
  featured: false,
  inStock: false,
};

describe('ProductCard', () => {
  beforeEach(async () => {
    __resetFavoritesStoreForTests();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders product nameAr, formatted price, and pieces badge when in stock', async () => {
    await render(<ProductCard product={inStockWithPieces} />);

    expect(screen.getByText('طقم كاسات كريستال بالاس محفور 32 قطعة')).toBeTruthy();
    expect(screen.getByText('1,650 ج.م')).toBeTruthy();
    expect(screen.getByText('32 قطعة')).toBeTruthy();
    expect(screen.queryByText('غير متاح')).toBeNull();

    const card = screen.getByTestId('product-card-cp-gs-01');
    expect(card.props.accessibilityRole).toBe('button');
    expect(card.props.accessibilityLabel).toContain('1,650 ج.م');
    expect(card.props.accessibilityLabel).toContain('32 قطعة');
  });

  it('renders out-of-stock tag when inStock is false and omits pieces badge when absent', async () => {
    await render(<ProductCard product={outOfStockWithoutPieces} />);

    expect(screen.getByText('علبة مناديل كريستال بلمسة ذهبية')).toBeTruthy();
    expect(screen.getByText('950 ج.م')).toBeTruthy();
    expect(screen.getByText('غير متاح')).toBeTruthy();
    expect(screen.queryByText(/قطعة$/)).toBeNull();

    const card = screen.getByTestId('product-card-cp-tb-02');
    expect(card.props.accessibilityLabel).toContain('غير متاح');
  });

  it('navigates to /product/<slug> when pressed', async () => {
    const pushSpy = jest.spyOn(router, 'push').mockImplementation(() => {});

    await render(<ProductCard product={inStockWithPieces} />);
    await fireEvent.press(screen.getByTestId('product-card-cp-gs-01'));

    expect(pushSpy).toHaveBeenCalledTimes(1);
    expect(pushSpy).toHaveBeenCalledWith('/product/crystal-palace-32pc-engraved-glass-set');
  });

  it('toggles favorite heart button with accessible state without triggering navigation', async () => {
    const pushSpy = jest.spyOn(router, 'push').mockImplementation(() => {});

    await render(<ProductCard product={inStockWithPieces} />);

    const heartButton = screen.getByLabelText('أضف إلى المفضلة');
    expect(heartButton.props.accessibilityState).toEqual({ selected: false });
    expect(screen.getByText('♡')).toBeTruthy();

    await fireEvent.press(heartButton);

    const removeButton = screen.getByLabelText('إزالة من المفضلة');
    expect(removeButton.props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByText('♥')).toBeTruthy();
    expect(pushSpy).not.toHaveBeenCalled();
  });
});
