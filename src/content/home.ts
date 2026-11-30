/**
 * Home screen content and copy, from the design canvas (33 GuestHome).
 * The path and the next lesson are SAMPLE content: only Al-Ikhlas is built.
 * Don't add or reword strings without Ahmed's approval (golden rule G6).
 */
export const home = {
  greeting: 'أهلًا بك',
  juzName: 'جزء عمّ',
  /** Surahs in Juz Amma (78–114). */
  juzSurahCount: 37,
  of: 'من',
  surahUnit: 'سورة',

  save: {
    title: 'احفظ تقدّمك',
    body: 'محفوظ على هذا الجهاز فقط',
    action: 'احفظ',
    dismiss: 'إخفاء',
  },

  nextLesson: {
    eyebrow: 'درسك التالي',
    title: 'سورة الفلق',
    meta: '٥ آيات · كلمات مختارة · نحو ٤ دقائق',
    action: 'ابدأ الدرس',
  },

  review: {
    title: 'المراجعة',
    noneDue: 'لا كلمات مستحقة الآن',
    wordsUnit: 'كلمات',
    returnTomorrow: 'تعود غدًا',
  },

  path: {
    title: 'مسار جزء عمّ',
    done: 'مكتمل',
    next: 'التالي',
    ayatUnit: 'آيات',
    /** In lesson order. `lessonId` links a surah to a built lesson. */
    surahs: [
      { number: 112, name: 'الإخلاص', ayat: 4, lessonId: 'al-ikhlas' },
      { number: 113, name: 'الفلق', ayat: 5 },
      { number: 114, name: 'الناس', ayat: 6 },
      { number: 111, name: 'المسد', ayat: 5 },
    ] as { number: number; name: string; ayat: number; lessonId?: string }[],
  },

  tabs: {
    label: 'التنقل الرئيسي',
    items: [
      { key: 'home', icon: 'home', label: 'الرئيسية' },
      { key: 'path', icon: 'map', label: 'المسار' },
      { key: 'review', icon: 'rotateCcw', label: 'المراجعة' },
      { key: 'account', icon: 'user', label: 'حسابي' },
    ] as const,
  },
} as const;
