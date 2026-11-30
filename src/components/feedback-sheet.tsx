import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Explanation } from '@/components/explanation';
import { Icon } from '@/components/icon';
import { RewardChip } from '@/components/reward-chip';
import type { LessonExplanation } from '@/content/lessons/types';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, motion, radius, space, type } from '@/theme/tokens';

const rise: CSSAnimationKeyframes = {
  from: { opacity: 0, transform: [{ translateY: layout.sheetRise }] },
  to: { opacity: 1, transform: [{ translateY: 0 }] },
};

/**
 * Design-system FeedbackSheet: rises over the lesson after an answer and
 * speaks the result with a badge icon and a title (never colour alone).
 * Correct: أحسنت and the points. Not quite: the right answer, why (when we
 * have an explanation), and when the word comes back. A wrong answer never
 * shows lost points.
 */
export function FeedbackSheet({
  result,
  title,
  answer,
  explanation,
  note,
  points,
  buttonLabel,
  onContinue,
}: {
  result: 'correct' | 'incorrect';
  title: string;
  /** The answer line; build it with `FeedbackAnswer` pieces. */
  answer: ReactNode;
  explanation?: LessonExplanation;
  note?: string;
  points?: number;
  buttonLabel: string;
  onContinue: () => void;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const animate = !useReducedMotion();
  const correct = result === 'correct';
  const tone = correct ? c.success : c.danger;
  const soft = correct ? c.successSoft : c.dangerSoft;

  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.sheet,
        { backgroundColor: soft, boxShadow: c.shadowSheet, paddingBottom: space[5] + insets.bottom },
        animate && {
          animationName: rise,
          animationDuration: motion.sheet,
          animationTimingFunction: 'ease-out',
        },
      ]}>
      <View style={styles.head}>
        <View style={[styles.badge, { backgroundColor: tone }]}>
          <Icon
            name={correct ? 'check' : 'close'}
            color={soft}
            size={layout.sheetBadgeGlyph}
            strokeWidth={3}
          />
        </View>
        <Text style={[styles.title, { color: tone }]} accessibilityRole="header">
          {title}
        </Text>
        {points != null && points > 0 && <RewardChip kind="earned" value={points} />}
      </View>
      <Text style={[styles.answer, { color: c.ink }]}>{answer}</Text>
      {explanation != null && (
        <Explanation text={explanation.text} sourceName={explanation.sourceName} />
      )}
      {note != null && (
        <View style={styles.note}>
          <Icon name="rotateCcw" color={c.inkMuted} size={layout.sheetNoteGlyph} />
          <Text style={[styles.noteText, { color: c.inkMuted }]}>{note}</Text>
        </View>
      )}
      <Button
        label={buttonLabel}
        variant={correct ? 'success' : 'danger'}
        showArrow
        onPress={onContinue}
      />
    </Animated.View>
  );
}

/** A Quran word quoted in the answer line, in the Quran face. */
export function QuranInline({ children }: { children: string }) {
  return <Text style={styles.quranInline}>{children}</Text>;
}

/** Bold part of the answer line. */
export function AnswerBold({ children }: { children: string }) {
  return <Text style={styles.answerBold}>{children}</Text>;
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
    borderTopStartRadius: radius.xl,
    borderTopEndRadius: radius.xl,
    paddingTop: space[5],
    paddingHorizontal: space[5],
    gap: space[3],
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  badge: {
    width: layout.sheetBadge,
    height: layout.sheetBadge,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...type.sheetTitle, flex: 1, textAlign: dir.textStart },
  answer: { ...type.sheetAnswer, textAlign: dir.textStart, writingDirection: 'rtl' },
  answerBold: { ...type.sheetAnswerBold },
  quranInline: { ...type.quranInline },
  note: { flexDirection: 'row', alignItems: 'center', gap: layout.sheetNoteGap },
  noteText: { ...type.caption, flex: 1, textAlign: dir.textStart },
});
