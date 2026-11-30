import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/use-theme';
import { layout, space } from '@/theme/tokens';

/** Sticky bottom area for a screen's 1–3 actions, above the safe area. */
export function ActionBar({ children }: { children: ReactNode }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: c.bg, borderTopColor: c.line, paddingBottom: space[4] + insets.bottom },
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: layout.hairline,
    paddingTop: space[4],
    paddingHorizontal: space[5],
    gap: space[3],
    alignItems: 'stretch',
  },
});
