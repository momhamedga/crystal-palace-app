import { render, screen } from '@testing-library/react-native';

import { BrandPlaceholder } from '@/components/BrandPlaceholder';
import { BrandColors, ThemeColors } from '@/constants/theme';

describe('BrandPlaceholder', () => {
  it('renders the CRYSTAL PALACE brand title and theme tokens', async () => {
    await render(<BrandPlaceholder />);

    expect(screen.getByText('CRYSTAL PALACE')).toBeTruthy();
    expect(BrandColors.cream).toBe('#F7F1E3');
    expect(BrandColors.navy).toBe('#101935');
    expect(BrandColors.royalBlue).toBe('#2451B3');
    expect(BrandColors.gold).toBe('#C9A227');
    expect(ThemeColors.light.background).toBe('#F7F1E3');
    expect(ThemeColors.dark.background).toBe('#101935');
  });
});
