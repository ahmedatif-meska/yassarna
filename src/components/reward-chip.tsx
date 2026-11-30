import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { arabicDigits } from '@/lib/format';
import { useTheme } from '@/theme/use-theme';
import { layout, radius, type } from '@/theme/tokens';

/**
 * Design-system RewardChip, drawn only from saved records.
 * - `earned`: points just won, "+١٠ نقاط" (the signed number sits in an LTR
 *   isolate so the plus stays in front).
 * - `points`: the learner's total, with the saffron diamond.
 * - `streak`: days in a row, with a flame; zero says ابدأ سلسلتك.
 */
export function RewardChip({ kind, value }: { kind: 'earned' | 'points' | 'streak'; value: number }) {
  const { c } = useTheme();
  let text = arabicDigits(value);
  if (kind === 'earned') text = `⁦+${arabicDigits(value)}⁩ نقاط`;
  if (kind === 'streak' && value === 0) text = 'ابدأ سلسلتك';
  // Screen readers need the unit; both phrasings are the design's own ("سلسلة يوم ١", "نقاط").
  const label =
    kind === 'streak' ? (value === 0 ? text : `سلسلة يوم ${text}`) : kind === 'points' ? `${text} نقاط` : text;

  return (
    <View
      style={[styles.chip, { backgroundColor: c.surface, borderColor: c.line }]}
      accessible
      accessibilityLabel={label}>
      {kind === 'streak' ? (
        <Icon name="flame" color={c.reward} size={layout.chipGlyph} />
      ) : (
        <View style={[styles.diamond, { backgroundColor: c.accent, borderColor: c.accentEdge }]} />
      )}
      <Text style={[styles.text, { color: c.reward }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: layout.chipGap,
    height: layout.chipHeight,
    paddingStart: layout.chipPadStart,
    paddingEnd: layout.chipPadEnd,
    borderRadius: radius.full,
    borderWidth: layout.hairline,
  },
  diamond: {
    width: layout.chipDiamond,
    height: layout.chipDiamond,
    borderRadius: layout.chipDiamondRadius,
    borderWidth: layout.hairline,
    transform: [{ rotate: '45deg' }],
  },
  text: { ...type.chip },
});
