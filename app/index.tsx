import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandPlaceholder } from '@/components/BrandPlaceholder';

/**
 * Placeholder home route for Crystal Palace.
 */
export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-surface-light dark:bg-surface-dark">
      <BrandPlaceholder />
    </SafeAreaView>
  );
}
