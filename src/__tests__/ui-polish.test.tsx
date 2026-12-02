import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Dimensions, Platform, StyleSheet, Text, View } from 'react-native';
import * as Reanimated from 'react-native-reanimated';

import { FavoriteHeartButton } from '@/components/FavoriteHeartButton';
import { LogoHeader } from '@/components/LogoHeader';
import { ProductCard } from '@/components/ProductCard';
import { AppText } from '@/components/ui/AppText';
import { GlassView } from '@/components/ui/GlassView';
import { PressableScale } from '@/components/ui/PressableScale';
import { FontFamilies } from '@/constants/fonts';
import { Strings } from '@/constants/strings';
import { THEME_STORAGE_KEY, ThemeColors, ThemeProvider, useTheme } from '@/constants/theme';
import { productRepository } from '@/lib/data';
import { getGridColumns, getLogoHeight, getScaleFactor, Spacing } from '@/lib/responsive';

import HomeScreen from '../../app/index';

interface JsonNode {
  type?: string;
  props?: Record<string, unknown>;
  children?: unknown[];
}

function collectNodesByType(node: unknown, targetType: string, out: JsonNode[] = []): JsonNode[] {
  if (Array.isArray(node)) {
    for (const item of node) {
      collectNodesByType(item, targetType, out);
    }
    return out;
  }
  if (node && typeof node === 'object') {
    const record = node as JsonNode;
    if (record.type === targetType) {
      out.push(record);
    }
    if (record.children) {
      collectNodesByType(record.children, targetType, out);
    }
  }
  return out;
}

function ThemeHarness() {
  const { mode, colors, isLoaded, toggleTheme } = useTheme();
  return (
    <View>
      <Text testID="theme-loaded">{isLoaded ? 'yes' : 'no'}</Text>
      <Text testID="theme-mode">{mode}</Text>
      <Text testID="theme-bg">{colors.background}</Text>
      <PressableScale testID="harness-toggle" onPress={toggleTheme}>
        <AppText>تبديل</AppText>
      </PressableScale>
    </View>
  );
}

describe('UI polish primitives, theme persistence, Cairo font, and responsiveness', () => {
  const originalPlatformOs = Platform.OS;

  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
    (Platform as { OS: string }).OS = 'ios';
    (Reanimated.useReducedMotion as jest.Mock).mockReturnValue(false);
  });

  afterEach(async () => {
    (Platform as { OS: string }).OS = originalPlatformOs;
    await act(async () => {
      Dimensions.set({ window: { width: 750, height: 1334, scale: 2, fontScale: 1 } });
    });
    jest.restoreAllMocks();
  });

  it('GlassView renders BlurView on iOS and gradient fallback on Android', async () => {
    (Platform as { OS: string }).OS = 'ios';
    await render(
      <GlassView>
        <AppText>محتوى زجاجي</AppText>
      </GlassView>,
    );
    expect(screen.getByText('محتوى زجاجي')).toBeTruthy();
    expect(screen.getByTestId('glass-blur-view')).toBeTruthy();
    expect(screen.queryByTestId('glass-fallback-view')).toBeNull();

    (Platform as { OS: string }).OS = 'android';
    await render(
      <GlassView>
        <AppText>محتوى أندرويد</AppText>
      </GlassView>,
    );
    expect(screen.getByText('محتوى أندرويد')).toBeTruthy();
    expect(screen.getByTestId('glass-fallback-view')).toBeTruthy();
  });

  it('PressableScale fires onPress and honors reduced motion without calling withSpring', async () => {
    const onPress = jest.fn();
    const withSpringSpy = jest.spyOn(Reanimated, 'withSpring');

    await render(
      <PressableScale testID="pressable-normal" onPress={onPress}>
        <AppText>اضغط هنا</AppText>
      </PressableScale>,
    );

    await fireEvent(screen.getByTestId('pressable-normal'), 'pressIn');
    await fireEvent.press(screen.getByTestId('pressable-normal'));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(withSpringSpy).toHaveBeenCalled();

    withSpringSpy.mockClear();
    (Reanimated.useReducedMotion as jest.Mock).mockReturnValue(true);

    await render(
      <PressableScale testID="pressable-reduced" onPress={onPress}>
        <AppText>تقليل الحركة</AppText>
      </PressableScale>,
    );

    await fireEvent(screen.getByTestId('pressable-reduced'), 'pressIn');
    await fireEvent.press(screen.getByTestId('pressable-reduced'));
    expect(onPress).toHaveBeenCalledTimes(2);
    expect(withSpringSpy).not.toHaveBeenCalled();
  });

  it('ThemeProvider toggles tokens, persists to cp:theme:v1, restores on load, and falls back on corrupt storage', async () => {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify('dark'));

    await render(
      <ThemeProvider>
        <ThemeHarness />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('theme-loaded').props.children).toBe('yes');
    });
    expect(screen.getByTestId('theme-mode').props.children).toBe('dark');
    expect(screen.getByTestId('theme-bg').props.children).toBe(ThemeColors.dark.background);

    await fireEvent.press(screen.getByTestId('harness-toggle'));

    expect(screen.getByTestId('theme-mode').props.children).toBe('light');
    expect(screen.getByTestId('theme-bg').props.children).toBe(ThemeColors.light.background);
    await waitFor(async () => {
      const persisted = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      expect(JSON.parse(persisted ?? '""')).toBe('light');
    });

    await AsyncStorage.setItem(THEME_STORAGE_KEY, '{corrupt-theme');
    await render(
      <ThemeProvider>
        <ThemeHarness />
      </ThemeProvider>,
    );
    await waitFor(() => {
      expect(screen.getByTestId('theme-loaded').props.children).toBe('yes');
    });
    expect(screen.getByTestId('theme-mode').props.children).toBe('light');
  });

  it('AppText applies Cairo font family per weight and caps maxFontSizeMultiplier at 1.3', async () => {
    await render(
      <>
        <AppText testID="cairo-regular">نص عادي</AppText>
        <AppText testID="cairo-semibold" weight="semibold">
          نص متوسط
        </AppText>
        <AppText testID="cairo-bold" weight="bold">
          نص عريض
        </AppText>
      </>,
    );

    const regularStyle = StyleSheet.flatten(screen.getByTestId('cairo-regular').props.style);
    const semiboldStyle = StyleSheet.flatten(screen.getByTestId('cairo-semibold').props.style);
    const boldStyle = StyleSheet.flatten(screen.getByTestId('cairo-bold').props.style);

    expect(regularStyle.fontFamily).toBe(FontFamilies.regular);
    expect(semiboldStyle.fontFamily).toBe(FontFamilies.semibold);
    expect(boldStyle.fontFamily).toBe(FontFamilies.bold);
    expect(regularStyle.writingDirection).toBe('rtl');
    expect(screen.getByTestId('cairo-regular').props.maxFontSizeMultiplier).toBe(1.3);
  });

  it('LogoHeader renders logo with Arabic accessibilityLabel and no Latin text', async () => {
    await render(
      <ThemeProvider>
        <LogoHeader />
      </ThemeProvider>,
    );

    const logo = screen.getByLabelText(Strings.brand.logoAlt);
    expect(logo).toBeTruthy();
    expect(screen.getByText(Strings.brand.tagline)).toBeTruthy();
    expect(screen.queryByText(/[A-Za-z]/)).toBeNull();
  });

  it('adapts grid columns, scale, logo height, and HomeScreen layout at 360dp and 768dp widths', async () => {
    expect(getGridColumns(360)).toBe(2);
    expect(getGridColumns(768)).toBe(3);
    expect(getGridColumns(900)).toBe(4);
    expect(getLogoHeight(360)).toBe(140);
    expect(getLogoHeight(768)).toBe(169);
    expect(getScaleFactor(360)).toBeCloseTo(360 / 390, 2);

    await act(async () => {
      Dimensions.set({ window: { width: 360, height: 640, scale: 2, fontScale: 1 } });
    });
    await render(
      <ThemeProvider>
        <HomeScreen />
      </ThemeProvider>,
    );
    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });
    expect(screen.getByTestId('brand-logo-image').props.style.height).toBe(140);

    await act(async () => {
      Dimensions.set({ window: { width: 768, height: 1024, scale: 2, fontScale: 1 } });
    });
    await waitFor(() => {
      expect(screen.getByTestId('brand-logo-image').props.style.height).toBe(169);
    });
    expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
  });

  it('centers FavoriteHeartButton glyph and reset price button label in both themes', async () => {
    for (const themeMode of ['light', 'dark'] as const) {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeMode));
      await render(
        <ThemeProvider>
          <FavoriteHeartButton productId="cp-tc-01" />
        </ThemeProvider>,
      );

      await waitFor(() => {
        expect(screen.getByTestId('favorite-button-cp-tc-01')).toBeTruthy();
      });

      const heartPressable = screen.getByTestId('favorite-button-cp-tc-01');
      const heartStyle = StyleSheet.flatten(heartPressable.props.style);
      expect(heartStyle.width).toBe(44);
      expect(heartStyle.height).toBe(44);
      expect(heartStyle.alignItems).toBe('center');
      expect(heartStyle.justifyContent).toBe('center');

      const glyphStyle = StyleSheet.flatten(
        screen.getByText(Strings.product.heartOutline).props.style,
      );
      expect(glyphStyle.textAlign).toBe('center');
      expect(glyphStyle.includeFontPadding).toBe(false);
    }

    await render(
      <ThemeProvider>
        <HomeScreen />
      </ThemeProvider>,
    );
    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });

    const resetButton = screen.getByRole('button', { name: Strings.catalog.resetPriceLabel });
    const resetStyle = StyleSheet.flatten(resetButton.props.style);
    expect(resetStyle.alignItems).toBe('center');
    expect(resetStyle.justifyContent).toBe('center');

    const resetLabelStyle = StyleSheet.flatten(
      screen.getByText(Strings.catalog.resetPriceButton).props.style,
    );
    expect(resetLabelStyle.textAlign).toBe('center');
    expect(resetLabelStyle.includeFontPadding).toBe(false);
  });

  it('adds end padding and keeps horizontal scroll indicator visible on category chips', async () => {
    await render(
      <ThemeProvider>
        <HomeScreen />
      </ThemeProvider>,
    );
    await waitFor(() => {
      expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
    });

    const chipScroll = screen.getByTestId('category-chips-scroll');
    expect(chipScroll.props.showsHorizontalScrollIndicator).toBe(true);
    const contentStyle = StyleSheet.flatten(chipScroll.props.contentContainerStyle);
    expect(contentStyle.paddingStart).toBe(Spacing.lg);
    expect(contentStyle.paddingEnd).toBeGreaterThanOrEqual(Spacing.xl);
  });

  it.each(['light', 'dark'] as const)(
    'applies priceColor and imagePlaceholderBg tokens across cards and showcase in %s theme',
    async (themeMode) => {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeMode));
      const [firstProduct] = await productRepository.getAll();

      const view = await render(
        <ThemeProvider>
          <LogoHeader />
          <ProductCard product={firstProduct} />
        </ThemeProvider>,
      );

      await waitFor(() => {
        expect(screen.getByTestId(`product-image-box-${firstProduct.id}`)).toBeTruthy();
      });

      const priceStyle = StyleSheet.flatten(screen.getByText('1,450 ج.م').props.style);
      expect(priceStyle.color).toBe(ThemeColors[themeMode].priceText);

      const imageBoxStyle = StyleSheet.flatten(
        screen.getByTestId(`product-image-box-${firstProduct.id}`).props.style,
      );
      expect(imageBoxStyle.backgroundColor).toBe(ThemeColors[themeMode].imagePlaceholderBg);

      const showcaseImgs = collectNodesByType(view.toJSON(), 'Image').filter((img) => {
        const s = StyleSheet.flatten(img.props?.style as never);
        return s?.backgroundColor !== undefined;
      });
      expect(showcaseImgs.length).toBeGreaterThan(0);
      for (const img of showcaseImgs) {
        const s = StyleSheet.flatten(img.props?.style as never);
        expect(s.backgroundColor).toBe(ThemeColors[themeMode].imagePlaceholderBg);
      }

      // Pieces pill foreground and background tokens
      const pillStyle = StyleSheet.flatten(
        screen.getByTestId(`product-pieces-pill-${firstProduct.id}`).props.style,
      );
      const pillTextStyle = StyleSheet.flatten(screen.getByText('12 قطعة').props.style);
      expect(pillStyle.backgroundColor).toBe(ThemeColors[themeMode].piecesPillBg);
      expect(pillTextStyle.color).toBe(ThemeColors[themeMode].piecesPillText);
    },
  );

  it.each(['light', 'dark'] as const)(
    'applies themed hover overlay and border to ProductCard and showcase thumbnails in %s theme',
    async (themeMode) => {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeMode));
      const [firstProduct] = await productRepository.getAll();

      await render(
        <ThemeProvider>
          <LogoHeader />
          <ProductCard product={firstProduct} />
        </ThemeProvider>,
      );

      await waitFor(() => {
        expect(screen.getByTestId(`product-card-${firstProduct.id}`)).toBeTruthy();
      });

      // Initially no hover overlay
      expect(screen.queryByTestId('glass-hover-overlay')).toBeNull();

      // Hovering ProductCard activates themed hover overlay (gold on light, crimson on dark)
      const card = screen.getByTestId(`product-card-${firstProduct.id}`);
      await fireEvent(card, 'hoverIn');
      const cardHoverOverlay = screen.getByTestId('glass-hover-overlay');
      expect(StyleSheet.flatten(cardHoverOverlay.props.style).backgroundColor).toBe(
        ThemeColors[themeMode].hoverOverlay,
      );
      await fireEvent(card, 'hoverOut');
      expect(screen.queryByTestId('glass-hover-overlay')).toBeNull();

      // Hovering ShowcaseThumbnail also activates themed hover overlay
      const showcaseThumb = screen.getByTestId('showcase-item-cp-tc-01');
      await fireEvent(showcaseThumb, 'hoverIn');
      const thumbHoverOverlay = screen.getByTestId('glass-hover-overlay');
      expect(StyleSheet.flatten(thumbHoverOverlay.props.style).backgroundColor).toBe(
        ThemeColors[themeMode].hoverOverlay,
      );
      await fireEvent(showcaseThumb, 'hoverOut');
      expect(screen.queryByTestId('glass-hover-overlay')).toBeNull();
    },
  );

  it.each(['light', 'dark'] as const)(
    'resolves every rendered text node on HomeScreen to a theme token in %s theme',
    async (themeMode) => {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeMode));
      const view = await render(
        <ThemeProvider>
          <HomeScreen />
        </ThemeProvider>,
      );
      await waitFor(() => {
        expect(screen.getAllByTestId(/^product-card-/)).toHaveLength(10);
      });

      const allowedTokenColors = new Set(
        Object.values(ThemeColors[themeMode] as Record<string, unknown>).filter(
          (v): v is string => typeof v === 'string',
        ),
      );

      const textNodes = collectNodesByType(view.toJSON(), 'Text');
      expect(textNodes.length).toBeGreaterThan(0);
      for (const node of textNodes) {
        const flat = StyleSheet.flatten(node.props?.style as never);
        expect(flat?.color).toBeDefined();
        expect(allowedTokenColors.has(String(flat.color))).toBe(true);
      }
    },
  );
});
