import { Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Hoopoe } from '@/components/hoopoe';
import { Icon } from '@/components/icon';
import { RewardChip } from '@/components/reward-chip';
import { Screen } from '@/components/screen';
import { home } from '@/content/home';
import { arabicDigits } from '@/lib/format';
import { completedLessons, currentStreak, dayKey, wordsDueTomorrow } from '@/progress/progress';
import { dismissSaveCard, useProgress } from '@/progress/store';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, radius, size, space, type } from '@/theme/tokens';

/**
 * 33 Home without an account (GuestHome.dc.html). Numbers come from the
 * progress saved on this device. Not built yet, so these only give press
 * feedback: saving by email, the next lesson (Al-Falaq) and the other tabs.
 */
export default function Home() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const animate = !useReducedMotion();
  const { progress, hydrated } = useProgress();

  if (!hydrated) return <Screen>{null}</Screen>;
  const done = completedLessons(progress);
  if (done === 0) return <Redirect href="/" />;

  const today = dayKey(new Date());
  const dueTomorrow = wordsDueTomorrow(progress, today);
  const surahs = home.path.surahs;
  const nextIndex = surahs.findIndex((s) => !(s.lessonId && progress.lessons[s.lessonId]));

  return (
    <Screen>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.hello}>
          <View style={styles.helloStart}>
            <View style={[styles.birdDisc, { backgroundColor: c.mascotGround }]}>
              <Hoopoe width={layout.hoopoeSmWidth} animate={animate} />
            </View>
            <View>
              <Text style={[styles.heading, { color: c.ink }]} accessibilityRole="header">
                {home.greeting}
              </Text>
              <Text style={[styles.caption, { color: c.inkMuted }]}>
                {`${home.juzName} · ${arabicDigits(done)} ${home.of} ${arabicDigits(home.juzSurahCount)} ${home.surahUnit}`}
              </Text>
            </View>
          </View>
          <View style={styles.chips}>
            <RewardChip kind="streak" value={currentStreak(progress, today)} />
            <RewardChip kind="points" value={progress.points} />
          </View>
        </View>

        {!progress.saveCardDismissed && (
          <View style={[styles.saveCard, { backgroundColor: c.notice }]}>
            <View style={[styles.saveIcon, { backgroundColor: c.surface }]}>
              <Icon name="mail" color={c.teal} size={layout.featGlyph} />
            </View>
            <View style={styles.fill}>
              <Text style={[styles.saveTitle, { color: c.ink }]}>{home.save.title}</Text>
              <Text style={[styles.saveBody, { color: c.inkMuted }]}>{home.save.body}</Text>
            </View>
            <Button label={home.save.action} variant="primary" size="sm" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={home.save.dismiss}
              onPress={dismissSaveCard}
              hitSlop={space[1]}
              style={styles.dismiss}>
              <Icon name="close" color={c.inkMuted} size={layout.saveDismissGlyph} />
            </Pressable>
          </View>
        )}

        <View style={[styles.hero, { backgroundColor: c.surfaceBrand }]}>
          <View style={[styles.diamond, { backgroundColor: c.accent }]} />
          <View style={[styles.diamondSm, { backgroundColor: c.accent }]} />
          <Text style={[styles.eyebrow, { color: c.accent }]}>{home.nextLesson.eyebrow}</Text>
          <Text style={[styles.heroTitle, { color: c.onBrand }]}>{home.nextLesson.title}</Text>
          <Text style={[styles.heroMeta, { color: c.onBrandMuted }]}>{home.nextLesson.meta}</Text>
          <Button label={home.nextLesson.action} variant="accent" showArrow style={styles.heroButton} />
        </View>

        <View style={[styles.card, styles.reviewCard, { backgroundColor: c.surface, borderColor: c.line }]} accessible>
          <View style={[styles.reviewIcon, { backgroundColor: c.surfaceTint }]}>
            <Icon name="rotateCcw" color={c.teal} size={layout.featGlyph} />
          </View>
          <View style={styles.fill}>
            <Text style={[styles.cardHeading, { color: c.ink }]}>{home.review.title}</Text>
            <Text style={[styles.caption, { color: c.inkMuted }]}>
              {dueTomorrow > 0
                ? `${home.review.noneDue} · ${arabicDigits(dueTomorrow)} ${home.review.wordsUnit} ${home.review.returnTomorrow}`
                : home.review.noneDue}
            </Text>
          </View>
        </View>

        <View style={styles.pathBlock}>
          <Text style={[styles.sectionHeading, { color: c.ink }]} accessibilityRole="header">
            {home.path.title}
          </Text>
          <View style={styles.path}>
            {surahs.map((s, i) => {
              const isDone = i < nextIndex || nextIndex === -1;
              const isNext = i === nextIndex;
              const sub = isDone ? home.path.done : isNext ? home.path.next : `${arabicDigits(s.ayat)} ${home.path.ayatUnit}`;
              const dot = isDone
                ? { bg: c.successSoft, border: c.successLine }
                : isNext
                  ? { bg: c.accent, border: c.accentEdge }
                  : { bg: c.surface, border: c.edgeNeutral };
              return (
                <View key={s.number} style={styles.node} accessible accessibilityLabel={`${s.name}، ${sub}`}>
                  <View style={[styles.nodeDot, { backgroundColor: dot.bg, borderColor: dot.border }]}>
                    {isDone ? (
                      <Icon name="check" color={c.success} />
                    ) : (
                      <Text style={[styles.nodeNumber, { color: isNext ? c.onAccent : c.inkMuted }]}>
                        {arabicDigits(s.number)}
                      </Text>
                    )}
                  </View>
                  <Text style={[styles.nodeName, { color: c.ink }]}>{s.name}</Text>
                  <Text style={[styles.nodeSub, { color: c.inkMuted }]}>{sub}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View
        accessibilityRole="tablist"
        accessibilityLabel={home.tabs.label}
        style={[
          styles.tabbar,
          {
            backgroundColor: c.surface,
            borderTopColor: c.line,
            paddingBottom: Math.max(insets.bottom, layout.tabbarPadTop),
          },
        ]}>
        {home.tabs.items.map((tab) => {
          const active = tab.key === 'home';
          const color = active ? c.primary : c.inkMuted;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: active }}
              style={styles.tab}>
              <Icon name={tab.icon} color={color} />
              <Text style={[styles.tabLabel, { color }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: layout.homeGap,
    paddingTop: space[2],
    paddingHorizontal: space[5],
    paddingBottom: space[4],
  },
  fill: { flex: 1 },
  hello: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    minHeight: size.touch,
  },
  helloStart: { flexDirection: 'row', alignItems: 'center', gap: layout.helloGap, flexShrink: 1 },
  birdDisc: {
    width: size.hoopoe,
    height: size.hoopoe,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: { ...type.heading, textAlign: dir.textStart },
  caption: { ...type.caption, textAlign: dir.textStart },
  chips: { flexDirection: 'row', gap: layout.helloChipsGap },
  card: { borderWidth: layout.hairline, borderRadius: radius.lg, padding: space[4] },
  saveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    borderRadius: radius.lg,
    paddingVertical: space[3],
    paddingStart: space[3],
    paddingEnd: layout.saveCardPadEnd,
  },
  saveIcon: {
    width: layout.featIcon,
    height: layout.featIcon,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveTitle: { ...type.saveHeading, textAlign: dir.textStart },
  saveBody: { ...type.langSub, textAlign: dir.textStart },
  dismiss: {
    width: layout.saveDismiss,
    height: layout.saveDismiss,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    borderRadius: layout.heroRadius,
    padding: space[5],
    gap: space[3],
    overflow: 'hidden',
  },
  diamond: {
    position: 'absolute',
    width: layout.heroDiamond,
    height: layout.heroDiamond,
    end: layout.heroDiamondOffset,
    top: layout.heroDiamondOffset,
    borderRadius: layout.heroDiamondRadius,
    opacity: 0.9,
    transform: [{ rotate: '45deg' }],
  },
  diamondSm: {
    position: 'absolute',
    width: layout.heroDiamondSm,
    height: layout.heroDiamondSm,
    end: layout.heroDiamondSmStart,
    top: layout.heroDiamondSmTop,
    borderRadius: layout.heroDiamondSmRadius,
    opacity: 0.7,
    transform: [{ rotate: '45deg' }],
  },
  eyebrow: { ...type.micro, textAlign: dir.textStart },
  heroTitle: { ...type.heroTitle, textAlign: dir.textStart },
  heroMeta: { ...type.caption, textAlign: dir.textStart },
  heroButton: { marginTop: layout.heroButtonTop },
  reviewCard: { flexDirection: 'row', alignItems: 'center', gap: layout.reviewGap },
  reviewIcon: {
    width: layout.reviewIcon,
    height: layout.reviewIcon,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeading: { ...type.cardHeading, textAlign: dir.textStart },
  pathBlock: { gap: space[2] },
  sectionHeading: { ...type.sectionHeading, textAlign: dir.textStart },
  path: {
    flexDirection: 'row',
    gap: space[3],
    overflow: 'hidden',
    paddingTop: layout.pathPadTop,
    paddingBottom: space[2],
  },
  node: { width: layout.nodeWidth, alignItems: 'center', gap: layout.nodeGap },
  nodeDot: {
    width: layout.nodeDot,
    height: layout.nodeDot,
    borderRadius: radius.full,
    borderWidth: layout.optionBorder,
    borderBottomWidth: layout.optionEdge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeNumber: { ...type.nodeDot },
  nodeName: { ...type.nodeName, textAlign: 'center' },
  nodeSub: { ...type.nodeSub, textAlign: 'center' },
  tabbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: layout.hairline,
    paddingTop: layout.tabbarPadTop,
    paddingHorizontal: space[2],
  },
  tab: {
    minWidth: layout.tabMinWidth,
    minHeight: size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    gap: layout.tabGap,
  },
  tabLabel: { ...type.tab },
});
