import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { fadeUp, OpeningMark } from '@/components/opening-mark';
import { Screen } from '@/components/screen';
import { getAyah } from '@/content/quran';
import { completedLessons } from '@/progress/progress';
import { useProgress } from '@/progress/store';
import { useTheme } from '@/theme/use-theme';
import { layout, radius, space, type } from '@/theme/tokens';

const wordmark = require('@/assets/images/brand/yassarna-wordmark-on-dark.png');

/** 01 Opening (Main.dc.html): brand screen with the logo animation, wordmark, verse and ابدأ. */
export default function Opening() {
  const { c } = useTheme();
  const router = useRouter();
  const animate = !useReducedMotion();
  const [run, setRun] = useState(0);
  const verse = getAyah('54:17').text;
  // A learner who has already finished a lesson on this device goes straight to Home.
  const { progress } = useProgress();
  const returning = completedLessons(progress) > 0;

  return (
    <Screen brand>
      <StatusBar style="light" />
      <View key={run} style={styles.body}>
        <Pressable
          onPress={() => setRun((r) => r + 1)}
          accessibilityRole="button"
          accessibilityLabel="شعار يسّرنا — اضغط لإعادة الحركة"
          style={styles.replay}>
          <OpeningMark size={layout.openingMark} animate={animate} />
        </Pressable>
        <Animated.View style={fadeUp(animate, 1.9)}>
          <Image
            source={wordmark}
            style={styles.wordmark}
            contentFit="contain"
            accessibilityLabel="يَسَّرْنَا"
          />
        </Animated.View>
        <Animated.View style={[styles.verse, fadeUp(animate, 2.1)]}>
          <Text style={[styles.quran, { color: c.accent }]}>{`﴿ ${verse} ﴾`}</Text>
          <Text style={[styles.ref, { color: c.onBrandMuted }]}>القمر: ١٧</Text>
        </Animated.View>
        <Animated.View style={[styles.cta, fadeUp(animate, 1.9)]}>
          <Button
            label="ابدأ"
            variant="accent"
            style={styles.ctaButton}
            onPress={() => (returning ? router.replace('/home') : router.push('/language'))}
          />
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: layout.openingGap,
    paddingTop: space[2],
    paddingHorizontal: space[5],
    paddingBottom: layout.openingBottom,
  },
  replay: { borderRadius: radius.lg },
  wordmark: {
    width: layout.wordmarkWidth,
    height: layout.wordmarkWidth / layout.wordmarkRatio,
  },
  verse: { alignItems: 'center', gap: layout.openingVerseGap },
  quran: { ...type.quranOpening, textAlign: 'center', writingDirection: 'rtl' },
  ref: { ...type.caption, textAlign: 'center' },
  cta: { alignSelf: 'stretch', alignItems: 'center' },
  ctaButton: { alignSelf: 'center', width: '100%', maxWidth: layout.openingButtonMax },
});
