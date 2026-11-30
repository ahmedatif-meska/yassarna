import { useState } from 'react';
import { Text, View } from 'react-native';

import { ActionBar } from '@/components/action-bar';
import { AyahCard } from '@/components/ayah-card';
import { Button } from '@/components/button';
import { FeedbackSheet, QuranInline } from '@/components/feedback-sheet';
import { HoopoeBubble } from '@/components/hoopoe-bubble';
import { StatementCard } from '@/components/statement-card';
import { TappableAyah, type QuranWordState } from '@/components/tappable-ayah';
import type { LessonStep } from '@/content/lessons/types';
import { getWord } from '@/content/quran';
import { copy } from '@/lesson/copy';
import {
  AyahHead,
  ayahOf,
  continueLabel,
  lessonWord,
  referenceOf,
  stepStyles,
  type StepProps,
} from '@/lesson/steps/shared';
import { useTheme } from '@/theme/use-theme';

/**
 * Tap the word (canvas 14, 25): a meaning is shown; the learner taps the
 * word in the ayah that carries it, then تحقّق. The answer is the word's
 * occurrence id, so a repeated spelling elsewhere in the ayah is not correct.
 */
export function TapWordStep({
  lesson,
  step,
  result,
  points,
  isLast,
  onAnswer,
  onNext,
}: StepProps<Extract<LessonStep, { type: 'tapWord' }>>) {
  const { c } = useTheme();
  const [selected, setSelected] = useState<string | null>(null);
  const word = lessonWord(lesson, step.word);
  const ayah = ayahOf(step.word);
  const answered = result != null;

  const states: Record<string, QuranWordState> = {};
  if (answered) {
    states[step.word] = 'correct';
    if (selected && selected !== step.word) states[selected] = 'incorrect';
  } else if (selected) {
    states[selected] = 'selected';
  }

  return (
    <>
      <View style={[stepStyles.body, answered ? stepStyles.gapFeedback : stepStyles.gapWide]}>
        {result !== 'incorrect' && <AyahHead reference={referenceOf(lesson, ayah)} />}
        <HoopoeBubble
          message={result === 'incorrect' ? copy.tapWord.closeBubble : copy.tapWord.instruction}
          activityLabel={copy.tapWord.label}
          state={result === 'correct' ? 'happy' : result === 'incorrect' ? 'thinking' : 'talking'}
        />
        <StatementCard label={copy.tapWord.meaningLabel} text={word.meaning} />
        <AyahCard style={stepStyles.ayahTap}>
          <TappableAyah words={ayah.words} states={states} onPress={answered ? undefined : setSelected} />
        </AyahCard>
        {!answered && <Text style={[stepStyles.hint, { color: c.inkMuted }]}>{copy.tapWord.hint}</Text>}
      </View>
      {!answered && (
        <ActionBar>
          <Button
            label={copy.check}
            variant="primary"
            disabled={selected == null}
            onPress={() => selected != null && onAnswer(selected === step.word)}
          />
        </ActionBar>
      )}
      {result === 'correct' && (
        <FeedbackSheet
          result="correct"
          title={copy.correctTitle}
          points={points}
          answer={
            <>
              <QuranInline>{getWord(step.word).text}</QuranInline>
              {` : ${word.meaning}`}
            </>
          }
          buttonLabel={continueLabel(isLast)}
          onContinue={onNext}
        />
      )}
      {result === 'incorrect' && (
        <FeedbackSheet
          result="incorrect"
          title={copy.incorrectTitle}
          answer={
            <>
              {copy.correctWordLabel}
              <QuranInline>{getWord(step.word).text}</QuranInline>
            </>
          }
          explanation={word.explanation}
          note={copy.returnsLaterNote}
          buttonLabel={copy.understood}
          onContinue={onNext}
        />
      )}
    </>
  );
}
