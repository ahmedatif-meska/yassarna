import { StyleSheet, Text, View } from 'react-native';

import { RecitationButton } from '@/components/recitation-button';
import type { Lesson, LessonStep, LessonWord } from '@/content/lessons/types';
import { getAyah, type Ayah } from '@/content/quran';
import { arabicDigits } from '@/lib/format';
import { copy } from '@/lesson/copy';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, space, type } from '@/theme/tokens';

/** What every step gets from the lesson player. */
export type StepProps<S extends LessonStep = LessonStep> = {
  lesson: Lesson;
  step: S;
  /** null while answering; the result once the answer is checked. */
  result: 'correct' | 'incorrect' | null;
  points: number;
  /** True when no step follows this one. */
  isLast: boolean;
  onAnswer: (correct: boolean) => void;
  onComplete: () => void;
  onNext: () => void;
  onPartial: (done: number) => void;
};

export function lessonWord(lesson: Lesson, location: string): LessonWord {
  const word = lesson.words.find((w) => w.location === location);
  if (!word) throw new Error(`Lesson ${lesson.id}: no word ${location}`);
  return word;
}

export function referenceOf(lesson: Lesson, ayah: Ayah): string {
  return `${lesson.surahName} · الآية ${arabicDigits(ayah.ayah)}`;
}

export function ayahOf(location: string): Ayah {
  const [surah, ayah] = location.split(':');
  return getAyah(`${surah}:${ayah}`);
}

/** The label of the button that leaves a correct feedback sheet. */
export const continueLabel = (isLast: boolean) => (isLast ? copy.finish : copy.next);

/** The ayah reference with the recitation button beside it. */
export function AyahHead({ reference }: { reference: string }) {
  const { c } = useTheme();
  return (
    <View style={stepStyles.ayahHead}>
      <Text style={[stepStyles.reference, { color: c.inkMuted }]}>{reference}</Text>
      <RecitationButton label="استمع" state="unavailable" />
    </View>
  );
}

export const stepStyles = StyleSheet.create({
  body: {
    flex: 1,
    paddingTop: space[2],
    paddingHorizontal: space[5],
    paddingBottom: space[4],
  },
  gapWide: { gap: layout.lessonBodyGap },
  gapQuestion: { gap: layout.questionGap },
  gapFeedback: { gap: layout.feedbackGap },
  ayahHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  reference: { ...type.caption, textAlign: dir.textStart },
  question: { ...type.question, textAlign: 'center' },
  hint: { ...type.caption, textAlign: 'center' },
  options: { gap: layout.optionsGap },
  optionsAnswered: { gap: layout.optionsGapAnswered },
  ayahTight: { paddingVertical: layout.ayahPadTight, paddingHorizontal: space[4] },
  ayahMid: { paddingVertical: layout.ayahPadMid, paddingHorizontal: space[4] },
  ayahTap: { paddingVertical: layout.tapAyahPadV, paddingHorizontal: layout.tapAyahPadH },
  center: { alignItems: 'center' },
});
