# Golden rules: Yassarna's testing strategy

Every feature must keep every rule below unbroken. Before any step is called
done, report a table of all rules with **pass / fail / N/A** and the evidence.
Any fail blocks the step until it is fixed.

## The rules

| # | Golden rule | How it's checked |
|---|---|---|
| **Quran integrity** | | |
| G1 | Quran text is shown exactly as in our Tanzil data, character for character. The words of an ayah joined back together equal the ayah text. | Data build checks; component test comparing rendered text to the database |
| G2 | Quran text only in the `quran-*` style (Amiri Quran): never bold, animated, recoloured or truncated, and always with its reference. | Component tests |
| G3 | A taught word is highlighted by its occurrence (surah:ayah:position), never by matching text (e.g. the same word twice in one ayah). | Unit test |
| **Design fidelity** | | |
| G4 | No raw hex colours or magic numbers in components: design-system tokens only. | Automated scan |
| G5 | Every screen matches its design screen, in light and dark. | Screenshots next to the design |
| G6 | No invented copy: every string comes from the design or was approved by Ahmed. | Review against the design / strings list |
| **Language and copy** | | |
| G7 | RTL correct (start/end, never left/right); Arabic-Indic digits in Arabic UI; no emoji; نقاط, never "XP". | Automated scan |
| **Learning** | | |
| G8 | A wrong answer never loses points, and feedback always shows the right answer and why. | Unit test |
| **Accessibility** | | |
| G9 | Contrast 4.5:1 text / 3:1 controls in both themes; touch targets ≥ `size-touch`; every pressable has an accessibility label; reduced motion respected; every gesture has a tap alternative. | Token contrast script; component tests |
| **Privacy and stores** | | |
| G10 | Learning works fully without an account. | End-to-end test |
| G11 | No personal data or analytics before consent; no tracking or ad packages. | Package blocklist scan |
| G12 | No secrets in the app or repo: only the publishable key, in `EXPO_PUBLIC_*` vars. | Automated scan |
| G13 | Every database table has row-level security on; Supabase advisors show no errors. | Supabase advisors |
| G14 | Phone permissions are asked only in context, and the app keeps working if refused. | Review; end-to-end test |
| G15 | Release builds have no dead buttons or placeholders. | Pre-submission checklist |
| **Stability** | | |
| G16 | `npx tsc --noEmit`, `npx expo lint`, `npx expo-doctor` and all tests pass. | Commands |
| G17 | Every bug fixed gets a test so it can't come back. | Review |

## Testing layers

1. **Fast checks:** typecheck, lint, and `npm run check:golden` for the
   automated scans (G4, G7, G11, G12).
2. **Unit and component tests:** Jest (`jest-expo`) with React Native Testing
   Library.
3. **Data checks:** the integrity checks in `scripts/quran-data/build.mjs`
   plus database checks.
4. **End-to-end:** Maestro, tapping through real flows on a phone or
   simulator.
5. **Manual on the iPhone:** a short checklist per feature (animation,
   haptics, swipe-back, dark mode, reduced motion).

## Status

Not set up yet: Jest, React Native Testing Library, Maestro and the
`check:golden` script. Installing them is a separate step, done only when Ahmed
says to start it. Until then, check each rule by the means available
(commands, screenshots, review) and mark what couldn't be checked.
