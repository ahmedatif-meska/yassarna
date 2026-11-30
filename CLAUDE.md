# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Yassarna (يَسَّرْنَا)

A mobile app that teaches the meanings of selected Quranic words inside their
ayat, in short Duolingo-style lessons, for Arabic-speaking learners. The name
comes from Al-Qamar 54:17. Arabic-first (RTL) with an English interface option.
It will ship on the Apple App Store and Google Play.

## How we work

- **Never start work without explicit permission.** Don't build, install,
  edit, run, migrate or upload anything until Ahmed clearly says to start that
  step (e.g. "start", "go ahead", "build it"). A question, a "yes" attached to
  a question, or answers to your questions are not permission: answer, then
  ask "Shall I start?" and wait.
- Step by step: do only the step asked, report, then wait for the next one.
- Run `npx tsc --noEmit` and `npx expo lint` before calling any step done.
- **Golden rules:** every feature must keep all rules in
  [docs/golden-rules.md](docs/golden-rules.md) unbroken. Before calling a step
  done, report each rule as pass / fail / N/A with evidence; any fail blocks
  the step.
- Don't commit unless asked.

## Stack and commands

Expo SDK 58 (React Native 0.88, React 19, iOS 16.4+, Android target SDK 36),
TypeScript strict, Expo Router. Expo changes every SDK release, so don't trust
memory: check https://docs.expo.dev/versions/v58.0.0/ (index with LLM
corrections: https://docs.expo.dev/llms.txt) before using any Expo or React
Native API.

```bash
npx expo install <package>   # always, instead of npm install: picks SDK-compatible versions
npx expo start               # dev server; scan the QR with Expo Go on the iPhone
npx tsc --noEmit             # typecheck
npx expo lint                # lint (eslint-config-expo, flat config)
npx expo-doctor              # dependency and config check
npx eas-cli@latest build     # store builds (EAS); `submit` uploads them
```

Tests: `npm test` runs the lesson-logic and progress tests with Node's own
test runner (no Jest yet). Web preview for checking screens:
`.claude/launch.json` (`expo-web`, port 8081; web output is `single`).
Design check (golden rule G5): with the app running on the web,
`node scripts/design-check/run.mjs <designDir> <outDir>` screenshots each
screen in `scripts/design-check/scenarios.mjs` next to its design, light and
dark, and runs the tap-through flows; add each new screen and flow there.
`npx expo-doctor` currently crashes on Node 26 (tool bug); use
`npx expo install --check` for the dependency check meanwhile.

## Project services

These are the only repo and backend for this app; never create or use others.

- **GitHub:** https://github.com/ahmedatif-meska/yassarna (`origin`, branch
  `master`). The repo is public, so nothing secret is ever committed.
- **Supabase:** project `yassarna`, ref `npngbzdhqfioeftcklnw` (pass it to
  every Supabase MCP tool), https://npngbzdhqfioeftcklnw.supabase.co.
- The app reads the API URL and the publishable key from `EXPO_PUBLIC_*` env
  vars in `.env.local` (git-ignored). The service-role/secret key never goes in
  the app or the repo.
- Change the database only through migrations (Supabase MCP `apply_migration`),
  with row-level security on every table, and keep a copy of each schema
  migration in `supabase/migrations/`.

## Quran data in Supabase

Imported once into our own tables; the app never depends on a third-party API.
Pipeline in `scripts/quran-data/`: `npm run data:download`, `data:build`,
`data:upload` (steps in `loader.sql`). Ayat shown before any network (e.g. the
opening verse, the first lessons) are copied verbatim from the built Tanzil
tables into `src/content/bundled-ayat.json` (text plus words by position) by
`npm run data:bundle`; add keys there, never type Quran text. Read them with
`getAyah` / `getWord` from `src/content/quran.ts`. `metro.config.js` keeps Metro out of `data/`. `data/` is git-ignored: third-party works
never go in the public repo. Asbab al-nuzul is phase two.

- **Public read:** `surah`, `ayah` (Tanzil Uthmani verbatim, with juz, hizb,
  page...), `division`, `word` (one row per occurrence, `location` s:a:w),
  `content_source`.
- **Locked** (editors' drafting reference only): `gharib_*`, `tafsir_*`,
  `surah_info`. Learners only see our own reviewed meanings, which cite their
  source.

## Architecture

Built so far, in one stack: 01 Opening (`src/app/index.tsx`), 02 Language
(`language.tsx`), 03 Welcome (`welcome.tsx`), 21 lesson preview
(`lesson/preview.tsx`) and the lesson player (`lesson/play.tsx`, screens
22–28: flashcard, multiple choice, tap the word, true/false, matching, repair).
Shared pieces are in `src/components/`. The lesson's rules (points, repair
round) are pure logic in `src/lesson/session.ts`, tested by `npm test`; each
activity draws itself in `src/lesson/steps/`; activity copy is in
`src/lesson/copy.ts` (design strings only: don't add or reword without
approval). Finishing a lesson saves its result and opens 29 the result
(`lesson/result.tsx`), then 33 the guest Home (`home.tsx`; copy and sample path
in `src/content/home.ts`). Progress (points, streak, review dates) is pure
logic in `src/progress/progress.ts`, kept on the device by
`src/progress/store.ts` (AsyncStorage; no personal data, sent nowhere) and read
with `useProgress()`. A learner with a finished lesson goes from Opening
straight to Home. Still press-only until built: save by email, the next
lesson (Al-Falaq), the other tabs, the account buttons on Welcome. Lesson
content lives in `src/content/lessons/` (`contentStatus: 'sample'` = design
placeholder copy that must be reviewed and sourced before launch). Decisions
for the guest flow: recitation buttons stay in the unavailable style until we
hold licensed audio; a lesson has 5 steps plus one repair step per missed word;
save-by-email (30–32) comes later. What holds across files:

- **Routing.** `src/app/` is file-based routing: every file is a screen,
  `_layout.tsx` defines navigators. Keep components, hooks and logic outside
  `src/app/`. Aliases: `@/*` → `src/*`, `@/assets/*` → `assets/*`. Typed
  routes are on; delete `.expo/` if stale routes break typecheck.
- **Platform files.** `name.web.tsx` overrides `name.tsx` on web.
- **React Compiler is on**, and the lint rules enforce it: don't read
  `ref.current` during render (create Animated values with a lazy
  `useState(() => …)`), don't call `setState` directly in an effect, keep
  render pure (no `Math.random` in render).
- **Native code.** `ios/` and `android/` are generated: never create or edit
  them; configure native behaviour in `app.json` and config plugins. Expo Go
  only has its bundled native modules; anything else needs a development
  build. Prefer Expo modules over third-party ones.

## Screen spec: what we build

**Yassarna — Sign-up to First Lesson**: https://claude.ai/artifact/WUNUWTidQHhEk5HYPBpZRh

33 phone screens (390×844, light and dark) built on the design system: the
spec for every screen, flow, animation and piece of copy. Read
`project/canvas.json`, then the screen's `project/<Name>.dc.html` (and
`project/screens.css`) before building it. Don't invent design or copy. Its
meanings are sample copy: real content must be reviewed and sourced.

- 01–06 Start and account: opening animation, language, welcome, email,
  6-digit code, account ready.
- 07–20 First lesson with an account (Al-Kawthar), through result and Home.
- 21–28 First lesson without an account (Al-Ikhlas).
- 29–33 Guest ending: result, save progress by email + code, or continue.

## Design system: the single source for all UI

**Yassarna Design System**: https://claude.ai/artifact/V2sThMkg5W4Nu6nNqRhfGw

Before any UI work, read its `project/README.md` and `project/tokens.json`,
and the component's `project/components/<Name>/README.md` when building one.
Where older code disagrees, the design system wins.

- **Tokens, never raw values.** Map its colour tokens to a `{light, dark}`
  theme and use its `space-*`, `radius-*`, `size-*` and `shadow-*` values. No
  hex codes or magic numbers in components.
- **Fonts.** Readex Pro for all interface text, Amiri Quran for Quran text
  only, from `@expo-google-fonts/readex-pro` and `@expo-google-fonts/amiri-quran`
  (same families as the design system; its `.woff2` files don't load on
  iOS/Android). Families and text styles live in `src/theme/tokens.ts`.
- **Theme in code.** All tokens are in `src/theme/tokens.ts` (the only file with
  raw colours or fixed screen geometry); components read colours via
  `useTheme()`. RTL: wrap every screen in `Screen` (sets `direction: 'rtl'`, or
  `dir` on web); text alignment uses `dir.textStart`.
- **Components.** Build screens from its components (props in
  `project/components/index.d.ts`).
- **Feel.** Pressable controls are raised on a darker edge (`*-edge` tokens)
  and press down with a light haptic; reading surfaces are flat. No gradients
  or glows. Lively around the learner, calm around the Quran.

## Quran text: non-negotiable

- Use the approved Uthmani Hafs text verbatim: never retype, normalise, strip
  marks or generate it (also App Store 1.1.5).
- Only in the `quran-*` styles (Amiri Quran, line height 2x). Never bold,
  italicise, letter-space, truncate, animate or recolour it, even on a wrong
  answer.
- Quran text sits only on `surface-ayah`; no mascot, points or confetti on it.
- Always show the reference (سورة الكوثر · الآية ١). Explanations are never in
  the Quran face and always name their source.
- A taught word is highlighted by its occurrence (surah, ayah, position), never
  matched by text alone.

## Language, RTL and copy

- Arabic is the default and right-to-left; English is an interface option.
  Ayat, taught words and meanings stay Arabic in both. Use start/end, never
  left/right.
- Arabic UI uses Arabic-Indic digits (٠١٢٣); wrap signed numbers and times in
  an LTR isolate. Use the Arabic comma (،) and question mark (؟).
- Warm Modern Standard Arabic, no dialect. The hoopoe speaks as "we". Buttons
  start with a verb.
- Feedback teaches, never punishes: correct is أحسنت; wrong is ليس تمامًا plus
  the right answer and why. A wrong answer never loses points.
- Points are نقاط (not "XP"). No emoji. No reward language attached to worship.

## Accessibility

Text 4.5:1 and controls 3:1 in both themes; touch targets at least
`size-touch`; every gesture has a tap alternative; timed rounds can be played
untimed; support large text and reduced motion; result states never rely on
colour alone (icon + word).

## Store rules and launch

Full rules, the launch prerequisites checklist and sources are in
[docs/launch-and-store.md](docs/launch-and-store.md): read it before any
feature that touches user data, accounts, content rights or notifications,
and before every submission. The rules that shape the code every day:

- Guest learning works without an account; ask only for data a feature needs.
- No tracking or ad SDKs; no analytics before in-app consent (with an on/off
  control); no data to third parties (including AI services) without consent.
- Collecting personal data (email) needs a privacy policy link at that moment;
  tell Ahmed whenever a screen needs a consent or policy element.
- Permissions only in context, and the app keeps working if refused.
- Accounts: in-app deletion of the account and its data.
- Licence in hand for any third-party audio, tafsir or translation shown to
  learners; credit Tanzil on an in-app sources screen.
- Submitted builds have no placeholders or dead buttons.
- Notifications are opt-in; only the system review prompt.
- No ads or purchases at launch; general audience, never "for kids".
