# Launch prerequisites and store rules

Reference for Yassarna's production launch on the Apple App Store and Google
Play. `CLAUDE.md` keeps the short version of the rules that shape the code;
this file has the full detail. Read it before any feature that touches user
data, accounts, content rights or notifications, and before every submission.

## Launch prerequisites (production)

Agreed 11 Nov 2026. Everything below must be in place before the first store
submission; tick it off here as it's done.

**Not needed:** Redis or any other cache/queue server. Quran content is static
and cached on the device; Supabase already provides Postgres, Auth (email +
code), Storage (audio), Edge Functions and Realtime. Revisit only if real
load shows a need.

**Testing path:** Expo Go on Ahmed's iPhone (same Wi-Fi as the PC, scan the QR)
while building screens. That needs no setup, but it isn't the real app (not our icon, name
or splash; no custom native modules or native config). Before submission:
development build (`eas build --profile development`), then TestFlight (iOS)
and Play internal → closed testing (Android; 12 testers × 14 days for a new
personal account). No iOS simulator on Windows.

| # | Prerequisite | Why | When |
|---|---|---|---|
| 1 | Expo account + EAS (Build, Submit, Update) | Builds the real app, uploads to the stores, over-the-air fixes | Before TestFlight |
| 2 | Apple Developer Program ($99/yr) | Required to publish on the App Store and use TestFlight | Before TestFlight |
| 3 | Google Play Console ($25 once) + Android developer verification | Required to publish on Google Play | Before Play testing |
| 4 | Domain (e.g. for the website and sender email) | Email sending and public pages need it | Before screens 04–05 go live |
| 5 | Email sending service (Resend, Postmark or SES) set as Supabase Auth custom SMTP, with SPF/DKIM/DMARC on the domain, and a 6-digit code email template in Arabic | Supabase's built-in email is for testing only (a few emails per hour); codes would fail with real users | Before screens 04–05 go live |
| 6 | Website on the domain: Privacy Policy (HTML), support/contact page, account-deletion request page | Both stores require a privacy policy and support URL; Google requires a web deletion page | Before submission |
| 7 | Supabase Pro plan ($25/mo) | Free projects pause after a week of inactivity and have no daily backups | Before launch |
| 8 | Crash reporting (e.g. Sentry), declared in App Privacy / Data safety | See real crashes; must be disclosed | Before launch |
| 9 | Analytics (optional), only after in-app consent with an on/off control | Store privacy rules | Later, if wanted |
| 10 | Review account with a fixed code + Review Notes / Play "app access" | Reviewers can't receive our email codes | Before submission |
| 11 | Licences in writing for any recitation audio, tafsir or translation shown to learners; Tanzil credit (CC BY 3.0, link) on an in-app sources screen | Store rule 5.2 and source licences | Before submission |
| 12 | Privacy manifest, `usesNonExemptEncryption: false`, target API 36, 16 KB pages, store listing assets, age-rating questionnaires | See "Build and config requirements" and "Store listing" | Before submission |
| 13 | Supabase Auth settings: site URL / redirect URLs, OTP expiry and rate limits | Email + code login must work in production | With screens 04–05 |

## App Store and Google Play rules

Checked 9 Nov 2026 against Apple's App Review Guidelines (updated 16 Oct 2026)
and Google Play's Developer Program Policy. Numbers like `5.1.1(v)` are Apple
guideline sections. Re-check the sources before each submission; deadlines move.

### Privacy and data

- A privacy policy is required on both stores, linked in the store console AND
  reachable inside the app. It must list what data is collected, how, every
  use, third parties, retention and deletion, how to withdraw consent, and a
  privacy contact. Google: public HTML page titled "Privacy Policy", not a PDF,
  not geofenced. A working support URL and in-app contact are also required.
  (5.1.1(i), 1.5)
- Guest learning must work without an account; never force login for features
  that don't need one. Ask only for data the feature needs; contact details are
  optional. (5.1.1(v), 5.1.1(x))
- Get consent before collecting analytics, even anonymous, with an easy way to
  withdraw it (an analytics on/off control). Google: an in-app disclosure right
  before collection, not only in the policy. (5.1.1(ii))
- No tracking: no ad SDKs, no linking app data with third-party data. Keep
  `NSPrivacyTracking` false and don't show the tracking prompt. Adding tracking
  later requires App Tracking Transparency. (5.1.2)
- Never reuse data for a new purpose, or send it to a third party (including
  AI services), without disclosure and fresh consent. (5.1.2)
- Ask for permissions only when needed, in context, with clear purpose strings;
  the app must keep working if the user says no. Launch needs no camera,
  microphone or location. (5.1.1(iii)-(iv))
- Keep store disclosures true and current: Apple App Privacy answers and
  Google Data safety form, including data collected by any SDK. Expected types:
  email, user ID / alias, product interaction, report text, crash data; linked
  to the user, not used for tracking. A wrong form can block updates.

### Account deletion

- If accounts exist, deletion must start inside the app (account settings),
  delete the account and its personal data (deactivation doesn't count), and
  include guest/anonymous accounts and anything shared publicly (aliases). No
  email or support call required; a confirmation code step is fine. Tell the
  user how long it takes and confirm when done. Same flow in every country.
  (5.1.1(v))
- Google also requires a public web page where users can request deletion
  without the app; its URL goes in the Play Console data deletion questions.
  Deletion must reach every backend provider that holds the data; disclose any
  data kept for legal reasons.
- Adding Sign in with Apple: revoke its tokens on deletion. Adding
  subscriptions: explain that Apple billing continues and offer immediate
  deletion.

### Content, rights and user-generated content

- Hold a licence for every third-party work (recitation audio, tafsir,
  translations) and keep proof; attach it in App Review notes. Never let users
  download third-party media without authorisation. (5.2.1-5.2.3)
- No inflammatory or mean-spirited religious commentary. (1.1.1, 1.1.5)
- Public aliases, leaderboards or any user text count as user-generated
  content: filter objectionable names, provide in-app report and block, act on
  reports promptly, and (Google) have users accept terms first. (1.2)
- Never claim to be an official app of an organisation. Don't copy another
  app's name, look or brand. (4.1)

### Review readiness

- Submit only finished builds: no crashes, placeholders or dead buttons, and
  the backend live during review. (2.1)
- Give reviewers a working login: email + one-time code can't be received by a
  reviewer, so provide a review account with a fixed code (Google: "app access"
  instructions in Play Console). Explain how to reach every feature in Review
  Notes. (2.1)
- The app must offer real lasting value, not a wrapped website. Ask before
  downloading large extra content (offline audio) and show its size. (4.2,
  4.2.3)
- Public APIs only; no downloaded code that changes features; background modes
  only for their purpose (`audio` for recitation playback). Must work on
  IPv6-only networks. (2.5.1, 2.5.2, 2.5.4, 2.5.5)
- Widgets and notifications only about the app's own content. Notifications
  are never required to use the app; promotional ones need explicit opt-in and
  an in-app opt-out. (2.5.16, 4.5.4) Android 13+: request `POST_NOTIFICATIONS`
  at a moment the user chose, not on first launch, and create the notification
  channel first.
- Use only the system review prompt (`expo-store-review`), never a custom one.
  (5.6.1)

### Login, payments and age

- Email + code is our own account system and needs nothing else. If Google
  sign-in is added, also offer Sign in with Apple (`ios.usesAppleSignIn`). (4.8)
- No ads or purchases at launch. If digital content or subscriptions are ever
  sold: Apple In-App Purchase with restore (subscriptions at least 7 days, what
  the user gets shown before buying) and Google Play Billing; never point users
  to other payment methods. (3.1.1, 3.1.2)
- General audience, not a kids app: never say "for kids" or market to under-13s
  (Google may treat a cartoon mascot in marketing as child-directed; keep the
  hoopoe in store art adult-friendly). Any target age group that includes
  children brings in Google's Families policy. (2.3.8, 5.1.4)
- Answer Apple's age rating questionnaire (4+/9+/13+/16+/18+) and Google's IARC
  questionnaire truthfully, and redo them when features change (leaderboards
  can count as contests; an open in-app web browser can raise Apple's rating to
  16+). Age-assurance laws (Utah, Louisiana, Texas) may require Apple's Declared
  Age Range API or Google's Age Signals API: get legal review before launch.

### Store listing

- Name at most 30 characters, no keyword stuffing, no emoji or ranking/price
  claims in the title. Screenshots show the real app in use, not just splash or
  login. Describe only features that exist; icon and screenshots suitable for
  4+. (2.3.1, 2.3.3, 2.3.7, 2.3.8)
- Apple: declare EU trader status (Digital Services Act) or the app is removed
  from EU storefronts.

### Build and config requirements

- Apple: built with Xcode 26+ and the iOS 26 SDK (since 28 Apr 2026); EAS with
  SDK 58 meets this.
- Google: target API 36 (required since 31 Aug 2026; SDK 58 default) and
  16 KB memory page support (updates blocked without it from 1 Feb 2027; check
  the AAB with `bundletool dump config`). Register the app for Android
  developer verification (from 30 Sep 2026).
- New personal Google Play account: run a closed test with at least 12 testers
  opted in for 14 consecutive days before applying for production.
- Privacy manifest: declare required-reason APIs in `app.json`
  `ios.privacyManifests` (`NSPrivacyAccessedAPITypes`, with reasons such as
  `CA92.1` UserDefaults, `C617.1` file timestamps, `35F9.1` boot time, `E174.1`
  disk space; `1C8F.1` if a widget shares UserDefaults), `NSPrivacyTracking`
  false and `NSPrivacyCollectedDataTypes`. Expo packages' own manifests aren't
  read reliably, so copy their reasons in (https://docs.expo.dev/guides/apple-privacy/).
  Upload to TestFlight to verify: Apple emails any missing reason.
- Third-party SDKs on Apple's commonly-used list must ship their own privacy
  manifest and signature.
- Export compliance: set `ios.config.usesNonExemptEncryption: false` (HTTPS only).
- Purpose strings and background modes go in `ios.infoPlist` (Expo doesn't
  validate them). Strip permissions libraries add but we don't use with
  `android.blockedPermissions`. Increase `android.versionCode` every release.

## Sources

- App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple account deletion: https://developer.apple.com/support/offering-account-deletion-in-your-app/
- Apple App Privacy details: https://developer.apple.com/app-store/app-privacy-details/
- Apple privacy manifests: https://developer.apple.com/documentation/bundleresources/privacy-manifest-files
- Apple upcoming requirements: https://developer.apple.com/news/upcoming-requirements/
- Google User Data policy: https://support.google.com/googleplay/android-developer/answer/10144311
- Google Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- Google account deletion: https://support.google.com/googleplay/android-developer/answer/13327111
- Google target API: https://support.google.com/googleplay/android-developer/answer/11926878
- Google testing for new accounts: https://support.google.com/googleplay/android-developer/answer/14151465
- Google target audience / Families: https://support.google.com/googleplay/android-developer/answer/9867159
- Android 16 KB pages: https://developer.android.com/guide/practices/page-sizes
- Expo app config: https://docs.expo.dev/versions/v58.0.0/config/app/
- Expo unit testing guide: https://docs.expo.dev/develop/unit-testing/
