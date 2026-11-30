import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useReducer, useState } from 'react';

import { LessonTopBar } from '@/components/lesson-top-bar';
import { Screen } from '@/components/screen';
import { alIkhlas as lesson } from '@/content/lessons/al-ikhlas';
import {
  reduceSession,
  scoredSteps,
  sessionProgress,
  startSession,
  type SessionAction,
  type SessionState,
} from '@/lesson/session';
import { ChoiceStep } from '@/lesson/steps/choice-step';
import { FlashcardStep } from '@/lesson/steps/flashcard-step';
import { MatchStep } from '@/lesson/steps/match-step';
import type { StepProps } from '@/lesson/steps/shared';
import { TapWordStep } from '@/lesson/steps/tap-word-step';
import { TrueFalseStep } from '@/lesson/steps/true-false-step';
import { dayKey } from '@/progress/progress';
import { recordLessonResult } from '@/progress/store';

/**
 * The lesson player (canvas 22–28): a flashcard, then the activities, then a
 * repair step for each missed word. The rules (points, repair) live in
 * `@/lesson/session`; each step draws itself. The last step's button saves
 * the result and opens the result screen (29).
 */
export default function LessonPlay() {
  const router = useRouter();
  const [session, dispatch] = useReducer(
    (state: SessionState, action: SessionAction) => reduceSession(lesson, state, action),
    lesson,
    startSession,
  );
  // How much of the current step is done before it is answered (a flashcard's front is half).
  const [partial, setPartial] = useState(0.5);

  const step = session.steps[session.index];
  const isLast = session.index === session.steps.length - 1;
  const shared: Omit<StepProps, 'step'> = {
    lesson,
    result: session.phase === 'feedback' ? session.lastResult : null,
    points: session.lastPoints,
    isLast,
    onAnswer: (correct) => dispatch({ type: 'answer', correct }),
    onComplete: () => {
      if (step.type === 'flashcard') setPartial(0);
      dispatch({ type: 'complete' });
    },
    onNext: () => {
      if (isLast) {
        // The lesson is over: save the result on this device, then show it.
        recordLessonResult({
          lessonId: lesson.id,
          completedOn: dayKey(new Date()),
          points: session.points,
          firstTryCorrect: session.firstTryCorrect,
          scored: scoredSteps(lesson),
          repaired: session.repaired.length,
          words: lesson.words.map((w) => w.location),
        });
        router.replace('/lesson/result');
        return;
      }
      setPartial(0);
      dispatch({ type: 'next' });
    },
    onPartial: setPartial,
  };

  return (
    <Screen>
      <StatusBar style="auto" />
      <LessonTopBar
        current={session.index + 1}
        total={session.steps.length}
        progress={sessionProgress(session, partial)}
        onClose={() => router.back()}
      />
      {step.type === 'flashcard' && <FlashcardStep key={session.index} {...shared} step={step} />}
      {step.type === 'choice' && <ChoiceStep key={session.index} {...shared} step={step} />}
      {step.type === 'tapWord' && <TapWordStep key={session.index} {...shared} step={step} />}
      {step.type === 'trueFalse' && <TrueFalseStep key={session.index} {...shared} step={step} />}
      {step.type === 'match' && <MatchStep key={session.index} {...shared} step={step} />}
    </Screen>
  );
}
