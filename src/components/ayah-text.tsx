import { StyleSheet, Text, View, type TextStyle } from 'react-native';
import Animated, { cubicBezier, useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';

import type { QuranWord } from '@/content/quran';
import { useTheme } from '@/theme/use-theme';
import { layout, motion, radius } from '@/theme/tokens';

type QuranStyle = Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight'> & {
  fontSize: number;
  lineHeight: number;
};

const sweep: CSSAnimationKeyframes = { from: { width: '0%' }, to: { width: '100%' } };
const sweepEase = cubicBezier(0.2, 0.7, 0.2, 1);

/**
 * Quran words laid out right to left, one element per word, exactly as given
 * (text and marks come from the Tanzil import). A taught word is highlighted
 * by its occurrence id (`highlight` = surah:ayah:position), never by text: the
 * saffron sweeps in from the reading start; the glyphs themselves never move.
 */
export function AyahText({
  words,
  textStyle,
  highlight,
  suffix,
}: {
  words: QuranWord[];
  textStyle: QuranStyle;
  highlight?: string;
  /** Shown after the last word, e.g. the end-of-ayah sign. */
  suffix?: string;
}) {
  const { c } = useTheme();
  const animate = !useReducedMotion();
  const quran = [styles.word, textStyle];
  const gap = Math.round(textStyle.fontSize * layout.wordGapRatio);
  // The highlight covers the font's glyph box, which overflows the line box equally above and below.
  const overflow = (textStyle.fontSize * layout.quranBoxRatio - textStyle.lineHeight) / 2;

  return (
    <View style={[styles.line, { columnGap: gap }]} accessible accessibilityRole="text">
      {words.map((w) => {
        const text = [w.markBefore, w.text, w.markAfter].filter(Boolean).join(' ');
        if (w.location !== highlight) {
          return (
            <Text key={w.location} style={[quran, { color: c.ink }]}>
              {text}
            </Text>
          );
        }
        return (
          <View key={w.location} style={styles.highlighted} accessibilityLabel={`الكلمة المحددة: ${w.text}`}>
            <Animated.View
              style={[
                styles.fill,
                { backgroundColor: c.accent, top: -overflow, bottom: -overflow },
                animate && {
                  animationName: sweep,
                  animationDuration: motion.highlight,
                  animationDelay: motion.highlightDelay,
                  animationTimingFunction: sweepEase,
                  animationFillMode: 'both',
                },
              ]}
            />
            <Text style={[quran, { color: c.onAccent }]}>{text}</Text>
          </View>
        );
      })}
      {suffix != null && <Text style={[quran, { color: c.ink }]}>{suffix}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  word: { writingDirection: 'rtl', textAlign: 'center' },
  highlighted: { paddingHorizontal: layout.highlightPad, justifyContent: 'center' },
  fill: {
    position: 'absolute',
    start: 0,
    width: '100%',
    borderRadius: radius.sm,
  },
});
