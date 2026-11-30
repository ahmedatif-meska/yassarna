import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';

import { AyahText } from '@/components/ayah-text';
import { Button } from '@/components/button';
import { Explanation } from '@/components/explanation';
import { Icon } from '@/components/icon';
import type { LessonExplanation } from '@/content/lessons/types';
import type { Ayah } from '@/content/quran';
import { useTheme } from '@/theme/use-theme';
import { layout, motion, radius, space, type } from '@/theme/tokens';

const fadeIn: CSSAnimationKeyframes = { from: { opacity: 0 }, to: { opacity: 1 } };

/**
 * Design-system Flashcard: the first meeting with a word. Front: the ayah
 * with the word highlighted and اكشف المعنى (tapping the card does the same).
 * Back: the word alone, its meaning, an Explanation, then تابع. The faces
 * swap with a 200ms fade (instantly with reduced motion).
 */
export function Flashcard({
  ayah,
  highlight,
  meaning,
  explanation,
  revealed,
  onReveal,
  onContinue,
}: {
  ayah: Ayah;
  /** Occurrence id (surah:ayah:position) of the taught word. */
  highlight: string;
  meaning: string;
  explanation: LessonExplanation;
  revealed: boolean;
  onReveal: () => void;
  onContinue: () => void;
}) {
  const { c } = useTheme();
  const animate = !useReducedMotion();
  const fade = animate && {
    animationName: fadeIn,
    animationDuration: motion.flip,
    animationTimingFunction: 'ease' as const,
  };
  const card = [
    styles.card,
    { backgroundColor: c.surfaceAyah, borderColor: c.lineAyah, boxShadow: c.shadowRaised },
  ];

  if (!revealed) {
    return (
      <Pressable style={[card, styles.front]} onPress={onReveal} accessible={false}>
        <Animated.View key="front" style={[styles.face, fade]}>
          <AyahText words={ayah.words} textStyle={type.quranHero} highlight={highlight} />
          <Text style={[styles.cue, { color: c.inkMuted }]}>فكّر في معناها قبل أن تكشفه</Text>
          <View style={styles.action}>
            <Button
              label="اكشف المعنى"
              variant="secondary"
              onPress={onReveal}
              leading={<Icon name="eye" color={c.primary} size={layout.buttonGlyph} strokeWidth={2.5} />}
            />
          </View>
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <View style={[card, styles.back]}>
      <Animated.View key="back" style={[styles.face, fade]}>
        <AyahText
          words={ayah.words.filter((w) => w.location === highlight)}
          textStyle={type.quranLg}
          highlight={highlight}
        />
        <Text style={[styles.meaning, { color: c.ink }]}>{meaning}</Text>
        <Explanation text={explanation.text} sourceName={explanation.sourceName} />
        <View style={styles.action}>
          <Button
            label="تابع"
            variant="primary"
            onPress={onContinue}
            trailing={
              <Icon name="arrowForward" color={c.onPrimary} size={layout.buttonGlyph} strokeWidth={2.5} />
            }
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: layout.flashMinHeight,
    borderWidth: layout.hairline,
    borderRadius: radius.xl,
    paddingHorizontal: space[5],
    paddingBottom: space[5],
  },
  front: { paddingTop: space[8] },
  back: { paddingTop: layout.flashBackTop },
  face: { flex: 1, alignItems: 'center', gap: space[3] },
  cue: { ...type.caption, textAlign: 'center' },
  meaning: { ...type.flashMeaning, textAlign: 'center' },
  action: { alignSelf: 'stretch', marginTop: 'auto' },
});
