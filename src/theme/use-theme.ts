import { colors, type ColorTokens } from '@/theme/tokens';
import { useColorScheme } from '@/hooks/use-color-scheme';

/** The colour tokens for the device's current light/dark setting. */
export function useTheme(): { c: ColorTokens; scheme: 'light' | 'dark' } {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { c: colors[scheme], scheme };
}
