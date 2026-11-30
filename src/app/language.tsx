import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ActionBar } from '@/components/action-bar';
import { Brandbar } from '@/components/brandbar';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { LanguageOption } from '@/components/language-option';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { useTheme } from '@/theme/use-theme';
import { dir, layout, space, type } from '@/theme/tokens';

/**
 * 02 Language (Language.dc.html). The English interface isn't ready, so
 * tapping English shows an approved "still in progress" notice and the app
 * stays Arabic.
 */
export default function Language() {
  const { c } = useTheme();
  const router = useRouter();
  const [englishTapped, setEnglishTapped] = useState(false);

  return (
    <Screen>
      <StatusBar style="auto" />
      <View style={styles.body}>
        <Brandbar />
        <View style={styles.titles}>
          <Text style={[styles.title, { color: c.ink }]} accessibilityRole="header">
            اختر لغة التطبيق
          </Text>
          <Text style={[styles.subtitle, { color: c.inkMuted }]}>Choose your app language</Text>
        </View>
        <View style={styles.options} accessibilityRole="radiogroup">
          <LanguageOption
            name="العربية"
            sub="القوائم والإرشادات"
            selected
            onPress={() => setEnglishTapped(false)}
          />
          <LanguageOption
            name="English"
            sub="Menus and help"
            latin
            selected={false}
            onPress={() => setEnglishTapped(true)}
          />
        </View>
        {englishTapped && (
          <Notice
            tone="notice"
            icon="info"
            title="الواجهة الإنجليزية قيد الإعداد"
            body="English is still in progress"
            bodyDirection="ltr"
          />
        )}
        <View style={styles.infoNotice}>
          <Notice
            tone="info"
            icon="book"
            title="الآيات ومعانيها بالعربية دائمًا"
            body="اللغة تغيّر القوائم والإرشادات فقط، ويمكنك تغييرها لاحقًا من الإعدادات."
          />
        </View>
      </View>
      <ActionBar>
        <Button
          label="متابعة"
          variant="primary"
          onPress={() => router.push('/welcome')}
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
    gap: space[5],
    paddingTop: space[2],
    paddingHorizontal: space[5],
    paddingBottom: space[4],
  },
  titles: { gap: layout.langTitleGap, marginTop: layout.langTitleTop },
  title: { ...type.titleLg, textAlign: dir.textStart },
  subtitle: { ...type.body, textAlign: 'left', writingDirection: 'ltr' },
  options: { gap: space[3] },
  infoNotice: { marginTop: layout.langNoticeTop },
});
