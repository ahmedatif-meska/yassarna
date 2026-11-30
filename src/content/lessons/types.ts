export type LessonExplanation = { text: string; sourceName: string };

export type LessonWord = {
  /** Word occurrence: surah:ayah:position (never matched by text). */
  location: string;
  meaning: string;
  /** Shorter wording for matching tiles and generated repair options. */
  shortMeaning?: string;
  /** Shown on the flashcard's back and in the "not quite" feedback, when we have one. */
  explanation?: LessonExplanation;
  /** Designed answer options for this word's repair step; generated from the lesson's other words if absent. */
  repair?: { options: string[]; correct: number };
};

export type LessonStep =
  | { type: 'flashcard'; word: string }
  | { type: 'choice'; word: string; options: string[]; correct: number; isRepair?: boolean }
  | { type: 'tapWord'; word: string }
  | {
      type: 'trueFalse';
      word: string;
      statement: string;
      answer: boolean;
      /** Word occurrences named in the feedback line (defaults to the word alone). */
      phrase?: string[];
    }
  | { type: 'match'; words: string[] };

export type Lesson = {
  id: string;
  /** 'sample' = placeholder copy from the design; 'reviewed' = approved and sourced. */
  contentStatus: 'sample' | 'reviewed';
  surahName: string;
  title: string;
  subtitle: string;
  ayahKeys: string[];
  info: { label: string; value: string }[];
  words: LessonWord[];
  steps: LessonStep[];
};
