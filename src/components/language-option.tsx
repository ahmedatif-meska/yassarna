import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';
import { dir, layout, radius, space, type } from '@/theme/tokens';

/**
 * A language choice row (screens.css `.lang`): raised option on a 5px bottom
 * edge with a radio mark; selected = primary border on surface-tint.
 */
export function LanguageOption({
  name,
  sub,
  selected,
  latin = false,
  onPress,
}: {
  name: string;
  sub: string;
  selected: boolean;
  latin?: boolean;
  onPress: () => void;
}) {
  const { c } = useTheme();
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      aria-label={name}
      onPress={onPress}
      onPressIn={() => {
        setPressed(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }}
      onPressOut={() => setPressed(false)}
      style={[
        styles.row,
        {
          backgroundColor: selected ? c.surfaceTint : c.surface,
          borderColor: selected ? c.primary : c.edgeNeutral,
          borderBottomWidth: pressed ? layout.langBorder : layout.langEdge,
          transform: [{ translateY: pressed ? layout.pressDepth : 0 }],
        },
      ]}>
      <View
        style={[
          styles.mark,
          selected
            ? { borderColor: c.primary, backgroundColor: c.surfaceTint }
            : { borderColor: c.controlBorder, backgroundColor: c.surface },
        ]}>
        {selected && <View style={[styles.dot, { backgroundColor: c.primary }]} />}
      </View>
      <Text
        style={[
          styles.name,
          { color: c.ink, writingDirection: latin ? 'ltr' : 'rtl' },
        ]}>
        {name}
      </Text>
      <Text style={[styles.sub, { color: c.inkMuted, writingDirection: latin ? 'ltr' : 'rtl' }]}>
        {sub}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: layout.langMinHeight,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderWidth: layout.langBorder,
    borderRadius: radius.md,
  },
  mark: {
    width: layout.optionMark,
    height: layout.optionMark,
    borderRadius: radius.full,
    borderWidth: layout.langBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: layout.optionMarkDot,
    height: layout.optionMarkDot,
    borderRadius: radius.full,
  },
  name: { ...type.langName, flex: 1, textAlign: dir.textStart },
  sub: { ...type.langSub },
});
