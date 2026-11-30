// Downloads every Quran source we import into data/raw/ (git-ignored) and records
// where each file came from, its size, sha256 and the time it was fetched in
// data/raw/sources.json. Quranpedia files are checked against the sha256 in its
// manifest. Usage: npm run data:download
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { QURANPEDIA_FILES, RAW_DIR } from "./config.mjs";

const UA = { "User-Agent": "yassarna-data/1.0 (+https://github.com/ahmedatif-meska/yassarna)" };

const TANZIL_TEXT =
  "https://tanzil.net/pub/download/index.php?marks=true&sajdah=true&rub=false&tatweel=true&quranType=uthmani&outType=txt-2&agree=true";
const TANZIL_META = "https://tanzil.net/res/text/metadata/quran-data.xml";
const QP = "https://quranpedia.net/dumps";

async function fetchBytes(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: UA });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      if (attempt === 3) throw err;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

mkdirSync(RAW_DIR, { recursive: true });
const sources = [];

async function save(name, url, expectedSha) {
  const buf = await fetchBytes(url);
  const hash = sha256(buf);
  if (expectedSha && hash !== expectedSha) {
    throw new Error(`${name}: sha256 ${hash} does not match the manifest (${expectedSha})`);
  }
  writeFileSync(join(RAW_DIR, name), buf);
  sources.push({ file: name, url, bytes: buf.length, sha256: hash, retrieved_at: new Date().toISOString() });
  console.log(`${name.padEnd(28)} ${(buf.length / 1024).toFixed(0).padStart(6)} KB  ${expectedSha ? "sha256 ok" : ""}`);
  return buf;
}

// Tanzil: Quran text (Uthmani, Hafs) and metadata (surahs, juz, hizb, pages, ...).
await save("tanzil-quran-uthmani.txt", TANZIL_TEXT);
await save("tanzil-quran-data.xml", TANZIL_META);

// Quranpedia: manifest first, then each file checked against it.
const manifestBuf = await save("quranpedia-manifest.json", `${QP}/manifest.json`);
const manifest = JSON.parse(manifestBuf.toString("utf8"));
await save("quranpedia-LICENSE.md", `${QP}/${manifest.license_file ?? "LICENSE.md"}`);
for (const name of QURANPEDIA_FILES) {
  const entry = manifest.files.find((f) => f.name === name);
  if (!entry) throw new Error(`${name} is not in the Quranpedia manifest`);
  await save(`quranpedia-${name}`, `${QP}/${name}`, entry.sha256);
}

writeFileSync(
  join(RAW_DIR, "sources.json"),
  JSON.stringify({ quranpedia_version: manifest.version, files: sources }, null, 2),
);
console.log(`\n${sources.length} files in ${RAW_DIR} (Quranpedia dump ${manifest.version})`);
