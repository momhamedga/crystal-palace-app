import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams } from 'expo-router';
import { Alert, Linking, Share } from 'react-native';

import { BrandPlaceholder } from '@/components/BrandPlaceholder';
import { SHOP_NAME } from '@/constants/contact';
import { Strings } from '@/constants/strings';
import { THEME_STORAGE_KEY, ThemeProvider } from '@/constants/theme';
import { __resetFavoritesStoreForTests } from '@/lib/hooks/useFavorites';

import HomeScreen from '../../app/index';
import ProductDetailsScreen from '../../app/product/[slug]';

jest.mock('expo-router', () => ({
  router: {
    back: jest.fn(),
    canGoBack: jest.fn(() => true),
    push: jest.fn(),
    replace: jest.fn(),
  },
  useLocalSearchParams: jest.fn(),
}));

const mockedUseLocalSearchParams = useLocalSearchParams as jest.MockedFunction<
  typeof useLocalSearchParams
>;

export const ALLOWED_LATIN: readonly string[] = [];

const LATIN_CHAR_REGEX = /[A-Za-z]/;

function collectStringsFromTree(node: unknown, output: string[]): void {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return;
  }
  if (typeof node === 'string') {
    output.push(node);
    return;
  }
  if (typeof node === 'number') {
    output.push(String(node));
    return;
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      collectStringsFromTree(item, output);
    }
    return;
  }
  if (typeof node === 'object') {
    const record = node as { props?: Record<string, unknown>; children?: unknown[] };
    const props = record.props;
    if (props) {
      for (const key of ['accessibilityLabel', 'accessibilityHint', 'placeholder', 'title']) {
        const value = props[key];
        if (typeof value === 'string') {
          output.push(value);
        }
      }
    }
    if (record.children) {
      collectStringsFromTree(record.children, output);
    }
  }
}

function collectObjectStrings(value: unknown, output: string[]): void {
  if (typeof value === 'string') {
    output.push(value);
    return;
  }
  if (value && typeof value === 'object') {
    for (const entry of Object.values(value as Record<string, unknown>)) {
      collectObjectStrings(entry, output);
    }
  }
}

function assertArabicOnly(strings: readonly string[]): void {
  const offending = strings.filter((raw) => {
    let stripped = raw;
    for (const allowed of ALLOWED_LATIN) {
      stripped = stripped.split(allowed).join('');
    }
    return LATIN_CHAR_REGEX.test(stripped);
  });

  expect(offending).toEqual([]);
}

describe('Arabic-only UI guard', () => {
  beforeEach(async () => {
    __resetFavoritesStoreForTests();
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('keeps ALLOWED_LATIN empty and contains no Latin letters in Strings or SHOP_NAME', () => {
    expect(ALLOWED_LATIN).toEqual([]);

    const constantStrings: string[] = [SHOP_NAME];
    collectObjectStrings(Strings, constantStrings);
    assertArabicOnly(constantStrings);
  });

  it.each(['light', 'dark'] as const)(
    'renders zero Latin characters across HomeScreen in %s theme',
    async (themeMode) => {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeMode));
      const collected: string[] = [];

      const view = await render(
        <ThemeProvider>
          <HomeScreen />
        </ThemeProvider>,
      );
      collectStringsFromTree(view.toJSON(), collected);

      await waitFor(() => {
        expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
      });
      collectStringsFromTree(view.toJSON(), collected);

      await fireEvent.press(screen.getByRole('button', { name: Strings.catalog.favoritesChip }));
      await waitFor(() => {
        expect(screen.getByText(Strings.catalog.emptyMessage)).toBeTruthy();
      });
      collectStringsFromTree(view.toJSON(), collected);

      assertArabicOnly(collected);
    },
  );

  it.each(['light', 'dark'] as const)(
    'renders zero Latin characters on ProductDetailsScreen (known slug) and Alerts in %s theme',
    async (themeMode) => {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeMode));
      const collected: string[] = [];
      const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((title, message) => {
        if (typeof title === 'string') {
          collected.push(title);
        }
        if (typeof message === 'string') {
          collected.push(message);
        }
      });

      jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(false);
      jest.spyOn(Share, 'share').mockRejectedValue(new Error('Share error'));

      mockedUseLocalSearchParams.mockReturnValue({ slug: 'royal-gold-tea-coffee-set' });
      const view = await render(
        <ThemeProvider>
          <ProductDetailsScreen />
        </ThemeProvider>,
      );
      await waitFor(() => {
        expect(screen.getByText('طقم شاي وقهوة رويال حافة ذهبي')).toBeTruthy();
      });
      collectStringsFromTree(view.toJSON(), collected);

      await fireEvent.press(screen.getByRole('button', { name: Strings.product.orderWhatsApp }));
      await fireEvent.press(screen.getByRole('button', { name: Strings.product.shareLabel }));
      expect(alertSpy).toHaveBeenCalledTimes(2);

      assertArabicOnly(collected);
    },
  );

  it('renders zero Latin characters on ProductDetailsScreen (out-of-stock, notFound) and BrandPlaceholder', async () => {
    const collected: string[] = [];

    mockedUseLocalSearchParams.mockReturnValue({ slug: 'gold-trim-mirror-crystal-tissue-box' });
    const outOfStockView = await render(
      <ThemeProvider>
        <ProductDetailsScreen />
      </ThemeProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText('علبة مناديل كريستال بلمسة ذهبية')).toBeTruthy();
    });
    collectStringsFromTree(outOfStockView.toJSON(), collected);

    mockedUseLocalSearchParams.mockReturnValue({ slug: 'missing-slug' });
    const notFoundView = await render(
      <ThemeProvider>
        <ProductDetailsScreen />
      </ThemeProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText(Strings.product.notFoundMessage)).toBeTruthy();
    });
    collectStringsFromTree(notFoundView.toJSON(), collected);

    const placeholderView = await render(
      <ThemeProvider>
        <BrandPlaceholder />
      </ThemeProvider>,
    );
    collectStringsFromTree(placeholderView.toJSON(), collected);

    assertArabicOnly(collected);
  });
});
