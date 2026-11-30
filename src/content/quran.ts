import bundled from '@/content/bundled-ayat.json';

/**
 * Quran text bundled with the app, copied verbatim from Tanzil by
 * `npm run data:bundle`. Never type or edit Quran text in code.
 */
export type QuranWord = {
  /** Occurrence id: surah:ayah:position. */
  location: string;
  text: string;
  markBefore?: string;
  markAfter?: string;
};

export type Ayah = {
  surah: number;
  ayah: number;
  text: string;
  words: QuranWord[];
};

const ayat: Record<string, Ayah> = bundled.ayat;

export function getAyah(key: string): Ayah {
  const ayah = ayat[key];
  if (!ayah) throw new Error(`Ayah ${key} is not bundled: add it in scripts/quran-data/bundle-ayat.mjs`);
  return ayah;
}

export function getWord(location: string): QuranWord {
  const [surah, ayah] = location.split(':');
  const word = getAyah(`${surah}:${ayah}`).words.find((w) => w.location === location);
  if (!word) throw new Error(`Word ${location} not found`);
  return word;
}

/** The ayah key (surah:ayah) a word occurrence belongs to. */
export function ayahKeyOf(location: string): string {
  return location.split(':').slice(0, 2).join(':');
}
