import { StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { useTheme } from '@/theme/use-theme';
import { layout, radius, space, type } from '@/theme/tokens';

/** Design-system Notice: icon, bold title, then one muted sentence. */
export function Notice({
  tone,
  icon,
  title,
  body,
  bodyDirection = 'rtl',
}: {
  tone: 'info' | 'notice';
  icon: IconName;
  title: string;
  body: string;
  bodyDirection?: 'rtl' | 'ltr';
}) {
  const { c } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="text"
      style={[styles.box, { backgroundColor: tone === 'info' ? c.surfaceTint : c.notice }]}>
      <View style={styles.glyph}>
        <Icon name={icon} color={c.ink} size={layout.noticeGlyph} />
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, { color: c.ink }]}>{title}</Text>
        <Text
          style={[
            styles.body,
            { color: c.inkMuted, writingDirection: bodyDirection },
            bodyDirection === 'ltr' && styles.ltr,
          ]}>
          {body}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: space[3],
    alignItems: 'flex-start',
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
  },
  glyph: { marginTop: layout.hairline },
  text: { flex: 1 },
  title: { ...type.noticeTitle, textAlign: 'auto' },
  body: { ...type.caption },
  ltr: { textAlign: 'left' },
});
