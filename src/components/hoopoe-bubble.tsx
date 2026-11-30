import { StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { Hoopoe, type HoopoeState } from '@/components/hoopoe';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, radius, size, space, type } from '@/theme/tokens';

/**
 * Design-system HoopoeBubble: the hoopoe in its disc with a speech bubble
 * beside it (never on the ayah card). `state` is the bird's state when the
 * bubble first appears.
 */
export function HoopoeBubble({
  message,
  activityLabel,
  state = 'idle',
}: {
  message: string;
  activityLabel?: string;
  state?: HoopoeState;
}) {
  const { c } = useTheme();
  const animate = !useReducedMotion();
  return (
    <View style={styles.row}>
      <View style={[styles.disc, { backgroundColor: c.mascotGround }]}>
        {/* A new message or reaction remounts the bird so its reaction plays once. */}
        <Hoopoe
          key={`${state}|${message}`}
          width={layout.hoopoeSmWidth}
          initialState={state}
          animate={animate}
        />
      </View>
      <View
        style={[
          styles.bubble,
          { backgroundColor: c.surface, borderColor: c.line, boxShadow: c.shadowCard },
        ]}>
        <View
          style={[
            styles.tail,
            { backgroundColor: c.surface, borderTopColor: c.line, borderStartColor: c.line },
          ]}
        />
        <Text style={[styles.message, { color: c.ink }]}>{message}</Text>
        {activityLabel != null && (
          <Text style={[styles.sub, { color: c.inkMuted }]}>{activityLabel}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3] },
  disc: {
    width: size.hoopoe,
    height: size.hoopoe,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  bubble: {
    flex: 1,
    borderWidth: layout.hairline,
    borderRadius: radius.md,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
  },
  tail: {
    position: 'absolute',
    start: layout.bubbleTailOffset,
    top: layout.bubbleTailTop,
    width: layout.bubbleTail,
    height: layout.bubbleTail,
    borderTopWidth: layout.hairline,
    borderStartWidth: layout.hairline,
    transform: [{ rotate: '45deg' }],
  },
  message: { ...type.bubbleMsg, textAlign: dir.textStart },
  sub: { ...type.bubbleSub, textAlign: dir.textStart, marginTop: layout.bubbleSubTop },
});
