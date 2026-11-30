import * as Haptics from 'expo-haptics';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/icon';
import { useTheme } from '@/theme/use-theme';
import { layout, motion, radius, size, space, type } from '@/theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'success' | 'danger';

/**
 * Design-system Button: a raised face on a darker edge (size-edge) that
 * presses down onto it in 80ms with a light haptic. Tertiary is a quiet text
 * button with a surface-tint pill while pressed. `success` and `danger` are
 * only for the continue button inside the FeedbackSheet. Disabled is flat and
 * already "pressed": track face, no edge, muted label.
 */
export function Button({
  label,
  variant,
  onPress,
  disabled = false,
  size: buttonSize = 'md',
  showArrow = false,
  leadingIcon,
  leading,
  trailing,
  style,
}: {
  label: string;
  variant: ButtonVariant;
  onPress?: () => void;
  disabled?: boolean;
  /** 'sm' is the compact button inside a card (40 tall, as wide as its label). */
  size?: 'md' | 'sm';
  /** Forward arrow after the label, for actions that move on. */
  showArrow?: boolean;
  /** Icon before the label (at the reading start), in the label's colour. */
  leadingIcon?: IconName;
  leading?: ReactNode;
  trailing?: ReactNode;
  style?: ViewStyle;
}) {
  const { c } = useTheme();
  const [pressed, setPressed] = useState(false);

  const palette = disabled
    ? { face: c.track, edge: 'transparent', text: c.inkMuted, rim: undefined }
    : {
        primary: { face: c.primary, edge: c.primaryEdge, text: c.onPrimary, rim: undefined },
        secondary: { face: c.surface, edge: c.edgeNeutral, text: c.primary, rim: c.edgeNeutral },
        accent: { face: c.accent, edge: c.accentEdge, text: c.onAccent, rim: undefined },
        success: { face: c.success, edge: c.successEdge, text: c.onSuccess, rim: undefined },
        danger: { face: c.danger, edge: c.dangerEdge, text: c.onDanger, rim: undefined },
        tertiary: { face: 'transparent', edge: 'transparent', text: c.primary, rim: undefined },
      }[variant];

  const handlePressIn = () => {
    setPressed(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };
  const glyph = (name: IconName) => (
    <Icon name={name} color={palette.text} size={layout.buttonGlyph} strokeWidth={2.5} />
  );

  if (variant === 'tertiary') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={() => setPressed(false)}
        style={[
          styles.tertiary,
          { backgroundColor: pressed ? c.surfaceTint : 'transparent' },
          style,
        ]}>
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      </Pressable>
    );
  }

  const down = disabled || pressed;
  const small = buttonSize === 'sm';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={() => setPressed(false)}
      style={[styles.wrap, small && styles.wrapSm, style]}>
      <View style={[styles.edge, small && styles.edgeSm, { backgroundColor: palette.edge }]} />
      <Animated.View
        style={[
          styles.face,
          small && styles.faceSm,
          {
            backgroundColor: palette.face,
            borderColor: palette.rim ?? palette.face,
            transform: [{ translateY: down ? size.edge : 0 }],
            transitionProperty: 'transform',
            transitionDuration: motion.press,
            transitionTimingFunction: 'ease-out',
          },
        ]}>
        {leadingIcon != null && glyph(leadingIcon)}
        {leading}
        <Text style={[styles.label, small && styles.labelSm, { color: palette.text }]}>{label}</Text>
        {trailing}
        {showArrow && glyph('arrowForward')}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'stretch',
    height: size.control + size.edge,
  },
  edge: {
    position: 'absolute',
    top: size.edge,
    start: 0,
    end: 0,
    height: size.control,
    borderRadius: radius.lg,
  },
  face: {
    height: size.control,
    borderRadius: radius.lg,
    borderWidth: layout.langBorder,
    paddingHorizontal: space[6],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
  },
  label: {
    ...type.label,
    textAlign: 'center',
  },
  wrapSm: { alignSelf: 'auto', height: layout.buttonSmHeight + size.edge },
  edgeSm: { height: layout.buttonSmHeight },
  faceSm: { height: layout.buttonSmHeight, paddingHorizontal: layout.buttonSmPadH },
  labelSm: { ...type.labelSm },
  tertiary: {
    alignSelf: 'center',
    minHeight: size.touch,
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    justifyContent: 'center',
  },
});
