import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';
import { layout, radius, space, type } from '@/theme/tokens';

/** Design-system InfoList: label–value rows that tell a learner what is ahead. */
export function InfoList({ rows }: { rows: { label: string; value: string }[] }) {
  const { c } = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: c.surface, borderColor: c.line }]}>
      {rows.map((row, i) => (
        <View
          key={row.label}
          accessible
          style={[
            styles.row,
            i > 0 && { borderTopWidth: layout.hairline, borderTopColor: c.line },
          ]}>
          <Text style={[styles.label, { color: c.ink }]}>{row.label}</Text>
          <Text style={[styles.value, { color: c.ink }]}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: layout.hairline,
    borderRadius: radius.lg,
    paddingVertical: space[1],
    paddingHorizontal: space[4],
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space[3],
    minHeight: layout.infoRowMinHeight,
  },
  label: { ...type.infoRow },
  value: { ...type.infoValue },
});
