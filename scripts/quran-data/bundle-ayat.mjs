// Copies the ayat the app needs offline (the opening verse, the first lessons)
// from the built Tanzil tables in data/build/ into src/content/bundled-ayat.json,
// with each ayah's words by position. Never type Quran text by hand: add the
// ayah key here and re-run. Needs `npm run data:build` first.
// Usage: npm run data:bundle
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { BUILD_DIR, ROOT } from "./config.mjs";

const KEYS = [
  "54:17", // Al-Qamar 54:17, the opening screen verse
  "112:1", "112:2", "112:3", "112:4", // Al-Ikhlas, the first lesson without an account
];

const load = (table) => JSON.parse(readFileSync(join(BUILD_DIR, `${table}.json`), "utf8"));
const ayahRows = load("ayah");
const wordRows = load("word");
const source = load("content_source").find((s) => s.id === "tanzil-uthmani");

const ayat = {};
for (const key of KEYS) {
  const [s, a] = key.split(":").map(Number);
  const row = ayahRows.find((r) => r.surah_id === s && r.number === a);
  if (!row) throw new Error(`ayah ${key} not found`);
  const words = wordRows
    .filter((w) => w.ayah_id === row.id)
    .sort((x, y) => x.position - y.position)
    .map((w) => ({
      location: w.location,
      text: w.text_uthmani,
      ...(w.mark_before ? { markBefore: w.mark_before } : {}),
      ...(w.mark_after ? { markAfter: w.mark_after } : {}),
    }));
  ayat[key] = { surah: s, ayah: a, text: row.text_uthmani, words };
}

const out = {
  source: `${source.name}, CC BY 3.0, https://tanzil.net`,
  contentVersion: source.sha256.slice(0, 12),
  ayat,
};
const file = join(ROOT, "src", "content", "bundled-ayat.json");
writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
console.log(`${KEYS.length} ayat → ${file}`);
