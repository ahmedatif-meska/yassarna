import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { ActionBar } from '@/components/action-bar';
import { Brandbar } from '@/components/brandbar';
import { Button } from '@/components/button';
import { Hoopoe } from '@/components/hoopoe';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, radius, space, type } from '@/theme/tokens';

const FEATURES: { icon: IconName; text: string }[] = [
  { icon: 'book', text: 'دروس قصيرة من كل سور جزء عمّ' },
  { icon: 'check', text: 'تصحيح يشرح لك المعنى، لا يعاقبك' },
  { icon: 'rotateCcw', text: 'مراجعة في الوقت المناسب لتثبت الكلمات' },
];

/**
 * 03 Welcome (Welcome.dc.html). ابدأ بدون حساب opens the first lesson; the
 * two account actions lead to screens that are not built yet, so for now
 * they only give press feedback.
 */
export default function Welcome() {
  const { c } = useTheme();
  const router = useRouter();
  const animate = !useReducedMotion();

  return (
    <Screen>
      <StatusBar style="auto" />
      <View style={styles.body}>
        <Brandbar />
        <View style={styles.center}>
          <View style={[styles.disc, { backgroundColor: c.mascotGround }]}>
            <Hoopoe width={layout.birdWidth} initialState="talking" animate={animate} />
          </View>
          <View style={styles.texts}>
            <Text style={[styles.title, { color: c.ink }]} accessibilityRole="header">
              افهم ما تقرأ
            </Text>
            <Text style={[styles.lead, { color: c.inkMuted }]}>
              تعلّم معاني كلمات جزء عمّ، في آياتها.
            </Text>
          </View>
          <View style={styles.feats}>
            {FEATURES.map((f) => (
              <View key={f.text} style={styles.feat}>
                <View style={[styles.featIcon, { backgroundColor: c.surfaceTint }]}>
                  <Icon name={f.icon} color={c.teal} size={layout.featGlyph} />
                </View>
                <Text style={[styles.featText, { color: c.ink }]}>{f.text}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
      <ActionBar>
        <Button label="ابدأ بدون حساب" variant="primary" onPress={() => router.push('/lesson/preview')} />
        <Button label="إنشاء حساب" variant="secondary" />
        <Button label="لديّ حساب بالفعل" variant="tertiary" />
      </ActionBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    gap: space[4],
    paddingTop: space[2],
    paddingHorizontal: space[5],
    paddingBottom: space[4],
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: layout.welcomeCenterGap,
  },
  disc: {
    width: layout.birdDisc,
    height: layout.birdDisc,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  texts: { gap: layout.welcomeTextGap, alignItems: 'center' },
  title: { ...type.titleLg, textAlign: 'center' },
  lead: { ...type.body, textAlign: 'center' },
  feats: { gap: space[3], alignSelf: 'stretch', marginTop: layout.featsTop },
  feat: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  featIcon: {
    width: layout.featIcon,
    height: layout.featIcon,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featText: { ...type.body, flex: 1, textAlign: dir.textStart },
});
