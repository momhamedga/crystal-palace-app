import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { productRepository } from '@/lib/data';
import { __resetFavoritesStoreForTests } from '@/lib/hooks/useFavorites';

import HomeScreen from '../../app/index';

describe('HomeScreen', () => {
  beforeEach(async () => {
    __resetFavoritesStoreForTests();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders brand logo header, category chips, favorites chip, and all 10 products', async () => {
    await render(<HomeScreen />);

    expect(screen.getByLabelText('شعار كريستال بالاس')).toBeTruthy();
    expect(screen.getByText('ورشة زجاج وكريستال')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });

    expect(screen.getByRole('button', { name: 'الكل' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'المفضلة' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'أطقم شاي وقهوة' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'أطقم كاسات وأكواب' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'أطقم دورق أورورا' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'علب مناديل كريستال' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'أطقم خشاف وحلويات' })).toBeTruthy();

    expect(screen.getByText('طقم شاي وقهوة رويال حافة ذهبي')).toBeTruthy();
    expect(screen.getByText('طقم آيس كريم وجيلي دايموند 12 قطعة')).toBeTruthy();
  });

  it('filters products in memory without refetching from repository when switching categories', async () => {
    const getAllSpy = jest.spyOn(productRepository, 'getAll');
    const getByCategorySpy = jest.spyOn(productRepository, 'getByCategory');

    await render(<HomeScreen />);

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });
    expect(getAllSpy).toHaveBeenCalledTimes(1);

    const glassChip = screen.getByRole('button', { name: 'أطقم كاسات وأكواب' });
    await fireEvent.press(glassChip);

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(2);
    });

    expect(getByCategorySpy).not.toHaveBeenCalled();
    expect(getAllSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('طقم كاسات كريستال بالاس محفور 32 قطعة')).toBeTruthy();
    expect(screen.getByText('طقم أكواب وكاسات هيريتاج محفور 32 قطعة')).toBeTruthy();
    expect(screen.queryByText('طقم شاي وقهوة رويال حافة ذهبي')).toBeNull();

    const allChip = screen.getByRole('button', { name: 'الكل' });
    await fireEvent.press(allChip);

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });
    expect(getAllSpy).toHaveBeenCalledTimes(1);
  });

  it('debounces search input (300ms) and supports clearing search', async () => {
    await render(<HomeScreen />);

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });

    const savedTimers = {
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
      setInterval: globalThis.setInterval,
      clearInterval: globalThis.clearInterval,
    };
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick'] });
    try {
      const searchInput = screen.getByPlaceholderText('ابحث عن منتج');
      await fireEvent.changeText(searchInput, 'أورورا');

      // Before 300ms debounce expires, all 10 remain visible
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);

      // After 300ms debounce, only the 2 Aurora products match
      await act(async () => {
        jest.advanceTimersByTime(100);
      });
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(2);
      expect(screen.getByText('طقم دورق أورورا كريستال 7 قطع')).toBeTruthy();
      expect(screen.getByText('طقم دورق أورورا بإطار ذهبي 7 قطع')).toBeTruthy();

      await fireEvent.press(screen.getByRole('button', { name: 'مسح البحث' }));
      await act(async () => {
        jest.advanceTimersByTime(300);
      });
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    } finally {
      jest.useRealTimers();
      if (typeof globalThis.setTimeout === 'undefined') {
        globalThis.setTimeout = savedTimers.setTimeout;
      }
      if (typeof globalThis.clearTimeout === 'undefined') {
        globalThis.clearTimeout = savedTimers.clearTimeout;
      }
      if (typeof globalThis.setInterval === 'undefined') {
        globalThis.setInterval = savedTimers.setInterval;
      }
      if (typeof globalThis.clearInterval === 'undefined') {
        globalThis.clearInterval = savedTimers.clearInterval;
      }
    }
  });

  it('filters by price range with digits-only sanitization and resets bounds', async () => {
    await render(<HomeScreen />);

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });

    const minInput = screen.getByPlaceholderText('من');
    const maxInput = screen.getByPlaceholderText('إلى');

    await fireEvent.changeText(minInput, '800abc');
    await fireEvent.changeText(maxInput, '1000');

    expect(minInput.props.value).toBe('800');
    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(2);
    expect(screen.getByText('علبة مناديل كريستال رويال')).toBeTruthy();
    expect(screen.getByText('علبة مناديل كريستال بلمسة ذهبية')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'إعادة تعيين السعر' }));
    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
  });

  it('filters favorites via the المفضلة chip and clears all filters from empty state', async () => {
    await render(<HomeScreen />);

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });

    await fireEvent.press(screen.getByTestId('favorite-button-cp-tc-01'));
    await fireEvent.press(screen.getByRole('button', { name: 'المفضلة' }));

    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(1);
    expect(screen.getByText('طقم شاي وقهوة رويال حافة ذهبي')).toBeTruthy();

    // Combine with a category that has no favorited items to trigger empty state
    await fireEvent.press(screen.getByRole('button', { name: 'أطقم كاسات وأكواب' }));

    expect(screen.getByText('لا توجد منتجات مطابقة للفلاتر الحالية.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'مسح الفلاتر' }));

    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
  });

  it('shows a friendly Arabic loading message while catalog is loading', async () => {
    let resolveProducts!: (value: Awaited<ReturnType<typeof productRepository.getAll>>) => void;
    jest.spyOn(productRepository, 'getAll').mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveProducts = resolve;
        }),
    );

    await render(<HomeScreen />);

    expect(screen.getByText('جاري تحميل الكتالوج...')).toBeTruthy();

    resolveProducts([]);
    await waitFor(() => {
      expect(screen.getByText('لا توجد منتجات مطابقة للفلاتر الحالية.')).toBeTruthy();
    });
  });

  it('shows a friendly Arabic error message when repository rejects', async () => {
    jest.spyOn(productRepository, 'getAll').mockRejectedValueOnce(new Error('Load failure'));

    await render(<HomeScreen />);

    await waitFor(() => {
      expect(
        screen.getByText('عذرًا، تعذر تحميل المنتجات حاليًا. يرجى المحاولة لاحقًا.'),
      ).toBeTruthy();
    });
  });
});
