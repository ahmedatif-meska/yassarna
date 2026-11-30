import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Flashcard } from '@/components/flashcard';
import { HoopoeBubble } from '@/components/hoopoe-bubble';
import type { LessonStep } from '@/content/lessons/types';
import { copy } from '@/lesson/copy';
import { AyahHead, ayahOf, lessonWord, referenceOf, stepStyles, type StepProps } from '@/lesson/steps/shared';

/** Flashcard (canvas 22–23): meet the word in its ayah, then reveal its meaning. */
export function FlashcardStep({
  lesson,
  step,
  onComplete,
  onPartial,
}: StepProps<Extract<LessonStep, { type: 'flashcard' }>>) {
  const insets = useSafeAreaInsets();
  const [revealed, setRevealed] = useState(false);
  const word = lessonWord(lesson, step.word);
  if (!word.explanation) {
    throw new Error(`Lesson ${lesson.id}: flashcard word ${step.word} needs an explanation`);
  }
  const ayah = ayahOf(step.word);

  return (
    <>
      <View style={[stepStyles.body, stepStyles.gapWide]}>
        <AyahHead reference={referenceOf(lesson, ayah)} />
        <HoopoeBubble
          message={revealed ? copy.flashcard.back : copy.flashcard.front}
          activityLabel={copy.flashcard.label}
          state={revealed ? 'idle' : 'talking'}
        />
        <Flashcard
          ayah={ayah}
          highlight={step.word}
          meaning={word.meaning}
          explanation={word.explanation}
          revealed={revealed}
          onReveal={() => {
            setRevealed(true);
            onPartial(1);
          }}
          onContinue={onComplete}
        />
      </View>
      <View style={{ height: insets.bottom }} />
    </>
  );
}
