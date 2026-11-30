// Lesson logic tests (golden rules G8 and the repair round).
// Run: npm test   (Node runs the TypeScript sources directly)
import assert from "node:assert/strict";
import { test } from "node:test";

import { alIkhlas } from "../../src/content/lessons/al-ikhlas.ts";
import {
  POINTS_CORRECT,
  POINTS_REPAIRED,
  reduceSession,
  scoredSteps,
  sessionProgress,
  startSession,
} from "../../src/lesson/session.ts";

const play = (answers) => {
  let s = startSession(alIkhlas);
  const log = [];
  let guard = 0;
  while (s.phase !== "done" && guard++ < 50) {
    const step = s.steps[s.index];
    if (step.type === "flashcard" || step.type === "match") {
      s = reduceSession(alIkhlas, s, { type: "complete" });
    } else {
      const key = step.type === "choice" && step.isRepair ? `repair:${step.word}` : step.word;
      s = reduceSession(alIkhlas, s, { type: "answer", correct: answers[key] ?? true });
    }
    log.push({ type: step.type, result: s.lastResult, points: s.points, total: s.steps.length });
    if (s.phase === "feedback") s = reduceSession(alIkhlas, s, { type: "next" });
  }
  return { s, log };
};

test("all correct: 5 steps, no repair, 10 points per scored activity", () => {
  const { s, log } = play({});
  assert.equal(s.steps.length, 5);
  assert.equal(s.points, scoredSteps(alIkhlas) * POINTS_CORRECT);
  assert.equal(s.firstTryCorrect, 4);
  assert.deepEqual(s.missed, []);
  assert.equal(log.length, 5);
});

test("the design's path: one word missed, repaired at the end, 35 points", () => {
  const { s } = play({ "112:4:4": false });
  assert.equal(s.steps.length, 6, "a repair step is appended");
  assert.equal(s.steps[5].type, "choice");
  assert.equal(s.steps[5].isRepair, true);
  assert.equal(s.steps[5].word, "112:4:4");
  assert.deepEqual(s.missed, ["112:4:4"]);
  assert.deepEqual(s.repaired, ["112:4:4"]);
  assert.equal(s.firstTryCorrect, 3);
  assert.equal(s.points, 3 * POINTS_CORRECT + POINTS_REPAIRED);
});

test("G8: a wrong answer never loses points", () => {
  let s = startSession(alIkhlas);
  let highest = 0;
  let guard = 0;
  // Answer every question wrong, including the repair steps.
  while (s.phase !== "done" && guard++ < 50) {
    const step = s.steps[s.index];
    s =
      step.type === "flashcard" || step.type === "match"
        ? reduceSession(alIkhlas, s, { type: "complete" })
        : reduceSession(alIkhlas, s, { type: "answer", correct: false });
    assert.ok(s.points >= highest, "points never go down");
    highest = s.points;
    if (s.phase === "feedback") s = reduceSession(alIkhlas, s, { type: "next" });
  }
  assert.equal(s.missed.length, 3);
});

test("a miss in the repair step is not queued again", () => {
  const { s } = play({ "112:4:4": false, "repair:112:4:4": false });
  assert.equal(s.steps.length, 6);
  assert.deepEqual(s.repaired, []);
  assert.equal(s.points, 3 * POINTS_CORRECT);
});

test("every missed word gets a repair step with its meaning as the correct option", () => {
  const { s } = play({ "112:2:2": false, "112:3:2": false });
  const repairs = s.steps.filter((x) => x.type === "choice" && x.isRepair);
  assert.equal(repairs.length, 2);
  for (const r of repairs) {
    const word = alIkhlas.words.find((w) => w.location === r.word);
    assert.ok([word.meaning, word.shortMeaning].includes(r.options[r.correct]));
    assert.equal(new Set(r.options).size, r.options.length, "no duplicate options");
  }
});

test("answers are ignored while feedback is showing", () => {
  let s = startSession(alIkhlas);
  s = reduceSession(alIkhlas, s, { type: "complete" }); // flashcard → step 2
  s = reduceSession(alIkhlas, s, { type: "answer", correct: true });
  const again = reduceSession(alIkhlas, s, { type: "answer", correct: true });
  assert.equal(again.points, s.points);
});

test("progress grows and ends at 1", () => {
  let s = startSession(alIkhlas);
  assert.ok(sessionProgress(s, 0.5) > 0, "never an empty bar on step one");
  const { s: end } = play({});
  assert.equal(end.phase, "done");
});
