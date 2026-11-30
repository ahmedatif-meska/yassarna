// Shared settings for the Quran data scripts (download → build → upload).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const RAW_DIR = join(ROOT, "data", "raw");
export const BUILD_DIR = join(ROOT, "data", "build");

// Tafsir books imported from Quranpedia, by its book id. "contemporary" works
// still belong to their authors/publishers: drafting reference only until we
// hold a licence (see CLAUDE.md, content and rights).
export const TAFSIR_BOOKS = [
  { id: 2012, rights: "contemporary" }, // التفسير الميسر (مجمع الملك فهد)
  { id: 2003, rights: "contemporary" }, // المختصر في تفسير القرآن الكريم (مركز تفسير)
  { id: 10, rights: "contemporary" }, // المنتخب (المجلس الأعلى للشؤون الإسلامية)
  { id: 272, rights: "classical" }, // تفسير الجلالين
  // Not imported: السعدي (book 3): its dump repeats each passage for every ayah
  // in a group and attaches the next surah's heading to the wrong ayah.
];

export const QURANPEDIA_FILES = [
  "meanings.json.gz", // غريب القرآن: word meanings from 4 books, per ayah
  "surahs.json.gz", // surah introductions, purposes, names, virtues
  ...TAFSIR_BOOKS.map((b) => `tafsir-book-${b.id}.json.gz`),
];
