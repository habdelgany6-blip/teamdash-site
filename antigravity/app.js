const EXEC = "https://script.google.com/macros/s/AKfycbyeDFFy-dilkmLr84eYwLGXm3bsPiBwImy-rHWX2UtjlKfYQf9CwIrmfq51eesCyB8q/exec";
const LOG_URL = "https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/experiments/log.json";
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDPaaNkgLIR7HCWcHmXGGEsFaokOl_VuhM",
  authDomain: "teamdash-934a0.firebaseapp.com",
  projectId: "teamdash-934a0",
  storageBucket: "teamdash-934a0.firebasestorage.app",
  messagingSenderId: "977796914848",
  appId: "1:977796914848:web:668760b1ddef420cc933c5"
};
const SCREENS = ["board", "start", "queue", "resume", "ops", "experiments", "chat", "members", "doctor"];
const HEAVY_ACTIONS = new Set(["runs", "run", "pick", "dispatch", "kaggle", "chat"]);
const TIMEOUT_DEFAULT = 20000;
const TIMEOUT_HEAVY = 45000;
const LANG_KEY = "teamdash-lang";
const IS_DOCTOR_PAGE = document.body && document.body.dataset.mode === "doctor";

const STR = {
  en: {
    brand: "Teamdash",
    nav_board: "Board",
    nav_start: "Start",
    nav_queue: "Queue",
    nav_resume: "Auto-resume",
    nav_ops: "Operations",
    nav_experiments: "Experiments",
    nav_chat: "Chat",
    nav_members: "Members",
    nav_doctor: "Doctor",
    signIn: "Sign in with Google",
    signingIn: "Signing in…",
    signOut: "Sign out",
    retry: "Retry",
    refresh: "Refresh",
    clear: "Clear",
    cancel: "Cancel",
    close: "Close",
    copy: "Copy",
    copied: "Copied",
    save: "Save",
    open: "Open",
    show: "Show",
    hide: "Hide",
    backend: "Backend",
    buildWarn: "The deployed backend is behind (+probefirst is missing), so joining may be refused.",
    checkingAuth: "Checking sign-in status…",
    authLoadError: "Google sign-in could not load. Check the connection and retry.",
    inAppWarn: "Google sign-in is blocked inside in-app browsers such as WhatsApp and Instagram. Open this page in Chrome or Safari.",
    popupBlocked: "Popup was blocked. Allow popups for this site and try again.",
    unauthorizedDomain: "This domain is not in Firebase authorized domains yet. Ask the owner to add it.",
    popupClosed: "Sign-in window was closed before finishing.",
    networkError: "Could not reach the endpoint. Check your connection.",
    timeoutError: "The request timed out before the endpoint answered.",
    signedOutTitle: "Sign in to Teamdash",
    joinTitle: "Join the board",
    joinName: "Name",
    joinEmail: "Google email",
    joinUser: "Kaggle username",
    joinToken: "Kaggle API key or kaggle.json",
    joinSubmit: "Submit key and run probe",
    joinSubmitting: "Sending key to Kaggle…",
    joinWaitingProbe: "Kaggle accepted the key. A small test kernel is running on your account.",
    joinProbeCheck: "Check the probe again",
    joinProbeRestart: "Restart probe",
    joinWaitingApproval: "The test kernel finished. The owner is looking at the result.",
    joinRefreshStatus: "Refresh my status",
    joinRejected: "The owner did not approve this account.",
    joinProbeStopped: "Stopped automatic checking after 8 attempts.",
    joinProbeTries: "Probe check",
    joinNoKey: "Enter your Kaggle API key or paste kaggle.json.",
    joinNeedUser: "Enter your Kaggle username.",
    readingBoard: "Reading the board…",
    lastGoodFrom: "Showing the last good reading from",
    supervisor: "Supervisor",
    newestRecord: "Newest record",
    boardRead: "Board read",
    stale: "STALE",
    everyMin: "every {m} min",
    minAgo: "{m} min ago",
    notRecorded: "not recorded",
    notCounted: "not counted",
    noResult: "no result",
    noStep: "no step recorded",
    planUnknown: "plan unknown",
    unknown: "unknown",
    free: "Free",
    busy: "Running",
    used: "used",
    left: "left",
    reset: "Resets",
    inHours: "in {h} h",
    source: "Source",
    readAt: "Read",
    panelReading: "Kaggle panel",
    billedReading: "Supervisor billing",
    handAdj: "Manual adjustment",
    cpuHours: "CPU hours",
    gap: "Gap (panel − billed)",
    kernelsInWindow: "Kernels in window",
    countedSince: "Counted since",
    lastWarn: "Last warning",
    accounts: "Accounts",
    quotaByMember: "GPU quota by member",
    waitingJoiners: "Waiting joiners",
    noJoiners: "No people waiting right now.",
    approve: "Approve",
    decline: "Decline",
    probeFailedWarn: "Probe failed: review before approving.",
    removeAccount: "Remove",
    confirmRemove: "Confirm remove",
    queue: "Queue",
    waiting: "Waiting",
    freeAccounts: "Free accounts",
    longRunThreshold: "Long run threshold",
    queueEmpty: "Nothing is waiting in the queue.",
    runSmoke: "Run the 100-step smoke",
    smokeConfirm: "Tap again to start {r}",
    smokeMissing: "There is no smoke spec in the store.",
    searchRuns: "Search runs",
    sortNewest: "Newest",
    sortBest: "Best",
    sortName: "Name",
    all: "All",
    showEveryAccount: "Show every account",
    filterByAccount: "Account filter",
    noRunsAtAll: "No runs in the store yet.",
    noRunsMatch: "No run matches \"{q}\"",
    noRunsState: "No runs in this state.",
    noRunsAccount: "No runs on this account.",
    runs: "Runs",
    run: "Run",
    phase: "Phase",
    account: "Account",
    step: "Step",
    best: "Best",
    moved: "Moved",
    details: "Details",
    readingRun: "Reading run details…",
    runReadFail: "This run could not be read",
    sessions: "Sessions",
    history: "Epoch history",
    bestStep: "Best step",
    exitCode: "Exit code",
    stepsLost: "Steps lost",
    stepsPerEpoch: "Steps / epoch",
    epochs: "Epochs",
    dispatchedAt: "Dispatched",
    planIncomplete: "Plan incomplete",
    ledgerChart: "Ledger progress",
    sessionChart: "Session checkpoints (ledger unavailable)",
    noPoints: "No step points recorded yet.",
    startThisRun: "Open in Start",
    startTitle: "Start a run",
    chooseRun: "Run spec",
    checkGate: "Check gate and accounts",
    checkingGate: "Checking gate and accounts…",
    gateReadFail: "The gate could not be read",
    gateLabel: "Smoke gate",
    estimatedLength: "Estimated length",
    recommended: "Recommended",
    noEligibleAccount: "No account can take this run right now.",
    overrideGate: "Start anyway (override smoke gate)",
    startBtn: "Start run",
    startConfirm: "Tap again to start {r} on {a}",
    startingRun: "Starting run…",
    startedOk: "Started kernel {k} (session {s}).",
    gateBypassed: "Gate bypassed by owner.",
    selectAccountFirst: "Select an eligible account first.",
    queueTitle: "Queue",
    readingSpecs: "Reading the run list…",
    noSpecs: "No run specs in the store.",
    priority: "Priority",
    prioLow: "Low",
    prioNormal: "Normal",
    prioHigh: "High",
    deadline: "Deadline (ISO date, optional)",
    badDeadline: "Enter a valid date or leave empty.",
    desiredAccount: "Account",
    autoAccount: "Auto",
    note: "Note (max 200 chars)",
    startAnytime: "Allow long run outside night window",
    reviewQueue: "Review",
    confirmQueue: "Confirm queue",
    queuedOk: "Queued {r}.",
    position: "Position",
    gateAtAdd: "Gate when added",
    readyState: "Ready",
    yes: "Yes",
    no: "No",
    resumeTitle: "Auto-resume",
    ownerOnly: "This screen is for the owner.",
    modeOff: "Off",
    modeSuggest: "Suggest only",
    modeAuto: "Restart automatically",
    modeOffDesc: "Stopped runs stay stopped until started manually.",
    modeSuggestDesc: "The supervisor reports recoverable runs without starting them.",
    modeAutoDesc: "The supervisor restarts recoverable runs within the caps below.",
    maxPerDay: "Max restarts per run per day (0–10)",
    minQuotaH: "Minimum hours left on account",
    saveCaps: "Save caps",
    saved: "Saved",
    recentAttempts: "Recent attempts",
    noAttempts: "No auto-resume attempts yet.",
    opsTitle: "Operations",
    needsYou: "Needs you",
    nothingNeedsYou: "No runs need manual attention right now.",
    accountsTable: "Accounts overview",
    tokenOnFile: "Token",
    eventStream: "Event stream",
    noEvents: "No events recorded yet.",
    supervisorState: "Supervisor state",
    scheduled: "Scheduled",
    doctorLink: "Doctor link",
    doctorLabel: "Link label",
    mintDoctor: "New doctor link",
    mintOnceWarn: "This link is shown once. The previous link is now dead.",
    revokeDoctor: "Revoke link",
    revokedOk: "Doctor link revoked.",
    expTitle: "Experiments",
    readingLog: "Loading experiment log…",
    logFail: "Experiment log failed to load.",
    showSources: "Show sources",
    groupAll: "All groups",
    runFilterAll: "All runs",
    runFilterStream: "Two-stream",
    runFilterProbes: "Probes",
    runFilterHeld: "Held",
    compareTitle: "Compare",
    compareEmpty: "Select 2 to 4 runs to compare.",
    compareOne: "Pick one more to compare.",
    compareSummary: "{d} of {c} compared fields differ",
    compareNone: "Nothing differs",
    comparePartial: "Partial (missing on some runs): {p}",
    onlyDiffs: "Only differing fields",
    missing: "missing",
    generatedAt: "Generated",
    fieldsCount: "{f} fields in {g} groups",
    chatTitle: "Chat",
    chatReadOnly: "Read-only assistant grounded in the board payload.",
    chatPlaceholder: "Ask about runs, quotas, or sessions…",
    chatAsk: "Ask",
    chatThinking: "Thinking…",
    chatEmpty: "Ask a question about the board to start.",
    chatProv: "Answered from {runs} runs, {logRuns} log runs, {specs} specs, read {at}",
    chatChips: [
      "Why is flow-001 paused?",
      "Which account has the most GPU hours left?",
      "Which runs need attention?"
    ],
    membersTitle: "Members",
    readingMembers: "Reading member list…",
    noMembers: "No member records yet.",
    keySaved: "Key saved",
    keyMissing: "No key yet",
    probeOkLine: "Kaggle accepted the key and this account ran a real kernel at {t}",
    probeRunLine: "The probe is running",
    probeFailLine: "The probe failed: {n}",
    kaggleAccepted: "Kaggle accepted the key at {t}",
    savedAt: "Saved",
    approvedAt: "Approved",
    rejectedAt: "Rejected",
    doctorTitle: "Doctor view",
    doctorReadOnly: "Read-only view · No sign-in · No emails",
    doctorKeyLabel: "Doctor key",
    doctorKeyPlaceholder: "Paste doctor key",
    doctorKeyRequired: "Enter the doctor key first, then press Open.",
    doctorChecking: "Checking doctor link…",
    doctorNoRuns: "No runs reported.",
    doctorEnterKey: "Open with a link fragment or enter the key above.",
    offlineState: "Offline — endpoint unreachable.",
    showingCount: "Showing {s} of {t} runs",
    statusWaiting: "waiting",
    statusRunning: "running",
    statusPaused: "paused",
    statusDone: "done",
    statusStalled: "stalled",
    statusFailed: "failed",
    statusDispatched: "dispatched",
    statusCanceled: "canceled",
    statusRejected: "rejected",
    statusApproved: "approved",
    statusPending: "pending",
    quotaWarnTitle: "Quota warning",
    quotaWarnLine: "{k}: {p}% used ({l} h left, {s}, read {t})",
    unassigned: "unassigned"
  },
  ar: {
    brand: "Teamdash",
    nav_board: "اللوحة",
    nav_start: "تشغيل",
    nav_queue: "الطابور",
    nav_resume: "الاستئناف",
    nav_ops: "العمليات",
    nav_experiments: "التجارب",
    nav_chat: "المحادثة",
    nav_members: "الأعضاء",
    nav_doctor: "الدكتور",
    signIn: "تسجيل الدخول عبر Google",
    signingIn: "جاري تسجيل الدخول…",
    signOut: "تسجيل الخروج",
    retry: "إعادة المحاولة",
    refresh: "تحديث",
    clear: "مسح",
    cancel: "إلغاء",
    close: "إغلاق",
    copy: "نسخ",
    copied: "تم النسخ",
    save: "حفظ",
    open: "فتح",
    show: "إظهار",
    hide: "إخفاء",
    backend: "الخلفية",
    buildWarn: "النسخة المنشورة من الخلفية قديمة (تفتقر إلى +probefirst)، وقد يُرفض الانضمام.",
    checkingAuth: "جاري التحقق من تسجيل الدخول…",
    authLoadError: "تعذر تحميل تسجيل الدخول عبر Google. تحقق من الاتصال وأعد المحاولة.",
    inAppWarn: "تسجيل الدخول عبر Google محظور داخل المتصفحات المدمجة مثل WhatsApp وInstagram. افتح الصفحة في Chrome أو Safari.",
    popupBlocked: "تم حظر النافذة المنبثقة. اسمح بالنوافذ المنبثقة لهذا الموقع وأعد المحاولة.",
    unauthorizedDomain: "هذا النطاق غير مضاف في النطاقات المصرح بها في Firebase بعد. اطلب من المالك إضافته.",
    popupClosed: "تم إغلاق نافذة تسجيل الدخول قبل الاكتمال.",
    networkError: "تعذر الوصول إلى الخادم. تحقق من الاتصال.",
    timeoutError: "انتهت مهلة الطلب قبل وصول رد من الخادم.",
    signedOutTitle: "سجّل الدخول إلى Teamdash",
    joinTitle: "الانضمام إلى اللوحة",
    joinName: "الاسم",
    joinEmail: "بريد Google",
    joinUser: "اسم مستخدم Kaggle",
    joinToken: "مفتاح Kaggle أو محتوى kaggle.json",
    joinSubmit: "إرسال المفتاح وتشغيل الفحص",
    joinSubmitting: "جاري التحقق من المفتاح لدى Kaggle…",
    joinWaitingProbe: "قبلت Kaggle المفتاح. يعمل الآن اختبار صغير على حسابك.",
    joinProbeCheck: "فحص النتيجة مرة أخرى",
    joinProbeRestart: "إعادة تشغيل الفحص",
    joinWaitingApproval: "انتهى الاختبار. ينظر المالك الآن في النتيجة.",
    joinRefreshStatus: "تحديث حالتي",
    joinRejected: "لم يوافق المالك على هذا الحساب.",
    joinProbeStopped: "توقف الفحص التلقائي بعد 8 محاولات.",
    joinProbeTries: "محاولة الفحص",
    joinNoKey: "أدخل مفتاح Kaggle أو الصق ملف kaggle.json.",
    joinNeedUser: "أدخل اسم مستخدم Kaggle.",
    readingBoard: "جاري قراءة اللوحة…",
    lastGoodFrom: "عرض آخر قراءة ناجحة من",
    supervisor: "المشرف",
    newestRecord: "أحدث سجل",
    boardRead: "قراءة اللوحة",
    stale: "قديمة",
    everyMin: "كل {m} د",
    minAgo: "منذ {m} د",
    notRecorded: "غير مسجل",
    notCounted: "غير محسوب",
    noResult: "لا توجد نتيجة",
    noStep: "لا توجد خطوة مسجلة",
    planUnknown: "الخطة غير معروفة",
    unknown: "غير معروف",
    free: "متاح",
    busy: "يعمل",
    used: "المستخدم",
    left: "المتبقي",
    reset: "إعادة الضبط",
    inHours: "بعد {h} س",
    source: "المصدر",
    readAt: "القراءة",
    panelReading: "لوحة Kaggle",
    billedReading: "حساب المشرف",
    handAdj: "تعديل يدوي",
    cpuHours: "ساعات CPU",
    gap: "الفرق (اللوحة − المشرف)",
    kernelsInWindow: "الكرنلات في الفترة",
    countedSince: "العد منذ",
    lastWarn: "آخر تحذير",
    accounts: "الحسابات",
    quotaByMember: "حصة GPU لكل عضو",
    waitingJoiners: "طلبات الانضمام",
    noJoiners: "لا يوجد أشخاص بالانتظار حالياً.",
    approve: "موافقة",
    decline: "رفض",
    probeFailedWarn: "فشل الفحص: راجع السبب قبل الموافقة.",
    removeAccount: "إزالة",
    confirmRemove: "تأكيد الإزالة",
    queue: "الطابور",
    waiting: "بالانتظار",
    freeAccounts: "الحسابات المتاحة",
    longRunThreshold: "حد التشغيل الطويل",
    queueEmpty: "لا يوجد شيء منتظر في الطابور.",
    runSmoke: "تشغيل اختبار 100 خطوة",
    smokeConfirm: "اضغط مرة أخرى لتشغيل {r}",
    smokeMissing: "لا توجد مواصفة اختبار في المخزن.",
    searchRuns: "بحث في التشغيلات",
    sortNewest: "الأحدث",
    sortBest: "الأفضل",
    sortName: "الاسم",
    all: "الكل",
    showEveryAccount: "عرض جميع الحسابات",
    filterByAccount: "تصفية بالحساب",
    noRunsAtAll: "لا توجد تشغيلات في المخزن بعد.",
    noRunsMatch: "لا يوجد تشغيل يطابق \"{q}\"",
    noRunsState: "لا توجد تشغيلات في هذه الحالة.",
    noRunsAccount: "لا توجد تشغيلات على هذا الحساب.",
    runs: "التشغيلات",
    run: "التشغيل",
    phase: "الحالة",
    account: "الحساب",
    step: "الخطوة",
    best: "الأفضل",
    moved: "آخر حركة",
    details: "التفاصيل",
    readingRun: "جاري قراءة تفاصيل التشغيل…",
    runReadFail: "تعذرت قراءة هذا التشغيل",
    sessions: "الجلسات",
    history: "سجل الحقب",
    bestStep: "أفضل خطوة",
    exitCode: "رمز الخروج",
    stepsLost: "خطوات مفقودة",
    stepsPerEpoch: "خطوات / حقبة",
    epochs: "الحقب",
    dispatchedAt: "الإطلاق",
    planIncomplete: "الخطة غير مكتملة",
    ledgerChart: "تقدم السجل",
    sessionChart: "نقاط الجلسات (السجل غير متاح)",
    noPoints: "لا توجد نقاط خطوات مسجلة بعد.",
    startThisRun: "فتح في التشغيل",
    startTitle: "تشغيل تجربة",
    chooseRun: "مواصفة التشغيل",
    checkGate: "فحص البوابة والحسابات",
    checkingGate: "جاري فحص البوابة والحسابات…",
    gateReadFail: "تعذرت قراءة البوابة",
    gateLabel: "بوابة الاختبار",
    estimatedLength: "المدة المتوقعة",
    recommended: "الموصى به",
    noEligibleAccount: "لا يوجد حساب مناسب لهذا التشغيل حالياً.",
    overrideGate: "تشغيل رغم ذلك (تجاوز بوابة الاختبار)",
    startBtn: "تشغيل الآن",
    startConfirm: "اضغط مرة أخرى لتشغيل {r} على {a}",
    startingRun: "جاري إطلاق التشغيل…",
    startedOk: "تم إطلاق {k} (جلسة {s}).",
    gateBypassed: "تم تجاوز البوابة بواسطة المالك.",
    selectAccountFirst: "اختر حساباً متاحاً أولاً.",
    queueTitle: "الطابور",
    readingSpecs: "جاري قراءة قائمة التشغيلات…",
    noSpecs: "لا توجد مواصفات تشغيل في المخزن.",
    priority: "الأولوية",
    prioLow: "منخفضة",
    prioNormal: "عادية",
    prioHigh: "عالية",
    deadline: "الموعد النهائي (تاريخ ISO اختياري)",
    badDeadline: "أدخل تاريخاً صحيحاً أو اتركه فارغاً.",
    desiredAccount: "الحساب",
    autoAccount: "تلقائي",
    note: "ملاحظة (بحد أقصى 200 حرف)",
    startAnytime: "السماح بتشغيل طويل خارج نافذة الليل",
    reviewQueue: "مراجعة",
    confirmQueue: "تأكيد الإضافة",
    queuedOk: "تمت إضافة {r} إلى الطابور.",
    position: "الترتيب",
    gateAtAdd: "البوابة عند الإضافة",
    readyState: "جاهز",
    yes: "نعم",
    no: "لا",
    resumeTitle: "الاستئناف التلقائي",
    ownerOnly: "هذه الشاشة مخصصة للمالك فقط.",
    modeOff: "متوقف",
    modeSuggest: "اقتراح فقط",
    modeAuto: "إعادة تشغيل تلقائي",
    modeOffDesc: "تبقى التشغيلات المتوقفة كما هي حتى تُشغَّل يدوياً.",
    modeSuggestDesc: "يُبلغ المشرف عن التشغيلات القابلة للاستئناف دون تشغيلها.",
    modeAutoDesc: "يعيد المشرف تشغيل التجارب القابلة للاستئناف ضمن الحدود أدناه.",
    maxPerDay: "أقصى عدد مرات إعادة يومياً (0–10)",
    minQuotaH: "الحد الأدنى للساعات المتبقية",
    saveCaps: "حفظ الحدود",
    saved: "تم الحفظ",
    recentAttempts: "المحاولات الأخيرة",
    noAttempts: "لا توجد محاولات استئناف تلقائي بعد.",
    opsTitle: "العمليات",
    needsYou: "تحتاج قرارك",
    nothingNeedsYou: "لا توجد تشغيلات تحتاج تدخلاً يدوياً حالياً.",
    accountsTable: "ملخص الحسابات",
    tokenOnFile: "المفتاح",
    eventStream: "سجل الأحداث",
    noEvents: "لا توجد أحداث مسجلة بعد.",
    supervisorState: "حالة المشرف",
    scheduled: "مجدول",
    doctorLink: "رابط الدكتور",
    doctorLabel: "وصف الرابط",
    mintDoctor: "رابط دكتور جديد",
    mintOnceWarn: "يُعرض هذا الرابط مرة واحدة فقط. الرابط السابق لم يعد صالحاً.",
    revokeDoctor: "إلغاء الرابط",
    revokedOk: "تم إلغاء رابط الدكتور.",
    expTitle: "سجل التجارب",
    readingLog: "جاري تحميل سجل التجارب…",
    logFail: "تعذر تحميل سجل التجارب.",
    showSources: "إظهار المصادر",
    groupAll: "كل المجموعات",
    runFilterAll: "كل التشغيلات",
    runFilterStream: "ثنائي المسار",
    runFilterProbes: "الاختبارات",
    runFilterHeld: "المعلقة",
    compareTitle: "مقارنة",
    compareEmpty: "اختر من 2 إلى 4 تشغيلات للمقارنة.",
    compareOne: "اختر تشغيلاً آخر للمقارنة.",
    compareSummary: "{d} من أصل {c} حقول مقارنة تختلف",
    compareNone: "لا توجد فروقات",
    comparePartial: "جزئية (مفقودة في بعض التشغيلات): {p}",
    onlyDiffs: "الحقول المختلفة فقط",
    missing: "مفقود",
    generatedAt: "تم الإنشاء",
    fieldsCount: "{f} حقلاً في {g} مجموعات",
    chatTitle: "المحادثة",
    chatReadOnly: "مساعد للقراءة فقط يعتمد حصراً على بيانات اللوحة.",
    chatPlaceholder: "اسأل عن التشغيلات أو الحصص أو الجلسات…",
    chatAsk: "إرسال",
    chatThinking: "جاري التفكير…",
    chatEmpty: "اطرح سؤالاً حول اللوحة للبدء.",
    chatProv: "الإجابة مبنية على {runs} تشغيل، {logRuns} في السجل، {specs} مواصفة، قراءة {at}",
    chatChips: [
      "لماذا flow-001 متوقف مؤقتاً؟",
      "أي حساب لديه أكبر رصيد GPU متبقٍ؟",
      "ما التشغيلات التي تحتاج متابعة؟"
    ],
    membersTitle: "الأعضاء",
    readingMembers: "جاري قراءة قائمة الأعضاء…",
    noMembers: "لا توجد سجلات أعضاء بعد.",
    keySaved: "المفتاح محفوظ",
    keyMissing: "لا يوجد مفتاح بعد",
    probeOkLine: "قبلت Kaggle المفتاح وشغّل الحساب كرنلاً حقيقياً في {t}",
    probeRunLine: "الفحص قيد التشغيل",
    probeFailLine: "فشل الفحص: {n}",
    kaggleAccepted: "قبلت Kaggle المفتاح في {t}",
    savedAt: "الحفظ",
    approvedAt: "الموافقة",
    rejectedAt: "الرفض",
    doctorTitle: "عرض الدكتور",
    doctorReadOnly: "عرض للقراءة فقط · بدون تسجيل دخول · بدون بريد إلكتروني",
    doctorKeyLabel: "مفتاح الدكتور",
    doctorKeyPlaceholder: "الصق مفتاح الدكتور",
    doctorKeyRequired: "أدخل مفتاح الدكتور أولاً ثم اضغط فتح.",
    doctorChecking: "جاري فحص رابط الدكتور…",
    doctorNoRuns: "لا توجد تشغيلات.",
    doctorEnterKey: "افتح الرابط بمفتاح أو أدخله أعلاه.",
    offlineState: "غير متصل — تعذر الوصول للخادم.",
    showingCount: "عرض {s} من أصل {t} تشغيل",
    statusWaiting: "انتظار",
    statusRunning: "يعمل",
    statusPaused: "متوقف مؤقتاً",
    statusDone: "مكتمل",
    statusStalled: "متعثر",
    statusFailed: "فشل",
    statusDispatched: "أُطلق",
    statusCanceled: "ملغى",
    statusRejected: "مرفوض",
    statusApproved: "موافق عليه",
    statusPending: "قيد المراجعة",
    quotaWarnTitle: "تحذير حصة GPU",
    quotaWarnLine: "{k}: استخدام {p}% (متبقٍ {l} س، {s}، قراءة {t})",
    unassigned: "غير معين"
  }
};

function readLang() {
  try {
    const v = localStorage.getItem(LANG_KEY);
    return v === "ar" ? "ar" : "en";
  } catch (e) {
    return "en";
  }
}

function saveLang(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch (e) {}
}

function t(key, vars) {
  const dict = STR[state.lang] || STR.en;
  let out = dict[key];
  if (out === undefined) out = STR.en[key];
  if (typeof out !== "string") return out;
  if (vars) {
    Object.keys(vars).forEach((k) => {
      out = out.replaceAll("{" + k + "}", String(vars[k] === null || vars[k] === undefined ? "" : vars[k]));
    });
  }
  return out;
}

const state = {
  lang: readLang(),
  screen: "board",
  build: "",
  buildWarn: false,
  authLoading: !IS_DOCTOR_PAGE,
  authError: "",
  authSigningIn: false,
  inAppBrowser: /FBAN|FBAV|Instagram|WhatsApp|Line|Snapchat|Twitter|MicroMessenger|wv\)/i.test(navigator.userAgent || ""),
  firebase: null,
  auth: null,
  user: null,
  joinLoading: false,
  joinError: "",
  joinStatus: null,
  joinForm: { name: "", username: "", showKey: false, busy: false, msg: "", msgTone: "" },
  probeState: { busy: false, tries: 0, stopped: false, msg: "", tone: "" },
  isOwner: false,
  ownerChecked: false,
  ownerRefusal: "",
  board: null,
  boardLoading: false,
  boardError: "",
  boardReadAt: "",
  boardOffline: false,
  runDetails: {},
  openRunId: null,
  runFilter: { search: "", chip: "all", sort: "new", account: "all" },
  smokeArm: false,
  smokeBusy: false,
  smokeMsg: "",
  smokeTone: "",
  members: null,
  membersLoading: false,
  membersError: "",
  membersAt: "",
  membersActionBusy: "",
  membersActionMsg: "",
  membersActionTone: "",
  start: {
    runId: "",
    loading: false,
    error: "",
    data: null,
    selected: "",
    override: false,
    armed: false,
    busy: false,
    result: null,
    resultError: ""
  },
  queueForm: {
    runId: "",
    priority: "normal",
    deadline: "",
    want: "auto",
    note: "",
    startAnytime: false,
    reviewing: false,
    busy: false,
    error: "",
    msg: "",
    msgTone: "",
    gateWarn: null,
    cancelBusy: ""
  },
  resumeState: {
    loading: false,
    busy: false,
    error: "",
    msg: "",
    msgTone: "",
    data: null,
    draftMax: "",
    draftMinQ: "",
    draftAnytime: false
  },
  doctorMint: {
    label: "",
    busy: false,
    error: "",
    minted: null,
    revokeBusy: false,
    msg: ""
  },
  exp: {
    loading: false,
    error: "",
    data: null,
    search: "",
    group: "all",
    filter: "all",
    showSources: false,
    picked: [],
    onlyDiffs: true
  },
  chat: {
    draft: "",
    busy: false,
    error: "",
    errorKind: "",
    turns: []
  },
  doctor: {
    key: "",
    keyInput: "",
    loading: false,
    error: "",
    data: null,
    readAt: "",
    invalid: false
  },
  toast: null
};

let probeTimer = null;
let boardTimer = null;
let memberTimer = null;
let toastTimer = null;
let activeIdToken = null;
let firebaseApi = null;

function esc(v) {
  return String(v === null || v === undefined ? "" : v).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

function applyLangDom() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
}

function showToast(msg, tone) {
  state.toast = { msg, tone: tone || "ok" };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = null;
    renderToastOnly();
  }, 4500);
  renderToastOnly();
}

function renderToastOnly() {
  const existing = document.getElementById("td-toast");
  if (!state.toast) {
    if (existing) existing.remove();
    return;
  }
  const el = existing || document.createElement("div");
  el.id = "td-toast";
  el.className = "toast " + esc(state.toast.tone);
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.textContent = state.toast.msg;
  if (!existing) document.body.appendChild(el);
}

function isEditableFocused() {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function formatClock(iso) {
  if (!iso) return "";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return String(iso);
  return new Date(ms).toLocaleString(state.lang === "ar" ? "ar-EG" : undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function fmtNum(v, digits) {
  if (v === null || v === undefined || v === "" || !Number.isFinite(Number(v))) return null;
  const n = Number(v);
  if (digits !== undefined) return n.toFixed(digits);
  if (n === 0) return "0";
  if (Math.abs(n) < 0.001) return n.toExponential(1);
  return String(Math.round(n * 1e6) / 1e6);
}

function fmtInt(v) {
  if (v === null || v === undefined || v === "" || !Number.isFinite(Number(v))) return null;
  return Number(v).toLocaleString(state.lang === "ar" ? "ar-EG" : "en-US");
}

function fmtTimePair(local, iso) {
  if (local) return String(local);
  if (iso) return formatClock(iso);
  return t("notRecorded");
}

function fmtAgeMin(min) {
  if (min === null || min === undefined || !Number.isFinite(Number(min))) return t("unknown");
  const m = Number(min);
  if (m < 1) return "< 1 min";
  if (m < 60) return Math.round(m) + " min";
  const h = Math.floor(m / 60);
  const rem = Math.round(m % 60);
  return rem ? h + " h " + rem + " min" : h + " h";
}

function phaseChipClass(phase) {
  const p = String(phase || "").toLowerCase();
  if (p === "running" || p === "starting") return "chip-running";
  if (p === "finished" || p === "done") return "chip-done";
  if (p === "paused") return "chip-paused";
  if (p === "waiting") return "chip-waiting";
  if (p === "not_advancing" || p === "stalled") return "chip-stalled";
  if (p === "failed" || p === "died") return "chip-failed";
  return "";
}

function phaseBadge(run) {
  const p = String((run && (run.phase || run.state)) || "unknown");
  const label = p === "failed" ? "failed" : String((run && (run.phaseLabel || run.chip || run.phase || run.state)) || t("unknown"));
  return '<span class="chip ' + phaseChipClass(p) + '">' + esc(label) + '</span>';
}

function gateChipClass(s) {
  if (s === "pass" || s === "self") return "chip-pass";
  if (s === "running") return "chip-running";
  if (s === "fail") return "chip-fail";
  return "chip-stale";
}

function parseRoute() {
  const raw = String(location.hash || "");
  if (IS_DOCTOR_PAGE) return "doctor";
  const cleaned = raw.replace(/^#\/?/, "");
  const name = cleaned.split(/[?#]/)[0].trim().toLowerCase();
  if (SCREENS.includes(name)) return name;
  return "board";
}

function extractDoctorKeyAndStrip() {
  const hash = String(location.hash || "");
  const search = String(location.search || "");
  let key = "";
  const hashParamsMatch = hash.match(/[#&?]k=([^&]+)/);
  if (hashParamsMatch && hashParamsMatch[1]) {
    try {
      key = decodeURIComponent(hashParamsMatch[1]);
    } catch (e) {
      key = hashParamsMatch[1];
    }
  }
  if (!key) {
    const qp = new URLSearchParams(search).get("k");
    if (qp) key = qp;
  }
  if (!key && hash.startsWith("#k=")) {
    try {
      key = decodeURIComponent(hash.slice(3).split("&")[0]);
    } catch (e) {
      key = hash.slice(3).split("&")[0];
    }
  }
  if (hash.includes("k=") || search.includes("k=")) {
    try {
      const target = IS_DOCTOR_PAGE ? location.pathname : location.pathname + "#/doctor";
      history.replaceState(null, "", target);
    } catch (e) {}
  }
  return key.trim();
}

function navigate(screen) {
  if (!SCREENS.includes(screen)) return;
  if (IS_DOCTOR_PAGE) return;
  state.screen = screen;
  const targetHash = "#/" + screen;
  if (location.hash !== targetHash) {
    location.hash = targetHash;
  }
  if (screen === "experiments" && !state.exp.data && !state.exp.loading) {
    loadExperiments();
  }
  if (screen === "members" && state.isOwner && !state.members && !state.membersLoading) {
    loadMemberList();
  }
  if (screen === "resume" && state.isOwner && !state.resumeState.data && !state.resumeState.loading) {
    loadAutoResume();
  }
  if (screen === "start" && !state.start.runId && state.board && Array.isArray(state.board.specs) && state.board.specs.length) {
    state.start.runId = state.board.specs[0].runId;
  }
  if (screen === "queue" && !state.queueForm.runId && state.board && Array.isArray(state.board.specs) && state.board.specs.length) {
    state.queueForm.runId = state.board.specs[0].runId;
  }
  render();
  syncTimers();
}

async function getIdToken(forceRefresh) {
  if (!state.user) return null;
  try {
    const tok = await state.user.getIdToken(!!forceRefresh);
    activeIdToken = tok;
    return tok;
  } catch (e) {
    return activeIdToken;
  }
}

async function callApi(action, fields, retried) {
  const needsAuth = action !== "version" && action !== "doctor";
  const body = Object.assign({ action }, fields || {});
  if (needsAuth) {
    const tok = await getIdToken(false);
    if (!tok) {
      return { ok: false, error: t("authLoadError") };
    }
    body.idToken = tok;
  }
  const timeoutMs = HEAVY_ACTIONS.has(action) ? TIMEOUT_HEAVY : TIMEOUT_DEFAULT;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(EXEC, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      signal: controller.signal
    });
  } catch (err) {
    clearTimeout(timer);
    if (err && err.name === "AbortError") {
      return { ok: false, network: true, error: t("timeoutError") };
    }
    return { ok: false, network: true, error: t("networkError") };
  }
  clearTimeout(timer);
  let data;
  try {
    data = await res.json();
  } catch (err) {
    return { ok: false, network: true, error: t("networkError") };
  }
  if (data && data.busy === true && !retried) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return callApi(action, fields, true);
  }
  if (data && data.join === true && action !== "joinstatus" && state.user) {
    state.joinStatus = Object.assign({}, state.joinStatus || {}, { next: "add-key", member: false });
    state.board = null;
    state.isOwner = false;
    checkJoinStatus();
  }
  return data || { ok: false, error: t("networkError") };
}

async function loadVersion() {
  const res = await callApi("version");
  if (res && res.ok && res.build) {
    state.build = String(res.build);
    state.buildWarn = !state.build.includes("+probefirst");
    render();
  }
}

async function initAuth() {
  state.authLoading = true;
  state.authError = "";
  render();
  try {
    const appMod = await import("../vendor/firebase-app.js");
    const authMod = await import("../vendor/firebase-auth.js");
    firebaseApi = authMod;
    const fbApp = appMod.initializeApp(FIREBASE_CONFIG);
    state.firebase = fbApp;
    state.auth = authMod.getAuth(fbApp);
    try {
      await authMod.getRedirectResult(state.auth);
    } catch (redErr) {
      state.authError = mapAuthError(redErr);
    }
    authMod.onAuthStateChanged(state.auth, (user) => {
      state.authLoading = false;
      state.user = user || null;
      if (state.user) {
        state.authSigningIn = false;
        state.authError = "";
        state.joinForm.name = state.joinForm.name || state.user.displayName || "";
        checkJoinStatus();
      } else {
        stopAllTimers();
        activeIdToken = null;
        state.joinStatus = null;
        state.board = null;
        state.members = null;
        state.isOwner = false;
        state.ownerChecked = false;
        state.ownerRefusal = "";
        state.runDetails = {};
        state.openRunId = null;
        render();
      }
    });
  } catch (err) {
    state.authLoading = false;
    state.authError = t("authLoadError");
    render();
  }
}

function mapAuthError(err) {
  const code = err && err.code ? String(err.code) : "";
  if (code === "auth/popup-blocked") return t("popupBlocked");
  if (code === "auth/unauthorized-domain") return t("unauthorizedDomain");
  if (code === "auth/popup-closed-by-user") return t("popupClosed");
  if (code === "auth/network-request-failed") return t("networkError");
  if (code === "auth/user-disabled") return "This Google account is disabled.";
  if (err && err.message) return String(err.message);
  return t("authLoadError");
}

async function handleSignIn() {
  if (!state.auth || !firebaseApi) {
    initAuth();
    return;
  }
  state.authSigningIn = true;
  state.authError = "";
  render();
  const provider = new firebaseApi.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    await firebaseApi.signInWithPopup(state.auth, provider);
  } catch (err) {
    const code = err && err.code ? String(err.code) : "";
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-browser") {
      try {
        await firebaseApi.signInWithRedirect(state.auth, provider);
        return;
      } catch (err2) {
        state.authError = mapAuthError(err2);
      }
    } else {
      state.authError = mapAuthError(err);
    }
    state.authSigningIn = false;
    render();
  }
}

async function handleSignOut() {
  if (!state.auth || !firebaseApi) return;
  try {
    await firebaseApi.signOut(state.auth);
    showToast(t("signOut"), "ok");
  } catch (err) {
    const msg = mapAuthError(err);
    state.authError = msg;
    showToast(msg, "bad");
    render();
  }
}

async function checkJoinStatus() {
  if (!state.user) return;
  state.joinLoading = true;
  state.joinError = "";
  render();
  const res = await callApi("joinstatus");
  state.joinLoading = false;
  if (!res || !res.ok) {
    state.joinError = (res && res.error) || t("networkError");
    render();
    return;
  }
  state.joinStatus = res;
  if (res.build) {
    state.build = String(res.build);
    state.buildWarn = !state.build.includes("+probefirst");
  }
  if (res.next === "waiting-probe") {
    render();
    startProbePolling();
    return;
  }
  stopProbePolling();
  if (res.next === "member") {
    state.screen = parseRoute();
    render();
    await Promise.all([detectOwnerAndMembers(), loadBoard()]);
    if (state.screen === "experiments" && !state.exp.data) loadExperiments();
    if (state.screen === "resume" && state.isOwner) loadAutoResume();
    syncTimers();
    return;
  }
  render();
}

async function submitJoinKey(ev) {
  ev.preventDefault();
  const usernameEl = document.getElementById("join-username");
  const tokenEl = document.getElementById("join-token");
  const nameEl = document.getElementById("join-name");
  const username = usernameEl ? usernameEl.value.trim() : state.joinForm.username.trim();
  const token = tokenEl ? tokenEl.value : "";
  if (nameEl) state.joinForm.name = nameEl.value.trim();
  state.joinForm.username = username;
  if (tokenEl) tokenEl.value = "";
  if (!username) {
    state.joinForm.msg = t("joinNeedUser");
    state.joinForm.msgTone = "bad";
    render();
    return;
  }
  if (!token.trim()) {
    state.joinForm.msg = t("joinNoKey");
    state.joinForm.msgTone = "bad";
    render();
    return;
  }
  state.joinForm.busy = true;
  state.joinForm.msg = t("joinSubmitting");
  state.joinForm.msgTone = "info";
  render();
  const res = await callApi("kaggle", { username, token });
  state.joinForm.busy = false;
  if (!res || !res.ok) {
    state.joinForm.msg = (res && res.error) || t("networkError");
    state.joinForm.msgTone = "bad";
    render();
    return;
  }
  state.joinForm.msg = "";
  state.joinStatus = Object.assign({}, state.joinStatus || {}, {
    next: "waiting-probe",
    hasKey: true,
    pending: true,
    probe: res.probe || { state: "running", kernel: "teamdash-join-probe" }
  });
  state.probeState = { busy: false, tries: 0, stopped: false, msg: "", tone: "info" };
  render();
  startProbePolling();
}

function stopProbePolling() {
  if (probeTimer) {
    clearTimeout(probeTimer);
    probeTimer = null;
  }
}

function startProbePolling() {
  stopProbePolling();
  if (state.probeState.stopped) return;
  probePoll(false);
}

async function probePoll(restart) {
  stopProbePolling();
  if (!state.user || !state.joinStatus || state.joinStatus.next !== "waiting-probe") return;
  if (!restart && state.probeState.tries >= 8) {
    state.probeState.stopped = true;
    state.probeState.msg = t("joinProbeStopped");
    state.probeState.tone = "warn";
    render();
    return;
  }
  state.probeState.busy = true;
  if (restart) state.probeState.stopped = false;
  render();
  const res = await callApi("probe", restart ? { restart: true } : {});
  state.probeState.busy = false;
  state.probeState.tries = restart ? 1 : state.probeState.tries + 1;
  if (res && res.probe) {
    state.joinStatus = Object.assign({}, state.joinStatus, { probe: res.probe });
  }
  if (res && res.ok && res.probe && res.probe.state === "ok") {
    state.probeState.msg = "";
    stopProbePolling();
    await checkJoinStatus();
    return;
  }
  if (res && res.probe && res.probe.state === "failed") {
    state.probeState.stopped = true;
    state.probeState.msg = res.error || res.probe.note || "Probe failed.";
    state.probeState.tone = "bad";
    render();
    return;
  }
  if (res && !res.ok && res.network) {
    state.probeState.msg = res.error;
    state.probeState.tone = "warn";
  } else if (res && res.error) {
    state.probeState.msg = res.error;
    state.probeState.tone = "info";
  }
  if (state.probeState.tries >= 8) {
    state.probeState.stopped = true;
    state.probeState.msg = t("joinProbeStopped");
    state.probeState.tone = "warn";
    render();
    return;
  }
  render();
  probeTimer = setTimeout(() => probePoll(false), 15000);
}

async function detectOwnerAndMembers() {
  state.membersLoading = true;
  const res = await callApi("memberlist");
  state.membersLoading = false;
  state.ownerChecked = true;
  if (res && res.ok) {
    state.isOwner = true;
    state.ownerRefusal = "";
    state.members = Array.isArray(res.members) ? res.members : [];
    state.membersAt = res.at || new Date().toISOString();
    state.membersError = "";
  } else {
    state.isOwner = false;
    state.ownerRefusal = (res && res.error) || "";
  }
  render();
}

async function loadMemberList() {
  if (!state.user) return;
  state.membersLoading = true;
  state.membersError = "";
  render();
  const res = await callApi("memberlist");
  state.membersLoading = false;
  if (res && res.ok) {
    state.isOwner = true;
    state.ownerChecked = true;
    state.ownerRefusal = "";
    state.members = Array.isArray(res.members) ? res.members : [];
    state.membersAt = res.at || new Date().toISOString();
  } else {
    state.membersError = (res && res.error) || t("networkError");
    if (res && typeof res.error === "string" && res.error.toLowerCase().includes("only the owner")) {
      state.isOwner = false;
      state.ownerRefusal = res.error;
    }
  }
  render();
}

async function decideMember(email, approve) {
  state.membersActionBusy = email;
  state.membersActionMsg = "";
  render();
  const res = await callApi(approve ? "memberapprove" : "memberreject", { email });
  state.membersActionBusy = "";
  if (res && res.ok) {
    state.membersActionMsg = approve
      ? email + " — " + (res.pending ? "approved (waiting for probe to finish)." : "approved.")
      : email + " — removed and stored key dropped.";
    state.membersActionTone = "ok";
    showToast(state.membersActionMsg, "ok");
    await loadMemberList();
    if (state.board) loadBoard();
  } else {
    state.membersActionMsg = (res && res.error) || t("networkError");
    state.membersActionTone = "bad";
    showToast(state.membersActionMsg, "bad");
    render();
  }
}

async function loadBoard() {
  if (!state.user) return;
  state.boardLoading = true;
  state.boardError = "";
  state.boardOffline = false;
  render();
  const res = await callApi("runs");
  state.boardLoading = false;
  if (res && res.ok) {
    state.board = res;
    state.boardReadAt = res.at || new Date().toISOString();
    state.boardError = "";
    state.boardOffline = false;
    if (res.build) {
      state.build = String(res.build);
      state.buildWarn = !state.build.includes("+probefirst");
    }
    if (res.resume && !state.resumeState.data) {
      state.resumeState.data = res.resume;
      syncResumeDraft(res.resume.settings);
    }
    if (Array.isArray(res.specs) && res.specs.length) {
      if (!state.start.runId) state.start.runId = res.specs[0].runId;
      if (!state.queueForm.runId) state.queueForm.runId = res.specs[0].runId;
    }
  } else {
    state.boardError = (res && res.error) || t("networkError");
    state.boardOffline = !!(res && res.network);
  }
  render();
}

async function loadRunDetail(runId, force) {
  if (!runId) return;
  const existing = state.runDetails[runId] || {};
  if (existing.loading && !force) return;
  state.runDetails[runId] = Object.assign({}, existing, { loading: true, error: "" });
  render();
  const res = await callApi("run", { runId });
  if (res && res.ok && res.run) {
    state.runDetails[runId] = {
      loading: false,
      error: "",
      data: res.run,
      readAt: new Date().toISOString(),
      failedAt: ""
    };
  } else {
    const prev = state.runDetails[runId] || {};
    state.runDetails[runId] = {
      loading: false,
      error: (res && res.error) || t("runReadFail"),
      data: prev.data || null,
      readAt: prev.readAt || "",
      failedAt: new Date().toISOString()
    };
  }
  render();
}

function toggleRunDetail(runId) {
  if (state.openRunId === runId) {
    state.openRunId = null;
    render();
    return;
  }
  state.openRunId = runId;
  render();
  loadRunDetail(runId, false);
}

async function triggerSmoke() {
  const smoke = state.board && state.board.smoke;
  if (!smoke || !smoke.ready || !smoke.runId) {
    state.smokeMsg = t("smokeMissing");
    state.smokeTone = "bad";
    render();
    return;
  }
  if (!state.smokeArm) {
    state.smokeArm = true;
    state.smokeMsg = "";
    render();
    return;
  }
  state.smokeArm = false;
  state.smokeBusy = true;
  state.smokeMsg = t("startingRun");
  state.smokeTone = "info";
  render();
  const res = await callApi("dispatch", { runId: smoke.runId });
  state.smokeBusy = false;
  if (res && res.ok) {
    state.smokeMsg = t("startedOk", { k: res.kernel || smoke.runId, s: res.session || "" });
    state.smokeTone = "ok";
    showToast(state.smokeMsg, "ok");
    loadBoard();
  } else {
    state.smokeMsg = (res && res.error) || t("networkError");
    state.smokeTone = "bad";
    showToast(state.smokeMsg, "bad");
  }
  render();
}

async function loadPick() {
  const runId = state.start.runId;
  if (!runId) return;
  state.start.loading = true;
  state.start.error = "";
  state.start.data = null;
  state.start.selected = "";
  state.start.override = false;
  state.start.armed = false;
  state.start.result = null;
  state.start.resultError = "";
  render();
  const res = await callApi("pick", { runId });
  state.start.loading = false;
  if (res && res.ok) {
    state.start.data = res;
    const rec = res.pick && res.pick.recommended;
    state.start.selected = rec && rec.kaggle ? rec.kaggle : "";
  } else {
    state.start.error = (res && res.error) || t("networkError");
  }
  render();
}

async function startDispatch() {
  const d = state.start;
  if (!d.data || !d.runId) return;
  if (!d.selected) {
    d.resultError = t("selectAccountFirst");
    render();
    return;
  }
  if (!d.armed) {
    d.armed = true;
    d.resultError = "";
    d.result = null;
    render();
    return;
  }
  const gateState = d.data.gate && d.data.gate.state;
  const gateBypass = !!(d.override && gateState !== "fail" && gateState !== "pass" && gateState !== "self");
  d.armed = false;
  d.busy = true;
  d.resultError = "";
  d.result = null;
  render();
  const res = await callApi("dispatch", {
    runId: d.runId,
    memberKaggle: d.selected,
    gateBypass
  });
  d.busy = false;
  if (res && res.ok) {
    d.result = res;
    showToast(t("startedOk", { k: res.kernel || d.runId, s: res.session || "" }), "ok");
    loadBoard();
  } else {
    d.resultError = (res && res.error) || t("networkError");
    if (res && res.gate && d.data) d.data.gate = res.gate;
    showToast(d.resultError, "bad");
  }
  render();
}

function reviewQueueForm(ev) {
  ev.preventDefault();
  const qf = state.queueForm;
  qf.error = "";
  qf.msg = "";
  qf.gateWarn = null;
  if (!qf.runId) {
    qf.error = t("noSpecs");
    render();
    return;
  }
  if (qf.deadline.trim() && Number.isNaN(Date.parse(qf.deadline.trim()))) {
    qf.error = t("badDeadline");
    render();
    return;
  }
  qf.reviewing = true;
  render();
}

async function confirmQueueAdd() {
  const qf = state.queueForm;
  qf.busy = true;
  qf.error = "";
  qf.msg = "";
  render();
  const payload = {
    runId: qf.runId,
    want: qf.want || "auto",
    priority: qf.priority || "normal",
    deadline: qf.deadline.trim() || null,
    note: String(qf.note || "").slice(0, 200),
    startAnytime: !!qf.startAnytime
  };
  const res = await callApi("queueadd", payload);
  qf.busy = false;
  qf.reviewing = false;
  if (res && res.ok) {
    qf.msg = t("queuedOk", { r: qf.runId });
    qf.msgTone = "ok";
    qf.gateWarn = res.gate && res.gate.state !== "pass" && res.gate.state !== "self" ? res.gate : null;
    qf.note = "";
    qf.deadline = "";
    showToast(qf.msg, "ok");
    await loadBoard();
  } else {
    qf.error = (res && res.error) || t("networkError");
    showToast(qf.error, "bad");
    render();
  }
}

async function cancelQueueEntry(id) {
  state.queueForm.cancelBusy = id;
  state.queueForm.error = "";
  render();
  const res = await callApi("queuecancel", { id });
  state.queueForm.cancelBusy = "";
  if (res && res.ok) {
    showToast(t("statusCanceled") + ": " + id, "ok");
    await loadBoard();
  } else {
    state.queueForm.error = (res && res.error) || t("networkError");
    showToast(state.queueForm.error, "bad");
    render();
  }
}

function syncResumeDraft(settings) {
  if (!settings) return;
  state.resumeState.draftMax = String(settings.maxPerDay === undefined ? 2 : settings.maxPerDay);
  state.resumeState.draftMinQ = String(settings.minQuotaH === undefined ? 1.5 : settings.minQuotaH);
  state.resumeState.draftAnytime = !!settings.startAnytime;
}

async function loadAutoResume() {
  state.resumeState.loading = true;
  state.resumeState.error = "";
  render();
  const res = await callApi("autoresume");
  state.resumeState.loading = false;
  if (res && res.ok) {
    state.resumeState.data = { settings: res.settings, log: res.log || [] };
    syncResumeDraft(res.settings);
  } else {
    state.resumeState.error = (res && res.error) || t("networkError");
  }
  render();
}

async function saveAutoResume(partial) {
  const cur = (state.resumeState.data && state.resumeState.data.settings) ||
    (state.board && state.board.resume && state.board.resume.settings) ||
    { mode: "suggest", maxPerDay: 2, minQuotaH: 1.5, startAnytime: false };
  const nextSet = {
    mode: partial.mode !== undefined ? partial.mode : cur.mode,
    maxPerDay: partial.maxPerDay !== undefined ? Number(partial.maxPerDay) : Number(cur.maxPerDay),
    minQuotaH: partial.minQuotaH !== undefined ? Number(partial.minQuotaH) : Number(cur.minQuotaH),
    startAnytime: partial.startAnytime !== undefined ? !!partial.startAnytime : !!cur.startAnytime
  };
  state.resumeState.busy = true;
  state.resumeState.error = "";
  state.resumeState.msg = "";
  render();
  const res = await callApi("autoresume", { set: nextSet });
  state.resumeState.busy = false;
  if (res && res.ok) {
    state.resumeState.data = { settings: res.settings, log: res.log || [] };
    if (state.board) state.board.resume = state.resumeState.data;
    syncResumeDraft(res.settings);
    state.resumeState.msg = t("saved");
    state.resumeState.msgTone = "ok";
    showToast(t("saved"), "ok");
  } else {
    state.resumeState.error = (res && res.error) || t("networkError");
    showToast(state.resumeState.error, "bad");
  }
  render();
}

async function mintDoctorLink() {
  state.doctorMint.busy = true;
  state.doctorMint.error = "";
  state.doctorMint.msg = "";
  state.doctorMint.minted = null;
  render();
  const res = await callApi("doctorlink", { label: state.doctorMint.label.trim() });
  state.doctorMint.busy = false;
  if (res && res.ok) {
    state.doctorMint.minted = res;
    state.doctorMint.msg = t("mintOnceWarn");
    showToast(t("mintDoctor"), "ok");
  } else {
    state.doctorMint.error = (res && res.error) || t("networkError");
    showToast(state.doctorMint.error, "bad");
  }
  render();
}

async function revokeDoctorLink(id) {
  state.doctorMint.revokeBusy = true;
  state.doctorMint.error = "";
  render();
  const res = await callApi("doctorrevoke", { id });
  state.doctorMint.revokeBusy = false;
  if (res && res.ok) {
    state.doctorMint.minted = null;
    state.doctorMint.msg = t("revokedOk");
    showToast(t("revokedOk"), "ok");
  } else {
    state.doctorMint.error = (res && res.error) || t("networkError");
    showToast(state.doctorMint.error, "bad");
  }
  render();
}

async function loadExperiments() {
  state.exp.loading = true;
  state.exp.error = "";
  render();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_DEFAULT);
    const res = await fetch(LOG_URL, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const json = await res.json();
    state.exp.data = json;
  } catch (err) {
    state.exp.error = t("logFail") + (err && err.message ? " (" + err.message + ")" : "");
  }
  state.exp.loading = false;
  render();
}

async function sendChat(ev) {
  ev.preventDefault();
  if (state.chat.busy) return;
  const q = String(state.chat.draft || "").trim().slice(0, 800);
  if (!q) {
    state.chat.error = "Ask a question first.";
    state.chat.errorKind = "bad";
    render();
    return;
  }
  const history = state.chat.turns.slice(-4).map((turn) => ({ q: turn.q, a: turn.a }));
  state.chat.busy = true;
  state.chat.error = "";
  state.chat.errorKind = "";
  state.chat.draft = "";
  render();
  const res = await callApi("chat", { q, history });
  state.chat.busy = false;
  if (res && res.ok && res.answer) {
    state.chat.turns.push({
      q,
      a: String(res.answer),
      model: res.model || "",
      grounded: res.grounded || null
    });
  } else {
    state.chat.draft = q;
    state.chat.error = (res && res.error) || t("networkError");
    state.chat.errorKind = res && res.rateLimited ? "warn" : (res && res.needKey ? "info" : "bad");
  }
  render();
}

async function loadDoctorView(manualKey) {
  const key = (manualKey !== undefined ? manualKey : state.doctor.key).trim();
  if (!key) {
    state.doctor.error = t("doctorKeyRequired");
    state.doctor.invalid = false;
    render();
    const inp = document.getElementById("doctor-key-input");
    if (inp) inp.focus();
    return;
  }
  state.doctor.key = key;
  state.doctor.keyInput = "";
  state.doctor.loading = true;
  state.doctor.error = "";
  render();
  const res = await callApi("doctor", { k: key });
  state.doctor.loading = false;
  if (res && res.ok) {
    state.doctor.data = res;
    state.doctor.readAt = res.at || new Date().toISOString();
    state.doctor.invalid = false;
    if (res.build) {
      state.build = String(res.build);
      state.buildWarn = !state.build.includes("+probefirst");
    }
  } else {
    const msg = (res && res.error) || t("networkError");
    state.doctor.error = msg;
    if (res && !res.network && !res.busy) {
      state.doctor.invalid = true;
      state.doctor.data = null;
      state.doctor.readAt = "";
    }
  }
  render();
}

function stopAllTimers() {
  if (boardTimer) {
    clearInterval(boardTimer);
    boardTimer = null;
  }
  if (memberTimer) {
    clearInterval(memberTimer);
    memberTimer = null;
  }
  stopProbePolling();
}

function syncTimers() {
  if (boardTimer) {
    clearInterval(boardTimer);
    boardTimer = null;
  }
  if (memberTimer) {
    clearInterval(memberTimer);
    memberTimer = null;
  }
  if (IS_DOCTOR_PAGE || !state.user || !state.joinStatus || state.joinStatus.next !== "member") return;
  boardTimer = setInterval(() => {
    if (document.visibilityState === "visible" && !isEditableFocused() && !state.boardLoading) {
      loadBoard();
    }
  }, 60000);
  if (state.isOwner && (state.screen === "members" || state.screen === "board" || state.screen === "ops")) {
    memberTimer = setInterval(() => {
      if (document.visibilityState === "visible" && !isEditableFocused() && !state.membersLoading) {
        loadMemberList();
      }
    }, 30000);
  }
}

function langToggleHtml() {
  return '<div class="lang-toggle" role="group" aria-label="Language">' +
    '<button type="button" class="lang-btn' + (state.lang === "en" ? " active" : "") + '" data-lang="en">EN</button>' +
    '<button type="button" class="lang-btn' + (state.lang === "ar" ? " active" : "") + '" data-lang="ar">عربي</button>' +
    '</div>';
}

function buildBannerHtml() {
  if (!state.buildWarn || !state.build) return "";
  return '<div class="banner banner-warn" role="alert"><div class="banner-body">' +
    '<strong>' + esc(t("buildWarn")) + '</strong>' +
    '<span class="mono small">' + esc(state.build) + '</span>' +
    '</div></div>';
}

function sparklineHtml(points, fallbackSessions, isLedger, runPhase) {
  let pts = Array.isArray(points) ? points.filter((p) => p && p[0] && p[1] !== null && p[1] !== undefined && Number.isFinite(Number(p[1]))) : [];
  let caption = t("ledgerChart");
  if (!pts.length && !isLedger && Array.isArray(fallbackSessions)) {
    pts = fallbackSessions
      .filter((s) => s && s.at && s.step !== null && s.step !== undefined && Number.isFinite(Number(s.step)))
      .map((s) => [s.at, Number(s.step)]);
    caption = t("sessionChart");
  }
  if (pts.length < 2) {
    return '<div class="sparkline-box"><div class="muted small">' + esc(t("noPoints")) + '</div></div>';
  }
  const times = pts.map((p) => Date.parse(p[0])).map((ms, i) => (Number.isFinite(ms) ? ms : i));
  const steps = pts.map((p) => Number(p[1]));
  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  const s0 = Math.min(...steps);
  const s1 = Math.max(...steps);
  const W = 400;
  const H = 80;
  const pad = 6;
  const spanT = Math.max(1, t1 - t0);
  const spanS = Math.max(1, s1 - s0);
  const xy = pts.map((p, i) => {
    const x = pad + ((times[i] - t0) / spanT) * (W - pad * 2);
    const y = H - pad - ((steps[i] - s0) / spanS) * (H - pad * 2);
    return [x.toFixed(1), y.toFixed(1)];
  });
  const line = xy.map((p) => p[0] + "," + p[1]).join(" ");
  const last = xy[xy.length - 1];
  const first = xy[0];
  const area = first[0] + "," + (H - pad) + " " + line + " " + last[0] + "," + (H - pad);
  const stroke = runPhase === "failed" ? "#f87171" : (runPhase === "running" || runPhase === "starting" ? "#34d399" : "#38bdf8");
  const fill = runPhase === "failed" ? "rgba(248,113,113,0.14)" : (runPhase === "running" || runPhase === "starting" ? "rgba(16,185,129,0.16)" : "rgba(56,189,248,0.14)");
  return '<div class="sparkline-box">' +
    '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="' + esc(caption) + '">' +
    '<polygon points="' + area + '" fill="' + fill + '"></polygon>' +
    '<polyline points="' + line + '" fill="none" stroke="' + stroke + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></polyline>' +
    '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="3.5" fill="' + stroke + '"></circle>' +
    '</svg>' +
    '<div class="sparkline-cap">' + esc(caption) + ' · ' + esc(fmtInt(steps[0])) + ' → ' + esc(fmtInt(steps[steps.length - 1])) + ' · ' + esc(formatClock(pts[0][0])) + ' → ' + esc(formatClock(pts[pts.length - 1][0])) + '</div>' +
    '</div>';
}

function quotaCardHtml(m, quotaMeta, opts) {
  opts = opts || {};
  const limitH = (quotaMeta && quotaMeta.limitH) ? quotaMeta.limitH : 30;
  const resetLocal = quotaMeta && quotaMeta.window ? (quotaMeta.window.resetLocal || formatClock(quotaMeta.window.resetAt)) : t("notRecorded");
  const hoursToReset = quotaMeta && quotaMeta.window && quotaMeta.window.hoursToReset !== null && quotaMeta.window.hoursToReset !== undefined
    ? t("inHours", { h: quotaMeta.window.hoursToReset })
    : "";
  const measured = !!(m && m.measured && m.usedH !== null && m.usedH !== undefined);
  const level = m && m.level ? Number(m.level) : 0;
  const barCls = level >= 0.9 ? "bad" : (level >= 0.7 ? "warn" : "");
  const pctNum = measured && m.usedPct !== null && m.usedPct !== undefined ? Math.max(0, Math.min(100, Number(m.usedPct))) : 0;
  const readTime = m && m.panel && m.panel.readAtLocal
    ? m.panel.readAtLocal
    : (m && m.billedToLocal ? m.billedToLocal : (quotaMeta && quotaMeta.panelReadAtLocal ? quotaMeta.panelReadAtLocal : t("notRecorded")));
  const src = m && m.usedFrom ? m.usedFrom : t("notRecorded");
  const runningHtml = m && m.running
    ? '<span class="chip chip-running">' + esc(t("busy") + ": " + (m.running.title || m.running.runId)) + '</span>'
    : '<span class="chip chip-info">' + esc(t("free")) + '</span>';

  let body = "";
  if (measured) {
    body = '<div class="quota-metrics">' +
      '<div><span class="quota-big num">' + esc(fmtNum(m.usedH, 2)) + ' h</span> <span class="muted small">' + esc(t("used")) + ' / ' + esc(limitH) + ' h</span></div>' +
      '<div class="num"><strong>' + esc(m.hoursLeft !== null && m.hoursLeft !== undefined ? fmtNum(m.hoursLeft, 2) + " h" : t("notCounted")) + '</strong> <span class="muted small">' + esc(t("left")) + '</span></div>' +
      '</div>' +
      '<div class="bar ' + barCls + '" role="progressbar" aria-valuenow="' + esc(pctNum.toFixed(1)) + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + esc(pctNum.toFixed(1)) + '%"></i></div>' +
      '<div class="quota-meta">' +
      '<div class="quota-kv"><span>' + esc(t("source")) + ': ' + esc(src) + '</span><span class="num">' + esc(fmtNum(m.usedPct, 1)) + '%</span></div>' +
      '<div class="quota-kv"><span>' + esc(t("readAt")) + ': ' + esc(readTime) + '</span><span>' + esc(t("reset")) + ': ' + esc(resetLocal) + (hoursToReset ? " (" + esc(hoursToReset) + ")" : "") + '</span></div>' +
      '</div>';
  } else {
    body = '<div class="banner banner-warn"><div class="banner-body">' +
      '<strong>' + esc(t("notCounted")) + '</strong>' +
      '<span class="small">' + esc(t("notRecorded")) + ' · ' + esc(t("reset")) + ': ' + esc(resetLocal) + '</span>' +
      '</div></div>';
  }

  const sepLines = [];
  if (m && m.panel && m.panel.thisWeek) {
    sepLines.push('<div class="quota-kv"><span>' + esc(t("panelReading")) + ': ' + esc(m.panel.raw || (fmtNum(m.panel.usedH, 2) + " / " + m.panel.totalH + " h")) + '</span><span>' + esc(m.panel.readAtLocal || formatClock(m.panel.readAt)) + '</span></div>');
  }
  if (m && m.billedMeasured) {
    sepLines.push('<div class="quota-kv"><span>' + esc(t("billedReading")) + ': ' + esc(fmtNum(m.billedH, 2)) + ' h</span><span>' + esc(m.billedToLocal || formatClock(m.billedTo)) + '</span></div>');
  }
  if (m && m.handH !== null && m.handH !== undefined && Number(m.handH) !== 0) {
    sepLines.push('<div class="quota-kv"><span>' + esc(t("handAdj")) + ': ' + esc(fmtNum(m.handH, 2)) + ' h</span><span title="' + esc(m.handNote || "") + '">' + esc(m.handNote ? m.handNote.slice(0, 48) + (m.handNote.length > 48 ? "…" : "") : "") + '</span></div>');
  }
  if (m && m.cpuH !== null && m.cpuH !== undefined && Number(m.cpuH) > 0) {
    sepLines.push('<div class="quota-kv"><span>' + esc(t("cpuHours")) + '</span><span>' + esc(fmtNum(m.cpuH, 2)) + ' h</span></div>');
  }
  if (m && m.gapH !== null && m.gapH !== undefined) {
    sepLines.push('<div class="quota-kv"><span>' + esc(t("gap")) + '</span><span class="num">' + esc(fmtNum(m.gapH, 2)) + ' h</span></div>');
  }
  if (m && m.kaggleList && m.kaggleList.kernelsInWindow !== undefined) {
    sepLines.push('<div class="quota-kv"><span>' + esc(t("kernelsInWindow")) + '</span><span class="num">' + esc(m.kaggleList.kernelsInWindow) + ' / ' + esc(m.kaggleList.listed) + '</span></div>');
  }
  if (m && m.countedSince) {
    sepLines.push('<div class="quota-kv"><span>' + esc(t("countedSince")) + '</span><span>' + esc(formatClock(m.countedSince)) + '</span></div>');
  }
  if (m && m.warned) {
    sepLines.push('<div class="quota-kv"><span>' + esc(t("lastWarn")) + '</span><span>' + esc(String(m.warned)) + '</span></div>');
  }
  const removeBtn = opts.showRemove && m && m.kaggle
    ? '<div class="joiner-actions"><button type="button" class="btn btn-danger btn-sm" data-goto-members="' + esc(m.kaggle) + '">' + esc(t("removeAccount")) + '</button></div>'
    : "";
  const selectedCls = opts.selected ? " selected" : "";
  if (opts.filterable) {
    return '<div class="quota-card' + selectedCls + '">' +
      '<button type="button" class="btn-ghost" style="all:unset;cursor:pointer;display:flex;flex-direction:column;gap:10px;width:100%" data-filter-account="' + esc(m.kaggle) + '">' +
      '<div class="quota-head"><span class="quota-name">' + esc(m.kaggle) + '</span>' + runningHtml + '</div>' +
      body +
      (sepLines.length ? '<div class="quota-meta">' + sepLines.join("") + '</div>' : "") +
      '</button>' + removeBtn + '</div>';
  }
  return '<div class="quota-card' + selectedCls + '">' +
    '<div class="quota-head"><span class="quota-name">' + esc(m.kaggle) + '</span>' + runningHtml + '</div>' +
    body +
    (sepLines.length ? '<div class="quota-meta">' + sepLines.join("") + '</div>' : "") +
    removeBtn + '</div>';
}

function memberProbeSentence(row) {
  if (row && row.probe && row.probe.state === "ok") {
    return t("probeOkLine", { t: formatClock(row.probe.at) || t("notRecorded") });
  }
  if (row && row.probe && row.probe.state === "running") {
    return t("probeRunLine");
  }
  if (row && row.probe && row.probe.state === "failed") {
    return t("probeFailLine", { n: row.probe.note || t("unknown") });
  }
  if (!row || !row.hasKey) {
    return t("keyMissing");
  }
  return t("keySaved");
}

function renderJoinerListHtml(compact) {
  if (!state.isOwner) return "";
  const members = Array.isArray(state.members) ? state.members : [];
  const waiting = compact ? members.filter((m) => !m.approved && !m.rejected) : members;
  if (state.membersLoading && !state.members) {
    return '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("readingMembers")) + '</span></div>';
  }
  if (state.membersError && !state.members) {
    return '<div class="banner banner-bad"><div class="banner-body">' + esc(state.membersError) + '</div><button type="button" class="btn btn-sm" id="btn-refresh-members">' + esc(t("retry")) + '</button></div>';
  }
  if (!waiting.length) {
    return '<div class="empty-box">' + esc(compact ? t("noJoiners") : t("noMembers")) + '</div>';
  }
  const quotaMembers = (state.board && state.board.quota && Array.isArray(state.board.quota.members)) ? state.board.quota.members : [];
  const quotaMeta = state.board && state.board.quota ? state.board.quota : null;
  return '<div class="list-stack">' + waiting.map((row) => {
    const statusChip = row.rejected
      ? '<span class="chip chip-rejected">' + esc(t("statusRejected")) + '</span>'
      : (row.approved && !row.pending
        ? '<span class="chip chip-done">' + esc(t("statusApproved")) + '</span>'
        : '<span class="chip chip-pending">' + esc(t("statusPending")) + '</span>');
    const probeLine = memberProbeSentence(row);
    const probeFailed = !!(row.probe && row.probe.state === "failed");
    const kaggleLine = row.kaggleOk
      ? t("kaggleAccepted", { t: row.kaggleAt ? formatClock(row.kaggleAt) : t("notRecorded") })
      : (row.kaggleAt ? formatClock(row.kaggleAt) : "");
    const qEntry = !compact && row.kaggle
      ? quotaMembers.find((q) => String(q.kaggle || "").toLowerCase() === String(row.kaggle || "").toLowerCase())
      : null;
    const busy = state.membersActionBusy === row.email;
    const tsBits = [];
    if (row.savedAt) tsBits.push(t("savedAt") + ": " + formatClock(row.savedAt));
    if (row.approvedAt) tsBits.push(t("approvedAt") + ": " + formatClock(row.approvedAt));
    if (row.rejectedAt) tsBits.push(t("rejectedAt") + ": " + formatClock(row.rejectedAt));
    return '<div class="joiner-row">' +
      '<div class="quota-head"><div><strong>' + esc(row.email) + '</strong>' +
      (row.kaggle ? ' <span class="mono muted">(' + esc(row.kaggle) + ')</span>' : "") +
      (row.mode ? ' <span class="chip">' + esc(row.mode) + '</span>' : "") +
      '</div>' + statusChip + '</div>' +
      '<div class="small">' + esc(probeLine) + '</div>' +
      (kaggleLine && kaggleLine !== probeLine ? '<div class="small muted">' + esc(kaggleLine) + '</div>' : "") +
      (tsBits.length && !compact ? '<div class="small muted">' + esc(tsBits.join(" · ")) + '</div>' : "") +
      (probeFailed ? '<div class="small" style="color:#fca5a5">' + esc(t("probeFailedWarn")) + '</div>' : "") +
      (qEntry ? quotaCardHtml(qEntry, quotaMeta, {}) : (!compact && row.approved && row.kaggle ? '<div class="small muted">' + esc(t("notCounted")) + '</div>' : "")) +
      '<div class="joiner-actions">' +
      '<button type="button" class="btn btn-primary btn-sm" data-member-approve="' + esc(row.email) + '"' + (busy ? " disabled" : "") + '>' + esc(t("approve")) + '</button>' +
      '<button type="button" class="btn btn-danger btn-sm" data-member-reject="' + esc(row.email) + '"' + (busy ? " disabled" : "") + '>' + esc(t("decline")) + '</button>' +
      '</div></div>';
  }).join("") + '</div>';
}

function getAllRuns() {
  return state.board && Array.isArray(state.board.runs) ? state.board.runs : [];
}

function getFilteredRuns() {
  const runs = getAllRuns();
  const f = state.runFilter;
  const q = String(f.search || "").trim().toLowerCase();
  const filtered = runs.filter((r) => {
    if (f.account !== "all") {
      const label = r.memberLabel || r.member || "unassigned";
      if (label !== f.account) return false;
    }
    if (f.chip !== "all") {
      const p = String(r.phase || r.state || "");
      const chip = String(r.chip || "");
      if (f.chip === "running" && p !== "running" && p !== "starting" && chip !== "running") return false;
      if (f.chip === "waiting" && p !== "waiting" && chip !== "waiting") return false;
      if (f.chip === "paused" && p !== "paused" && chip !== "paused") return false;
      if (f.chip === "done" && p !== "finished" && chip !== "done") return false;
      if (f.chip === "stalled" && p !== "not_advancing" && chip !== "stalled") return false;
      if (f.chip === "failed" && p !== "failed") return false;
    }
    if (q) {
      const hay = [r.runId, r.title, r.memberLabel, r.member, r.phaseLabel, r.phaseWhy].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  filtered.sort((a, b) => {
    if (f.sort === "name") {
      return String(a.title || a.runId).localeCompare(String(b.title || b.runId));
    }
    if (f.sort === "best") {
      const na = (a.bestNum !== null && a.bestNum !== undefined && Number.isFinite(Number(a.bestNum))) ? Number(a.bestNum) : null;
      const nb = (b.bestNum !== null && b.bestNum !== undefined && Number.isFinite(Number(b.bestNum))) ? Number(b.bestNum) : null;
      if (na === null && nb === null) return 0;
      if (na === null) return 1;
      if (nb === null) return -1;
      return nb - na;
    }
    const ta = a.updatedAt ? Date.parse(a.updatedAt) : 0;
    const tb = b.updatedAt ? Date.parse(b.updatedAt) : 0;
    return tb - ta;
  });
  return filtered;
}

function chipCounts() {
  const runs = getAllRuns();
  const c = { all: runs.length, running: 0, waiting: 0, paused: 0, done: 0, stalled: 0, failed: 0 };
  runs.forEach((r) => {
    const p = String(r.phase || r.state || "");
    if (p === "running" || p === "starting") c.running++;
    else if (p === "waiting") c.waiting++;
    else if (p === "paused") c.paused++;
    else if (p === "finished") c.done++;
    else if (p === "not_advancing") c.stalled++;
    else if (p === "failed") c.failed++;
  });
  return c;
}

function renderRunDetailHtml(run) {
  const det = state.runDetails[run.runId] || {};
  const d = det.data || run;
  const facts = [
    [t("phase"), phaseBadge(d)],
    [t("account"), esc(d.memberLabel || d.member || t("unassigned"))],
    [t("step"), d.step !== null && d.step !== undefined ? esc(fmtInt(d.step)) + (d.targetSteps ? " / " + esc(fmtInt(d.targetSteps)) : ' <span class="muted small">(' + esc(t("planUnknown")) + ')</span>') : esc(t("noStep"))],
    [t("best"), d.best ? esc(d.best) : esc(t("noResult"))],
    [t("bestStep"), d.bestStep ? esc("step " + fmtInt(d.bestStep.step) + (d.bestStep.epoch !== null && d.bestStep.epoch !== undefined ? " (ep " + d.bestStep.epoch + ")" : "")) : esc(t("notRecorded"))],
    [t("exitCode"), d.exitCode !== null && d.exitCode !== undefined ? esc(d.exitCode) : esc(t("notRecorded"))],
    [t("stepsLost"), d.stepsLost !== null && d.stepsLost !== undefined ? esc(fmtInt(d.stepsLost)) : esc(t("notRecorded"))],
    [t("epochs"), d.epochs !== null && d.epochs !== undefined ? esc(d.epochs) : esc(t("notRecorded"))],
    [t("stepsPerEpoch"), d.stepsPerEpoch !== null && d.stepsPerEpoch !== undefined ? esc(fmtInt(d.stepsPerEpoch)) : esc(t("notRecorded"))],
    [t("dispatchedAt"), d.dispatchedAt ? esc(formatClock(d.dispatchedAt)) : esc(t("notRecorded"))],
    [t("moved"), esc(fmtTimePair(d.lastMovedLocal || d.atLocal, d.updatedAt)) + (d.heartbeatAgeMin !== null && d.heartbeatAgeMin !== undefined ? " (" + esc(fmtAgeMin(d.heartbeatAgeMin)) + ")" : "")]
  ];

  const hist = Array.isArray(d.history) ? d.history : [];
  const sessions = Array.isArray(d.sessions) ? d.sessions : [];

  return '<div class="detail-grid">' +
    (det.loading ? '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("readingRun")) + '</span></div>' : "") +
    (det.error ? '<div class="banner banner-bad"><div class="banner-body"><strong>' + esc(t("runReadFail")) + (det.failedAt ? " · " + esc(formatClock(det.failedAt)) : "") + '</strong><span>' + esc(det.error) + '</span>' + (det.readAt ? '<span class="small">' + esc(t("lastGoodFrom")) + " " + esc(formatClock(det.readAt)) + '</span>' : "") + '</div><button type="button" class="btn btn-sm" data-retry-run="' + esc(run.runId) + '">' + esc(t("retry")) + '</button></div>' : "") +
    (d.phaseWhy ? '<div class="banner banner-info"><div class="banner-body"><span>' + esc(d.phaseWhy) + '</span>' + (d.planIncomplete ? '<span class="small muted">' + esc(t("planIncomplete")) + '</span>' : "") + '</div></div>' : "") +
    '<div class="head-actions">' +
    '<button type="button" class="btn btn-sm" data-retry-run="' + esc(run.runId) + '"' + (det.loading ? " disabled" : "") + '>' + esc(t("refresh")) + '</button>' +
    (state.isOwner ? '<button type="button" class="btn btn-primary btn-sm" data-start-run="' + esc(run.runId) + '">' + esc(t("startThisRun")) + '</button>' : "") +
    (det.readAt ? '<span class="small muted">' + esc(t("readAt")) + ": " + esc(formatClock(det.readAt)) + '</span>' : "") +
    '</div>' +
    '<div class="detail-facts">' + facts.map((f) => '<div class="fact"><div class="fact-k">' + esc(f[0]) + '</div><div class="fact-v">' + f[1] + '</div></div>').join("") + '</div>' +
    sparklineHtml(d.points, sessions, d.ledger === true, d.phase || d.state) +
    (hist.length ? '<div><h3>' + esc(t("history")) + '</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>Epoch</th><th>Step</th><th>Train loss</th><th>Val loss</th><th>Top-1</th><th>Top-5</th><th>Source</th></tr></thead><tbody>' +
      hist.map((h) => '<tr><td class="num">' + esc(h.epoch) + '</td><td class="num">' + esc(fmtInt(h.step) || t("notRecorded")) + '</td><td class="num">' + esc(h.train_loss !== undefined ? fmtNum(h.train_loss, 4) : t("missing")) + '</td><td class="num">' + esc(h.val_loss !== undefined ? fmtNum(h.val_loss, 4) : t("missing")) + '</td><td class="num">' + esc(h.top1 !== undefined ? (Number(h.top1) * 100).toFixed(2) + "%" : t("missing")) + '</td><td class="num">' + esc(h.top5 !== undefined ? (Number(h.top5) * 100).toFixed(2) + "%" : t("missing")) + '</td><td class="small muted">' + esc(h.source || "ledger") + '</td></tr>').join("") +
      '</tbody></table></div></div>' : "") +
    '<div><h3>' + esc(t("sessions")) + ' (' + sessions.length + ')</h3>' +
    (sessions.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Session</th><th>' + esc(t("account")) + '</th><th>State</th><th>' + esc(t("step")) + '</th><th>Resumed</th><th>At</th><th>Minutes</th></tr></thead><tbody>' +
      sessions.map((s) => '<tr><td class="mono">' + esc(s.session) + '</td><td>' + esc(s.memberLabel || s.member || t("unassigned")) + '</td><td><span class="chip ' + phaseChipClass(s.state) + '">' + esc(s.state || t("unknown")) + '</span></td><td class="num">' + esc(s.step !== null && s.step !== undefined ? fmtInt(s.step) : t("noStep")) + '</td><td>' + esc(s.resumed ? t("yes") : t("no")) + '</td><td class="small">' + esc(formatClock(s.at) || t("notRecorded")) + '</td><td class="num">' + esc(s.minutes !== null && s.minutes !== undefined ? fmtNum(s.minutes, 1) : t("notRecorded")) + '</td></tr>').join("") +
      '</tbody></table></div>' : '<div class="empty-box">' + esc(t("notRecorded")) + '</div>') +
    '</div></div>';
}

function renderRunsSectionHtml(showSmokeBtn) {
  const runs = getAllRuns();
  const filtered = getFilteredRuns();
  const counts = chipCounts();
  const f = state.runFilter;
  const smoke = state.board && state.board.smoke;
  const chips = [
    ["all", t("all"), counts.all],
    ["running", t("statusRunning"), counts.running],
    ["waiting", t("statusWaiting"), counts.waiting],
    ["paused", t("statusPaused"), counts.paused],
    ["done", t("statusDone"), counts.done],
    ["stalled", t("statusStalled"), counts.stalled],
    ["failed", t("statusFailed"), counts.failed]
  ];
  const accountSet = new Set();
  if (state.board && state.board.quota && Array.isArray(state.board.quota.members)) {
    state.board.quota.members.forEach((m) => { if (m.kaggle) accountSet.add(m.kaggle); });
  }
  runs.forEach((r) => {
    accountSet.add(r.memberLabel || r.member || "unassigned");
  });
  const accountOpts = Array.from(accountSet);

  let tableHtml = "";
  if (!state.board && state.boardLoading) {
    tableHtml = '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("readingBoard")) + '</span></div>';
  } else if (!runs.length && !state.boardError) {
    tableHtml = '<div class="empty-box">' + esc(t("noRunsAtAll")) + '</div>';
  } else if (!filtered.length) {
    if (f.account !== "all") {
      tableHtml = '<div class="empty-box">' + esc(t("noRunsAccount")) + ' <button type="button" class="btn btn-sm" id="btn-clear-account">' + esc(t("showEveryAccount")) + '</button></div>';
    } else if (f.search.trim()) {
      tableHtml = '<div class="empty-box">' + esc(t("noRunsMatch", { q: f.search.trim() })) + ' <button type="button" class="btn btn-sm" id="btn-clear-search">' + esc(t("clear")) + '</button></div>';
    } else {
      tableHtml = '<div class="empty-box">' + esc(t("noRunsState")) + '</div>';
    }
  } else {
    tableHtml = '<div class="table-wrap"><table class="data-table"><thead><tr>' +
      '<th>' + esc(t("run")) + '</th>' +
      '<th>' + esc(t("phase")) + '</th>' +
      '<th>' + esc(t("account")) + '</th>' +
      '<th>' + esc(t("step")) + '</th>' +
      '<th>' + esc(t("best")) + '</th>' +
      '<th>' + esc(t("moved")) + '</th>' +
      '<th>' + esc(t("details")) + '</th>' +
      '</tr></thead><tbody>' +
      filtered.map((r) => {
        const isOpen = state.openRunId === r.runId;
        const stepTxt = r.step !== null && r.step !== undefined
          ? fmtInt(r.step) + (r.targetSteps ? " / " + fmtInt(r.targetSteps) : "")
          : t("noStep");
        const bestTxt = r.best ? r.best : t("noResult");
        const movedTxt = fmtTimePair(r.lastMovedLocal || r.atLocal, r.updatedAt);
        const ageTxt = r.heartbeatAgeMin !== null && r.heartbeatAgeMin !== undefined ? fmtAgeMin(r.heartbeatAgeMin) : "";
        return '<tr class="row-click' + (isOpen ? " row-open" : "") + '" data-toggle-run="' + esc(r.runId) + '">' +
          '<td><div class="run-title">' + esc(r.title || r.runId) + '</div><div class="run-id">' + esc(r.runId) + '</div></td>' +
          '<td>' + phaseBadge(r) + '</td>' +
          '<td>' + esc(r.memberLabel || r.member || t("unassigned")) + '</td>' +
          '<td class="num">' + esc(stepTxt) + (r.targetSteps === null || r.targetSteps === undefined ? '<div class="small muted">' + esc(t("planUnknown")) + '</div>' : "") + '</td>' +
          '<td class="num">' + esc(bestTxt) + '</td>' +
          '<td class="small">' + esc(movedTxt) + (ageTxt ? '<div class="muted">' + esc(ageTxt) + '</div>' : "") + '</td>' +
          '<td><button type="button" class="btn btn-sm" data-toggle-run="' + esc(r.runId) + '" aria-expanded="' + (isOpen ? "true" : "false") + '">' + esc(isOpen ? t("hide") : t("open")) + '</button></td>' +
          '</tr>' +
          (isOpen ? '<tr class="detail-row"><td colspan="7">' + renderRunDetailHtml(r) + '</td></tr>' : "");
      }).join("") +
      '</tbody></table></div>';
  }

  return '<section class="panel"><div class="panel-head"><h2>' + esc(t("runs")) + '</h2>' +
    (showSmokeBtn && state.isOwner && smoke && smoke.ready
      ? '<div class="head-actions">' +
        (state.smokeArm
          ? '<button type="button" class="btn btn-warn btn-sm" id="btn-smoke-run"' + (state.smokeBusy ? " disabled" : "") + '>' + esc(t("smokeConfirm", { r: smoke.runId })) + '</button><button type="button" class="btn btn-sm" id="btn-smoke-cancel">' + esc(t("cancel")) + '</button>'
          : '<button type="button" class="btn btn-sm" id="btn-smoke-run"' + (state.smokeBusy ? " disabled" : "") + '>' + esc(t("runSmoke")) + '</button>') +
        '</div>'
      : "") +
    '</div>' +
    (state.smokeMsg ? '<div class="banner banner-' + esc(state.smokeTone || "info") + '" style="margin-bottom:10px"><div class="banner-body">' + esc(state.smokeMsg) + '</div></div>' : "") +
    '<div class="toolbar">' +
    '<label class="sr-only" for="runs-search">' + esc(t("searchRuns")) + '</label>' +
    '<input id="runs-search" class="input input-grow" type="search" placeholder="' + esc(t("searchRuns")) + '" value="' + esc(f.search) + '">' +
    '<label class="sr-only" for="runs-sort">Sort</label>' +
    '<select id="runs-sort" class="select select-fit">' +
    '<option value="new"' + (f.sort === "new" ? " selected" : "") + '>' + esc(t("sortNewest")) + '</option>' +
    '<option value="best"' + (f.sort === "best" ? " selected" : "") + '>' + esc(t("sortBest")) + '</option>' +
    '<option value="name"' + (f.sort === "name" ? " selected" : "") + '>' + esc(t("sortName")) + '</option>' +
    '</select>' +
    '<label class="sr-only" for="runs-account-filter">' + esc(t("account")) + '</label>' +
    '<select id="runs-account-filter" class="select select-fit">' +
    '<option value="all"' + (f.account === "all" ? " selected" : "") + '>' + esc(t("showEveryAccount")) + '</option>' +
    accountOpts.map((acc) => '<option value="' + esc(acc) + '"' + (f.account === acc ? " selected" : "") + '>' + esc(acc) + '</option>').join("") +
    '</select>' +
    '</div>' +
    '<div class="filter-chips">' +
    chips.map((c) => '<button type="button" class="filter-chip' + (f.chip === c[0] ? " active" : "") + '" data-run-chip="' + esc(c[0]) + '">' + esc(c[1]) + ' <span class="nav-badge">' + esc(c[2]) + '</span></button>').join("") +
    '</div>' +
    '<div class="count-line"><span>' + esc(t("showingCount", { s: filtered.length, t: runs.length })) +
    (f.account !== "all" ? " · " + esc(t("filterByAccount")) + ": <strong>" + esc(f.account) + "</strong>" : "") +
    '</span>' +
    (f.account !== "all" || f.chip !== "all" || f.search.trim()
      ? '<div class="head-actions">' +
        (f.account !== "all" ? '<button type="button" class="btn btn-sm" id="btn-clear-account-top">' + esc(t("showEveryAccount")) + '</button>' : "") +
        '<button type="button" class="btn btn-sm" id="btn-clear-filters">' + esc(t("clear")) + '</button></div>'
      : "") +
    '</div>' +
    tableHtml +
    '</section>';
}

function renderFreshnessHtml() {
  const b = state.board;
  if (!b) return "";
  const sup = b.supervisor || {};
  const runs = getAllRuns();
  const ages = runs.map((r) => r.heartbeatAgeMin).filter((x) => x !== null && x !== undefined && Number.isFinite(Number(x))).map(Number);
  const minAge = ages.length ? Math.min(...ages) : null;
  const isStale = minAge !== null && minAge >= 20;
  return '<div class="fresh-bar" role="status" aria-live="polite">' +
    '<div class="fresh-item"><span class="fresh-label">' + esc(t("supervisor")) + ':</span><strong>' + esc(sup.lastTickLocal || formatClock(sup.lastTickAt) || t("notRecorded")) + '</strong>' +
    (sup.lastTickAgeMin !== null && sup.lastTickAgeMin !== undefined ? '<span class="muted">(' + esc(fmtAgeMin(sup.lastTickAgeMin)) + ')</span>' : "") + '</div>' +
    '<div class="fresh-item"><span class="fresh-label">' + esc(t("newestRecord")) + ':</span><strong class="num">' + esc(minAge !== null ? fmtAgeMin(minAge) : t("notRecorded")) + '</strong></div>' +
    '<div class="fresh-item"><span class="fresh-label">' + esc(t("boardRead")) + ':</span><span>' + esc(formatClock(state.boardReadAt || b.at)) + '</span></div>' +
    (isStale ? '<span class="chip chip-failed">' + esc(t("stale")) + '</span>' : "") +
    '</div>';
}

function renderQuotaWarningsHtml() {
  const q = state.board && state.board.quota;
  if (!q || !Array.isArray(q.members)) return "";
  const warned = q.members.filter((m) => m.level && Number(m.level) >= 0.7);
  if (!warned.length) return "";
  return warned.map((m) => {
    const tone = Number(m.level) >= 0.9 ? "bad" : "warn";
    const rt = m.panel && m.panel.readAtLocal ? m.panel.readAtLocal : (q.panelReadAtLocal || t("notRecorded"));
    return '<div class="banner banner-' + tone + '" role="alert"><div class="banner-body">' +
      '<strong>' + esc(t("quotaWarnTitle")) + '</strong>' +
      '<span>' + esc(t("quotaWarnLine", {
        k: m.kaggle,
        p: m.usedPct !== null && m.usedPct !== undefined ? fmtNum(m.usedPct, 1) : "?",
        l: m.hoursLeft !== null && m.hoursLeft !== undefined ? fmtNum(m.hoursLeft, 2) : "?",
        s: m.usedFrom || t("unknown"),
        t: rt
      })) + '</span></div></div>';
  }).join("");
}

function renderBoardErrorHtml() {
  if (!state.boardError) return "";
  return '<div class="banner banner-bad" role="alert"><div class="banner-body">' +
    '<strong>' + esc(state.boardOffline ? t("offlineState") : state.boardError) + '</strong>' +
    (state.boardReadAt ? '<span class="small">' + esc(t("lastGoodFrom")) + " " + esc(formatClock(state.boardReadAt)) + '</span>' : "") +
    '</div><button type="button" class="btn btn-sm" id="btn-retry-board">' + esc(t("retry")) + '</button></div>';
}

function renderBoardScreen() {
  const b = state.board;
  const q = b && b.quota ? b.quota : null;
  const qMembers = q && Array.isArray(q.members) ? q.members : [];
  const queue = b && b.queue ? b.queue : null;
  const resume = state.resumeState.data || (b && b.resume) || null;
  const resumeSettings = resume && resume.settings ? resume.settings : null;

  return '<div class="page-head"><h1>' + esc(t("nav_board")) + '</h1>' +
    '<div class="head-actions">' +
    '<button type="button" class="btn" id="btn-refresh-board"' + (state.boardLoading ? " disabled" : "") + '>' +
    (state.boardLoading ? '<span class="inline-spinner" aria-hidden="true"></span> ' : "") + esc(t("refresh")) + '</button>' +
    '</div></div>' +
    buildBannerHtml() +
    renderBoardErrorHtml() +
    renderFreshnessHtml() +
    renderQuotaWarningsHtml() +
    '<div class="' + (state.isOwner ? "board-top-grid" : "") + '">' +
    '<section class="panel"><div class="panel-head"><h2>' + esc(t("accounts")) + ' · ' + esc(t("quotaByMember")) + '</h2></div>' +
    (!b && state.boardLoading
      ? '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("readingBoard")) + '</span></div>'
      : (qMembers.length
        ? '<div class="grid-cards">' + qMembers.map((m) => quotaCardHtml(m, q, { filterable: true, selected: state.runFilter.account === m.kaggle, showRemove: state.isOwner })).join("") + '</div>'
        : '<div class="empty-box">' + esc(t("notCounted")) + '</div>')) +
    '</section>' +
    (state.isOwner
      ? '<section class="panel"><div class="panel-head"><h2>' + esc(t("waitingJoiners")) + '</h2>' +
        '<button type="button" class="btn btn-sm" id="btn-refresh-members"' + (state.membersLoading ? " disabled" : "") + '>' + esc(t("refresh")) + '</button></div>' +
        renderJoinerListHtml(true) +
        (state.membersAt ? '<div class="small muted" style="margin-top:8px">' + esc(t("readAt")) + ": " + esc(formatClock(state.membersAt)) + '</div>' : "") +
        '</section>'
      : "") +
    '</div>' +
    (state.isOwner && queue
      ? '<section class="panel"><div class="panel-head"><h2>' + esc(t("queue")) + ' (' + esc(queue.waiting || 0) + ')</h2>' +
        '<button type="button" class="btn btn-sm" data-nav="queue">' + esc(t("open")) + '</button></div>' +
        (queue.night && queue.night.text ? '<div class="small muted" style="margin-bottom:8px">' + esc(queue.night.text) + '</div>' : "") +
        renderQueueEntriesHtml(queue, true) +
        '</section>'
      : "") +
    (state.isOwner && resumeSettings
      ? '<section class="panel"><div class="panel-head"><h2>' + esc(t("resumeTitle")) + '</h2>' +
        '<button type="button" class="btn btn-sm" data-nav="resume">' + esc(t("open")) + '</button></div>' +
        renderResumeModesHtml(resumeSettings, true) +
        '</section>'
      : "") +
    renderRunsSectionHtml(true);
}

function renderQueueEntriesHtml(queue, onlyWaiting) {
  const allEntries = queue && Array.isArray(queue.entries) ? queue.entries : [];
  const entries = onlyWaiting ? allEntries.filter((e) => e.state === "waiting") : allEntries;
  if (!entries.length) {
    return '<div class="empty-box">' + esc(t("queueEmpty")) + '</div>';
  }
  return '<div class="table-wrap"><table class="data-table"><thead><tr>' +
    '<th>#</th><th>' + esc(t("run")) + '</th><th>' + esc(t("priority")) + '</th><th>' + esc(t("account")) + '</th><th>' + esc(t("gateAtAdd")) + '</th><th>' + esc(t("readyState")) + '</th><th>' + esc(t("phase")) + '</th><th></th>' +
    '</tr></thead><tbody>' +
    entries.map((e) => '<tr>' +
      '<td class="num">' + esc(e.position !== null && e.position !== undefined ? e.position : "—") + '</td>' +
      '<td><div class="run-title">' + esc(e.title || e.runId) + '</div><div class="run-id">' + esc(e.runId) + '</div>' +
      (e.waitingWhy ? '<div class="small muted">' + esc(e.waitingWhy) + '</div>' : "") +
      (e.note ? '<div class="small">' + esc(e.note) + '</div>' : "") +
      (e.deadline ? '<div class="small muted">' + esc(e.deadline) + '</div>' : "") +
      (e.dispatch ? '<div class="small muted">' + esc(e.dispatch.account || "") + " · " + esc(formatClock(e.dispatch.at)) + '</div>' : "") +
      '</td>' +
      '<td>' + esc(e.priority) + '</td>' +
      '<td>' + esc(e.want || "auto") + '</td>' +
      '<td><span class="chip ' + gateChipClass(e.gateAtAdd) + '">' + esc(e.gateAtAdd || t("unknown")) + '</span></td>' +
      '<td>' + esc(e.ready === true ? t("yes") : (e.ready === false ? t("no") : t("unknown"))) + '</td>' +
      '<td><span class="chip ' + (e.state === "waiting" ? "chip-waiting" : (e.state === "dispatched" ? "chip-done" : "chip-canceled")) + '">' + esc(e.state) + '</span></td>' +
      '<td>' + (state.isOwner && e.state === "waiting"
        ? '<button type="button" class="btn btn-danger btn-sm" data-queue-cancel="' + esc(e.id) + '"' + (state.queueForm.cancelBusy === e.id ? " disabled" : "") + '>' + esc(t("cancel")) + '</button>'
        : "") + '</td>' +
      '</tr>').join("") +
    '</tbody></table></div>';
}

function renderResumeModesHtml(settings, compact) {
  const cur = settings.mode || "suggest";
  const modes = [
    ["off", t("modeOff"), t("modeOffDesc")],
    ["suggest", t("modeSuggest"), t("modeSuggestDesc")],
    ["auto", t("modeAuto"), t("modeAutoDesc")]
  ];
  const activeDesc = (modes.find((m) => m[0] === cur) || modes[1])[2];
  return '<div class="mode-group" role="group" aria-label="' + esc(t("resumeTitle")) + '">' +
    modes.map((m) => '<button type="button" class="mode-btn' + (cur === m[0] ? " active" : "") + '" data-resume-mode="' + esc(m[0]) + '"' + (state.resumeState.busy ? " disabled" : "") + '>' + esc(m[1]) + '</button>').join("") +
    '</div>' +
    '<div class="small muted" style="margin-top:8px">' + esc(activeDesc) + '</div>' +
    (compact
      ? '<div class="small muted" style="margin-top:6px">' + esc(t("maxPerDay")) + ': <strong>' + esc(settings.maxPerDay) + '</strong> · ' + esc(t("minQuotaH")) + ': <strong>' + esc(settings.minQuotaH) + ' h</strong></div>'
      : "");
}

function renderStartScreen() {
  const specs = (state.board && Array.isArray(state.board.specs)) ? state.board.specs : [];
  const d = state.start;
  const pickData = d.data;
  const gate = pickData && pickData.gate ? pickData.gate : null;
  const pick = pickData && pickData.pick ? pickData.pick : null;
  const candidates = pick && Array.isArray(pick.candidates) ? pick.candidates : [];
  const canOverride = !!(state.isOwner && gate && gate.state !== "pass" && gate.state !== "self" && gate.state !== "fail");
  const gateBlocked = !!(gate && (gate.state === "fail" || (gate.state !== "pass" && gate.state !== "self" && !d.override)));
  const startDisabled = !state.isOwner || !pickData || !d.selected || gateBlocked || d.busy;

  return '<div class="page-head"><h1>' + esc(t("startTitle")) + '</h1>' +
    '<div class="head-actions"><button type="button" class="btn" id="btn-refresh-board">' + esc(t("refresh")) + '</button></div></div>' +
    buildBannerHtml() +
    (!state.isOwner ? '<div class="banner banner-warn"><div class="banner-body">' + esc(t("ownerOnly")) + '</div></div>' : "") +
    '<section class="panel"><div class="form-grid">' +
    '<div class="field"><label class="field-label" for="start-run-select">' + esc(t("chooseRun")) + '</label>' +
    (!state.board && state.boardLoading
      ? '<div class="skeleton" aria-busy="true"></div><div class="small muted">' + esc(t("readingSpecs")) + '</div>'
      : '<select id="start-run-select" class="select"' + (!specs.length ? " disabled" : "") + '>' +
        (specs.length
          ? specs.map((s) => '<option value="' + esc(s.runId) + '"' + (d.runId === s.runId ? " selected" : "") + '>' + esc((s.title || s.runId) + " (" + s.runId + ")") + '</option>').join("")
          : '<option value="">' + esc(t("noSpecs")) + '</option>') +
        '</select>') +
    '</div>' +
    '<div class="field" style="justify-content:flex-end"><button type="button" class="btn btn-primary" id="btn-check-gate"' + (!d.runId || d.loading ? " disabled" : "") + '>' +
    (d.loading ? '<span class="inline-spinner" aria-hidden="true"></span> ' + esc(t("checkingGate")) : esc(t("checkGate"))) + '</button></div>' +
    '</div></section>' +
    (d.error ? '<div class="banner banner-bad"><div class="banner-body"><strong>' + esc(t("gateReadFail")) + '</strong><span>' + esc(d.error) + '</span></div><button type="button" class="btn btn-sm" id="btn-check-gate-retry">' + esc(t("retry")) + '</button></div>' : "") +
    (gate ? '<section class="panel"><div class="panel-head"><h2>' + esc(t("gateLabel")) + '</h2><span class="chip ' + gateChipClass(gate.state) + '">' + esc(gate.state) + '</span></div>' +
      '<div class="banner banner-' + (gate.state === "pass" || gate.state === "self" ? "ok" : (gate.state === "fail" ? "bad" : "warn")) + '"><div class="banner-body">' + esc(gate.why || "") + '</div></div>' +
      (gate.smoke ? '<div class="detail-facts" style="margin-top:12px">' +
        '<div class="fact"><div class="fact-k">' + esc(t("run")) + '</div><div class="fact-v mono">' + esc(gate.smoke.runId) + '</div></div>' +
        '<div class="fact"><div class="fact-k">' + esc(t("phase")) + '</div><div class="fact-v">' + esc(gate.smoke.phaseLabel || gate.smoke.phase) + '</div></div>' +
        '<div class="fact"><div class="fact-k">' + esc(t("step")) + '</div><div class="fact-v num">' + esc(gate.smoke.step !== null && gate.smoke.step !== undefined ? fmtInt(gate.smoke.step) : t("noStep")) + (gate.smoke.needStep ? " / " + esc(fmtInt(gate.smoke.needStep)) : "") + '</div></div>' +
        '<div class="fact"><div class="fact-k">' + esc(t("moved")) + '</div><div class="fact-v small">' + esc(fmtTimePair(gate.smoke.atLocal, gate.smoke.at)) + '</div></div>' +
        '</div>' : "") +
      '</section>' : "") +
    (pick ? '<section class="panel"><div class="panel-head"><h2>' + esc(t("accounts")) + '</h2>' +
      '<div class="small muted">' + esc(t("estimatedLength")) + ': <strong>' + esc(pick.needH !== null && pick.needH !== undefined ? fmtNum(pick.needH, 2) + " h" : t("unknown")) + '</strong></div></div>' +
      (pick.note ? '<div class="small muted" style="margin-bottom:10px">' + esc(pick.note) + '</div>' : "") +
      (!pick.recommended ? '<div class="banner banner-warn" style="margin-bottom:12px"><div class="banner-body">' + esc(t("noEligibleAccount")) + '</div></div>' : "") +
      '<div class="radio-cards">' +
      candidates.map((c) => {
        const isSel = d.selected === c.kaggle;
        const isRec = pick.recommended && pick.recommended.kaggle === c.kaggle;
        const nums = c.numbers || {};
        return '<label class="radio-card' + (isSel ? " selected" : "") + (!c.eligible ? " disabled" : "") + '">' +
          '<div class="radio-card-top"><div><strong>' + esc(c.label || c.kaggle) + '</strong>' +
          (isRec ? ' <span class="chip chip-ok">' + esc(t("recommended")) + '</span>' : "") +
          '</div><input type="radio" name="start-account" value="' + esc(c.kaggle) + '"' + (isSel ? " checked" : "") + (!c.eligible ? " disabled" : "") + '></div>' +
          '<div class="small muted num">' +
          (nums.hoursLeft !== null && nums.hoursLeft !== undefined ? esc(fmtNum(nums.hoursLeft, 2) + " h " + t("left")) : esc(t("notCounted"))) +
          (nums.usedFrom ? " · " + esc(nums.usedFrom) : "") +
          (nums.panelReadAtLocal ? " · " + esc(nums.panelReadAtLocal) : "") +
          '</div>' +
          (Array.isArray(c.why) && c.why.length ? '<ul class="reason-list">' + c.why.map((w) => '<li>' + esc(w) + '</li>').join("") + '</ul>' : "") +
          (Array.isArray(c.blockers) && c.blockers.length ? '<ul class="reason-list blockers">' + c.blockers.map((bl) => '<li>' + esc(bl) + '</li>').join("") + '</ul>' : "") +
          '</label>';
      }).join("") +
      '</div>' +
      (canOverride
        ? '<label class="checkbox-row" style="margin-top:14px"><input type="checkbox" id="start-override"' + (d.override ? " checked" : "") + '><span>' + esc(t("overrideGate")) + '</span></label>'
        : "") +
      '<div class="head-actions" style="margin-top:14px">' +
      (d.armed
        ? '<button type="button" class="btn btn-warn" id="btn-start-dispatch"' + (startDisabled ? " disabled" : "") + '>' + esc(t("startConfirm", { r: d.runId, a: d.selected })) + '</button>' +
          '<button type="button" class="btn" id="btn-start-cancel">' + esc(t("cancel")) + '</button>'
        : '<button type="button" class="btn btn-primary" id="btn-start-dispatch"' + (startDisabled ? " disabled" : "") + '>' + esc(d.busy ? t("startingRun") : t("startBtn")) + '</button>') +
      '</div>' +
      (d.result ? '<div class="banner banner-ok" style="margin-top:12px"><div class="banner-body"><strong>' + esc(t("startedOk", { k: d.result.kernel, s: d.result.session })) + '</strong>' + (d.result.gateBypassed ? '<span class="small">' + esc(t("gateBypassed")) + '</span>' : "") + '</div></div>' : "") +
      (d.resultError ? '<div class="banner banner-bad" style="margin-top:12px"><div class="banner-body">' + esc(d.resultError) + '</div></div>' : "") +
      '</section>' : "");
}

function renderQueueScreen() {
  const b = state.board;
  const specs = b && Array.isArray(b.specs) ? b.specs : [];
  const queue = b && b.queue ? b.queue : null;
  const qMembers = b && b.quota && Array.isArray(b.quota.members) ? b.quota.members : [];
  const qf = state.queueForm;
  const formLoading = !b && state.boardLoading;

  return '<div class="page-head"><h1>' + esc(t("queueTitle")) + '</h1>' +
    '<div class="head-actions"><button type="button" class="btn" id="btn-refresh-board">' + esc(t("refresh")) + '</button></div></div>' +
    buildBannerHtml() +
    (queue ? '<div class="fresh-bar">' +
      '<div class="fresh-item"><span class="fresh-label">' + esc(t("waiting")) + ':</span><strong class="num">' + esc(queue.waiting || 0) + '</strong></div>' +
      '<div class="fresh-item"><span class="fresh-label">' + esc(t("freeAccounts")) + ':</span><span>' + esc(Array.isArray(queue.freeAccounts) && queue.freeAccounts.length ? queue.freeAccounts.join(", ") : "—") + '</span></div>' +
      '<div class="fresh-item"><span class="fresh-label">' + esc(t("longRunThreshold")) + ':</span><strong class="num">' + esc(queue.longRunH !== undefined ? queue.longRunH + " h" : t("unknown")) + '</strong></div>' +
      (queue.night && queue.night.text ? '<span class="chip ' + (queue.night.open ? "chip-ok" : "chip-info") + '">' + esc(queue.night.text) + '</span>' : "") +
      '</div>' : "") +
    (state.isOwner ? '<section class="panel"><div class="panel-head"><h2>' + esc(t("queueTitle")) + '</h2></div>' +
      (formLoading
        ? '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("readingSpecs")) + '</span></div><div class="skeleton" style="margin-top:10px"></div>'
        : '<form id="queue-form" novalidate>' +
          '<div class="form-grid">' +
          '<div class="field"><label class="field-label" for="q-run">' + esc(t("chooseRun")) + '</label>' +
          '<select id="q-run" class="select"' + (!specs.length ? " disabled" : "") + '>' +
          (specs.length
            ? specs.map((s) => '<option value="' + esc(s.runId) + '"' + (qf.runId === s.runId ? " selected" : "") + '>' + esc((s.title || s.runId) + " (" + s.runId + ")") + '</option>').join("")
            : '<option value="">' + esc(t("noSpecs")) + '</option>') +
          '</select></div>' +
          '<div class="field"><label class="field-label" for="q-priority">' + esc(t("priority")) + '</label>' +
          '<select id="q-priority" class="select">' +
          '<option value="low"' + (qf.priority === "low" ? " selected" : "") + '>' + esc(t("prioLow")) + '</option>' +
          '<option value="normal"' + (qf.priority === "normal" ? " selected" : "") + '>' + esc(t("prioNormal")) + '</option>' +
          '<option value="high"' + (qf.priority === "high" ? " selected" : "") + '>' + esc(t("prioHigh")) + '</option>' +
          '</select></div>' +
          '<div class="field"><label class="field-label" for="q-want">' + esc(t("desiredAccount")) + '</label>' +
          '<select id="q-want" class="select">' +
          '<option value="auto"' + (qf.want === "auto" ? " selected" : "") + '>' + esc(t("autoAccount")) + '</option>' +
          qMembers.map((m) => '<option value="' + esc(m.kaggle) + '"' + (qf.want === m.kaggle ? " selected" : "") + '>' + esc(m.kaggle) + '</option>').join("") +
          '</select></div>' +
          '<div class="field"><label class="field-label" for="q-deadline">' + esc(t("deadline")) + '</label>' +
          '<input id="q-deadline" class="input" type="text" placeholder="2026-12-30T22:00:00Z" value="' + esc(qf.deadline) + '"></div>' +
          '</div>' +
          '<div class="field" style="margin-top:12px"><label class="field-label" for="q-note">' + esc(t("note")) + ' (<span id="q-note-count">' + qf.note.length + '</span>/200)</label>' +
          '<textarea id="q-note" class="textarea" maxlength="200">' + esc(qf.note) + '</textarea></div>' +
          '<label class="checkbox-row" style="margin-top:12px"><input type="checkbox" id="q-anytime"' + (qf.startAnytime ? " checked" : "") + '><span>' + esc(t("startAnytime")) + '</span></label>' +
          (qf.error ? '<div class="banner banner-bad" style="margin-top:12px"><div class="banner-body">' + esc(qf.error) + '</div></div>' : "") +
          (qf.msg ? '<div class="banner banner-' + esc(qf.msgTone || "ok") + '" style="margin-top:12px"><div class="banner-body">' + esc(qf.msg) + '</div></div>' : "") +
          (qf.gateWarn ? '<div class="banner banner-warn" style="margin-top:12px"><div class="banner-body"><strong>' + esc(t("gateLabel")) + ': ' + esc(qf.gateWarn.state) + '</strong><span>' + esc(qf.gateWarn.why || "") + '</span></div></div>' : "") +
          (qf.reviewing
            ? '<div class="banner banner-info" style="margin-top:12px"><div class="banner-body">' +
              '<strong>' + esc(qf.runId) + '</strong>' +
              '<span>' + esc(t("desiredAccount")) + ': ' + esc(qf.want) + ' · ' + esc(t("priority")) + ': ' + esc(qf.priority) + (qf.deadline.trim() ? ' · ' + esc(qf.deadline.trim()) : "") + (qf.startAnytime ? ' · ' + esc(t("startAnytime")) : "") + '</span>' +
              '</div><div class="head-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-queue-confirm"' + (qf.busy ? " disabled" : "") + '>' + esc(t("confirmQueue")) + '</button>' +
              '<button type="button" class="btn btn-sm" id="btn-queue-edit">' + esc(t("cancel")) + '</button>' +
              '</div></div>'
            : '<div class="head-actions" style="margin-top:12px"><button type="submit" class="btn btn-primary"' + (!specs.length || qf.busy ? " disabled" : "") + '>' + esc(t("reviewQueue")) + '</button></div>') +
          '</form>') +
      '</section>' : '<div class="banner banner-info"><div class="banner-body">' + esc(t("ownerOnly")) + '</div></div>') +
    '<section class="panel"><div class="panel-head"><h2>' + esc(t("waiting")) + ' / ' + esc(t("queue")) + '</h2></div>' +
    renderQueueEntriesHtml(queue, false) +
    '</section>';
}

function renderResumeScreen() {
  const rs = state.resumeState;
  const data = rs.data || (state.board && state.board.resume) || null;
  const settings = data && data.settings ? data.settings : null;
  const log = data && Array.isArray(data.log) ? data.log : [];

  return '<div class="page-head"><h1>' + esc(t("resumeTitle")) + '</h1>' +
    '<div class="head-actions"><button type="button" class="btn" id="btn-refresh-resume"' + (rs.loading ? " disabled" : "") + '>' + esc(t("refresh")) + '</button></div></div>' +
    buildBannerHtml() +
    (!state.isOwner ? '<div class="banner banner-warn"><div class="banner-body">' + esc(state.ownerRefusal || t("ownerOnly")) + '</div></div>' :
      (rs.error ? '<div class="banner banner-bad"><div class="banner-body">' + esc(rs.error) + '</div></div>' : "") +
      (rs.msg ? '<div class="banner banner-' + esc(rs.msgTone || "ok") + '"><div class="banner-body">' + esc(rs.msg) + '</div></div>' : "") +
      (!settings
        ? '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("readingBoard")) + '</span></div>'
        : '<section class="panel">' + renderResumeModesHtml(settings, false) +
          '<form id="resume-caps-form" style="margin-top:16px">' +
          '<div class="form-grid">' +
          '<div class="field"><label class="field-label" for="res-max">' + esc(t("maxPerDay")) + '</label>' +
          '<input id="res-max" class="input" type="number" min="0" max="10" step="1" value="' + esc(rs.draftMax) + '"></div>' +
          '<div class="field"><label class="field-label" for="res-minq">' + esc(t("minQuotaH")) + '</label>' +
          '<input id="res-minq" class="input" type="number" min="0" step="0.1" value="' + esc(rs.draftMinQ) + '"></div>' +
          '</div>' +
          '<label class="checkbox-row" style="margin-top:12px"><input type="checkbox" id="res-anytime"' + (rs.draftAnytime ? " checked" : "") + '><span>' + esc(t("startAnytime")) + '</span></label>' +
          '<div class="head-actions" style="margin-top:12px"><button type="submit" class="btn btn-primary"' + (rs.busy ? " disabled" : "") + '>' + esc(t("saveCaps")) + '</button>' +
          (settings.updatedAt ? '<span class="small muted">' + esc(t("readAt")) + ": " + esc(formatClock(settings.updatedAt)) + '</span>' : "") +
          '</div></form></section>' +
          '<section class="panel"><div class="panel-head"><h2>' + esc(t("recentAttempts")) + '</h2></div>' +
          (log.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>' + esc(t("run")) + '</th><th>Attempts</th><th>Day</th><th>Mode</th><th>' + esc(t("account")) + '</th><th>When</th><th>Reason</th></tr></thead><tbody>' +
            log.map((row) => '<tr><td class="mono">' + esc(row.runId) + '</td><td class="num">' + esc(row.attempts) + '</td><td>' + esc(row.day || "—") + '</td><td>' + esc(row.lastMode || "—") + '</td><td>' + esc(row.lastMember || "—") + '</td><td class="small">' + esc(row.lastAtLocal || formatClock(row.lastAt) || t("notRecorded")) + '</td><td class="small">' + esc(row.lastWhy || "—") + '</td></tr>').join("") +
            '</tbody></table></div>' : '<div class="empty-box">' + esc(t("noAttempts")) + '</div>') +
          '</section>'));
}

function renderOpsScreen() {
  if (!state.isOwner) {
    return '<div class="page-head"><h1>' + esc(t("opsTitle")) + '</h1></div>' +
      '<div class="banner banner-warn"><div class="banner-body">' + esc(state.ownerRefusal || t("ownerOnly")) + '</div></div>';
  }
  const b = state.board;
  const runs = getAllRuns();
  const needs = runs.filter((r) => r.phase === "failed" || r.phase === "not_advancing" || (r.phase === "paused" && r.planIncomplete));
  const q = b && b.quota ? b.quota : null;
  const qMembers = q && Array.isArray(q.members) ? q.members : [];
  const members = Array.isArray(state.members) ? state.members : [];
  const events = [];
  runs.forEach((r) => {
    (Array.isArray(r.sessions) ? r.sessions : []).forEach((s) => {
      if (s && s.at) {
        events.push({
          runId: r.runId,
          title: r.title || r.runId,
          state: s.state,
          member: s.memberLabel || s.member || t("unassigned"),
          step: s.step,
          at: s.at
        });
      }
    });
  });
  events.sort((a, c) => Date.parse(c.at) - Date.parse(a.at));
  const sup = b && b.supervisor ? b.supervisor : null;
  const dm = state.doctorMint;

  return '<div class="page-head"><h1>' + esc(t("opsTitle")) + '</h1>' +
    '<div class="head-actions"><button type="button" class="btn" id="btn-refresh-board">' + esc(t("refresh")) + '</button></div></div>' +
    buildBannerHtml() +
    renderBoardErrorHtml() +
    renderFreshnessHtml() +
    '<div class="grid-2">' +
    '<section class="panel"><div class="panel-head"><h2>' + esc(t("needsYou")) + ' (' + needs.length + ')</h2></div>' +
    (needs.length ? '<div class="list-stack">' + needs.map((r) => '<div class="event-row"><div><strong>' + esc(r.title || r.runId) + '</strong> <span class="mono muted">' + esc(r.runId) + '</span>' +
      (r.phaseWhy ? '<div class="small muted">' + esc(r.phaseWhy) + '</div>' : "") + '</div>' +
      '<div class="head-actions">' + phaseBadge(r) + '<button type="button" class="btn btn-sm" data-start-run="' + esc(r.runId) + '">' + esc(t("startThisRun")) + '</button></div></div>').join("") + '</div>'
      : '<div class="empty-box">' + esc(t("nothingNeedsYou")) + '</div>') +
    '</section>' +
    '<section class="panel"><div class="panel-head"><h2>' + esc(t("supervisorState")) + '</h2></div>' +
    (sup ? '<div class="detail-facts">' +
      '<div class="fact"><div class="fact-k">' + esc(t("supervisor")) + '</div><div class="fact-v small">' + esc(sup.lastTickLocal || formatClock(sup.lastTickAt) || t("notRecorded")) + '</div></div>' +
      '<div class="fact"><div class="fact-k">Age</div><div class="fact-v num">' + esc(fmtAgeMin(sup.lastTickAgeMin)) + '</div></div>' +
      '<div class="fact"><div class="fact-k">' + esc(t("scheduled")) + '</div><div class="fact-v">' + esc(sup.scheduled ? t("yes") + " (" + t("everyMin", { m: sup.everyMinutes || 10 }) + ")" : t("no")) + '</div></div>' +
      '<div class="fact"><div class="fact-k">Smoke</div><div class="fact-v">' + esc(b.smoke && b.smoke.ready ? (b.smoke.title || b.smoke.runId) : t("no")) + '</div></div>' +
      '</div>' : '<div class="empty-box">' + esc(t("notRecorded")) + '</div>') +
    '</section>' +
    '</div>' +
    '<div class="grid-2">' +
    '<section class="panel"><div class="panel-head"><h2>' + esc(t("doctorLink")) + '</h2></div>' +
    '<div class="input-with-btn">' +
    '<label class="sr-only" for="doc-mint-label">' + esc(t("doctorLabel")) + '</label>' +
    '<input id="doc-mint-label" class="input" type="text" placeholder="' + esc(t("doctorLabel")) + '" value="' + esc(dm.label) + '">' +
    '<button type="button" class="btn btn-primary" id="btn-mint-doctor"' + (dm.busy ? " disabled" : "") + '>' + esc(t("mintDoctor")) + '</button>' +
    '</div>' +
    (dm.error ? '<div class="banner banner-bad" style="margin-top:10px"><div class="banner-body">' + esc(dm.error) + '</div></div>' : "") +
    (dm.msg && !dm.minted ? '<div class="banner banner-info" style="margin-top:10px"><div class="banner-body">' + esc(dm.msg) + '</div></div>' : "") +
    (dm.minted ? '<div class="banner banner-warn" style="margin-top:10px"><div class="banner-body">' +
      '<strong>' + esc(t("mintOnceWarn")) + '</strong>' +
      '<span class="mono" style="word-break:break-all">' + esc(dm.minted.url) + '</span>' +
      '<span class="small muted">ID: ' + esc(dm.minted.id) + ' · Exp: ' + esc(formatClock(dm.minted.exp)) + '</span>' +
      '</div><div class="head-actions">' +
      '<button type="button" class="btn btn-sm" id="btn-copy-doctor">' + esc(t("copy")) + '</button>' +
      '<button type="button" class="btn btn-danger btn-sm" data-revoke-doctor="' + esc(dm.minted.id) + '"' + (dm.revokeBusy ? " disabled" : "") + '>' + esc(t("revokeDoctor")) + '</button>' +
      '</div></div>' : "") +
    '</section>' +
    '<section class="panel"><div class="panel-head"><h2>' + esc(t("waitingJoiners")) + '</h2></div>' +
    renderJoinerListHtml(true) +
    '</section>' +
    '</div>' +
    '<section class="panel"><div class="panel-head"><h2>' + esc(t("accountsTable")) + '</h2></div>' +
    (qMembers.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>' + esc(t("account")) + '</th><th>' + esc(t("used")) + '</th><th>' + esc(t("left")) + '</th><th>' + esc(t("source")) + '</th><th>' + esc(t("busy")) + '</th><th>' + esc(t("tokenOnFile")) + '</th></tr></thead><tbody>' +
      qMembers.map((m) => {
        const mr = members.find((x) => String(x.kaggle || "").toLowerCase() === String(m.kaggle || "").toLowerCase());
        return '<tr><td class="mono">' + esc(m.kaggle) + '</td>' +
          '<td class="num">' + esc(m.measured && m.usedH !== null ? fmtNum(m.usedH, 2) + " h" : t("notCounted")) + '</td>' +
          '<td class="num">' + esc(m.measured && m.hoursLeft !== null ? fmtNum(m.hoursLeft, 2) + " h" : t("notCounted")) + '</td>' +
          '<td class="small muted">' + esc(m.usedFrom || t("notRecorded")) + (m.panel && m.panel.readAtLocal ? " · " + esc(m.panel.readAtLocal) : "") + '</td>' +
          '<td>' + esc(m.running ? (m.running.title || m.running.runId) : t("free")) + '</td>' +
          '<td>' + esc(mr ? (mr.hasKey ? t("yes") : t("no")) : t("unknown")) + '</td></tr>';
      }).join("") + '</tbody></table></div>' : '<div class="empty-box">' + esc(t("notCounted")) + '</div>') +
    '</section>' +
    renderRunsSectionHtml(false) +
    '<section class="panel"><div class="panel-head"><h2>' + esc(t("eventStream")) + '</h2></div>' +
    (events.length ? '<div class="list-stack">' + events.slice(0, 20).map((ev) => '<div class="event-row"><div><strong>' + esc(ev.title) + '</strong> <span class="mono muted">' + esc(ev.runId) + '</span> · ' + esc(ev.member) + (ev.step !== null && ev.step !== undefined ? " · step " + esc(fmtInt(ev.step)) : "") + '</div><div class="head-actions"><span class="chip ' + phaseChipClass(ev.state) + '">' + esc(ev.state || t("unknown")) + '</span><span class="small muted">' + esc(formatClock(ev.at)) + '</span></div></div>').join("") + '</div>' : '<div class="empty-box">' + esc(t("noEvents")) + '</div>') +
    '</section>';
}

function expFormatValue(kind, v) {
  if (v === null || v === undefined || v === "") return t("missing");
  if (kind === "pct") return (Number(v) * 100).toFixed(1) + "%";
  if (kind === "int") return fmtInt(v) || String(v);
  if (kind === "float") return fmtNum(v) || String(v);
  if (kind === "list" && Array.isArray(v)) return v.join(", ");
  return String(v);
}

function renderExperimentsScreen() {
  const ex = state.exp;
  const log = ex.data;
  const fields = log && Array.isArray(log.fields) ? log.fields : [];
  const allRuns = log && Array.isArray(log.runs) ? log.runs : [];
  const groups = Array.from(new Set(fields.map((f) => f.group)));
  const q = ex.search.trim().toLowerCase();
  const visibleRuns = allRuns.filter((r) => {
    if (ex.filter === "stream") {
      const job = r.values && r.values.job ? String(r.values.job.v || "") : "";
      if (!/ucf_(smoke_)?job\.py$/.test(job)) return false;
    } else if (ex.filter === "probes") {
      if (!/probe/i.test(String(r.runId || "")) && !/probe/i.test(String(r.title || ""))) return false;
    } else if (ex.filter === "held") {
      if (!r.held) return false;
    }
    if (!q) return true;
    return [r.runId, r.title, r.spec, r.state].join(" ").toLowerCase().includes(q);
  });
  const visibleFields = ex.group === "all" ? fields : fields.filter((f) => f.group === ex.group);
  const pickedRuns = ex.picked.map((id) => allRuns.find((r) => r.runId === id)).filter(Boolean);

  let compareHtml = "";
  if (pickedRuns.length === 0) {
    compareHtml = '<div class="empty-box">' + esc(t("compareEmpty")) + '</div>';
  } else if (pickedRuns.length === 1) {
    compareHtml = '<div class="banner banner-info"><div class="banner-body">' + esc(t("compareOne")) + ' (' + esc(pickedRuns[0].runId) + ')</div></div>';
  } else {
    let compared = 0;
    let differ = 0;
    const partialNames = [];
    const rows = [];
    fields.forEach((f) => {
      const cells = pickedRuns.map((r) => (r.values && r.values[f.key] ? r.values[f.key] : null));
      const present = cells.filter(Boolean);
      if (!present.length) return;
      compared++;
      const uniq = new Set(present.map((c) => JSON.stringify(c.v)));
      const isPartial = present.length < pickedRuns.length;
      const isDiff = uniq.size > 1 || isPartial;
      if (isPartial) partialNames.push(f.label);
      if (isDiff) differ++;
      if (ex.onlyDiffs && !isDiff) return;
      rows.push({ f, cells, isDiff });
    });
    compareHtml = '<div class="banner banner-' + (differ ? "warn" : "ok") + '" style="margin-bottom:10px"><div class="banner-body">' +
      '<strong>' + esc(differ ? t("compareSummary", { d: differ, c: compared }) : t("compareNone")) + '</strong>' +
      (partialNames.length ? '<span class="small">' + esc(t("comparePartial", { p: partialNames.join(", ") })) + '</span>' : "") +
      '</div><label class="checkbox-row" style="min-height:44px"><input type="checkbox" id="exp-only-diffs"' + (ex.onlyDiffs ? " checked" : "") + '><span>' + esc(t("onlyDiffs")) + '</span></label></div>' +
      (rows.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Field</th>' +
        pickedRuns.map((r) => '<th>' + esc(r.runId) + '</th>').join("") + '</tr></thead><tbody>' +
        rows.map((item) => '<tr class="' + (item.isDiff ? "diff-row" : "") + '"><td><strong>' + esc(item.f.label) + '</strong><div class="small muted">' + esc(item.f.group) + '</div></td>' +
          item.cells.map((c) => c
            ? '<td>' + esc(expFormatValue(item.f.kind, c.v)) + (ex.showSources ? '<span class="cell-src">' + esc(c.src || "") + '</span>' : "") + '</td>'
            : '<td class="muted">' + esc(t("missing")) + '</td>').join("") + '</tr>').join("") +
        '</tbody></table></div>' : '<div class="empty-box">' + esc(t("compareNone")) + '</div>');
  }

  return '<div class="page-head"><h1>' + esc(t("expTitle")) + '</h1>' +
    '<div class="head-actions"><button type="button" class="btn" id="btn-refresh-exp"' + (ex.loading ? " disabled" : "") + '>' + esc(t("refresh")) + '</button></div></div>' +
    (ex.loading && !log ? '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("readingLog")) + '</span></div>' : "") +
    (ex.error ? '<div class="banner banner-bad"><div class="banner-body">' + esc(ex.error) + '</div><button type="button" class="btn btn-sm" id="btn-refresh-exp-retry">' + esc(t("retry")) + '</button></div>' : "") +
    (log ? '<div class="fresh-bar">' +
      '<div class="fresh-item"><span class="fresh-label">' + esc(t("generatedAt")) + ':</span><strong>' + esc(formatClock(log.generatedAt)) + '</strong></div>' +
      '<div class="fresh-item"><span>' + esc(t("fieldsCount", { f: fields.length, g: groups.length })) + '</span></div>' +
      '<div class="fresh-item"><span class="fresh-label">' + esc(t("runs")) + ':</span><strong class="num">' + esc(allRuns.length) + '</strong></div>' +
      '</div>' +
      '<section class="panel"><div class="panel-head"><h2>' + esc(t("compareTitle")) + ' (' + ex.picked.length + '/4)</h2>' +
      (ex.picked.length ? '<button type="button" class="btn btn-sm" id="btn-exp-clear-pick">' + esc(t("clear")) + '</button>' : "") + '</div>' +
      compareHtml + '</section>' +
      '<section class="panel"><div class="toolbar">' +
      '<label class="sr-only" for="exp-search">' + esc(t("searchRuns")) + '</label>' +
      '<input id="exp-search" class="input input-grow" type="search" placeholder="' + esc(t("searchRuns")) + '" value="' + esc(ex.search) + '">' +
      '<label class="sr-only" for="exp-group">Group</label>' +
      '<select id="exp-group" class="select select-fit"><option value="all">' + esc(t("groupAll")) + '</option>' +
      groups.map((g) => '<option value="' + esc(g) + '"' + (ex.group === g ? " selected" : "") + '>' + esc(g) + '</option>').join("") + '</select>' +
      '<label class="sr-only" for="exp-filter">Filter</label>' +
      '<select id="exp-filter" class="select select-fit">' +
      '<option value="all"' + (ex.filter === "all" ? " selected" : "") + '>' + esc(t("runFilterAll")) + '</option>' +
      '<option value="stream"' + (ex.filter === "stream" ? " selected" : "") + '>' + esc(t("runFilterStream")) + '</option>' +
      '<option value="probes"' + (ex.filter === "probes" ? " selected" : "") + '>' + esc(t("runFilterProbes")) + '</option>' +
      '<option value="held"' + (ex.filter === "held" ? " selected" : "") + '>' + esc(t("runFilterHeld")) + '</option>' +
      '</select>' +
      '<label class="checkbox-row"><input type="checkbox" id="exp-sources"' + (ex.showSources ? " checked" : "") + '><span>' + esc(t("showSources")) + '</span></label>' +
      '</div>' +
      (visibleRuns.length
        ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Field</th>' +
          visibleRuns.map((r) => {
            const on = ex.picked.includes(r.runId);
            const dis = !on && ex.picked.length >= 4;
            return '<th><label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" data-exp-pick="' + esc(r.runId) + '"' + (on ? " checked" : "") + (dis ? " disabled" : "") + '><span>' + esc(r.runId) + '</span></label></th>';
          }).join("") + '</tr></thead><tbody>' +
          (() => {
            let lastGrp = "";
            return visibleFields.map((f) => {
              const hdr = f.group !== lastGrp ? '<tr class="grp-row"><td colspan="' + (visibleRuns.length + 1) + '">' + esc(f.group) + '</td></tr>' : "";
              lastGrp = f.group;
              return hdr + '<tr><td><strong>' + esc(f.label) + '</strong></td>' +
                visibleRuns.map((r) => {
                  const rec = r.values && r.values[f.key];
                  return rec
                    ? '<td title="' + esc((rec.src || "") + (rec.at ? " · " + rec.at : "")) + '">' + esc(expFormatValue(f.kind, rec.v)) + (ex.showSources ? '<span class="cell-src">' + esc(rec.src || "") + '</span>' : "") + '</td>'
                    : '<td class="muted">' + esc(t("missing")) + '</td>';
                }).join("") + '</tr>';
            }).join("");
          })() + '</tbody></table></div>'
        : '<div class="empty-box">' + esc(t("noRunsMatch", { q: ex.search })) + '</div>') +
      '</section>' : "");
}

function renderChatScreen() {
  const c = state.chat;
  const chips = t("chatChips");
  return '<div class="page-head"><h1>' + esc(t("chatTitle")) + '</h1></div>' +
    '<div class="banner banner-info"><div class="banner-body">' + esc(t("chatReadOnly")) + '</div></div>' +
    '<section class="panel">' +
    '<div class="chat-chips">' + (Array.isArray(chips) ? chips.map((ch) => '<button type="button" class="btn btn-sm" data-chat-chip="' + esc(ch) + '">' + esc(ch) + '</button>').join("") : "") + '</div>' +
    '<div class="chat-log" id="chat-log" aria-live="polite">' +
    (!c.turns.length && !c.busy ? '<div class="empty-box">' + esc(t("chatEmpty")) + '</div>' : "") +
    c.turns.map((turn) => {
      const g = turn.grounded || {};
      const prov = turn.grounded
        ? t("chatProv", { runs: g.runs ?? "?", logRuns: g.logRuns ?? "?", specs: g.specs ?? "?", at: formatClock(g.at) || t("notRecorded") }) + (turn.model ? " · " + turn.model : "")
        : "";
      return '<div class="bubble bubble-user">' + esc(turn.q) + '</div>' +
        '<div class="bubble bubble-bot">' + esc(turn.a) + (prov ? '<div class="bubble-prov">' + esc(prov) + '</div>' : "") + '</div>';
    }).join("") +
    (c.busy ? '<div class="bubble bubble-bot"><span class="inline-spinner" aria-hidden="true"></span> ' + esc(t("chatThinking")) + '</div>' : "") +
    '</div>' +
    (c.error ? '<div class="banner banner-' + esc(c.errorKind || "bad") + '" style="margin-bottom:12px"><div class="banner-body">' + esc(c.error) + '</div></div>' : "") +
    '<form id="chat-form">' +
    '<div class="field"><label class="field-label" for="chat-input">' + esc(t("chatTitle")) + ' (<span id="chat-count">' + c.draft.length + '</span>/800)</label>' +
    '<textarea id="chat-input" class="textarea" maxlength="800" placeholder="' + esc(t("chatPlaceholder")) + '"' + (c.busy ? " disabled" : "") + '>' + esc(c.draft) + '</textarea></div>' +
    '<div class="head-actions" style="margin-top:10px"><button type="submit" class="btn btn-primary"' + (c.busy ? " disabled" : "") + '>' + esc(c.busy ? t("chatThinking") : t("chatAsk")) + '</button></div>' +
    '</form></section>';
}

function renderMembersScreen() {
  return '<div class="page-head"><h1>' + esc(t("membersTitle")) + '</h1>' +
    '<div class="head-actions">' +
    (state.membersAt ? '<span class="small muted">' + esc(t("readAt")) + ": " + esc(formatClock(state.membersAt)) + '</span>' : "") +
    '<button type="button" class="btn" id="btn-refresh-members"' + (state.membersLoading ? " disabled" : "") + '>' + esc(t("refresh")) + '</button>' +
    '</div></div>' +
    buildBannerHtml() +
    (!state.isOwner
      ? '<div class="banner banner-warn"><div class="banner-body">' + esc(state.ownerRefusal || t("ownerOnly")) + '</div></div>'
      : (state.membersError && state.members ? '<div class="banner banner-bad"><div class="banner-body">' + esc(state.membersError) + ' · ' + esc(t("lastGoodFrom")) + " " + esc(formatClock(state.membersAt)) + '</div></div>' : "") +
        (state.membersActionMsg ? '<div class="banner banner-' + esc(state.membersActionTone || "ok") + '"><div class="banner-body">' + esc(state.membersActionMsg) + '</div></div>' : "") +
        '<section class="panel">' + renderJoinerListHtml(false) + '</section>');
}

function renderDoctorContentHtml() {
  const doc = state.doctor;
  const data = doc.data;
  const runs = data && Array.isArray(data.runs) ? data.runs : [];
  return '<div class="page-head"><h1>' + esc(t("doctorTitle")) + '</h1>' +
    '<div class="head-actions">' + langToggleHtml() +
    (doc.key ? '<button type="button" class="btn" id="btn-doctor-refresh"' + (doc.loading ? " disabled" : "") + '>' + esc(t("refresh")) + '</button>' : "") +
    '</div></div>' +
    '<div class="small muted">' + esc(t("doctorReadOnly")) + '</div>' +
    '<section class="panel">' +
    '<form id="doctor-form" class="input-with-btn">' +
    '<label class="sr-only" for="doctor-key-input">' + esc(t("doctorKeyLabel")) + '</label>' +
    '<input id="doctor-key-input" class="input" type="password" autocomplete="off" placeholder="' + esc(t("doctorKeyPlaceholder")) + '" value="' + esc(doc.keyInput) + '">' +
    '<button type="submit" class="btn btn-primary"' + (doc.loading ? " disabled" : "") + '>' + esc(t("open")) + '</button>' +
    '</form></section>' +
    (doc.loading ? '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("doctorChecking")) + '</span></div>' : "") +
    (doc.error ? '<div class="banner banner-bad" role="alert"><div class="banner-body"><strong>' + esc(doc.error) + '</strong>' + (doc.readAt && !doc.invalid ? '<span class="small">' + esc(t("lastGoodFrom")) + " " + esc(formatClock(doc.readAt)) + '</span>' : "") + '</div></div>' : "") +
    (!doc.loading && !doc.error && !data ? '<div class="empty-box">' + esc(t("doctorEnterKey")) + '</div>' : "") +
    (data ? '<div class="fresh-bar">' +
      '<div class="fresh-item"><strong>' + esc(data.label || t("doctorTitle")) + '</strong></div>' +
      '<div class="fresh-item"><span class="fresh-label">' + esc(t("readAt")) + ':</span><span>' + esc(formatClock(data.at)) + '</span></div>' +
      '<div class="fresh-item"><span class="fresh-label">' + esc(t("backend")) + ':</span><span class="mono">' + esc(data.build || state.build) + '</span></div>' +
      '</div>' +
      (runs.length ? '<div class="list-stack">' + runs.map((r) => '<section class="panel">' +
        '<div class="panel-head"><div><h2>' + esc(r.title || r.runId) + '</h2><div class="run-id">' + esc(r.runId) + ' · ' + esc(t("account")) + ': ' + esc(r.account || t("unassigned")) + ' · ' + esc(t("sessions")) + ': ' + esc(r.sessions !== undefined ? r.sessions : 0) + '</div></div>' +
        phaseBadge(r) + '</div>' +
        '<div class="detail-facts" style="margin-bottom:12px">' +
        '<div class="fact"><div class="fact-k">' + esc(t("step")) + '</div><div class="fact-v num">' + esc(r.step !== null && r.step !== undefined ? fmtInt(r.step) : t("noStep")) + (r.totalSteps ? " / " + esc(fmtInt(r.totalSteps)) : "") + '</div></div>' +
        '<div class="fact"><div class="fact-k">' + esc(t("best")) + '</div><div class="fact-v num">' + esc(r.best ? r.best : t("noResult")) + '</div></div>' +
        '<div class="fact"><div class="fact-k">' + esc(t("moved")) + '</div><div class="fact-v small">' + esc(formatClock(r.updatedAt) || t("notRecorded")) + '</div></div>' +
        '</div>' +
        sparklineHtml(r.points, null, true, r.state) +
        '</section>').join("") + '</div>' : '<div class="empty-box">' + esc(t("doctorNoRuns")) + '</div>') : "");
}

function renderAuthGateHtml() {
  if (state.authLoading) {
    return '<div class="auth-wrap"><div class="auth-card">' +
      '<div class="auth-top"><div class="brand-row"><div class="brand-mark">TD</div><div class="brand-name">' + esc(t("brand")) + '</div></div>' + langToggleHtml() + '</div>' +
      '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("checkingAuth")) + '</span></div>' +
      (state.build ? '<div class="build-line">' + esc(t("backend")) + ': ' + esc(state.build) + '</div>' : "") +
      '</div></div>';
  }
  if (!state.user) {
    return '<div class="auth-wrap"><div class="auth-card">' +
      '<div class="auth-top"><div class="brand-row"><div class="brand-mark">TD</div><div class="brand-name">' + esc(t("brand")) + '</div></div>' + langToggleHtml() + '</div>' +
      '<h1>' + esc(t("signedOutTitle")) + '</h1>' +
      buildBannerHtml() +
      (state.inAppBrowser ? '<div class="banner banner-warn"><div class="banner-body">' + esc(t("inAppWarn")) + '</div></div>' : "") +
      (state.authError ? '<div class="banner banner-bad" role="alert"><div class="banner-body">' + esc(state.authError) + '</div></div>' : "") +
      '<button type="button" class="btn btn-primary btn-full" id="btn-signin"' + (state.authSigningIn ? " disabled" : "") + '>' +
      (state.authSigningIn ? '<span class="inline-spinner" aria-hidden="true"></span> ' + esc(t("signingIn")) : esc(t("signIn"))) + '</button>' +
      (state.build ? '<div class="build-line">' + esc(t("backend")) + ': ' + esc(state.build) + '</div>' : "") +
      '</div></div>';
  }
  const js = state.joinStatus;
  let body = "";
  if (state.joinLoading && !js) {
    body = '<div class="loading-box"><span class="inline-spinner" aria-hidden="true"></span><span>' + esc(t("checkingAuth")) + '</span></div>';
  } else if (state.joinError && !js) {
    body = '<div class="banner banner-bad"><div class="banner-body">' + esc(state.joinError) + '</div><button type="button" class="btn btn-sm" id="btn-join-retry">' + esc(t("retry")) + '</button></div>';
  } else if (js && js.next === "add-key") {
    body = '<form id="join-form" style="display:flex;flex-direction:column;gap:12px">' +
      '<div class="field"><label class="field-label" for="join-name">' + esc(t("joinName")) + '</label><input id="join-name" class="input" type="text" value="' + esc(state.joinForm.name) + '"></div>' +
      '<div class="field"><label class="field-label" for="join-email">' + esc(t("joinEmail")) + '</label><input id="join-email" class="input" type="email" readonly value="' + esc(state.user.email || "") + '"></div>' +
      '<div class="field"><label class="field-label" for="join-username">' + esc(t("joinUser")) + '</label><input id="join-username" class="input" type="text" autocomplete="off" spellcheck="false" value="' + esc(state.joinForm.username) + '"></div>' +
      '<div class="field"><label class="field-label" for="join-token">' + esc(t("joinToken")) + '</label>' +
      '<div class="input-with-btn"><input id="join-token" class="input" type="' + (state.joinForm.showKey ? "text" : "password") + '" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="btn" id="btn-toggle-key">' + esc(state.joinForm.showKey ? t("hide") : t("show")) + '</button></div></div>' +
      (state.joinForm.msg ? '<div class="banner banner-' + esc(state.joinForm.msgTone || "info") + '"><div class="banner-body">' + esc(state.joinForm.msg) + '</div></div>' : "") +
      '<button type="submit" class="btn btn-primary btn-full"' + (state.joinForm.busy ? " disabled" : "") + '>' + esc(state.joinForm.busy ? t("joinSubmitting") : t("joinSubmit")) + '</button>' +
      '</form>';
  } else if (js && js.next === "waiting-probe") {
    body = '<div class="banner banner-info"><div class="banner-body"><strong>' + esc(t("joinWaitingProbe")) + '</strong>' +
      '<span class="small">' + esc(t("joinProbeTries")) + ': ' + esc(state.probeState.tries) + '/8</span></div></div>' +
      (state.probeState.msg ? '<div class="banner banner-' + esc(state.probeState.tone || "info") + '"><div class="banner-body">' + esc(state.probeState.msg) + '</div></div>' : "") +
      (js.probe && js.probe.note ? '<div class="small muted">' + esc(js.probe.note) + '</div>' : "") +
      '<div class="head-actions">' +
      '<button type="button" class="btn btn-primary" id="btn-probe-check"' + (state.probeState.busy ? " disabled" : "") + '>' + esc(t("joinProbeCheck")) + '</button>' +
      '<button type="button" class="btn" id="btn-probe-restart"' + (state.probeState.busy ? " disabled" : "") + '>' + esc(t("joinProbeRestart")) + '</button>' +
      '</div>';
  } else if (js && js.next === "waiting-approval") {
    body = '<div class="banner banner-ok"><div class="banner-body"><strong>' + esc(t("joinWaitingApproval")) + '</strong></div></div>' +
      (js.probe ? '<div class="small muted">' + esc(memberProbeSentence(js)) + '</div>' : "") +
      '<button type="button" class="btn btn-primary" id="btn-join-refresh"' + (state.joinLoading ? " disabled" : "") + '>' + esc(t("joinRefreshStatus")) + '</button>';
  } else if (js && js.next === "rejected") {
    body = '<div class="banner banner-bad"><div class="banner-body"><strong>' + esc(t("joinRejected")) + '</strong></div></div>' +
      '<button type="button" class="btn" id="btn-join-refresh"' + (state.joinLoading ? " disabled" : "") + '>' + esc(t("joinRefreshStatus")) + '</button>';
  }
  return '<div class="auth-wrap"><div class="auth-card">' +
    '<div class="auth-top"><div class="brand-row"><div class="brand-mark">TD</div><div class="brand-name">' + esc(t("brand")) + '</div></div>' + langToggleHtml() + '</div>' +
    '<h1>' + esc(t("joinTitle")) + '</h1>' +
    buildBannerHtml() +
    body +
    '<div class="footer-line"><span>' + esc(state.user.email || "") + '</span><button type="button" class="btn btn-sm" id="btn-signout">' + esc(t("signOut")) + '</button></div>' +
    (state.build ? '<div class="build-line">' + esc(t("backend")) + ': ' + esc(state.build) + '</div>' : "") +
    '</div></div>';
}

function renderCurrentScreen() {
  switch (state.screen) {
    case "start": return renderStartScreen();
    case "queue": return renderQueueScreen();
    case "resume": return renderResumeScreen();
    case "ops": return renderOpsScreen();
    case "experiments": return renderExperimentsScreen();
    case "chat": return renderChatScreen();
    case "members": return renderMembersScreen();
    case "doctor": return renderDoctorContentHtml();
    default: return renderBoardScreen();
  }
}

function render() {
  applyLangDom();
  const root = document.getElementById("root");
  if (!root) return;
  const doctorDirect = !IS_DOCTOR_PAGE && state.screen === "doctor" && (state.doctor.key || state.doctor.data || state.doctor.error || state.doctor.loading) && (!state.user || !state.joinStatus || state.joinStatus.next !== "member");
  if (IS_DOCTOR_PAGE || doctorDirect) {
    root.innerHTML = '<main class="doctor-shell">' + renderDoctorContentHtml() +
      (state.build ? '<footer class="footer-line"><span>' + esc(t("backend")) + ': ' + esc(state.build) + '</span></footer>' : "") +
      '</main>';
    bindEvents();
    renderToastOnly();
    return;
  }
  if (state.authLoading || !state.user || !state.joinStatus || state.joinStatus.next !== "member") {
    root.innerHTML = renderAuthGateHtml();
    bindEvents();
    renderToastOnly();
    return;
  }
  const navHtml = SCREENS.map((s) => {
    let badge = "";
    if (s === "queue" && state.board && state.board.queue && state.board.queue.waiting > 0) {
      badge = '<span class="nav-badge">' + esc(state.board.queue.waiting) + '</span>';
    } else if (s === "members" && state.isOwner && Array.isArray(state.members)) {
      const waitCount = state.members.filter((m) => !m.approved && !m.rejected).length;
      if (waitCount > 0) badge = '<span class="nav-badge">' + esc(waitCount) + '</span>';
    }
    return '<button type="button" class="nav-btn' + (state.screen === s ? " active" : "") + '" data-nav="' + s + '"><span>' + esc(t("nav_" + s)) + '</span>' + badge + '</button>';
  }).join("");
  const tabsHtml = SCREENS.map((s) => '<button type="button" class="mobile-tab' + (state.screen === s ? " active" : "") + '" data-nav="' + s + '">' + esc(t("nav_" + s)) + '</button>').join("");

  root.innerHTML = '<div class="app-shell">' +
    '<aside class="sidebar" aria-label="Primary">' +
    '<div class="brand-row"><div class="brand-mark">TD</div><div class="brand-name">' + esc(t("brand")) + '</div></div>' +
    (state.build ? '<div class="build-line">' + esc(state.build) + '</div>' : "") +
    '<nav class="nav-list">' + navHtml + '</nav>' +
    '<div class="sidebar-foot">' +
    langToggleHtml() +
    '<div class="user-pill">' + esc(state.user.email || "") + '</div>' +
    '<button type="button" class="btn btn-sm btn-full" id="btn-signout">' + esc(t("signOut")) + '</button>' +
    '</div></aside>' +
    '<div class="mobile-bar">' +
    '<div class="brand-row"><div class="brand-mark">TD</div><div class="brand-name">' + esc(t("brand")) + '</div></div>' +
    '<div class="mobile-bar-actions">' + langToggleHtml() +
    '<button type="button" class="btn btn-sm" id="btn-signout-mob">' + esc(t("signOut")) + '</button></div></div>' +
    '<main class="main-area"><div class="main-inner">' + renderCurrentScreen() +
    '<footer class="footer-line"><span>' + esc(t("backend")) + ': ' + esc(state.build || t("unknown")) + '</span><span>' + esc(state.user.email || "") + '</span></footer>' +
    '</div></main>' +
    '<nav class="mobile-tabs" aria-label="Mobile">' + tabsHtml + '</nav>' +
    '</div>';

  bindEvents();
  renderToastOnly();
  const chatLog = document.getElementById("chat-log");
  if (chatLog && state.screen === "chat") chatLog.scrollTop = chatLog.scrollHeight;
}

function bindEvents() {
  const on = (id, evt, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(evt, fn);
  };
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang === "ar" ? "ar" : "en";
      saveLang(state.lang);
      render();
    });
  });
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => navigate(btn.dataset.nav));
  });
  on("btn-signin", "click", handleSignIn);
  on("btn-signout", "click", handleSignOut);
  on("btn-signout-mob", "click", handleSignOut);
  on("btn-join-retry", "click", checkJoinStatus);
  on("btn-join-refresh", "click", checkJoinStatus);
  on("join-form", "submit", submitJoinKey);
  on("btn-toggle-key", "click", () => {
    const nameEl = document.getElementById("join-name");
    const userEl = document.getElementById("join-username");
    const tokEl = document.getElementById("join-token");
    const savedTok = tokEl ? tokEl.value : "";
    if (nameEl) state.joinForm.name = nameEl.value;
    if (userEl) state.joinForm.username = userEl.value;
    state.joinForm.showKey = !state.joinForm.showKey;
    render();
    const newTokEl = document.getElementById("join-token");
    if (newTokEl && savedTok) newTokEl.value = savedTok;
  });
  on("btn-probe-check", "click", () => {
    state.probeState.stopped = false;
    state.probeState.tries = 0;
    probePoll(false);
  });
  on("btn-probe-restart", "click", () => probePoll(true));
  on("btn-refresh-board", "click", loadBoard);
  on("btn-retry-board", "click", loadBoard);
  on("btn-refresh-members", "click", loadMemberList);
  on("btn-refresh-resume", "click", loadAutoResume);
  on("btn-smoke-run", "click", triggerSmoke);
  on("btn-smoke-cancel", "click", () => { state.smokeArm = false; render(); });

  on("runs-search", "input", (e) => {
    state.runFilter.search = e.target.value;
    render();
    const el = document.getElementById("runs-search");
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  });
  on("runs-sort", "change", (e) => { state.runFilter.sort = e.target.value; render(); });
  on("runs-account-filter", "change", (e) => { state.runFilter.account = e.target.value; render(); });
  document.querySelectorAll("[data-run-chip]").forEach((btn) => {
    btn.addEventListener("click", () => { state.runFilter.chip = btn.dataset.runChip; render(); });
  });
  document.querySelectorAll("[data-filter-account]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const acc = btn.dataset.filterAccount;
      state.runFilter.account = state.runFilter.account === acc ? "all" : acc;
      render();
    });
  });
  document.querySelectorAll("[data-goto-members]").forEach((btn) => {
    btn.addEventListener("click", () => navigate("members"));
  });
  on("btn-clear-account", "click", () => { state.runFilter.account = "all"; render(); });
  on("btn-clear-account-top", "click", () => { state.runFilter.account = "all"; render(); });
  on("btn-clear-search", "click", () => { state.runFilter.search = ""; render(); });
  on("btn-clear-filters", "click", () => {
    state.runFilter = { search: "", chip: "all", sort: state.runFilter.sort, account: "all" };
    render();
  });
  document.querySelectorAll("[data-toggle-run]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      if (ev.target.closest("button") && ev.target.closest("button") !== el && el.tagName === "TR") return;
      ev.stopPropagation();
      toggleRunDetail(el.dataset.toggleRun);
    });
  });
  document.querySelectorAll("[data-retry-run]").forEach((btn) => {
    btn.addEventListener("click", (ev) => { ev.stopPropagation(); loadRunDetail(btn.dataset.retryRun, true); });
  });
  document.querySelectorAll("[data-start-run]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      state.start.runId = btn.dataset.startRun;
      state.start.data = null;
      state.start.error = "";
      state.start.selected = "";
      state.start.armed = false;
      navigate("start");
    });
  });
  document.querySelectorAll("[data-member-approve]").forEach((btn) => {
    btn.addEventListener("click", () => decideMember(btn.dataset.memberApprove, true));
  });
  document.querySelectorAll("[data-member-reject]").forEach((btn) => {
    btn.addEventListener("click", () => decideMember(btn.dataset.memberReject, false));
  });

  on("start-run-select", "change", (e) => {
    state.start.runId = e.target.value;
    state.start.data = null;
    state.start.error = "";
    state.start.selected = "";
    state.start.armed = false;
    state.start.result = null;
    state.start.resultError = "";
    render();
  });
  on("btn-check-gate", "click", loadPick);
  on("btn-check-gate-retry", "click", loadPick);
  document.querySelectorAll('input[name="start-account"]').forEach((inp) => {
    inp.addEventListener("change", (e) => {
      state.start.selected = e.target.value;
      state.start.armed = false;
      render();
    });
  });
  on("start-override", "change", (e) => {
    state.start.override = e.target.checked;
    state.start.armed = false;
    render();
  });
  on("btn-start-dispatch", "click", startDispatch);
  on("btn-start-cancel", "click", () => { state.start.armed = false; render(); });

  on("queue-form", "submit", reviewQueueForm);
  on("q-run", "change", (e) => { state.queueForm.runId = e.target.value; state.queueForm.reviewing = false; });
  on("q-priority", "change", (e) => { state.queueForm.priority = e.target.value; state.queueForm.reviewing = false; });
  on("q-want", "change", (e) => { state.queueForm.want = e.target.value; state.queueForm.reviewing = false; });
  on("q-deadline", "input", (e) => { state.queueForm.deadline = e.target.value; state.queueForm.reviewing = false; });
  on("q-note", "input", (e) => {
    state.queueForm.note = e.target.value;
    const cnt = document.getElementById("q-note-count");
    if (cnt) cnt.textContent = String(e.target.value.length);
  });
  on("q-anytime", "change", (e) => { state.queueForm.startAnytime = e.target.checked; state.queueForm.reviewing = false; });
  on("btn-queue-confirm", "click", confirmQueueAdd);
  on("btn-queue-edit", "click", () => { state.queueForm.reviewing = false; render(); });
  document.querySelectorAll("[data-queue-cancel]").forEach((btn) => {
    btn.addEventListener("click", () => cancelQueueEntry(btn.dataset.queueCancel));
  });

  document.querySelectorAll("[data-resume-mode]").forEach((btn) => {
    btn.addEventListener("click", () => saveAutoResume({ mode: btn.dataset.resumeMode }));
  });
  on("resume-caps-form", "submit", (e) => {
    e.preventDefault();
    const maxEl = document.getElementById("res-max");
    const minEl = document.getElementById("res-minq");
    const anyEl = document.getElementById("res-anytime");
    state.resumeState.draftMax = maxEl ? maxEl.value : state.resumeState.draftMax;
    state.resumeState.draftMinQ = minEl ? minEl.value : state.resumeState.draftMinQ;
    state.resumeState.draftAnytime = anyEl ? anyEl.checked : state.resumeState.draftAnytime;
    saveAutoResume({
      maxPerDay: Number(state.resumeState.draftMax),
      minQuotaH: Number(state.resumeState.draftMinQ),
      startAnytime: state.resumeState.draftAnytime
    });
  });

  on("doc-mint-label", "input", (e) => { state.doctorMint.label = e.target.value; });
  on("btn-mint-doctor", "click", mintDoctorLink);
  on("btn-copy-doctor", "click", async () => {
    if (!state.doctorMint.minted || !state.doctorMint.minted.url) return;
    try {
      await navigator.clipboard.writeText(state.doctorMint.minted.url);
      showToast(t("copied"), "ok");
    } catch (e) {
      showToast("Copy manually from the box above.", "warn");
    }
  });
  document.querySelectorAll("[data-revoke-doctor]").forEach((btn) => {
    btn.addEventListener("click", () => revokeDoctorLink(btn.dataset.revokeDoctor));
  });

  on("btn-refresh-exp", "click", loadExperiments);
  on("btn-refresh-exp-retry", "click", loadExperiments);
  on("btn-exp-clear-pick", "click", () => { state.exp.picked = []; render(); });
  on("exp-search", "input", (e) => {
    state.exp.search = e.target.value;
    render();
    const el = document.getElementById("exp-search");
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  });
  on("exp-group", "change", (e) => { state.exp.group = e.target.value; render(); });
  on("exp-filter", "change", (e) => { state.exp.filter = e.target.value; render(); });
  on("exp-sources", "change", (e) => { state.exp.showSources = e.target.checked; render(); });
  on("exp-only-diffs", "change", (e) => { state.exp.onlyDiffs = e.target.checked; render(); });
  document.querySelectorAll("[data-exp-pick]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const id = cb.dataset.expPick;
      if (cb.checked) {
        if (!state.exp.picked.includes(id) && state.exp.picked.length < 4) state.exp.picked.push(id);
      } else {
        state.exp.picked = state.exp.picked.filter((x) => x !== id);
      }
      render();
    });
  });

  on("chat-form", "submit", sendChat);
  on("chat-input", "input", (e) => {
    state.chat.draft = e.target.value;
    const cnt = document.getElementById("chat-count");
    if (cnt) cnt.textContent = String(e.target.value.length);
  });
  document.querySelectorAll("[data-chat-chip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.chat.draft = btn.dataset.chatChip;
      const box = document.getElementById("chat-input");
      if (box) { box.value = state.chat.draft; box.focus(); }
      const cnt = document.getElementById("chat-count");
      if (cnt) cnt.textContent = String(state.chat.draft.length);
    });
  });

  on("doctor-form", "submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("doctor-key-input");
    const val = inp ? inp.value : state.doctor.keyInput;
    state.doctor.keyInput = val;
    loadDoctorView(val);
  });
  on("doctor-key-input", "input", (e) => { state.doctor.keyInput = e.target.value; });
  on("btn-doctor-refresh", "click", () => loadDoctorView(state.doctor.key));
}

window.addEventListener("hashchange", () => {
  if (IS_DOCTOR_PAGE) {
    const k = extractDoctorKeyAndStrip();
    if (k) loadDoctorView(k);
    return;
  }
  const maybeKey = extractDoctorKeyAndStrip();
  if (maybeKey) {
    state.screen = "doctor";
    loadDoctorView(maybeKey);
    return;
  }
  const next = parseRoute();
  if (next !== state.screen) {
    state.screen = next;
    if (next === "experiments" && !state.exp.data && !state.exp.loading) loadExperiments();
    if (next === "members" && state.isOwner && !state.members && !state.membersLoading) loadMemberList();
    if (next === "resume" && state.isOwner && !state.resumeState.data && !state.resumeState.loading) loadAutoResume();
    render();
    syncTimers();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !IS_DOCTOR_PAGE && state.user && state.joinStatus && state.joinStatus.next === "member") {
    syncTimers();
  }
});

function boot() {
  applyLangDom();
  const initialDoctorKey = extractDoctorKeyAndStrip();
  if (IS_DOCTOR_PAGE) {
    render();
    if (initialDoctorKey) loadDoctorView(initialDoctorKey);
    loadVersion();
    return;
  }
  if (initialDoctorKey) {
    state.screen = "doctor";
    loadDoctorView(initialDoctorKey);
  } else {
    state.screen = parseRoute();
  }
  loadVersion();
  initAuth();
}

boot();
