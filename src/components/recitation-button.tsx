import { Pressable, StyleSheet, Text } from 'react-native';

import { Icon } from '@/components/icon';
import { useTheme } from '@/theme/use-theme';
import { layout, radius, size, space, type } from '@/theme/tokens';

/**
 * Design-system RecitationButton. Only two states exist so far: `idle` and
 * `unavailable` (the design's disabled style). Until we hold a licence for
 * recitation audio, every screen passes `unavailable`.
 */
export function RecitationButton({
  label,
  state,
  onPress,
}: {
  label: string;
  state: 'idle' | 'unavailable';
  onPress?: () => void;
}) {
  const { c } = useTheme();
  const unavailable = state === 'unavailable';
  const color = unavailable ? c.inkMuted : c.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: unavailable }}
      disabled={unavailable}
      onPress={onPress}
      style={[
        styles.pill,
        unavailable
          ? { borderColor: c.line, borderWidth: layout.hairline }
          : { backgroundColor: c.surfaceTint },
      ]}>
      <Icon name="play" color={color} size={layout.reciteGlyph} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: size.controlSm,
    paddingStart: space[3],
    paddingEnd: space[4],
    borderRadius: radius.full,
  },
  label: { ...type.recite },
});
