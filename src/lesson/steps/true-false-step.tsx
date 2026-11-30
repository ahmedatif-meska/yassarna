import { useState } from 'react';
import { View } from 'react-native';

import { ActionBar } from '@/components/action-bar';
import { AyahCard } from '@/components/ayah-card';
import { AyahText } from '@/components/ayah-text';
import { Button } from '@/components/button';
import { FeedbackSheet, QuranInline } from '@/components/feedback-sheet';
import { HoopoeBubble } from '@/components/hoopoe-bubble';
import { StatementCard } from '@/components/statement-card';
import { TrueFalse } from '@/components/true-false';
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
import { type } from '@/theme/tokens';

/** True or false (canvas 10–11, 26): is this the meaning of the highlighted word? */
export function TrueFalseStep({
  lesson,
  step,
  result,
  points,
  isLast,
  onAnswer,
  onNext,
}: StepProps<Extract<LessonStep, { type: 'trueFalse' }>>) {
  const [selected, setSelected] = useState<boolean | null>(null);
  const word = lessonWord(lesson, step.word);
  const ayah = ayahOf(step.word);
  const answered = result != null;
  // The feedback names the words from the ayah and the meaning that is true of them.
  const phrase = (step.phrase ?? [step.word]).map((location) => getWord(location).text).join(' ');
  const trueMeaning = step.answer ? step.statement : word.meaning;
  const answerLine = (
    <>
      <QuranInline>{phrase}</QuranInline>
      {` : ${trueMeaning}`}
    </>
  );

  return (
    <>
      <View style={[stepStyles.body, answered ? stepStyles.gapFeedback : stepStyles.gapWide]}>
        {result !== 'incorrect' && <AyahHead reference={referenceOf(lesson, ayah)} />}
        <HoopoeBubble
          message={result === 'incorrect' ? copy.closeBubble : copy.trueFalse.instruction}
          activityLabel={copy.trueFalse.label}
          state={result === 'correct' ? 'happy' : result === 'incorrect' ? 'thinking' : 'talking'}
        />
        <AyahCard style={stepStyles.ayahMid}>
          <AyahText words={ayah.words} textStyle={type.quranLg} highlight={step.word} />
        </AyahCard>
        <StatementCard label={copy.trueFalse.statementLabel} text={step.statement} size="lg" />
        <TrueFalse
          selected={selected}
          result={answered ? { correctAnswer: step.answer } : null}
          onSelect={setSelected}
        />
      </View>
      {!answered && (
        <ActionBar>
          <Button
            label={copy.check}
            variant="primary"
            disabled={selected == null}
            onPress={() => selected != null && onAnswer(selected === step.answer)}
          />
        </ActionBar>
      )}
      {result === 'correct' && (
        <FeedbackSheet
          result="correct"
          title={copy.correctTitle}
          points={points}
          answer={answerLine}
          buttonLabel={continueLabel(isLast)}
          onContinue={onNext}
        />
      )}
      {result === 'incorrect' && (
        <FeedbackSheet
          result="incorrect"
          title={copy.incorrectTitle}
          answer={answerLine}
          explanation={word.explanation}
          note={copy.returnsLaterNote}
          buttonLabel={copy.understood}
          onContinue={onNext}
        />
      )}
    </>
  );
}
