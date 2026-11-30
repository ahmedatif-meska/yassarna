import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';
import { layout, radius, space, type } from '@/theme/tokens';

/**
 * Design-system StatTile: a result number with its label. Every number comes
 * from saved records; first tries and corrections are shown separately.
 */
export function StatTile({
  value,
  label,
  tone = 'default',
}: {
  value: string;
  label: string;
  tone?: 'default' | 'reward';
}) {
  const { c } = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: c.surface, borderColor: c.line }]} accessible>
      <Text style={[styles.value, { color: tone === 'reward' ? c.reward : c.ink }]}>{value}</Text>
      <Text style={[styles.label, { color: c.inkMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderWidth: layout.hairline,
    borderRadius: radius.lg,
    paddingVertical: space[3],
    paddingHorizontal: space[2],
    alignItems: 'center',
  },
  value: { ...type.stat, textAlign: 'center' },
  label: { ...type.micro, textAlign: 'center' },
});
