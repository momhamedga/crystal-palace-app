import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Strings } from '@/constants/strings';
import { useTheme } from '@/constants/theme';
import { Spacing } from '@/lib/responsive';

/**
 * Initial brand placeholder screen for Crystal Palace.
 */
export function BrandPlaceholder() {
  const { colors } = useTheme();

  return (
    <View
      testID="brand-placeholder-screen"
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
        paddingHorizontal: Spacing.xl,
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 360,
          alignItems: 'center',
          borderRadius: 16,
          borderWidth: 2,
          borderColor: colors.accent,
          backgroundColor: colors.surface,
          paddingHorizontal: Spacing.xl,
          paddingVertical: Spacing.xl + Spacing.md,
        }}
      >
        <View
          style={{
            marginBottom: Spacing.lg,
            height: 4,
            width: 64,
            borderRadius: 999,
            backgroundColor: colors.accent,
          }}
        />
        <AppText weight="bold" style={{ fontSize: 28, textAlign: 'center', color: colors.text }}>
          {Strings.brand.name}
        </AppText>
        <AppText
          weight="semibold"
          style={{
            marginTop: Spacing.md,
            fontSize: 14,
            textAlign: 'center',
            color: colors.secondary,
          }}
        >
          {Strings.brand.workshopSubtitle}
        </AppText>
        <View
          style={{
            marginTop: Spacing.xl,
            height: 2,
            width: 40,
            borderRadius: 999,
            backgroundColor: colors.secondary,
          }}
        />
      </View>
    </View>
  );
}
