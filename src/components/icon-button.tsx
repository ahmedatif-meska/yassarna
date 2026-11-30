import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { useTheme } from '@/theme/use-theme';
import { radius, size } from '@/theme/tokens';

/** Icon-only button (close, back): teal icon in a 48px touch target. */
export function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  /** Read by screen readers; required because there is no visible text. */
  label: string;
  onPress: () => void;
}) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: c.surfaceTint }]}>
      <Icon name={icon} color={c.teal} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: size.touch,
    height: size.touch,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
