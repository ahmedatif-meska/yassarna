import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { HoopoeBubble } from '@/components/hoopoe-bubble';
import { MatchTile, type MatchTileState } from '@/components/match-tile';
import { RewardChip } from '@/components/reward-chip';
import type { LessonStep } from '@/content/lessons/types';
import { getWord } from '@/content/quran';
import { copy } from '@/lesson/copy';
import { continueLabel, lessonWord, stepStyles, type StepProps } from '@/lesson/steps/shared';
import { layout, motion, space } from '@/theme/tokens';

/**
 * Matching (canvas 16, 27): tap a word, then its meaning (or the other way
 * round). A wrong pair nudges and clears; it is not a missed word. The
 * meanings column is the words' order rotated by half, so no pair lines up.
 */
export function MatchStep({
  lesson,
  step,
  result,
  points,
  isLast,
  onComplete,
  onNext,
}: StepProps<Extract<LessonStep, { type: 'match' }>>) {
  const [word, setWord] = useState<string | null>(null);
  const [meaning, setMeaning] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [mismatch, setMismatch] = useState<{ word: string; meaning: string } | null>(null);
  const done = result != null;

  const half = Math.floor(step.words.length / 2);
  const meaningOrder = [...step.words.slice(half), ...step.words.slice(0, half)];
  const meaningText = (location: string) => {
    const w = lessonWord(lesson, location);
    return w.shortMeaning ?? w.meaning;
  };

  // Each tile is identified by the word occurrence it belongs to.
  const pick = (pickedWord: string | null, pickedMeaning: string | null) => {
    if (pickedWord == null || pickedMeaning == null) {
      setWord(pickedWord);
      setMeaning(pickedMeaning);
      return;
    }
    setWord(null);
    setMeaning(null);
    if (pickedWord === pickedMeaning) {
      const next = [...matched, pickedWord];
      setMatched(next);
      if (next.length === step.words.length) onComplete();
    } else {
      const pair = { word: pickedWord, meaning: pickedMeaning };
      setMismatch(pair);
      setTimeout(() => setMismatch((m) => (m === pair ? null : m)), motion.nudge * 2 + motion.state);
    }
  };

  const stateOf = (location: string, side: 'word' | 'meaning'): MatchTileState => {
    if (matched.includes(location)) return 'matched';
    if (mismatch?.[side] === location) return 'mismatch';
    return (side === 'word' ? word : meaning) === location ? 'selected' : 'default';
  };

  return (
    <>
      <View style={[stepStyles.body, stepStyles.gapWide]}>
        <HoopoeBubble
          message={done ? copy.match.done : copy.match.label}
          activityLabel={done ? copy.match.label : undefined}
          state={done ? 'happy' : 'talking'}
        />
        <View style={styles.grid}>
          <View style={styles.column}>
            {step.words.map((location) => (
              <MatchTile
                key={location}
                kind="word"
                label={getWord(location).text}
                state={stateOf(location, 'word')}
                onPress={done ? undefined : () => pick(location, meaning)}
              />
            ))}
          </View>
          <View style={styles.column}>
            {meaningOrder.map((location) => (
              <MatchTile
                key={location}
                kind="meaning"
                label={meaningText(location)}
                state={stateOf(location, 'meaning')}
                onPress={done ? undefined : () => pick(word, location)}
              />
            ))}
          </View>
        </View>
        {done && (
          <View style={stepStyles.center}>
            <RewardChip kind="earned" value={points} />
          </View>
        )}
      </View>
      <ActionBar>
        <Button
          label={continueLabel(isLast)}
          variant="primary"
          showArrow
          disabled={!done}
          onPress={onNext}
        />
      </ActionBar>
    </>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: space[3], marginTop: layout.matchTop },
  column: { flex: 1, gap: space[3] },
});
