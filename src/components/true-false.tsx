import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useTheme } from '@/theme/use-theme';
import { layout, radius, space, type } from '@/theme/tokens';

/**
 * Design-system TrueFalse: two raised buttons, صحيح and خطأ, each with an icon
 * and a word. `result` (after checking) marks the correct answer and, if the
 * learner chose the other one, their wrong pick.
 */
export function TrueFalse({
  selected,
  result,
  onSelect,
}: {
  selected: boolean | null;
  result?: { correctAnswer: boolean } | null;
  onSelect?: (value: boolean) => void;
}) {
  return (
    <View style={styles.row} role="radiogroup">
      {[true, false].map((value) => {
        let state: TfState = 'default';
        if (result) {
          if (value === result.correctAnswer) state = 'correct';
          else if (value === selected) state = 'incorrect';
          else state = 'dim';
        } else if (value === selected) {
          state = 'selected';
        }
        return (
          <TfButton
            key={String(value)}
            value={value}
            state={state}
            onPress={result || !onSelect ? undefined : () => onSelect(value)}
          />
        );
      })}
    </View>
  );
}

type TfState = 'default' | 'selected' | 'correct' | 'incorrect' | 'dim';

function TfButton({ value, state, onPress }: { value: boolean; state: TfState; onPress?: () => void }) {
  const { c } = useTheme();
  const [pressed, setPressed] = useState(false);
  const look = {
    default: { bg: c.surface, border: c.edgeNeutral, text: c.ink, icon: c.teal },
    selected: { bg: c.surfaceTint, border: c.primary, text: c.ink, icon: c.teal },
    correct: { bg: c.successSoft, border: c.successLine, text: c.ink, icon: c.success },
    incorrect: { bg: c.dangerSoft, border: c.dangerLine, text: c.ink, icon: c.danger },
    dim: { bg: c.surface, border: c.line, text: c.inkMuted, icon: c.teal },
  }[state];
  const label = value ? 'صحيح' : 'خطأ';
  const down = pressed && onPress != null;
  return (
    <Pressable
      role="radio"
      aria-checked={state === 'selected' || state === 'correct' || state === 'incorrect'}
      aria-label={label}
      disabled={onPress == null}
      onPress={onPress}
      onPressIn={() => {
        setPressed(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }}
      onPressOut={() => setPressed(false)}
      style={[
        styles.button,
        {
          backgroundColor: look.bg,
          borderColor: look.border,
          borderBottomWidth: down ? layout.optionBorder : layout.optionEdge,
          transform: [{ translateY: down ? layout.pressDepth : 0 }],
        },
      ]}>
      <Icon name={value ? 'check' : 'close'} color={look.icon} />
      <Text style={[styles.label, { color: look.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[3] },
  button: {
    flex: 1,
    minHeight: layout.tfMinHeight,
    borderWidth: layout.optionBorder,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: layout.tfGap,
  },
  label: { ...type.tfLabel },
});
