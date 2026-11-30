import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, radius, space, type } from '@/theme/tokens';

/**
 * Design-system Explanation: a short explanation, visibly separate from Quran
 * text (interface face, never the Quran face). The source line is mandatory.
 */
export function Explanation({ text, sourceName }: { text: string; sourceName: string }) {
  const { c } = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: c.surface, borderColor: c.line }]}>
      <View style={styles.labelRow}>
        <Icon name="book" color={c.inkMuted} size={layout.explLabelGlyph} />
        <Text style={[styles.label, { color: c.inkMuted }]}>تفسير مختصر</Text>
      </View>
      <Text style={[styles.text, { color: c.ink }]}>{text}</Text>
      <Text style={[styles.source, { color: c.inkMuted }]}>{`المصدر: ${sourceName}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'stretch',
    borderWidth: layout.hairline,
    borderRadius: radius.md,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: layout.explLabelGap,
    marginBottom: space[1],
  },
  label: { ...type.micro },
  text: { ...type.body, textAlign: dir.textStart },
  source: { ...type.explSource, textAlign: dir.textStart, marginTop: layout.explSourceTop },
});
