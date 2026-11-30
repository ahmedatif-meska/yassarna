import type { Lesson, LessonStep } from '@/content/lessons/types';

/**
 * The lesson's logic, with no UI: which step is showing, what an answer does,
 * points, and the repair round. Golden rule G8 lives here: a wrong answer
 * never loses points, and a missed word returns before the lesson ends.
 */
export const POINTS_CORRECT = 10;
export const POINTS_REPAIRED = 5;

export type SessionState = {
  /** The lesson's steps, plus one repair step appended per missed word. */
  steps: LessonStep[];
  index: number;
  phase: 'answering' | 'feedback' | 'done';
  lastResult: 'correct' | 'incorrect' | null;
  /** Points earned by the last answer (0 when wrong). */
  lastPoints: number;
  points: number;
  /** Scored activities answered correctly the first time. */
  firstTryCorrect: number;
  /** Words (occurrence ids) missed on their first question. */
  missed: string[];
  /** Missed words answered correctly in their repair step. */
  repaired: string[];
};

export type SessionAction =
  /** The learner answered the current step (choice, tap the word, true/false). */
  | { type: 'answer'; correct: boolean }
  /** The current step has no right or wrong (flashcard seen, all tiles matched). */
  | { type: 'complete' }
  /** Move on after the feedback. */
  | { type: 'next' };

export function startSession(lesson: Lesson): SessionState {
  return {
    steps: lesson.steps,
    index: 0,
    phase: 'answering',
    lastResult: null,
    lastPoints: 0,
    points: 0,
    firstTryCorrect: 0,
    missed: [],
    repaired: [],
  };
}

/** Flashcards teach; everything else in the lesson's own steps is scored. */
export function scoredSteps(lesson: Lesson): number {
  return lesson.steps.filter((s) => s.type !== 'flashcard').length;
}

/** The repair step for a missed word: choose its meaning again. */
export function buildRepairStep(lesson: Lesson, location: string): LessonStep {
  const word = lesson.words.find((w) => w.location === location);
  if (!word) throw new Error(`Lesson ${lesson.id}: no word ${location}`);
  if (word.repair) {
    return { type: 'choice', word: location, ...word.repair, isRepair: true };
  }
  // No designed options: the word's meaning among two other meanings from this lesson.
  const short = (w: (typeof lesson.words)[number]) => w.shortMeaning ?? w.meaning;
  const others = lesson.words.filter((w) => w.location !== location).slice(0, 2).map(short);
  const correct = lesson.words.indexOf(word) % (others.length + 1);
  const options = [...others];
  options.splice(correct, 0, short(word));
  return { type: 'choice', word: location, options, correct, isRepair: true };
}

export function reduceSession(lesson: Lesson, state: SessionState, action: SessionAction): SessionState {
  const step = state.steps[state.index];

  if (action.type === 'next') {
    if (state.phase === 'done') return state;
    const last = state.index + 1 >= state.steps.length;
    return last
      ? { ...state, phase: 'done' }
      : { ...state, index: state.index + 1, phase: 'answering', lastResult: null, lastPoints: 0 };
  }

  if (state.phase !== 'answering') return state;

  if (action.type === 'complete') {
    if (step.type === 'flashcard') {
      return reduceSession(lesson, { ...state, phase: 'feedback' }, { type: 'next' });
    }
    // A finished matching round is a correct scored activity.
    return {
      ...state,
      phase: 'feedback',
      lastResult: 'correct',
      lastPoints: POINTS_CORRECT,
      points: state.points + POINTS_CORRECT,
      firstTryCorrect: state.firstTryCorrect + 1,
    };
  }

  if (step.type !== 'choice' && step.type !== 'tapWord' && step.type !== 'trueFalse') return state;
  const isRepair = step.type === 'choice' && step.isRepair === true;

  if (action.correct) {
    const earned = isRepair ? POINTS_REPAIRED : POINTS_CORRECT;
    return {
      ...state,
      phase: 'feedback',
      lastResult: 'correct',
      lastPoints: earned,
      points: state.points + earned,
      firstTryCorrect: state.firstTryCorrect + (isRepair ? 0 : 1),
      repaired: isRepair ? [...state.repaired, step.word] : state.repaired,
    };
  }

  // Wrong: no points are taken away. A first miss queues the word's repair step;
  // a miss in the repair step itself is left for tomorrow's review.
  return {
    ...state,
    phase: 'feedback',
    lastResult: 'incorrect',
    lastPoints: 0,
    missed: isRepair ? state.missed : [...state.missed, step.word],
    steps: isRepair ? state.steps : [...state.steps, buildRepairStep(lesson, step.word)],
  };
}

/** Bar progress, 0–1: steps done out of the steps now planned. */
export function sessionProgress(state: SessionState, partial = 0): number {
  const done = state.phase === 'answering' ? state.index + partial : state.index + 1;
  return done / state.steps.length;
}
