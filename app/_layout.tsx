import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { I18nManager, useColorScheme } from 'react-native';

import { Strings } from '@/constants/strings';
import { ThemeColors } from '@/constants/theme';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

/**
 * Root navigation layout for Crystal Palace.
 */
export default function RootLayout() {
  const colorScheme = useColorScheme();
  const mode = colorScheme === 'dark' ? 'dark' : 'light';

  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: ThemeColors[mode].background },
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
              backgroundColor: ThemeColors[mode].surface,
            },
            headerTintColor: ThemeColors[mode].text,
            headerTitleStyle: {
              color: ThemeColors[mode].text,
              fontWeight: '700',
            },
            headerShadowVisible: false,
          }}
        />
      </Stack>
    </>
  );
}
