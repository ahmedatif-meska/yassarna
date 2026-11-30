import type { Lesson } from '@/content/lessons/types';

/**
 * First lesson without an account: Surat Al-Ikhlas (canvas screens 21–28).
 *
 * SAMPLE COPY, NOT REVIEWED. The meanings, answer options, explanations and
 * source lines below are the design canvas's placeholder text. Before launch
 * each must be replaced by reviewed wording with a real, named source, and
 * the two words without an explanation need one.
 */
export const alIkhlas: Lesson = {
  id: 'al-ikhlas',
  contentStatus: 'sample',
  surahName: 'سورة الإخلاص',
  title: 'درسك الأول',
  subtitle: 'سورة الإخلاص · ٤ آيات · جزء عمّ',
  ayahKeys: ['112:1', '112:2', '112:3', '112:4'],
  info: [
    { label: 'المدة التقريبية', value: 'نحو ٣ دقائق' },
    { label: 'الأنشطة', value: 'بطاقة وأسئلة ومطابقة' },
  ],
  words: [
    {
      location: '112:1:4',
      meaning: 'واحد لا شريك له',
      explanation: {
        text: 'الله واحد في ذاته وصفاته وأفعاله، لا شريك له ولا نظير.',
        sourceName: '[التفسير المعتمد]',
      },
    },
    {
      location: '112:2:2',
      meaning: 'الذي يقصده الخلق في حاجاتهم',
      shortMeaning: 'المقصود في الحاجات',
    },
    {
      location: '112:3:2',
      meaning: 'يكون له ولد',
    },
    {
      location: '112:4:4',
      meaning: 'مثيلًا ونظيرًا',
      explanation: {
        text: 'كُفُوًا: مثيلًا ونظيرًا. أي ليس لله أحد يماثله أو يشبهه. أمّا «أحد» فتعني هنا: أيّ أحد.',
        sourceName: '[التفسير المعتمد]',
      },
      repair: { options: ['ولدًا', 'مثيلًا ونظيرًا', 'معينًا'], correct: 1 },
    },
  ],
  steps: [
    { type: 'flashcard', word: '112:1:4' },
    {
      type: 'choice',
      word: '112:2:2',
      options: [
        'القويّ الذي لا يُغلب',
        'الذي يقصده الخلق في حاجاتهم',
        'الحيّ الذي لا يموت',
        'الكريم كثير العطاء',
      ],
      correct: 1,
    },
    { type: 'tapWord', word: '112:4:4' },
    {
      type: 'trueFalse',
      word: '112:3:2',
      statement: 'لم يكن له ولد',
      answer: true,
      phrase: ['112:3:1', '112:3:2'],
    },
    { type: 'match', words: ['112:1:4', '112:2:2', '112:3:2', '112:4:4'] },
  ],
};
