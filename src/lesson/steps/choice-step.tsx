import { useState } from 'react';
import { Text, View } from 'react-native';

import { ActionBar } from '@/components/action-bar';
import { AnswerOption, type AnswerState } from '@/components/answer-option';
import { AyahCard } from '@/components/ayah-card';
import { AyahText } from '@/components/ayah-text';
import { Button } from '@/components/button';
import { AnswerBold, FeedbackSheet, QuranInline } from '@/components/feedback-sheet';
import { HoopoeBubble } from '@/components/hoopoe-bubble';
import { Notice } from '@/components/notice';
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
import { type } from '@/theme/tokens';

/**
 * Multiple choice (canvas 12–13, 24) and the repair round (18, 28): choose
 * the meaning of the highlighted word, then تحقّق.
 */
export function ChoiceStep({
  lesson,
  step,
  result,
  points,
  isLast,
  onAnswer,
  onNext,
}: StepProps<Extract<LessonStep, { type: 'choice' }>>) {
  const { c } = useTheme();
  const [selected, setSelected] = useState<number | null>(null);
  const word = lessonWord(lesson, step.word);
  const ayah = ayahOf(step.word);
  const isRepair = step.isRepair === true;
  const answered = result != null;
  const correctText = step.options[step.correct];

  const optionState = (i: number): AnswerState => {
    if (!answered) return i === selected ? 'selected' : 'default';
    if (i === step.correct) return 'correct';
    return i === selected ? 'incorrect' : 'dim';
  };
  const optionTag = (i: number) => {
    if (!answered) return undefined;
    if (i === selected) return copy.yourAnswerTag;
    return i === step.correct ? copy.correctAnswerTag : undefined;
  };

  let message: string = copy.choice.instruction;
  if (result === 'incorrect') message = copy.closeBubble;
  else if (result === 'correct' && isRepair) message = copy.repair.correctBubble;

  return (
    <>
      <View style={[stepStyles.body, answered ? stepStyles.gapFeedback : stepStyles.gapQuestion]}>
        {isRepair ? (
          <Notice tone="info" icon="rotateCcw" title={copy.repair.noticeTitle} body={copy.repair.noticeBody} />
        ) : (
          result !== 'incorrect' && <AyahHead reference={referenceOf(lesson, ayah)} />
        )}
        <HoopoeBubble
          message={message}
          activityLabel={isRepair ? copy.repair.label : copy.choice.label}
          state={result === 'correct' ? 'happy' : result === 'incorrect' ? 'thinking' : 'talking'}
        />
        <AyahCard style={stepStyles.ayahTight}>
          <AyahText words={ayah.words} textStyle={type.quranLg} highlight={step.word} />
        </AyahCard>
        {!answered && (
          <Text style={[stepStyles.question, { color: c.ink }]} accessibilityRole="header">
            {copy.choice.question}
          </Text>
        )}
        <View style={answered ? stepStyles.optionsAnswered : stepStyles.options} role="radiogroup">
          {step.options.map((label, i) => (
            <AnswerOption
              key={label}
              label={label}
              state={optionState(i)}
              tag={optionTag(i)}
              onPress={answered ? undefined : () => setSelected(i)}
            />
          ))}
        </View>
      </View>
      {!answered && (
        <ActionBar>
          <Button
            label={copy.check}
            variant="primary"
            disabled={selected == null}
            onPress={() => selected != null && onAnswer(selected === step.correct)}
          />
        </ActionBar>
      )}
      {result === 'correct' && (
        <FeedbackSheet
          result="correct"
          title={isRepair ? copy.repairedTitle : copy.correctTitle}
          points={points}
          answer={
            <>
              <QuranInline>{getWord(step.word).text}</QuranInline>
              {` : ${correctText}`}
            </>
          }
          note={isRepair ? copy.returnsTomorrowNote : undefined}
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
              {copy.correctAnswerLabel}
              <AnswerBold>{correctText}</AnswerBold>
            </>
          }
          explanation={word.explanation}
          note={isRepair ? copy.returnsTomorrowNote : copy.returnsLaterNote}
          buttonLabel={copy.understood}
          onContinue={onNext}
        />
      )}
    </>
  );
}
