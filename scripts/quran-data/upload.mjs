// Uploads data/build/*.json into Supabase through the temporary loader in
// loader.sql (see the steps there). Reads the project URL and publishable key
// from .env.local; the one-time token comes from YASSARNA_IMPORT_TOKEN.
// Replaces all imported Quran content. Usage: npm run data:upload
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { BUILD_DIR, ROOT } from "./config.mjs";

const env = Object.fromEntries(
  readFileSync(join(ROOT, ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => /^\s*[A-Z_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const URL_ = env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const TOKEN = process.env.YASSARNA_IMPORT_TOKEN;
if (!URL_ || !KEY) throw new Error("EXPO_PUBLIC_SUPABASE_URL / _PUBLISHABLE_KEY missing in .env.local");
if (!TOKEN) throw new Error("Set YASSARNA_IMPORT_TOKEN (see scripts/quran-data/loader.sql)");

// Parents before children (foreign keys).
const ORDER = [
  "content_source", "surah", "ayah", "division", "word",
  "gharib_book", "gharib_entry", "tafsir_book", "tafsir_entry", "surah_info",
];
const MAX_BYTES = 600_000;
const MAX_ROWS = 2000;

async function call(body) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${URL_}/rest/v1/rpc/yassarna_import`, {
      method: "POST",
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_token: TOKEN, ...body }),
    });
    if (res.ok) return res.json();
    const msg = `${res.status} ${await res.text()}`;
    if (attempt === 3 || res.status < 500) throw new Error(msg);
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
}

await call({ p_action: "reset" });
console.log("cleared existing Quran content");

for (const table of ORDER) {
  const rows = JSON.parse(readFileSync(join(BUILD_DIR, `${table}.json`), "utf8"));
  let sent = 0;
  let batch = [];
  let bytes = 0;
  const flush = async () => {
    if (!batch.length) return;
    sent += await call({ p_action: "insert", p_table: table, p_rows: batch });
    batch = [];
    bytes = 0;
  };
  for (const row of rows) {
    const size = Buffer.byteLength(JSON.stringify(row));
    if (batch.length && (bytes + size > MAX_BYTES || batch.length >= MAX_ROWS)) await flush();
    batch.push(row);
    bytes += size;
  }
  await flush();
  console.log(`${table.padEnd(15)} ${String(sent).padStart(6)} / ${rows.length}`);
  if (sent !== rows.length) throw new Error(`${table}: inserted ${sent} of ${rows.length}`);
}
console.log("upload complete");
