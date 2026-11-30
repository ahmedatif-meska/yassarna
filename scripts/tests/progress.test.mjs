// Saved-progress tests: honest numbers (points, streak, review dates).
// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  addDays,
  applyLessonResult,
  completedLessons,
  currentStreak,
  dayKey,
  emptyProgress,
  parseProgress,
  wordsDueTomorrow,
} from "../../src/progress/progress.ts";

const result = (day, extra = {}) => ({
  lessonId: "al-ikhlas",
  completedOn: day,
  points: 35,
  firstTryCorrect: 3,
  scored: 4,
  repaired: 1,
  words: ["112:1:4", "112:2:2", "112:3:2", "112:4:4"],
  ...extra,
});

test("day keys roll over months and years", () => {
  assert.equal(dayKey(new Date(2026, 10, 9)), "2026-11-09");
  assert.equal(addDays("2026-11-30", 1), "2026-12-01");
  assert.equal(addDays("2027-01-01", -1), "2026-12-31");
});

test("first completion: points, streak 1, words due tomorrow", () => {
  const p = applyLessonResult(emptyProgress, result("2026-11-27"));
  assert.equal(p.points, 35);
  assert.equal(completedLessons(p), 1);
  assert.equal(currentStreak(p, "2026-11-27"), 1);
  assert.equal(wordsDueTomorrow(p, "2026-11-27"), 4);
  assert.deepEqual(p.lastResult, result("2026-11-27"));
});

test("replaying a lesson never adds points again", () => {
  let p = applyLessonResult(emptyProgress, result("2026-11-27"));
  p = applyLessonResult(p, result("2026-11-27", { points: 40, firstTryCorrect: 4, repaired: 0 }));
  assert.equal(p.points, 35);
  assert.equal(completedLessons(p), 1);
  assert.equal(p.lastResult.points, 40, "the result screen still shows this run");
  assert.equal(p.lessons["al-ikhlas"].points, 35, "the record keeps the first completion");
});

test("streak grows on consecutive days and lapses after a missed day", () => {
  let p = applyLessonResult(emptyProgress, result("2026-11-27"));
  p = applyLessonResult(p, result("2026-11-28", { lessonId: "al-falaq" }));
  assert.equal(currentStreak(p, "2026-11-28"), 2);
  assert.equal(currentStreak(p, "2026-11-29"), 2, "still alive the next day");
  assert.equal(currentStreak(p, "2026-11-30"), 0, "lapsed after a full day off");
  p = applyLessonResult(p, result("2026-12-05", { lessonId: "an-nas" }));
  assert.equal(currentStreak(p, "2026-12-05"), 1, "starts again at 1");
});

test("two lessons on the same day count one streak day", () => {
  let p = applyLessonResult(emptyProgress, result("2026-11-27"));
  p = applyLessonResult(p, result("2026-11-27", { lessonId: "al-falaq" }));
  assert.equal(currentStreak(p, "2026-11-27"), 1);
  assert.equal(p.points, 70);
});

test("unreadable or unknown saved data falls back to empty progress", () => {
  assert.deepEqual(parseProgress(null), emptyProgress);
  assert.deepEqual(parseProgress("not json"), emptyProgress);
  assert.deepEqual(parseProgress('{"version":99,"points":500}'), emptyProgress);
  const saved = applyLessonResult(emptyProgress, result("2026-11-27"));
  assert.deepEqual(parseProgress(JSON.stringify(saved)), saved);
});
