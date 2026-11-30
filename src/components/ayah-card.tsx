import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/use-theme';
import { layout, radius, space } from '@/theme/tokens';

/**
 * Design-system AyahCard: the calm surface-ayah card, the only ground Quran
 * text sits on. Put only `AyahText` inside: no mascot, points or badges.
 */
export function AyahCard({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { c } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: c.surfaceAyah, borderColor: c.lineAyah }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: layout.hairline,
    borderRadius: radius.lg,
    padding: space[5],
    alignItems: 'center',
  },
});
