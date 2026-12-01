import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { productRepository } from '@/lib/data';

import HomeScreen from '../../app/index';

describe('HomeScreen', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders brand header, category chips, and all 10 products', async () => {
    await render(<HomeScreen />);

    expect(screen.getByText('CRYSTAL PALACE')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });

    expect(screen.getByRole('button', { name: 'الكل' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'أطقم شاي وقهوة' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'أطقم كاسات وأكواب' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'أطقم دورق أورورا' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'علب مناديل كريستال' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'أطقم خشاف وحلويات' })).toBeTruthy();

    expect(screen.getByText('طقم شاي وقهوة رويال حافة ذهبي')).toBeTruthy();
    expect(screen.getByText('طقم آيس كريم وجيلي دايموند 12 قطعة')).toBeTruthy();
  });

  it('filters products using productRepository when switching categories and resets on الكل', async () => {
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

    expect(getByCategorySpy).toHaveBeenCalledWith('glass-sets');
    expect(screen.getByText('طقم كاسات كريستال بالاس محفور 32 قطعة')).toBeTruthy();
    expect(screen.getByText('طقم أكواب وكاسات هيريتاج محفور 32 قطعة')).toBeTruthy();
    expect(screen.queryByText('طقم شاي وقهوة رويال حافة ذهبي')).toBeNull();

    const allChip = screen.getByRole('button', { name: 'الكل' });
    await fireEvent.press(allChip);

    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });
    expect(getAllSpy).toHaveBeenCalledTimes(2);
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
      expect(screen.getByText('لا توجد منتجات في هذه الفئة حاليًا.')).toBeTruthy();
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
