import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, type CSSAnimationKeyframes } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { useTheme } from '@/theme/use-theme';

/**
 * The animated hoopoe from the design system (Hoopoe component, bundle.css).
 * Layers, origins and keyframes copied from the spec, in the 120×115 artwork.
 * Each layer is a full-canvas view so the origins map 1:1; nested views
 * compose like the SVG groups (all > body / head > crest, beak, eye).
 *
 * `initialState` is the reaction to play when the bird appears: `talking`
 * (a new instruction), `happy` (correct answer) or `thinking` (wrong answer:
 * a kind head tilt, no shaking, no red). A reaction plays once, then the bird
 * returns to its tiny `idle` loop. Give the component a new `key` to play a
 * new reaction. Reduced motion: a still pose per state.
 */
const VB_W = 120;
const VB_H = 115;

const breathe: CSSAnimationKeyframes = { to: { transform: [{ scaleX: 1.01 }, { scaleY: 1.04 }] } };
const sway: CSSAnimationKeyframes = {
  from: { transform: [{ rotate: '-4deg' }, { scale: 1 }] },
  to: { transform: [{ rotate: '4deg' }, { scale: 1 }] },
};
const blink: CSSAnimationKeyframes = {
  '0%': { transform: [{ scaleY: 1 }] },
  '91%': { transform: [{ scaleY: 1 }] },
  '94%': { transform: [{ scaleY: 0.1 }] },
  '97%': { transform: [{ scaleY: 1 }] },
  '100%': { transform: [{ scaleY: 1 }] },
};
const flick: CSSAnimationKeyframes = {
  '0%': { transform: [{ rotate: '0deg' }] },
  '80%': { transform: [{ rotate: '0deg' }] },
  '86%': { transform: [{ rotate: '-12deg' }] },
  '92%': { transform: [{ rotate: '4deg' }] },
  '100%': { transform: [{ rotate: '0deg' }] },
};
const nodFrames = (big: string, small: string): CSSAnimationKeyframes => ({
  '0%': { transform: [{ rotate: '0deg' }] },
  '8%': { transform: [{ rotate: big }] },
  '15%': { transform: [{ rotate: small }] },
  '22%': { transform: [{ rotate: big }] },
  '29%': { transform: [{ rotate: small }] },
  '36%': { transform: [{ rotate: big }] },
  '45%': { transform: [{ rotate: '0deg' }] },
  '100%': { transform: [{ rotate: '0deg' }] },
});
const nod = nodFrames('4deg', '-1deg');
const beak = nodFrames('14deg', '2deg');

// happy: the crest fans open; thinking: it folds back.
const crestFrame = (rotate: string, scale: number) => ({ transform: [{ rotate }, { scale }] });
const fan: CSSAnimationKeyframes = {
  '0%': crestFrame('0deg', 1),
  '8%': crestFrame('0deg', 1),
  '22%': crestFrame('-10deg', 1.22),
  '60%': crestFrame('-4deg', 1.1),
  '100%': crestFrame('0deg', 1),
};
const fold: CSSAnimationKeyframes = {
  '0%': crestFrame('0deg', 1),
  '18%': crestFrame('-18deg', 0.88),
  '78%': crestFrame('-18deg', 0.88),
  '100%': crestFrame('0deg', 1),
};
const eyeOff: CSSAnimationKeyframes = {
  '0%': { opacity: 1 },
  '12%': { opacity: 1 },
  '16%': { opacity: 0 },
  '70%': { opacity: 0 },
  '76%': { opacity: 1 },
  '100%': { opacity: 1 },
};
const eyeOn: CSSAnimationKeyframes = {
  '0%': { opacity: 0 },
  '12%': { opacity: 0 },
  '16%': { opacity: 1 },
  '70%': { opacity: 1 },
  '76%': { opacity: 0 },
  '100%': { opacity: 0 },
};
const hopEase = cubicBezier(0.3, 0.7, 0.4, 1);

export type HoopoeState = 'idle' | 'talking' | 'happy' | 'thinking' | 'celebrate';

/** celebrate: five saffron diamonds burst from the crest (offsets in artwork units, with their delays). */
const SPARKS = [
  { dx: -22, dy: -16, delay: 0 },
  { dx: -6, dy: -26, delay: 0.08 },
  { dx: 12, dy: -22, delay: 0.16 },
  { dx: -30, dy: 2, delay: 0.04 },
  { dx: 24, dy: -6, delay: 0.12 },
];

export function Hoopoe({
  width,
  initialState = 'idle',
  animate,
}: {
  width: number;
  initialState?: HoopoeState;
  animate: boolean;
}) {
  const { c } = useTheme();
  const [state, setState] = useState<HoopoeState>(initialState);
  const k = width / VB_W;
  const height = VB_H * k;
  const origin = (x: number, y: number) => ({ transformOrigin: [x * k, y * k, 0] }) as ViewStyle;
  const toIdle = () => setState('idle');

  const loop = (name: CSSAnimationKeyframes, seconds: number, extra: Record<string, unknown> = {}) =>
    animate
      ? {
          animationName: name,
          animationDuration: `${seconds}s` as const,
          animationIterationCount: 'infinite' as const,
          animationTimingFunction: 'ease-in-out' as const,
          ...extra,
        }
      : undefined;
  const once = (name: CSSAnimationKeyframes, seconds: number, extra: Record<string, unknown> = {}) =>
    animate
      ? {
          animationName: name,
          animationDuration: `${seconds}s` as const,
          animationTimingFunction: 'ease-in-out' as const,
          ...extra,
        }
      : undefined;

  const bob: CSSAnimationKeyframes = {
    to: { transform: [{ translateY: -1.2 * k }, { rotate: '-1.5deg' }] },
  };
  const tiltFrame = (rotate: string, x: number) => ({ transform: [{ rotate }, { translateX: x * k }] });
  const tilt: CSSAnimationKeyframes = {
    '0%': tiltFrame('0deg', 0),
    '18%': tiltFrame('-11deg', -1),
    '78%': tiltFrame('-11deg', -1),
    '100%': tiltFrame('0deg', 0),
  };
  const hopFrame = (y: number, sx: number, sy: number, rotate = '0deg') => ({
    transform: [{ translateY: y * k }, { rotate }, { scaleX: sx }, { scaleY: sy }],
  });
  const jump: CSSAnimationKeyframes = {
    '0%': hopFrame(0, 1, 1),
    '12%': hopFrame(0, 1.08, 0.88),
    '28%': hopFrame(-24, 0.95, 1.07, '-6deg'),
    '44%': hopFrame(0, 1, 1),
    '52%': hopFrame(0, 1.04, 0.95),
    '60%': hopFrame(0, 1, 1),
    '100%': hopFrame(0, 1, 1),
  };
  const sparkFrames = (dx: number, dy: number): CSSAnimationKeyframes => ({
    '0%': { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 0.2 }] },
    '20%': { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 0.2 }] },
    '32%': { opacity: 1 },
    '60%': { opacity: 0, transform: [{ translateX: dx * k }, { translateY: dy * k }, { scale: 1 }] },
    '100%': { opacity: 0, transform: [{ translateX: dx * k }, { translateY: dy * k }, { scale: 1 }] },
  });
  const joyful = state === 'happy' || state === 'celebrate';
  // Length of the joyful reactions: happy 2s, celebrate 2.4s (bundle.css).
  const joy = state === 'celebrate' ? 2.4 : 2;
  const hop: CSSAnimationKeyframes = {
    '0%': hopFrame(0, 1, 1),
    '10%': hopFrame(0, 1.06, 0.9),
    '22%': hopFrame(-16, 0.96, 1.06),
    '34%': hopFrame(0, 1, 1),
    '40%': hopFrame(0, 1.04, 0.94),
    '50%': hopFrame(-9, 1, 1),
    '60%': hopFrame(0, 1, 1),
    '100%': hopFrame(0, 1, 1),
  };

  const layer = (children: ReactNode) => (
    <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
      {children}
    </Svg>
  );
  const ink = c.hoopoeInk;
  const still = !animate;

  const headMotion = {
    idle: loop(bob, 3.2, { animationDirection: 'alternate' }),
    talking: once(nod, 2.4),
    happy: loop(bob, 3.2, { animationDirection: 'alternate' }),
    celebrate: loop(bob, 3.2, { animationDirection: 'alternate' }),
    thinking: once(tilt, 3),
  }[state];
  const crestMotion = {
    idle: loop(sway, 4.4, { animationDirection: 'alternate' }),
    talking: loop(sway, 4.4, { animationDirection: 'alternate' }),
    happy: once(fan, 2, { animationTimingFunction: 'ease-out' }),
    celebrate: once(fan, 2.4, { animationTimingFunction: 'ease-out' }),
    thinking: once(fold, 3),
  }[state];

  return (
    <View style={{ width, height }} accessibilityRole="image" accessibilityLabel="الهدهد">
      <Animated.View
        onCSSAnimationEnd={joyful ? toIdle : undefined}
        style={[
          StyleSheet.absoluteFill,
          origin(56, 104),
          joyful && once(state === 'celebrate' ? jump : hop, joy, { animationTimingFunction: hopEase }),
        ]}>
        {layer(
          <Path
            d="M52 92 L50.5 104 M61 92 L60 103"
            stroke={ink}
            strokeWidth={2.2}
            strokeLinecap="round"
            fill="none"
          />,
        )}
        <Animated.View
          style={[StyleSheet.absoluteFill, origin(35, 82), state === 'idle' && loop(flick, 5.4)]}>
          {layer(<Path d="M35 79 L21 79 L15 92 L36 86 Z" fill={ink} />)}
        </Animated.View>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            origin(56, 96),
            (state === 'idle' || state === 'talking') && loop(breathe, 3.2, { animationDirection: 'alternate' }),
          ]}>
          {layer(
            <>
              <Ellipse cx="56" cy="80" rx="24" ry="17" fill={c.hoopoeBody} />
              <Ellipse cx="65" cy="67" rx="9" ry="9" fill={c.hoopoeBody} />
              <Path d="M37 76 L60 70.5 L76 73 L63 81.5 L38 87.5 Z" fill={ink} />
              <Path
                d="M45.5 73.5 L43.5 86 M53 71.8 L51 84.5 M60.5 70.8 L58.8 82.5"
                stroke={c.hoopoeStripe}
                strokeWidth={1.6}
                strokeLinecap="round"
                fill="none"
              />
            </>,
          )}
        </Animated.View>
        <Animated.View
          onCSSAnimationEnd={state === 'talking' || state === 'thinking' ? toIdle : undefined}
          style={[
            StyleSheet.absoluteFill,
            origin(66, 66),
            headMotion,
            still && state === 'thinking' && { transform: [{ rotate: '-11deg' }] },
          ]}>
          <Animated.View style={[StyleSheet.absoluteFill, origin(68, 46), crestMotion]}>
            {layer(
              <>
                {['M68 46 L43 38', 'M68 46 L47 26', 'M68 46 L58 18', 'M68 46 L71 22'].map((d) => (
                  <Path
                    key={d}
                    d={d}
                    stroke={c.hoopoeCrest}
                    strokeWidth={3.6}
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                <Circle cx="43" cy="38" r="2.9" fill={ink} />
                <Circle cx="47" cy="26" r="2.9" fill={ink} />
                <Circle cx="58" cy="18" r="2.9" fill={ink} />
                <Circle cx="71" cy="22" r="2.9" fill={ink} />
              </>,
            )}
          </Animated.View>
          {layer(
            <>
              <Circle cx="71" cy="55" r="11.5" fill={c.hoopoeBody} />
              <Path d="M81 51.5 Q95 57 109 70 Q95 63 81 59.5 Z" fill={ink} />
            </>,
          )}
          <Animated.View
            style={[StyleSheet.absoluteFill, origin(81, 60), state === 'talking' && once(beak, 2.4)]}>
            {layer(<Path d="M81 59 Q93 63 104 69 L81 61.5 Z" fill={ink} />)}
          </Animated.View>
          {/* The eye: a dot that blinks; when happy it becomes a smiling arc. */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              joyful && (still ? styles.hidden : once(eyeOff, joy, { animationTimingFunction: 'linear' })),
            ]}>
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                origin(74.5, 53.5),
                loop(blink, 4.6, { animationTimingFunction: 'ease' }),
              ]}>
              {layer(<Circle cx="74.5" cy="53.5" r="2.4" fill={ink} />)}
            </Animated.View>
          </Animated.View>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.hidden,
              joyful && (still ? styles.shown : once(eyeOn, joy, { animationTimingFunction: 'linear' })),
            ]}>
            {layer(
              <Path
                d="M72 54.6 Q74.5 51.4 77 54.6"
                stroke={ink}
                strokeWidth={2.2}
                strokeLinecap="round"
                fill="none"
              />,
            )}
          </Animated.View>
        </Animated.View>
      </Animated.View>
      {state === 'celebrate' &&
        animate &&
        SPARKS.map((s) => (
          <Animated.View
            key={s.delay}
            style={[
              StyleSheet.absoluteFill,
              styles.hidden,
              origin(68.5, 29.5),
              {
                animationName: sparkFrames(s.dx, s.dy),
                animationDuration: '2.4s',
                animationDelay: `${s.delay}s`,
                animationTimingFunction: 'ease-out',
              },
            ]}>
            {layer(<Path d="M68.5 26 L72 29.5 L68.5 33 L65 29.5 Z" fill={c.hoopoeCrest} />)}
          </Animated.View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { opacity: 0 },
  shown: { opacity: 1 },
});
