import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/use-theme';
import { dir } from '@/theme/tokens';

// Native layout reads the `direction` style; react-native-web uses the `dir` attribute.
const rtlProps = (Platform.OS === 'web' ? { dir: dir.layout } : {}) as ViewProps;

/** A full screen: theme background, top safe area, right-to-left layout. */
export function Screen({ children, brand = false }: { children: ReactNode; brand?: boolean }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      {...rtlProps}
      style={[
        styles.root,
        { backgroundColor: brand ? c.surfaceBrand : c.bg, paddingTop: insets.top },
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, ...Platform.select({ native: { direction: dir.layout } }) },
});
