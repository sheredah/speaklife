import type { CefrLevel, LearningGoal } from '@/content/schema/types';

export interface ShadowingDrill {
  id: string;
  titleAr: string;
  level: CefrLevel;
  track: LearningGoal;
  fullTextEn: string;
  fullTextAr: string;
  chunks: { en: string; arHint: string }[];
  connectedSpeechTipAr: string;
  wordStressNoteAr: string;
}

export const SHADOWING_DRILLS: ShadowingDrill[] = [
  {
    id: 'sh_01',
    titleAr: 'الرد على سؤال: احكيلي عن نفسك في الإنترفيو',
    level: 'B1',
    track: 'interviews',
    fullTextEn: "I'm an IT graduate focusing on networking infrastructure, and I enjoy solving real connectivity problems.",
    fullTextAr: 'أنا خريج تكنولوجيا معلومات بركّز على البنية التحتية للشبكات وبحب حل مشاكل الاتصال الحقيقية.',
    chunks: [
      { en: "I'm an IT graduate", arHint: 'أنا خريج IT' },
      { en: 'focusing on networking infrastructure,', arHint: 'بركّز على بنية الشبكات' },
      { en: 'and I enjoy solving real connectivity problems.', arHint: 'وبستمتع بحل مشاكل الشبكة الفعلية' },
    ],
    connectedSpeechTipAr: 'اربط focusing_on بصوت واحد (فوكسينجون)، وخفف نطق "and I" لتبقى "أن-داي" بسلاسة.',
    wordStressNoteAr: 'الضغط الرئيسي في infrastructure على أول مقطع: IN-fra-struc-ture.',
  },
  {
    id: 'sh_02',
    titleAr: 'إبلاغ المدير بمشكلة وحل بديل مؤقت',
    level: 'B1',
    track: 'work',
    fullTextEn: 'The print queue stalled this morning, so I moved urgent files to the backup printer while checking logs.',
    fullTextAr: 'طابور الطباعة وقف الصبح، فنقلت الملفات المستعجلة للطابعة الاحتياطية وأنا بفحص اللوجات.',
    chunks: [
      { en: 'The print queue stalled this morning,', arHint: 'طابور الطباعة وقف الصبح' },
      { en: 'so I moved urgent files to the backup printer', arHint: 'فنقلت الملفات المستعجلة للاحتياطية' },
      { en: 'while checking logs.', arHint: 'وأنا براجع اللوجات' },
    ],
    connectedSpeechTipAr: 'كلمة "moved urgent" بتنطق الـ d داخلة في u مباشرة: موفديرجنت.',
    wordStressNoteAr: 'الشدة على مقاطع الكلمات المحورية: PRINT QUEUE · UR-gent · BACK-up.',
  },
  {
    id: 'sh_03',
    titleAr: 'طلب وقت للتفكير باحترافية في مكالمة',
    level: 'B1',
    track: 'interviews',
    fullTextEn: "That's a great question — let me take a quick second to organize my thoughts cleanly.",
    fullTextAr: 'ده سؤال ممتاز — اديني ثانية سريعة أرتب أفكاري بوضوح.',
    chunks: [
      { en: "That's a great question —", arHint: 'ده سؤال ممتاز' },
      { en: 'let me take a quick second', arHint: 'خليني آخد ثانية سريعة' },
      { en: 'to organize my thoughts cleanly.', arHint: 'عشان أرتب أفكاري صح' },
    ],
    connectedSpeechTipAr: '"take a" بتتربط "تاي-كا"، و"thoughts" حرف الـ th يطلع نَفَس خفيف من طرف اللسان.',
    wordStressNoteAr: 'عَلّي نبرة سؤال/توقف خفيف على GREAT وOR-ganize عشان تبان واثق ومش مرتبك.',
  },
  {
    id: 'sh_04',
    titleAr: 'تهدئة موظف عنده مشكلة VPN',
    level: 'B1',
    track: 'it_support',
    fullTextEn: "No worries at all — let's check if regular sites open on your Wi-Fi first, then refresh your MFA code.",
    fullTextAr: 'ولا يهمك خالص — خلينا نتأكد الأول المواقع العادية بتفتح على الواي فاي وبعدها نجدد كود الـ MFA.',
    chunks: [
      { en: 'No worries at all —', arHint: 'ولا يهمك خالص' },
      { en: "let's check if regular sites open on your Wi-Fi first,", arHint: 'نتأكد من الواي فاي الأول' },
      { en: 'then refresh your MFA code.', arHint: 'وبعدين نجدد الكود' },
    ],
    connectedSpeechTipAr: '"worries at all" في النطق الأمريكي بتتدحرج بسلاسة زي "ووريز أ-تول".',
    wordStressNoteAr: 'أكّد نغمة الطمأنة في NO WOR-ries على المقطع الأول.',
  },
  {
    id: 'sh_05',
    titleAr: 'شرح بطء الشبكة لشخص غير تقني',
    level: 'B2',
    track: 'networking',
    fullTextEn: 'Traffic briefly took a slower backup route for extra checks, so we fixed the priority and speed returned.',
    fullTextAr: 'الترافيك مشي لحظة في طريق احتياطي أبطأ للفحص، فظبّطنا الأولوية والسرعة رجعت طبيعية.',
    chunks: [
      { en: 'Traffic briefly took a slower backup route', arHint: 'الترافيك مشي في مسار أبطأ' },
      { en: 'for extra checks,', arHint: 'لفحوصات إضافية' },
      { en: 'so we fixed the priority and speed returned.', arHint: 'فظبطنا الأولوية والسرعة رجعت' },
    ],
    connectedSpeechTipAr: '"took a" و"fixed the" الـ d في fixed بتتخفف وسط الجملة السريعة.',
    wordStressNoteAr: 'الضغط في priority على المقطع التاني: pri-OR-i-ty.',
  },
  {
    id: 'sh_06',
    titleAr: 'طمأنة الإدارة بعد تنبيه SIEM أمني',
    level: 'B2',
    track: 'cybersecurity',
    fullTextEn: 'No customer data was accessed; MFA blocked the suspicious login and we already rotated credentials.',
    fullTextAr: 'مفيش أي بيانات عملاء اتفتحت؛ التحقق الثنائي وقف الدخول المشبوه وإحنا غيّرنا بيانات الدخول بالفعل.',
    chunks: [
      { en: 'No customer data was accessed;', arHint: 'مفيش بيانات عملاء اتسحبت' },
      { en: 'MFA blocked the suspicious login', arHint: 'الـ MFA صد الدخول الغريب' },
      { en: 'and we already rotated credentials.', arHint: 'وغيّرنا الباسوردات خلاص' },
    ],
    connectedSpeechTipAr: '"blocked the" تطلع الـ t بتاعة blocked مشدودة قبل th بدون فاصل مبالغ فيه.',
    wordStressNoteAr: 'الضغط على NO في أول الجملة بيطمن الإدارة من أول ثانية.',
  },
  {
    id: 'sh_07',
    titleAr: 'تعديل طلب غلط في المطعم بذوق',
    level: 'A2',
    track: 'travel',
    fullTextEn: 'Excuse me, sorry for the trouble, I asked for no onions — could we get a fresh plate, please?',
    fullTextAr: 'لو سمحت آسف على الإزعاج، أنا كنت طلبت من غير بصل — ممكن طبق جديد؟',
    chunks: [
      { en: 'Excuse me, sorry for the trouble,', arHint: 'لو سمحت آسف على الإزعاج' },
      { en: 'I asked for no onions —', arHint: 'طلبت من غير بصل' },
      { en: 'could we get a fresh plate, please?', arHint: 'ممكن طبق جديد من فضلك؟' },
    ],
    connectedSpeechTipAr: '"could we get a" بتنطق متصلة: كود وي غِت-أ.',
    wordStressNoteAr: 'أكّد كلمة NO قبل onions عشان تبقى الرسالة واضحة بذوق.',
  },
  {
    id: 'sh_08',
    titleAr: 'الاستفسار في المطار عن رحلة الترانزيت',
    level: 'B1',
    track: 'travel',
    fullTextEn: "Since our flight is running forty minutes late, I'm worried I might miss my connecting flight.",
    fullTextAr: 'بما إن طيارتنا متأخرة أربعين دقيقة، قلقان يفوتني طيارة الترانزيت التانية.',
    chunks: [
      { en: 'Since our flight is running forty minutes late,', arHint: 'عشان طيارتنا متأخرة 40 دقيقة' },
      { en: "I'm worried I might miss", arHint: 'قلقان إنه يفوتني' },
      { en: 'my connecting flight.', arHint: 'طيارة الترانزيت بتاعتي' },
    ],
    connectedSpeechTipAr: '"flight is" بتنطق في الأمريكي مع T مخففة (فلاي-دِز).',
    wordStressNoteAr: 'الشدة على con-NEC-ting وLATE.',
  },
  {
    id: 'sh_09',
    titleAr: 'وصف الأعراض عند الدكتور بالمدة الصحيحة',
    level: 'B1',
    track: 'everyday',
    fullTextEn: "I've had a mild fever and a persistent dry cough for three days, plus morning fatigue.",
    fullTextAr: 'عندي سخونية خفيفة وكحة ناشفة مستمرة بقالي تلات أيام، غير تعب الصبح.',
    chunks: [
      { en: "I've had a mild fever", arHint: 'عندي سخونية خفيفة' },
      { en: 'and a persistent dry cough for three days,', arHint: 'وكحة ناشفة بقالي 3 أيام' },
      { en: 'plus morning fatigue.', arHint: 'مع إرهاق الصبح' },
    ],
    connectedSpeechTipAr: '"I’ve had a" تتنطق متصلة بسلاسة (آيڤ هاد-أ).',
    wordStressNoteAr: 'fatigue الشدة في المقطع التاني: fa-TIGUE (والنطق فَتيج).',
  },
  {
    id: 'sh_10',
    titleAr: 'حكي روتين الصبح والقهوة مع صاحبك',
    level: 'A2',
    track: 'everyday',
    fullTextEn: 'Waking up slightly earlier lets me brew fresh coffee and review five English phrases before traffic.',
    fullTextAr: 'الصحيان بدري شوية بيخليني أعمل قهوة طازة وأراجع خمس جمل إنجليزي قبل الزحمة.',
    chunks: [
      { en: 'Waking up slightly earlier', arHint: 'الصحيان بدري شوية' },
      { en: 'lets me brew fresh coffee', arHint: 'بيخليني أعمل قهوة طازة' },
      { en: 'and review five English phrases before traffic.', arHint: 'وأراجع 5 جمل قبل الزحمة' },
    ],
    connectedSpeechTipAr: '"Waking up" اربط الـ ng مع الـ u: وايكن-جَب.',
    wordStressNoteAr: 'الضغط على SLIGHT-ly وFRESH.',
  },
  {
    id: 'sh_11',
    titleAr: 'الاعتذار المهني عن التأخير وبداية الاجتماع',
    level: 'B1',
    track: 'work',
    fullTextEn: "Apologies for the slight delay — heavy traffic slowed me down, and I'm ready to jump right in.",
    fullTextAr: 'بعتذر على التأخير البسيط — الزحمة أخرتني، وأنا جاهز نبدأ حالًا.',
    chunks: [
      { en: 'Apologies for the slight delay —', arHint: 'بعتذر عن التأخير البسيط' },
      { en: 'heavy traffic slowed me down,', arHint: 'الزحمة عطلتني' },
      { en: "and I'm ready to jump right in.", arHint: 'وأنا جاهز نبدأ فورًا' },
    ],
    connectedSpeechTipAr: '"jump right in" بتتقال متصلة كوحدة واحدة: جمب راي-تِن.',
    wordStressNoteAr: 'a-POL-o-gies الشدة على المقطع التاني POL.',
  },
  {
    id: 'sh_12',
    titleAr: 'الاختلاف باحترام في اجتماع مراجعة تصميم',
    level: 'B2',
    track: 'work',
    fullTextEn: 'I see your point about shipping faster; however, skipping automated tests could create risk later.',
    fullTextAr: 'فاهم وجهة نظرك في السرعة؛ لكن تفويت الاختبارات التلقائية ممكن يعمل خطر بعدين.',
    chunks: [
      { en: 'I see your point about shipping faster;', arHint: 'فاهم نقطتك في سرعة النشر' },
      { en: 'however, skipping automated tests', arHint: 'لكن تفويت الاختبارات' },
      { en: 'could create risk later.', arHint: 'ممكن يسبب مخاطرة بعدين' },
    ],
    connectedSpeechTipAr: 'اقف وقفة صغيرة جدًا بعد however عشان تفصل الفكرة باحترام ووضوح.',
    wordStressNoteAr: 'الضغط على SEE your point وعلى how-EV-er.',
  },
];
