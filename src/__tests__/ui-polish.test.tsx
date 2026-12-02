import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Dimensions, Platform, StyleSheet, Text, View } from 'react-native';
import * as Reanimated from 'react-native-reanimated';

import { LogoHeader } from '@/components/LogoHeader';
import { AppText } from '@/components/ui/AppText';
import { GlassView } from '@/components/ui/GlassView';
import { PressableScale } from '@/components/ui/PressableScale';
import { FontFamilies } from '@/constants/fonts';
import { Strings } from '@/constants/strings';
import { THEME_STORAGE_KEY, ThemeColors, ThemeProvider, useTheme } from '@/constants/theme';
import { getGridColumns, getLogoHeight, getScaleFactor } from '@/lib/responsive';

import HomeScreen from '../../app/index';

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
});
