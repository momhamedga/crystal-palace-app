import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Linking, Share, StyleSheet } from 'react-native';

import { SHOP_NAME, WHATSAPP_NUMBER } from '@/constants/contact';
import { Strings } from '@/constants/strings';
import { THEME_STORAGE_KEY, ThemeColors, ThemeProvider } from '@/constants/theme';
import { productRepository } from '@/lib/data';
import { __resetFavoritesStoreForTests } from '@/lib/hooks/useFavorites';
import { buildWhatsAppOrderUrl } from '@/lib/utils';

import ProductDetailsScreen from '../../app/product/[slug]';

interface JsonNode {
  type?: string;
  props?: Record<string, unknown>;
  children?: unknown[];
}

function collectTextNodes(node: unknown, out: JsonNode[] = []): JsonNode[] {
  if (Array.isArray(node)) {
    for (const item of node) {
      collectTextNodes(item, out);
    }
    return out;
  }
  if (node && typeof node === 'object') {
    const record = node as JsonNode;
    if (record.type === 'Text') {
      out.push(record);
    }
    if (record.children) {
      collectTextNodes(record.children, out);
    }
  }
  return out;
}

jest.mock('expo-router', () => ({
  router: {
    back: jest.fn(),
    canGoBack: jest.fn(),
    replace: jest.fn(),
  },
  useLocalSearchParams: jest.fn(),
}));

const mockedUseLocalSearchParams = useLocalSearchParams as jest.MockedFunction<
  typeof useLocalSearchParams
>;

describe('ProductDetailsScreen', () => {
  beforeEach(async () => {
    __resetFavoritesStoreForTests();
    await AsyncStorage.clear();
    jest.clearAllMocks();
    (router.canGoBack as jest.Mock).mockReturnValue(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders Arabic title, price, pieces badge, and description without English title for a known slug', async () => {
    mockedUseLocalSearchParams.mockReturnValue({
      slug: 'crystal-palace-32pc-engraved-glass-set',
    });

    await render(<ProductDetailsScreen />);

    await waitFor(() => {
      expect(screen.getByText('طقم كاسات كريستال بالاس محفور 32 قطعة')).toBeTruthy();
    });

    expect(screen.queryByText('Crystal Palace 32-Piece Engraved Glass Set')).toBeNull();
    expect(screen.getByText('1,650 ج.م')).toBeTruthy();
    expect(screen.getByText('32 قطعة')).toBeTruthy();
    expect(
      screen.getByText(
        'طقم شربات ومياه وعصير كامل 32 قطعة من الكريستال المحفور بدقة، مثالي لجهاز العروسة والضيافة.',
      ),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'اطلب على واتساب' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'مشاركة المنتج' })).toBeTruthy();
  });

  it('shows notFound Arabic message and back button for an unknown slug', async () => {
    mockedUseLocalSearchParams.mockReturnValue({ slug: 'unknown-product-slug' });

    await render(<ProductDetailsScreen />);

    await waitFor(() => {
      expect(screen.getByText('عذرًا، لم يتم العثور على هذا المنتج.')).toBeTruthy();
    });

    const backButton = screen.getByRole('button', { name: 'العودة إلى الكتالوج' });
    await fireEvent.press(backButton);

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('opens WhatsApp URL with Linking.openURL when tapping the WhatsApp button', async () => {
    const slug = 'royal-gold-tea-coffee-set';
    mockedUseLocalSearchParams.mockReturnValue({ slug });

    const product = await productRepository.getBySlug(slug);
    expect(product).toBeDefined();
    const expectedUrl = buildWhatsAppOrderUrl(product!, WHATSAPP_NUMBER);

    const canOpenSpy = jest.spyOn(Linking, 'canOpenURL').mockResolvedValueOnce(true);
    const openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(undefined);

    await render(<ProductDetailsScreen />);

    const whatsAppButton = await screen.findByRole('button', { name: 'اطلب على واتساب' });
    await fireEvent.press(whatsAppButton);

    expect(canOpenSpy).toHaveBeenCalledWith(expectedUrl);
    expect(openUrlSpy).toHaveBeenCalledWith(expectedUrl);
  });

  it('shows Arabic Alert when Linking.canOpenURL returns false', async () => {
    mockedUseLocalSearchParams.mockReturnValue({ slug: 'royal-gold-tea-coffee-set' });

    jest.spyOn(Linking, 'canOpenURL').mockResolvedValueOnce(false);
    const openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(undefined);
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    await render(<ProductDetailsScreen />);

    const whatsAppButton = await screen.findByRole('button', { name: 'اطلب على واتساب' });
    await fireEvent.press(whatsAppButton);

    expect(openUrlSpy).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenCalledTimes(1);
  });

  it('uses out-of-stock button label and availability inquiry URL when inStock is false', async () => {
    const slug = 'gold-trim-mirror-crystal-tissue-box';
    mockedUseLocalSearchParams.mockReturnValue({ slug });

    const product = await productRepository.getBySlug(slug);
    expect(product).toBeDefined();
    const expectedUrl = buildWhatsAppOrderUrl(product!, WHATSAPP_NUMBER);

    jest.spyOn(Linking, 'canOpenURL').mockResolvedValueOnce(true);
    const openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValueOnce(undefined);

    await render(<ProductDetailsScreen />);

    const askButton = await screen.findByRole('button', { name: 'اسأل عن توفره' });
    expect(screen.getByText('غير متاح')).toBeTruthy();

    await fireEvent.press(askButton);

    expect(openUrlSpy).toHaveBeenCalledWith(expectedUrl);
  });

  it('calls Share.share with nameAr, price, and shop name without URL when tapping share', async () => {
    mockedUseLocalSearchParams.mockReturnValue({ slug: 'royal-gold-tea-coffee-set' });

    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValueOnce({ action: Share.sharedAction, activityType: undefined });

    await render(<ProductDetailsScreen />);

    const shareButton = await screen.findByRole('button', { name: 'مشاركة المنتج' });
    await fireEvent.press(shareButton);

    expect(shareSpy).toHaveBeenCalledTimes(1);
    const shareArg = shareSpy.mock.calls[0][0] as { message: string; url?: string };
    expect(shareArg.url).toBeUndefined();
    expect(shareArg.message).toContain('طقم شاي وقهوة رويال حافة ذهبي');
    expect(shareArg.message).toContain('1,450 ج.م');
    expect(shareArg.message).toContain(SHOP_NAME);
  });

  it('handles Share dismissal silently and shows Arabic Alert on Share error', async () => {
    mockedUseLocalSearchParams.mockReturnValue({ slug: 'royal-gold-tea-coffee-set' });

    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const shareSpy = jest
      .spyOn(Share, 'share')
      .mockResolvedValueOnce({ action: Share.dismissedAction, activityType: undefined })
      .mockRejectedValueOnce(new Error('Share failed'));

    await render(<ProductDetailsScreen />);

    const shareButton = await screen.findByRole('button', { name: 'مشاركة المنتج' });
    await fireEvent.press(shareButton);
    expect(alertSpy).not.toHaveBeenCalled();

    await fireEvent.press(shareButton);
    expect(shareSpy).toHaveBeenCalledTimes(2);
    expect(alertSpy).toHaveBeenCalledTimes(1);
  });

  it('toggles favorite state via the heart button on the details screen', async () => {
    mockedUseLocalSearchParams.mockReturnValue({ slug: 'royal-gold-tea-coffee-set' });

    await render(<ProductDetailsScreen />);

    const addFavButton = await screen.findByRole('button', { name: 'أضف إلى المفضلة' });
    expect(addFavButton.props.accessibilityState).toEqual({ selected: false });

    await fireEvent.press(addFavButton);

    const removeFavButton = screen.getByRole('button', { name: 'إزالة من المفضلة' });
    expect(removeFavButton.props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByText('♥')).toBeTruthy();
  });

  it.each(['light', 'dark'] as const)(
    'uses themed placeholder bg, onSurface share label, full-width pressables with hitSlop, and theme color tokens in %s theme',
    async (themeMode) => {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeMode));
      mockedUseLocalSearchParams.mockReturnValue({ slug: 'royal-gold-tea-coffee-set' });

      const view = await render(
        <ThemeProvider>
          <ProductDetailsScreen />
        </ThemeProvider>,
      );

      const whatsAppButton = await screen.findByRole('button', {
        name: Strings.product.orderWhatsApp,
      });
      const shareButton = screen.getByRole('button', { name: Strings.product.shareLabel });

      const imageCardStyle = StyleSheet.flatten(
        screen.getByTestId('details-image-card').props.style,
      );
      expect(imageCardStyle.backgroundColor).toBe(ThemeColors[themeMode].imagePlaceholderBg);

      const priceStyle = StyleSheet.flatten(screen.getByText('1,450 ج.م').props.style);
      expect(priceStyle.color).toBe(ThemeColors[themeMode].priceText);

      const pillStyle = StyleSheet.flatten(screen.getByTestId('details-pieces-pill').props.style);
      const pillTextStyle = StyleSheet.flatten(screen.getByText('12 قطعة').props.style);
      expect(pillStyle.backgroundColor).toBe(ThemeColors[themeMode].piecesPillBg);
      expect(pillTextStyle.color).toBe(ThemeColors[themeMode].piecesPillText);

      const shareLabelStyle = StyleSheet.flatten(
        screen.getByText(Strings.product.share).props.style,
      );
      expect(shareLabelStyle.color).toBe(ThemeColors[themeMode].onSurface);
      expect(shareLabelStyle.textAlign).toBe('center');

      for (const btn of [whatsAppButton, shareButton]) {
        const btnStyle = StyleSheet.flatten(btn.props.style);
        expect(btnStyle.width).toBe('100%');
        expect(btnStyle.minHeight).toBe(48);
        expect(btnStyle.alignItems).toBe('center');
        expect(btnStyle.justifyContent).toBe('center');
        expect(btn.props.hitSlop).toEqual({ top: 8, bottom: 8, left: 8, right: 8 });
      }

      const shareBtnStyle = StyleSheet.flatten(shareButton.props.style);
      expect(shareBtnStyle.backgroundColor).toBe(ThemeColors[themeMode].surface);

      const allowedTokenColors = new Set(
        Object.values(ThemeColors[themeMode] as Record<string, unknown>).filter(
          (v): v is string => typeof v === 'string',
        ),
      );
      const textNodes = collectTextNodes(view.toJSON());
      expect(textNodes.length).toBeGreaterThan(0);
      for (const node of textNodes) {
        const flat = StyleSheet.flatten(node.props?.style as never);
        expect(flat?.color).toBeDefined();
        expect(allowedTokenColors.has(String(flat.color))).toBe(true);
      }
    },
  );
});
