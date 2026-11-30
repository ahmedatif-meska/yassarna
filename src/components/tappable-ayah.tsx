import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { QuranWord } from '@/content/quran';
import { useTheme } from '@/theme/use-theme';
import { layout, radius, size, type } from '@/theme/tokens';

export type QuranWordState = 'default' | 'selected' | 'correct' | 'incorrect';

/**
 * Design-system QuranWord, laid out as an ayah: each word is its own target
 * with a faint underline that says "tappable". The state is about the
 * learner's choice, never about the word: glyphs stay ink in every state, and
 * a wrong pick gets a dashed outline only (no red fill on Quran text). Words
 * are told apart by occurrence id, never by text.
 */
export function TappableAyah({
  words,
  states,
  onPress,
}: {
  words: QuranWord[];
  states: Record<string, QuranWordState | undefined>;
  /** Omit to lock the words after the answer is checked. */
  onPress?: (location: string) => void;
}) {
  const { c } = useTheme();
  return (
    <View style={styles.line} role="radiogroup">
      {words.map((w) => {
        const state = states[w.location] ?? 'default';
        const text = [w.markBefore, w.text, w.markAfter].filter(Boolean).join(' ');
        const look = {
          default: { borderBottomWidth: layout.qwordUnderline, borderBottomColor: c.lineAyah },
          selected: { backgroundColor: c.surface, borderWidth: layout.qwordUnderline, borderColor: c.primary },
          correct: {
            backgroundColor: c.successSoft,
            borderWidth: layout.qwordUnderline,
            borderColor: c.successLine,
          },
          incorrect: {
            borderWidth: layout.qwordUnderline,
            borderColor: c.dangerLine,
            borderStyle: 'dashed' as const,
          },
        }[state];
        return (
          <Pressable
            key={w.location}
            role="radio"
            aria-checked={state !== 'default'}
            aria-label={w.text}
            disabled={onPress == null}
            onPress={() => onPress?.(w.location)}
            onPressIn={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            }}
            style={[styles.word, look]}>
            <Text style={[styles.text, { color: c.ink }]}>{text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
  word: {
    minHeight: size.touch,
    justifyContent: 'center',
    paddingHorizontal: layout.qwordPadH,
    marginHorizontal: layout.qwordMarginH,
    borderRadius: radius.sm,
    // Keep the same box in every state so words don't shift when a ring appears.
    borderWidth: layout.qwordUnderline,
    borderColor: 'transparent',
  },
  text: { ...type.quranTap, writingDirection: 'rtl', textAlign: 'center' },
});
