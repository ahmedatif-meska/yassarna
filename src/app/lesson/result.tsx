import { Redirect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { Hoopoe } from '@/components/hoopoe';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { StatTile } from '@/components/stat-tile';
import { alIkhlas as lesson } from '@/content/lessons/al-ikhlas';
import { arabicDigits } from '@/lib/format';
import { copy } from '@/lesson/copy';
import { useProgress } from '@/progress/store';
import { useTheme } from '@/theme/use-theme';
import { layout, radius, space, type } from '@/theme/tokens';

/**
 * 29 Lesson result without an account (GuestResult.dc.html). Every number is
 * read from the saved result. Saving by email is a later step, so that
 * button only gives press feedback for now.
 */
export default function LessonResult() {
  const { c } = useTheme();
  const router = useRouter();
  const animate = !useReducedMotion();
  const { progress, hydrated } = useProgress();
  const result = progress.lastResult;

  if (!hydrated) return <Screen>{null}</Screen>;
  if (!result) return <Redirect href="/" />;

  const r = copy.result;
  return (
    <Screen>
      <StatusBar style="auto" />
      <View style={styles.body}>
        <View style={styles.head}>
          <View style={[styles.disc, { backgroundColor: c.mascotGround }]}>
            <Hoopoe width={layout.birdWidth} initialState="celebrate" animate={animate} />
          </View>
          <View style={styles.titles}>
            <Text style={[styles.title, { color: c.ink }]} accessibilityRole="header">
              {r.title}
            </Text>
            <Text style={[styles.caption, { color: c.inkMuted }]}>
              {`${lesson.surahName} · ${arabicDigits(result.words.length)} ${r.wordsLearned}`}
            </Text>
          </View>
        </View>
        <View style={styles.stats}>
          <StatTile
            value={`${arabicDigits(result.firstTryCorrect)} ${r.of} ${arabicDigits(result.scored)}`}
            label={r.firstTryLabel}
          />
          <StatTile value={arabicDigits(result.repaired)} label={r.repairedLabel} />
          <StatTile value={`⁦+${arabicDigits(result.points)}⁩`} label={r.pointsLabel} tone="reward" />
        </View>
        <Notice tone="notice" icon="phone" title={r.deviceOnlyTitle} body={r.deviceOnlyBody} />
      </View>
      <ActionBar>
        <Button label={r.saveByEmail} variant="primary" leadingIcon="mail" />
        <Button
          label={r.continueOnDevice}
          variant="secondary"
          onPress={() => {
            // Home becomes the bottom of the stack: back never re-enters the finished lesson.
            if (router.canDismiss()) router.dismissAll();
            router.replace('/home');
          }}
        />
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
  head: { alignItems: 'center', gap: layout.resultGap, paddingTop: layout.resultTop },
  disc: {
    width: layout.birdDisc,
    height: layout.birdDisc,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { gap: layout.resultTitleGap, alignItems: 'center' },
  title: { ...type.titleLg, textAlign: 'center' },
  caption: { ...type.caption, textAlign: 'center' },
  stats: { flexDirection: 'row', gap: space[2] },
});
