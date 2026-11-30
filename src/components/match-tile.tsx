import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { useTheme } from '@/theme/use-theme';
import { layout, motion, radius, space, type } from '@/theme/tokens';

export type MatchTileState = 'default' | 'selected' | 'matched' | 'mismatch';

const nudge: CSSAnimationKeyframes = {
  '0%': { transform: [{ translateX: 0 }] },
  '25%': { transform: [{ translateX: layout.nudge }] },
  '75%': { transform: [{ translateX: -layout.nudge }] },
  '100%': { transform: [{ translateX: 0 }] },
};

/**
 * Design-system MatchTile: a raised tile holding a Quran word or a meaning.
 * Matched = success ground with a check. A mismatch nudges twice with a
 * danger border (a dashed border and no motion with reduced motion).
 */
export function MatchTile({
  label,
  kind,
  state = 'default',
  onPress,
}: {
  label: string;
  kind: 'word' | 'meaning';
  state?: MatchTileState;
  onPress?: () => void;
}) {
  const { c } = useTheme();
  const animate = !useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const locked = onPress == null || state === 'matched';
  const look = {
    default: { bg: c.surface, border: c.edgeNeutral },
    selected: { bg: c.surfaceTint, border: c.primary },
    matched: { bg: c.successSoft, border: c.successLine },
    mismatch: { bg: c.surface, border: c.dangerLine },
  }[state];
  const down = pressed && !locked;

  return (
    <Animated.View
      style={
        state === 'mismatch' && animate
          ? {
              animationName: nudge,
              animationDuration: motion.nudge,
              animationIterationCount: 2,
              animationTimingFunction: 'ease-in-out',
            }
          : undefined
      }>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: state === 'selected', disabled: locked }}
        disabled={locked}
        onPress={onPress}
        onPressIn={() => {
          setPressed(true);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }}
        onPressOut={() => setPressed(false)}
        style={[
          styles.tile,
          {
            backgroundColor: look.bg,
            borderColor: look.border,
            borderBottomWidth: down ? layout.optionBorder : layout.optionEdge,
            transform: [{ translateY: down ? layout.pressDepth : 0 }],
          },
          state === 'mismatch' && !animate && styles.dashed,
        ]}>
        {state === 'matched' && (
          <Icon name="check" color={c.success} size={layout.tileGlyph} strokeWidth={3} />
        )}
        <Text style={[kind === 'word' ? styles.word : styles.meaning, { color: c.ink }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    minHeight: layout.tileMinHeight,
    paddingVertical: space[2],
    paddingHorizontal: space[3],
    borderWidth: layout.optionBorder,
    borderRadius: radius.md,
  },
  dashed: { borderStyle: 'dashed' },
  word: { ...type.tileWord, writingDirection: 'rtl', textAlign: 'center' },
  meaning: { ...type.tile, textAlign: 'center', flexShrink: 1 },
});
