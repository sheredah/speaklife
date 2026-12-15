import type { CefrLevel, LearningGoal } from '@/content/schema/types';

export interface SimChoice {
  id: string;
  textEn: string;
  tier: 'weak' | 'natural' | 'pro';
  feedbackAr: string;
}

export interface SimTurn {
  id: string;
  partnerSpeaker: string;
  partnerEn: string;
  partnerAr: string;
  userGoalAr: string;
  hintAr: string;
  expectedKeywords: string[];
  naturalUpgradeEn: string;
  proUpgradeEn: string;
  choices: SimChoice[];
}

export interface SimulatorScenario {
  id: string;
  titleAr: string;
  titleEn: string;
  partnerRole: string;
  level: CefrLevel;
  track: LearningGoal;
  contextAr: string;
  turns: SimTurn[];
}

export const SIMULATOR_SCENARIOS: SimulatorScenario[] = [
  {
    id: 'sim_hr_interview',
    titleAr: 'إنترفيو HR — عرّف نفسك والرد تحت الضغط',
    titleEn: 'HR Interview: Intro & Gaps',
    partnerRole: 'Sarah (HR Recruiter)',
    level: 'B1',
    track: 'interviews',
    contextAr: 'أول 5 دقايق في مكالمة HR لوظيفة دعم فني أو شبكات — هدفك تبان واثق ومباشر.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Sarah',
        partnerEn: 'Hi! Thanks for joining today. To kick things off, tell me briefly about yourself.',
        partnerAr: 'أهلًا بيك! شكرًا على وقتك النهاردة. كبداية، احكيلي باختصار عن نفسك.',
        userGoalAr: 'عرف اسمك، تخصصك/خريج إيه، وركزت على إيه في تدريباتك أو مشاريعك.',
        hintAr: 'اذكر خريج سنة كام + مجال تركيزك العملي (مثل Networking أو IT Support أو Cybersecurity).',
        expectedKeywords: ['graduate', 'it', 'network', 'support', 'security', 'experience', 'focus', 'name'],
        naturalUpgradeEn: "Hi Sarah! I'm an IT graduate focusing on networking and system support, and I built hands-on lab experience through my internships.",
        proUpgradeEn: "Thanks for having me, Sarah. I'm an IT graduate specializing in network infrastructure and practical troubleshooting, backed by real internship labs.",
        choices: [
          {
            id: 'c1',
            textEn: 'I am 22 years, my name Ahmed, I love computer.',
            tier: 'weak',
            feedbackAr: 'خلي بالك من I have/am 22 years ومن التركيز على الهواية بدون ذكر مهارة عملية للوظيفة.',
          },
          {
            id: 'c2',
            textEn: "Hi Sarah, thanks for having me! I'm an IT graduate focusing on networking and hands-on troubleshooting.",
            tier: 'natural',
            feedbackAr: 'بداية طبيعية جدًا ومريحة، ربطت تعليمك بمهارة عملية فورًا.',
          },
          {
            id: 'c3',
            textEn: "Thank you for the opportunity. I'm an IT specialist with hands-on lab experience in network support and firewall administration.",
            tier: 'pro',
            feedbackAr: 'ممتازة ومباشرة على مقاس الوظيفة في 10 ثواني!',
          },
        ],
      },
      {
        id: 't2',
        partnerSpeaker: 'Sarah',
        partnerEn: "That sounds solid. Tell me, how do you handle a technical question you don't know the answer to?",
        partnerAr: 'كلام جميل. قولي بقى، بتتصرف إزاي لو اتسألت سؤال تقني متعرفش إجابته؟',
        userGoalAr: 'بيّن إنك صريح مابتألفش، وبتعرف تبحث وتتحقق وتوصل للحل.',
        hintAr: 'ابعد عن "I don’t know" وتقفيل الكلام. وضّح خطوتك: أعترف بصدق + أدوّر في التوثيق أو اللوجات + أرجع بإجابة دقيقة.',
        expectedKeywords: ['honest', 'research', 'check', 'docs', 'learn', 'find', 'ask', 'verify'],
        naturalUpgradeEn: "I'm honest when I'm not sure, then I check the official docs and logs to verify the right answer quickly.",
        proUpgradeEn: "I never guess on live systems — I'm transparent about gaps, trace logs or documentation, and follow up quickly with a verified fix.",
        choices: [
          {
            id: 'c1',
            textEn: 'I just say I do not know and skip it.',
            tier: 'weak',
            feedbackAr: 'مباشرة أكتر من اللازم ومبتبيّنش إنك بتعرف تحل أو تدور.',
          },
          {
            id: 'c2',
            textEn: "I'm honest that I need to verify it, then I check logs or official docs and follow up fast.",
            tier: 'natural',
            feedbackAr: 'رد ذكي جدًا وبيطمن أي مدير أو HR إنك مسؤول.',
          },
          {
            id: 'c3',
            textEn: "I don't guess with critical systems. I acknowledge the gap calmly, research verified documentation, and get back promptly.",
            tier: 'pro',
            feedbackAr: 'صياغة احترافية B2 تدي انطباع ثقة عالية.',
          },
        ],
      },
      {
        id: 't3',
        partnerSpeaker: 'Sarah',
        partnerEn: 'Great answer! Before we wrap up, what are your salary expectations for this role?',
        partnerAr: 'إجابة ممتازة! قبل ما نخلص، إيه توقعاتك للراتب في الدور ده؟',
        userGoalAr: 'رد بأدب ومرونة أو اذكر رينج متناسب مع السوق بدون جفاف.',
        hintAr: 'استخدم مصطلحات زي competitive package أو market range بدل I want X money.',
        expectedKeywords: ['range', 'package', 'market', 'flexible', 'open', 'expectation', 'fair', 'competitive'],
        naturalUpgradeEn: "I'm flexible and looking for a fair package aligned with market benchmarks and my hands-on skills.",
        proUpgradeEn: "Based on current market benchmarks and the responsibilities we discussed, I'm targeting a competitive compensation package, and I'm open to discussing the full structure.",
        choices: [
          {
            id: 'c1',
            textEn: 'I want money 20,000 pounds minimum.',
            tier: 'weak',
            feedbackAr: 'صياغة "want money" جافة جدًا في الـ HR — استخدم compensation أو range.',
          },
          {
            id: 'c2',
            textEn: "I'm open to a fair package aligned with your team scale and current market rates.",
            tier: 'natural',
            feedbackAr: 'متوازنة جدًا ومحترمة.',
          },
          {
            id: 'c3',
            textEn: "I'm flexible depending on the overall compensation package and growth scope, targeting a competitive market range.",
            tier: 'pro',
            feedbackAr: 'احترافية جدًا وبتسيب مساحة للتفاوض الذكي.',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_manager_problem',
    titleAr: 'مناقشة مشكلة عطل مع مديرك في الشغل',
    titleEn: 'Explaining a Work Issue to Your Manager',
    partnerRole: 'Khaled (IT Manager)',
    level: 'B1',
    track: 'work',
    contextAr: 'المدير بيسألك ليه الخدمة وقعت الصبح وعايز يفهم السبب والحل اللي عملته.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Khaled',
        partnerEn: 'Morning! Accounting just called saying the main printer server stopped responding. Do you know what happened?',
        partnerAr: 'صباح الخير! الحسابات لسه متصلين بيقولوا سيرفر الطابعات وقف. عندك فكرة إيه اللي حصل؟',
        userGoalAr: 'وضّح إنك عارف بالمشكلة وشغال على فحص السبب ووفرت حل مؤقت لو أمكن.',
        hintAr: 'ابدأ بطمأنة المدير، واذكر الخطوة اللي بتعملها دلوقتي بدون ارتباك.',
        expectedKeywords: ['check', 'investigate', 'spooler', 'workaround', 'looking', 'aware', 'restart', 'logs'],
        naturalUpgradeEn: "Yes, I'm looking into it right now. I found the print queue stalled, so I'm checking logs and giving them a backup printer.",
        proUpgradeEn: "I'm already on it. I noticed the print spooler froze after an update, so I moved urgent files to the backup printer while I isolate the root cause.",
        choices: [
          {
            id: 'c1',
            textEn: 'No idea, I will ask someone else later.',
            tier: 'weak',
            feedbackAr: 'بيحسس المدير إنك بتتهرب — طمّنه الأول إنك بتابع.',
          },
          {
            id: 'c2',
            textEn: "Yes, I'm checking it right now. In the meantime, I routed their urgent jobs to the backup printer.",
            tier: 'natural',
            feedbackAr: 'ممتازة! وريت مبادرة + حل بديل يمشي الشغل.',
          },
          {
            id: 'c3',
            textEn: "I'm actively investigating the spooler crash now and deployed a quick workaround so accounting stays unblocked.",
            tier: 'pro',
            feedbackAr: 'مستوى احترافي B2 ممتاز جدًا.',
          },
        ],
      },
      {
        id: 't2',
        partnerSpeaker: 'Khaled',
        partnerEn: 'Good call on the backup printer. Roughly how long until the primary server is stable again?',
        partnerAr: 'تصرف ذكي في الطابعة الاحتياطية. تقريبًا قدامنا قد إيه والسيرفر الأساسي يرجع مستقر؟',
        userGoalAr: 'ادي تقدير وقت واقعي واوعده تتابعه أول بأول.',
        hintAr: 'قول مدة واقعية + keep you posted أو follow up.',
        expectedKeywords: ['minutes', 'hour', 'estimate', 'update', 'posted', 'around', 'soon', 'verify'],
        naturalUpgradeEn: 'About twenty minutes after clearing the driver conflict, and I will keep you posted right away.',
        proUpgradeEn: 'I estimate around twenty to thirty minutes to patch the driver and verify stability; I will send you an update as soon as it is live.',
        choices: [
          {
            id: 'c1',
            textEn: 'Maybe five seconds or two days, not sure.',
            tier: 'weak',
            feedbackAr: 'التقدير العشوائي بيفقد الثقة — ادي رينج منطقي هادي.',
          },
          {
            id: 'c2',
            textEn: 'Around twenty minutes to verify the fix, and I will keep you posted as soon as it is back.',
            tier: 'natural',
            feedbackAr: 'واضحة ومطمنة للمدير.',
          },
          {
            id: 'c3',
            textEn: 'Roughly twenty-five minutes once we roll back the bad driver; I will send a confirmation email as soon as service normalizes.',
            tier: 'pro',
            feedbackAr: 'احترافية جدًا وفيها أسلوب الشغل النظيف.',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_network_interview',
    titleAr: 'إنترفيو Network Engineer — شرح عطل DNS وLatency',
    titleEn: 'Network Interview: DNS & Latency',
    partnerRole: 'Eng. Tarek (Senior Network Lead)',
    level: 'B2',
    track: 'networking',
    contextAr: 'بتتقيّم على طريقة تفكيرك وإنجليزيتك التقنية لما تشرح مشكلة لمستخدمين بتشتكي من بطء الإنترنت.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Eng. Tarek',
        partnerEn: 'Suppose one branch reports very slow portals, though speedtest looks normal. Where do you start?',
        partnerAr: 'افترض إن فرع بيشتكي إن المواقع بتفتح ببطء شديد رغم إن سرعة الداونلود عادية. هتبدأ تفحص فين؟',
        userGoalAr: 'اذكر خطواتك بالترتيب: تفحص DNS، Ping/Traceroute، وPacket Loss / Latency.',
        hintAr: 'رتّب كلامك بـ First, Next, Then واذكر DNS وping / traceroute.',
        expectedKeywords: ['dns', 'ping', 'traceroute', 'latency', 'packet', 'gateway', 'first', 'check'],
        naturalUpgradeEn: 'First I check DNS resolution, then run ping and traceroute to spot packet loss or high latency hops.',
        proUpgradeEn: 'I would isolate DNS delay first using nslookup, then run continuous ping and traceroute from the branch gateway to detect packet loss or upstream latency.',
        choices: [
          {
            id: 'c1',
            textEn: 'I tell them turn off and on the router always.',
            tier: 'weak',
            feedbackAr: 'الريستارت الأعمى من غير فحص DNS أو Ping بيبيّن قلة منهجية في الإنترفيو.',
          },
          {
            id: 'c2',
            textEn: 'First I would test DNS resolution, then run ping and traceroute to check for packet loss or latency.',
            tier: 'natural',
            feedbackAr: 'ترتيب منطقي وسليم جدًا.',
          },
          {
            id: 'c3',
            textEn: 'I would verify whether it is a DNS lookup bottleneck first, then use traceroute and interface counters to pinpoint latency or packet loss.',
            tier: 'pro',
            feedbackAr: 'إجابة سينيور بمصطلحات دقيقة وطبيعية!',
          },
        ],
      },
      {
        id: 't2',
        partnerSpeaker: 'Eng. Tarek',
        partnerEn: 'Nice. Now explain why a secondary firewall caused latency to an executive who hates jargon.',
        partnerAr: 'ممتاز. دلوقتي اشرحلي نفس السبب لمدير مالي مش فاهم مصطلحات شبكات.',
        userGoalAr: 'بسّط المفهوم بتشبيه سهل بدون كلمات تقنية تقيلة.',
        hintAr: 'استخدم تشبيه المرور/البوابة (traffic bottleneck / inspection delay) مع أثرها على الشغل.',
        expectedKeywords: ['simple', 'traffic', 'slow', 'check', 'backup', 'route', 'delay', 'fix'],
        naturalUpgradeEn: 'Traffic was taking a longer inspection lane through our backup link, so we routed it back cleanly and fixed the delay.',
        proUpgradeEn: 'Think of it like traffic taking a slower inspection checkpoint on a backup highway — we adjusted the lane priority so your portals load smoothly again.',
        choices: [
          {
            id: 'c1',
            textEn: 'Because BGP AS path prepending and asymmetric NAT routing dropped TCP SYN-ACK.',
            tier: 'weak',
            feedbackAr: 'ده تقيل جدًا على شخص غير تقني وهيتوه منك!',
          },
          {
            id: 'c2',
            textEn: 'Traffic briefly took a slower backup route for extra checks; we adjusted it so pages load fast again.',
            tier: 'natural',
            feedbackAr: 'بسيطة وبتوصل الفكرة في 5 ثواني.',
          },
          {
            id: 'c3',
            textEn: 'It worked like a temporary security checkpoint bottleneck on a side road — we cleared the path and restored normal speed.',
            tier: 'pro',
            feedbackAr: 'ممتازة! تشبيه ذكي بدون أي حشو تقني.',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_restaurant_order',
    titleAr: 'في المطعم — تعديل طلب غلط واطلب الحساب بذوق',
    titleEn: 'Restaurant: Fixing a Wrong Order',
    partnerRole: 'Waiter',
    level: 'A2',
    track: 'everyday',
    contextAr: 'طلبت ساندوتش من غير بصل وسلطة، بس الأوردر جالك فيه بصل ومن غير شوكة.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Waiter',
        partnerEn: 'Here is your chicken platter! Is everything okay with your order so far?',
        partnerAr: 'اتفضل طبق الفراخ! هل كل حاجة تمام في طلبك لحد دلوقتي؟',
        userGoalAr: 'بلغ الجارسون بأدب إن الطلب طلع مختلف أو ناقص حاجة.',
        hintAr: 'ابدأ بـ Excuse me / Actually, I asked for... no onions.',
        expectedKeywords: ['excuse', 'actually', 'asked', 'without', 'swap', 'onions', 'cutlery', 'wrong'],
        naturalUpgradeEn: "Actually, sorry to bother you, I asked for this without onions — could we swap it, please?",
        proUpgradeEn: "Everything smells great, though I think there was a small mix-up — I requested no onions due to an allergy. Could we get a fresh plate, please?",
        choices: [
          {
            id: 'c1',
            textEn: 'Wrong plate! Take back now!',
            tier: 'weak',
            feedbackAr: 'اللهجة دي هجومية في المطاعم — ضيف Actually وCould we.',
          },
          {
            id: 'c2',
            textEn: "Actually, I asked for it without onions — would you mind swapping it when you get a chance?",
            tier: 'natural',
            feedbackAr: 'لطيفة وذوق ومحددة جدًا.',
          },
          {
            id: 'c3',
            textEn: "Excuse me, sorry for the trouble, there's a small mix-up with the onions — could you replace this plate, please?",
            tier: 'pro',
            feedbackAr: 'شيك جدًا ومحترمة.',
          },
        ],
      },
      {
        id: 't2',
        partnerSpeaker: 'Waiter',
        partnerEn: 'My apologies, we fixed that right away! Ready for the check, or anything else?',
        partnerAr: 'بعتذر لحضرتك، اتبدل فورًا! جاهزين للحساب ولا تحبوا حاجة تانية؟',
        userGoalAr: 'اطلب الحساب مع التقسيم لو معاك أصحاب أو دفع بالكارت.',
        hintAr: 'اسأل: Could we have the bill / check, and do you take card?',
        expectedKeywords: ['bill', 'check', 'card', 'split', 'please', 'ready', 'thank'],
        naturalUpgradeEn: 'We are all set, thanks! Could we have the check and pay by card?',
        proUpgradeEn: "Everything tasted great, thank you. Whenever you're ready, could we split the check onto two cards?",
        choices: [
          {
            id: 'c1',
            textEn: 'Give paper money total fast.',
            tier: 'weak',
            feedbackAr: 'مبهمة — قول Could we get the check / bill please.',
          },
          {
            id: 'c2',
            textEn: "Yes, we're ready for the bill, thanks! Can we pay by card?",
            tier: 'natural',
            feedbackAr: 'طبيعية 100%.',
          },
          {
            id: 'c3',
            textEn: "Everything was delicious, thank you. Whenever you're ready, could we grab the bill and split it evenly?",
            tier: 'pro',
            feedbackAr: 'تعبير مطاعم طبيعي وراقي جدًا.',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_it_vpn_call',
    titleAr: 'مكالمة IT Support — حل مشكلة VPN لموظف متوتر',
    titleEn: 'IT Support: Calming a VPN Caller',
    partnerRole: 'Nadia (Sales Rep)',
    level: 'B1',
    track: 'it_support',
    contextAr: 'موظفة مبيعات متوترة ومش عارفة تدخل على الـ VPN قبل مكالمة مهمة.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Nadia',
        partnerEn: "Hi! My VPN keeps spinning and won't connect at all, and I have a client pitch in fifteen minutes!",
        partnerAr: 'ألو! الـ VPN بيلف ومش راضي يدخل خالص، وعندي برزنتيشن لعميل كمان ربع ساعة!',
        userGoalAr: 'هدّيها الأول، وبعدها اسأل سؤال تشخيصي محدد (هل النت العادي شغال / رسالة الخطأ إيه).',
        hintAr: 'ابدأ بالتعاطف (No worries, let’s sort this out fast) وبعدين اسأل سؤال واحد واضح.',
        expectedKeywords: ['worries', 'help', 'internet', 'error', 'wifi', 'message', 'reassure', 'check'],
        naturalUpgradeEn: "Don't worry, Nadia — let's get you online fast. First, are websites loading normally, and do you see any error code?",
        proUpgradeEn: "I understand how urgent that is — let's tackle it right now. Are regular sites opening on your Wi-Fi, or did an MFA prompt expire?",
        choices: [
          {
            id: 'c1',
            textEn: 'Write me your problem fast and wait.',
            tier: 'weak',
            feedbackAr: 'دي جملة ترجمة حرفية بتوتر العميل أكتر.',
          },
          {
            id: 'c2',
            textEn: "Don't worry, let's get you connected before your call. First, can regular websites load on your Wi-Fi?",
            tier: 'natural',
            feedbackAr: 'ممتازة! جمعت بين الطمأنة وأول خطوة فحص.',
          },
          {
            id: 'c3',
            textEn: "I hear you, let's prioritize getting you back online immediately. Are you seeing a credential timeout or general Wi-Fi drop?",
            tier: 'pro',
            feedbackAr: 'احترافية جدًا وتفكير Help Desk سليم.',
          },
        ],
      },
      {
        id: 't2',
        partnerSpeaker: 'Nadia',
        partnerEn: 'Websites load fine, wait — the VPN says "Authentication failed — token expired." What should I do?',
        partnerAr: 'المواقع بتفتح عادي، ثواني — مكتوب فشل المصادقة وإن التوكن انتهى. أعمل إيه؟',
        userGoalAr: 'اشرح الحل بخطوة سهلة وواضحة من غير تعقيد.',
        hintAr: 'قولها تفتح تطبيق الـ MFA / Authenticator وتدخل الكود الجديد أو تقفل وتفتح الـ VPN.',
        expectedKeywords: ['password', 'code', 'mfa', 'token', 'sign', 're-enter', 'authenticator', 'reconnect'],
        naturalUpgradeEn: 'Easy fix! Just close the VPN prompt, open your authenticator app for a fresh 6-digit code, and sign back in.',
        proUpgradeEn: "That's a simple MFA token timeout. Completely quit the VPN client, approve the fresh sign-in prompt on your phone, and reconnect.",
        choices: [
          {
            id: 'c1',
            textEn: 'Your certificate token handshake dropped, reconfigure TLS.',
            tier: 'weak',
            feedbackAr: 'تقيلة جدًا على موظفة مبيعات!',
          },
          {
            id: 'c2',
            textEn: 'Easy fix — please open your authenticator app for a fresh code and try signing into the VPN once more.',
            tier: 'natural',
            feedbackAr: 'بسيطة ومباشرة ومشجعة.',
          },
          {
            id: 'c3',
            textEn: "That's just an expired MFA token. Refresh your mobile authenticator code, reconnect now, and stay on the line with me while it clears.",
            tier: 'pro',
            feedbackAr: 'هايلة جدًا — وضوح + خدمة عملاء ممتازة.',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_airport_delay',
    titleAr: 'في المطار — رحلة اتأخرت وسؤال عن الترانزيت',
    titleEn: 'Airport: Delayed Flight & Gate Help',
    partnerRole: 'Gate Agent',
    level: 'B1',
    track: 'travel',
    contextAr: 'طيارتك اتأخرت ساعة وانت خايف يفوتك رحلة الترانزيت التانية.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Gate Agent',
        partnerEn: 'Good afternoon, welcome to the boarding desk. How can I help you today?',
        partnerAr: 'مساء الخير، أهلاً بحضرتك في مكتب الصعود. أساعدك إزاي النهاردة؟',
        userGoalAr: 'اسأل بلطف عن مدة التأخير وهل هتلحق رحلة الترانزيت (connecting flight) ولا لأ.',
        hintAr: 'استخدم connecting flight وlayover واسأل لو محتاج إعادة حجز.',
        expectedKeywords: ['delay', 'connecting', 'flight', 'miss', 'layover', 'rebook', 'gate', 'make'],
        naturalUpgradeEn: "Hi, I noticed our flight is delayed — I have a short connecting flight after this. Will I still make it?",
        proUpgradeEn: "Good afternoon. Since this leg is delayed by an hour, I'm worried I might miss my connecting flight — could we check my itinerary options?",
        choices: [
          {
            id: 'c1',
            textEn: 'Why late? I will miss next plane now!',
            tier: 'weak',
            feedbackAr: 'متوترة أوي ومفيهاش كلمات المطار الصح زي connecting flight.',
          },
          {
            id: 'c2',
            textEn: "Hi, our flight is delayed and I'm worried about my connecting flight. Could you check if I'll still make it?",
            tier: 'natural',
            feedbackAr: 'ممتازة وواضحة جدًا.',
          },
          {
            id: 'c3',
            textEn: "Excuse me, because of this delay I only have thirty minutes for my layover — if I miss the connection, could you confirm my rebooking options?",
            tier: 'pro',
            feedbackAr: 'ممتازة جدًا وبأسلوب مسافر محترف.',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_doctor_clinic',
    titleAr: 'في العيادة — وصف الأعراض للدكتور بدقة',
    titleEn: 'At the Clinic: Describing Symptoms',
    partnerRole: 'Dr. Hany',
    level: 'B1',
    track: 'everyday',
    contextAr: 'عندك سخونية خفيفة وكحة بقالها 3 أيام، والدكتور بيسألك توصف اللي حاسس بيه.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Dr. Hany',
        partnerEn: 'Hello! Come in and have a seat. What symptoms brought you in today, and how long have they lasted?',
        partnerAr: 'أهلاً بيك! اتفضل اقعد. إيه الأعراض اللي حاسس بيها النهاردة وبقالها قد إيه؟',
        userGoalAr: 'اوصف أعراضك والمدة الصح بـ for three days.',
        hintAr: 'اذكر أعراض مثل sore throat / fever / cough واستخدم for + المدة (مش since three days).',
        expectedKeywords: ['fever', 'cough', 'throat', 'dizzy', 'days', 'for', 'tired', 'headache'],
        naturalUpgradeEn: "I've had a dry cough and mild fever for three days, and my throat feels sore in the mornings.",
        proUpgradeEn: "Thanks, Doctor. For the past three days I've been running a mild fever with a dry cough, fatigue, and slight dizziness.",
        choices: [
          {
            id: 'c1',
            textEn: 'I sick since three days and throat hurt.',
            tier: 'weak',
            feedbackAr: 'خد بالك: since بيجي بعدها بداية الوقت، إنما المدة تاخد for + have been/have had!',
          },
          {
            id: 'c2',
            textEn: "I've had a sore throat and dry cough for three days, plus a mild fever.",
            tier: 'natural',
            feedbackAr: 'سليمة جدًا نحويًا وطبيعيًا!',
          },
          {
            id: 'c3',
            textEn: "For the past three days I've been running a low fever with a persistent dry cough and some morning fatigue.",
            tier: 'pro',
            feedbackAr: 'وصف دقيق وطبيعي B2.',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_soc_alert',
    titleAr: 'الأمن السيبراني — شرح تنبيه SOC لفريق الإدارة',
    titleEn: 'Cybersecurity: Explaining a SOC Alert',
    partnerRole: 'VP of Operations',
    level: 'B2',
    track: 'cybersecurity',
    contextAr: 'الـ SIEM طلع تنبيه محاولات دخول متكررة فجرًا — محتاج تطمن الإدارة وتشرح الإجراء.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'VP of Ops',
        partnerEn: 'I saw an urgent SIEM email this morning about suspicious logins. Were any customer files stolen?',
        partnerAr: 'شفت إيميل طوارئ من الـ SIEM الصبح عن محاولات دخول غريبة. هل أي بيانات عملاء اتسرقت؟',
        userGoalAr: 'جاوب بالنتيجة الأول (لا، الحساب اتقفل بالـ MFA واتعزل) بعدين اشرح الخطوات الجاية.',
        hintAr: 'ابدأ بطمأنة الإدارة بالـ outcome + اذكر MFA وblocked / isolated / mitigation.',
        expectedKeywords: ['no', 'blocked', 'mfa', 'locked', 'mitigate', 'reset', 'logs', 'safe'],
        naturalUpgradeEn: 'No data was accessed — MFA blocked the suspicious logins, we rotated the password, and we are reviewing logs.',
        proUpgradeEn: 'No customer data was compromised. MFA stopped the login attempts automatically, we isolated the session tokens, and we added stricter rate limits.',
        choices: [
          {
            id: 'c1',
            textEn: 'Maybe yes maybe no, our SIEM show red packets.',
            tier: 'weak',
            feedbackAr: 'الرد المبهم قدام الإدارة بيعمل ذعر بلا داعي — ابدأ بالحقيقة الواضحة.',
          },
          {
            id: 'c2',
            textEn: 'Customer files are safe — MFA blocked the attempt, and we reset the account credentials immediately.',
            tier: 'natural',
            feedbackAr: 'مباشرة ومطمنة ومهنية.',
          },
          {
            id: 'c3',
            textEn: 'To put your mind at ease: zero data exfiltration occurred. MFA blocked access, we revoked active tokens, and we are tightening firewall geo-rules.',
            tier: 'pro',
            feedbackAr: 'صياغة B2 قيادية ممتازة!',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_rent_apartment',
    titleAr: 'تأجير شقة — الاستفسار عن الفواتير وعقد الإيجار',
    titleEn: 'Renting: Lease, Deposit & Utilities',
    partnerRole: 'Mr. Adel (Landlord)',
    level: 'B1',
    track: 'everyday',
    contextAr: 'بتشوف شقة مفروشة وعايز تسأل عن التأمين وفواتير الكهرباء والمية قبل ما تمضي.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Mr. Adel',
        partnerEn: 'So that is the apartment — freshly painted and furnished! Any questions before we draft the lease?',
        partnerAr: 'دي كده الشقة كلها — مدهونة ومفروشة! عندك أي أسئلة قبل ما نكتب العقد؟',
        userGoalAr: 'اسأل عن استرداد التأمين (deposit) وهل الإيجار شامل المرافق (utilities) والصيانة.',
        hintAr: 'استخدم security deposit وutilities included وmaintenance.',
        expectedKeywords: ['deposit', 'utilities', 'included', 'maintenance', 'lease', 'internet', 'refund'],
        naturalUpgradeEn: 'It looks lovely! Are utilities included in the rent, and is the security deposit fully refundable?',
        proUpgradeEn: "The place is very spacious. Before signing the lease, could you clarify if utilities and building maintenance are included, and the conditions for refunding the deposit?",
        choices: [
          {
            id: 'c1',
            textEn: 'How much money extra and give deposit back?',
            tier: 'weak',
            feedbackAr: 'تحتاج مفردات الشقق الدقيقة زي utilities وrefundable deposit.',
          },
          {
            id: 'c2',
            textEn: 'It looks great! Just checking — does the monthly rent include utilities, and when is the deposit refunded?',
            tier: 'natural',
            feedbackAr: 'مظبوطة ومهذبة جدًا.',
          },
          {
            id: 'c3',
            textEn: "I really like the layout. Before signing the lease, could we confirm whether utilities and upkeep are included, plus the deposit refund terms?",
            tier: 'pro',
            feedbackAr: 'ممتازة ومحددة تحفظ حقوقك.',
          },
        ],
      },
    ],
  },
  {
    id: 'sim_cafe_friend',
    titleAr: 'مع صديق في الكافيه — حكي اليوم وتحديد ميعاد قادم',
    titleEn: 'Cafe Catch-Up with a Friend',
    partnerRole: 'Omar (Friend)',
    level: 'B1',
    track: 'everyday',
    contextAr: 'قابلت صاحبك عمر بعد أسبوع شغل مزحوم وبتحكوا لبعض عن الأسبوع وتنسقوا خروجة جاية.',
    turns: [
      {
        id: 't1',
        partnerSpeaker: 'Omar',
        partnerEn: "Long time no see, man! How's the new schedule treating you? Still drowning in errands?",
        partnerAr: 'عاش من شافك يا صاحبي! الجدول الجديد عامل معاك إيه؟ لسه مطحون في المشاوير؟',
        userGoalAr: 'رد بطبيعية (بعيد عن I am fine thank you) واحكي كلمتين عن يومك.',
        hintAr: 'استخدم تعبيرات طبيعية زي hectic / steady / catch up / unwind.',
        expectedKeywords: ['busy', 'hectic', 'good', 'well', 'tired', 'habit', 'routine', 'better'],
        naturalUpgradeEn: "It's been pretty hectic lately, honestly, though setting a morning routine helped a lot. How about you?",
        proUpgradeEn: "Can't complain! Tuesdays have been hectic with client deadlines, though finally getting into a steady morning gym habit keeps me energized.",
        choices: [
          {
            id: 'c1',
            textEn: 'I am fine, thank you, and you?',
            tier: 'weak',
            feedbackAr: 'مع أصحابك الجملة دي بتبان رسمية وآلية أوي — قول Not bad / Can’t complain / Pretty good.',
          },
          {
            id: 'c2',
            textEn: "Doing pretty well, thanks! It's been hectic at work, though my morning routine helps. How about you?",
            tier: 'natural',
            feedbackAr: 'كلام طبيعي خفيف جدًا بين الصحاب.',
          },
          {
            id: 'c3',
            textEn: "Been keeping busy! Last week was a bit intense with freelance deadlines, so I'm glad we finally got to grab coffee and catch up.",
            tier: 'pro',
            feedbackAr: 'سلسة جدًا وطبيعية 100%.',
          },
        ],
      },
    ],
  },
];
