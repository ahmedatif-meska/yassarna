import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';
import { layout, radius, space, type } from '@/theme/tokens';

/** The meaning shown as a statement (ys-statement): a small label, then the meaning in bold. */
export function StatementCard({
  label,
  text,
  size = 'md',
}: {
  label: string;
  text: string;
  size?: 'md' | 'lg';
}) {
  const { c } = useTheme();
  const lg = size === 'lg';
  return (
    <View
      accessible
      style={[
        styles.card,
        { backgroundColor: c.surface, borderColor: c.line },
        lg && { paddingVertical: layout.statementPadLg },
      ]}>
      <Text
        style={[
          styles.label,
          { color: c.inkMuted, marginBottom: lg ? layout.statementLabelGapLg : layout.statementLabelGap },
        ]}>
        {label}
      </Text>
      <Text style={[lg ? styles.textLg : styles.text, { color: c.ink }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: layout.hairline,
    borderRadius: radius.lg,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    alignItems: 'center',
  },
  label: { ...type.micro, textAlign: 'center' },
  text: { ...type.statement, textAlign: 'center' },
  textLg: { ...type.statementLg, textAlign: 'center' },
});
