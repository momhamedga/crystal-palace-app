import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  createElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

export const THEME_STORAGE_KEY = 'cp:theme:v1';

/**
 * Crystal Palace brand design tokens with WCAG AA verified light and dark palettes.
 */
export const BrandColors = {
  cream: '#F7F1E3',
  creamWhite: '#FFFBF2',
  navy: '#101935',
  deepRoyalBlue: '#0B1A4A',
  deepNavyBottom: '#060F2E',
  surfaceBlue: '#12276B',
  royalBlue: '#2451B3',
  gold: '#C9A227',
  highlightGold: '#DFBC48',
  crimson: '#C8102E',
  crimsonLight: '#E0364F',
} as const;

export const ThemeColors = {
  light: {
    background: '#FFFBF2',
    backgroundGradient: ['#FFFBF2', '#FBF2DC'] as readonly [string, string],
    surface: '#FFFFFF',
    onSurface: '#101935',
    imagePlaceholderBg: '#FBF6EA',
    glassFill: 'rgba(255, 255, 255, 0.72)',
    glassHighlight: 'rgba(255, 255, 255, 0.78)',
    glassBorderGradient: ['rgba(201, 162, 39, 0.45)', 'rgba(255, 255, 255, 0.65)'] as readonly [
      string,
      string,
    ],
    text: '#101935',
    textMuted: '#4A5578',
    secondary: '#2451B3',
    secondaryBorder: 'rgba(36, 81, 179, 0.45)',
    accent: '#C9A227',
    // Darkened from #A8841A (3.51:1) to #856812 for >= 5.1:1 WCAG AA contrast on #FFFBF2 and #FFFFFF
    accentText: '#856812',
    primaryActionBg: '#C9A227',
    primaryActionText: '#101935',
    primaryIconActive: '#856812',
    priceText: '#856812',
    badgeBg: 'rgba(16, 25, 53, 0.90)',
    badgeText: '#FFFBF2',
    secondaryPillBg: 'rgba(36, 81, 179, 0.10)',
    piecesPillBg: '#C9A227',
    piecesPillText: '#101935',
    border: 'rgba(201, 162, 39, 0.28)',
    borderStrong: 'rgba(201, 162, 39, 0.78)',
    hoverBorderGradient: ['rgba(201, 162, 39, 0.78)', '#C9A227'] as readonly [string, string],
    hoverOverlay: 'rgba(201, 162, 39, 0.12)',
    ripple: 'rgba(201, 162, 39, 0.24)',
    flashColor: 'rgba(255, 255, 255, 0.45)',
    orbPrimary: 'rgba(201, 162, 39, 0.12)',
    orbSecondary: 'rgba(36, 81, 179, 0.08)',
    shimmerGradient: [
      'transparent',
      'rgba(255, 251, 242, 0.36)',
      'rgba(223, 188, 72, 0.25)',
      'transparent',
    ] as readonly [string, string, string, string],
    shadowColor: '#101935',
  },
  dark: {
    background: '#0B1A4A',
    backgroundGradient: ['#0B1A4A', '#060F2E'] as readonly [string, string],
    surface: '#12276B',
    onSurface: '#F7F1E3',
    imagePlaceholderBg: '#0F235E',
    glassFill: 'rgba(18, 39, 107, 0.62)',
    glassHighlight: 'rgba(255, 255, 255, 0.18)',
    glassBorderGradient: ['rgba(223, 188, 72, 0.45)', 'rgba(255, 255, 255, 0.20)'] as readonly [
      string,
      string,
    ],
    text: '#F7F1E3',
    textMuted: '#B8C4E6',
    // Lightened from #4D7CE0 (3.45:1) to #7AA2F7 for 5.46:1 WCAG AA contrast on #12276B
    secondary: '#7AA2F7',
    secondaryBorder: 'rgba(122, 162, 247, 0.55)',
    accent: '#DFBC48',
    accentText: '#DFBC48',
    primaryActionBg: '#C8102E',
    primaryActionText: '#FFFFFF',
    // Adjusted from #E0364F (3.15:1) to #F47185 for 4.94:1 WCAG AA contrast on #12276B
    primaryIconActive: '#F47185',
    priceText: '#DFBC48',
    badgeBg: 'rgba(247, 241, 227, 0.92)',
    badgeText: '#0B1A4A',
    secondaryPillBg: 'rgba(122, 162, 247, 0.16)',
    piecesPillBg: 'rgba(122, 162, 247, 0.16)',
    // #8AB0FA gives 5.23:1 on pill surface and 5.12:1 over dark crimson hover overlay
    piecesPillText: '#8AB0FA',
    border: 'rgba(223, 188, 72, 0.30)',
    borderStrong: 'rgba(200, 16, 46, 0.78)',
    hoverBorderGradient: ['rgba(200, 16, 46, 0.78)', '#C8102E'] as readonly [string, string],
    hoverOverlay: 'rgba(200, 16, 46, 0.12)',
    ripple: 'rgba(200, 16, 46, 0.24)',
    flashColor: 'rgba(255, 255, 255, 0.30)',
    orbPrimary: 'rgba(200, 16, 46, 0.14)',
    orbSecondary: 'rgba(223, 188, 72, 0.10)',
    shimmerGradient: [
      'transparent',
      'rgba(255, 251, 242, 0.36)',
      'rgba(223, 188, 72, 0.25)',
      'transparent',
    ] as readonly [string, string, string, string],
    shadowColor: '#020617',
  },
} as const;

export type ThemeMode = keyof typeof ThemeColors;
export type ThemePreference = ThemeMode | 'system';
export type ThemeTokens = (typeof ThemeColors)[ThemeMode];

export interface ThemeContextValue {
  mode: ThemeMode;
  preference: ThemePreference;
  colors: ThemeTokens;
  isLoaded: boolean;
  setThemePreference: (preference: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function parseStoredThemePreference(raw: string | null): ThemePreference {
  if (raw === null) {
    return 'system';
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === 'light' || parsed === 'dark' || parsed === 'system') {
      return parsed;
    }
  } catch {
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
  }
  return 'system';
}

export interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * Provides persisted light/dark theme tokens defaulting to the system color scheme.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState<ThemePreference>('system');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((raw) => {
        if (!isActive) {
          return;
        }
        const parsed = parseStoredThemePreference(raw);
        if (raw !== null && parsed === 'system' && raw !== '"system"' && raw !== 'system') {
          AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify('system')).catch(() => {});
        }
        setPreference(parsed);
        setIsLoaded(true);
      })
      .catch(() => {
        if (!isActive) {
          return;
        }
        setPreference('system');
        setIsLoaded(true);
      });

    return () => {
      isActive = false;
    };
  }, []);

  const mode: ThemeMode =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  const setThemePreference = useCallback((next: ThemePreference) => {
    setPreference(next);
    AsyncStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    const nextMode: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    setThemePreference(nextMode);
  }, [mode, setThemePreference]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      preference,
      colors: ThemeColors[mode],
      isLoaded,
      setThemePreference,
      toggleTheme,
    }),
    [mode, preference, isLoaded, setThemePreference, toggleTheme],
  );

  return createElement(ThemeContext.Provider, { value }, children);
}

/**
 * Returns the active theme mode, tokens, and toggle handler (falls back to system scheme outside ThemeProvider).
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  const systemScheme = useColorScheme();

  return useMemo<ThemeContextValue>(() => {
    if (ctx) {
      return ctx;
    }
    const mode: ThemeMode = systemScheme === 'dark' ? 'dark' : 'light';
    return {
      mode,
      preference: 'system',
      colors: ThemeColors[mode],
      isLoaded: true,
      setThemePreference: () => {},
      toggleTheme: () => {},
    };
  }, [ctx, systemScheme]);
}
