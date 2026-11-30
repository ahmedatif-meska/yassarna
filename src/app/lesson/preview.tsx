import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { ActionBar } from '@/components/action-bar';
import { AyahCard } from '@/components/ayah-card';
import { AyahText } from '@/components/ayah-text';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { InfoList } from '@/components/info-list';
import { RecitationButton } from '@/components/recitation-button';
import { Screen } from '@/components/screen';
import { alIkhlas as lesson } from '@/content/lessons/al-ikhlas';
import { getAyah, getWord } from '@/content/quran';
import { ayahEnd } from '@/lib/format';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, radius, space, type } from '@/theme/tokens';

/** 21 Lesson preview (IkhPreview.dc.html): the surah, the words ahead, and ابدأ الدرس. */
export default function LessonPreview() {
  const { c } = useTheme();
  const router = useRouter();

  return (
    <Screen>
      <StatusBar style="auto" />
      <View style={styles.body}>
        <View style={styles.navrow}>
          <IconButton icon="chevronBack" label="رجوع" onPress={() => router.back()} />
          <RecitationButton label="استمع للسورة" state="unavailable" />
        </View>
        <View style={styles.titles}>
          <Text style={[styles.title, { color: c.ink }]} accessibilityRole="header">
            {lesson.title}
          </Text>
          <Text style={[styles.caption, { color: c.inkMuted }]}>{lesson.subtitle}</Text>
        </View>
        <AyahCard style={styles.ayat}>
          {lesson.ayahKeys.map((key) => {
            const ayah = getAyah(key);
            return (
              <AyahText
                key={key}
                words={ayah.words}
                textStyle={type.quranMd}
                suffix={ayahEnd(ayah.ayah)}
              />
            );
          })}
        </AyahCard>
        <View style={styles.wordsBlock}>
          <Text style={[styles.micro, { color: c.inkMuted }]}>الكلمات التي ستتعلّمها</Text>
          <View style={styles.chips}>
            {lesson.words.map((w) => (
              <View
                key={w.location}
                style={[styles.chip, { backgroundColor: c.surface, borderColor: c.line }]}>
                <Text style={[styles.chipText, { color: c.ink }]}>{getWord(w.location).text}</Text>
              </View>
            ))}
          </View>
        </View>
        <InfoList rows={lesson.info} />
      </View>
      <ActionBar>
        <Button
          label="ابدأ الدرس"
          variant="primary"
          onPress={() => router.push('/lesson/play')}
          trailing={
            <Icon name="arrowForward" color={c.onPrimary} size={layout.buttonGlyph} strokeWidth={2.5} />
          }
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
  navrow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: layout.navrowMinHeight,
    marginHorizontal: -space[3],
  },
  titles: { gap: layout.previewTitleGap },
  title: { ...type.titleLg, textAlign: dir.textStart },
  caption: { ...type.caption, textAlign: dir.textStart },
  ayat: {
    paddingTop: space[4],
    paddingHorizontal: space[4],
    paddingBottom: layout.previewAyahBottom,
  },
  wordsBlock: { gap: layout.previewChipsGap },
  micro: { ...type.micro, textAlign: dir.textStart },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], justifyContent: 'flex-start' },
  chip: {
    borderWidth: layout.hairline,
    borderRadius: radius.full,
    paddingHorizontal: space[3],
  },
  chipText: { ...type.wordChip, writingDirection: 'rtl' },
});
