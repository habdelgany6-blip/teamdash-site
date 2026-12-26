// Teamdash front end. Four files, no build step, one HTTPS endpoint.
// Sections: config, strings, state, helpers, endpoint, auth, join, board, start, queue, resume, operations, experiments, chat, members, doctor, render, router, boot.

// ---- config ----

const ENDPOINT = "https://script.google.com/macros/s/AKfycbyeDFFy-dilkmLr84eYwLGXm3bsPiBwImy-rHWX2UtjlKfYQf9CwIrmfq51eesCyB8q/exec";
const LOG_URLS = [
  "https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/log.json",
  "https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/experiments/log.json"
];
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDPaaNkgLIR7HCWcHmXGGEsFaokOl_VuhM",
  authDomain: "teamdash-934a0.firebaseapp.com",
  projectId: "teamdash-934a0",
  storageBucket: "teamdash-934a0.firebasestorage.app",
  messagingSenderId: "977796914848",
  appId: "1:977796914848:web:668760b1ddef420cc933c5"
};
const SCREENS = ["board", "start", "queue", "resume", "ops", "experiments", "chat", "members", "doctor"];
const HEAVY = { runs: 45000, run: 45000, pick: 45000, dispatch: 45000, kaggle: 45000, chat: 45000 };
const LANG_KEY = "teamdash-lang";

// ---- strings ----

const STR = {
  en: {
    brand: "Teamdash", loading: "Loading Teamdash", loadingDoctor: "Loading Doctor",
    board: "Board", training: "Training", more: "More", start: "Start", queue: "Queue", resume: "Auto-resume", ops: "Operations",
    experiments: "Experiments", chat: "Chat", members: "Members", doctor: "Doctor",
    signInTitle: "Sign in to Teamdash",
    checkingSession: "Checking your session",
    signIn: "Continue with Google", signingIn: "Signing in", signOut: "Sign out",
    signedInAs: "Signed in as", retry: "Retry", refresh: "Refresh", refreshStatus: "Refresh my status",
    joinTitle: "Join the board", name: "Name", email: "Email", kaggleUser: "Kaggle username",
    kaggleKey: "Kaggle key", join: "Send to the owner", joining: "Checking the key with Kaggle",
    showKey: "Show", hideKey: "Hide", keyHint: "A kaggle.json file pasted here is accepted.",
    joinKeyEmpty: "The key field is empty.",
    waitingProbeTitle: "Waiting for the test kernel",
    waitingProbe: "Kaggle accepted the key. A small test kernel is running on your account.",
    waitingApprovalTitle: "Waiting for the owner",
    waitingApproval: "The test kernel finished. The owner is looking at the result.",
    rejectedTitle: "Not approved",
    rejected: "The owner did not approve this account.",
    probeRunning: "The probe is running", probeFailed: "The probe failed", probeOkSentence: "Kaggle accepted the key and this account ran a real kernel at",
    probeCheckAgain: "Check the probe again", probeStopped: "Stopped checking after a few minutes.",
    readingBoard: "Reading the board", boardEmpty: "No runs in the store.",
    boardFailed: "The board could not be read.", lastGood: "Showing the last good reading from",
    neverRead: "Nothing read yet.", supervisorSeen: "Supervisor last seen", dataAge: "Newest run record",
    stale: "STALE", readAt: "Read", ago: "ago", min: "min", h: "h", d: "d",
    provFresh: "fresh", provStale: "stale", provTap: "Where this comes from",
    provBoard: "board payload", provTick: "supervisor tick", provDaily: "a daily panel reading",
    quota: "GPU quota", quotaWarn: "Quota warning", of: "of", left: "left", used: "used",
    reset: "Reset", resetIn: "resets in", notCounted: "not counted", notMeasuredWhy: "no reading for this account this week",
    source: "Source", panelReadAt: "Panel read", panelWeek: "Kaggle Quotas panel", billed: "Supervisor billed",
    billedSource: "Supervisor billing", gap: "Gap", cpu: "CPU", hand: "Hand counted",
    free: "Free", busy: "Busy", runningNow: "Running now", account: "Account", accounts: "Accounts",
    unassigned: "unassigned", lastWeek: "Last week", kernelsInWindow: "Kernels this week",
    joiners: "Waiting for you", noJoiners: "Nobody is waiting.",
    queuePanel: "Queue", queueEmpty: "Nothing is waiting in the queue.", position: "Position",
    waitingFor: "Waiting for", priority: "Priority", low: "Low", normal: "Normal", high: "High",
    deadline: "Deadline", note: "Note", wantAccount: "Account", auto: "Auto", startAnytime: "Start anytime, skip the night window",
    reviewQueue: "Review", confirmQueue: "Tap again to queue", queued: "Queued", cancel: "Cancel",
    cancelling: "Cancelling", nightWindow: "Night window", freeAccounts: "Free accounts",
    longRun: "Long run threshold", checkedAt: "Checked", gateAtAdd: "Gate when queued", ready: "Ready",
    notReady: "Not ready", readingRunList: "Reading the run list", noSpecs: "No run specs in the store.",
    queueFormTitle: "Queue a run", runSpec: "Run", queueAdd: "Queue it", queueWillQueue: "Will queue",
    resumePanel: "Auto-resume", modeOff: "Off", modeSuggest: "Suggest only", modeAuto: "Restart automatically",
    modeOffWhy: "Nothing is restarted and nothing is suggested.",
    modeSuggestWhy: "The supervisor reports a stopped run and suggests a restart.",
    modeAutoWhy: "The supervisor restarts a stopped run on its own, inside the caps.",
    maxPerDay: "Max restarts per run per day", minQuota: "Minimum hours left on an account",
    save: "Save", saved: "Saved", saveFailed: "Could not save", attempts: "Recent attempts",
    noAttempts: "No attempts yet.", day: "Day", reason: "Reason", attemptsWord: "attempts",
    runs: "Runs", run: "Run", runsWord: "runs", specsWord: "specs", searchRuns: "Search runs",
    all: "All", running: "Running", waiting: "Waiting", paused: "Paused", done: "Done", stalled: "Stalled",
    failed: "Failed", sortNewest: "Newest", sortBest: "Best", sortName: "Name",
    noMatch: "No run matches this filter.", noRunsInState: "No runs in this state.",
    showEveryAccount: "Show every account", noRunsOnAccount: "No runs on this account.",
    clear: "Clear", filterBy: "Account filter", step: "Step", best: "Best", noResult: "no result",
    noStep: "no step recorded", planUnknown: "plan unknown", unknown: "unknown", notRecorded: "not recorded",
    missing: "missing", targetSteps: "Target steps", epochs: "Epochs", stepsLost: "Steps redone",
    exitCode: "Exit code", lastMoved: "Last moved", dispatchedAt: "Dispatched", heartbeat: "Record age",
    openRun: "Open", close: "Close", runFailed: "This run could not be read", loadingRun: "Reading the run",
    chart: "Steps", chartEmpty: "No points recorded for this run.", chartPeak: "Peak", unsaved: "Not saved yet", history: "History", epoch: "Epoch",
    trainLoss: "Train loss", valLoss: "Val loss", top1: "Top-1", top5: "Top-5", from: "From",
    sessions: "Sessions", session: "Session", state: "State", started: "Started", minutes: "Minutes",
    resumed: "Resumed", kernelStart: "Kernel start", kernelEnd: "Kernel end", bestStep: "Best step",
    phaseWhy: "Why this state", startPanel: "Start", startPanelTitle: "Start this run",
    checkGate: "Check gate and accounts", readingGate: "Reading the gate and accounts",
    gateNotRead: "The gate has not been read yet.", gate: "Smoke gate", gateFailed: "The gate could not be read",
    needHours: "Estimated length", recommended: "Recommended", noRecommendation: "No account can take this run.",
    chooseAccount: "Account", startAnyway: "Start anyway without a passing smoke",
    startOn: "Start on", tapAgainStart: "Tap again to start", starting: "Starting", startedOk: "Started",
    startFailed: "The start was refused", kernel: "Kernel", gateBypassed: "Override used",
    smokeRun: "Run the 100-step smoke", smokeNone: "There is no smoke spec in the store.",
    opsNeedsYou: "Needs you", opsNeedsYouEmpty: "Nothing needs a decision.", needsYouWhy: "Stopped and will not come back on its own.",
    events: "Events", eventsEmpty: "No events recorded yet.", supervisor: "Supervisor",
    lastTick: "Last tick", everyMinutes: "Every", smokeReady: "Smoke ready", smokeNotReady: "No smoke run",
    doctorLinkTitle: "Doctor link", doctorLabel: "Link label", mint: "New doctor link", minting: "Minting",
    mintedOnce: "This link is shown once. The old link is dead now.", copy: "Copy", copied: "Copied",
    revoke: "Revoke link", revoked: "Revoked", revokeFailed: "Could not revoke",
    tapAgainSmoke: "Tap again to run the smoke", smokeWillRun: "The smoke starts on",
    smokeNoAccount: "No account is recorded for the smoke run, so nothing was started.",
    tapAgainRemove: "Tap again to remove", tapAgainMint: "Tap again to replace the live link",
    tapAgainRevoke: "Tap again to kill the link",
    ownerOnly: "This screen is for the owner.", notOwner: "Only the owner can read this.",
    experimentsTitle: "Experiment log", logFailed: "The experiment log could not be read.",
    logGenerated: "Log generated", selectRuns: "Select 2 to 4 runs", compare: "Compare",
    pickMore: "Pick one more to compare", nothingDiffers: "Nothing differs",
    fieldsDiffer: "compared fields differ", ofWord: "of", comparedFields: "compared fields",
    noLogRuns: "The log has no runs.", field: "Field", group: "Group", value: "Value", fromFile: "From",
    groupModel: "Model and data", groupTraining: "Training", groupHarness: "Harness", groupLaunch: "Launch", groupResult: "Result",
    chatTitle: "Ask about the board",
    ask: "Ask", question: "Question", thinking: "Thinking", answeredFrom: "Answered from",
    chatEmpty: "No question yet.", example1: "Why is flow-001 paused?",
    example2: "Which account has the most GPU time left?", example3: "What is the best result so far?",
    membersTitle: "Members", membersEmpty: "No member records yet.", member: "Member",
    approved: "Approved", pending: "Pending", rejectedWord: "Rejected", mode: "Mode", keySaved: "Key saved",
    keyNotSaved: "No key yet", probe: "Probe", kaggleAcceptedAt: "Kaggle accepted the key at",
    approve: "Approve", decline: "Decline", approving: "Approving", declining: "Declining",
    savedAt: "Saved", approvedAt: "Approved at", rejectedAt: "Rejected at", membersReading: "Reading the members",
    doctorTitle: "Teamdash Doctor", doctorKey: "Doctor key", open: "Open", checkingLink: "Checking the link",
    doctorInvalid: "This link is not valid any more.", doctorKeyRequired: "Enter the doctor key first, then press Open.", doctorEmpty: "No runs in this link.",
    doctorFailed: "The link could not be read",
    endpointUnreachable: "The endpoint could not be reached.", endpointTimeout: "The endpoint did not answer in time.",
    signInFailed: "Sign-in failed", authUnavailable: "Sign-in could not load. Check the connection and retry.",
    popupBlocked: "The sign-in popup was blocked. Allow popups for this site and try again.",
    signInWaiting: "Still waiting for Google. If no window opened, allow popups for this site and press the button again.",
    unauthorizedDomain: "This domain is not in the Firebase authorized domains yet: it is added by the owner in Firebase Authentication.",
    inAppBrowser: "Google sign-in is blocked inside in-app browsers such as WhatsApp and Instagram. Open this page in Chrome or Safari.",
    verificationNeeded: "This Google account needs verification before it can sign in.",
    deploymentBehind: "The deployed backend is behind: its build has no +probefirst, so joining may be refused.",
    build: "Backend build", buildUnknown: "build not read",
    label: "Label", readingMore: "Reading", yes: "Yes", no: "No",
    runsWithRecords: "runs with records", inStore: "in the store", noReadTime: "no read time for this account", minFew: "", hFew: "", dFew: "",
    includingDuplicates: "with duplicates", readingOld: "reading is",
    ownAccount: "your account", specsNoRecord: "Specs with no record yet", noRecordYet: "no record yet",
    nightWindowText: "night window",
    priority_low: "Low", priority_normal: "Normal", priority_high: "High", langToggle: "عربي", nav: "Screens",
    busyEndpoint: "The endpoint is busy. Try again in a moment.", tooMany: "Too many attempts. Wait a few minutes and try again.",
    required: "This field is required.", deadlineInvalid: "That deadline is not a date the queue can read.",
    noteTooLong: "The note is cut to 200 characters.", cancel: "Cancel", close: "Close",
    offline: "This page cannot reach the endpoint.", youAreOffline: "No network.",
    notAMember: "Join the board first.", loadingMore: "Reading", partialRows: "Some rows are older than others."
  },
  ar: {
    brand: "Teamdash", loading: "جاري تحميل Teamdash", loadingDoctor: "جاري تحميل صفحة الطبيب",
    board: "اللوحة", training: "التدريب", more: "المزيد", start: "بدء", queue: "الانتظار", resume: "الاستئناف التلقائي", ops: "العمليات",
    experiments: "التجارب", chat: "المحادثة", members: "الأعضاء", doctor: "الطبيب",
    signInTitle: "الدخول إلى Teamdash",
    checkingSession: "جارٍ التحقق من الجلسة",
    signIn: "المتابعة بحساب Google", signingIn: "جاري الدخول", signOut: "تسجيل الخروج",
    signedInAs: "الداخل", retry: "إعادة المحاولة", refresh: "تحديث", refreshStatus: "تحديث حالتي",
    joinTitle: "الانضمام إلى اللوحة", name: "الاسم", email: "البريد", kaggleUser: "اسم مستخدم Kaggle",
    kaggleKey: "مفتاح Kaggle", join: "إرسال إلى المالك", joining: "جاري التحقق من المفتاح عند Kaggle",
    showKey: "إظهار", hideKey: "إخفاء", keyHint: "يمكن لصق ملف kaggle.json كامل هنا.",
    joinKeyEmpty: "خانة المفتاح فارغة.",
    waitingProbeTitle: "بانتظار نواة الاختبار",
    waitingProbe: "قبل Kaggle المفتاح. هناك نواة اختبار صغيرة تعمل على حسابك.",
    waitingApprovalTitle: "بانتظار المالك",
    waitingApproval: "انتهت نواة الاختبار. المالك ينظر في النتيجة.",
    rejectedTitle: "غير معتمد",
    rejected: "المالك لم يعتمد هذا الحساب.",
    probeRunning: "الاختبار يعمل", probeFailed: "فشل الاختبار", probeOkSentence: "قبل Kaggle المفتاح وشغّل هذا الحساب نواة حقيقية في",
    probeCheckAgain: "تحقق من الاختبار مرة أخرى", probeStopped: "توقف التحقق بعد بضع دقائق.",
    readingBoard: "جاري قراءة اللوحة", boardEmpty: "لا توجد تشغيلات في المخزن.",
    boardFailed: "تعذر قراءة اللوحة.", lastGood: "آخر قراءة سليمة من",
    neverRead: "لم تُقرأ بعد.", supervisorSeen: "آخر ظهور للمشرف", dataAge: "أحدث سجل تشغيل",
    stale: "قديم", readAt: "قراءة", ago: "منذ", min: "دقيقة", minFew: "دقائق", h: "ساعة", hFew: "ساعات", d: "يوم", dFew: "أيام",
    provFresh: "حديث", provStale: "قديم", provTap: "من أين جاءت",
    provBoard: "بيانات اللوحة", provTick: "نبضة المشرف", provDaily: "قراءة لوحة يومية",
    quota: "حصة GPU", quotaWarn: "تحذير الحصة", of: "من", left: "متبقية", used: "مستخدمة",
    reset: "التصفير", resetIn: "تصفر بعد", notCounted: "غير محسوبة", notMeasuredWhy: "لا توجد قراءة لهذا الحساب هذا الأسبوع",
    source: "المصدر", panelReadAt: "قراءة اللوحة", panelWeek: "لوحة حصص Kaggle", billed: "محسوبة بالمشرف",
    billedSource: "فوترة المشرف", gap: "الفرق", cpu: "CPU", hand: "محسوبة يدويا",
    free: "متاح", busy: "مشغول", runningNow: "يعمل الآن", account: "الحساب", accounts: "الحسابات",
    unassigned: "غير معيّن", lastWeek: "الأسبوع الماضي", kernelsInWindow: "الأنوية هذا الأسبوع",
    joiners: "بانتظار قرارك", noJoiners: "لا أحد ينتظر.",
    queuePanel: "قائمة الانتظار", queueEmpty: "لا شيء ينتظر في القائمة.", position: "الترتيب",
    waitingFor: "ينتظر", priority: "الأولوية", low: "منخفضة", normal: "عادية", high: "عالية",
    deadline: "الموعد النهائي", note: "ملاحظة", wantAccount: "الحساب", auto: "تلقائي", startAnytime: "ابدأ في أي وقت، وتجاوز نافذة الليل",
    reviewQueue: "مراجعة", confirmQueue: "اضغط مرة أخرى للإضافة", queued: "أُضيفت", cancel: "إلغاء",
    cancelling: "جاري الإلغاء", nightWindow: "نافذة الليل", freeAccounts: "الحسابات المتاحة",
    longRun: "حد التشغيل الطويل", checkedAt: "تم الفحص", gateAtAdd: "البوابة عند الإضافة", ready: "جاهز",
    notReady: "غير جاهز", readingRunList: "جاري قراءة قائمة التشغيلات", noSpecs: "لا توجد مواصفات تشغيل في المخزن.",
    queueFormTitle: "إضافة تشغيل إلى القائمة", runSpec: "التشغيل", queueAdd: "أضف إلى القائمة", queueWillQueue: "سيُضاف",
    resumePanel: "الاستئناف التلقائي", modeOff: "إيقاف", modeSuggest: "اقتراح فقط", modeAuto: "إعادة التشغيل تلقائيا",
    modeOffWhy: "لا شيء يُعاد تشغيله ولا شيء يُقترح.",
    modeSuggestWhy: "المشرف يبلّغ عن التشغيل المتوقف ويقترح إعادة التشغيل.",
    modeAutoWhy: "المشرف يعيد تشغيل التشغيل المتوقف بنفسه ضمن الحدود.",
    maxPerDay: "أقصى إعادات لكل تشغيل في اليوم", minQuota: "أقل ساعات متبقية على الحساب",
    save: "حفظ", saved: "تم الحفظ", saveFailed: "تعذر الحفظ", attempts: "المحاولات الأخيرة",
    noAttempts: "لا محاولات بعد.", day: "اليوم", reason: "السبب", attemptsWord: "محاولات",
    runs: "التشغيلات", run: "تشغيل", runsWord: "تشغيلات", specsWord: "مواصفات", searchRuns: "ابحث في التشغيلات",
    all: "الكل", running: "يعمل", waiting: "ينتظر", paused: "متوقف مؤقتا", done: "منته", stalled: "متعطل",
    failed: "فشل", sortNewest: "الأحدث", sortBest: "الأفضل", sortName: "الاسم",
    noMatch: "لا تشغيل يطابق هذا الفلتر.", noRunsInState: "لا تشغيلات في هذه الحالة.",
    showEveryAccount: "اعرض كل الحسابات", noRunsOnAccount: "لا تشغيلات على هذا الحساب.",
    clear: "مسح", filterBy: "فلتر الحساب", step: "الخطوة", best: "الأفضل", noResult: "لا نتيجة",
    noStep: "لا خطوة مسجلة", planUnknown: "الخطة غير معروفة", unknown: "غير معروف", notRecorded: "غير مسجل",
    missing: "مفقود", targetSteps: "الخطوات المستهدفة", epochs: "الحقب", stepsLost: "خطوات معادة",
    exitCode: "رمز الخروج", lastMoved: "آخر حركة", dispatchedAt: "أُرسل", heartbeat: "عمر السجل",
    openRun: "فتح", close: "إغلاق", runFailed: "تعذر قراءة هذا التشغيل", loadingRun: "جاري قراءة التشغيل",
    chart: "الخطوات", chartEmpty: "لا نقاط مسجلة لهذا التشغيل.", chartPeak: "الذروة", unsaved: "لم يُحفظ بعد", history: "السجل", epoch: "الحقبة",
    trainLoss: "خسارة التدريب", valLoss: "خسارة التحقق", top1: "الأول", top5: "الخمسة", from: "من",
    sessions: "الجلسات", session: "الجلسة", state: "الحالة", started: "البداية", minutes: "الدقائق",
    resumed: "مستأنفة", kernelStart: "بداية النواة", kernelEnd: "نهاية النواة", bestStep: "أفضل خطوة",
    phaseWhy: "سبب هذه الحالة", startPanel: "بدء", startPanelTitle: "ابدأ هذا التشغيل",
    checkGate: "افحص البوابة والحسابات", readingGate: "جاري قراءة البوابة والحسابات",
    gateNotRead: "لم تُقرأ البوابة بعد.", gate: "بوابة الاختبار", gateFailed: "تعذر قراءة البوابة",
    needHours: "المدة المتوقعة", recommended: "الموصى به", noRecommendation: "لا حساب يمكنه أخذ هذا التشغيل.",
    chooseAccount: "الحساب", startAnyway: "ابدأ رغم عدم نجاح الاختبار",
    startOn: "ابدأ على", tapAgainStart: "اضغط مرة أخرى للبدء", starting: "جاري البدء", startedOk: "بدأ",
    startFailed: "رُفض البدء", kernel: "النواة", gateBypassed: "تم التجاوز",
    smokeRun: "شغّل اختبار الـ100 خطوة", smokeNone: "لا توجد مواصفة اختبار في المخزن.",
    opsNeedsYou: "يحتاج قرارك", opsNeedsYouEmpty: "لا شيء يحتاج قرارا.", needsYouWhy: "توقف ولن يعود من نفسه.",
    events: "الأحداث", eventsEmpty: "لا أحداث مسجلة بعد.", supervisor: "المشرف",
    lastTick: "آخر دورة", everyMinutes: "كل", smokeReady: "الاختبار جاهز", smokeNotReady: "لا تشغيل اختبار",
    doctorLinkTitle: "رابط الطبيب", doctorLabel: "اسم الرابط", mint: "رابط طبيب جديد", minting: "جاري الإنشاء",
    mintedOnce: "يظهر هذا الرابط مرة واحدة. الرابط القديم أصبح ميتا.", copy: "نسخ", copied: "تم النسخ",
    revoke: "إبطال الرابط", revoked: "أُبطل", revokeFailed: "تعذر الإبطال",
    tapAgainSmoke: "اضغط مرة أخرى لتشغيل الاختبار", smokeWillRun: "سيبدأ الاختبار على",
    smokeNoAccount: "لا يوجد حساب مسجل لتشغيل الاختبار، لذلك لم يبدأ شيء.",
    tapAgainRemove: "اضغط مرة أخرى للإزالة", tapAgainMint: "اضغط مرة أخرى لاستبدال الرابط الحالي",
    tapAgainRevoke: "اضغط مرة أخرى لإبطال الرابط",
    ownerOnly: "هذه الشاشة للمالك.", notOwner: "المالك فقط يمكنه قراءة هذا.",
    experimentsTitle: "سجل التجارب", logFailed: "تعذر قراءة سجل التجارب.",
    logGenerated: "أُنشئ السجل", selectRuns: "اختر من 2 إلى 4 تشغيلات", compare: "قارن",
    pickMore: "اختر واحدا آخر للمقارنة", nothingDiffers: "لا اختلاف",
    fieldsDiffer: "حقول مقارنة تختلف", ofWord: "من", comparedFields: "حقول مقارنة",
    noLogRuns: "لا تشغيلات في السجل.", field: "الحقل", group: "المجموعة", value: "القيمة", fromFile: "من",
    groupModel: "النموذج والبيانات", groupTraining: "التدريب", groupHarness: "الأدوات", groupLaunch: "التشغيل", groupResult: "النتيجة",
    chatTitle: "اسأل عن اللوحة",
    ask: "اسأل", question: "السؤال", thinking: "جاري التفكير", answeredFrom: "الإجابة من",
    chatEmpty: "لا سؤال بعد.", example1: "لماذا flow-001 متوقف؟",
    example2: "أي حساب لديه أكثر وقت GPU متبقٍ؟", example3: "ما أفضل نتيجة حتى الآن؟",
    membersTitle: "الأعضاء", membersEmpty: "لا سجلات أعضاء بعد.", member: "العضو",
    approved: "معتمد", pending: "معلّق", rejectedWord: "مرفوض", mode: "النمط", keySaved: "المفتاح محفوظ",
    keyNotSaved: "لا مفتاح بعد", probe: "الاختبار", kaggleAcceptedAt: "قبل Kaggle المفتاح في",
    approve: "اعتماد", decline: "رفض", approving: "جاري الاعتماد", declining: "جاري الرفض",
    savedAt: "حُفظ", approvedAt: "اعتُمد", rejectedAt: "رُفض", membersReading: "جاري قراءة الأعضاء",
    doctorTitle: "طبيب Teamdash", doctorKey: "مفتاح الطبيب", open: "افتح", checkingLink: "جاري فحص الرابط",
    doctorInvalid: "هذا الرابط لم يعد صالحا.", doctorKeyRequired: "أدخل مفتاح الطبيب أولا ثم اضغط افتح.", doctorEmpty: "لا تشغيلات في هذا الرابط.",
    doctorFailed: "تعذر قراءة الرابط",
    endpointUnreachable: "تعذر الوصول إلى نقطة النهاية.", endpointTimeout: "لم تجب نقطة النهاية في الوقت المحدد.",
    signInFailed: "فشل تسجيل الدخول", authUnavailable: "تعذر تحميل تسجيل الدخول. تحقق من الاتصال وأعد المحاولة.",
    popupBlocked: "حجب المتصفح نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة لهذا الموقع ثم أعد المحاولة.",
    signInWaiting: "ما زلنا بانتظار Google. إذا لم تُفتح نافذة، اسمح بالنوافذ المنبثقة ثم اضغط الزر مرة أخرى.",
    unauthorizedDomain: "هذا النطاق ليس في نطاقات Firebase المصرح بها بعد: يضيفه المالك في Firebase Authentication.",
    inAppBrowser: "تسجيل الدخول بجوجل محجوب داخل متصفحات التطبيقات مثل واتساب وإنستجرام. افتح الصفحة في Chrome أو Safari.",
    verificationNeeded: "هذا الحساب يحتاج تحققا قبل تسجيل الدخول.",
    deploymentBehind: "النسخة المنشورة من الخادم أقدم: لا تحتوي على +probefirst، لذا قد يُرفض الانضمام.",
    build: "نسخة الخادم", buildUnknown: "لم تُقرأ النسخة",
    label: "الاسم", readingMore: "جاري القراءة", yes: "نعم", no: "لا",
    runsWithRecords: "تشغيلات لها سجلات", inStore: "في المخزن", noReadTime: "لا وقت قراءة لهذا الحساب",
    includingDuplicates: "منها مكرر", readingOld: "القراءة عمرها",
    ownAccount: "حسابك", specsNoRecord: "مواصفات بلا سجل بعد", noRecordYet: "لا سجل بعد",
    nightWindowText: "نافذة الليل",
    priority_low: "منخفضة", priority_normal: "عادية", priority_high: "عالية", langToggle: "EN", nav: "الشاشات",
    busyEndpoint: "نقطة النهاية مشغولة. أعد المحاولة بعد لحظة.", tooMany: "محاولات كثيرة. انتظر بضع دقائق ثم أعد المحاولة.",
    required: "هذا الحقل مطلوب.", deadlineInvalid: "هذا الموعد ليس تاريخا يمكن لقائمة الانتظار قراءته.",
    noteTooLong: "تُقص الملاحظة إلى 200 حرف.", offline: "هذه الصفحة لا تصل إلى نقطة النهاية.", youAreOffline: "لا شبكة.",
    notAMember: "انضم إلى اللوحة أولا.", loadingMore: "جاري القراءة", partialRows: "بعض الصفوف أقدم من غيرها."
  }
};

// ---- state ----

const state = {
  lang: "en",
  screen: "board",
  moreOpen: false,
  doctorPage: false,
  auth: null, authMod: null, user: null, signingIn: false, authError: "", authReady: false,
  version: "", versionError: "",
  join: null, joinError: "", joinBusy: false, probeTries: 0, probeTimer: null, showKey: false,
  isOwner: null, ownerChecked: false,
  board: null, boardAt: "", boardReadAt: null, boardError: "", boardLoading: false, boardStale: false,
  members: null, membersReadAt: null, membersError: "", membersLoading: false, memberBusy: "",
  search: "", chip: "all", sort: "newest", accountFilter: "",
  openRunId: "", runDetail: null, runDetailError: "", runLoading: false,
  startRunId: "", pick: null, pickError: "", pickLoading: false, chosenAccount: "", override: false,
  startArmed: false, startBusy: false, startResult: null, startError: "",
  queueForm: { runId: "", want: "auto", priority: "normal", deadline: "", note: "", startAnytime: false },
  queueArmed: false, queueBusy: false, queueMsg: "", queueError: "",
  resumeDraft: null, resumeMsg: "", resumeError: "", resumeBusy: false,
  doctorLink: null, doctorLinkError: "", doctorBusy: false,
  doctorKey: "", doctorKeyLive: "", confirm: "", smokeArmed: false, smokeBusy: false, doctorData: null, doctorReadAt: null, doctorError: "", doctorLoading: false, doctorTried: false,
  log: null, logError: "", logLoading: false, logTried: false, compareIds: [],
  chat: [], chatBusy: false, chatError: "", chatDraft: "",
  toast: "", toastTimer: null, offline: false
};

// ---- helpers ----

function t(key) {
  const table = STR[state.lang] || STR.en;
  const value = table[key];
  if (value != null) return value;
  return STR.en[key] != null ? STR.en[key] : key;
}

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function isNum(value) { return typeof value === "number" && Number.isFinite(value); }
function has(value) { return value !== null && value !== undefined && value !== ""; }

function L(value) {
  return '<bdi dir="ltr">' + esc(value) + "</bdi>";
}

function num(value, digits) {
  if (!isNum(value)) return esc(t("unknown"));
  const text = value.toLocaleString("en-US", { maximumFractionDigits: digits == null ? 2 : digits });
  return L(text);
}

function pct(value, digits) {
  if (!isNum(value)) return esc(t("unknown"));
  return L(value.toLocaleString("en-US", { maximumFractionDigits: digits == null ? 1 : digits }) + "%");
}

function stamp(value) {
  if (!has(value)) return esc(t("notRecorded"));
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return L(value);
  const locale = state.lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
  const parts = date.toLocaleString(locale, {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZoneName: "short"
  });
  return L(parts);
}

function arUnit(value, one, few) {
  const whole = Math.round(value);
  if (whole >= 3 && whole <= 10) return few;
  return one;
}

function ageText(minutes) {
  if (!isNum(minutes)) return esc(t("unknown"));
  const unit = (value, key) => {
    if (state.lang === "ar") {
      const name = key === "min" ? arUnit(value, t("min"), t("minFew"))
        : key === "h" ? arUnit(value, t("h"), t("hFew"))
        : arUnit(value, t("d"), t("dFew"));
      return num(value, key === "min" ? 0 : 1) + " " + esc(name);
    }
    return num(value, key === "min" ? 0 : 1) + " " + esc(t(key));
  };
  let body;
  if (minutes < 1) body = L("<1") + " " + esc(t("min"));
  else if (minutes < 60) body = unit(Math.round(minutes), "min");
  else if (minutes < 1440) body = unit(minutes / 60, "h");
  else body = unit(minutes / 1440, "d");
  return state.lang === "ar" ? esc(t("ago")) + " " + body : body + " " + esc(t("ago"));
}

function minutesSince(iso) {
  if (!has(iso)) return null;
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return null;
  return Math.max(0, (Date.now() - then) / 60000);
}

function readTime(date) {
  if (!date) return esc(t("neverRead"));
  return stamp(date.toISOString ? date.toISOString() : date);
}

function boardReadLabel() {
  const at = state.board && state.board.at;
  return at ? stamp(at) : esc(t("notRecorded"));
}

function staleBannerHtml() {
  if (!state.boardError) return "";
  return '<div class="banner banner-bad">' + esc(t("boardFailed")) + " " + esc(t("lastGood")) + " " + boardReadLabel() +
    ' <button type="button" class="btn btn-quiet btn-small" data-act="reload-board">' + esc(t("retry")) + "</button></div>";
}

async function refreshOpenRun() {
  const id = state.openRunId;
  if (!id) return;
  try {
    const res = await callEndpoint({ action: "run", runId: id });
    if (state.openRunId !== id) return;
    if (res && res.ok) state.runDetail = res.run;
  } catch (err) {
    state.runDetailError = fail(null, err);
  }
  render();
}

function smallNum(value, digits) {
  if (!isNum(value)) return esc(t("unknown"));
  if (value !== 0 && Math.abs(value) < 0.01) return L(value.toPrecision(2));
  return num(value, digits);
}

function toast(message) {
  state.toast = message;
  render();
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    state.toast = "";
    state.toastTimer = null;
    render();
  }, 5000);
}

function focusKey() {
  const el = document.activeElement;
  if (!el || !el.getAttribute) return null;
  const key = el.getAttribute("data-focus");
  if (!key) return null;
  return { key: key, start: el.selectionStart, end: el.selectionEnd };
}

function restoreFocus(saved) {
  if (!saved) return;
  const el = document.querySelector('[data-focus="' + saved.key + '"]');
  if (!el) return;
  el.focus();
  if (saved.start != null && el.setSelectionRange) {
    try { el.setSelectionRange(saved.start, saved.end); } catch (err) { el.focus(); }
  }
}

function typingNow() {
  const el = document.activeElement;
  if (!el || !el.tagName) return false;
  const tag = el.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select";
}

function isVisible() { return document.visibilityState === "visible"; }

function inAppBrowser() {
  const ua = navigator.userAgent || "";
  return /WhatsApp|Instagram|FBAN|FBAV|Line\/|Twitter/i.test(ua);
}

function authFail(err) {
  const code = err && err.code ? String(err.code) : "";
  if (code.indexOf("unauthorized-domain") >= 0) return { code: "domain" };
  if (code.indexOf("popup-blocked") >= 0 || code.indexOf("popup-closed") >= 0 || code.indexOf("cancelled-popup-request") >= 0) return { code: "popup" };
  if (code.indexOf("verification") >= 0 || code.indexOf("requires-recent-login") >= 0) return { code: "verify" };
  if (code.indexOf("network-request-failed") >= 0) return { code: "auth" };
  if (inAppBrowser()) return { code: "inapp" };
  return { code: "signin", text: code };
}

function authErrorText(err) {
  return errText(authFail(err));
}

function fail(res, err) {
  if (res && res.error) return { code: "server", text: String(res.error) };
  if (err && err.name === "AbortError") return { code: "timeout" };
  if (!navigator.onLine) return { code: "offline" };
  return { code: "endpoint" };
}

function errText(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value.code === "server") return value.text || t("endpointUnreachable");
  if (value.code === "timeout") return t("endpointTimeout");
  if (value.code === "offline") return t("youAreOffline");
  if (value.code === "popup") return t("popupBlocked");
  if (value.code === "domain") return t("unauthorizedDomain") + " (" + location.host + ")";
  if (value.code === "inapp") return t("inAppBrowser");
  if (value.code === "verify") return t("verificationNeeded");
  if (value.code === "auth") return t("authUnavailable");
  if (value.code === "signin") return t("signInFailed") + (value.text ? ": " + value.text : "");
  if (value.code === "probeStopped") return t("probeStopped");
  if (value.code === "joinKeyEmpty") return t("joinKeyEmpty");
  if (value.code === "required") return t("required");
  if (value.code === "deadlineInvalid") return t("deadlineInvalid");
  if (value.code === "doctorKeyRequired") return t("doctorKeyRequired");
  if (value.code === "logFailed") return t("logFailed");
  return t("endpointUnreachable");
}

function errorText(res, err) {
  return errText(fail(res, err));
}

// ---- endpoint ----

async function callEndpoint(body) {
  const payload = Object.assign({}, body);
  const action = payload.action;
  if (action !== "version" && action !== "doctor") {
    if (!state.user) throw new Error(t("signInFailed"));
    payload.idToken = await state.user.getIdToken();
  }
  const timeout = HEAVY[action] || 20000;
  const once = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const text = await res.text();
      try { return JSON.parse(text); }
      catch (err) { return { ok: false, error: t("endpointUnreachable") }; }
    } finally {
      clearTimeout(timer);
    }
  };
  let result = await once();
  if (result && result.busy) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    result = await once();
  }
  state.offline = false;
  return result;
}

async function loadVersion() {
  try {
    const res = await callEndpoint({ action: "version" });
    if (res && res.ok) { state.version = res.build || ""; state.versionError = ""; }
    else state.versionError = fail(res, null);
  } catch (err) {
    state.versionError = fail(null, err);
    state.offline = true;
  }
  render();
}

// ---- auth ----

async function initAuth() {
  if (state.doctorPage) return;
  try {
    const appMod = await import("./vendor/firebase-app.js");
    const authMod = await import("./vendor/firebase-auth.js");
    const app = appMod.getApps && appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    state.auth = authMod.getAuth(app);
    state.authMod = authMod;
    try { await authMod.getRedirectResult(state.auth); }
    catch (err) { state.authError = authFail(err); }
    authMod.onAuthStateChanged(state.auth, async (user) => {
      state.user = user;
      state.join = null;
      state.isOwner = null;
      state.ownerChecked = false;
      state.board = null;
      state.members = null;
      state.runDetail = null;
      state.openRunId = "";
      state.authReady = true;
      if (user) {
        await refreshJoin();
        startTimers();
        if (state.screen === "experiments") loadLog(false);
      }
      render();
    });
    setTimeout(function () {
      if (!state.authReady) { state.authReady = true; render(); }
    }, 15000);
  } catch (err) {
    state.authError = { code: "auth" };
    state.authReady = true;
    render();
  }
}

async function signIn() {
  if (!state.auth || !state.authMod) { state.authError = { code: "auth" }; render(); return; }
  if (inAppBrowser()) { state.authError = { code: "inapp" }; render(); return; }
  state.signingIn = true;
  state.authError = "";
  state.authWait = false;
  render();
  const waitTimer = setTimeout(() => {
    if (!state.signingIn) return;
    state.authWait = true;
    render();
  }, 20000);
  try {
    await state.authMod.signInWithPopup(state.auth, new state.authMod.GoogleAuthProvider());
  } catch (err) {
    const code = err && err.code ? String(err.code) : "";
    if (code.indexOf("popup-blocked") >= 0 || code.indexOf("operation-not-supported") >= 0) {
      try {
        await state.authMod.signInWithRedirect(state.auth, new state.authMod.GoogleAuthProvider());
        return;
      } catch (err2) { state.authError = authFail(err2); }
    } else {
      state.authError = authFail(err);
    }
  } finally {
    clearTimeout(waitTimer);
    state.signingIn = false;
    state.authWait = false;
    render();
  }
}

async function signOutUser() {
  try { await state.authMod.signOut(state.auth); }
  catch (err) { toast(authErrorText(err)); }
}

// ---- join ----

async function refreshJoin() {
  try {
    const res = await callEndpoint({ action: "joinstatus" });
    if (res && res.ok) {
      state.join = res;
      state.joinError = "";
      if (res.next === "member") {
        await Promise.all([loadBoard(false), loadMembers(false)]);
      } else if (res.next === "waiting-probe") {
        scheduleProbe();
      }
    } else {
      state.joinError = fail(res, null);
    }
  } catch (err) {
    state.joinError = fail(null, err);
  }
  render();
}

function scheduleProbe() {
  if (state.probeTimer) return;
  state.probeTimer = setTimeout(async () => {
    state.probeTimer = null;
    state.probeTries += 1;
    await pollProbe(false);
  }, 15000);
}

async function pollProbe(manual) {
  try {
    const res = await callEndpoint({ action: "probe" });
    if (res && res.ok) {
      state.probeTries = 0;
      await refreshJoin();
      return;
    }
    if (res && res.probe && res.probe.state === "running") {
      if (state.probeTries < 8) {
        scheduleProbe();
        state.joinError = "";
      } else {
        state.joinError = { code: "probeStopped" };
      }
    } else if (res && res.probe && res.probe.state === "failed") {
      state.joinError = (res.error || t("probeFailed")) + (res.probe.note ? ": " + res.probe.note : "");
      await refreshJoin();
      return;
    } else {
      state.joinError = fail(res, null);
    }
  } catch (err) {
    state.joinError = fail(null, err);
  }
  if (manual) await refreshJoin();
  else render();
}

async function submitJoin(form) {
  const username = form.querySelector('[data-field="kaggleUser"]').value.trim();
  const keyField = form.querySelector('[data-field="kaggleKey"]');
  const token = keyField.value;
  state.joinError = "";
  if (!token) { state.joinError = { code: "joinKeyEmpty" }; render(); return; }
  state.joinBusy = true;
  render();
  try {
    const res = await callEndpoint({ action: "kaggle", username: username, token: token });
    keyField.value = "";
    if (res && res.ok) {
      state.probeTries = 0;
      await refreshJoin();
      return;
    }
    let message = errorText(res, null);
    if (state.version && state.version.indexOf("+probefirst") < 0) message += " " + t("deploymentBehind");
    state.joinError = message;
  } catch (err) {
    keyField.value = "";
    state.joinError = fail(null, err);
  }
  state.joinBusy = false;
  render();
}

// ---- board data ----

async function loadBoard(manual) {
  if (state.boardLoading) return;
  state.boardLoading = true;
  if (manual) render();
  try {
    const res = await callEndpoint({ action: "runs" });
    if (res && res.ok) {
      state.board = res;
      state.boardAt = res.at || "";
      state.boardReadAt = new Date();
      state.boardError = "";
      if (state.openRunId && !state.runLoading) refreshOpenRun();
      if (!state.startRunId && res.specs && res.specs.length) state.startRunId = res.specs[0].runId;
      if (!state.queueForm.runId && res.specs && res.specs.length) state.queueForm.runId = res.specs[0].runId;
      if (res.resume && res.resume.settings && !state.resumeDraft) state.resumeDraft = Object.assign({}, res.resume.settings);
      if (state.isOwner === null) await loadMembers(false);
    } else if (res && res.join) {
      state.boardLoading = false;
      await refreshJoin();
      return;
    } else {
      state.boardError = fail(res, null);
    }
  } catch (err) {
    state.boardError = fail(null, err);
  }
  state.boardLoading = false;
  render();
}

async function loadMembers(manual) {
  if (state.membersLoading) return;
  state.membersLoading = true;
  if (manual) render();
  try {
    const res = await callEndpoint({ action: "memberlist" });
    if (res && res.ok) {
      state.members = res.members || [];
      state.membersReadAt = res.at || new Date().toISOString();
      state.membersError = "";
      state.isOwner = true;
    } else {
      state.membersError = fail(res, null);
      state.isOwner = false;
      if (visibleScreens().indexOf(state.screen) < 0) {
        state.screen = "board";
        if (location.hash && location.hash !== "#/board") history.replaceState(null, "", location.pathname + "#/board");
      }
    }
  } catch (err) {
    state.membersError = fail(null, err);
  }
  state.ownerChecked = true;
  state.membersLoading = false;
  render();
}

async function memberAction(action, email) {
  state.memberBusy = email + ":" + action;
  render();
  try {
    const res = await callEndpoint({ action: action, email: email });
    if (res && res.ok) {
      toast(action === "memberapprove" ? t("approved") : t("rejectedWord"));
    } else {
      toast(errorText(res, null));
    }
  } catch (err) {
    toast(errorText(null, err));
  }
  state.memberBusy = "";
  await loadMembers(false);
}

async function openRun(runId) {
  if (state.openRunId === runId) {
    state.openRunId = "";
    state.runDetail = null;
    state.runDetailError = "";
    render();
    return;
  }
  state.openRunId = runId;
  state.runDetail = null;
  state.runDetailError = "";
  state.runLoading = true;
  render();
  try {
    const res = await callEndpoint({ action: "run", runId: runId });
    if (res && res.ok) state.runDetail = res.run;
    else state.runDetailError = fail(res, null);
  } catch (err) {
    state.runDetailError = fail(null, err);
  }
  state.runLoading = false;
  render();
}

// ---- board components ----

function quotaMembers() {
  const board = state.board;
  if (!board || !board.quota || !board.quota.members) return [];
  return board.quota.members;
}

function quotaFor(kaggle) {
  const list = quotaMembers();
  for (let i = 0; i < list.length; i += 1) {
    if (list[i].kaggle === kaggle) return list[i];
  }
  return null;
}

function accountLabels() {
  const labels = [];
  const seen = {};
  const add = (label) => {
    if (!label) return;
    if (seen[label]) return;
    seen[label] = true;
    labels.push(label);
  };
  quotaMembers().forEach((m) => add(m.kaggle));
  const runs = (state.board && state.board.runs) || [];
  runs.forEach((r) => add(r.memberLabel || r.member || "unassigned"));
  return labels;
}

function quotaLevelClass(m) {
  if (!m || !isNum(m.level)) return "";
  if (m.level >= 0.9) return "quota-bad";
  if (m.level >= 0.7) return "quota-warn";
  return "";
}

function quotaBar(m) {
  if (!m.measured || !isNum(m.usedPct)) return "";
  const width = Math.max(0, Math.min(100, m.usedPct));
  return '<div class="quota-track" role="img" aria-label="' + esc(t("used") + " " + Math.round(width) + "%") + '">' +
    '<div class="quota-fill ' + quotaLevelClass(m) + '" data-bar="' + esc(width) + '"></div></div>';
}

function quotaReadTime(m) {
  if (state.lang === "ar" && m.panel && m.panel.readAt) return stamp(m.panel.readAt);
  if (m.panel && m.panel.readAtLocal) return L(m.panel.readAtLocal);
  if (m.panel && m.panel.readAt) return stamp(m.panel.readAt);
  if (state.lang === "ar" && m.panelReadAt) return stamp(m.panelReadAt);
  if (m.panelReadAtLocal) return L(m.panelReadAtLocal);
  if (m.panelReadAt) return stamp(m.panelReadAt);
  if (m.billedToLocal) return L(m.billedToLocal);
  if (m.billedTo) return stamp(m.billedTo);
  return "";
}

function quotaSourceTime(m) {
  const src = String(m.usedFrom || "");
  if (/bill/i.test(src)) {
    if (m.billedToLocal) return L(m.billedToLocal);
    if (m.billedTo) return stamp(m.billedTo);
  }
  return quotaReadTime(m);
}

function quotaNumbers(m) {
  const readAt = quotaReadTime(m);
  if (!m.measured || !readAt) {
    const why = !m.measured ? t("notMeasuredWhy") : t("noReadTime");
    return '<div class="muted">' + esc(t("notCounted")) + " · " + esc(why) + "</div>";
  }
  const used = isNum(m.usedH) ? num(m.usedH, 2) : esc(t("unknown"));
  const left = isNum(m.hoursLeft) ? num(m.hoursLeft, 2) : esc(t("unknown"));
  const total = isNum(m.limitH) ? num(m.limitH, 0) : (state.board && state.board.quota && isNum(state.board.quota.limitH) ? num(state.board.quota.limitH, 0) : esc(t("unknown")));
  const source = m.usedFrom ? esc(m.usedFrom) : esc(t("notRecorded"));
  const ageH = m.panel && isNum(m.panel.ageH) ? m.panel.ageH : null;
  const prov = provState(quotaSourceTime(m), ageH, "h");
  const detail = esc(t("source")) + ": " + source + " · " + esc(t("readAt")) + ": " + quotaSourceTime(m) +
    (isNum(ageH) ? " · " + esc(t("readingOld")) + " " + num(ageH, 1) + " " + esc(t("h"))
      : (/panel/i.test(String(m.usedFrom || "")) ? " · " + esc(t("provDaily")) : ""));
  return '<div class="quota-line">' + used + " " + esc(t("h")) + " " + esc(t("used")) + " · " + left + " " + esc(t("h")) + " " + esc(t("left")) + " " + esc(t("of")) + " " + total + "</div>" +
    '<div class="prov-row">' + provBadgeHtml("quota:" + (m.kaggle || ""), prov, detail) + "</div>";
}

function quotaExtras(m) {
  const parts = [];
  if (isNum(m.billedH)) {
    parts.push('<div class="small muted">' + esc(t("billed")) + ": " + num(m.billedH, 2) + " " + esc(t("h")) + (m.billedFrom ? " · " + esc(m.billedFrom) : "") + "</div>");
  }
  if (isNum(m.gapH)) {
    parts.push('<div class="small muted">' + esc(t("gap")) + ": " + num(m.gapH, 2) + " " + esc(t("h")) + "</div>");
  }
  if (isNum(m.handH)) {
    parts.push('<div class="small muted">' + esc(t("hand")) + ": " + num(m.handH, 2) + " " + esc(t("h")) + (m.handNote ? " · " + esc(m.handNote) : "") + "</div>");
  }
  if (isNum(m.cpuH) && m.cpuH > 0) {
    parts.push('<div class="small muted">' + esc(t("cpu")) + ": " + num(m.cpuH, 2) + " " + esc(t("h")) + "</div>");
  }
  return parts.join("");
}

function resetLine(m) {
  const quota = state.board && state.board.quota;
  if (!quota || !quota.window) return "";
  const reset = quota.window.resetAt;
  const inHours = quota.window.hoursToReset;
  if (!reset && !isNum(inHours)) return "";
  let text = esc(t("reset")) + ": " + (reset ? stamp(reset) : esc(t("unknown")));
  if (isNum(inHours)) text += " · " + esc(t("resetIn")) + " " + num(inHours, 1) + " " + esc(t("h"));
  return '<div class="small muted">' + text + "</div>";
}

function quotaCard(m) {
  const running = m.running ? '<div class="small">' + esc(t("runningNow")) + ": " + L(m.running.title || m.running.runId) + " · " + esc(t("step")) + " " + num(m.running.step, 0) + "</div>"
    : '<div class="small muted">' + esc(t("free")) + "</div>";
  const active = state.accountFilter === m.kaggle ? " is-active" : "";
  const remove = state.isOwner && state.members ? memberRowFor(m.kaggle) : null;
  const removeAllowed = remove && !isOwnAddress(remove.email);
  const removeControl = removeAllowed
    ? '<button type="button" class="btn btn-quiet btn-small' + (state.confirm === "decline:" + m.kaggle ? " is-armed" : "") + '" data-act="decline-account" data-kaggle="' + esc(m.kaggle) + '">' + (state.confirm === "decline:" + m.kaggle ? esc(t("tapAgainRemove")) + " " + L(m.kaggle) : esc(t("decline"))) + "</button>"
    : "";
  return '<div class="card quota-card ' + active + '">' +
    '<div class="row-between"><button type="button" class="linklike" data-act="filter-account" data-account="' + esc(m.kaggle) + '">' + L(m.kaggle) + "</button>" +
    '<span class="chip chip-quiet">' + esc(t("account")) + "</span></div>" +
    quotaBar(m) + quotaNumbers(m) + resetLine(m) + running + quotaExtras(m) + removeControl + "</div>";
}

function isOwnAddress(email) {
  return !!(state.user && state.user.email && email && String(email).toLowerCase() === String(state.user.email).toLowerCase());
}

function memberRowFor(kaggle) {
  const rows = state.members || [];
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].kaggle === kaggle && rows[i].hasKey) return rows[i];
  }
  return null;
}

// ---- provenance ----
// The badge state comes only from the payload: its own read time, and the age it
// reports for that reading. It is never computed from the browser's clock, and a
// reading with no age behind it is "unknown", never "fresh".
const PROV_FRESH_MIN = 20; // spec 8.7: STALE when nothing has moved for 20 minutes or more
const PROV_FRESH_H = 24; // a Kaggle panel reading is a daily snapshot

function provState(readLabel, ageValue, unit) {
  if (!has(readLabel)) return "unknown";
  if (!isNum(ageValue)) return "unknown";
  const limit = unit === "h" ? PROV_FRESH_H : PROV_FRESH_MIN;
  return ageValue >= limit ? "stale" : "fresh";
}

function provBadgeHtml(id, provValue, detailHtml) {
  const label = provValue === "fresh" ? t("provFresh") : provValue === "stale" ? t("provStale") : t("unknown");
  return '<button type="button" class="prov-badge prov-' + provValue + '" data-act="prov-toggle" data-prov="' + esc(id) + '" aria-expanded="false" title="' + esc(t("provTap")) + '">' + esc(label) + "</button>" +
    '<div class="prov-detail" data-prov-detail="' + esc(id) + '" hidden>' + detailHtml + "</div>";
}

function freshnessHtml() {
  const board = state.board;
  const supervisor = (board && board.supervisor) || {};
  const runs = (board && board.runs) || [];
  let newest = null;
  runs.forEach((r) => {
    if (isNum(r.heartbeatAgeMin) && (newest === null || r.heartbeatAgeMin < newest)) newest = r.heartbeatAgeMin;
  });
  const tick = supervisor.lastTickAgeMin;
  const readLabel = board && board.at ? stamp(board.at) : "";
  const prov = provState(readLabel, newest, "min");
  const detail = esc(t("source")) + ": " + esc(t("provBoard")) + " · " + esc(t("readAt")) + ": " + (readLabel || esc(t("notRecorded"))) +
    " · " + esc(t("dataAge")) + ": " + ageText(newest) +
    " · " + esc(t("provTick")) + ": " + ageText(tick);
  return '<section class="freshness card">' +
    '<div class="fresh-row">' +
    '<span class="fresh-label">' + esc(t("supervisorSeen")) + "</span>" +
    '<span class="fresh-value">' + (supervisor.lastTickLocal ? L(supervisor.lastTickLocal) : stamp(supervisor.lastTickAt)) + "</span>" +
    '<span class="muted">' + ageText(tick) + "</span>" +
    provBadgeHtml("board", prov, detail) +
    "</div>" +
    '<div class="fresh-row">' +
    '<span class="fresh-label">' + esc(t("dataAge")) + "</span>" +
    '<span class="fresh-value">' + ageText(newest) + "</span>" +
    "</div>" +
    (state.boardError ? '<div class="banner banner-bad">' + esc(t("boardFailed")) + " " + esc(String(state.boardError).replace(/\.+$/, "")) + ". " + esc(t("lastGood")) + " " + boardReadLabel() + "</div>" : "") +
    "</section>";
}

function smokeMember(runId) {
  const runs = (state.board && state.board.runs) || [];
  for (let i = 0; i < runs.length; i += 1) {
    if (runs[i].runId === runId) return runs[i].member || "";
  }
  return "";
}

function quotaWarnMembers() {
  const warnAt = (state.board && state.board.quota && state.board.quota.warnAt) || [];
  const levels = warnAt.filter(isNum);
  const floor = levels.length ? Math.min.apply(null, levels) : null;
  return quotaMembers().filter((m) => isNum(m.level) && (floor === null ? m.level >= 0.7 : m.level >= floor));
}

function needsYouStripHtml() {
  if (!state.board) return "";
  const items = [];
  ((state.board && state.board.runs) || []).forEach((r) => {
    if (r.chip === "stalled" || r.phase === "failed" || (r.phase === "paused" && r.planIncomplete)) {
      items.push({ html: esc(r.title || r.runId) + " · " + L(r.runId), runId: r.runId, why: r.phaseWhy || t("needsYouWhy") });
    }
  });
  quotaWarnMembers().forEach((m) => {
    items.push({ html: esc(t("quotaWarn")) + " · " + L(m.kaggle) + " " + pct(m.usedPct, 1), runId: "", why: m.usedFrom || "" });
  });
  const queue = (state.board && state.board.queue) || {};
  (queue.entries || []).forEach((e) => {
    if (e.state !== "waiting") {
      items.push({ html: esc(e.title || e.runId) + " · " + L(e.runId), runId: e.runId, why: e.waitingWhy || (t("gateAtAdd") + ": " + ((e.gateAtAdd && e.gateAtAdd.state) || t("unknown"))) });
    }
  });
  const smoke = (state.board && state.board.smoke) || {};
  if (smoke.ready && (smoke.state === "failed" || smoke.state === "stalled")) {
    items.push({ html: esc(t("smokeRun")) + " · " + L(smoke.title || smoke.runId || ""), runId: smoke.runId || "", why: smoke.phaseWhy || "" });
  }
  (state.members || []).filter((m) => !m.approved || m.pending).forEach((m) => {
    items.push({ html: esc(t("joiners")) + " · " + L(m.kaggle || m.email || ""), runId: "", why: m.pendingWhy || "" });
  });
  if (!items.length) return "";
  return '<section class="card needs-card"><div class="row-between"><h2>' + esc(t("opsNeedsYou")) + '</h2>' +
    '<span class="small muted">' + num(items.length, 0) + "</span></div>" +
    items.map((item) => '<div class="needs-row"><span>' + item.html + '</span><span class="small why">' + esc(item.why) + "</span>" +
      (item.runId ? '<button type="button" class="btn btn-quiet btn-small" data-act="open-run" data-run="' + esc(item.runId) + '">' + esc(t("openRun")) + "</button>" : "") +
      "</div>").join("") + "</section>";
}

function quotaWarningsHtml() {
  const warned = quotaMembers().filter((m) => isNum(m.level) && m.level >= 0.7);
  if (!warned.length) return "";
  return '<div class="banner banner-warn">' + esc(t("quotaWarn")) + ": " +
    warned.map((m) => L(m.kaggle) + " " + pct(isNum(m.usedPct) ? m.usedPct : null, 1)).join(" · ") + "</div>";
}

function accountCardsHtml() {
  const members = quotaMembers();
  const cards = members.map(quotaCard).join("");
  const filter = state.accountFilter
    ? '<div class="small">' + esc(t("filterBy")) + ": " + L(state.accountFilter) +
      ' <button type="button" class="btn btn-quiet btn-small" data-act="clear-account">' + esc(t("showEveryAccount")) + "</button></div>"
    : "";
  const joiners = state.isOwner ? joinersHtml() : "";
  return '<section class="card"><div class="row-between"><h2>' + esc(t("accounts")) + "</h2>" +
    '<span class="small muted">' + esc(t("quota")) + (state.board && state.board.quota && isNum(state.board.quota.limitH) ? " · " + num(state.board.quota.limitH, 0) + " " + esc(t("h")) : "") + "</span></div>" +
    filter + '<div class="card-grid">' + cards + "</div>" + joiners + "</section>";
}

function joinersHtml() {
  const rows = (state.members || []).filter((m) => !m.approved || m.pending);
  if (!rows.length) return '<div class="sub-block"><h3>' + esc(t("joiners")) + '</h3><div class="small muted">' + esc(t("noJoiners")) + "</div></div>";
  return '<div class="sub-block"><h3>' + esc(t("joiners")) + "</h3>" + rows.map((m) => {
    const busy = state.memberBusy && state.memberBusy.indexOf(m.email) === 0;
    return '<div class="joiner-row">' +
      '<div><div class="mono">' + L(m.email) + "</div>" +
      '<div class="small">' + esc(t("kaggleUser")) + ": " + L(m.kaggle || "—") + "</div>" +
      '<div class="small muted why">' + probeSentence(m) + "</div></div>" +
      '<div class="joiner-actions">' +
      '<button type="button" class="btn btn-small" data-act="approve" data-email="' + esc(m.email) + '"' + (busy ? " disabled" : "") + ">" + esc(t("approve")) + "</button>" +
      '<button type="button" class="btn btn-quiet btn-small" data-act="decline" data-email="' + esc(m.email) + '"' + (busy ? " disabled" : "") + ">" + esc(t("decline")) + "</button>" +
      "</div></div>";
  }).join("") + "</div>";
}

function probeSentence(m) {
  const probe = m.probe || null;
  if (probe && probe.state === "ok") return t("probeOkSentence") + " " + (probe.at ? L(probe.at) : t("notRecorded"));
  if (probe && probe.state === "running") return t("probeRunning");
  if (probe && probe.state === "failed") return t("probeFailed") + (probe.note ? ": " + probe.note : "");
  if (m.hasKey === false) return t("keyNotSaved");
  return t("notRecorded");
}

function chipOf(run) {
  const chip = run.chip || "waiting";
  const label = run.phaseLabel || run.phase || chip;
  return '<span class="chip chip-' + esc(chip) + '">' + esc(label) + "</span>";
}

function stepText(run) {
  if (isNum(run.step) && isNum(run.targetSteps)) {
    return L(run.step.toLocaleString("en-US") + " / " + run.targetSteps.toLocaleString("en-US"));
  }
  const step = isNum(run.step) ? num(run.step, 0) : esc(t("noStep"));
  const budget = isNum(run.targetSteps) ? num(run.targetSteps, 0) : esc(t("planUnknown"));
  return step + " · " + budget;
}

function bestText(run) {
  return has(run.best) ? L(run.best) : '<span class="muted">' + esc(t("noResult")) + "</span>";
}

function filteredRuns() {
  const runs = (state.board && state.board.runs) || [];
  const needle = state.search.trim().toLowerCase();
  return runs.filter((run) => {
    if (state.chip !== "all" && (run.chip || "") !== state.chip) return false;
    if (state.accountFilter) {
      const label = run.memberLabel || run.member || "unassigned";
      if (label !== state.accountFilter) return false;
    }
    if (needle) {
      const hay = ((run.title || "") + " " + (run.runId || "") + " " + (run.memberLabel || "")).toLowerCase();
      if (hay.indexOf(needle) < 0) return false;
    }
    return true;
  }).sort((a, b) => {
    if (state.sort === "best") {
      const av = isNum(a.bestNum) ? a.bestNum : null;
      const bv = isNum(b.bestNum) ? b.bestNum : null;
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      return bv - av;
    }
    if (state.sort === "name") {
      return String(a.title || a.runId || "").localeCompare(String(b.title || b.runId || ""));
    }
    const at = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    const bt = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    return bt - at;
  });
}

function specsWithoutRecords() {
  const runs = (state.board && state.board.runs) || [];
  const have = {};
  runs.forEach((r) => { have[r.runId] = true; });
  return specList().filter((spec) => !have[spec.runId]);
}

function chipCounts() {
  const runs = (state.board && state.board.runs) || [];
  const counts = { all: runs.length };
  ["running", "waiting", "paused", "done", "stalled"].forEach((k) => { counts[k] = 0; });
  runs.forEach((r) => {
    const chip = r.chip || "waiting";
    counts[chip] = (counts[chip] || 0) + 1;
  });
  return counts;
}

function runsToolbarHtml() {
  const counts = chipCounts();
  const chips = ["all", "running", "waiting", "paused", "done", "stalled"].map((key) =>
    '<button type="button" class="chip chip-btn chip-' + esc(key) + (state.chip === key ? " is-active" : "") + '" data-act="chip" data-chip="' + esc(key) + '">' +
    esc(t(key)) + " " + num(counts[key] || 0, 0) + "</button>").join("");
  const smokeRun = state.board && state.board.smoke && state.board.smoke.ready ? state.board.smoke : null;
  const smokeWho = smokeRun ? smokeMember(smokeRun.runId) : "";
  const smoke = smokeRun
    ? '<button type="button" class="btn btn-quiet btn-small' + (state.smokeArmed ? " is-armed" : "") + '" data-act="smoke"' + (state.smokeBusy ? " disabled" : "") + ">" + esc(state.smokeBusy ? t("starting") : (state.smokeArmed ? t("tapAgainSmoke") : t("smokeRun"))) + "</button>" +
      (state.smokeArmed ? '<div class="small why">' + esc(t("smokeWillRun")) + " " + L(smokeRun.runId) + (smokeWho ? " · " + L(smokeWho) : "") + "</div>" : "")
    : "";
  const recordLine = '<div class="small muted">' + num((state.board && state.board.runs ? state.board.runs.length : 0), 0) + " " + esc(t("runsWithRecords")) +
    " · " + num(specList().length, 0) + " " + esc(t("specsWord")) + " " + esc(t("inStore")) + (rawSpecCount() !== specList().length ? " (" + num(rawSpecCount(), 0) + " " + esc(t("includingDuplicates")) + ")" : "") + " · " + esc(t("readAt")) + ": " + boardReadLabel() + "</div>";
  return recordLine + '<div class="toolbar">' +
    '<input class="input" type="search" data-field="search" data-focus="search" placeholder="' + esc(t("searchRuns")) + '" value="' + esc(state.search) + '" aria-label="' + esc(t("searchRuns")) + '">' +
    '<div class="chips">' + chips + "</div>" +
    '<label class="select-label">' + esc(t("sortNewest")) +
    '<select class="input" data-field="sort" data-focus="sort" aria-label="' + esc(t("sortNewest")) + '">' +
    ["newest", "best", "name"].map((s) => '<option value="' + s + '"' + (state.sort === s ? " selected" : "") + ">" + esc(t("sort" + s.charAt(0).toUpperCase() + s.slice(1))) + "</option>").join("") +
    "</select></label>" + smoke + "</div>";
}

function runRowHtml(run) {
  const open = state.openRunId === run.runId;
  const account = run.memberLabel || run.member || "unassigned";
  return '<div class="run-row' + (open ? " is-open" : "") + '">' +
    '<button type="button" class="run-head" data-act="open-run" data-run="' + esc(run.runId) + '" aria-expanded="' + (open ? "true" : "false") + '">' +
    '<span class="run-title">' + esc(run.title || run.runId) + '<span class="run-id">' + L(run.runId) + "</span></span>" +
    chipOf(run) +
    '<span class="run-account">' + L(account) + "</span>" +
    '<span class="run-step">' + stepText(run) + "</span>" +
    '<span class="run-best">' + bestText(run) + "</span>" +
    '<span class="run-age muted">' + ageText(run.heartbeatAgeMin) + "</span>" +
    "</button>" +
    (open ? runDetailHtml(run) : "") +
    "</div>";
}

function sparkline(points) {
  const pts = (points || []).filter((p) => p && p[0] && isNum(p[1]));
  if (!pts.length) return '<div class="small muted">' + esc(t("chartEmpty")) + "</div>";
  const times = pts.map((p) => Date.parse(p[0])).filter((t) => !Number.isNaN(t));
  let maxStep = 0;
  pts.forEach((p) => { if (p[1] > maxStep) maxStep = p[1]; });
  if (!maxStep) maxStep = 1;
  const t0 = times.length ? Math.min.apply(null, times) : 0;
  const t1 = times.length ? Math.max.apply(null, times) : 0;
  const span = t1 > t0 ? t1 - t0 : 1;
  const coords = pts.map((p) => {
    const t = Date.parse(p[0]);
    const x = times.length && !Number.isNaN(t) ? ((t - t0) / span) * 100 : 0;
    const y = 40 - (p[1] / maxStep) * 38;
    return x.toFixed(2) + "," + y.toFixed(2);
  }).join(" ");
  const from = times.length ? stamp(new Date(t0).toISOString()) : "";
  const to = times.length ? stamp(new Date(t1).toISOString()) : "";
  return '<svg class="spark" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="' + esc(t("chart")) + '">' +
    '<polyline class="spark-line" points="' + coords + '" fill="none" stroke-width="1.4" vector-effect="non-scaling-stroke"></polyline></svg>' +
    '<div class="spark-axis small muted"><span>' + from + "</span><span>" + esc(t("chartPeak")) + " " + num(maxStep, 0) + "</span><span>" + to + "</span></div>";
}

function historyTable(run) {
  const rows = run.history || [];
  if (!rows.length) return "";
  const head = '<tr><th>' + esc(t("epoch")) + "</th><th>" + esc(t("step")) + "</th><th>" + esc(t("trainLoss")) + "</th><th>" + esc(t("valLoss")) + "</th><th>" + esc(t("top1")) + "</th><th>" + esc(t("top5")) + "</th><th>" + esc(t("started")) + "</th></tr>";
  const body = rows.map((h) => "<tr>" +
    "<td>" + num(h.epoch, 0) + "</td>" +
    "<td>" + (isNum(h.step) ? num(h.step, 0) : '<span class="muted">' + esc(t("missing")) + "</span>") + "</td>" +
    "<td>" + (isNum(h.train_loss) ? num(h.train_loss, 4) : '<span class="muted">' + esc(t("missing")) + "</span>") + "</td>" +
    "<td>" + (isNum(h.val_loss) ? num(h.val_loss, 4) : '<span class="muted">' + esc(t("missing")) + "</span>") + "</td>" +
    "<td>" + (isNum(h.top1) ? pct(h.top1 * 100, 2) : '<span class="muted">' + esc(t("missing")) + "</span>") + "</td>" +
    "<td>" + (isNum(h.top5) ? pct(h.top5 * 100, 2) : '<span class="muted">' + esc(t("missing")) + "</span>") + "</td>" +
    "<td>" + (h.at ? stamp(h.at) : '<span class="muted">' + esc(t("missing")) + "</span>") + "</td></tr>").join("");
  return '<div class="sub-block"><h3>' + esc(t("history")) + '</h3><div class="table-scroll"><table class="table">' + head + body + "</table></div></div>";
}

function sessionsTable(run) {
  const rows = run.sessions || [];
  if (!rows.length) return "";
  const head = '<tr><th>' + esc(t("session")) + "</th><th>" + esc(t("state")) + "</th><th>" + esc(t("step")) + "</th><th>" + esc(t("account")) + "</th><th>" + esc(t("started")) + "</th><th>" + esc(t("minutes")) + "</th><th>" + esc(t("resumed")) + "</th></tr>";
  const body = rows.map((s) => "<tr>" +
    "<td>" + L(s.session || "—") + "</td>" +
    "<td>" + esc(s.state || t("unknown")) + "</td>" +
    "<td>" + (isNum(s.step) ? num(s.step, 0) : '<span class="muted">' + esc(t("noStep")) + "</span>") + "</td>" +
    "<td>" + L(s.memberLabel || s.member || "unassigned") + "</td>" +
    "<td>" + (s.at ? stamp(s.at) : '<span class="muted">' + esc(t("notRecorded")) + "</span>") + "</td>" +
    "<td>" + (isNum(s.minutes) ? num(s.minutes, 0) : '<span class="muted">' + esc(t("notRecorded")) + "</span>") + "</td>" +
    "<td>" + esc(s.resumed ? t("yes") : t("no")) + "</td></tr>").join("");
  return '<div class="sub-block"><h3>' + esc(t("sessions")) + '</h3><div class="table-scroll"><table class="table">' + head + body + "</table></div></div>";
}

function runDetailHtml(run) {
  const detail = state.runDetail && state.runDetail.runId === run.runId ? state.runDetail : null;
  if (state.runLoading) return '<div class="run-detail"><div class="small muted">' + esc(t("loadingRun")) + "</div></div>";
  if (state.runDetailError) {
    return '<div class="run-detail"><div class="banner banner-bad">' + esc(t("runFailed")) + ": " + esc(errText(state.runDetailError)) +
      ' <button type="button" class="btn btn-quiet btn-small" data-act="open-run" data-run="' + esc(run.runId) + '">' + esc(t("retry")) + "</button></div></div>";
  }
  const full = detail || run;
  return '<div class="run-detail">' +
    '<div class="small muted why">' + esc(full.phaseWhy || "") + "</div>" +
    '<div class="small muted">' + esc(t("readAt")) + ": " + boardReadLabel() + "</div>" +
    '<div class="meta-grid">' +
    '<div><span class="meta-label">' + esc(t("targetSteps")) + "</span>" + (isNum(full.targetSteps) ? num(full.targetSteps, 0) : '<span class="muted">' + esc(t("planUnknown")) + "</span>") + "</div>" +
    '<div><span class="meta-label">' + esc(t("epochs")) + "</span>" + (isNum(full.epochs) ? num(full.epochs, 0) : '<span class="muted">' + esc(t("notRecorded")) + "</span>") + "</div>" +
    '<div><span class="meta-label">' + esc(t("stepsLost")) + "</span>" + (isNum(full.stepsLost) ? num(full.stepsLost, 0) : '<span class="muted">' + esc(t("notRecorded")) + "</span>") + "</div>" +
    '<div><span class="meta-label">' + esc(t("exitCode")) + "</span>" + (isNum(full.exitCode) ? num(full.exitCode, 0) : '<span class="muted">' + esc(t("notRecorded")) + "</span>") + "</div>" +
    '<div><span class="meta-label">' + esc(t("lastMoved")) + "</span>" + (full.lastMovedLocal ? L(full.lastMovedLocal) : stamp(full.updatedAt)) + "</div>" +
    '<div><span class="meta-label">' + esc(t("dispatchedAt")) + "</span>" + stamp(full.dispatchedAt) + "</div>" +
    '<div><span class="meta-label">' + esc(t("bestStep")) + "</span>" + (full.bestStep ? (esc(t("step")) + " " + num(full.bestStep.step, 0) + " · " + esc(t("epoch")) + " " + num(full.bestStep.epoch, 0)) : '<span class="muted">' + esc(t("notRecorded")) + "</span>") + "</div>" +
    "</div>" +
    '<div class="sub-block"><h3>' + esc(t("chart")) + "</h3>" + sparkline(full.points) + "</div>" +
    sessionsTable(full) + historyTable(full) +
    '<div class="row-actions"><button type="button" class="btn btn-small" data-act="start-for" data-run="' + esc(run.runId) + '">' + esc(t("startPanelTitle")) + "</button></div>" +
    "</div>";
}

// ---- start ----

function specList() {
  const specs = (state.board && state.board.specs) || [];
  const seen = {};
  return specs.filter((spec) => {
    if (!spec || !spec.runId) return false;
    if (seen[spec.runId]) return false;
    seen[spec.runId] = true;
    return true;
  });
}

function rawSpecCount() {
  return ((state.board && state.board.specs) || []).length;
}

function startHtml() {
  const specs = specList();
  if (!state.board) {
    return '<section class="card"><h2>' + esc(t("startPanelTitle")) + '</h2><div class="small muted">' + esc(t("readingBoard")) + "</div></section>";
  }
  if (!specs.length) {
    return '<section class="card"><h2>' + esc(t("startPanelTitle")) + '</h2><div class="small muted">' + esc(t("noSpecs")) + "</div></section>";
  }
  const chosen = state.startRunId || specs[0].runId;
  const options = specs.map((s) => '<option value="' + esc(s.runId) + '"' + (s.runId === chosen ? " selected" : "") + ">" + esc(s.title || s.runId) + " · " + L(s.runId) + "</option>").join("");
  return '<section class="card"><h2>' + esc(t("startPanelTitle")) + "</h2>" +
    '<label class="field-label">' + esc(t("runSpec")) +
    '<select class="input" data-field="startRun" data-focus="startRun" aria-label="' + esc(t("runSpec")) + '">' + options + "</select></label>" +
    '<div class="row-actions"><button type="button" class="btn" data-act="load-pick"' + (state.pickLoading ? " disabled" : "") + ">" + esc(state.pickLoading ? t("readingGate") : t("checkGate")) + "</button></div>" +
    gateHtml() + candidatesHtml() + startActionsHtml() + "</section>";
}

function gateHtml() {
  if (state.pickError) {
    return '<div class="banner banner-bad">' + esc(t("gateFailed")) + ": " + esc(errText(state.pickError)) +
      ' <button type="button" class="btn btn-quiet btn-small" data-act="load-pick">' + esc(t("retry")) + "</button></div>";
  }
  if (!state.pick) return '<div class="small muted">' + esc(t("gateNotRead")) + "</div>";
  const gate = state.pick.gate || {};
  const smoke = gate.smoke || null;
  return '<div class="gate-block">' +
    '<div class="row-between"><h3>' + esc(t("gate")) + '</h3><span class="chip chip-' + esc(gate.state || "waiting") + '">' + esc(gate.state || t("unknown")) + "</span></div>" +
    '<div class="why">' + esc(gate.why || "") + "</div>" +
    (smoke ? '<div class="small muted">' + esc(t("run")) + ": " + L(smoke.runId) + " · " + esc(smoke.phaseLabel || smoke.phase || "") +
      " · " + esc(t("step")) + " " + num(smoke.step, 0) + " / " + num(smoke.needStep, 0) + "</div>" : "") +
    "</div>";
}

function candidateNumbers(c) {
  const n = c.numbers || {};
  const parts = [];
  if (isNum(n.usedH)) parts.push(esc(t("used")) + " " + num(n.usedH, 2) + " " + esc(t("h")));
  if (isNum(n.hoursLeft)) parts.push(esc(t("left")) + " " + num(n.hoursLeft, 2) + " " + esc(t("h")));
  if (n.usedFrom) parts.push(esc(n.usedFrom));
  if (n.panelReadAtLocal) parts.push(L(n.panelReadAtLocal));
  if (isNum(n.stepsPerMin)) parts.push(num(n.stepsPerMin, 1) + " " + esc(t("step")) + "/" + esc(t("min")));
  if (n.running) parts.push(esc(t("busy")));
  return parts.length ? '<div class="small muted">' + parts.join(" · ") + "</div>" : "";
}

function candidatesHtml() {
  if (!state.pick) return "";
  const pick = state.pick.pick || {};
  const candidates = pick.candidates || [];
  const needH = isNum(pick.needH) ? num(pick.needH, 2) + " " + esc(t("h")) : esc(t("unknown"));
  const header = '<div class="pick-head"><div><span class="meta-label">' + esc(t("needHours")) + "</span>" + needH + "</div>" +
    '<div><span class="meta-label">' + esc(t("recommended")) + "</span>" + (pick.recommended ? L(pick.recommended.label || pick.recommended.kaggle) : '<span class="muted">' + esc(t("noRecommendation")) + "</span>") + "</div>" +
    (pick.note ? '<div class="small muted why">' + esc(pick.note) + "</div>" : "") + "</div>";
  if (!candidates.length) return header + '<div class="small muted">' + esc(t("noRecommendation")) + "</div>";
  const cards = candidates.map((c) => {
    const selected = state.chosenAccount === c.kaggle;
    const disabled = !c.eligible;
    return '<label class="candidate' + (selected ? " is-selected" : "") + (disabled ? " is-disabled" : "") + '">' +
      '<input type="radio" name="account" value="' + esc(c.kaggle) + '" data-act="choose-account" data-account="' + esc(c.kaggle) + '"' +
      (selected ? " checked" : "") + (disabled ? " disabled" : "") + ">" +
      '<span class="candidate-body"><span class="candidate-name">' + L(c.label || c.kaggle) + "</span>" +
      (c.why && c.why.length ? '<span class="small why">' + c.why.map((w) => esc(w)).join(" ") + "</span>" : "") +
      (c.blockers && c.blockers.length ? '<span class="small blocker">' + c.blockers.map((b) => esc(b)).join(" ") + "</span>" : "") +
      candidateNumbers(c) + "</span></label>";
  }).join("");
  return header + '<div class="candidates">' + cards + "</div>";
}

function startActionsHtml() {
  if (!state.pick) return "";
  const gate = state.pick.gate || {};
  const pick = state.pick.pick || {};
  const eligible = (pick.candidates || []).filter((c) => c.eligible);
  const overrideAllowed = gate.state !== "pass" && gate.state !== "self" && gate.state !== "fail";
  const account = state.chosenAccount || (pick.recommended ? pick.recommended.kaggle : "");
  const armedLabel = state.startArmed
    ? t("tapAgainStart") + " " + L(state.startRunId) + " → " + L(account || "—")
    : t("startOn") + " " + L(account || "—");
  const disabled = !eligible.length || !account || state.startBusy;
  return '<div class="start-actions">' +
    (overrideAllowed ? '<label class="check"><input type="checkbox" data-field="override" data-focus="override"' + (state.override ? " checked" : "") + "> " + esc(t("startAnyway")) + "</label>" : "") +
    (state.startResult ? '<div class="banner banner-ok">' + esc(t("startedOk")) + ": " + esc(t("kernel")) + " " + L(state.startResult.kernel || "—") +
      " · " + esc(t("account")) + " " + L(state.startResult.member || "—") + (state.startResult.gateBypassed ? " · " + esc(t("gateBypassed")) : "") + "</div>" : "") +
    (state.startError ? '<div class="banner banner-bad">' + esc(t("startFailed")) + ": " + esc(errText(state.startError)) + "</div>" : "") +
    '<button type="button" class="btn btn-primary' + (state.startArmed ? " is-armed" : "") + '" data-act="start-run"' + (disabled ? " disabled" : "") + ">" +
    (state.startBusy ? esc(t("starting")) : armedLabel) + "</button></div>";
}

async function loadPick() {
  const runId = state.startRunId || (specList()[0] && specList()[0].runId);
  if (!runId) return;
  state.pickLoading = true;
  state.pickError = "";
  state.startResult = null;
  state.startError = "";
  state.startArmed = false;
  render();
  try {
    const res = await callEndpoint({ action: "pick", runId: runId });
    if (state.startRunId !== runId) { state.pickLoading = false; return; }
    if (res && res.ok) {
      state.pick = { gate: res.gate, pick: res.pick, runId: res.runId };
      const pick = res.pick || {};
      state.chosenAccount = pick.recommended ? pick.recommended.kaggle : "";
    } else {
      state.pick = null;
      state.pickError = fail(res, null);
    }
  } catch (err) {
    state.pickError = fail(null, err);
  }
  state.pickLoading = false;
  render();
}

async function doStart() {
  const runId = state.startRunId || (specList()[0] && specList()[0].runId);
  const account = state.chosenAccount;
  if (!runId || !account) return;
  if (!state.startArmed) {
    state.startArmed = true;
    render();
    return;
  }
  state.startBusy = true;
  state.startError = "";
  render();
  try {
    const res = await callEndpoint({ action: "dispatch", runId: runId, member: account, gateBypass: !!state.override });
    if (res && res.ok) state.startResult = res;
    else state.startError = fail(res, null);
  } catch (err) {
    state.startError = fail(null, err);
  }
  state.startBusy = false;
  state.startArmed = false;
  render();
  loadBoard(false);
}

async function runSmoke() {
  const smoke = state.board && state.board.smoke;
  if (!smoke || !smoke.ready) { toast(t("smokeNone")); return; }
  const member = smokeMember(smoke.runId);
  if (!member) { toast(t("smokeNoAccount")); return; }
  if (!state.smokeArmed) { state.smokeArmed = true; render(); return; }
  state.smokeArmed = false;
  state.smokeBusy = true;
  render();
  try {
    const res = await callEndpoint({ action: "dispatch", runId: smoke.runId, member: member, gateBypass: true });
    if (res && res.ok) toast(t("startedOk") + ": " + (res.kernel || ""));
    else toast(errorText(res, null));
  } catch (err) {
    toast(errorText(null, err));
  }
  state.smokeBusy = false;
  render();
  loadBoard(false);
}

// ---- queue ----

function nightText(night) {
  if (!night) return esc(t("notRecorded"));
  if (state.lang !== "ar") return esc(night.text || "");
  const start = isNum(night.startHour) ? String(night.startHour).padStart(2, "0") + ":00" : "?";
  const end = isNum(night.endHour) ? String(night.endHour).padStart(2, "0") + ":00" : "?";
  return esc(t("nightWindowText")) + " " + L(start + "–" + end) + (night.tz ? " · " + L(night.tz) : "");
}

function queueView() {
  return (state.board && state.board.queue) || null;
}

function queueHtml() {
  const queue = queueView();
  if (!state.board) return '<section class="card"><h2>' + esc(t("queuePanel")) + '</h2><div class="small muted">' + esc(t("readingRunList")) + "</div></section>";
  const head = queue ? '<div class="queue-head">' +
    '<div class="small">' + esc(t("nightWindow")) + ": " + nightText(queue.night) + "</div>" +
    '<div class="small muted">' + esc(t("freeAccounts")) + ": " + ((queue.freeAccounts || []).length ? (queue.freeAccounts || []).map((k) => L(k)).join(" · ") : esc(t("unknown"))) + "</div>" +
    '<div class="small muted">' + esc(t("waiting")) + ": " + num(queue.waiting, 0) + " · " + esc(t("longRun")) + ": " + (isNum(queue.longRunH) ? num(queue.longRunH, 1) + " " + esc(t("h")) : esc(t("unknown"))) + " · " + (queue.checkedAt ? esc(t("checkedAt")) + ": " + stamp(queue.checkedAt) : esc(t("readAt")) + ": " + boardReadLabel()) + "</div>" +
    "</div>" : "";
  const specs = specList();
  const form = specs.length ? queueFormHtml(specs) : '<div class="small muted">' + esc(t("noSpecs")) + "</div>";
  const entries = (queue && queue.entries) || [];
  const list = entries.length ? entries.map(queueEntryHtml).join("") : '<div class="small muted">' + esc(t("queueEmpty")) + "</div>";
  return '<section class="card"><h2>' + esc(t("queueFormTitle")) + "</h2>" + head + form +
    '<div class="sub-block"><h3>' + esc(t("queuePanel")) + "</h3>" + list + "</div></section>";
}

function queueFormHtml(specs) {
  const form = state.queueForm;
  const options = specs.map((s) => '<option value="' + esc(s.runId) + '"' + (form.runId === s.runId ? " selected" : "") + ">" + esc(s.title || s.runId) + " · " + L(s.runId) + "</option>").join("");
  const accounts = ["auto"].concat(accountLabels());
  const accountOptions = accounts.map((a) => '<option value="' + esc(a) + '"' + (form.want === a ? " selected" : "") + ">" + (a === "auto" ? esc(t("auto")) : L(a)) + "</option>").join("");
  const summary = esc(t("queueWillQueue")) + ": " + L(form.runId || "—") + " · " + esc(t("wantAccount")) + " " + (form.want === "auto" ? esc(t("auto")) : L(form.want)) + " · " + esc(t("priority")) + " " + esc(t("priority_" + form.priority));
  return '<div class="queue-form">' +
    '<label class="field-label">' + esc(t("runSpec")) + '<select class="input" data-field="queueRun" data-focus="queueRun" aria-label="' + esc(t("runSpec")) + '">' + options + "</select></label>" +
    '<label class="field-label">' + esc(t("priority")) + '<select class="input" data-field="queuePriority" data-focus="queuePriority" aria-label="' + esc(t("priority")) + '">' +
    ["low", "normal", "high"].map((p) => '<option value="' + p + '"' + (form.priority === p ? " selected" : "") + ">" + esc(t("priority_" + p)) + "</option>").join("") + "</select></label>" +
    '<label class="field-label">' + esc(t("wantAccount")) + '<select class="input" data-field="queueWant" data-focus="queueWant" aria-label="' + esc(t("wantAccount")) + '">' + accountOptions + "</select></label>" +
    '<label class="field-label">' + esc(t("deadline")) + '<input class="input" type="date" data-field="queueDeadline" data-focus="queueDeadline" value="' + esc(form.deadline) + '" aria-label="' + esc(t("deadline")) + '"></label>' +
    '<label class="field-label">' + esc(t("note")) + '<input class="input" type="text" maxlength="200" data-field="queueNote" data-focus="queueNote" value="' + esc(form.note) + '" aria-label="' + esc(t("note")) + '"></label>' +
    '<label class="check"><input type="checkbox" data-field="queueAnytime" data-focus="queueAnytime"' + (form.startAnytime ? " checked" : "") + "> " + esc(t("startAnytime")) + "</label>" +
    (state.queueMsg ? '<div class="banner banner-ok">' + esc(state.queueMsg) + "</div>" : "") +
    (state.queueError ? '<div class="banner banner-bad">' + esc(errText(state.queueError)) + "</div>" : "") +
    (state.queueArmed ? '<div class="small muted">' + summary + "</div>" : "") +
    '<button type="button" class="btn btn-primary' + (state.queueArmed ? " is-armed" : "") + '" data-act="queue-save"' + (state.queueBusy ? " disabled" : "") + ">" +
    esc(state.queueBusy ? t("readingMore") : (state.queueArmed ? t("confirmQueue") : t("reviewQueue"))) + "</button></div>";
}

function queueEntryHtml(entry) {
  const gate = entry.gateAtAdd && entry.gateAtAdd.state ? entry.gateAtAdd.state : t("unknown");
  return '<div class="queue-entry">' +
    '<div class="row-between"><span class="queue-title">' + esc(entry.title || entry.runId) + " · " + L(entry.runId) + "</span>" +
    (isNum(entry.position) ? '<span class="chip chip-waiting">' + esc(t("position")) + " " + num(entry.position, 0) + "</span>" : '<span class="chip chip-quiet">' + esc(entry.state || "") + "</span>") + "</div>" +
    '<div class="small">' + esc(t("priority")) + ": " + esc(entry.priority || t("normal")) + " · " + esc(t("wantAccount")) + ": " + (entry.want === "auto" ? esc(t("auto")) : L(entry.want)) +
    (entry.deadline ? " · " + esc(t("deadline")) + ": " + stamp(entry.deadline) : "") + " · " + esc(t("gateAtAdd")) + ": " + esc(gate) + "</div>" +
    (entry.waitingWhy ? '<div class="small why">' + esc(entry.waitingWhy) + "</div>" : "") +
    (entry.note ? '<div class="small muted">' + esc(entry.note) + "</div>" : "") +
    (entry.state === "waiting" && state.isOwner ? '<div class="row-actions"><button type="button" class="btn btn-quiet btn-small" data-act="queue-cancel" data-id="' + esc(entry.id) + '">' + esc(t("cancel")) + "</button></div>" : "") +
    "</div>";
}

async function saveQueue() {
  if (!state.queueArmed) {
    state.queueArmed = true;
    state.queueMsg = "";
    state.queueError = "";
    render();
    return;
  }
  const form = state.queueForm;
  if (!form.runId) { state.queueError = { code: "required" }; state.queueArmed = false; render(); return; }
  state.queueBusy = true;
  state.queueError = "";
  render();
  try {
    const body = { action: "queueadd", runId: form.runId, want: form.want || "auto", priority: form.priority || "normal", note: (form.note || "").slice(0, 200), startAnytime: !!form.startAnytime };
    if (form.deadline) {
      const when = new Date(form.deadline);
      if (Number.isNaN(when.getTime())) { state.queueError = { code: "deadlineInvalid" }; state.queueBusy = false; state.queueArmed = false; render(); return; }
      body.deadline = form.deadline;
    } else {
      body.deadline = null;
    }
    const res = await callEndpoint(body);
    if (res && res.ok) {
      state.queueMsg = t("queued") + (res.gate && res.gate.state && res.gate.state !== "pass" ? " · " + esc(t("gate")) + ": " + res.gate.state : "");
      state.queueForm.note = "";
    } else {
      state.queueError = fail(res, null);
    }
  } catch (err) {
    state.queueError = fail(null, err);
  }
  state.queueBusy = false;
  state.queueArmed = false;
  render();
  loadBoard(false);
}

async function cancelQueue(id) {
  try {
    const res = await callEndpoint({ action: "queuecancel", id: id });
    if (res && res.ok) toast(t("cancel") + ": " + (res.entry && res.entry.state ? res.entry.state : ""));
    else toast(errorText(res, null));
  } catch (err) {
    toast(errorText(null, err));
  }
  loadBoard(false);
}

// ---- auto-resume ----

function resumeSettings() {
  const fromBoard = state.board && state.board.resume && state.board.resume.settings;
  return state.resumeDraft || fromBoard || null;
}

function resumeLog() {
  return (state.board && state.board.resume && state.board.resume.log) || [];
}

function resumeHtml() {
  const settings = resumeSettings();
  if (!settings) return '<section class="card"><h2>' + esc(t("resumePanel")) + '</h2><div class="small muted">' + esc(t("readingBoard")) + "</div></section>";
  const savedSettings = (state.board && state.board.resume && state.board.resume.settings) || null;
  const savedMode = savedSettings ? savedSettings.mode : null;
  const modes = ["off", "suggest", "auto"].map((mode) =>
    '<button type="button" class="mode-btn' + (savedMode === mode ? " is-active" : "") + '" data-act="resume-mode" data-mode="' + mode + '">' + esc(t("mode" + mode.charAt(0).toUpperCase() + mode.slice(1))) + "</button>").join("");
  const log = resumeLog();
  const logRows = log.length ? log.map((row) => "<tr><td>" + L(row.runId) + "</td><td>" + num(row.attempts, 0) + "</td><td>" + (row.lastAt ? stamp(row.lastAt) : '<span class="muted">' + esc(t("notRecorded")) + "</span>") + "</td><td>" + esc(row.lastWhy || "") + "</td><td>" + L(row.lastMember || "—") + "</td><td>" + esc(row.lastMode || "") + "</td></tr>").join("") : "";
  return '<section class="card"><h2>' + esc(t("resumePanel")) + "</h2>" +
    '<div class="modes">' + modes + "</div>" +
    (state.resumeDraft && savedMode && state.resumeDraft.mode !== savedMode ? '<div class="small why">' + esc(t("unsaved")) + ": " + esc(t("mode" + state.resumeDraft.mode.charAt(0).toUpperCase() + state.resumeDraft.mode.slice(1))) + "</div>" : "") +
    '<div class="why">' + esc(t("mode" + settings.mode.charAt(0).toUpperCase() + settings.mode.slice(1) + "Why")) + "</div>" +
    '<div class="resume-caps">' +
    '<label class="field-label">' + esc(t("maxPerDay")) + '<input class="input" type="number" min="0" max="10" data-field="maxPerDay" data-focus="maxPerDay" value="' + esc(settings.maxPerDay) + '" aria-label="' + esc(t("maxPerDay")) + '"></label>' +
    '<label class="field-label">' + esc(t("minQuota")) + '<input class="input" type="number" step="0.5" min="0" data-field="minQuotaH" data-focus="minQuotaH" value="' + esc(settings.minQuotaH) + '" aria-label="' + esc(t("minQuota")) + '"></label>' +
    '<label class="check"><input type="checkbox" data-field="startAnytime" data-focus="startAnytime"' + (settings.startAnytime ? " checked" : "") + "> " + esc(t("startAnytime")) + "</label>" +
    "</div>" +
    (state.resumeMsg ? '<div class="banner banner-ok">' + esc(state.resumeMsg) + "</div>" : "") +
    (state.resumeError ? '<div class="banner banner-bad">' + esc(errText(state.resumeError)) + "</div>" : "") +
    '<div class="row-actions"><button type="button" class="btn" data-act="resume-save"' + (state.resumeBusy ? " disabled" : "") + ">" + esc(state.resumeBusy ? t("readingMore") : t("save")) + "</button></div>" +
    '<div class="sub-block"><h3>' + esc(t("attempts")) + "</h3>" +
    (logRows ? '<div class="table-scroll"><table class="table"><tr><th>' + esc(t("run")) + "</th><th>" + esc(t("attemptsWord")) + "</th><th>" + esc(t("lastMoved")) + "</th><th>" + esc(t("reason")) + "</th><th>" + esc(t("account")) + "</th><th>" + esc(t("mode")) + "</th></tr>" + logRows + "</table></div>"
      : '<div class="small muted">' + esc(t("noAttempts")) + "</div>") + "</div></section>";
}

async function saveResume() {
  const settings = resumeSettings();
  if (!settings) return;
  state.resumeBusy = true;
  state.resumeMsg = "";
  state.resumeError = "";
  render();
  try {
    const capNum = (v) => (v === "" || v === null || v === undefined) ? null : Number(v);
    const set = { mode: settings.mode, maxPerDay: capNum(settings.maxPerDay), minQuotaH: capNum(settings.minQuotaH), startAnytime: !!settings.startAnytime };
    const res = await callEndpoint({ action: "autoresume", set: set });
    if (res && res.ok) {
      state.resumeMsg = t("saved");
      state.resumeDraft = Object.assign({}, res.settings);
    } else {
      state.resumeError = fail(res, null);
      state.resumeDraft = null;
    }
  } catch (err) {
    state.resumeError = fail(null, err);
    state.resumeDraft = null;
  }
  state.resumeBusy = false;
  render();
}

// ---- operations ----

function needsYouRuns() {
  const runs = (state.board && state.board.runs) || [];
  return runs.filter((r) => r.chip === "stalled" || r.phase === "failed" || (r.phase === "paused" && r.planIncomplete));
}

function eventsList() {
  const runs = (state.board && state.board.runs) || [];
  const events = [];
  runs.forEach((run) => {
    (run.sessions || []).forEach((s) => {
      if (!s.at) return;
      events.push({ at: s.at, runId: run.runId, text: (s.session || "") + " · " + (s.state || "") + " · " + t("step") + " " + (isNum(s.step) ? s.step : t("noStep")) });
    });
  });
  events.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  return events.slice(0, 20);
}

function accountsTableHtml() {
  const rows = quotaMembers();
  if (!rows.length) return '<div class="small muted">' + esc(t("unknown")) + "</div>";
  const head = '<tr><th>' + esc(t("account")) + "</th><th>" + esc(t("used")) + "</th><th>" + esc(t("left")) + "</th><th>" + esc(t("source")) + "</th><th>" + esc(t("runningNow")) + "</th><th>" + esc(t("keySaved")) + "</th></tr>";
  const body = rows.map((m) => {
    const member = memberRowFor(m.kaggle);
    const readAt = quotaReadTime(m);
    const used = m.measured && readAt && isNum(m.usedH) ? num(m.usedH, 2) + " " + esc(t("h")) : '<span class="muted">' + esc(t("notCounted")) + "</span>";
    const left = m.measured && readAt && isNum(m.hoursLeft) ? num(m.hoursLeft, 2) + " " + esc(t("h")) : '<span class="muted">' + esc(t("notCounted")) + "</span>";
    return "<tr><td data-label=\"" + esc(t("account")) + "\">" + L(m.kaggle) + "</td>" +
      "<td data-label=\"" + esc(t("used")) + "\">" + used + "</td>" +
      "<td data-label=\"" + esc(t("left")) + "\">" + left + "</td>" +
      "<td data-label=\"" + esc(t("source")) + "\">" + esc(m.usedFrom || t("notRecorded")) + (readAt ? " · " + readAt : "") + "</td>" +
      "<td data-label=\"" + esc(t("runningNow")) + "\">" + (m.running ? L(m.running.title || m.running.runId) : '<span class="muted">' + esc(t("free")) + "</span>") + "</td>" +
      "<td data-label=\"" + esc(t("keySaved")) + "\">" + (member ? esc(t("keySaved")) : esc(t("keyNotSaved"))) + "</td></tr>";
  }).join("");
  return '<div class="table-scroll"><table class="table">' + head + body + "</table></div>";
}

function supervisorHtml() {
  const sup = (state.board && state.board.supervisor) || {};
  const smoke = (state.board && state.board.smoke) || {};
  return '<div class="meta-grid">' +
    '<div><span class="meta-label">' + esc(t("lastTick")) + "</span>" + (sup.lastTickLocal ? L(sup.lastTickLocal) : stamp(sup.lastTickAt)) + "</div>" +
    '<div><span class="meta-label">' + esc(t("heartbeat")) + "</span>" + ageText(sup.lastTickAgeMin) + "</div>" +
    '<div><span class="meta-label">' + esc(t("everyMinutes")) + "</span>" + (isNum(sup.everyMinutes) ? num(sup.everyMinutes, 0) + " " + esc(t("min")) : esc(t("unknown"))) + "</div>" +
    '<div><span class="meta-label">' + esc(t("smokeReady")) + "</span>" + (smoke.ready ? L(smoke.runId || "—") : esc(t("smokeNotReady"))) + "</div>" +
    "</div>";
}

function opsHtml() {
  if (!state.board) return '<section class="card"><h2>' + esc(t("ops")) + '</h2><div class="small muted">' + esc(t("readingBoard")) + "</div></section>";
  if (state.isOwner === false) return '<section class="card"><h2>' + esc(t("ops")) + '</h2><div class="small muted">' + esc(t("ownerOnly")) + " " + esc(t("notOwner")) + "</div></section>";
  const needs = needsYouRuns();
  const events = eventsList();
  return '<section class="card"><h2>' + esc(t("opsNeedsYou")) + "</h2>" +
    (needs.length ? needs.map((r) => '<div class="needs-row"><span>' + esc(r.title || r.runId) + " · " + L(r.runId) + '</span><span class="small why">' + esc(r.phaseWhy || t("needsYouWhy")) + "</span>" +
      '<button type="button" class="btn btn-quiet btn-small" data-act="open-run" data-run="' + esc(r.runId) + '">' + esc(t("openRun")) + "</button></div>").join("")
      : '<div class="small muted">' + esc(t("opsNeedsYouEmpty")) + "</div>") + "</section>" +
    '<section class="card"><h2>' + esc(t("accounts")) + "</h2>" + accountsTableHtml() + "</section>" +
    '<section class="card"><h2>' + esc(t("runs")) + "</h2>" + runsToolbarHtml() +
    '<div class="run-list">' + runListHtml() + "</div>" + "</section>" +
    '<section class="card"><h2>' + esc(t("events")) + "</h2>" +
    (events.length ? events.map((e) => '<div class="event-row"><span class="muted">' + stamp(e.at) + "</span> " + L(e.runId) + " · " + esc(e.text) + "</div>").join("")
      : '<div class="small muted">' + esc(t("eventsEmpty")) + "</div>") + "</section>" +
    '<section class="card"><h2>' + esc(t("supervisor")) + "</h2>" + supervisorHtml() + "</section>" +
    '<section class="card"><h2>' + esc(t("doctorLinkTitle")) + "</h2>" + doctorLinkHtml() + "</section>";
}

function doctorLinkHtml() {
  return '<div class="doctor-link">' +
    '<label class="field-label">' + esc(t("doctorLabel")) + '<input class="input" type="text" data-field="doctorLabel" data-focus="doctorLabel" value="' + esc(state.doctorLabel || "") + '" aria-label="' + esc(t("doctorLabel")) + '"></label>' +
    (state.doctorLinkError ? '<div class="banner banner-bad">' + esc(errText(state.doctorLinkError)) + "</div>" : "") +
    (state.doctorLink ? '<div class="banner banner-ok">' + esc(t("mintedOnce")) + '<div class="mono link-out">' + L(state.doctorLink.url) + "</div>" +
      '<button type="button" class="btn btn-quiet btn-small" data-act="copy-link">' + esc(t("copy")) + "</button> " +
      '<button type="button" class="btn btn-quiet btn-small' + (state.confirm === "revoke:" + state.doctorLink.id ? " is-armed" : "") + '" data-act="revoke-link" data-id="' + esc(state.doctorLink.id) + '">' + (state.confirm === "revoke:" + state.doctorLink.id ? esc(t("tapAgainRevoke")) : esc(t("revoke"))) + "</button></div>" : "") +
    '<div class="row-actions"><button type="button" class="btn' + (state.confirm === "mint" ? " is-armed" : "") + '" data-act="mint-link"' + (state.doctorBusy ? " disabled" : "") + ">" + esc(state.doctorBusy ? t("minting") : (state.confirm === "mint" ? t("tapAgainMint") : t("mint"))) + "</button></div></div>";
}

async function mintDoctorLink() {
  state.doctorBusy = true;
  state.doctorLinkError = "";
  render();
  try {
    const res = await callEndpoint({ action: "doctorlink", label: state.doctorLabel || "" });
    if (res && res.ok) state.doctorLink = res;
    else state.doctorLinkError = fail(res, null);
  } catch (err) {
    state.doctorLinkError = fail(null, err);
  }
  state.doctorBusy = false;
  render();
}

async function revokeDoctorLink(id) {
  try {
    const res = await callEndpoint({ action: "doctorrevoke", id: id });
    if (res && res.ok) { state.doctorLink = null; toast(t("revoked")); }
    else toast(errorText(res, null));
  } catch (err) {
    toast(errorText(null, err));
  }
  render();
}

function copyLink() {
  const url = state.doctorLink && state.doctorLink.url;
  if (!url) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(() => toast(t("copied")), () => toast(t("copy")));
  } else {
    toast(t("copy"));
  }
}

// ---- experiments ----

async function loadLog(force) {
  if (state.logLoading) return;
  if (state.logTried && !force) return;
  state.logLoading = true;
  state.logTried = true;
  render();
  try {
    const stamp = Date.now();
    const copies = await Promise.all(LOG_URLS.map(async (url) => {
      try {
        const res = await fetch(url + "?cb=" + stamp, { cache: "reload" });
        if (!res.ok) return null;
        const data = await res.json();
        data.sourceUrl = url;
        return data;
      } catch (err) {
        return null;
      }
    }));
    const usable = copies.filter((c) => c && c.generatedAt);
    if (!usable.length) throw new Error("no copy");
    usable.sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime());
    state.log = usable[0];
    state.logError = "";
  } catch (err) {
    state.logError = { code: "logFailed" };
  }
  state.logLoading = false;
  render();
}

function logCell(run, key) {
  const cell = run.values ? run.values[key] : null;
  if (!cell || cell.v === null || cell.v === undefined || cell.v === "") return '<span class="muted">' + esc(t("missing")) + "</span>";
  const value = typeof cell.v === "number" ? smallNum(cell.v, 4) : L(cell.v);
  return value + (cell.src ? '<span class="cell-src">' + esc(cell.src) + "</span>" : "");
}

function experimentsHtml() {
  if (state.logLoading) return '<section class="card"><h2>' + esc(t("experimentsTitle")) + '</h2><div class="small muted">' + esc(t("loadingMore")) + "</div></section>";
  if (state.logError) return '<section class="card"><h2>' + esc(t("experimentsTitle")) + '</h2><div class="banner banner-bad">' + esc(errText(state.logError)) +
    ' <button type="button" class="btn btn-quiet btn-small" data-act="reload-log">' + esc(t("retry")) + "</button></div></section>";
  const log = state.log;
  if (!log) return '<section class="card"><h2>' + esc(t("experimentsTitle")) + '</h2><div class="small muted">' + esc(t("loadingMore")) + "</div></section>";
  const runs = log.runs || [];
  if (!runs.length) return '<section class="card"><h2>' + esc(t("experimentsTitle")) + '</h2><div class="small muted">' + esc(t("noLogRuns")) + "</div></section>";
  const selected = state.compareIds;
  const picker = runs.map((r) => '<label class="check small"><input type="checkbox" data-act="compare-pick" data-run="' + esc(r.runId) + '"' + (selected.indexOf(r.runId) >= 0 ? " checked" : "") + "> " + esc(r.title || r.runId) + " · " + L(r.runId) + "</label>").join("");
  const groups = (log.groups || []).map((group) => {
    const fields = (log.fields || []).filter((f) => f.group === group);
    const head = "<tr><th>" + esc(t("field")) + "</th>" + runs.map((r) => "<th>" + L(r.runId) + "</th>").join("") + "</tr>";
    const body = fields.map((f) => "<tr><td>" + esc(f.label || f.key) + "</td>" + runs.map((r) => "<td>" + logCell(r, f.key) + "</td>").join("") + "</tr>").join("");
    return '<div class="sub-block"><h3>' + esc(group) + '</h3><div class="table-scroll"><table class="table">' + head + body + "</table></div></div>";
  }).join("");
  const logName = log.sourceUrl ? log.sourceUrl.split("/teamdash-public/resolve/main/")[1] : "";
  return '<section class="card"><h2>' + esc(t("experimentsTitle")) + '</h2><div class="small muted">' + esc(t("logGenerated")) + ": " + stamp(log.generatedAt) + (logName ? " · " + L(logName) : "") + "</div>" +
    '<div class="sub-block"><h3>' + esc(t("selectRuns")) + "</h3>" + picker + "</div>" +
    compareHtml(runs) + groups + "</section>";
}

function compareHtml(runs) {
  const picked = runs.filter((r) => state.compareIds.indexOf(r.runId) >= 0);
  if (picked.length < 2) return '<div class="sub-block"><h3>' + esc(t("compare")) + '</h3><div class="small muted">' + esc(t("pickMore")) + "</div></div>";
  const fields = (state.log.fields || []);
  const differing = fields.filter((f) => {
    const values = picked.map((r) => {
      const cell = r.values ? r.values[f.key] : null;
      return cell && cell.v !== null && cell.v !== undefined ? String(cell.v) : null;
    });
    return values.some((v) => v !== values[0]);
  });
  if (!differing.length) return '<div class="sub-block"><h3>' + esc(t("compare")) + '</h3><div class="small muted">' + esc(t("nothingDiffers")) + "</div></div>";
  const head = "<tr><th>" + esc(t("field")) + "</th>" + picked.map((r) => "<th>" + L(r.runId) + "</th>").join("") + "</tr>";
  const body = differing.map((f) => "<tr><td>" + esc(f.label || f.key) + "</td>" + picked.map((r) => "<td>" + logCell(r, f.key) + "</td>").join("") + "</tr>").join("");
  return '<div class="sub-block"><h3>' + esc(t("compare")) + '</h3><div class="small muted">' + num(differing.length, 0) + " " + esc(t("ofWord")) + " " + num(fields.length, 0) + " " + esc(t("fieldsDiffer")) + "</div>" +
    '<div class="table-scroll"><table class="table">' + head + body + "</table></div></div>";
}

// ---- chat ----

function chatHtml() {
  const messages = state.chat.map((m) => {
    if (m.role === "q") return '<div class="bubble bubble-q">' + esc(m.text) + "</div>";
    if (m.role === "a") {
      return '<div class="bubble bubble-a">' + esc(m.text) +
        (m.grounded ? '<div class="small muted">' + esc(t("answeredFrom")) + " " + num(m.grounded.runs, 0) + " " + esc(t("runsWord")) + " · " + num(m.grounded.specs, 0) + " " + esc(t("specsWord")) + " · " + stamp(m.grounded.at) + "</div>" : "") +
        "</div>";
    }
    return '<div class="bubble bubble-err">' + esc(m.text) + "</div>";
  }).join("");
  const chips = ["example1", "example2", "example3"].map((k) =>
    '<button type="button" class="chip chip-btn" data-act="chat-example" data-text="' + esc(t(k)) + '">' + esc(t(k)) + "</button>").join("");
  return '<section class="card"><h2>' + esc(t("chatTitle")) + "</h2>" +
    '<div class="chips">' + chips + "</div>" +
    '<div class="chat-log">' + (messages || '<div class="small muted">' + esc(t("chatEmpty")) + "</div>") + "</div>" +
    '<form class="chat-form" data-form="chat">' +
    '<input class="input" type="text" maxlength="800" data-field="chatInput" data-focus="chatInput" value="' + esc(state.chatDraft) + '" aria-label="' + esc(t("question")) + '" placeholder="' + esc(t("question")) + '">' +
    '<button type="submit" class="btn btn-primary"' + (state.chatBusy ? " disabled" : "") + ">" + esc(state.chatBusy ? t("thinking") : t("ask")) + "</button></form>" +
    (state.chatError ? '<div class="banner banner-bad">' + esc(errText(state.chatError)) + "</div>" : "") + "</section>";
}

async function askChat(question) {
  const q = String(question || "").trim();
  if (!q) return;
  state.chat.push({ role: "q", text: q });
  state.chatBusy = true;
  state.chatError = "";
  state.chatDraft = "";
  render();
  const history = state.chat.filter((m) => m.role === "q" || m.role === "a").slice(-8).reduce((acc, m, i, arr) => {
    if (m.role === "q" && arr[i + 1] && arr[i + 1].role === "a") acc.push({ q: m.text, a: arr[i + 1].text });
    return acc;
  }, []).slice(-4);
  try {
    const res = await callEndpoint({ action: "chat", q: q.slice(0, 800), history: history });
    if (res && res.ok) state.chat.push({ role: "a", text: res.answer, grounded: res.grounded });
    else if (res && res.needKey) state.chatError = res.error;
    else if (res && res.rateLimited) state.chatError = res.error;
    else state.chatError = fail(res, null);
  } catch (err) {
    state.chatError = fail(null, err);
  }
  state.chatBusy = false;
  render();
}

// ---- members ----

function memberStatusChip(m) {
  if (m.rejected) return '<span class="chip chip-stalled">' + esc(t("rejectedWord")) + "</span>";
  if (m.pending) return '<span class="chip chip-waiting">' + esc(t("pending")) + "</span>";
  if (m.approved) return '<span class="chip chip-done">' + esc(t("approved")) + "</span>";
  return '<span class="chip chip-quiet">' + esc(t("notRecorded")) + "</span>";
}

function membersHtml() {
  if (state.isOwner === false) return '<section class="card"><h2>' + esc(t("membersTitle")) + '</h2><div class="small muted">' + esc(t("ownerOnly")) + " " + esc(errText(state.membersError) || t("notOwner")) + "</div></section>";
  if (!state.members && state.membersLoading) return '<section class="card"><h2>' + esc(t("membersTitle")) + '</h2><div class="small muted">' + esc(t("membersReading")) + "</div></section>";
  const rows = state.members || [];
  const head = '<tr><th>' + esc(t("email")) + "</th><th>" + esc(t("kaggleUser")) + "</th><th>" + esc(t("state")) + "</th><th>" + esc(t("keySaved")) + "</th><th>" + esc(t("probe")) + "</th><th>" + esc(t("readAt")) + "</th><th></th></tr>";
  const body = rows.map((m) => {
    const busy = state.memberBusy && state.memberBusy.indexOf(m.email) === 0;
    return "<tr><td data-label=\"" + esc(t("email")) + "\">" + L(m.email) + "</td>" +
      "<td data-label=\"" + esc(t("kaggleUser")) + "\">" + L(m.kaggle || "—") + "</td>" +
      "<td data-label=\"" + esc(t("state")) + "\">" + memberStatusChip(m) + "</td>" +
      "<td data-label=\"" + esc(t("keySaved")) + "\">" + esc(m.hasKey ? t("keySaved") : t("keyNotSaved")) + "</td>" +
      '<td data-label="' + esc(t("probe")) + '"><div class="why">' + probeSentence(m) + "</div>" +
      (m.kaggleOk && m.kaggleAt && !(m.probe && m.probe.state === "ok") ? '<div class="small muted">' + esc(t("kaggleAcceptedAt")) + " " + stamp(m.kaggleAt) + "</div>" : "") +
      "</td>" +
      "<td data-label=\"" + esc(t("savedAt")) + "\">" + (m.savedAt ? stamp(m.savedAt) : '<span class="muted">' + esc(t("notRecorded")) + "</span>") + "</td>" +
      '<td class="row-actions">' +
      (isOwnAddress(m.email) ? '<span class="small muted">' + esc(t("ownAccount")) + "</span>" :
        (m.approved ? '<span class="small muted">' + esc(t("approved")) + "</span>" :
          '<button type="button" class="btn btn-small" data-act="approve" data-email="' + esc(m.email) + '"' + (busy ? " disabled" : "") + ">" + esc(t("approve")) + "</button>" +
          '<button type="button" class="btn btn-quiet btn-small' + (state.confirm === "decline:" + m.email ? " is-armed" : "") + '" data-act="decline" data-email="' + esc(m.email) + '"' + (busy ? " disabled" : "") + ">" + (state.confirm === "decline:" + m.email ? esc(t("tapAgainRemove")) : esc(t("decline"))) + "</button>")) +
      "</td></tr>";
  }).join("");
  return '<section class="card"><div class="row-between"><h2>' + esc(t("membersTitle")) + "</h2>" +
    '<button type="button" class="btn btn-quiet btn-small" data-act="reload-members">' + esc(t("refresh")) + "</button></div>" +
    '<div class="small muted">' + esc(t("readAt")) + ": " + (state.membersReadAt ? stamp(state.membersReadAt) : esc(t("neverRead"))) + "</div>" +
    (state.membersError ? '<div class="banner banner-bad">' + esc(errText(state.membersError)) + "</div>" : "") +
    (rows.length ? '<div class="table-scroll"><table class="table">' + head + body + "</table></div>" : '<div class="small muted">' + esc(t("membersEmpty")) + "</div>") + "</section>";
}

// ---- doctor ----

function doctorRunsHtml(data) {
  const runs = (data && data.runs) || [];
  if (!runs.length) return '<div class="small muted">' + esc(t("doctorEmpty")) + "</div>";
  return runs.map((run) => '<div class="card doctor-run">' +
    '<div class="row-between"><span class="run-title">' + esc(run.title || run.runId) + '<span class="run-id">' + L(run.runId) + "</span></span>" +
    '<span class="chip chip-' + esc(run.state === "finished" ? "done" : (run.state || "waiting")) + '">' + esc(run.state || t("unknown")) + "</span></div>" +
    '<div class="small">' + esc(t("step")) + " " + (isNum(run.step) ? num(run.step, 0) : esc(t("noStep"))) + " / " + (isNum(run.totalSteps) ? num(run.totalSteps, 0) : esc(t("planUnknown"))) +
    " · " + esc(t("account")) + " " + L(run.account || "unassigned") + " · " + esc(t("best")) + " " + (has(run.best) ? L(run.best) : esc(t("noResult"))) + "</div>" +
    '<div class="small muted">' + esc(t("sessions")) + " " + num(run.sessions, 0) + " · " + esc(t("lastMoved")) + " " + stamp(run.updatedAt) + "</div>" +
    sparkline(run.points) + "</div>").join("");
}

function doctorHtml() {
  const header = '<section class="card"><div class="row-between"><h2>' + esc(t("doctorTitle")) + "</h2>" +
    '<button type="button" class="btn btn-quiet btn-small" data-act="lang">' + esc(t("langToggle")) + "</button></div>";
  if (state.doctorLoading) return header + '<div class="small muted">' + esc(t("checkingLink")) + "</div></section>";
  if (state.doctorError) {
    return header + '<div class="banner banner-bad">' + esc(errText(state.doctorError)) + "</div>" +
      '<div class="row-actions"><button type="button" class="btn" data-act="doctor-open">' + esc(t("open")) + "</button></div>" + doctorKeyForm() + "</section>";
  }
  if (!state.doctorData) {
    return header + doctorKeyForm() + "</section>";
  }
  return header +
    '<div class="small">' + esc(t("label")) + ": " + L(state.doctorData.label || "—") + " · " + esc(t("build")) + ": " + L(state.doctorData.build || t("unknown")) + "</div>" +
    '<div class="small muted">' + esc(t("readAt")) + ": " + (state.doctorReadAt ? stamp(state.doctorReadAt) : esc(t("neverRead"))) + "</div>" +
    '<div class="row-actions"><button type="button" class="btn btn-small" data-act="doctor-refresh">' + esc(t("refresh")) + "</button></div>" +
    doctorKeyForm() + "</section>" + doctorRunsHtml(state.doctorData);
}

function doctorKeyForm() {
  return '<div class="doctor-key"><label class="field-label">' + esc(t("doctorKey")) +
    '<input class="input" type="password" data-field="doctorKey" data-focus="doctorKey" value="' + esc(state.doctorKey) + '" aria-label="' + esc(t("doctorKey")) + '"></label>' +
    '<button type="button" class="btn" data-act="doctor-open">' + esc(t("open")) + "</button></div>";
}

async function loadDoctor(key) {
  state.doctorLoading = true;
  state.doctorError = "";
  render();
  try {
    const res = await callEndpoint({ action: "doctor", k: key });
    if (res && res.ok) {
      state.doctorData = res;
      state.doctorReadAt = new Date();
      state.doctorKeyLive = key;
      state.doctorKey = "";
    } else {
      state.doctorData = null;
      state.doctorError = res && res.error ? res.error : t("doctorInvalid");
    }
  } catch (err) {
    state.doctorError = fail(null, err);
  }
  state.doctorLoading = false;
  render();
}

// ---- shell ----

function visibleScreens() {
  return state.isOwner === true ? SCREENS : ["board"];
}

function navHtml() {
  const items = visibleScreens().map((screen) => {
    const active = state.screen === screen ? " is-active" : "";
    return '<a class="nav-link' + active + '" href="#/' + screen + '" data-nav="' + screen + '">' + esc(t(screen)) + "</a>";
  }).join("");
  return '<nav class="nav" aria-label="' + esc(t("nav")) + '">' + items + "</nav>";
}

function sidebarHtml() {
  const build = state.version ? L(state.version) : esc(t("buildUnknown"));
  const who = state.user && state.user.email ? L(state.user.email) : "";
  return '<aside class="sidebar">' +
    '<div class="brand">Team<span class="brand-accent">dash</span></div>' +
    '<div class="build-line">' + esc(t("build")) + ": " + build + "</div>" +
    navHtml() +
    '<div class="side-foot">' +
    (who ? '<div class="small muted">' + esc(t("signedInAs")) + " " + who + "</div>" : "") +
    '<button type="button" class="btn btn-quiet btn-small" data-act="lang">' + esc(t("langToggle")) + "</button>" +
    '<button type="button" class="btn btn-quiet btn-small" data-act="sign-out">' + esc(t("signOut")) + "</button>" +
    "</div></aside>";
}

function tabbarHtml() {
  const tab = (href, label, active) => '<a class="tab' + (active ? " is-active" : "") + '" href="#/' + href + '">' + esc(label) + "</a>";
  if (state.isOwner !== true) {
    return '<nav class="tabbar" aria-label="' + esc(t("nav")) + '">' + tab("board", t("board"), state.screen === "board") + "</nav>";
  }
  const training = ["start", "queue", "resume"];
  const rest = ["ops", "chat", "members", "doctor"];
  const moreOpen = state.moreOpen;
  const moreActive = moreOpen || rest.indexOf(state.screen) >= 0;
  const panel = moreOpen
    ? '<div class="tabmore">' + rest.map((screen) =>
        '<a class="tabmore-link' + (state.screen === screen ? " is-active" : "") + '" href="#/' + screen + '">' + esc(t(screen)) + "</a>").join("") +
      '<div class="tabmore-foot">' +
      '<button type="button" class="btn btn-quiet btn-small" data-act="lang">' + esc(t("langToggle")) + "</button>" +
      '<button type="button" class="btn btn-quiet btn-small" data-act="sign-out">' + esc(t("signOut")) + "</button>" +
      "</div></div>"
    : "";
  return panel + '<nav class="tabbar" aria-label="' + esc(t("nav")) + '">' +
    tab("board", t("board"), state.screen === "board") +
    tab("start", t("training"), training.indexOf(state.screen) >= 0) +
    tab("experiments", t("experiments"), state.screen === "experiments") +
    '<button type="button" class="tab tab-more' + (moreActive ? " is-active" : "") + '" data-act="more" aria-expanded="' + (moreOpen ? "true" : "false") + '">' + esc(t("more")) + "</button>" +
    "</nav>";
}

function authShellHtml() {
  return '<div class="auth-wrap"><div class="auth-card card">' +
    '<div class="brand brand-lg">Team<span class="brand-accent">dash</span></div>' +
    '<div class="small muted">' + esc(t("checkingSession")) + "</div>" +
    '<button type="button" class="btn btn-quiet btn-small" data-act="lang">' + esc(t("langToggle")) + "</button>" +
    "</div></div>";
}

function authHtml() {
  const build = state.version ? L(state.version) : esc(t("buildUnknown"));
  const behind = state.version && state.version.indexOf("+probefirst") < 0;
  return '<div class="auth-wrap"><div class="auth-card card">' +
    '<div class="brand brand-lg">Team<span class="brand-accent">dash</span></div>' +
    '<h1>' + esc(t("signInTitle")) + "</h1>" +
    (state.authError ? '<div class="banner banner-bad">' + esc(errText(state.authError)) + "</div>" : "") +
    (state.authWait ? '<div class="banner banner-warn">' + esc(t("signInWaiting")) + "</div>" : "") +
    '<button type="button" class="btn btn-primary btn-wide" data-act="sign-in"' + (state.signingIn ? " disabled" : "") + ">" + esc(state.signingIn ? t("signingIn") : t("signIn")) + "</button>" +
    (behind ? '<div class="banner banner-warn">' + esc(t("deploymentBehind")) + "</div>" : "") +
    '<div class="small muted">' + esc(t("build")) + ": " + build + "</div>" +
    '<button type="button" class="btn btn-quiet btn-small" data-act="lang">' + esc(t("langToggle")) + "</button>" +
    "</div></div>";
}

function joinBodyHtml() {
  const join = state.join;
  if (!join) {
    return '<div class="small muted">' + esc(errText(state.joinError) || t("loadingMore")) + "</div>";
  }
  const probe = join.probe || null;
  if (join.next === "add-key") {
    return '<form class="join-form" data-form="join">' +
      '<label class="field-label">' + esc(t("email")) + '<input class="input" type="text" value="' + esc(join.email || "") + '" readonly aria-label="' + esc(t("email")) + '"></label>' +
      '<label class="field-label">' + esc(t("kaggleUser")) + '<input class="input" type="text" data-field="kaggleUser" data-focus="kaggleUser" aria-label="' + esc(t("kaggleUser")) + '"></label>' +
      '<label class="field-label">' + esc(t("kaggleKey")) + '<input class="input" type="password" data-field="kaggleKey" data-focus="kaggleKey" aria-label="' + esc(t("kaggleKey")) + '"></label>' +
      '<div class="small muted">' + esc(t("keyHint")) + "</div>" +
      (state.joinError ? '<div class="banner banner-bad">' + esc(errText(state.joinError)) + "</div>" : "") +
      '<button type="submit" class="btn btn-primary"' + (state.joinBusy ? " disabled" : "") + ">" + esc(state.joinBusy ? t("joining") : t("join")) + "</button>" +
      "</form>";
  }
  if (join.next === "waiting-probe") {
    return '<div class="small">' + esc(t("waitingProbe")) + "</div>" +
      (probe && probe.state ? '<div class="small muted">' + esc(t("probe")) + ": " + esc(probe.state) + (probe.kernel ? " · " + L(probe.kernel) : "") + "</div>" : "") +
      (state.joinError ? '<div class="banner banner-bad">' + esc(errText(state.joinError)) + "</div>" : "") +
      '<button type="button" class="btn" data-act="probe-check">' + esc(t("probeCheckAgain")) + "</button>";
  }
  if (join.next === "waiting-approval") {
    return '<div class="small">' + esc(t("waitingApproval")) + "</div>" +
      (state.joinError ? '<div class="banner banner-bad">' + esc(errText(state.joinError)) + "</div>" : "") +
      '<button type="button" class="btn" data-act="refresh-join">' + esc(t("refreshStatus")) + "</button>";
  }
  if (join.next === "rejected") {
    return '<div class="small">' + esc(t("rejected")) + "</div>" +
      '<button type="button" class="btn btn-quiet" data-act="refresh-join">' + esc(t("refreshStatus")) + "</button>";
  }
  return '<div class="small muted">' + esc(t("loadingMore")) + "</div>";
}

function joinHtml() {
  const join = state.join || {};
  const title = join.next === "waiting-probe" ? t("waitingProbeTitle")
    : join.next === "waiting-approval" ? t("waitingApprovalTitle")
    : join.next === "rejected" ? t("rejectedTitle") : t("joinTitle");
  return '<div class="auth-wrap"><div class="auth-card card">' +
    '<div class="row-between"><div class="brand">Team<span class="brand-accent">dash</span></div>' +
    '<button type="button" class="btn btn-quiet btn-small" data-act="lang">' + esc(t("langToggle")) + "</button></div>" +
    "<h1>" + esc(title) + "</h1>" + joinBodyHtml() +
    '<div class="small muted">' + esc(t("signedInAs")) + " " + L(join.email || (state.user && state.user.email) || "") + "</div>" +
    '<button type="button" class="btn btn-quiet btn-small" data-act="sign-out">' + esc(t("signOut")) + "</button>" +
    "</div></div>";
}

function runListHtml() {
  const runs = filteredRuns();
  if (!runs.length) {
    if (state.chip !== "all") return '<div class="small muted">' + esc(t("noRunsInState")) + "</div>";
    if (state.accountFilter) return '<div class="small muted">' + esc(t("noRunsOnAccount")) + ' <button type="button" class="btn btn-quiet btn-small" data-act="clear-account">' + esc(t("showEveryAccount")) + "</button></div>";
    if (state.search) return '<div class="small muted">' + esc(t("noMatch")) + ' <button type="button" class="btn btn-quiet btn-small" data-act="clear-search">' + esc(t("clear")) + "</button></div>";
    return '<div class="small muted">' + esc(t("boardEmpty")) + "</div>";
  }
  return runs.map(runRowHtml).join("");
}

function specsWithoutRecordsHtml() {
  const missing = specsWithoutRecords();
  if (!missing.length) return "";
  return '<div class="sub-block"><h3>' + esc(t("specsNoRecord")) + "</h3>" +
    missing.map((spec) => '<div class="spec-row"><span>' + esc(spec.title || spec.runId) + " · " + L(spec.runId) + '</span><span class="small muted">' + esc(t("noRecordYet")) + "</span></div>").join("") + "</div>";
}

function boardHtml() {
  if (!state.board) {
    return '<section class="card"><h2>' + esc(t("board")) + '</h2><div class="small muted">' + (state.boardError ? esc(t("boardFailed")) + " " + esc(errText(state.boardError)) : esc(t("readingBoard"))) + "</div>" +
      (state.boardError ? '<div class="row-actions"><button type="button" class="btn" data-act="reload-board">' + esc(t("retry")) + "</button></div>" : "") + "</section>";
  }
  return freshnessHtml() + needsYouStripHtml() + accountCardsHtml() +
    queuePanelHtml() + resumePanelHtml() +
    '<section class="card"><div class="row-between"><h2>' + esc(t("runs")) + "</h2>" +
    '<button type="button" class="btn btn-quiet btn-small" data-act="reload-board">' + esc(t("refresh")) + "</button></div>" +
    runsToolbarHtml() + '<div class="run-list">' + runListHtml() + "</div>" + specsWithoutRecordsHtml() + "</section>";
}

function queuePanelHtml() {
  const queue = queueView();
  const entries = ((queue && queue.entries) || []).filter((e) => e.state === "waiting");
  return '<section class="card"><div class="row-between"><h2>' + esc(t("queuePanel")) + "</h2>" +
    '<span class="small muted">' + esc(t("waiting")) + ": " + num(queue ? queue.waiting : 0, 0) + "</span></div>" +
    (queue && queue.night ? '<div class="small muted">' + nightText(queue.night) + "</div>" : "") +
    (entries.length ? entries.map(queueEntryHtml).join("") : '<div class="small muted">' + esc(t("queueEmpty")) + "</div>") + "</section>";
}

function resumePanelHtml() {
  const settings = resumeSettings();
  if (!settings) return "";
  const savedSettings = (state.board && state.board.resume && state.board.resume.settings) || null;
  const savedMode = savedSettings ? savedSettings.mode : null;
  const modes = ["off", "suggest", "auto"].map((mode) =>
    '<button type="button" class="mode-btn' + (savedMode === mode ? " is-active" : "") + '" data-act="resume-mode" data-mode="' + mode + '">' + esc(t("mode" + mode.charAt(0).toUpperCase() + mode.slice(1))) + "</button>").join("");
  const log = resumeLog();
  return '<section class="card"><h2>' + esc(t("resumePanel")) + "</h2>" +
    '<div class="modes">' + modes + "</div>" +
    (state.resumeDraft && savedMode && state.resumeDraft.mode !== savedMode ? '<div class="small why">' + esc(t("unsaved")) + ": " + esc(t("mode" + state.resumeDraft.mode.charAt(0).toUpperCase() + state.resumeDraft.mode.slice(1))) + "</div>" : "") +
    '<div class="why">' + esc(t("mode" + settings.mode.charAt(0).toUpperCase() + settings.mode.slice(1) + "Why")) + "</div>" +
    '<div class="resume-caps">' +
    '<label class="field-label">' + esc(t("maxPerDay")) + '<input class="input" type="number" min="0" max="10" data-field="maxPerDay" data-focus="maxPerDay" value="' + esc(settings.maxPerDay) + '" aria-label="' + esc(t("maxPerDay")) + '"></label>' +
    '<label class="field-label">' + esc(t("minQuota")) + '<input class="input" type="number" step="0.5" min="0" data-field="minQuotaH" data-focus="minQuotaH" value="' + esc(settings.minQuotaH) + '" aria-label="' + esc(t("minQuota")) + '"></label>' +
    '<label class="check"><input type="checkbox" data-field="startAnytime" data-focus="startAnytime"' + (settings.startAnytime ? " checked" : "") + "> " + esc(t("startAnytime")) + "</label></div>" +
    (state.resumeMsg ? '<div class="banner banner-ok">' + esc(state.resumeMsg) + "</div>" : "") +
    (state.resumeError ? '<div class="banner banner-bad">' + esc(errText(state.resumeError)) + "</div>" : "") +
    '<div class="row-actions"><button type="button" class="btn btn-small" data-act="resume-save"' + (state.resumeBusy ? " disabled" : "") + ">" + esc(state.resumeBusy ? t("readingMore") : t("save")) + "</button></div>" +
    (log.length ? '<div class="small muted">' + esc(t("attempts")) + ": " + num(log.length, 0) + "</div>" : '<div class="small muted">' + esc(t("noAttempts")) + "</div>") + "</section>";
}

function screenBody() {
  const body = screenBodyInner();
  if (state.screen === "board") return body;
  return staleBannerHtml() + body;
}

function screenBodyInner() {
  if (state.screen === "board") return boardHtml();
  if (state.screen === "start") return startHtml();
  if (state.screen === "queue") return queueHtml();
  if (state.screen === "resume") return resumeHtml();
  if (state.screen === "ops") return opsHtml();
  if (state.screen === "experiments") return experimentsHtml();
  if (state.screen === "chat") return chatHtml();
  if (state.screen === "members") return membersHtml();
  if (state.screen === "doctor") return doctorHtml();
  return boardHtml();
}

function render() {
  const root = document.getElementById("app");
  if (!root) return;
  const focus = focusKey();
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  if (state.doctorPage) {
    root.innerHTML = '<main class="content content-doctor">' + doctorHtml() + "</main>" + toastHtml();
  } else if (!state.user) {
    root.innerHTML = (state.authReady ? authHtml() : authShellHtml()) + toastHtml();
  } else if (!state.join) {
    root.innerHTML = '<div class="auth-wrap"><div class="auth-card card"><div class="brand">Team<span class="brand-accent">dash</span></div>' +
      '<div class="small muted">' + esc(errText(state.joinError) || t("loadingMore")) + "</div>" +
      (state.joinError ? '<button type="button" class="btn" data-act="refresh-join">' + esc(t("retry")) + "</button>" : "") + "</div></div>" + toastHtml();
  } else if (state.join.next !== "member") {
    root.innerHTML = joinHtml() + toastHtml();
  } else {
    root.innerHTML = sidebarHtml() + '<main class="content">' + screenBody() + "</main>" + tabbarHtml() + toastHtml();
  }
  paintBars();
  restoreFocus(focus);
}

function paintBars() {
  const bars = document.querySelectorAll("[data-bar]");
  for (let i = 0; i < bars.length; i += 1) {
    const value = Number(bars[i].getAttribute("data-bar"));
    if (Number.isFinite(value)) bars[i].style.width = Math.max(0, Math.min(100, value)) + "%";
  }
}

function toastHtml() {
  return state.toast ? '<div class="toast" role="status">' + esc(state.toast) + "</div>" : "";
}

// ---- events ----

function setLang(lang) {
  state.lang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (err) { state.lang = lang; }
  render();
}

function onFieldChange(field, el) {
  if (field === "search") state.search = el.value;
  else if (field === "sort") state.sort = el.value;
  else if (field === "startRun") { state.startRunId = el.value; state.pick = null; state.startArmed = false; state.chosenAccount = ""; state.override = false; }
  else if (field === "override") state.override = el.checked;
  else if (field === "queueRun") { state.queueForm.runId = el.value; state.queueArmed = false; }
  else if (field === "queuePriority") { state.queueForm.priority = el.value; state.queueArmed = false; }
  else if (field === "queueWant") { state.queueForm.want = el.value; state.queueArmed = false; }
  else if (field === "queueDeadline") { state.queueForm.deadline = el.value; state.queueArmed = false; }
  else if (field === "queueNote") { state.queueForm.note = el.value.slice(0, 200); state.queueArmed = false; }
  else if (field === "queueAnytime") { state.queueForm.startAnytime = el.checked; state.queueArmed = false; }
  else if (field === "maxPerDay" || field === "minQuotaH") {
    if (!state.resumeDraft) state.resumeDraft = Object.assign({}, resumeSettings());
    state.resumeDraft[field] = el.value === "" ? "" : Number(el.value);
  } else if (field === "startAnytime") {
    if (!state.resumeDraft) state.resumeDraft = Object.assign({}, resumeSettings());
    state.resumeDraft.startAnytime = el.checked;
  } else if (field === "chatInput") state.chatDraft = el.value;
  else if (field === "doctorLabel") state.doctorLabel = el.value;
  else if (field === "doctorKey") state.doctorKey = el.value;
}

function onClick(event) {
  const target = event.target.closest("[data-act]");
  if (!target) return;
  const act = target.getAttribute("data-act");
  if (act === "prov-toggle") {
    const id = target.getAttribute("data-prov");
    const detail = document.querySelector('[data-prov-detail="' + id + '"]');
    if (!detail) return;
    const willOpen = detail.hasAttribute("hidden");
    if (willOpen) detail.removeAttribute("hidden"); else detail.setAttribute("hidden", "");
    target.setAttribute("aria-expanded", willOpen ? "true" : "false");
    target.classList.toggle("is-open", willOpen);
    return;
  }
  if (act === "more") { state.moreOpen = !state.moreOpen; render(); return; }
  if (act === "lang") { setLang(state.lang === "ar" ? "en" : "ar"); return; }
  if (act === "sign-in") { signIn(); return; }
  if (act === "sign-out") { signOutUser(); return; }
  if (act === "refresh-join") { refreshJoin(); return; }
  if (act === "probe-check") { state.probeTries = 0; pollProbe(true); return; }
  if (act === "chip") { state.chip = target.getAttribute("data-chip"); render(); return; }
  if (act === "clear-search") { state.search = ""; render(); return; }
  if (act === "filter-account") { state.accountFilter = target.getAttribute("data-account"); render(); return; }
  if (act === "clear-account") { state.accountFilter = ""; render(); return; }
  if (act === "open-run") { openRun(target.getAttribute("data-run")); return; }
  if (act === "start-for") {
    state.startRunId = target.getAttribute("data-run");
    state.screen = "start";
    state.pick = null;
    state.chosenAccount = "";
    location.hash = "#/start";
    render();
    loadPick();
    return;
  }
  if (act === "load-pick") { loadPick(); return; }
  if (act === "choose-account") { state.chosenAccount = target.getAttribute("data-account"); state.startArmed = false; render(); return; }
  if (act === "start-run") { doStart(); return; }
  if (act === "smoke") { runSmoke(); return; }
  if (act === "queue-save") { saveQueue(); return; }
  if (act === "queue-cancel") { cancelQueue(target.getAttribute("data-id")); return; }
  if (act === "resume-mode") {
    if (!state.resumeDraft) state.resumeDraft = Object.assign({}, resumeSettings());
    state.resumeDraft.mode = target.getAttribute("data-mode");
    state.resumeMsg = "";
    render();
    return;
  }
  if (act === "resume-save") { saveResume(); return; }
  if (act === "reload-board") { loadBoard(true); return; }
  if (act === "reload-members") { loadMembers(true); return; }
  if (act === "approve") { memberAction("memberapprove", target.getAttribute("data-email")); return; }
  if (act === "decline") {
    const email = target.getAttribute("data-email");
    if (state.confirm !== "decline:" + email) { state.confirm = "decline:" + email; render(); return; }
    state.confirm = "";
    memberAction("memberreject", email);
    return;
  }
  if (act === "decline-account") {
    const kaggle = target.getAttribute("data-kaggle");
    const row = memberRowFor(kaggle);
    if (!row) return;
    if (state.confirm !== "decline:" + kaggle) { state.confirm = "decline:" + kaggle; render(); return; }
    state.confirm = "";
    memberAction("memberreject", row.email);
    return;
  }
  if (act === "reload-log") { loadLog(true); return; }
  if (act === "compare-pick") {
    const runId = target.getAttribute("data-run");
    const index = state.compareIds.indexOf(runId);
    if (index >= 0) state.compareIds.splice(index, 1);
    else if (state.compareIds.length < 4) state.compareIds.push(runId);
    render();
    return;
  }
  if (act === "chat-example") { state.chatDraft = target.getAttribute("data-text"); render(); return; }
  if (act === "mint-link") {
    if (state.confirm !== "mint") { state.confirm = "mint"; render(); return; }
    state.confirm = "";
    mintDoctorLink();
    return;
  }
  if (act === "revoke-link") {
    const id = target.getAttribute("data-id");
    if (state.confirm !== "revoke:" + id) { state.confirm = "revoke:" + id; render(); return; }
    state.confirm = "";
    revokeDoctorLink(id);
    return;
  }
  if (act === "copy-link") { copyLink(); return; }
  if (act === "doctor-open") {
    const key = (state.doctorKey || "").trim();
    if (!key) { state.doctorError = { code: "doctorKeyRequired" }; render(); return; }
    loadDoctor(key);
    return;
  }
  if (act === "doctor-refresh") {
    const key = (state.doctorKey || state.doctorKeyLive || "").trim();
    if (key) loadDoctor(key);
    else toast(t("doctorKeyRequired"));
    return;
  }
}

function onSubmit(event) {
  const form = event.target;
  const name = form.getAttribute("data-form");
  event.preventDefault();
  if (name === "join") { submitJoin(form); return; }
  if (name === "chat") {
    const input = form.querySelector('[data-field="chatInput"]');
    askChat(input ? input.value : state.chatDraft);
  }
}

function onInput(event) {
  const el = event.target;
  const field = el.getAttribute("data-field");
  if (!field) return;
  onFieldChange(field, el);
  if (field === "search") render();
}

function onRoute() {
  const hash = location.hash || "#/board";
  const name = hash.replace(/^#\/?/, "").split("?")[0];
  let screen = SCREENS.indexOf(name) >= 0 ? name : "board";
  if (visibleScreens().indexOf(screen) < 0) screen = "board";
  state.moreOpen = false;
  state.confirm = "";
  if (screen !== state.screen) {
    state.screen = screen;
    state.openRunId = "";
    state.runDetail = null;
    state.startArmed = false;
    state.queueArmed = false;
  }
  render();
  if (screen === "experiments") loadLog(false);
  if (screen === "members" && !state.members && state.user) loadMembers(false);
}

// ---- timers ----

function startTimers() {
  setInterval(() => {
    if (!state.user || !isVisible() || typingNow()) return;
    if (state.join && state.join.next === "member") loadBoard(false);
  }, 60000);
  setInterval(() => {
    if (!state.user || !isVisible() || typingNow()) return;
    if (state.screen === "members" || state.screen === "board" || state.screen === "ops") loadMembers(false);
  }, 30000);
}

// ---- boot ----

function readDoctorFragment() {
  const hash = location.hash || "";
  const match = hash.match(/k=([^&]+)/);
  if (!match) return "";
  const key = decodeURIComponent(match[1]);
  history.replaceState(null, "", location.pathname + location.search);
  return key;
}

function boot() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "ar" || saved === "en") state.lang = saved;
  } catch (err) { state.lang = "en"; }
  state.doctorPage = /doctor\.html$/.test(location.pathname);
  document.addEventListener("click", onClick);
  document.addEventListener("submit", onSubmit);
  document.addEventListener("input", onInput);
  document.addEventListener("change", onInput);
  window.addEventListener("hashchange", onRoute);
  window.addEventListener("online", () => { state.offline = false; render(); });
  window.addEventListener("offline", () => { state.offline = true; render(); });
  loadVersion();
  if (state.doctorPage) {
    render();
    const key = readDoctorFragment();
    if (key) loadDoctor(key);
  } else {
    state.screen = (location.hash || "#/board").replace(/^#\/?/, "") || "board";
    if (SCREENS.indexOf(state.screen) < 0) state.screen = "board";
    render();
    initAuth();
  }
}

boot();
