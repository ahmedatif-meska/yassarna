/**
 * Interface copy for the lesson activities, taken from the design canvas
 * (screens 10–18 and 22–28). Don't add or reword strings here without Ahmed's
 * approval (golden rule G6).
 */
export const copy = {
  check: 'تحقّق',
  next: 'تابع',
  finish: 'أنهِ الدرس',
  understood: 'فهمت',

  correctTitle: 'أحسنت',
  repairedTitle: 'صحّحتها',
  incorrectTitle: 'ليس تمامًا',
  correctAnswerLabel: 'الإجابة الصحيحة: ',
  correctWordLabel: 'الكلمة الصحيحة: ',
  yourAnswerTag: 'إجابتك',
  correctAnswerTag: 'الإجابة الصحيحة',
  returnsLaterNote: 'سنعيد هذه الكلمة في آخر الدرس، ثم غدًا.',
  returnsTomorrowNote: 'ستعود في مراجعة الغد لتثبت.',
  closeBubble: 'قريب! لنراجعها معًا.',

  flashcard: {
    label: 'بطاقة تعلّم',
    front: 'تعرّف على الكلمة في آيتها.',
    back: 'هذا معنى الكلمة في آيتها.',
  },
  choice: {
    label: 'اختيار من متعدد',
    instruction: 'اختر المعنى الصحيح للكلمة.',
    question: 'ما معنى الكلمة المحددة؟',
  },
  tapWord: {
    label: 'اختر الكلمة من الآية',
    /**
     * NOT FROM THE DESIGN: the canvas only has a lesson-specific instruction
     * for Al-Kawthar. Written to its pattern; needs Ahmed's approval.
     */
    instruction: 'اضغط الكلمة التي تحمل هذا المعنى.',
    meaningLabel: 'المعنى',
    hint: 'اضغط كلمة واحدة، ثم «تحقّق»',
    closeBubble: 'قريب! انظر أين الكلمة.',
  },
  trueFalse: {
    label: 'صح أم خطأ',
    instruction: 'هل هذا المعنى صحيح؟',
    statementLabel: 'معنى الكلمة المحددة',
  },
  match: {
    label: 'صِل كل كلمة بمعناها',
    done: 'أحسنت، طابقت الكلمات الأربع.',
  },
  result: {
    title: 'أتممت درسك الأول',
    wordsLearned: 'كلمات تعرّفت عليها',
    of: 'من',
    firstTryLabel: 'صحيحة من أول مرة',
    repairedLabel: 'صحّحتها لاحقًا',
    pointsLabel: 'نقطة',
    deviceOnlyTitle: 'تقدّمك محفوظ على هذا الجهاز فقط',
    deviceOnlyBody: 'إذا حذفت التطبيق أو غيّرت هاتفك فلن نستطيع استعادته. احفظه ببريدك في أقل من دقيقة.',
    saveByEmail: 'احفظ تقدّمك بالبريد',
    continueOnDevice: 'تابع على هذا الجهاز',
  },
  repair: {
    label: 'مراجعة الخطأ',
    noticeTitle: 'فرصة ثانية',
    noticeBody: 'كلمة أخطأت فيها قبل قليل.',
    correctBubble: 'تذكّرتها هذه المرة!',
  },
} as const;
