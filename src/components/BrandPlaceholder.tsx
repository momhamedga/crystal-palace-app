import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Strings } from '@/constants/strings';

/**
 * Initial brand placeholder screen for Crystal Palace.
 */
export function BrandPlaceholder() {
  return (
    <View
      testID="brand-placeholder-screen"
      className="flex-1 items-center justify-center bg-surface-light px-6 dark:bg-surface-dark"
    >
      <View className="w-full max-w-sm items-center rounded-2xl border-2 border-accent-light bg-surface-cardLight px-8 py-10 dark:border-accent-dark dark:bg-surface-cardDark">
        <View className="mb-4 h-1 w-16 rounded-full bg-accent-light dark:bg-accent-dark" />
        <AppText className="text-center text-3xl font-bold text-ink-light dark:text-ink-dark">
          {Strings.brand.name}
        </AppText>
        <AppText className="mt-3 text-center text-sm font-medium text-secondary-light dark:text-secondary-dark">
          {Strings.brand.workshopSubtitle}
        </AppText>
        <View className="mt-6 h-0.5 w-10 rounded-full bg-secondary-light dark:bg-secondary-dark" />
      </View>
    </View>
  );
}
