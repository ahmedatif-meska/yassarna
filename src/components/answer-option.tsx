import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, radius, size, space, type } from '@/theme/tokens';

export type AnswerState = 'default' | 'selected' | 'correct' | 'incorrect' | 'dim';

/**
 * Design-system AnswerOption: a raised option on a 5px bottom edge with a
 * radio mark. Results never rely on colour alone: correct and incorrect also
 * get an icon in the mark and a word tag (إجابتك / الإجابة الصحيحة).
 */
export function AnswerOption({
  label,
  state = 'default',
  tag,
  onPress,
}: {
  label: string;
  state?: AnswerState;
  tag?: string;
  onPress?: () => void;
}) {
  const { c } = useTheme();
  const [pressed, setPressed] = useState(false);
  const locked = onPress == null;

  const look = {
    default: { bg: c.surface, border: c.edgeNeutral, text: c.ink, markBorder: c.controlBorder, markBg: c.surface },
    selected: { bg: c.surfaceTint, border: c.primary, text: c.ink, markBorder: c.primary, markBg: c.surfaceTint },
    correct: { bg: c.successSoft, border: c.successLine, text: c.ink, markBorder: c.success, markBg: c.success },
    incorrect: { bg: c.dangerSoft, border: c.dangerLine, text: c.ink, markBorder: c.danger, markBg: c.danger },
    dim: { bg: c.surface, border: c.line, text: c.inkMuted, markBorder: c.line, markBg: c.surface },
  }[state];
  const tagColor = state === 'correct' ? c.success : state === 'incorrect' ? c.danger : c.inkMuted;
  const down = pressed && !locked;

  return (
    <Pressable
      role="radio"
      aria-checked={state === 'selected' || tag != null}
      aria-label={tag ? `${label}، ${tag}` : label}
      aria-disabled={locked}
      disabled={locked}
      onPress={onPress}
      onPressIn={() => {
        setPressed(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }}
      onPressOut={() => setPressed(false)}
      style={[
        styles.option,
        {
          backgroundColor: look.bg,
          borderColor: look.border,
          borderBottomWidth: down ? layout.optionBorder : layout.optionEdge,
          transform: [{ translateY: down ? layout.pressDepth : 0 }],
        },
      ]}>
      <View style={[styles.mark, { borderColor: look.markBorder, backgroundColor: look.markBg }]}>
        {state === 'selected' && <View style={[styles.dot, { backgroundColor: c.primary }]} />}
        {state === 'correct' && (
          <Icon name="check" color={c.successSoft} size={layout.optionMarkGlyph} strokeWidth={3} />
        )}
        {state === 'incorrect' && (
          <Icon name="close" color={c.dangerSoft} size={layout.optionMarkGlyph} strokeWidth={3} />
        )}
      </View>
      <Text style={[styles.text, { color: look.text }]}>{label}</Text>
      {tag != null && (
        <View style={[styles.tag, { backgroundColor: c.surface }]}>
          <Text style={[styles.tagText, { color: tagColor }]}>{tag}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: size.control,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderWidth: layout.optionBorder,
    borderRadius: radius.md,
  },
  mark: {
    width: layout.optionMark,
    height: layout.optionMark,
    borderRadius: radius.full,
    borderWidth: layout.optionBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: layout.optionMarkDot, height: layout.optionMarkDot, borderRadius: radius.full },
  text: { ...type.option, flex: 1, textAlign: dir.textStart },
  tag: {
    paddingVertical: layout.optionTagPadV,
    paddingHorizontal: space[2],
    borderRadius: radius.full,
  },
  tagText: { ...type.micro },
});
