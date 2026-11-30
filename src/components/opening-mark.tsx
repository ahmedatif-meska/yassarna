import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, type CSSAnimationKeyframes } from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import { useTheme } from '@/theme/use-theme';

/**
 * The opening logo animation from Main.dc.html (~3s): the stand rises, the
 * closed book opens, then the saffron light rises out of it with a fading
 * glow. Each SVG layer is drawn on its own full 240×240 canvas so the CSS
 * transform origins (given in viewBox units) map 1:1 onto the layer's view.
 * `animate={false}` (reduced motion) shows the final state.
 */
const VIEWBOX = 240;

const easeRise = cubicBezier(0.2, 0.7, 0.2, 1);
const easeOpen = cubicBezier(0.3, 1.25, 0.5, 1);
const easeLight = cubicBezier(0.2, 0.8, 0.3, 1.15);

export function OpeningMark({ size, animate }: { size: number; animate: boolean }) {
  const { c } = useTheme();
  const k = size / VIEWBOX;
  const origin = (x: number, y: number) => ({ transformOrigin: [x * k, y * k, 0] }) as ViewStyle;

  const standIn: CSSAnimationKeyframes = {
    from: { opacity: 0, transform: [{ translateY: 14 * k }, { scale: 0.92 }] },
    to: { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
  };
  const openLeft: CSSAnimationKeyframes = {
    from: { transform: [{ rotate: '80deg' }] },
    to: { transform: [{ rotate: '0deg' }] },
  };
  const openRight: CSSAnimationKeyframes = {
    from: { transform: [{ rotate: '-80deg' }] },
    to: { transform: [{ rotate: '0deg' }] },
  };
  const lightRise: CSSAnimationKeyframes = {
    '0%': { opacity: 0, transform: [{ translateY: 62 * k }, { scale: 0.25 }] },
    '15%': { opacity: 0, transform: [{ translateY: 54 * k }, { scale: 0.3 }] },
    '100%': { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
  };
  const haloFade: CSSAnimationKeyframes = {
    '0%': { opacity: 0.55, transform: [{ scale: 0.9 }] },
    '100%': { opacity: 0, transform: [{ scale: 2.3 }] },
  };

  const layer = (children: React.ReactNode) => (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}>
      {children}
    </Svg>
  );

  return (
    <View style={{ width: size, height: size }} accessibilityRole="image" accessibilityLabel="شعار يسّرنا">
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          origin(120, 119),
          animate && {
            animationName: openLeft,
            animationDuration: '0.9s',
            animationDelay: '0.6s',
            animationTimingFunction: easeOpen,
            animationFillMode: 'both',
          },
        ]}>
        {layer(<Path d="M15 89 Q60 62 120 86 L120 119 Q65 95 15 121 Z" fill={c.sage} />)}
      </Animated.View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          origin(120, 119),
          animate && {
            animationName: openRight,
            animationDuration: '0.9s',
            animationDelay: '0.6s',
            animationTimingFunction: easeOpen,
            animationFillMode: 'both',
          },
        ]}>
        {layer(<Path d="M225 89 Q180 62 120 86 L120 119 Q175 95 225 121 Z" fill={c.onBrand} />)}
      </Animated.View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          origin(120, 225),
          animate && {
            animationName: standIn,
            animationDuration: '0.6s',
            animationTimingFunction: easeRise,
            animationFillMode: 'both',
          },
        ]}>
        {layer(
          <G stroke={c.onBrand} strokeWidth={28} strokeLinecap="round" fill="none">
            <Path d="M64 113 L178 211" />
            <Path d="M178 113 L64 211" />
          </G>,
        )}
      </Animated.View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          origin(120, 41),
          animate
            ? {
                opacity: 0,
                animationName: haloFade,
                animationDuration: '1.1s',
                animationDelay: '2s',
                animationTimingFunction: 'ease-out',
                animationFillMode: 'forwards',
              }
            : { opacity: 0 },
        ]}>
        {layer(<Path d="M120 8 L153 41 L120 74 L87 41 Z" fill={c.accent} />)}
      </Animated.View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          origin(120, 41),
          animate && {
            opacity: 0,
            animationName: lightRise,
            animationDuration: '0.8s',
            animationDelay: '1.6s',
            animationTimingFunction: easeLight,
            animationFillMode: 'forwards',
          },
        ]}>
        {layer(<Path d="M120 16 L145 41 L120 66 L95 41 Z" fill={c.accent} />)}
      </Animated.View>
    </View>
  );
}

/** The "op-in" entrance for the wordmark, verse and button: fade up 12px in 0.6s. */
export function fadeUp(animate: boolean, delaySeconds: number) {
  if (!animate) return undefined;
  const keyframes: CSSAnimationKeyframes = {
    from: { opacity: 0, transform: [{ translateY: 12 }] },
    to: { opacity: 1, transform: [{ translateY: 0 }] },
  };
  return {
    animationName: keyframes,
    animationDuration: '0.6s' as const,
    animationDelay: `${delaySeconds}s` as const,
    animationTimingFunction: easeRise,
    animationFillMode: 'both' as const,
  };
}
