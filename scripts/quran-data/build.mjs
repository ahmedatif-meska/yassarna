// Joins the files in data/raw/ into one JSON file per database table in
// data/build/, and checks the counts. Quran text is never changed: ayat are the
// Tanzil lines verbatim (the basmala that opens ayah 1 of each surah except
// Al-Fatiha and At-Tawba is split off, not edited), and words are those lines
// split on spaces. Usage: npm run data:build
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

import { BUILD_DIR, RAW_DIR, TAFSIR_BOOKS } from "./config.mjs";

const raw = (name) => readFileSync(join(RAW_DIR, name));
const gz = (name) => JSON.parse(gunzipSync(raw(`quranpedia-${name}`)).toString("utf8"));
const sources = JSON.parse(raw("sources.json").toString("utf8"));
const fileInfo = (file) => sources.files.find((f) => f.file === file);

function check(label, ok, detail = "") {
  console.log(`${ok ? "ok  " : "FAIL"} ${label}${detail ? `: ${detail}` : ""}`);
  if (!ok) process.exitCode = 1;
}

// ---------- normalisation (matching and search only; never displayed) ----------
const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
function normalise(s) {
  return s
    .replace(DIACRITICS, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/[ىئ]/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ة/g, "ه")
    .replace(/ء/g, "")
    .replace(/[^ء-ي ]/g, "");
}
const strict = (s) => normalise(s).replace(/[ ا]/g, "");
const loose = (s) => normalise(s).replace(/[ اوي]/g, "");

// ---------- Tanzil metadata ----------
const xml = raw("tanzil-quran-data.xml").toString("utf8");
function section(tag) {
  const block = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))?.[1] ?? "";
  return [...block.matchAll(/<\w+\s([^>]*?)\/>/g)].map((m) =>
    Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map((a) => [a[1], a[2]])),
  );
}
const suras = section("suras");
check("114 surahs in metadata", suras.length === 114);

const ayahId = (s, a) => Number(suras[s - 1].start) + a;
const divisionKinds = { juz: "juzs", hizb_quarter: "hizbs", manzil: "manzils", ruku: "rukus", page: "pages" };
const division = [];
const startsOf = {};
for (const [kind, tag] of Object.entries(divisionKinds)) {
  const rows = section(tag).map((d) => ({
    kind,
    number: Number(d.index),
    start_ayah_id: ayahId(Number(d.sura), Number(d.aya)),
  }));
  division.push(...rows);
  startsOf[kind] = rows.map((r) => r.start_ayah_id);
}
const expectedDivisions = { juz: 30, hizb_quarter: 240, manzil: 7, ruku: 556, page: 604 };
for (const [k, n] of Object.entries(expectedDivisions)) check(`${n} ${k} divisions`, startsOf[k].length === n);
const sajdas = new Map(section("sajdas").map((s) => [ayahId(Number(s.sura), Number(s.aya)), s.type]));
check("15 sajdas", sajdas.size === 15);

// ---------- Tanzil text → ayah + word ----------
const lines = raw("tanzil-quran-uthmani.txt").toString("utf8").split(/\r?\n/);
const header = lines.filter((l) => l.startsWith("#")).join("\n");
const tanzilVersion = header.match(/Tanzil Quran Text \(([^)]*)\)/)?.[1] ?? "unknown";
const text = new Map();
for (const line of lines) {
  const m = line.match(/^(\d+)\|(\d+)\|(.*)$/);
  if (m) text.set(`${m[1]}:${m[2]}`, m[3]);
}
check("6236 ayat in text", text.size === 6236);

const MARKS = new Set([..."ۖۗۘۙۚۛۜ۝۞۩"]);
const BASMALA = text.get("1:1");
const surah = [];
const ayah = [];
const word = [];
let basmalaSplits = 0;
let wordId = 0;

const divisionAt = (kind, id) => {
  const starts = startsOf[kind];
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= id) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
};

for (const s of suras) {
  const sid = Number(s.index);
  surah.push({
    id: sid,
    name_ar: s.name,
    name_translit: s.tname,
    name_en: s.ename,
    revelation_place: s.type.toLowerCase(),
    revelation_order: Number(s.order),
    ayah_count: Number(s.ayas),
    ruku_count: Number(s.rukus),
    first_ayah_id: ayahId(sid, 1),
  });
  for (let a = 1; a <= Number(s.ayas); a++) {
    const id = ayahId(sid, a);
    let t = text.get(`${sid}:${a}`);
    // Ayah 1 opens with the basmala (Tanzil writes it بِّسْمِ in 95 and 97):
    // split off its four words exactly as written, keep them in `basmala`.
    let basmala = null;
    if (a === 1 && sid !== 1) {
      const head = t.split(" ").slice(0, 4).join(" ");
      if (strict(head) === strict(BASMALA)) {
        basmala = head;
        t = t.slice(head.length + 1);
        basmalaSplits++;
      }
    }
    let position = 0;
    let pending = null; // a mark that opens the ayah (۞) belongs to the next word
    const ayahWords = [];
    for (const token of t.split(" ")) {
      if (!token) continue;
      if ([...token].every((c) => MARKS.has(c))) {
        const prev = ayahWords.at(-1);
        if (!prev) pending = pending ? `${pending} ${token}` : token;
        else prev.mark_after = prev.mark_after ? `${prev.mark_after} ${token}` : token;
        continue;
      }
      position++;
      ayahWords.push({
        id: ++wordId,
        ayah_id: id,
        surah_id: sid,
        ayah_number: a,
        position,
        location: `${sid}:${a}:${position}`,
        text_uthmani: token,
        mark_before: pending,
        mark_after: null,
        text_search: normalise(token),
      });
      pending = null;
    }
    word.push(...ayahWords);
    const hq = divisionAt("hizb_quarter", id);
    ayah.push({
      id,
      surah_id: sid,
      number: a,
      text_uthmani: t,
      basmala,
      juz: divisionAt("juz", id),
      hizb: Math.ceil(hq / 4),
      hizb_quarter: hq,
      manzil: divisionAt("manzil", id),
      ruku: divisionAt("ruku", id),
      page: divisionAt("page", id),
      sajda: sajdas.get(id) ?? null,
      word_count: ayahWords.length,
    });
  }
}
check("basmala split from 112 surahs", basmalaSplits === 112, String(basmalaSplits));
check("ayah ids run 1..6236", ayah.every((r, i) => r.id === i + 1));
check("word count about 77,430", Math.abs(word.length - 77430) < 50, String(word.length));
check("every word keeps its letters (rejoin = ayah text)", ayah.every((r) => {
  const ws = word.filter((w) => w.ayah_id === r.id);
  const parts = ws.map((w) => [w.mark_before, w.text_uthmani, w.mark_after].filter(Boolean).join(" "));
  return parts.join(" ") === r.text_uthmani.replace(/ +/g, " ").trim();
}));
check("Al-Kawthar 108:1 juz 30, page 602", (() => {
  const r = ayah.find((x) => x.surah_id === 108 && x.number === 1);
  return r.juz === 30 && r.page === 602;
})());

// ---------- content sources ----------
const now = (file) => fileInfo(file)?.retrieved_at;
const qpVersion = sources.quranpedia_version;
const QP_LICENCE =
  "Quranpedia data licence: free to use inside apps; republishing as a dataset needs credit + link + dump version. Contemporary works and translations remain their authors'.";
const content_source = [
  {
    id: "tanzil-uthmani",
    name: `Tanzil Quran Text (${tanzilVersion})`,
    publisher: "Tanzil Project",
    url: "https://tanzil.net",
    licence: "CC BY 3.0: verbatim only (no changes), credit Tanzil with a link to tanzil.net",
    rights: "open",
    version: tanzilVersion,
    file: "tanzil-quran-uthmani.txt",
    sha256: fileInfo("tanzil-quran-uthmani.txt").sha256,
    retrieved_at: now("tanzil-quran-uthmani.txt"),
  },
  {
    id: "tanzil-metadata",
    name: "Tanzil Quran metadata",
    publisher: "Tanzil Project",
    url: "https://tanzil.net/docs/quran_metadata",
    licence: "CC BY 3.0: credit Tanzil with a link to tanzil.net",
    rights: "open",
    version: xml.match(/Version:\s*([\d.]+)/)?.[1] ?? null,
    file: "tanzil-quran-data.xml",
    sha256: fileInfo("tanzil-quran-data.xml").sha256,
    retrieved_at: now("tanzil-quran-data.xml"),
  },
];
const qpSource = (id, name, file, rights) => {
  content_source.push({
    id,
    name,
    publisher: "Quranpedia (الموسوعة القرآنية)",
    url: "https://quranpedia.net",
    licence: QP_LICENCE,
    rights,
    version: qpVersion,
    file: `quranpedia-${file}`,
    sha256: fileInfo(`quranpedia-${file}`).sha256,
    retrieved_at: now(`quranpedia-${file}`),
  });
  return id;
};

// ---------- gharib (word meanings) ----------
const wordsByAyah = new Map();
for (const w of word) {
  if (!wordsByAyah.has(w.ayah_id)) wordsByAyah.set(w.ayah_id, []);
  wordsByAyah.get(w.ayah_id).push(w);
}
function locate(ayahWords, phrase) {
  const tokens = phrase.replace(/[«»(){}[\]،؛:.,"'﴿﴾…!؟?-]/g, " ").split(/\s+/).filter(Boolean);
  if (!tokens.length) return null;
  for (const norm of [strict, loose]) {
    const target = norm(tokens.join(""));
    if (!target) continue;
    const ws = ayahWords.map((w) => norm(w.text_uthmani));
    for (let i = 0; i < ws.length; i++) {
      let acc = "";
      for (let j = i; j < ws.length && j < i + tokens.length + 3; j++) {
        acc += ws[j];
        if (acc === target) return [i + 1, j + 1];
        if (acc.length >= target.length) break;
      }
    }
    if (tokens.length === 1) {
      const i = ws.findIndex((w) => w.includes(target) && w.length - target.length <= 2);
      if (i >= 0) return [i + 1, i + 1];
    }
  }
  return null;
}

const meanings = gz("meanings.json.gz");
const meaningsSource = qpSource("quranpedia-meanings", "غريب القرآن — معاني كلمات كل آية", "meanings.json.gz", "contemporary");
const gharib_book = new Map();
const gharib_entry = [];
const matchStats = {};
for (const a of meanings.data) {
  const id = ayahId(a.surah, a.ayah);
  const ayahWords = wordsByAyah.get(id);
  for (const m of a.meanings) {
    const b = m.book_info;
    if (!gharib_book.has(b.id)) {
      gharib_book.set(b.id, {
        id: b.id,
        name: b.name,
        author: b.author,
        editor: b.inspector,
        publisher: b.nasher || null,
        edition: b.edition || null,
        source_id: meaningsSource,
      });
    }
    const st = (matchStats[b.name] ??= { total: 0, matched: 0 });
    (m.words ?? []).forEach((w, i) => {
      const pos = locate(ayahWords, w.text);
      st.total++;
      if (pos) st.matched++;
      gharib_entry.push({
        book_id: b.id,
        ayah_id: id,
        seq: i + 1,
        phrase: w.text,
        meaning: w.meaning,
        word_from: pos?.[0] ?? null,
        word_to: pos?.[1] ?? null,
      });
    });
  }
}
check("4 gharib books", gharib_book.size === 4);
for (const [name, st] of Object.entries(matchStats)) {
  console.log(`     ${name}: ${st.matched}/${st.total} phrases placed on words (${((100 * st.matched) / st.total).toFixed(1)}%)`);
}

// ---------- tafsir ----------
const tafsir_book = [];
const tafsir_entry = [];
for (const { id: bookId, rights } of TAFSIR_BOOKS) {
  const file = `tafsir-book-${bookId}.json.gz`;
  const t = gz(file);
  const sourceId = qpSource(`quranpedia-tafsir-${bookId}`, t.book.name, file, rights);
  tafsir_book.push({
    id: bookId,
    name: t.book.name,
    short_name: t.book.short_name || null,
    author: t.book.author?.ar_name ?? null,
    publisher: t.book.nasher || null,
    edition: t.book.edition || null,
    rights,
    source_id: sourceId,
  });
  let n = 0;
  for (const a of t.ayahs) {
    a.content.forEach((c, i) => {
      if (!c.text?.trim()) return;
      n++;
      tafsir_entry.push({ book_id: bookId, ayah_id: ayahId(a.surah, a.ayah), seq: i + 1, text: c.text });
    });
  }
  console.log(`     ${t.book.name}: ${n} passages over ${new Set(t.ayahs.map((a) => `${a.surah}:${a.ayah}`)).size} ayat`);
}

// ---------- surah information ----------
const SKIP_INFO = new Set(["surah_number", "revelation"]); // revelation = asbab al-nuzul, phase two
const surahs = gz("surahs.json.gz");
const surahSource = qpSource("quranpedia-surahs", "معلومات سور القرآن", "surahs.json.gz", "contemporary");
const surah_info = [];
for (const s of surahs.data) {
  for (const [key, v] of Object.entries(s.information)) {
    if (SKIP_INFO.has(key)) continue;
    const value = Array.isArray(v) ? JSON.stringify(v) : v?.value;
    if (value == null || value === "") continue;
    surah_info.push({
      surah_id: s.surah,
      key,
      title: Array.isArray(v) ? "عدد آياتها" : (v.title ?? key).trim(),
      value: String(value),
      source_id: surahSource,
    });
  }
}
check("surah information for 114 surahs", new Set(surah_info.map((r) => r.surah_id)).size === 114);

// ---------- write ----------
mkdirSync(BUILD_DIR, { recursive: true });
const tables = {
  content_source,
  surah,
  ayah,
  division,
  word,
  gharib_book: [...gharib_book.values()],
  gharib_entry,
  tafsir_book,
  tafsir_entry,
  surah_info,
};
for (const [name, rows] of Object.entries(tables)) {
  writeFileSync(join(BUILD_DIR, `${name}.json`), JSON.stringify(rows));
  console.log(`${name.padEnd(15)} ${String(rows.length).padStart(6)} rows`);
}
if (process.exitCode) console.log("\nSome checks failed: fix them before uploading.");
