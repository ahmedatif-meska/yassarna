// Screens to compare with the design, and tap-through flows to verify.
// `design` is the canvas file name (project/<design>.dc.html); `app` is the route.
// A tap is a button's label, or { word: "surah:ayah:position" } for a Quran word
// (the runner looks its text up, so Quran text is never typed here).

const PLAY = "/lesson/play";
const REVEAL = "اكشف المعنى";
const NEXT = "تابع";
const CHECK = "تحقّق";
const GOT_IT = "فهمت";
const FINISH = "أنهِ الدرس";
const ON_DEVICE = "تابع على هذا الجهاز";

// The path the design shows: one word (112:4:4) missed in "tap the word".
const toChoice = [REVEAL, NEXT];
const choiceCorrect = [...toChoice, "الذي يقصده الخلق في حاجاتهم", CHECK];
const tapWrong = [...choiceCorrect, NEXT, { word: "112:4:5" }, CHECK];
const tfCorrect = [...tapWrong, GOT_IT, "صحيح", CHECK];
const MATCH_PAIRS = [
  { word: "112:1:4" }, "واحد لا شريك له",
  { word: "112:2:2" }, "المقصود في الحاجات",
  { word: "112:3:2" }, "يكون له ولد",
  { word: "112:4:4" }, "مثيلًا ونظيرًا",
];
const matchDone = [...tfCorrect, NEXT, ...MATCH_PAIRS];
const repairCorrect = [...matchDone, NEXT, "مثيلًا ونظيرًا", CHECK];

export const screens = [
  { name: "21-preview", design: "IkhPreview", app: "/lesson/preview", waitFor: "ابدأ الدرس" },
  { name: "22-flash-front", design: "IkhFlash", app: PLAY, waitFor: REVEAL },
  { name: "23-flash-back", design: "IkhFlashBack", app: PLAY, waitFor: REVEAL, taps: [REVEAL] },
  // Unanswered states: the canvas only draws them for Al-Kawthar, so compare layout, not text.
  { name: "24a-choice-open", design: "Choice", app: PLAY, waitFor: REVEAL, taps: toChoice },
  { name: "24-choice-correct", design: "IkhChoice", app: PLAY, waitFor: REVEAL, taps: choiceCorrect },
  { name: "25a-tap-open", design: "TapWord", app: PLAY, waitFor: REVEAL, taps: [...choiceCorrect, NEXT] },
  { name: "25-tap-wrong", design: "IkhTapWrong", app: PLAY, waitFor: REVEAL, taps: tapWrong },
  { name: "26a-truefalse-open", design: "TrueFalse", app: PLAY, waitFor: REVEAL, taps: [...tapWrong, GOT_IT] },
  { name: "26-truefalse-correct", design: "IkhTrueFalse", app: PLAY, waitFor: REVEAL, taps: tfCorrect },
  { name: "27-match-done", design: "IkhMatch", app: PLAY, waitFor: REVEAL, taps: matchDone },
  { name: "28-repair-correct", design: "IkhRepair", app: PLAY, waitFor: REVEAL, taps: repairCorrect },
  { name: "29-result", design: "GuestResult", app: PLAY, waitFor: REVEAL, taps: [...repairCorrect, FINISH], settle: 3200 },
  { name: "33-home", design: "GuestHome", app: PLAY, waitFor: REVEAL, taps: [...repairCorrect, FINISH, ON_DEVICE] },
];

const step = (tap, sees) => ({ tap, path: PLAY, sees });

export const flows = [
  {
    name: "guest-lesson-start",
    start: "/welcome",
    waitFor: "ابدأ بدون حساب",
    steps: [
      { tap: "ابدأ بدون حساب", path: "/lesson/preview", sees: "درسك الأول" },
      { tap: "ابدأ الدرس", path: PLAY, sees: "فكّر في معناها قبل أن تكشفه" },
      { tap: REVEAL, path: PLAY, sees: "واحد لا شريك له" },
      { tap: "إغلاق الدرس", path: "/lesson/preview" },
      { tap: "رجوع", path: "/welcome" },
    ],
  },
  {
    // The design's path: 6 steps, one word missed then repaired.
    name: "lesson-one-mistake",
    start: PLAY,
    waitFor: REVEAL,
    steps: [
      step(REVEAL, "١ / ٥"),
      step(NEXT, "ما معنى الكلمة المحددة؟"),
      step("الذي يقصده الخلق في حاجاتهم"),
      step(CHECK, "أحسنت"),
      step(NEXT, "اضغط كلمة واحدة، ثم «تحقّق»"),
      step({ word: "112:4:5" }),
      step(CHECK, "ليس تمامًا"),
      step(GOT_IT, "٤ / ٦"),
      step("صحيح"),
      step(CHECK, "أحسنت"),
      step(NEXT, "٥ / ٦"),
      ...MATCH_PAIRS.map((t) => step(t)),
      step(NEXT, "فرصة ثانية"),
      step("مثيلًا ونظيرًا"),
      step(CHECK, "صحّحتها"),
      // Finish: the result shows this run's numbers, then Home shows the saved totals.
      { tap: FINISH, path: "/lesson/result", sees: "٣ من ٤" },
      { tap: "احفظ تقدّمك بالبريد", path: "/lesson/result", sees: "+٣٥" },
      { tap: ON_DEVICE, path: "/home", sees: "١ من ٣٧" },
      { tap: "إخفاء", path: "/home", sees: "٤ كلمات تعود غدًا" },
      // Reopen the app: progress and the hidden card were saved on the device.
      { goto: "/home", path: "/home", sees: "مسار جزء عمّ" },
      { goto: "/", path: "/", sees: "ابدأ" },
      { tap: "ابدأ", path: "/home", sees: "أهلًا بك" },
    ],
  },
  {
    // No mistakes: 5 steps, no repair round, the last button ends the lesson.
    name: "lesson-all-correct",
    start: PLAY,
    waitFor: REVEAL,
    steps: [
      step(REVEAL),
      step(NEXT),
      step("الذي يقصده الخلق في حاجاتهم"),
      step(CHECK, "أحسنت"),
      step(NEXT),
      step({ word: "112:4:4" }),
      step(CHECK, "أحسنت"),
      step(NEXT, "٤ / ٥"),
      step("صحيح"),
      step(CHECK, "أحسنت"),
      step(NEXT, "٥ / ٥"),
      // A wrong pair first: it must clear, not count as a miss.
      step({ word: "112:1:4" }),
      step("مثيلًا ونظيرًا"),
      ...MATCH_PAIRS.map((t) => step(t)),
      { tap: FINISH, path: "/lesson/result", sees: "٤ من ٤" },
    ],
  },
  {
    // A new learner has nothing saved: Home and the result screen send them to the start.
    name: "no-progress-redirects",
    start: "/welcome",
    waitFor: "ابدأ بدون حساب",
    steps: [
      { goto: "/home", path: "/" },
      { goto: "/lesson/result", path: "/" },
    ],
  },
  {
    // Wrong on multiple choice and true/false: each word gets its own repair step.
    name: "lesson-two-mistakes",
    start: PLAY,
    waitFor: REVEAL,
    steps: [
      step(REVEAL),
      step(NEXT),
      step("الحيّ الذي لا يموت"),
      step(CHECK, "الإجابة الصحيحة"),
      step(GOT_IT, "٣ / ٦"),
      step({ word: "112:4:4" }),
      step(CHECK, "أحسنت"),
      step(NEXT),
      step("خطأ"),
      step(CHECK, "ليس تمامًا"),
      step(GOT_IT, "٥ / ٧"),
      ...MATCH_PAIRS.map((t) => step(t)),
      step(NEXT, "فرصة ثانية"),
      step("المقصود في الحاجات"),
      step(CHECK, "صحّحتها"),
      step(NEXT, "٧ / ٧"),
      step("يكون له ولد"),
      step(CHECK, "صحّحتها"),
    ],
  },
];
