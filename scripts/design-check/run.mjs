// Design check: screenshots each design screen next to the running app, in
// light and dark, and runs the tap-through flows. Golden rule G5.
//
//   node scripts/design-check/run.mjs <designDir> <outDir> [nameFilter]
//
// <designDir>  folder holding the canvas's `project/` files (the .dc.html
//              screens, screens.css, ds/yassarna/...), as saved by reading the
//              "Yassarna — Sign-up to First Lesson" artifact.
// <outDir>     where the PNGs and report.json go (keep it outside the repo).
// The app must be running on the web: `npx expo start` (http://localhost:8081),
// or set APP_URL. Needs Chrome; set CHROME to its path if it isn't found.
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";

import { flows, screens } from "./scenarios.mjs";

const [designDir, outDir, filter] = process.argv.slice(2);
if (!designDir || !outDir) {
  console.error("usage: node scripts/design-check/run.mjs <designDir> <outDir> [nameFilter]");
  process.exit(2);
}
const APP = process.env.APP_URL ?? "http://localhost:8081";
const CHROME =
  process.env.CHROME ??
  ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
const REF_PORT = 8090;
const CDP_PORT = 9333;
const W = 390;
const H = 844;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- static reference pages built from the .dc.html screens ----------
const proj = join(designDir, "project");
const refDir = join(outDir, "ref");
mkdirSync(join(refDir, "ds", "fonts"), { recursive: true });
copyFileSync(join(proj, "screens.css"), join(refDir, "screens.css"));
copyFileSync(join(proj, "ds/yassarna/components/bundle.css"), join(refDir, "ds", "bundle.css"));
copyFileSync(join(proj, "ds/yassarna/tokens.css"), join(refDir, "ds", "tokens.css"));
for (const f of ["AmiriQuran-Arabic.woff2", "ReadexPro-Arabic-Variable.woff2", "ReadexPro-Latin-Variable.woff2"]) {
  copyFileSync(join(proj, "ds/yassarna/fonts", f), join(refDir, "ds", "fonts", f));
}
const wanted = screens.filter((s) => !filter || s.name.includes(filter));
for (const s of wanted) {
  const html = readFileSync(join(proj, `${s.design}.dc.html`), "utf8");
  const style = html.match(/<helmet>\s*<style>([\s\S]*?)<\/style>\s*<\/helmet>/)?.[1] ?? "";
  const body = html.match(/<\/helmet>([\s\S]*?)<\/x-dc>/)[1];
  for (const theme of ["light", "dark"]) {
    writeFileSync(
      join(refDir, `${s.design}-${theme}.html`),
      `<!doctype html><html lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="ds/tokens.css"><link rel="stylesheet" href="ds/bundle.css"><link rel="stylesheet" href="screens.css">
<style>${style} body{margin:0}</style></head><body>${body
        .replaceAll("{{theme}}", theme)
        .replaceAll("{{playClass}}", "op-play")
        .replace(/onClick="\{\{\w+\}\}"/g, "")
        .replace(/\/_blob\/([0-9a-f]+)/g, "$1.png")}</body></html>`,
    );
  }
}
writeFileSync(
  join(refDir, "pair.html"),
  `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#555;font:13px system-ui;color:#fff}
.r{display:flex;gap:16px;padding:8px}img{display:block;width:${W}px;height:${H}px}p{margin:0 0 4px}</style>
<div class="r"><div><p id="a"></p><img id="d"></div><div><p id="b"></p><img id="p"></div></div>
<script>const q=new URLSearchParams(location.search);d.src=q.get("d");p.src=q.get("p");a.textContent="DESIGN: "+q.get("n");b.textContent="APP: "+q.get("n")</script>`,
);

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = [join(refDir, path), join(outDir, path), join(designDir, path)].find(
    (f) => existsSync(f) && !f.includes(".."),
  );
  if (!file) return res.writeHead(404).end();
  res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(REF_PORT, "127.0.0.1");
const REF = `http://127.0.0.1:${REF_PORT}`;

// ---------- Chrome over the DevTools protocol ----------
const chrome = spawn(
  CHROME,
  ["--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars", `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${join(tmpdir(), "yassarna-design-check")}`, "about:blank"],
  { stdio: "ignore" },
);
let ws;
let seq = 0;
const pending = new Map();
const send = (method, params = {}) => {
  const id = ++seq;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res, rej) => pending.set(id, { res, rej }));
};
async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const page = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json()).find((t) => t.type === "page");
      if (page) {
        ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((r) => ws.addEventListener("open", r));
        ws.addEventListener("message", (e) => {
          const m = JSON.parse(e.data);
          const p = pending.get(m.id);
          if (!p) return;
          pending.delete(m.id);
          m.error ? p.rej(new Error(m.error.message)) : p.res(m.result);
        });
        return;
      }
    } catch {}
    await sleep(200);
  }
  throw new Error("Chrome did not start");
}
const viewport = (width, height, scale = 2) =>
  send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: true });
const media = (scheme, reduced = false) =>
  send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-color-scheme", value: scheme },
      { name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" },
    ],
  });
const go = (url) => send("Page.navigate", { url });
/** Each scenario starts as a new learner: wipe the progress saved in the browser. */
const forgetProgress = () =>
  send("Storage.clearDataForOrigin", { origin: new URL(APP).origin, storageTypes: "local_storage" });
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result.value;
async function shot(name) {
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(outDir, `${name}.png`), Buffer.from(data, "base64"));
}
async function waitText(text, ms = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (await evaluate(`document.body.innerText.includes(${JSON.stringify(text)})`)) return;
    await sleep(200);
  }
  throw new Error(`timed out waiting for "${text}"`);
}
const bundledAyat = JSON.parse(readFileSync(new URL("../../src/content/bundled-ayat.json", import.meta.url), "utf8")).ayat;
/** A tap target is a label, or { word: "surah:ayah:position" } so scenarios never type Quran text. */
function labelOf(target) {
  if (typeof target === "string") return target;
  const [s, a] = target.word.split(":");
  return bundledAyat[`${s}:${a}`].words.find((w) => w.location === target.word).text;
}
/** Taps the control whose text or aria-label matches. */
async function tap(target) {
  const label = labelOf(target);
  const point = await evaluate(`(() => {
    const els = [...document.querySelectorAll('[role=button],[role=radio],button,a')];
    const want = ${JSON.stringify(label)};
    const el = els.find(e => e.getAttribute('aria-label') === want || e.innerText.trim() === want);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);
  if (!point) throw new Error(`no control "${label}"`);
  for (const type of ["mousePressed", "mouseReleased"]) {
    await send("Input.dispatchMouseEvent", { type, ...point, button: "left", clickCount: 1 });
    await sleep(60);
  }
  await sleep(600);
}

const report = { screens: [], flows: [] };
try {
  await connect();
  await send("Page.enable");
  await send("Runtime.enable");

  for (const s of wanted) {
    for (const scheme of ["light", "dark"]) {
      const id = `${s.name}-${scheme}`;
      await viewport(W, H);
      await media(scheme);
      await go(`${REF}/${s.design}-${scheme}.html`);
      await sleep(s.settle ?? 1500);
      await shot(`design-${id}`);
      await forgetProgress();
      await go(`${APP}${s.app}`);
      await waitText(s.waitFor);
      for (const label of s.taps ?? []) await tap(label);
      await sleep(s.settle ?? 1500);
      await shot(`app-${id}`);
      await viewport(W * 2 + 32, H + 40, 1);
      await go(`${REF}/pair.html?n=${id}&d=design-${id}.png&p=app-${id}.png`);
      await sleep(500);
      await shot(`compare-${id}`);
      report.screens.push(id);
    }
  }

  await viewport(W, H);
  await media("light");
  for (const flow of flows.filter((f) => !filter || f.name.includes(filter))) {
    const steps = [];
    await forgetProgress();
    await go(`${APP}${flow.start}`);
    await waitText(flow.waitFor);
    await sleep(800);
    for (const step of flow.steps) {
      if (step.tap) await tap(step.tap);
      if (step.goto) {
        // A fresh page load: only what was saved on the device survives.
        await go(`${APP}${step.goto}`);
        await sleep(2500);
      }
      if (step.back) {
        await evaluate("history.back()");
        await sleep(900);
      }
      const path = await evaluate("location.pathname");
      const text = step.sees ? await evaluate(`document.body.innerText.includes(${JSON.stringify(step.sees)})`) : true;
      const ok = (step.path == null || step.path === path) && text;
      steps.push({ step: step.tap ? labelOf(step.tap) : step.goto ? `open ${step.goto}` : "back", path, sees: step.sees, ok });
      if (!ok) process.exitCode = 1;
    }
    report.flows.push({ name: flow.name, steps });
  }
} catch (e) {
  report.error = String(e);
  process.exitCode = 1;
} finally {
  writeFileSync(join(outDir, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  ws?.close();
  chrome.kill();
  server.close();
}
