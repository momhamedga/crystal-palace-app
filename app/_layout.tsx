import '../global.css';

import {
  Cairo_400Regular,
  Cairo_600SemiBold,
  Cairo_700Bold,
  useFonts,
} from '@expo-google-fonts/cairo';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { I18nManager } from 'react-native';

import { FontFamilies } from '@/constants/fonts';
import { Strings } from '@/constants/strings';
import { ThemeProvider, useTheme } from '@/constants/theme';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);
SplashScreen.preventAutoHideAsync().catch(() => {});

const FONT_FALLBACK_TIMEOUT_MS = 3000;

function RootNavigator() {
  const { mode, colors } = useTheme();

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen
          name="product/[slug]"
          options={{
            headerShown: true,
            title: Strings.navigation.productDetailsTitle,
            headerBackTitle: Strings.navigation.backTitle,
            headerTitleAlign: 'center',
            headerStyle: {
              backgroundColor: colors.surface,
            },
            headerTintColor: colors.text,
            headerTitleStyle: {
              color: colors.text,
              fontFamily: FontFamilies.bold,
            },
            headerShadowVisible: false,
          }}
        />
      </Stack>
    </>
  );
}

/**
 * Root navigation layout for Crystal Palace with Cairo font loading, splash control, and ThemeProvider.
 */
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, FONT_FALLBACK_TIMEOUT_MS);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  const isReady = fontsLoaded || Boolean(fontError) || timedOut;

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}
