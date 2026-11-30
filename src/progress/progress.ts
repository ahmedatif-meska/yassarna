/**
 * What a learner has done, as plain data and pure functions (no storage, no
 * UI). Every number the app shows comes from these saved records. Nothing
 * here identifies the person: it stays on the device until they choose to
 * save it to an account.
 */
export type LessonResult = {
  lessonId: string;
  /** Local day the lesson was finished, YYYY-MM-DD. */
  completedOn: string;
  points: number;
  /** Scored activities answered correctly the first time, out of `scored`. */
  firstTryCorrect: number;
  scored: number;
  /** Missed words corrected in the repair round. */
  repaired: number;
  /** The lesson's words, by occurrence id. */
  words: string[];
};

export type Progress = {
  version: 1;
  points: number;
  streak: { count: number; lastDay: string | null };
  /** The first completion of each lesson. */
  lessons: Record<string, LessonResult>;
  /** The most recent result, shown on the result screen. */
  lastResult: LessonResult | null;
  /** Word occurrence id → the day it is next due for review. */
  review: Record<string, string>;
  /** The learner hid the "save your progress" card on Home. */
  saveCardDismissed: boolean;
};

export const emptyProgress: Progress = {
  version: 1,
  points: 0,
  streak: { count: 0, lastDay: null },
  lessons: {},
  lastResult: null,
  review: {},
  saveCardDismissed: false,
};

/** A date as a local day key, YYYY-MM-DD. */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + days));
}

/**
 * Records a finished lesson. Points, review dates and the lesson record count
 * only the first time a lesson is completed, so replaying it can't inflate
 * them. The streak grows by one per day with a completed lesson.
 */
export function applyLessonResult(progress: Progress, result: LessonResult): Progress {
  const today = result.completedOn;
  const { count, lastDay } = progress.streak;
  const streak =
    lastDay === today
      ? progress.streak
      : { count: lastDay === addDays(today, -1) ? count + 1 : 1, lastDay: today };

  if (progress.lessons[result.lessonId]) {
    return { ...progress, streak, lastResult: result };
  }
  const review = { ...progress.review };
  for (const word of result.words) review[word] = addDays(today, 1);
  return {
    ...progress,
    points: progress.points + result.points,
    streak,
    lessons: { ...progress.lessons, [result.lessonId]: result },
    lastResult: result,
    review,
  };
}

/** The streak as of `today`: it lapses after a full day without a lesson. */
export function currentStreak(progress: Progress, today: string): number {
  const { count, lastDay } = progress.streak;
  return lastDay === today || lastDay === addDays(today, -1) ? count : 0;
}

export function completedLessons(progress: Progress): number {
  return Object.keys(progress.lessons).length;
}

/** Words whose review falls due on the day after `today`. */
export function wordsDueTomorrow(progress: Progress, today: string): number {
  const tomorrow = addDays(today, 1);
  return Object.values(progress.review).filter((day) => day === tomorrow).length;
}

/** Reads saved progress, falling back to empty for missing or unknown data. */
export function parseProgress(json: string | null): Progress {
  if (!json) return emptyProgress;
  try {
    const data = JSON.parse(json);
    return data?.version === 1 ? { ...emptyProgress, ...data } : emptyProgress;
  } catch {
    return emptyProgress;
  }
}
