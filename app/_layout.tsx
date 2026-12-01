import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { ThemeColors } from '@/constants/theme';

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
            title: 'تفاصيل المنتج',
            headerBackTitle: 'رجوع',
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
