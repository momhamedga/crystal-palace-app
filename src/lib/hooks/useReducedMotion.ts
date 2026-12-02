import { useReducedMotion as useReanimatedReducedMotion } from 'react-native-reanimated';

/**
 * Wraps Reanimated's system reduced-motion preference.
 */
export function useReducedMotion(): boolean {
  return Boolean(useReanimatedReducedMotion());
}
