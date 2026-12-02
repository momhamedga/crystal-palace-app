import { render, screen } from '@testing-library/react-native';

import { BrandPlaceholder } from '@/components/BrandPlaceholder';
import { Strings } from '@/constants/strings';
import { BrandColors, ThemeColors } from '@/constants/theme';

describe('BrandPlaceholder', () => {
  it('renders the Arabic brand title and theme tokens', async () => {
    await render(<BrandPlaceholder />);

    expect(screen.getByText(Strings.brand.name)).toBeTruthy();
    expect(screen.getByText(Strings.brand.workshopSubtitle)).toBeTruthy();
    expect(BrandColors.creamWhite).toBe('#FFFBF2');
    expect(BrandColors.navy).toBe('#101935');
    expect(BrandColors.deepRoyalBlue).toBe('#0B1A4A');
    expect(BrandColors.royalBlue).toBe('#2451B3');
    expect(BrandColors.gold).toBe('#C9A227');
    expect(BrandColors.crimson).toBe('#C8102E');
    expect(ThemeColors.light.background).toBe('#FFFBF2');
    expect(ThemeColors.dark.background).toBe('#0B1A4A');
  });
});
