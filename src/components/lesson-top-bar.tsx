import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { IconButton } from '@/components/icon-button';
import { arabicDigits } from '@/lib/format';
import { useTheme } from '@/theme/use-theme';
import { layout, motion, radius, size, space, type } from '@/theme/tokens';

/**
 * Design-system LessonTopBar: close, progress and position.
 * `progress` is 0–1; the bar never shows empty (a sliver on step one).
 */
export function LessonTopBar({
  current,
  total,
  progress,
  onClose,
}: {
  current: number;
  total: number;
  progress: number;
  onClose: () => void;
}) {
  const { c } = useTheme();
  const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <View style={styles.bar}>
      <IconButton icon="close" label="إغلاق الدرس" onPress={onClose} />
      <View
        style={[styles.track, { backgroundColor: c.track }]}
        accessibilityRole="progressbar"
        accessibilityLabel="التقدّم في الدرس"
        accessibilityValue={{ min: 0, max: 100, now: percent }}>
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: c.primary,
              width: `${percent}%`,
              transitionProperty: 'width',
              transitionDuration: motion.progress,
              transitionTimingFunction: 'ease',
            },
          ]}
        />
      </View>
      <Text style={[styles.count, { color: c.inkMuted }]}>
        {`${arabicDigits(current)} / ${arabicDigits(total)}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[2],
    minHeight: layout.topbarMinHeight,
  },
  track: {
    flex: 1,
    flexDirection: 'row',
    height: size.progress,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.full },
  count: { ...type.count, minWidth: layout.countMinWidth, textAlign: 'center' },
});
