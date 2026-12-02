import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

export const MAX_FONT_SIZE_MULTIPLIER = 1.3;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Computes typography scale relative to a 390dp reference width, clamped to [0.85, 1.3].
 */
export function getScaleFactor(width: number): number {
  return clamp(width / 390, 0.85, 1.3);
}

/**
 * Scales logo height at ~22% of screen width, clamped between 140px and 260px.
 */
export function getLogoHeight(width: number): number {
  return Math.round(clamp(width * 0.22, 140, 260));
}

/**
 * Adapts product grid column count across phone (<600dp), tablet (600-899dp), and wide (>=900dp).
 */
export function getGridColumns(width: number): 2 | 3 | 4 {
  if (width >= 900) {
    return 4;
  }
  if (width >= 600) {
    return 3;
  }
  return 2;
}

export interface ResponsiveLayout {
  width: number;
  height: number;
  scale: number;
  logoHeight: number;
  numColumns: 2 | 3 | 4;
  typography: {
    hero: number;
    title: number;
    cardTitle: number;
    price: number;
    detailPrice: number;
    body: number;
    caption: number;
  };
}

/**
 * Reactive responsive layout tokens derived from useWindowDimensions().
 */
export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const scale = getScaleFactor(width);
    return {
      width,
      height,
      scale,
      logoHeight: getLogoHeight(width),
      numColumns: getGridColumns(width),
      typography: {
        hero: Math.round(24 * scale),
        title: Math.round(20 * scale),
        cardTitle: Math.round(14 * scale),
        price: Math.round(16 * scale),
        detailPrice: Math.round(24 * scale),
        body: Math.round(15 * scale),
        caption: Math.round(12 * scale),
      },
    };
  }, [width, height]);
}
