const ENDPOINT = "https://script.google.com/macros/s/AKfycbwcgMVKiEx0WJfh8wJWBf5Fj5UQjz_fQP04x_5-1x9Rs3wTo1-HFKxj7G-ZMjIv0ebF/exec";
const LOG_URLS = [
  "https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/log.json",
  "https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/experiments/log.json",
  "./log.json"
];
const ARM_MS = 10000;
const BUILD = "2026-12-31.162";
/* The results the Doctor page headlines: all test split, 3,742 clips, one score-level convention.
   Hand-entered, so the date goes on the page next to them; replace both when the next evaluation
   lands. The endpoint does not send these, so nothing else can update them. */
const DOCTOR_RESULTS = {
  at: "31 Dec 2026",
  rows: [
    { key: "flowOnly", value: 80.84 },
    { key: "rgbOnly", value: 92.33 },
    { key: "fused", value: 93.43 }
  ]
};
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDPaaNkgLIR7HCWcHmXGGEsFaokOl_VuhM",
  authDomain: "teamdash-934a0.firebaseapp.com",
  projectId: "teamdash-934a0",
  storageBucket: "teamdash-934a0.firebasestorage.app",
  messagingSenderId: "977796914848",
  appId: "1:977796914848:web:668760b1ddef420cc933c5"
};
const SCREENS = ["board", "start", "queue", "resume", "ops", "experiments", "chat", "members"];
const MEMBER_SCREENS = ["board"];
const OWNER_ACTIONS = ["goto-start", "goto-queue", "load-pick", "dispatch", "run-smoke", "queue-cancel", "resume-mode", "member-approve", "member-reject", "chat-example", "reload-log", "copy-doctor", "revoke-doctor", "stop-run", "resume-run", "compare-runs"];
function safeGet(key) { try { return localStorage.getItem(key); } catch (err) { return null; } }
function safeSet(key, value) { try { localStorage.setItem(key, value); } catch (err) {} }
function safeRemove(key) { try { localStorage.removeItem(key); } catch (err) {} }
const STR = {
  en: {
    board: "Board", start: "Start", queue: "Queue", resume: "Auto-resume", ops: "Operations",
    experiments: "Experiments", chat: "Chat", members: "Members", doctor: "Doctor view", switchLang: "Switch to Arabic",
    signIn: "Continue with Google", signOut: "Sign out", signingIn: "Signing in", signInTitle: "Sign in",
    joinTitle: "Join Teamdash", name: "Name", email: "Email", kaggleUser: "Kaggle username",
    kaggleKey: "Kaggle key", join: "Join", joining: "Checking the key",
    waitingProbe: "Connection test running", waitingApproval: "Waiting approval",
    rejected: "Rejected", refreshStatus: "Refresh", probeRetry: "Check again", refresh: "Refresh", retry: "Retry",
    loading: "Loading", readingBoard: "Loading", readingRunList: "Loading",
    unknown: "unknown", notRecorded: "not recorded", noResult: "no result yet", notCounted: "not measured yet", unknownTitle: "unknown", notRecordedTitle: "not recorded",
    noStep: "not reported", planUnknown: "plan unknown", missing: "not reported", notReported: "not reported", zero: "zero",
    stale: "STALE", lastMoved: "Last moved", supervisorSeen: "Supervisor last seen",
    readAt: "Read", source: "Source", used: "used", left: "left", reset: "Reset",
    free: "Available", busy: "Busy", runningNow: "Running now", lastKnown: "Last known", account: "Account",
    searchRuns: "Search title, run ID, account or state (e.g. paused)", all: "All", sortNewest: "Newest", sortBest: "Best result (Top-1)", sortName: "Name (title)",
    noRuns: "No runs", noMatch: "No matches", clearFilter: "All accounts",
    step: "Step", best: "Best result", bestStep: "Best step", sessions: "Sessions", history: "History",
    epoch: "Epoch", trainLoss: "Train loss", valLoss: "Val loss", top1: "Validation Top-1", top5: "Top-5",
    state: "State", started: "Started", minutes: "Duration", resumed: "Resumed", yes: "Yes", no: "No",
    runSmoke: "Run smoke", tapAgainSmoke: "Tap again to run smoke", pickRun: "Run", checkNow: "Check accounts & gate",
    gate: "Smoke gate", needHours: "Estimated length", hours: "h", recommended: "Recommended",
    startAnyway: "Start even though the smoke gate has not passed", startOn: "Start on",
    tapAgainStart: "Tap again to start", starting: "Starting", startedOk: "Started",
    noAccount: "No account", chooseAccount: "Account",
    priority: "Priority", low: "Low", normal: "Normal", high: "High", deadline: "Deadline",
    note: "Note", wantAccount: "Account", auto: "Auto", startAnytime: "A long run may start outside the night window",
    reviewQueue: "Review", queueReviewHeading: "Queue a run", confirmQueue: "Tap again", queued: "Queued", queueEmpty: "Queue empty", position: "Queue position", waitingFor: "Waiting for",
    cancel: "Cancel", nightWindow: "Night window", freeAccounts: "Available accounts",
    modeOff: "Off", modeSuggest: "Suggest only", modeAuto: "Restart automatically",
    maxPerDay: "Max restarts per run per day", minQuota: "Minimum hours left on an account",
    attempts: "Attempts", noAttempts: "No attempts", save: "Save", saved: "Saved",
    needsYou: "Needs you", ownerOnlyResume: "Only the owner can resume a paused run. Open it to see details, then ask the owner to resume it.", needsNotRepeated: "Runs in Needs you above are not repeated in this list.", accounts: "Accounts", events: "Events", newDoctorLink: "New doctor-view link",
    doctorLabel: "Doctor-view link label", copy: "Copy", copied: "Copied", revoke: "Revoke link",
    ownerOnly: "Owner only", ask: "Ask", question: "Question",
    thinking: "Thinking", runsWord: "runs", specsWord: "specs",
    approve: "Approve", decline: "Decline", approved: "Approved", pending: "Pending",
    rejectedWord: "Rejected", mode: "Access", keySaved: "Key on file", probe: "Connection test",
    kaggleAcceptedAt: "Accepted", noKeyYet: "No key",
    probeRunning: "Connection test running", probeFailed: "Connection test failed", probeOk: "Connection test passed",
    membersEmpty: "No members", compare: "Compare", pickMore: "Pick 1 more",
    pickRuns: "Select 2 to 4 runs", nothingDiffers: "Nothing differs",
    fieldsDiffer: "of the compared fields differ", generatedAt: "Log generated",
    doctorInvalid: "Invalid link", checkingLink: "Checking",
    doctorKey: "Doctor-view key", openDoctor: "Open", label: "Label",
    doctorKeyRequired: "Key required", noExpiry: "no expiry", interimChip: "interim", noTestChip: "no test result — validation only", doctorStreamCaveat: "The record does not state which stream each number belongs to.", newerThanLog: "newer on the board than the log", landingLine: "A private dashboard for tracking Kaggle training runs. Sign-in is limited to the accounts the owner has added.", ofWord: "of", splitLabel: "Split", streamLabel: "Stream", epochLabel: "Epoch", streamNotRecorded: "stream not recorded", doctorNoValidation: "no validation result recorded", doctorNoTest: "No test evaluation is recorded yet - the numbers above are validation results.", doctorResearch: "Research run", doctorProbes: "Infrastructure tests, not research results", doctorNoChart: "No validation-accuracy-by-epoch record exists, so no chart is shown.", doctorNoRunRecord: "no run record - nothing was written for this run", doctorLoadedNow: "Page loaded just now", doctorNewestData: "Newest run data", doctorContact: "Questions: Hesham Abdelgany - habdelgany6@gmail.com", doctorOffer: "The repository, the notebook and the report are available on request.", doctorProject: "Two-stream action recognition on UCF101", doctorStudent: "Hesham Abdelgany", doctorDataset: "UCF101, 100 classes (Archery excluded)", doctorSplitNote: "Split: his own split, not the official UCF101 split 1", doctorReadOnly: "Read-only record of the training runs", supersededChip: "superseded", flowOnly: "Flow alone", rgbOnly: "RGB alone", fused: "Fused", testSplit: "Test split \u00b7 3,742 clips \u00b7 one convention", resultsAsOf: "Numbers as of",
    inAppBrowser: "Open in Chrome / Safari",
    popupBlocked: "Popup blocked", popupClosed: "Google window closed", useRedirect: "Continue in this tab", signingInHint: "Finish in the Google window", signInCancelled: "Sign-in cancelled", unauthorizedDomain: "Domain not authorized",
    signInFailed: "Sign-in didn't finish — try again", signInRetry: "Sign-in didn't finish — try again", authUnavailable: "Sign-in unavailable",
    endpointUnreachable: "Offline", membersUnreachable: "Could not load the members list — the app is not connected to the server", lastGood: "·",
    quotaWarning: "Quota warning", myQuota: "My GPU quota", gpuQuota: "GPU quota", total: "Total",
    of: "of", updated: "Updated", exitCode: "Exit code",
    targetSteps: "Target steps", epochs: "Epochs", stepsLost: "Steps redone",
    showKey: "Show", hideKey: "Hide", gateAtAdd: "Gate when queued", ready: "Ready",
    lastRead: "Last read", billed: "Supervisor estimate", gap: "Gap", cpu: "CPU",
    attemptsDay: "Day", lastWhy: "Reason", kernel: "Kernel", session: "Session",
    field: "Field", group: "Group", value: "Value", fromFile: "From",
    example1: "Why is flow-001 paused?", example2: "Which account has the most GPU time left?",
    example3: "What is the best result so far?", readOnlyChat: "Read-only",
    tokenOnFile: "Key on file", remove: "Remove", waitingCount: "Waiting",
    longRun: "Long-run threshold", checkedAt: "Checked",
    unassigned: "unassigned", teamAccount: "team account",
    statusRunning: "running", statusWaiting: "waiting", statusWaitingToStart: "waiting to start",
    statusStarting: "starting", statusPaused: "paused", statusPausedBetween: "paused between sessions",
    statusDone: "finished", statusFinished: "finished", statusFailed: "failed", statusStalled: "stalled",
    statusNotAdvancing: "not advancing", statusQueued: "queued", statusDispatched: "dispatched",
    statusCancelled: "cancelled", statusComplete: "finished", statusHeld: "held", statusBearer: "token", statusBasic: "basic auth",
    gatePass: "pass", gateFail: "fail", gateSelf: "self", gateMissing: "missing", gateStale: "stale", gateRunning: "running", asOf: "as of", ago: "ago",
    nightOpenNow: "open now", nightOpensAt: "opens at", cairo: "Cairo",
    candidates: "Runs to resume", noCandidates: "No runs to resume", candidate: "Action",
    chatAssistant: "Run assistant", kagglePanel: "Kaggle panel", supervisorBilled: "supervisor estimate",
    suggest: "suggest", restart: "restart", none: "none", stop: "Stop", tapAgainStop: "Tap again to stop", stopping: "Stopping", stopUnavailable: "Stop unavailable here", reason: "Reason", clearFilters: "Clear filters", filters: "Filters", theme: "Appearance", lightTheme: "Light", darkTheme: "Dark", switchTheme: "Switch theme", runActivityOld: "Run activity last moved", dataFresh: "Data read", dataStale: "Data is stale", quotaUnknownReason: "No Kaggle reading yet", quotaNoRecordReason: "No quota record yet", historical: "historical record", historicalRunning: "not running now (old record)", stepChart: "Steps over time", checked: "Checked", current: "current", contactOwner: "Ask the owner to check the Kaggle quota reading", quotaAction: "What to do", pausedNote: "Paused runs can be resumed and use no GPU quota while paused — resuming still needs a free account, quota left, and a passing smoke gate", filterDefs: "Waiting: queued, not started · Paused: stopped between sessions, resumable · Stalled: started but not advancing", lastSeen: "Last seen", endReason: "End reason", durationNotRecorded: "duration not recorded", historySample: "Sampled rows — gaps between training cycles are expected; rows recorded together share one timestamp", stepNotReported: "not reported", completedAt: "session ended", finishedAt: "Finished at", stepsWord: "steps", completionNote: "Kaggle completion time; last activity not recorded", detailLoading: "Loading…", freshnessAge: "ago", info: "Details", resumeRun: "Resume", open: "Open", willStart: "Selected", selected: "Selected", chooseRun: "Choose a run", chooseToStart: "Choose a run, then check accounts", compareCount: "Select to compare", answersHere: "Answers appear here", logOld: "Experiment log is old", pageNotFound: "Page not found", refreshing: "Refreshing", build: "Build", weeklyLimit: "Weekly limit", panelRead: "Panel read", boardChecked: "Board checked", stateCol: "State", acceptedWord: "Owner approved", startAnytimeLabel: "Long runs outside night window", perDay: "/ day", bestTop1: "Validation Top-1", hoursLeftLabel: "hours left", nothingRunning: "Nothing running", noRunRunning: "No run is running", noTrackedRun: "No tracked run is running", bestResultField: "the best-result field", metricLabel: "Metric", noQuotaFigure: "no quota figure for this week", untrackedPresumedLive: "still live on Kaggle — using GPU quota now", endpointStarting: "The endpoint did not answer — it may still be starting", endpointUnreadable: "The server answered but the reply could not be read — try again", justNow: "just now", totalRuns: "Tracked runs", shownRuns: "shown", matchesLabel: "match the search", runEndReason: "Run end reason", sessionEndReasonLabel: "Session end reason", chartFrom: "From", askOwnerPath: "Ask about this run", historyRecent: "showing the most recent", untrackedRunning1: "untracked kernel running on Kaggle", untrackedRunningN: "untracked kernels running on Kaggle", untrackedRunningNote: "Kaggle reports this kernel running — it is using GPU quota now", untrackedMayRun1: "untracked kernel may still be using GPU quota", untrackedMayRunN: "untracked kernels may still be using GPU quota", untrackedLastRunLabel: "last ran", openOnKaggle: "Open on Kaggle", atReading: "at", usageSinceUnknown: "usage since then unknown", staleReadingChip: "old reading", valTop1: "Validation Top-1", fromEpochStep: "from epoch", interimNote: "interim — run not finished", gateVerdictPass: "passes", gateVerdictFail: "does not pass", gateVerdictStale: "cannot be confirmed now", gateVerdictNone: "no result yet", gateWhyStale: "the check is stale — check accounts & gate again", gateWhyNotStartable: "the smoke run cannot be started again", gateWhyFail: "the smoke run did not pass", gateWhyPass: "the smoke run passed", resumeHelp: "opens Start with this run selected — the next session continues from step", runningCount: "running", nothingNeedsYou: "Nothing needs you", showRuns: "Show runs", showingRuns: "Showing runs · tap to clear", close: "Close", progress: "Progress", you: "You", duplicateEmail: "duplicate email", kaggleReported: "Quota figure read by hand, not automatic", kaggleListRead: "Kaggle list read", supervisorChecked: "Supervisor checked", frontendReceived: "Data received in this browser", trainingMoved: "Training last advanced", stopRequested: "Stop requested", stopStillQuota: "Still using GPU quota until it stops", stopStopped: "Stop requested — kernel ended, no longer using GPU quota", stopUnreachable: "Could not reach the run — it may still be using GPU quota", buildMeaning: "frontend version", quotaFromReading: "from a reading", lastKnownReading: "last known reading", quotaExhausted: "quota exhausted", chatPlaceholder: "Ask about a run, an account, or the best result", notePlaceholder: "Optional note", doctorLabelPlaceholder: "e.g. weekly check", doctorHelp: "Read-only status page for the supervisor, no sign-in. Anyone with the link can see run status, so share it only with them", readOnlyHelp: "Read-only: it answers questions only and cannot start, stop or change runs", failedNoReason: "failed — no reason recorded", scrollHint: "scroll sideways for more", owner: "Owner", latestEvents: "Latest events", heldRuns: "held", heldNotStarted: "held, not started", boardRuns: "Board runs", offBoardRuns: "off the board", experimentRuns: "Experiment runs", heldExplanation: "Held runs are in Experiments and are not on the Board until released", shownOf: "shown", runsWithoutSessions: "runs without sessions", finishedNoStart: "Finished runs cannot be started or queued", quotaUsedPct: "Quota used", compareMax: "Compare (max 4)", noFreshAccount: "No account with a fresh reading", staleAccount: "Stale reading — not treated as available", chartCurrent: "Current step", cleanExit: "ended cleanly (exit 0)", pausedSession: "paused between sessions", sort: "Sort", screens: "Screens", expires: "Expires", showMore: "Show more", tapAgain: "Tap again to confirm", working: "Working", unknownOutcome: "Outcome unknown — check the current state before retrying", gateRequired: "Smoke gate result required — check accounts & gate again", pickStale: "Check is stale — check accounts & gate again", runningNoStart: "Already running — cannot start or queue again", supervisorUnknown: "Supervisor state unknown", runningMismatch: "Running counts do not match between runs and accounts", lastSuccessfulRead: "Last successful read", dataMayBeStale: "Data may be stale", incompleteData: "Some data could not be verified", noRunRecords: "This run has not written any session or step records yet", panelAgeUnknown: "panel age unknown", versionMismatch: "A different frontend version is published", reload: "Reload", duplicateActionDisabled: "Action disabled until records are merged", requestFailed: "Request failed", backendBusy: "Server busy — try again", notOwner: "Owner only", alreadyRunning: "Already running", quotaExhaustedMsg: "GPU quota exhausted", accountBusy: "Account is busy", invalidRequest: "Invalid request", invalidEmail: "Enter a valid email address", rateLimited: "Too many requests — wait and retry", doctorStale: "Doctor-view data is stale", limitUnknown: "limit unknown", heldNoAccount: "Held runs have no account yet", usedHours: "Hours used", leftHours: "Hours left", autoTheme: "Auto (system)", inviteMember: "Invite member", inviteEmail: "Email to invite", invite: "Invite", inviting: "Inviting", invited: "Invited — they can now join; owner approval is still required", inviteHelp: "Adds the address to the allowlist only — no email, no approval", searchExperiments: "Search title, run ID or state", allStates: "All states", expState: "State filter", fetchOne: "1 fetch", fetchMany: "fetches", contradiction: "records disagree", failedCleanExit: "recorded as failed, but ended cleanly (exit 0) — records disagree", quotaHelp: "GPU hours for this Kaggle account in the current weekly window, from Kaggle's own quota statistics. Hours left = the allowance Kaggle reports minus hours used, and a running session adds the time since that reading. A stale or missing reading is never treated as available", apiSource: "Kaggle quota API", countingNow: "counting now", apiReadAt: "Read from Kaggle", apiFailed: "Kaggle quota API did not answer", acctPending: "key saved, waiting for the probe", acctNoKey: "no key stored", acctNoUser: "no Kaggle username", acctUnknown: "not measured yet", accountState: "Account state", overLimit: "over limit by", usedWord: "used", burningNow: "burning", overShort: "over", atLeast: "at least", kernelNotRecorded: "kernel id: not recorded on the run, so the run is named instead", gpuWord: "GPU", cpuWord: "CPU", untrackedChip: "untracked", untrackedUnknownChip: "accelerator unknown", minShort: "min", andMore: "and", resetIn: "reset in", accelerator: "Accelerator", modeHelp: "Suggest only proposes; auto resumes on its own and spends GPU quota with nobody watching", panelSubmittedBy: "submitted by owner", panelSubmitterUnknown: "submitter not recorded", untrackedKernel: "Untracked kernel", untrackedNote: "on Kaggle but no run record here — it may still be using GPU quota", windowStarted: "Window started", searchLabel: "Search runs", noReading: "No reading", startFilterNote: "Only startable runs are listed — finished, held and running runs are excluded", startableWord: "startable", gateHelp: "Smoke gate: a short test run must pass before a long run starts", needsHelp: "Paused or failed runs that need a decision", doctorLabelHelp: "A name for this link so you can tell links apart; it does not change who can open it", missingLegend: "\u201cNot reported\u201d = the source sent nothing · \u201cnot recorded\u201d = no record was kept · \u201cnot measured yet\u201d = no quota reading · — = not applicable", yours: "Yours", smokeStaleChip: "Stale — check again", dateContradiction: "Records disagree: a session ended after this run was last updated", pausedInNeeds: "in Needs you", switchTo: "Switch to", approvedByOwner: "by owner", endReasonLabel: "End reason"
  },
  ar: {
    board: "اللوحة", start: "البدء", queue: "قائمة الانتظار", resume: "الاستئناف التلقائي", ops: "العمليات",
    experiments: "التجارب", chat: "المحادثة", members: "الأعضاء", doctor: "متابعة المشرف", switchLang: "Switch to English",
    signIn: "المتابعة باستخدام Google", signOut: "تسجيل الخروج", signingIn: "جارٍ تسجيل الدخول", signInTitle: "تسجيل الدخول",
    joinTitle: "الانضمام إلى Teamdash", name: "الاسم", email: "البريد الإلكتروني", kaggleUser: "اسم مستخدم Kaggle",
    kaggleKey: "مفتاح Kaggle", join: "انضم", joining: "جارٍ فحص المفتاح",
    waitingProbe: "اختبار الاتصال جارٍ", waitingApproval: "بانتظار الموافقة",
    rejected: "مرفوض", refreshStatus: "تحديث", probeRetry: "إعادة الفحص", refresh: "تحديث", retry: "إعادة المحاولة",
    loading: "جارٍ التحميل", readingBoard: "جارٍ التحميل", readingRunList: "جارٍ التحميل",
    unknown: "غير معروف", notRecorded: "غير مسجل", noResult: "لا نتيجة بعد", notCounted: "غير مقاسة بعد", unknownTitle: "غير معروف", notRecordedTitle: "غير مسجل",
    noStep: "غير مُبلَّغة", planUnknown: "الخطة غير معروفة", missing: "غير مُبلَّغ", notReported: "غير مُبلَّغ", zero: "صفر",
    stale: "قديمة", lastMoved: "آخر نشاط", supervisorSeen: "آخر ظهور للمشرف",
    readAt: "وقت القراءة", source: "المصدر", used: "المستخدم", left: "المتبقي", reset: "التجديد",
    free: "متاح", busy: "مشغول", runningNow: "الحالة الآن", lastKnown: "آخر حالة معروفة", account: "الحساب",
    searchRuns: "ابحث بالعنوان أو رقم التشغيلة أو الحساب أو الحالة (مثل: متوقفة)", all: "الكل", sortNewest: "الأحدث", sortBest: "أفضل نتيجة ⁦(Top-1)⁩", sortName: "الاسم (العنوان)",
    noRuns: "لا توجد تشغيلات", noMatch: "لا توجد نتائج مطابقة", clearFilter: "كل الحسابات",
    step: "الخطوة", best: "أفضل نتيجة", bestStep: "أفضل خطوة", sessions: "الجلسات", history: "السجل",
    epoch: "الحقبة", trainLoss: "خسارة التدريب", valLoss: "خسارة التحقق", top1: "دقة التحقق (Top-1)", top5: "أفضل خمس نتائج (Top-5)",
    state: "الحالة", started: "وقت البدء", minutes: "المدة", resumed: "استُؤنفت", yes: "نعم", no: "لا",
    runSmoke: "تشغيل الاختبار", tapAgainSmoke: "اضغط مجددًا لتشغيل الاختبار", pickRun: "التشغيلة", checkNow: "فحص الحسابات والبوابة",
    gate: "بوابة الاختبار", needHours: "المدة التقديرية", hours: "ساعة", recommended: "المقترح",
    startAnyway: "البدء رغم عدم نجاح بوابة الاختبار بعد", startOn: "البدء على",
    tapAgainStart: "اضغط مجددًا للبدء", starting: "جارٍ البدء", startedOk: "بدأت",
    noAccount: "لا يوجد حساب متاح", chooseAccount: "الحساب",
    priority: "الأولوية", low: "منخفضة", normal: "عادية", high: "عالية", deadline: "الموعد النهائي",
    note: "ملاحظة", wantAccount: "الحساب", auto: "تلقائي", startAnytime: "يجوز بدء التشغيلة الطويلة خارج نافذة الليل",
    reviewQueue: "مراجعة", queueReviewHeading: "أضف تشغيلة إلى القائمة", confirmQueue: "اضغط مجددًا", queued: "أُضيفت إلى قائمة الانتظار", queueEmpty: "قائمة الانتظار فارغة", position: "الترتيب في القائمة", waitingFor: "بانتظار",
    cancel: "إلغاء", nightWindow: "نافذة الليل", freeAccounts: "الحسابات المتاحة",
    modeOff: "متوقف", modeSuggest: "الاقتراح فقط", modeAuto: "إعادة التشغيل تلقائيًا",
    maxPerDay: "الحد الأقصى لإعادة التشغيل لكل تشغيلة يوميًا", minQuota: "الحد الأدنى للساعات المتبقية في الحساب",
    attempts: "المحاولات", noAttempts: "لا توجد محاولات", save: "حفظ", saved: "تم الحفظ",
    needsYou: "يحتاج إلى تدخل", ownerOnlyResume: "يمكن للمالك فقط استئناف التشغيلة المتوقفة. افتحها لعرض التفاصيل، ثم اطلب من المالك استئنافها.", needsNotRepeated: "التشغيلات الواردة أعلاه في «يحتاج إلى تدخل» لا تتكرر في هذه القائمة.", accounts: "الحسابات", events: "الأحداث", newDoctorLink: "رابط جديد لصفحة الدكتور",
    doctorLabel: "اسم الرابط", copy: "نسخ", copied: "تم النسخ", revoke: "إلغاء الرابط",
    ownerOnly: "للمالك فقط", ask: "إرسال", question: "السؤال",
    thinking: "جارٍ التفكير", runsWord: "تشغيلة", specsWord: "مواصفة",
    approve: "اعتماد", decline: "رفض", approved: "معتمد", pending: "قيد الانتظار",
    rejectedWord: "مرفوض", mode: "طريقة الوصول", keySaved: "المفتاح محفوظ", probe: "اختبار الاتصال",
    kaggleAcceptedAt: "وقت القبول", noKeyYet: "لا يوجد مفتاح",
    probeRunning: "اختبار الاتصال جارٍ", probeFailed: "فشل اختبار الاتصال", probeOk: "نجح اختبار الاتصال",
    membersEmpty: "لا يوجد أعضاء", compare: "مقارنة", pickMore: "اختر تشغيلة أخرى",
    pickRuns: "اختر من تشغيلتين إلى 4 تشغيلات", nothingDiffers: "لا توجد فروق",
    fieldsDiffer: "من الحقول المقارنة مختلفة", generatedAt: "وقت إنشاء السجل",
    doctorInvalid: "رابط غير صالح", checkingLink: "جارٍ الفحص",
    doctorKey: "مفتاح متابعة المشرف", openDoctor: "فتح", label: "الاسم",
    doctorKeyRequired: "المفتاح مطلوب", noExpiry: "بلا انتهاء", interimChip: "مؤقتة", noTestChip: "لا نتيجة اختبار — تحقق فقط", doctorStreamCaveat: "السجل لا يذكر أي مسار ينتمي إليه كل رقم.", newerThanLog: "أحدث على اللوحة من السجل", landingLine: "لوحة خاصة لمتابعة تشغيلات التدريب على Kaggle. تسجيل الدخول مقصور على الحسابات التي أضافها المالك.", ofWord: "من", splitLabel: "التقسيم", streamLabel: "المسار", epochLabel: "الحقبة", streamNotRecorded: "المسار غير مسجل", doctorNoValidation: "لا نتيجة تحقق مسجلة", doctorNoTest: "لا يوجد تقييم على مجموعة الاختبار حتى الآن — الأرقام أعلاه نتائج تحقق.", doctorResearch: "تشغيلة البحث", doctorProbes: "اختبارات بنية تحتية، وليست نتائج بحث", doctorNoChart: "لا يوجد سجل لدقة التحقق حسب الحقبة، لذلك لا يُعرض رسم.", doctorNoRunRecord: "لا سجل تشغيلة — لم يُكتب شيء لهذه التشغيلة", doctorLoadedNow: "حُمّلت الصفحة الآن", doctorNewestData: "أحدث بيانات تشغيلة", doctorContact: "للأسئلة: هشام عبد الغني — habdelgany6@gmail.com", doctorOffer: "المستودع ودفتر العمل والتقرير متاحة عند الطلب.", doctorProject: "التعرف على الأفعال بمسارين على UCF101", doctorStudent: "هشام عبد الغني", doctorDataset: "UCF101، 100 فئة (باستثناء Archery)", doctorSplitNote: "التقسيم: تقسيمه الخاص، وليس التقسيم الرسمي الأول في UCF101", doctorReadOnly: "سجل للقراءة فقط لتشغيلات التدريب", supersededChip: "قديم — استُبدل", flowOnly: "الفلو وحده", rgbOnly: "RGB وحده", fused: "المدمج", testSplit: "مجموعة الاختبار \u00b7 3,742 مقطعًا \u00b7 طريقة واحدة", resultsAsOf: "الأرقام كما في",
    inAppBrowser: "افتح في Chrome أو Safari",
    popupBlocked: "حُظرت النافذة المنبثقة", popupClosed: "أُغلقت نافذة Google", useRedirect: "المتابعة في علامة التبويب نفسها", signingInHint: "أكمل في نافذة Google", signInCancelled: "أُلغي تسجيل الدخول", unauthorizedDomain: "النطاق غير مصرح به",
    signInFailed: "لم يكتمل تسجيل الدخول، حاول مجددًا", signInRetry: "لم يكتمل تسجيل الدخول، حاول مجددًا", authUnavailable: "تسجيل الدخول غير متاح",
    endpointUnreachable: "غير متصل", membersUnreachable: "تعذر تحميل قائمة الأعضاء — التطبيق غير متصل بالخادم", lastGood: "·",
    quotaWarning: "تحذير الحصة", myQuota: "حصة GPU الخاصة بي", gpuQuota: "حصة GPU", total: "الإجمالي",
    of: "من", updated: "آخر تحديث", exitCode: "رمز الخروج",
    targetSteps: "الخطوات المستهدفة", epochs: "دورات التدريب", stepsLost: "الخطوات المعادة",
    showKey: "إظهار", hideKey: "إخفاء", gateAtAdd: "البوابة عند الإضافة", ready: "جاهزة",
    lastRead: "آخر قراءة", billed: "تقدير المشرف", gap: "الفجوة", cpu: "وحدة المعالجة",
    attemptsDay: "اليوم", lastWhy: "السبب", kernel: "النواة", session: "الجلسة",
    field: "الحقل", group: "المجموعة", value: "القيمة", fromFile: "من",
    example1: "لماذا توقفت flow-001؟", example2: "أي حساب تبقى فيه أكبر وقت GPU؟",
    example3: "ما أفضل نتيجة حتى الآن؟", readOnlyChat: "للقراءة فقط",
    tokenOnFile: "المفتاح محفوظ", remove: "إزالة", waitingCount: "بانتظار البدء",
    longRun: "حد التشغيلة الطويلة", checkedAt: "وقت الفحص",
    unassigned: "غير مسندة", teamAccount: "حساب الفريق",
    statusRunning: "قيد التشغيل", statusWaiting: "بانتظار البدء", statusWaitingToStart: "بانتظار البدء",
    statusStarting: "جارٍ البدء", statusPaused: "متوقفة مؤقتًا", statusPausedBetween: "متوقفة بين الجلسات",
    statusDone: "منتهية", statusFinished: "منتهية", statusFailed: "فاشلة", statusStalled: "متعثرة",
    statusNotAdvancing: "لا تتقدم", statusQueued: "في قائمة الانتظار", statusDispatched: "بدأت",
    statusCancelled: "ملغاة", statusComplete: "منتهية", statusHeld: "محتجزة", statusBearer: "بالمفتاح", statusBasic: "مصادقة أساسية",
    gatePass: "ناجحة", gateFail: "فاشلة", gateSelf: "ذاتية", gateMissing: "مفقودة", gateStale: "قديمة", gateRunning: "قيد التشغيل", asOf: "وفق قراءة", ago: "مضت",
    nightOpenNow: "مفتوحة الآن", nightOpensAt: "تفتح في", cairo: "القاهرة",
    candidates: "تشغيلات للاستئناف", noCandidates: "لا توجد تشغيلات للاستئناف", candidate: "الإجراء",
    chatAssistant: "مساعد التشغيلات", kagglePanel: "لوحة Kaggle", supervisorBilled: "تقدير المشرف",
    suggest: "اقتراح", restart: "إعادة تشغيل", none: "لا إجراء", stop: "إيقاف", tapAgainStop: "اضغط مجددًا للإيقاف", stopping: "جارٍ الإيقاف", stopUnavailable: "الإيقاف غير متاح", reason: "السبب", clearFilters: "مسح المرشحات", filters: "المرشحات", theme: "المظهر", lightTheme: "فاتح", darkTheme: "داكن", switchTheme: "تبديل المظهر", runActivityOld: "آخر نشاط للتشغيلات", dataFresh: "وقت قراءة البيانات", dataStale: "البيانات قديمة", quotaUnknownReason: "لا توجد قراءة من Kaggle بعد", quotaNoRecordReason: "لا يوجد سجل حصة بعد", historical: "سجل قديم", historicalRunning: "ليست قيد التشغيل الآن (سجل قديم)", stepChart: "الخطوات عبر الوقت", checked: "وقت الفحص", current: "الحالي", contactOwner: "اطلب من المالك فحص قراءة حصة Kaggle", quotaAction: "المطلوب", pausedNote: "يمكن استئناف التشغيلة المتوقفة ولا تُستهلك حصة GPU أثناء التوقف — لكن الاستئناف يحتاج إلى حساب متاح وحصة متبقية وبوابة اختبار ناجحة", filterDefs: "بانتظار البدء: في القائمة ولم تبدأ · متوقفة مؤقتًا: بين الجلسات ويمكن استئنافها · متعثرة: بدأت ولا تتقدم", lastSeen: "آخر رصد", endReason: "سبب الانتهاء", durationNotRecorded: "المدة غير مسجلة", historySample: "هذه صفوف من عينة — الفجوات بين دورات التدريب متوقعة؛ والصفوف المسجلة معًا لها التوقيت نفسه", stepNotReported: "غير مُبلَّغة", completedAt: "انتهت الجلسة", finishedAt: "انتهت في", stepsWord: "خطوة", completionNote: "وقت اكتمال Kaggle؛ آخر نشاط غير مسجل", detailLoading: "جارٍ التحميل…", freshnessAge: "مضت", info: "التفاصيل", resumeRun: "استئناف", open: "فتح", willStart: "المُختارة", selected: "المُختارة", chooseRun: "اختر تشغيلة", chooseToStart: "اختر تشغيلة ثم افحص الحسابات", compareCount: "اختيار للمقارنة", answersHere: "تظهر الإجابات هنا", logOld: "سجل التجارب قديم", pageNotFound: "الصفحة غير موجودة", refreshing: "جارٍ التحديث", build: "الإصدار", weeklyLimit: "الحد الأسبوعي", panelRead: "قراءة اللوحة", boardChecked: "فحص اللوحة", stateCol: "الحالة", acceptedWord: "وافق المالك", startAnytimeLabel: "التشغيلات الطويلة خارج نافذة الليل", perDay: "/ يوم", bestTop1: "دقة التحقق (Top-1)", hoursLeftLabel: "ساعة متبقية", nothingRunning: "لا شيء قيد التشغيل", noRunRunning: "لا توجد تشغيلة قيد التشغيل", noTrackedRun: "لا توجد تشغيلة متتبعة قيد التشغيل", bestResultField: "حقل أفضل نتيجة", metricLabel: "المقياس", noQuotaFigure: "لا توجد قراءة حصة لهذا الأسبوع", untrackedPresumedLive: "ما تزال تعمل على Kaggle — تستهلك حصة الآن", endpointStarting: "لم يستجب الخادم — قد يكون ما زال يبدأ التشغيل", endpointUnreadable: "استجاب الخادم لكن تعذّرت قراءة الرد — أعد المحاولة", justNow: "الآن", totalRuns: "تشغيلات متتبعة", shownRuns: "معروضة", matchesLabel: "تطابق البحث", runEndReason: "سبب انتهاء التشغيلة", sessionEndReasonLabel: "سبب انتهاء الجلسة", chartFrom: "من", askOwnerPath: "اسأل عن هذه التشغيلة", historyRecent: "تُعرض الأحدث", untrackedRunning1: "نواة غير متتبعة قيد التشغيل على Kaggle", untrackedRunningN: "نوى غير متتبعة قيد التشغيل على Kaggle", untrackedRunningNote: "تقرير Kaggle يقول إن هذه النواة قيد التشغيل — وهي تستهلك حصة الآن", untrackedMayRun1: "نواة غير متتبعة قد تظل تستهلك حصة GPU", untrackedMayRunN: "نوى غير متتبعة قد تظل تستهلك حصة GPU", untrackedLastRunLabel: "آخر تشغيل على Kaggle", openOnKaggle: "فتح على Kaggle", atReading: "عند", usageSinceUnknown: "الاستهلاك بعد ذلك غير معروف", staleReadingChip: "قراءة قديمة", valTop1: "دقة التحقق (Top-1)", fromEpochStep: "من الحقبة", interimNote: "مؤقتة — التشغيلة لم تنته", gateVerdictPass: "ناجحة", gateVerdictFail: "غير ناجحة", gateVerdictStale: "لا يمكن تأكيدها الآن", gateVerdictNone: "لا نتيجة بعد", gateWhyStale: "الفحص قديم — افحص الحسابات والبوابة مجددًا", gateWhyNotStartable: "لا يمكن بدء تشغيلة الاختبار مجددًا", gateWhyFail: "تشغيلة الاختبار لم تنجح", gateWhyPass: "تشغيلة الاختبار نجحت", resumeHelp: "تفتح «ابدأ» وهذه التشغيلة مختارة — الجلسة التالية تكمل من الخطوة", runningCount: "قيد التشغيل", nothingNeedsYou: "لا شيء يحتاج إلى تدخل", showRuns: "عرض التشغيلات", showingRuns: "عرض التشغيلات · اضغط للإلغاء", close: "إغلاق", progress: "التقدم", you: "أنت", duplicateEmail: "بريد مكرر", kaggleReported: "قيمة الحصة مقروءة يدويًا وليست تلقائية", kaggleListRead: "قراءة قائمة Kaggle", supervisorChecked: "فحص المشرف", frontendReceived: "وصلت البيانات إلى هذا المتصفح", trainingMoved: "آخر تقدم للتدريب", stopRequested: "طُلب الإيقاف", stopStillQuota: "ما تزال تستهلك حصة GPU حتى تتوقف", stopStopped: "طُلب الإيقاف — انتهت النواة ولم تعد تستهلك حصة GPU", stopUnreachable: "تعذر الوصول إلى التشغيلة — قد تظل تستهلك حصة GPU", buildMeaning: "نسخة الواجهة", quotaFromReading: "آخر قراءة", lastKnownReading: "آخر قراءة معروفة", quotaExhausted: "نفدت الحصة", chatPlaceholder: "اسأل عن تشغيلة أو حساب أو أفضل نتيجة", notePlaceholder: "ملاحظة اختيارية", doctorLabelPlaceholder: "مثل: فحص أسبوعي", doctorHelp: "سجل للقراءة فقط يفتحه المشرف من الرابط، دون تسجيل دخول. يعرض التشغيلات ونتائجها، ولا يمكن منه بدء أو إيقاف أو تغيير أي تشغيلة. كل من يملك الرابط يستطيع رؤيته، فشاركه مع المشرف فقط", readOnlyHelp: "للقراءة فقط: يجيب عن الأسئلة ولا يبدأ أو يوقف أو يغيّر التشغيلات", failedNoReason: "فاشلة — لا سبب مسجل", scrollHint: "مرّر أفقيًا للمزيد", owner: "المالك", latestEvents: "أحدث الأحداث", heldRuns: "محتجزة", heldNotStarted: "محتجزة ولم تبدأ", boardRuns: "تشغيلات اللوحة", offBoardRuns: "خارج اللوحة", experimentRuns: "تشغيلات التجارب", heldExplanation: "التشغيلات المحتجزة موجودة في التجارب ولا تظهر على اللوحة حتى تُحرر", shownOf: "المعروض", runsWithoutSessions: "تشغيلات بلا جلسات", finishedNoStart: "لا يمكن بدء التشغيلة المنتهية أو إضافتها إلى قائمة الانتظار", quotaUsedPct: "الحصة المستخدمة", compareMax: "مقارنة (الحد 4)", noFreshAccount: "لا يوجد حساب بقراءة حديثة", staleAccount: "قراءة قديمة — لا تُعامل كمتاحة", chartCurrent: "الخطوة الحالية", cleanExit: "انتهت دون خطأ (رمز الخروج 0)", pausedSession: "متوقفة بين الجلسات", sort: "الترتيب", screens: "الشاشات", expires: "تنتهي في", showMore: "عرض المزيد", tapAgain: "اضغط مجددًا للتأكيد", working: "جارٍ التنفيذ", unknownOutcome: "النتيجة غير معروفة — تحقق من الحالة الحالية قبل إعادة المحاولة", gateRequired: "نتيجة بوابة الاختبار مطلوبة — افحص الحسابات والبوابة مجددًا", pickStale: "الفحص قديم — افحص الحسابات والبوابة مجددًا", runningNoStart: "قيد التشغيل بالفعل — لا يمكن بدؤها أو إضافتها مجددًا", supervisorUnknown: "حالة المشرف غير معروفة", runningMismatch: "عدد التشغيلات الجارية غير متطابق بين التشغيلات والحسابات", lastSuccessfulRead: "آخر قراءة ناجحة", dataMayBeStale: "قد تكون البيانات قديمة", incompleteData: "تعذر التحقق من بعض البيانات", noRunRecords: "لم تكتب هذه التشغيلة أي سجل جلسة أو خطوات بعد", panelAgeUnknown: "عمر قراءة اللوحة غير معروف", versionMismatch: "توجد نسخة واجهة مختلفة منشورة", reload: "إعادة التحميل", duplicateActionDisabled: "الإجراء معطل حتى تُدمج السجلات", requestFailed: "فشل الطلب", backendBusy: "الخادم مشغول — حاول مجددًا", notOwner: "للمالك فقط", alreadyRunning: "قيد التشغيل بالفعل", quotaExhaustedMsg: "نفدت حصة GPU", accountBusy: "الحساب مشغول", invalidRequest: "طلب غير صالح", invalidEmail: "أدخل بريدًا صحيحًا", rateLimited: "طلبات كثيرة — انتظر ثم حاول مجددًا", doctorStale: "بيانات متابعة المشرف قديمة", limitUnknown: "الحد غير معروف", heldNoAccount: "لا حساب للتشغيلات المحتجزة بعد", usedHours: "الساعات المستخدمة", leftHours: "الساعات المتبقية", autoTheme: "تلقائي (النظام)", inviteMember: "دعوة عضو", inviteEmail: "البريد المراد دعوته", invite: "دعوة", inviting: "جارٍ الدعوة", invited: "تمت الدعوة — يمكنه الانضمام الآن، وما تزال موافقة المالك مطلوبة", inviteHelp: "يضيف العنوان إلى قائمة الانضمام فقط — لا يرسل بريدًا ولا يوافق", searchExperiments: "ابحث بالعنوان أو رقم التشغيلة أو الحالة", allStates: "كل الحالات", expState: "مرشح الحالة", fetchOne: "طلب جلب واحد", fetchMany: "طلبات جلب", contradiction: "السجلات متعارضة", failedCleanExit: "مسجلة كفاشلة، لكنها انتهت دون خطأ (رمز الخروج 0) — السجلات متعارضة", quotaHelp: "ساعات GPU لهذا الحساب في نافذة الأسبوع الحالية، من إحصاءات الحصة في Kaggle نفسها. الساعات المتبقية هي المسموح به ناقص الساعات المستخدمة، والجلسة الجارية تضيف الوقت منذ تلك القراءة. والقراءة القديمة أو المفقودة لا تُعامل كمتاحة أبدًا", apiSource: "واجهة حصة Kaggle", countingNow: "يُحسب الآن", apiReadAt: "مقروءة من Kaggle", apiFailed: "واجهة حصة Kaggle لم تُجب", acctPending: "المفتاح محفوظ وبانتظار تأكيد البروب", acctNoKey: "لا يوجد مفتاح محفوظ", acctNoUser: "لا اسم مستخدم على Kaggle", acctUnknown: "غير مقاس بعد", accountState: "حالة الحساب", overLimit: "تجاوز الحد بـ", usedWord: "مستخدمة", burningNow: "يستهلك", overShort: "زيادة", atLeast: "على الأقل", kernelNotRecorded: "معرّف النواة غير مسجل في التشغيلة، فتُذكر التشغيلة بدلًا منه", gpuWord: "GPU", cpuWord: "CPU", untrackedChip: "غير متتبعة", untrackedUnknownChip: "النوع غير معروف", minShort: "دقيقة", andMore: "و", resetIn: "التجديد بعد", accelerator: "المعالج", modeHelp: "«اقتراح» يقترح فقط؛ «تلقائي» يستأنف من تلقاء نفسه ويستهلك حصة GPU دون متابعة", panelSubmittedBy: "أرسلها المالك", panelSubmitterUnknown: "المرسِل غير مسجل", untrackedKernel: "نواة غير متتبعة", untrackedNote: "موجودة على Kaggle ولا سجل تشغيلة لها هنا — قد تظل تستهلك حصة GPU", windowStarted: "بداية النافذة", searchLabel: "بحث التشغيلات", noReading: "لا قراءة", startFilterNote: "تظهر التشغيلات القابلة للبدء فقط — المنتهية والمحتجزة والجارية مستبعدة", startableWord: "قابلة للبدء", gateHelp: "بوابة الاختبار: يجب نجاح تشغيلة اختبار قصيرة قبل بدء تشغيلة طويلة", needsHelp: "تشغيلات متوقفة أو فاشلة تحتاج إلى قرار", doctorLabelHelp: "اسم لهذا الرابط لتمييزه عن غيره، ولا يغيّر من يستطيع فتحه", missingLegend: "«غير مُبلَّغ» = لم يرسل المصدر شيئًا · «غير مسجل» = لم يُحفظ سجل · «غير مقاسة بعد» = لا قراءة حصة · — = لا ينطبق", yours: "تشغيلتك", smokeStaleChip: "قديمة — افحص مجددًا", dateContradiction: "السجلات متعارضة: انتهت جلسة بعد آخر تحديث لهذه التشغيلة", pausedInNeeds: "في «يحتاج إلى تدخل»", switchTo: "التبديل إلى", approvedByOwner: "بواسطة المالك", endReasonLabel: "سبب الانتهاء"
  }
};
function hashScreen() {
  const h = (location.hash || "").replace("#/", "").split("?")[0];
  return SCREENS.includes(h) ? h : "board";
}
const state = {
  lang: safeGet("teamdash-lang") === "ar" ? "ar" : "en", theme: ["light","dark","auto"].includes(safeGet("teamdash-theme")) ? safeGet("teamdash-theme") : "dark",
  user: null, auth: null, authError: "", authRedirect: false, signingIn: false, signInCancelled: false,
  join: null, joinError: "", probeTimer: null, probeTries: 0,
  isOwner: null, board: null, boardReadAt: null, boardError: "", boardLoading: false,
  members: null, membersReadAt: null, membersError: "",
  screen: hashScreen(), search: "", chip: "all", sort: "newest", accountFilter: "",
  openRunId: safeGet("teamdash-open-run") || "", runDetail: null, runDetailError: "", runLoading: false, runDetailToken: 0,
  startRunId: "", pick: null, pickError: "", pickLoading: false, chosenAccount: "",
  override: false, startArmed: false, startArmedTimer: null, startBusy: false, startResult: "", startError: "", smokeArmed: "", smokeArmedTimer: null, smokeBusy: false,
  queueForm: { runId: "", want: "auto", priority: "normal", deadline: "", note: "", startAnytime: false },
  startFromResume: false, stopResult: "", queueArmed: false, queueArmedTimer: null, queueArmedForm: null, queueBusy: false, queueMsg: "", queueError: "", stopArmed: "", stopArmedTimer: null, stopBusy: false, nowMs: Date.now(),
  resume: null, resumeError: "", resumeMsg: "",
  doctorLink: null, doctorLinkError: "", doctorData: null, doctorReadAt: null, doctorError: "", doctorKey: "", doctorKeyShown: false,
  log: null, logError: "", logLoading: false, logTried: false, compareIds: [], expSearch: "", expState: "all", inviteEmail: "", inviteBusy: false, inviteMsg: "", inviteError: "",
  chat: [], chatDraft: "", resumeDirty: false, resumeDraft: null, resumeBusy: false, chatBusy: false, chatError: "", toast: "", routeError: "", refreshing: false, logStaleDismissed: false,
  authUid: "", accountGen: 0, confirmArmed: "", confirmTimer: null, busyKeys: {}, pendingMutations: {},
  joinName: "", joinUser: "", joinBusy: false, doctorLabelDraft: "", doctorBusy: false, doctorToken: 0, doctorLinkBusy: false,
  memberBusy: {}, queueCancelBusy: {}, showMore: {}, versionMismatch: "", searchTimer: null, searchComposing: false, lastSuccessfulReadAt: null
};
function t(key) { return (STR[state.lang] && STR[state.lang][key]) || STR.en[key] || key; }
/* A backend message can carry the name of the field it was checking, as in
   "no smoke is named on this run's spec (smokeRunId)". The field name is for
   the people reading the script, not for him: drop a camelCase field in
   brackets and keep the rest of the sentence. */
function stripFieldNames(text) {
  return String(text || "").replace(/\s*\(([a-z][A-Za-z0-9]*[A-Z][A-Za-z0-9]*)\)/g, "").replace(/\s{2,}/g, " ").trim();
}
function backendErrorText(message) {
  const text = stripFieldNames(String(message == null ? "" : message).trim());
  if (!text) return t("endpointUnreachable");
  const map = [
    [/only the owner|owner only|not the owner/i, "notOwner"],
    [/rate.?limit|too many/i, "rateLimited"],
    [/\bbusy\b|try again/i, "backendBusy"],
    [/quota.*(exhaust|no .*left|insufficient)|no quota/i, "quotaExhaustedMsg"],
    [/already (running|started|dispatched)/i, "alreadyRunning"],
    [/account.*busy|busy account/i, "accountBusy"],
    [/invalid|malformed|missing .*field|required/i, "invalidRequest"],
    [/smoke gate|gate (fail|missing|stale)/i, "gateRequired"],
    [/not found|no such/i, "pageNotFound"]
  ];
  for (const [re, key] of map) if (re.test(text)) return t(key) + (state.lang === "en" && text.length < 160 ? ": " + text : "");
  if (state.lang === "ar" && /^[\x00-\x7F\s.,:;()\/-]+$/.test(text)) return t("requestFailed");
  return text;
}
function mutationErrorText(err) { return err && err.unknownOutcome ? t("unknownOutcome") : t("endpointUnreachable"); }
function disarmConfirm() { state.confirmArmed = ""; if (state.confirmTimer) { clearTimeout(state.confirmTimer); state.confirmTimer = null; } }
function armConfirm(key) { disarmConfirm(); state.confirmArmed = key; state.confirmTimer = setTimeout(() => { state.confirmArmed = ""; state.confirmTimer = null; render(); }, ARM_MS); }
function confirmLabel(key, label) { return state.confirmArmed === key ? t("tapAgain") + ": " + label : label; }
function clearAccountState() {
  state.accountGen += 1;
  if (state.probeTimer) { clearTimeout(state.probeTimer); state.probeTimer = null; }
  disarmStart(); disarmSmoke(); disarmQueue(); disarmStop(); disarmConfirm();
  Object.assign(state, {
    join: null, joinError: "", probeTries: 0, isOwner: null, board: null, boardReadAt: null, boardError: "", boardLoading: false,
    members: null, membersReadAt: null, membersError: "", screen: hashScreen(), search: "", chip: "all", sort: "newest", accountFilter: "",
    openRunId: "", runDetail: null, runDetailError: "", runLoading: false, startRunId: "", pick: null, pickError: "", pickLoading: false,
    chosenAccount: "", override: false, startBusy: false, startResult: "", startError: "", smokeBusy: false,
    queueForm: { runId: "", want: "auto", priority: "normal", deadline: "", note: "", startAnytime: false },
    startFromResume: false, stopResult: "", queueBusy: false, queueMsg: "", queueError: "", stopBusy: false,
    resume: null, resumeError: "", resumeMsg: "", resumeDirty: false, resumeDraft: null, resumeBusy: false,
    doctorLink: null, doctorLinkError: "", log: null, logError: "", logLoading: false, logTried: false, compareIds: [], expSearch: "", expState: "all", inviteEmail: "", inviteBusy: false, inviteMsg: "", inviteError: "",
    chat: [], chatDraft: "", chatBusy: false, chatError: "", routeError: "", refreshing: false,
    joinName: "", joinUser: "", joinBusy: false, doctorLabelDraft: "", memberBusy: {}, queueCancelBusy: {}, busyKeys: {}, pendingMutations: {}, showMore: {}, lastSuccessfulReadAt: null
  });
  state.runDetailToken += 1;
  safeRemove("teamdash-open-run"); safeRemove("teamdash-kaggle"); safeRemove("teamdash-kaggle-uid");
}
function arPlural(n, one, two, few, many) {
  const v = Math.abs(Number(n));
  if (Math.abs(v - 1) < 0.05) return one;
  if (Math.abs(v - 2) < 0.05) return two;
  const whole = Math.abs(v - Math.round(v)) < 0.05;
  return fmtNum(n, whole ? 0 : 1) + " " + ((v >= 3 && v <= 10) ? few : many);
}
function countPhrase(n, enOne, enMany, arForms) {
  if (!isNum(n)) return t("unknown");
  if (state.lang !== "ar") return fmtNum(n, 0) + " " + (n === 1 ? enOne : enMany);
  return arPlural(n, arForms[0], arForms[1], arForms[2], arForms[3]);
}
function countText(n, enWord, arForms) {
  if (!isNum(n)) return t("unknown");
  if (state.lang !== "ar") return fmtNum(n, 0) + " " + enWord + (n === 1 ? "" : "s");
  return arPlural(n, arForms[0], arForms[1], arForms[2], arForms[3]);
}
function tableWrap(inner, label) {
  return `<div class="table-hint">${esc(t("scrollHint"))}</div><div class="tablewrap" tabindex="0" aria-label="${esc(label || t("scrollHint"))}">${inner}</div>`;
}
function cappedList(key, items, cap, fromEnd) {
  const limit = cap || 30;
  const shown = state.showMore[key] ? items : fromEnd ? items.slice(Math.max(0, items.length - limit)) : items.slice(0, limit);
  const more = items.length > limit && !state.showMore[key]
    ? `<div class="row"><span class="muted small">${esc(t("shownOf"))}: ${fmtNum(shown.length, 0)} / ${fmtNum(items.length, 0)}</span><button type="button" class="small" data-action="show-more" data-key="${esc(key)}">${esc(t("showMore"))}</button></div>` : "";
  return { shown, more };
}
function disarmStart() {
  state.startArmed = false;
  if (state.startArmedTimer) { clearTimeout(state.startArmedTimer); state.startArmedTimer = null; }
}
function armStart() {
  disarmStart();
  state.startArmed = true;
  state.startArmedTimer = setTimeout(() => { state.startArmed = false; state.startArmedTimer = null; render(); }, ARM_MS);
}
function disarmSmoke() {
  state.smokeArmed = "";
  if (state.smokeArmedTimer) { clearTimeout(state.smokeArmedTimer); state.smokeArmedTimer = null; }
}
function armSmoke(runId) {
  disarmSmoke();
  state.smokeArmed = runId;
  state.smokeArmedTimer = setTimeout(() => { state.smokeArmed = ""; state.smokeArmedTimer = null; render(); }, ARM_MS);
}
function queueSnapshot(form) {
  const f = form || state.queueForm;
  return { runId: f.runId, want: f.want, priority: f.priority, deadline: f.deadline, note: f.note, startAnytime: !!f.startAnytime };
}
function queueFormChanged(a, b) {
  return JSON.stringify(queueSnapshot(a)) !== JSON.stringify(queueSnapshot(b));
}
function queueBannerText(f) {
  return f.runId + " · " + (f.want === "auto" ? t("auto") : accountLabel(f.want)) + " · " + statusText(f.priority) + (f.deadline ? " · " + f.deadline : "") + (f.note ? " · " + f.note : "");
}
function disarmQueue() {
  state.queueArmed = false;
  state.queueArmedForm = null;
  if (state.queueArmedTimer) { clearTimeout(state.queueArmedTimer); state.queueArmedTimer = null; }
}
function armQueue(form) {
  disarmQueue();
  state.queueArmed = true;
  state.queueArmedForm = queueSnapshot(form);
  state.queueArmedTimer = setTimeout(() => { state.queueArmed = false; state.queueArmedForm = null; state.queueArmedTimer = null; render(); }, ARM_MS);
}
function disarmStop() {
  state.stopArmed = "";
  if (state.stopArmedTimer) { clearTimeout(state.stopArmedTimer); state.stopArmedTimer = null; }
}
function armStop(runId) {
  disarmStop();
  state.stopArmed = runId;
  state.stopArmedTimer = setTimeout(() => { state.stopArmed = ""; state.stopArmedTimer = null; render(); }, ARM_MS);
}
function mergeLogs(logs) {
  const valid = (logs || []).filter((l) => l && Array.isArray(l.runs));
  if (!valid.length) return null;
  const sourcesOk = valid.length, sourcesTotal = (logs || []).length;
  const ts = (l) => { const v = new Date(l.generatedAt || "").getTime(); return Number.isFinite(v) ? v : -Infinity; };
  const sorted = valid.slice().sort((a, b) => ts(a) - ts(b));
  const runsById = new Map();
  const fieldsByKey = new Map();
  sorted.forEach((log) => {
    (log.fields || []).forEach((f) => { if (f && f.key) fieldsByKey.set(f.key, f); });
    (log.runs || []).forEach((r) => {
      if (!r || !r.runId) return;
      const prev = runsById.get(r.runId);
      if (!prev) { runsById.set(r.runId, Object.assign({}, r, { values: Object.assign({}, r.values || {}) })); return; }
      const merged = Object.assign({}, prev, r, { values: Object.assign({}, prev.values || {}, r.values || {}) });
      runsById.set(r.runId, merged);
    });
  });
  const newest = sorted[sorted.length - 1];
  return Object.assign({}, newest, { generatedAt: newest.generatedAt || null, runs: Array.from(runsById.values()), fields: Array.from(fieldsByKey.values()), sourcesOk: sourcesOk, sourcesTotal: sourcesTotal, incomplete: sourcesOk < sourcesTotal });
}
function allowedScreens() { return state.isOwner === true ? SCREENS : MEMBER_SCREENS; }
function canOpenScreen(screen) { return allowedScreens().includes(screen); }
function enforceScreen() {
  if (state.isOwner !== false || state.screen === "board") return;
  state.screen = "board";
  const hash = location.hash.replace("#/", "").split("?")[0];
  if (SCREENS.includes(hash) && hash !== "board") {
    history.replaceState(null, "", location.pathname + location.search + "#/board");
  }
}
function westernDigits(value) { return String(value == null ? "" : value).replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) - 0x6f0)); }
function esc(value) {
  return westernDigits(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function richText(value) {
  const inline = (text) => esc(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`/g, "")
    .replace(/\*+/g, "")
    .replace(/^\s*>\s*/, "");
  const out = [];
  let list = "";
  const closeList = () => { if (list) { out.push("</" + list + ">"); list = ""; } };
  String(value == null ? "" : value).split(/\r?\n/).forEach((raw) => {
    const line = raw.replace(/\s+$/, "");
    let m;
    if ((m = line.match(/^\s*#{1,6}\s+(.*)$/))) { closeList(); out.push(`<div class="md-h">${inline(m[1])}</div>`); return; }
    if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) { if (list !== "ul") { closeList(); out.push("<ul>"); list = "ul"; } out.push(`<li>${inline(m[1])}</li>`); return; }
    if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { if (list !== "ol") { closeList(); out.push("<ol>"); list = "ol"; } out.push(`<li>${inline(m[1])}</li>`); return; }
    if (!line.trim()) { closeList(); out.push('<div class="md-gap"></div>'); return; }
    closeList();
    out.push(`<div class="md-p">${inline(line)}</div>`);
  });
  closeList();
  return out.join("");
}
function unknownHtml(titleKey) { const label = t(titleKey || "unknownTitle"); return `<span class="unknown-label" title="${esc(label)}">${esc(label)}</span>`; }
function isNum(value) { return typeof value === "number" && Number.isFinite(value); }
function dashHtml(titleKey) { const label = t(titleKey || "planUnknown"); return `<span class="unknown-label dash-label" title="${esc(label)}" aria-label="${esc(label)}">—</span>`; }
function runPhase(run) { return String((run && (run.phase || run.state || run.chip)) || "").toLowerCase(); }
function isFinishedRun(run) { return ["done", "finished", "complete", "completed", "cancelled", "canceled"].includes(runPhase(run)) || chipWord(run) === "done"; }
function isStartableRun(run) { return !!run && !isFinishedRun(run) && !["running", "starting", "dispatched"].includes(runPhase(run)); }
function isStoppableRun(run) { return ["running", "starting", "dispatched"].includes(runPhase(run)); }
function heldSpecs() { const boardIds = new Set(((state.board && state.board.runs) || []).map((r) => r.runId)); return dedupedSpecs().filter((x) => x.held && !boardIds.has(x.runId)); }
function hoursText(n) { if (!isNum(n)) return t("unknown"); n = Math.round(n); if (state.lang !== "ar") return fmtNum(n, 0) + " h"; if (n === 1) return "ساعة واحدة"; if (n === 2) return "ساعتان"; return fmtNum(n, 0) + (n >= 3 && n <= 10 ? " ساعات" : " ساعة"); }
function hoursUnit(n) { if (!isNum(n)) return t("unknown"); if (state.lang !== "ar") return "h"; n = Math.round(n); return (n >= 3 && n <= 10) ? "ساعات" : "ساعة"; }
function hoursLeftUnit(n) { if (!isNum(n)) return t("unknown"); n = Math.round(n); if (state.lang !== "ar") return n === 1 ? "hour left" : "hours left"; if (n === 2) return "ساعتان متبقيتان"; return (n >= 3 && n <= 10) ? "ساعات متبقية" : "ساعة متبقية"; }
function hoursLeftText(n) { if (!isNum(n)) return t("unknown"); n = Math.round(n); if (state.lang !== "ar") return fmtNum(n, 0) + " " + hoursLeftUnit(n); if (n === 1) return "ساعة واحدة متبقية"; if (n === 2) return "ساعتان متبقيتان"; return fmtNum(n, 0) + ((n >= 3 && n <= 10) ? " ساعات متبقية" : " ساعة متبقية"); }
function srcText(v) {
  const k = String(v == null ? "" : v).trim();
  if (state.lang !== "ar") return k;
  const map = { "kernel-span": "من نطاق النواة", "recorded": "مسجلة", "estimated": "تقديرية", "derived": "محسوبة" };
  return map[k.toLowerCase()] || k;
}
function durationText(minutes) {
  if (!isNum(minutes) || minutes < 0) return t("durationNotRecorded");
  const total = Math.round(minutes);
  if (total < 60) return state.lang === "ar" ? fmtNum(total, 0) + " دقيقة" : fmtNum(total, 0) + " min";
  const h = Math.floor(total / 60), m = total % 60;
  if (state.lang === "ar") return fmtNum(h, 0) + " ساعة" + (m ? " " + fmtNum(m, 0) + " دقيقة" : "");
  return fmtNum(h, 0) + " h" + (m ? " " + fmtNum(m, 0) + " min" : "");
}
function repairTitle(value) {
  return String(value == null ? "" : value)
    .replace(/\uFFFD/g, "—")
    .replace(/\s+\?\s+/g, " — ")
    .replace(/\s+\u2013\s+/g, " — ");
}
function boardErrorText() { return state.boardError ? (state.boardErrorKey ? t(state.boardErrorKey) : state.boardError) : ""; }
function reasonHtml(value, run) {
  const txt = reasonText(value, run).replace(/\s*\([a-z][A-Za-z0-9_]{2,}\)/g, "").replace(/\s*\([a-z]+RunId\)/gi, "");
  const latin = /[A-Za-z]/.test(txt) && !/[\u0600-\u06FF]/.test(txt);
  return latin ? `<bdi dir="ltr">${esc(txt)}</bdi>` : esc(txt);
}
function reasonText(value, run) {
  const text = (Array.isArray(value) ? value.join("; ") : String(value == null ? "" : value)).trim();
  if (!text) return text;
  const ar = state.lang === "ar";
  if (/the run recorded that it finished/i.test(text)) {
    const bits = [];
    if (run && run.exitCode != null) bits.push((ar ? "رمز الخروج " : "exit ") + run.exitCode);
    if (run && isNum(run.step) && isNum(run.targetSteps)) bits.push(fmtNum(run.step,0) + " / " + fmtNum(run.targetSteps,0) + " " + (ar ? "خطوة" : "steps"));
    if (run && isNum(run.step) && isNum(run.targetSteps) && run.step >= run.targetSteps) bits.push(ar ? "لا خطوات متبقية" : "no steps remaining");
    const when = run && (run.completedAt || run.kaggleCompleteAt || run.finishedAt);
    if (when) bits.unshift(fmtTime(when));
    return (ar ? "منتهية" : "Finished") + (bits.length ? " — " + bits.join(" · ") : "");
  }
  const runPhaseLc = String((run && (run.phase || run.state)) || "").toLowerCase();
  const runFinished = ["done", "finished", "complete", "completed"].includes(runPhaseLc);
  if (!ar) return text
    .replace(/^the session ended cleanly/i, runFinished ? "Finished — the session ended cleanly" : "Paused — the session ended cleanly")
    .replace(/^Kaggle reported the kernel complete/i, "Finished — Kaggle reported the kernel complete")
    .replace(/^Kaggle reported the kernel ended in error/i, "Failed — Kaggle reported the kernel ended in error")
    .replace(/^the run recorded that it (?:died|failed)/i, "Failed — the run recorded a failure")
    .replace(/^the run recorded a failure/i, "Failed — the run recorded a failure")
    .replace(/([\d.]+) h ago/gi, function (_, n) { return n + (Number(n) === 1 ? " hour ago" : " hours ago"); })
    .replace(/([\d.]+) d ago/gi, function (_, n) { return n + (Number(n) === 1 ? " day ago" : " days ago"); })
    .replace(/([\d.]+) min ago/gi, "$1 minutes ago");
  let out = text;
  const pairs = [
    [/^smoke gate:\s*/i, "بوابة الاختبار: "],
    [/\b(?:the )?session ended cleanly/gi, "انتهت الجلسة دون خطأ"],
    [/with steps left in the plan/gi, "مع بقاء خطوات في الخطة"],
    [/with plan steps remaining/gi, "مع بقاء خطوات في الخطة"],
    [/\(exit\s*(\d+)\)/gi, "(رمز الخروج $1)"],
    [/;?\s*nothing is running/gi, "؛ لا شيء قيد التشغيل"],
    [/nothing is running/gi, "لا شيء قيد التشغيل"],
    [/this run has no step target on record, so whether the plan is complete is unknown/gi, "لا يوجد هدف خطوات مسجل، فاكتمال الخطة غير معروف"],
    [/the run recorded that it died/gi, "سجلت التشغيلة توقفها"],
    [/the run recorded that it failed/gi, "سجلت التشغيلة فشلها"],
    [/the run recorded a failure/gi, "سجلت التشغيلة فشلًا"],
    [/Kaggle reported the kernel complete/gi, "أبلغ Kaggle عن اكتمال النواة"],
    [/Kaggle reported the kernel ended in error/gi, "أبلغ Kaggle عن انتهاء النواة بخطأ"],
    [/no session has been started/gi, "لم تبدأ أي جلسة"],
    [/no session record yet/gi, "لا يوجد سجل جلسة بعد"],
    [/no session record was ever written/gi, "لم يُكتب سجل جلسة قط"],
    [/its record moved/gi, "تحرك سجلها"],
    [/no record for/gi, "لا سجل منذ"],
    [/the process may have died or may be silent/gi, "قد تكون العملية توقفت أو صامتة"],
    [/there is no such run spec in the store/gi, "لا توجد مواصفة تشغيلة كهذه في المخزن"],
    [/the run spec is no longer in the store/gi, "لم تعد مواصفة التشغيلة في المخزن"],
    [/the spec is no longer in the store/gi, "لم تعد المواصفة في المخزن"],
    [/this is the smoke itself, so it is not gated/gi, "هذا هو الاختبار نفسه، فلا بوابة عليه"],
    [/no smoke is named on this run's spec, so no smoke has been proven for it/gi, "لا اختبار مذكور بالاسم في مواصفة هذه التشغيلة، فلا اختبار مثبت لها"],
    [/the spec names smoke ([^,]+), but there is no such run in the store/gi, "تذكر المواصفة اختبارًا باسم $1، لكن لا توجد تشغيلة كهذه في المخزن"],
    [/the smoke ([^ ]+) could not be read from the store, so nothing is proven/gi, "تعذرت قراءة الاختبار $1 من المخزن، فلا شيء مثبت"],
    [/the smoke ([^ ]+) is running now/gi, "الاختبار $1 قيد التشغيل الآن"],
    [/so nothing is proven yet/gi, "فلا شيء مثبت بعد"],
    [/so nothing is proven/gi, "فلا شيء مثبت"],
    [/the smoke ([^ ]+) failed/gi, "فشل الاختبار $1"],
    [/the smoke ([^ ]+) ended without recording a step, so it proves nothing/gi, "انتهى الاختبار $1 دون تسجيل خطوة، فلا يثبت شيئًا"],
    [/the smoke ([^ ]+) stopped at/gi, "توقف الاختبار $1 عند"],
    [/the gate needs/gi, "تتطلب البوابة"],
    [/the last passing smoke ([^ ]+) is/gi, "عمر آخر اختبار ناجح $1"],
    [/the code and data in the store have moved since/gi, "تغير الكود والبيانات في المخزن منذ ذلك الحين"],
    [/smoke ([^ ]+) reached/gi, "وصل الاختبار $1 إلى"],
    [/the smoke ([^ ]+) is/gi, "الاختبار $1"],
    [/in an unknown state/gi, "في حالة غير معروفة"],
    [/no reason recorded/gi, "لا سبب مسجل"],
    [/which is not a pass/gi, "وهذا ليس نجاحًا"],
    [/no step recorded/gi, "لا خطوة مسجلة"],
    [/step ([\d,]+) of its ([\d,]+) budget/gi, "الخطوة $1 من ميزانيته $2"],
    [/the account it asks for \(([^)]+)\) has no Kaggle token on the board/gi, "الحساب المطلوب ($1) لا مفتاح Kaggle له على اللوحة"],
    [/the account it asks for \(([^)]+)\) is not on the board/gi, "الحساب المطلوب ($1) ليس على اللوحة"],
    [/no account can take it right now/gi, "لا حساب يستطيع توليها الآن"],
    [/no account can take it/gi, "لا حساب يستطيع توليها"],
    [/a long run \(about ([\d.]+) h\)/gi, function (_, n) { return "تشغيلة طويلة (نحو " + hoursText(Number(n)) + ")"; }],
    [/a long run/gi, "تشغيلة طويلة"],
    [/dispatch is off in this pass/gi, "البدء متوقف في هذه الجولة"],
    [/the start failed/gi, "فشل البدء"],
    [/no answer from Kaggle/gi, "لا رد من Kaggle"],
    [/already re-started ([\d]+) times today \(cap ([\d]+)\)/gi, function (_, n, cap) { return "أُعيد بدؤها " + n + (Number(n) >= 3 && Number(n) <= 10 ? " مرات" : " مرة") + " اليوم (الحد " + cap + ")"; }],
    [/last attempt/gi, "آخر محاولة"],
    [/waiting the ([\d]+)-minute backoff/gi, function (_, n) { return "بانتظار مهلة " + arPlural(Number(n), "دقيقة واحدة", "دقيقتين", "دقائق", "دقيقة"); }],
    [/its best account has ([\d.]+) h left, under the ([\d.]+) h floor/gi, function (_, a, b) { return "أفضل حساب لها تبقى فيه " + hoursLeftText(Number(a)) + "، دون حد " + hoursText(Number(b)); }],
    [/could not be checked/gi, "تعذر فحصه"],
    [/night window closed/gi, "نافذة الليل مغلقة"],
    [/smoke ok/gi, "الاختبار ناجح"],
    [/\(exit ([^)]+)\)/gi, "(رمز الخروج $1)"],
    [/([\d.]+) hours? ago/gi, function (_, n) { return sinceAgeText(Number(n) * 60); }],
    [/([\d.]+) h ago/gi, function (_, n) { return sinceAgeText(Number(n) * 60); }],
    [/([\d.]+) days? ago/gi, function (_, n) { return sinceAgeText(Number(n) * 1440); }],
    [/([\d.]+) days? old/gi, function (_, n) { return sinceAgeText(Number(n) * 1440); }],
    [/([\d.]+) (?:minutes?|min) ago/gi, function (_, n) { return sinceAgeText(Number(n)); }],
    [/just now/gi, "الآن"],
    [/timed out|timeout/gi, "انتهت المهلة"],
    [/out of memory/gi, "نفدت الذاكرة"],
    [/kernel (?:is )?complete(?:d)?/gi, "اكتملت النواة"],
    [/kernel ended/gi, "انتهت النواة"],
    [/session ended/gi, "انتهت الجلسة"],
    [/exit code/gi, "رمز الخروج"],
    [/not started yet/gi, "لم تبدأ بعد"],
    [/no gpu (?:time )?(?:left|available)/gi, "لا وقت GPU متبقٍّ"],
    [/\bunknown\b/gi, "غير معروف"],
    [/\bstale\b/gi, "قديمة"],
    [/([\d,]+) steps/gi, "$1 خطوة"],
    [/dispatched/gi, "بدأت"],
    [/quota exhausted|no quota left|insufficient quota/gi, "نفدت الحصة"],
    [/account is busy|busy account/gi, "الحساب مشغول"],
    [/already running|already started/gi, "قيد التشغيل بالفعل"],
    [/gate (is )?(stale|missing|failed)/gi, "بوابة الاختبار غير صالحة"],
    [/only the owner/gi, "للمالك فقط"],
    [/rate.?limit|too many requests/gi, "طلبات كثيرة"],
    [/not found/gi, "غير موجود"],
    [/waiting for (a )?(free )?account/gi, "بانتظار حساب متاح"],
    [/waiting for quota/gi, "بانتظار الحصة"],
    [/kernel (is )?running/gi, "النواة قيد التشغيل"],
    [/session (is )?running/gi, "الجلسة قيد التشغيل"],
    [/no checkpoint(?: found| available)?/gi, "لا توجد نقطة حفظ"],
    [/checkpoint (?:is )?missing/gi, "نقطة الحفظ مفقودة"],
    [/waiting for (?:the )?owner(?: approval)?/gi, "بانتظار موافقة المالك"],
    [/owner approval (?:is )?required/gi, "موافقة المالك مطلوبة"],
    [/insufficient (?:gpu )?(?:quota|hours|time)/gi, "الحصة غير كافية"],
    [/weekly (?:quota )?reset/gi, "إعادة تعيين الحصة الأسبوعية"],
    [/out of quota/gi, "نفدت الحصة"],
    [/cancelled|canceled/gi, "أُلغيت"],
    [/interrupted/gi, "قُطعت"],
    [/unavailable/gi, "غير متاحة"],
    [/cannot|could not|unable to/gi, "تعذر"],
    [/failed to/gi, "فشل في"],
    [/exception|error/gi, "خطأ"],
    [/\bkernel\b/gi, "النواة"],
    [/\bsession\b/gi, "الجلسة"],
    [/\baccount\b/gi, "الحساب"],
    [/\brun\b/gi, "التشغيلة"],
    [/\bplan\b/gi, "الخطة"],
    [/\bstep\b/gi, "الخطوة"]
  ];
  pairs.forEach(([re, arText]) => { out = out.replace(re, arText); });
  out = out.replace(/\[([^\]]*)\]/g, "($1)").replace(/;/g, "\u061b").replace(/\s+\u061b/g, "\u061b");
  if (/^انتهت الجلسة/.test(out)) out = (runFinished ? "منتهية" : "متوقفة مؤقتًا") + " — " + out;
  else if (/^أبلغ Kaggle عن اكتمال/.test(out)) out = "منتهية — " + out;
  else if (/^سجلت التشغيلة (توقفها|فشلها|فشلًا)/.test(out) || /^أبلغ Kaggle عن انتهاء النواة بخطأ/.test(out)) out = "فاشلة — " + out;
  const residual = out.replace(/Kaggle|GPU|Top-1|exit|smoke|[A-Za-z]+-[0-9]+/gi, "");
  if (/[A-Za-z]{3,}/.test(residual) && !/^السبب كما سُجل/.test(out)) out = "السبب كما سُجل: " + out;
  return westernDigits(out);
}
function fmtNum(value, digits) {
  if (!isNum(value)) return t("unknown");
  return value.toLocaleString(state.lang === "ar" ? "ar-EG-u-nu-latn" : "en-US", { maximumFractionDigits: digits == null ? 2 : digits });
}
function numEl(key, value, opts) {
  if (!isNum(value)) return "";
  const digits = opts && opts.digits != null ? opts.digits : 0;
  const minDigits = opts && opts.minDigits != null ? opts.minDigits : 0;
  const locale = state.lang === "ar" ? "ar-EG-u-nu-latn" : "en-US";
  return `<number-flow data-nf="${esc(key)}" data-nf-value="${value}" data-nf-digits="${digits}" data-nf-mindigits="${minDigits}" data-nf-locale="${esc(locale)}">${esc(fmtNum(value, digits))}</number-flow>`;
}
function fmtTime(value) {
  if (!value) return t("notRecorded");
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) { const raw = westernDigits(String(value)); if (state.lang !== "ar") return raw; const months = {Jan:"يناير",Feb:"فبراير",Mar:"مارس",Apr:"أبريل",May:"مايو",Jun:"يونيو",Jul:"يوليو",Aug:"أغسطس",Sep:"سبتمبر",Oct:"أكتوبر",Nov:"نوفمبر",Dec:"ديسمبر"}; return raw.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => months[m]).replace(/\bEEST\b/g, "بتوقيت القاهرة (صيفًا)").replace(/\bEET\b/g, "بتوقيت القاهرة (شتاءً)"); }
  const tzPart = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", timeZoneName: "short", hour: "2-digit" }).formatToParts(d).find((part) => part.type === "timeZoneName");
  const tz = tzPart ? tzPart.value : "";
  const body = d.toLocaleString(state.lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Africa/Cairo" });
  if (state.lang === "ar") return westernDigits(body).replace(/\s+/g, "\u00a0") + "\u00a0بتوقيت\u00a0القاهرة" + (tz === "EEST" ? "\u00a0(صيفًا)" : "\u00a0(شتاءً)");
  return westernDigits(body) + (tz ? " " + tz : "");
}
function pctText(value, digits) {
  return isNum(value) ? value.toLocaleString(state.lang === "ar" ? "ar-EG-u-nu-latn" : "en-US", { minimumFractionDigits: digits == null ? 1 : digits, maximumFractionDigits: digits == null ? 1 : digits }) + "%" : t("noResult");
}
function pctNormalize(v, isFraction) {
  if (!isNum(v) || v < 0) return null;
  if (isFraction) return v <= 1 ? v * 100 : v <= 100 ? v : null;
  return v <= 100 ? v : null;
}
function bestValue(run) {
  if (!run || /unknown metric/i.test(String(run.bestMetric || run.metric || "")) || /unknown metric/i.test(String(run.best || ""))) return null;
  if (isNum(run.bestNum)) return pctNormalize(run.bestNum, false);
  const cell = run.values && (run.values.best_top1 || run.values.val_top1 || run.values.top1);
  if (cell && isNum(cell.v)) return pctNormalize(cell.v, true);
  if (isNum(run.bestTop1)) return pctNormalize(run.bestTop1, true);
  const text = String(run.best == null ? "" : run.best);
  const pct = text.match(/(-?[\d]+(?:\.[\d]+)?)\s*%/);
  if (pct) return pctNormalize(Number(pct[1]), false);
  const cleaned = text.replace(/\b(?:epoch|step|steps)\s*[:#]?\s*[\d,]+/gi, " ");
  const m = cleaned.match(/-?[\d]+(?:\.[\d]+)?/);
  if (m) {
    const v = Number(m[0]);
    const parsed = pctNormalize(v, v > 0 && v <= 1);
    if (parsed != null) return parsed;
  }
  // No best field, but the history rows are here: the best is their max.
  let histBest = null;
  (run.history || []).forEach((h) => {
    const hv = h ? historyPct(h.top1) : null;
    if (hv != null && (histBest == null || hv > histBest)) histBest = hv;
  });
  return histBest == null ? null : Math.round(histBest * 10) / 10;
}
function historyPct(v) { const n = pctNormalize(v, true); return n == null ? null : n; }
function wbrText(v) { return esc(v == null ? "" : v).replace(/([@.\-\/])/g, "$1<wbr>"); }
function bestHtml(run) {
  const v = bestValue(run);
  if (v == null) return unknownHtml("noResult");
  const tgt = runTarget(run);
  const prog = isNum(tgt) && isNum(run && run.step) ? run.step / tgt : null;
  const interim = prog != null && prog < 0.999 ? ` <span class="small muted">${esc(t("interimNote"))}</span>` : "";
  return `<bdi class="num" dir="ltr">${esc(pctText(v, 1))}</bdi>${interim}`;
}
function sessionStateText(run, session) {
  const why = String((session && (session.why || session.endReason || session.reason)) || "");
  if (String(session && session.state || "").toLowerCase() === "failed" && /cleanly|exit\s*0/i.test(why)) return statusText("failed") + " · " + t("contradiction");
  const label = statusText(session && session.state);
  const runLive = ["running", "starting"].includes(String(run && (run.phase || run.state) || ""));
  const sessRunning = String(session && session.state || "").toLowerCase() === "running";
  return sessRunning && !runLive ? t("historicalRunning") : label;
}
function ageText(minutes) {
  if (!isNum(minutes)) return t("unknown");
  minutes = Math.max(0, minutes);
  const ar = state.lang === "ar";
  if (minutes < 60) { const m = Math.round(minutes); return ar ? arPlural(m, "دقيقة واحدة", "دقيقتان", "دقائق", "دقيقة") : fmtNum(m,0) + " min"; }
  if (minutes < 48 * 60) {
    const h = Math.round(minutes / 60);
    if (!ar) return fmtNum(h, 0) + " h";
    if (Math.abs(h - 1) < 0.05) return "ساعة واحدة";
    if (Math.abs(h - 2) < 0.05) return "ساعتان";
    return hoursText(h);
  }
  const days = Math.max(1, Math.round(minutes / 1440));
  if (!ar) return fmtNum(days, 0) + (days === 1 ? " day" : " days");
  if (Math.abs(days - 1) < 0.05) return "يوم واحد";
  if (Math.abs(days - 2) < 0.05) return "يومان";
  return arPlural(days, "يوم واحد", "يومان", "أيام", "يوم");
}
function sinceAgeText(minutes) {
  if (!isNum(minutes)) return t("notRecorded");
  if (minutes < 1) return t("justNow");
  if (state.lang !== "ar") return ageText(minutes) + " ago";
  const a = ageText(minutes);
  const gen = { "دقيقة واحدة": "دقيقة", "دقيقتان": "دقيقتين", "ساعة واحدة": "ساعة", "ساعتان": "ساعتين", "يوم واحد": "يوم", "يومان": "يومين" }[a] || a;
  return "منذ " + gen;
}
function liveAgeMin(iso, fallbackAgeMin, payloadAt) {
  const now = state.nowMs || Date.now();
  const at = iso ? new Date(iso).getTime() : NaN;
  if (Number.isFinite(at)) return (now - at) / 60000;
  if (isNum(fallbackAgeMin)) {
    const base = payloadAt ? new Date(payloadAt).getTime() : NaN;
    const extra = Number.isFinite(base) ? Math.max(0, (now - base) / 60000) : 0;
    return fallbackAgeMin + extra;
  }
  return null;
}
function whyChip(why, run) {
  let text = reasonText(why, run);
  if (run && text) {
    const stateLabel = phaseText(run);
    [" — ", " - "].forEach((sep) => { if (text.toLowerCase().startsWith((stateLabel + sep).toLowerCase())) text = text.slice(stateLabel.length + sep.length); });
    if (text.toLowerCase() === stateLabel.toLowerCase()) text = "";
  }
  if (!text) return "";
  return `<span class="reason-text" title="${esc(text)}">${esc(text)}</span>`;
}
function infoDetails(inner, label) {
  if (!inner) return "";
  let hash = 0;
  const raw = String(inner);
  for (let i = 0; i < raw.length; i++) hash = ((hash << 5) - hash + raw.charCodeAt(i)) | 0;
  return `<details class="info-expander" data-info-key="${hash}"><summary aria-label="${esc(label || t("info"))}">i</summary><div class="info-body">${inner}</div></details>`;
}
function toastHtml() { return state.toast ? `<div class="toast" role="status" aria-live="polite">${esc(state.toast)}</div>` : ""; }
function toast(message) {
  state.toast = message;
  render();
  setTimeout(() => { if (state.toast === message) { state.toast = ""; render(); } }, 5000);
}
const READ_ACTIONS = ["runs", "memberlist", "joinstatus", "queue", "pick", "gate", "run", "poll", "version"];
const inFlightReads = new Map();
const MUTATION_ACTIONS = ["dispatch", "queueadd", "queuecancel", "memberapprove", "memberreject", "doctorlink", "doctorrevoke", "autoresume", "kaggle", "stoprequest"];
async function endpoint(body, timeoutMs) {
  const payload = Object.assign({}, body);
  const gen = state.accountGen;
  const uid = state.user ? state.user.uid : "";
  const isMutation = MUTATION_ACTIONS.includes(payload.action);
  const readKey = READ_ACTIONS.includes(payload.action) ? uid + ":" + JSON.stringify(Object.keys(payload).sort().map((k) => [k, payload[k]])) : "";
  if (readKey && inFlightReads.has(readKey)) return inFlightReads.get(readKey);
  const runEndpoint = async () => {
  let mutationKey = "";
  if (isMutation && !payload.idempotencyKey) {
    mutationKey = payload.action + ":" + JSON.stringify(Object.keys(payload).sort().map((k) => [k, payload[k]]));
    if (!state.pendingMutations[mutationKey]) {
      state.pendingMutations[mutationKey] = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    }
    payload.idempotencyKey = state.pendingMutations[mutationKey];
  }
  if (payload.action !== "doctor") {
    if (!state.user) throw new Error(t("signInFailed"));
    payload.idToken = await state.user.getIdToken();
    if (gen !== state.accountGen || (state.user && state.user.uid) !== uid) { const e = new Error("account changed"); e.staleAccount = true; throw e; }
  }
  const attempt = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs || 20000);
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      try { return await res.json(); }
      catch (parseErr) { const e = new Error("unreadable"); e.unreadable = true; throw e; }
    } catch (err) {
      if (isMutation) err.unknownOutcome = true;
      throw err;
    } finally { clearTimeout(timer); }
  };
  let result;
  try {
    result = await attempt();
    if (result && result.busy) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      result = await attempt();
    }
  } catch (err) {
    // Keep pendingMutations key so a manual retry reuses the same idempotency key.
    throw err;
  }
  if (mutationKey && result && !result.busy) delete state.pendingMutations[mutationKey];
  if (payload.action !== "doctor" && gen !== state.accountGen) { const e = new Error("account changed"); e.staleAccount = true; throw e; }
  return result;
  };
  const promise = runEndpoint();
  if (readKey) { inFlightReads.set(readKey, promise); promise.then(() => inFlightReads.delete(readKey), () => inFlightReads.delete(readKey)); }
  return promise;
}
function inAppBrowser() {
  return /WhatsApp|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent || "");
}
function boot() {
  loadEnhance();
}
async function initAuth() {
  try {
    const appMod = await import("./vendor/firebase-app.js");
    const authMod = await import("./vendor/firebase-auth.js");
    const app = appMod.getApps && appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    state.auth = authMod.getAuth(app);
    state.authMod = authMod;
    try { await authMod.getRedirectResult(state.auth); } catch (err) { state.authError = authErrorText(err); }
    authMod.onAuthStateChanged(state.auth, async (user) => {
      if (user && state.signInCancelled) {
        state.signInCancelled = false;
        try { await authMod.signOut(state.auth); } catch (err) {}
        clearAccountState(); state.authUid = "";
        state.user = null;
        render();
        return;
      }
      const nextUid = user ? user.uid : "";
      if (nextUid !== state.authUid) clearAccountState();
      state.authUid = nextUid;
      state.user = user;
      if (user) await refreshJoin();
      render();
    });
  } catch (err) {
    state.authError = t("authUnavailable");
    render();
  }
}
function authErrorText(err) {
  const code = err && err.code ? String(err.code) : "";
  if (code.includes("popup-closed") || code.includes("cancelled-popup-request")) return t("popupClosed");
  if (code.includes("popup-blocked")) return t("popupBlocked");
  if (code.includes("unauthorized-domain")) return t("unauthorizedDomain");
  if (code.includes("internal-error") || code.includes("network-request-failed")) return t("signInRetry");
  if (inAppBrowser()) return t("inAppBrowser");
  return t("signInFailed");
}
async function signIn(redirect) {
  if (!state.auth || !state.authMod) { state.authError = t("authUnavailable"); render(); return; }
  if (inAppBrowser()) { state.authError = t("inAppBrowser"); render(); return; }
  state.signingIn = true; state.signInCancelled = false; state.authError = ""; state.authRedirect = false; render();
  try {
    if (redirect) {
      await state.authMod.signInWithRedirect(state.auth, new state.authMod.GoogleAuthProvider());
      return;
    }
    await state.authMod.signInWithPopup(state.auth, new state.authMod.GoogleAuthProvider());
  } catch (err) {
    const code = err && err.code ? String(err.code) : "";
    if (state.signInCancelled) state.authError = t("signInCancelled");
    else if (code.includes("popup-blocked") || code.includes("popup-closed") || code.includes("cancelled-popup-request") || code.includes("operation-not-supported") || code.includes("internal-error")) {
      state.authError = authErrorText(err);
      state.authRedirect = true;
    } else state.authError = authErrorText(err);
  } finally { state.signingIn = false; render(); }
}
function cancelSignIn() {
  state.signInCancelled = true;
  state.signingIn = false;
  state.authError = t("signInCancelled");
  state.authRedirect = true;
  render();
}
async function signOutUser() {
  clearAccountState(); state.authUid = ""; state.user = null; render();
  try { await state.authMod.signOut(state.auth); }
  catch (err) { toast(authErrorText(err)); }
}
async function refreshJoin(retried) {
  try {
    const res = await endpoint({ action: "joinstatus" });
    if (res && res.ok) {
      state.join = res;
      state.joinError = "";
      if (res.owner === true) state.isOwner = true;
      if (res.owner === false && state.isOwner !== true) state.isOwner = false;
      if (res.kaggle) { safeSet("teamdash-kaggle", res.kaggle); safeSet("teamdash-kaggle-uid", state.authUid); }
      enforceScreen();
      if (res.next === "member") {
        await Promise.all([loadBoard(false), res.owner === false ? Promise.resolve() : loadMembers(false)]);
      }
      if (res.next === "waiting-probe") scheduleProbe();
    } else if (!retried && ((state.join && state.join.next === "member") || state.board)) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return refreshJoin(true);
    } else {
      state.joinError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
      if (state.board && (!state.join || state.join.next !== "member")) state.join = { next: "member", owner: state.isOwner === true };
      if (state.join && state.join.next === "member") loadBoard(false);
    }
  } catch (err) {
    if (!retried && ((state.join && state.join.next === "member") || state.board)) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return refreshJoin(true);
    }
    if (!retried && !state.join && !state.board) {
      state.joinError = t("endpointStarting");
      render();
      await new Promise((resolve) => setTimeout(resolve, 3000));
      return refreshJoin(true);
    }
    state.joinError = t("endpointUnreachable");
    if (state.board && (!state.join || state.join.next !== "member")) state.join = { next: "member", owner: state.isOwner === true };
    if (state.join && state.join.next === "member") loadBoard(false);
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
    const res = await endpoint({ action: "probe" });
    if (res && res.ok) { state.probeTries = 0; await refreshJoin(); return; }
    if (res && res.probe && res.probe.state === "running") {
      if (state.probeTries < 8) scheduleProbe();
      else state.joinError = res.error ? backendErrorText(res.error) : "";
    } else if (res && res.probe && res.probe.state === "failed") {
      state.joinError = res.error ? backendErrorText(res.error) : t("probeFailed");
      await refreshJoin();
      return;
    } else state.joinError = res && res.error ? backendErrorText(res.error) : "";
  } catch (err) { state.joinError = t("endpointUnreachable"); }
  if (manual) await refreshJoin(); else render();
}
async function submitJoin(event) {
  event.preventDefault();
  const form = event.target;
  if (state.joinBusy) return;
  const username = form.username.value.trim();
  const name = form.name ? form.name.value.trim() : "";
  const token = form.token.value;
  state.joinName = name; state.joinUser = username;
  state.joinError = "";
  state.joinBusy = true; render();
  try {
    const res = await endpoint({ action: "kaggle", username: username, token: token, name: name }, 45000);
    if (res && res.ok && username) { safeSet("teamdash-kaggle", username); safeSet("teamdash-kaggle-uid", state.authUid); }
    if (res && res.ok) { state.probeTries = 0; await refreshJoin(); }
    else {
      state.joinError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
    }
  } catch (err) {
    if (!err.staleAccount) state.joinError = mutationErrorText(err);
  }
  state.joinBusy = false;
  render();
}
async function loadBoard(manual) {
  if (state.boardLoading) return;
  state.boardLoading = true;
  if (manual) render();
  try {
    const res = await endpoint({ action: "runs" }, 45000);
    if (res && res.ok) {
      if (Array.isArray(res.runs)) res.runs = dedupeRuns(res.runs);
      state.board = res;
      state.boardReadAt = res.at && !Number.isNaN(new Date(res.at).getTime()) ? new Date(res.at) : new Date();
      state.lastSuccessfulReadAt = new Date(); // frontend receipt time; boardReadAt keeps payload snapshot time
      state.boardError = ""; state.boardErrorKey = "";
      const firstSpec = dedupedSpecs().find((x) => isStartableRun((state.board.runs || []).find((r) => r.runId === x.runId) || x));
      if (!state.queueForm.runId && firstSpec) state.queueForm.runId = firstSpec.runId;
      if (res.resume) state.resume = res.resume;
    } else if (res && res.join) {
      await refreshJoin();
    } else {
      state.boardErrorKey = res && res.error ? "" : "endpointUnreachable"; state.boardError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
    }
  } catch (err) { state.boardErrorKey = err && err.unreadable ? "endpointUnreadable" : (typeof navigator !== "undefined" && navigator.onLine === false) ? "endpointUnreachable" : "endpointStarting"; state.boardError = t(state.boardErrorKey); }
  state.boardLoading = false;
  render();
}
async function loadMembers(manual, retried) {
  try {
    const res = await endpoint({ action: "memberlist" });
    if (res && res.ok) {
      state.members = res.members || [];
      state.membersPayloadAt = res.at && !Number.isNaN(new Date(res.at).getTime()) ? res.at : null;
      state.membersReadAt = new Date().toISOString(); // receipt time, like the board
      state.membersError = "";
      state.isOwner = true;
    } else {
      const msg = (res && res.error) || "";
      const explicitNotOwner = /only the owner/i.test(msg);
      if (explicitNotOwner && state.isOwner !== true) {
        state.isOwner = false;
      } else if (!retried) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        return loadMembers(manual, true);
      }
      state.membersError = msg ? backendErrorText(msg) : "";
    }
  } catch (err) {
    if (!retried) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return loadMembers(manual, true);
    }
    state.membersError = t("membersUnreachable");
  }
  enforceScreen();
  if (manual) render();
}
async function memberAction(action, email) {
  const busyKey = action + ":" + String(email || "").toLowerCase();
  if (state.memberBusy[busyKey] || state.memberBusy["memberapprove:" + String(email || "").toLowerCase()] || state.memberBusy["memberreject:" + String(email || "").toLowerCase()]) return;
  if (action === "memberreject" && state.confirmArmed !== busyKey) { armConfirm(busyKey); render(); return; }
  disarmConfirm();
  state.memberBusy[busyKey] = true; render();
  try {
    const res = await endpoint({ action: action, email: email });
    if (res && res.ok) toast(t("saved"));
    else toast(res && res.error ? backendErrorText(res.error) : t("endpointUnreachable"));
  } catch (err) { if (!err.staleAccount) toast(mutationErrorText(err)); }
  delete state.memberBusy[busyKey];
  await loadMembers(true);
}
function quotaMembers() {
  return state.board && state.board.quota && Array.isArray(state.board.quota.members) ? state.board.quota.members : [];
}
function quotaFor(kaggle) {
  return quotaMembers().find((m) => m.kaggle === kaggle) || null;
}
function chipWord(run) {
  if (run.phase === "failed") return "failed";
  return run.chip || run.phase || String(run.state || "").toLowerCase() || "waiting";
}
function statusText(value) {
  const raw = String(value == null ? "" : value).trim();
  if (!raw) return t("unknown");
  const key = raw.toLowerCase().replace(/[\s-]+/g, "_");
  const map = {
    running: "statusRunning", waiting: "statusWaiting", waiting_to_start: "statusWaitingToStart",
    starting: "statusStarting", paused: "statusPaused", paused_between_sessions: "statusPausedBetween",
    done: "statusDone", finished: "statusFinished", failed: "statusFailed", died: "statusFailed",
    stalled: "statusStalled", not_advancing: "statusNotAdvancing", queued: "statusQueued",
    dispatched: "statusDispatched", cancelled: "statusCancelled", canceled: "statusCancelled",
    complete: "statusComplete", completed: "statusComplete", held: "statusHeld", hold: "statusHeld", bearer: "statusBearer", basic: "statusBasic",
    pass: "gatePass", fail: "gateFail", self: "gateSelf", missing: "gateMissing", stale: "gateStale", running_gate: "gateRunning",
    off: "modeOff", suggest: "suggest", auto: "auto", restart: "restart", none: "none",
    low: "low", normal: "normal", high: "high"
  };
  if (map[key]) return t(map[key]);
  return state.lang === "ar" ? t("unknown") : raw;
}
function phaseText(run) {
  return statusText(run.phase || run.state || run.chip || run.phaseLabel);
}
function accountLabel(value) {
  const raw = String(value == null ? "" : value).trim();
  const alias = raw.match(/^Account ([A-Z])$/);
  if (alias) return state.lang === "ar" ? "الحساب " + alias[1] : raw;
  if (!raw || raw.toLowerCase() === "unassigned") return t("unassigned");
  if (raw.toLowerCase() === "team account") return t("teamAccount");
  return raw;
}
function realAccount() {
  for (let i = 0; i < arguments.length; i++) {
    const raw = String(arguments[i] == null ? "" : arguments[i]).trim();
    if (raw && !/^(unassigned|unknown|team account|غير مُسند|غير معروف|مش متسند|مش معروف)$/i.test(raw)) return raw;
  }
  return "";
}
function sessionAccount(run, session) {
  const r = run || {}, s = session || {};
  const direct = realAccount(s.memberLabel, s.member, s.account, s.kaggle, s.memberId,
    r.memberLabel, r.member, r.account, r.kaggle, r.memberId);
  if (direct) return direct;
  const matches = new Set();
  quotaMembers().forEach((m) => {
    if (!m || !m.kaggle) return;
    if (m.running && r.runId && m.running.runId === r.runId) matches.add(m.kaggle);
    (m.sessions || []).forEach((one) => {
      if (!one || !r.runId || one.runId !== r.runId) return;
      const sameSession = s.session && one.session && String(s.session) === String(one.session);
      const sameTime = s.at && (one.recordAt || one.at) && String(s.at) === String(one.recordAt || one.at);
      if (sameSession || sameTime) matches.add(m.kaggle);
    });
  });
  return matches.size === 1 ? Array.from(matches)[0] : "";
}
function sourceText(value) {
  const key = String(value || "").toLowerCase().replace(/[\s_-]+/g, " ").trim();
  if (key === "supervisor billing" || key === "supervisor billed") return t("supervisorBilled");
  if (key === "kaggle api" || key === "kaggle quota api") return t("apiSource");
  if (key === "kaggle panel" || key === "panel read") return state.lang === "ar" ? "لوحة Kaggle" : "Kaggle panel";
  const raw = String(value == null ? "" : value).trim();
  if (!raw) return t("notReported");
  if (raw.toLowerCase() === "kaggle panel") return t("kagglePanel");
  if (raw.toLowerCase() === "supervisor billed") return t("supervisorBilled");
  return state.lang === "ar" && /^[a-z ]+$/i.test(raw) ? t("notReported") : raw;
}
function fmtTableTime(iso, local) {
  return fmtLocal(iso, local);
}
function fmtLocal(iso, local) {
  if (iso) return fmtTime(iso);
  const text = westernDigits(local || fmtTime(iso));
  const kept = String(text).replace(/\(([^()]*)\)/g, (m, inner) => "(\u00a0" + inner.replace(/ /g, "\u00a0") + "\u00a0)");
  return state.lang === "ar" ? fmtTime(kept) : kept;
}
function nightText(night) {
  const n = night || {};
  if (n.startHour == null || n.endHour == null) {
    return state.lang === "ar" ? t("unknown") : (n.text || t("unknown"));
  }
  const range = String(n.startHour).padStart(2, "0") + ":00\u2013" + String(n.endHour).padStart(2, "0") + ":00";
  const zone = n.tz && /cairo/i.test(n.tz) ? t("cairo") : (n.tz || "");
  const when = n.open ? t("nightOpenNow") : t("nightOpensAt") + " " + String(n.startHour).padStart(2, "0") + ":00";
  return range + (zone ? " " + zone : "") + " · " + when;
}
function runMovedIso(run) {
  if (!run) return null;
  return run.lastMovedAt || run.lastActivityAt || run.heartbeatAt || run.updatedAt || null;
}
function progressPct(run) {
  const target = runTarget(run);
  return isNum(run && run.step) && isNum(target) && target > 0
    ? Math.min(100, Math.max(0, run.step / target * 100)) : null;
}
function dedupeRuns(runs) {
  const byId = new Map();
  (runs || []).forEach((r) => {
    if (!r || !r.runId) return;
    const prev = byId.get(r.runId);
    if (!prev) { byId.set(r.runId, r); return; }
    const at = (x) => { const v = new Date(runMovedIso(x) || "").getTime(); return Number.isFinite(v) ? v : -Infinity; };
    if (at(r) > at(prev)) byId.set(r.runId, r);
  });
  return Array.from(byId.values());
}
function dedupedSpecs() {
  const byId = new Map();
  ((state.board && state.board.specs) || []).forEach((spec) => {
    if (!spec || !spec.runId) return;
    const prev = byId.get(spec.runId);
    if (!prev) { byId.set(spec.runId, spec); return; }
    const score = (x) => (x.held ? 0 : 4) + (x.title ? 2 : 0) + (x.targetSteps ? 1 : 0);
    if (score(spec) > score(prev)) byId.set(spec.runId, spec);
  });
  return Array.from(byId.values());
}
function resumeCandidates() {
  const byId = new Map();
  const runs = (state.board && state.board.runs) || [];
  runs.forEach((run) => {
    const phase = String(run.phase || run.state || "");
    const chip = chipWord(run);
    const dead = ["paused", "failed", "not_advancing"].includes(phase) || ["paused", "failed", "stalled"].includes(chip);
    if (!dead) return;
    const incomplete = typeof run.planIncomplete === "boolean" ? run.planIncomplete
      : isNum(run.targetSteps) && run.targetSteps > 0
      ? (!isNum(run.step) || run.step < run.targetSteps)
      : phase === "paused";
    if (!incomplete) return;
    byId.set(run.runId, { run: run, action: "", why: "" });
  });
  const extra = (state.resume && state.resume.candidates) || (state.board && state.board.resume && state.board.resume.candidates) || [];
  extra.forEach((cand) => {
    if (!cand || !cand.runId) return;
    const run = runs.find((r) => r.runId === cand.runId);
    if (!run || isFinishedRun(run) || ["running", "starting", "dispatched"].includes(runPhase(run))) { byId.delete(cand.runId); return; }
    if (!byId.has(cand.runId)) return;
    byId.set(cand.runId, { run: run, action: cand.action || "", why: state.lang === "ar" && cand.whyAr != null ? cand.whyAr : cand.why || "", account: cand.account || "" });
  });
  return Array.from(byId.values());
}
function logoMark() {
  return `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect x="2" y="2" width="28" height="28" rx="8" fill="#0b2e20" stroke="#10b981" stroke-width="2"/><path d="M9 21V11M16 24V8M23 18v-5" stroke="#34d399" stroke-width="3" stroke-linecap="round"/></svg>`;
}
function brandHtml() {
  return `<div class="brand-lockup">${logoMark()}<span>Team<span>dash</span></span></div>`;
}
function resolvedTheme() { return state.theme === "auto" ? (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : state.theme; }
function themeIcon() {
  return state.theme === "auto" ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>' : state.theme === "light"
    ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
    : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
}
function themeLabel() { const cur = state.theme === "auto" ? t("autoTheme") + " · " + (resolvedTheme() === "light" ? t("lightTheme") : t("darkTheme")) : state.theme === "light" ? t("lightTheme") : t("darkTheme"); const next = state.theme === "dark" ? t("lightTheme") : state.theme === "light" ? t("autoTheme") : t("darkTheme"); return t("theme") + ": " + cur + " (" + t("current") + "). " + t("switchTo") + " " + next; }
function themeButton() {
  return `<button type="button" class="langbtn themebtn" data-action="theme" aria-label="${esc(themeLabel())}" title="${esc(themeLabel())}" aria-pressed="${resolvedTheme() === "light" ? "true" : "false"}">${themeIcon()}</button>`;
}
function applyTheme() {
  const resolved = resolvedTheme();
  if (document.documentElement.dataset) { document.documentElement.dataset.theme = resolved; document.documentElement.dataset.themePref = state.theme; }
  if (document.documentElement.style) document.documentElement.style.colorScheme = resolved;
  document.querySelectorAll('[data-action="theme"]').forEach((el) => { el.setAttribute("aria-pressed", resolved === "light" ? "true" : "false"); el.setAttribute("aria-label", themeLabel()); el.setAttribute("title", themeLabel()); el.innerHTML = themeIcon(); });
}
function toggleTheme() { state.theme = state.theme === "dark" ? "light" : state.theme === "light" ? "auto" : "dark"; try { localStorage.setItem("teamdash-theme", state.theme); } catch (err) {} applyTheme(); }
function langButton() {
  const toArabic = state.lang === "en";
  return `<button type="button" class="langbtn" data-action="lang" lang="${toArabic ? "ar" : "en"}" aria-label="${esc(t("switchLang"))}">${toArabic ? "عربي" : "EN"}</button>`;
}
function navHtml() {
  const active = state.routeError ? "" : canOpenScreen(state.screen) ? state.screen : "board";
  const links = allowedScreens().map((s) => `<a href="#/${s}" class="${active === s ? "active" : ""}" ${active === s ? `aria-current="page"` : ""}>${esc(t(s))}</a>`).join("");
  const single = allowedScreens().length === 1;
  return `<aside class="side"><div class="brand">${brandHtml()}</div><nav class="nav">${links}</nav></aside>
  <nav class="bottomnav${single ? " single" : ""}" aria-label="${esc(t("screens"))}">${links}</nav>`;
}
function topbarHtml() {
  const busy = state.refreshing || state.boardLoading;
  return `<div class="topbar"><div class="who email-wrap" dir="ltr" title="${esc(state.user ? state.user.email : "")}">${wbrText(state.user ? state.user.email : "")}</div><div class="row topbar-actions">${themeButton()}${langButton()}${state.screen === "experiments" ? "" : `<button type="button" class="topbar-btn" data-action="refresh" ${busy ? "disabled" : ""} aria-busy="${busy ? "true" : "false"}" aria-label="${esc(busy ? t("refreshing") : t("refresh"))}">${busy ? `<span class="boot-spinner refresh-spinner" aria-hidden="true"></span> <span class="topbar-btn-label">${esc(t("refreshing"))}</span>` : `<span class="topbar-btn-label">${esc(t("refresh"))}</span>`}</button>`}<button type="button" class="topbar-btn" data-action="signout" aria-label="${esc(t("signOut"))}"><span class="topbar-btn-label">${esc(t("signOut"))}</span></button></div></div>`;
}
function buildFooter() { return `<footer class="build-footer">${esc(t("build"))} <bdi dir="ltr">${BUILD}</bdi> · ${esc(t("buildMeaning"))}</footer>`; }
function bannerHtml(kind, text) {
  if (!text) return "";
  const alert = kind === "bad";
  return `<div class="banner ${kind}" role="${alert ? "alert" : "status"}" aria-live="${alert ? "assertive" : "polite"}">${esc(text)}</div>`;
}
function doctorErrorText(message) {
  const text = String(message || "");
  if (!text) return t("doctorInvalid");
  if (/invalid|revoked|not found|no such|expired|unauthori[sz]ed|forbidden/i.test(text)) return t("doctorInvalid");
  if (/rate|too many|busy/i.test(text)) return t("endpointUnreachable");
  return state.lang === "ar" ? t("doctorInvalid") : text;
}
function ownQuotaMember() {
  const members = quotaMembers();
  const kaggle = (state.join && state.join.kaggle) || (safeGet("teamdash-kaggle-uid") === state.authUid && state.authUid ? safeGet("teamdash-kaggle") : "") || "";
  if (kaggle) {
    const mine = members.find((m) => String(m.kaggle || "").toLowerCase() === String(kaggle).toLowerCase());
    if (mine) return mine;
  }
  return null;
}
/* Kaggle's statistics are an exact base taken at one moment. A running session
   adds the time since then, so one call keeps the figure right for minutes
   instead of needing a request per minute. Every quota surface reads usedH and
   hoursLeft, so the base is applied once, before anything renders. With no base
   there is no live figure: the card falls back to its labelled reading. */
/* Why an account has no figure: the account's own state, never a borrowed
   number. Every account the app knows gets a card and this says what it is. */
function overHText(h) {
  return t("atLeast") + " " + fmtNum(h, 1) + " " + hoursUnit(h) + " " + t("overShort");
}
function accountStateText(m) {
  const st = m && m.accountState;
  if (st === "pending") return t("acctPending");
  if (st === "nokey") return t("acctNoKey");
  if (st === "nouser") return t("acctNoUser");
  if (m && m.apiError) return m.apiError;
  return t("acctUnknown");
}
function quotaLiveUsedH(m, nowMs) {
  if (!m || !isNum(m.apiUsedSec)) return null;
  const total = isNum(m.apiTotalSec) && m.apiTotalSec > 0 ? m.apiTotalSec / 3600 : null;
  let used = m.apiUsedSec / 3600;
  const at = m.apiFetchedAt ? Date.parse(m.apiFetchedAt) : NaN;
  const running = !!(m.running && m.running.runId);
  // Past the freshness window the base is stale: the number stops moving and
  // says so, instead of counting on from a reading nobody can vouch for.
  const freshMin = isNum(m.apiFreshMin) && m.apiFreshMin > 0 ? m.apiFreshMin : 10;
  const baseAgeMin = isNum(at) ? (Date.now() - at) / 60000 : Infinity;
  if (isNum(at) && running && baseAgeMin < freshMin) {
    // Count from the later of the reading and the session's own start: a
    // session that began after the reading must not be counted before it began.
    const start = m.liveStart ? Date.parse(m.liveStart) : NaN;
    const from = isNum(start) ? Math.max(at, start) : at;
    const now = isNum(nowMs) ? nowMs : Date.now();
    if (now > from) used += (now - from) / 36e5;
  }
  if (total != null && used > total) used = total;
  return used;
}
function applyLiveQuota() {
  const now = Date.now();
  quotaMembers().forEach((m) => {
    const live = quotaLiveUsedH(m, now);
    if (live !== null) {
      const total = isNum(m.apiTotalSec) && m.apiTotalSec > 0 ? m.apiTotalSec / 3600
        : (isNum(m.hoursTotal) && m.hoursTotal > 0 ? m.hoursTotal : null);
      m.usedH = Math.round(live * 100) / 100;
      m.usedFrom = "kaggle api";
      if (total) {
        const frac = live / total;
        m.hoursTotal = Math.round(total * 100) / 100;
        m.hoursLeft = Math.round(Math.max(0, total - live) * 100) / 100;
        m.usedPct = Math.round(frac * 1000) / 10;
        const warns = state.board && state.board.quota && Array.isArray(state.board.quota.warnAt) ? state.board.quota.warnAt : [];
        let level = 0;
        warns.forEach((w) => { if (isNum(w) && frac >= w) level = w; });
        m.level = level;
      }
    }
    // The reading's time, whichever field the server sent: the live backend
    // reports the figure and its source, and the payload itself carries when it
    // was read. Without this the card says "no quota figure" beside a ring that
    // shows zero, or dates the reading to a hand-read panel from days ago.
    const readIso = m.apiFetchedAt || m.figureAt || m.readAt || (state.board && state.board.at) || null;
    if (readIso && !m.apiFetchedAt) {
      const at0 = Date.parse(readIso);
      if (isNum(at0)) {
        const ageMin0 = Math.max(0, (now - at0) / 60000);
        const freshMin0 = isNum(m.apiFreshMin) && m.apiFreshMin > 0 ? m.apiFreshMin : 10;
        if (m.usedFrom === "kaggle api" || m.figureAt) {
          m.figureAt = readIso;
          m.figureAgeH = Math.round((ageMin0 / 60) * 1000) / 1000;
          m.figureStale = !(ageMin0 < freshMin0);
        }
      }
    }
    if (m.apiFetchedAt) {
      const at = Date.parse(m.apiFetchedAt);
      if (isNum(at)) {
        const ageMin = Math.max(0, (now - at) / 60000);
        const freshMin = isNum(m.apiFreshMin) && m.apiFreshMin > 0 ? m.apiFreshMin : 10;
        m.figureAgeH = Math.round((ageMin / 60) * 1000) / 1000;
        m.figureAt = m.apiFetchedAt;
        m.figureStale = !(ageMin < freshMin);
        m.ticking = !!(m.running && m.running.runId) && !m.figureStale;
      }
    }
  });
}
function quotaRing(m, prominent) {
  const quota = (state.board && state.board.quota) || {};
  const total = isNum(m.hoursTotal) && m.hoursTotal > 0 ? m.hoursTotal : isNum(quota.limitH) && quota.limitH > 0 ? quota.limitH : null;
  const measured = isNum(m.usedH);
  const pctRaw = isNum(m.usedPct) ? m.usedPct : measured && total ? m.usedH / total * 100 : null;
  const pct = pctRaw == null ? 0 : Math.min(100, Math.max(0, pctRaw));
  const level = isNum(m.level) && m.level >= 0 && m.level <= 1.5 ? m.level : pct / 100;
  const hoursLeft = isNum(m.hoursLeft) ? Math.max(0, m.hoursLeft) : measured && total ? Math.max(0, total - m.usedH) : null;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const reading0 = quotaReading(m);
  const dash = (!measured || reading0.stale || pctRaw == null) ? 0 : circumference * pct / 100;
  const reading = reading0;
  const ringClass = (!measured ? "quota-ring unknown" : level >= 0.9 ? "quota-ring bad" : level >= 0.7 ? "quota-ring warn" : "quota-ring") + (measured && reading.stale ? " stale" : "");
  const sizeClass = prominent === "compact" ? " compact" : prominent ? " prominent" : "";
  const center = measured && isNum(hoursLeft) ? fmtNum(hoursLeft, 1) : "—";
  const centerCls = measured && String(center).length > 5 ? " center-long" : "";
  const labelFull = measured && isNum(hoursLeft) ? hoursLeftUnit(hoursLeft) : measured ? t("hoursLeftLabel") : t("noReading");
  // The compact ring is 96px across: the words do not fit inside the circle at
  // any size that is still readable, and the chip beside it already says them.
  const label = prominent === "compact" ? "" : labelFull;
  const ringAria = t("gpuQuota") + ": " + center + (labelFull ? " " + labelFull : "");
  return `<div class="${ringClass}${sizeClass}" role="img" aria-label="${esc(ringAria)}">
    <svg viewBox="0 0 128 128" aria-hidden="true">
      <circle class="quota-ring-track" cx="64" cy="64" r="${radius}"></circle>
      <circle class="quota-ring-value" cx="64" cy="64" r="${radius}" stroke-dasharray="${dash.toFixed(2)} ${circumference.toFixed(2)}" data-ring="${dash.toFixed(2)}" data-ring-gap="${circumference.toFixed(2)}" data-ring-key="ring:${esc(m.kaggle || "?")}"></circle>
    </svg>
    <div class="quota-ring-center"><strong class="num${centerCls}">${measured && isNum(hoursLeft) ? numEl("ring:" + (m.kaggle || "?"), hoursLeft, { digits: 1 }) : esc(center)}</strong>${label ? `<span>${esc(label)}</span>` : ""}</div>
  </div>`;
}
function quotaReading(m) {
  const hasPanelReading = !!(m && m.panel && (m.panel.readAt || m.panel.readAtLocal));
  // The reading that backs usedH: the panel, or the supervisor's billing
  // record when that is the source. Each carries its own read time.
  const billed = !!(m && m.usedFrom === "supervisor billing" && m.billedTo);
  const readAt = hasPanelReading && m.usedFrom !== "supervisor billing" ? m.panel.readAt
    : billed ? m.billedTo : hasPanelReading ? m.panel.readAt : null;
  const figStale = m && typeof m.figureStale === "boolean" ? m.figureStale : null;
  const figAgeH = m && isNum(m.figureAgeH) ? m.figureAgeH : null;
  const figAtLocal = (m && m.figureAtLocal) || null;
  const hasFigure = figStale !== null || figAgeH !== null || !!(m && (m.figureAt || m.figureAtLocal));
  const hasReading = hasFigure || !!readAt || hasPanelReading;
  const readAgeMin = figAgeH !== null ? figAgeH * 60 : readAt ? liveAgeMin(readAt, null, state.board && state.board.at) : null;
  const future = isNum(readAgeMin) && readAgeMin < -5;
  const ageUnknown = hasReading && !isNum(readAgeMin) && !hasFigure;
  const stale = figStale !== null ? figStale : (!hasReading || ageUnknown || future || readAgeMin > 60 ||
    !!(m && m.panel && m.panel.inconsistent));
  const suffix = stale ? " · " + (future || ageUnknown ? t("panelAgeUnknown")
    : isNum(readAgeMin) ? sinceAgeText(Math.max(0, readAgeMin))
    : hasReading ? t("panelAgeUnknown") : t("panelRead") + ": " + t("notRecorded")) : "";
  return { hasPanelReading, hasReading, readAt, readAgeMin, stale, suffix, ageUnknown, future, hasFigure, figStale, figAgeH, figAtLocal, figureSource: (m && m.figureSource) || null };
}
function panelReadText(m) {
  if (m && m.panel && (m.panel.readAt || m.panel.readAtLocal)) return fmtLocal(m.panel.readAt, m.panel.readAtLocal);
  return t("notRecorded");
}
function quotaHoursLeft(m) {
  const quota = (state.board && state.board.quota) || {};
  const total = m && isNum(m.hoursTotal) && m.hoursTotal > 0 ? m.hoursTotal : isNum(quota.limitH) && quota.limitH > 0 ? quota.limitH : null;
  if (m && isNum(m.hoursLeft)) return Math.max(0, m.hoursLeft);
  if (m && isNum(m.usedH) && total) return Math.max(0, total - m.usedH);
  return null;
}
function quotaExhausted(m) { const left = quotaHoursLeft(m); return isNum(m && m.usedH) && left != null && left <= 0; }
/* How far past the weekly allowance an account is, from the server's own
   usedH and hoursTotal. Null when it is inside the limit or has no reading.
   Kaggle does not stop a session at the limit: it runs on and the overage
   sticks until the reset, so this number is what the decision needs. */
function overHours(m) {
  // The backend sends its own overLimit / overByH: use them first and only
  // compute when it does not, so the page and the server never disagree.
  if (m && isNum(m.overByH)) return m.overByH;
  if (m && m.overLimit === false) return null;
  if (!m || !isNum(m.usedH)) return null;
  const total = isNum(m.hoursTotal) && m.hoursTotal > 0 ? m.hoursTotal
    : isNum(state.board && state.board.quota && state.board.quota.limitH) ? state.board.quota.limitH : null;
  if (!total || m.usedH <= total) return null;
  return Math.round((m.usedH - total) * 10) / 10;
}
function accountAvailability(m, plain) {
  const reading = quotaReading(m);
  if (!m || !reading.hasReading) return { text: t("noQuotaFigure"), cls: "paused", fresh: false };
  const suffix = plain ? "" : reading.suffix;
  // Over the limit with a kernel still running is not "exhausted": it is using
  // quota right now, and Kaggle will not stop it. Its own state, its own chip.
  const overH = overHours(m);
  // burning is the backend's answer when it sends one; null means it did not
  // judge, and then the page falls back to over-limit plus a running run.
  const burning = m.burning === true || (m.burning === null || m.burning === undefined ? (isNum(overH) && !!m.running) : false);
  if (burning) {
    const kern = m.running ? repairTitle(m.running.title || m.running.runId || "") : "";
    return { text: t("burningNow") + (kern ? " · " + kern : "") + " · " + fmtNum(overH, 1) + " " + hoursUnit(overH) + " " + t("overShort"),
             cls: "bad", fresh: !reading.stale, burning: true };
  }
  if (quotaExhausted(m) && !m.running) return { text: (reading.stale ? t("lastKnown") + ": " : "") + t("quotaExhausted") + suffix, cls: "failed", fresh: false, exhausted: true };
  if (reading.stale) { const left = quotaHoursLeft(m); const at = panelReadText(m); const head = (m.running ? t("busy") : isNum(left) ? fmtNum(left, 1) + " " + t("hoursLeftLabel") : t("unknown")) + " · " + t("panelRead") + " " + at; return { text: head + " · " + t("usageSinceUnknown"), cls: m.running ? "running" : "paused", fresh: false }; }
  if (m.running) return { text: t("busy") + suffix, cls: "running", fresh: true };
  return { text: t("free"), cls: "done", fresh: true };
}
function runningStateText(m, plain) {
  const reading = quotaReading(m);
  if (!m || !isNum(m.usedH) || !reading.hasReading) return t("notCounted");
  const value = m.running ? repairTitle(m.running.title || m.running.runId) : quotaExhausted(m) ? t("quotaExhausted") : reading.stale ? t("usageSinceUnknown") : t("free");
  return (reading.stale && !plain ? t("lastKnown") + ": " : "") + value + reading.suffix;
}
function quotaAgeText(m) {
  const reading = quotaReading(m);
  if (!isNum(m.usedH)) return t("quotaUnknownReason");
  const hoursLeft = quotaHoursLeft(m);
  const age = isNum(reading.readAgeMin) && !reading.future ? " · " + t("quotaFromReading") + " " + sinceAgeText(Math.max(0, reading.readAgeMin)) : " · " + (reading.hasReading ? t("panelAgeUnknown") : t("panelRead") + ": " + t("notRecorded"));
  const stalePrefix = reading.stale ? t("lastKnownReading") + ": " : "";
  const exhausted = hoursLeft === 0 ? " · " + t("quotaExhausted") : "";
  const leftText = hoursLeft == null ? t("unknown") + " (" + t("limitUnknown") + ")" : hoursLeftText(hoursLeft);
  return stalePrefix + leftText + age + exhausted;
}
function accountFilterButton(m) {
  const active = state.accountFilter && m.kaggle && state.accountFilter === m.kaggle;
  return `<button type="button" class="small ghost account-runs-btn" data-action="account-filter" data-account="${esc(m.kaggle || "")}" aria-pressed="${active ? "true" : "false"}" aria-label="${esc(active ? t("showingRuns") : t("showRuns"))}: ${wbrText(accountLabel(m.kaggle || ""))}">${esc(active ? t("showingRuns") : t("showRuns"))}</button>`;
}
function accountStripCard(m) {
  const reading = quotaReading(m);
  const avail = accountAvailability(m, true);
  // The board banner says the whole page is old; each card says it too, so a
  // stale figure is never read as a fresh one when the banner scrolls away.
  const boardAgeMin = state.boardReadAt ? ((state.nowMs || Date.now()) - state.boardReadAt.getTime()) / 60000 : null;
  const cardOld = isNum(boardAgeMin) && boardAgeMin > 5;
  const leftH = quotaHoursLeft(m);
  const overBy = isNum(m.usedH) && isNum(m.hoursTotal) && m.hoursTotal > 0 && m.usedH > m.hoursTotal ? m.usedH - m.hoursTotal : null;
  const shortText = isNum(m.usedH) && isNum(leftH) ? fmtNum(leftH, 1) + " " + hoursLeftUnit(leftH) : t("noReading");
  const stripInfo = `<div class="meta">${isNum(m.usedH) ? `<span>${esc(quotaAgeText(m))}</span>` : ""}<span>${esc(t("quotaHelp"))}</span><span>${esc(t("source"))}: ${esc(sourceText(m.usedFrom))}</span>${isNum(m.usedH) ? "" : `<span>${esc(t("accountState"))}: ${esc(accountStateText(m))}</span>`}${avail.burning ? `<span>${esc(t("kernelNotRecorded"))}</span>` : ""}${m.usedFrom === "kaggle api" ? `<span>${esc(t("apiReadAt"))}: ${esc((m.apiFetchedAt || m.figureAt) ? fmtLocal(m.apiFetchedAt || m.figureAt, null) : t("notRecorded"))}</span>` : `<span>${esc(t("kaggleReported"))}: ${esc(panelReadText(m))} · ${esc(m.panel && m.panel.submittedBy ? t("panelSubmittedBy") : t("panelSubmitterUnknown"))}</span>`}<span>${esc(t("windowStarted"))}: ${esc(state.board.quota && state.board.quota.window ? fmtLocal(state.board.quota.window.start, state.board.quota.window.startLocal) : t("notRecorded"))}</span><span>${esc(t("reset"))}: ${esc(state.board.quota && state.board.quota.window ? fmtLocal(state.board.quota.window.resetAt, state.board.quota.window.resetLocal) : t("notRecorded"))}</span></div>`;
  return `<div class="card account-strip-card">
    <div class="row"><strong class="grow account-name" dir="ltr" title="${esc(m.kaggle || "")}">${esc(m.kaggle ? accountLabel(m.kaggle) : t("unknown"))}</strong><span class="strip-actions"><span class="strip-badges"><span class="chip status-badge ${avail.cls}" role="status">${esc(avail.burning ? avail.text : shortText)}</span>${reading.stale && isNum(m.usedH) ? `<span class="chip warn">${esc(t("staleReadingChip"))}</span>` : ""}${cardOld ? `<span class="chip warn">${esc(t("dataMayBeStale"))} · ${numEl("cardold:" + (m.kaggle || "?"), boardAgeMin, { digits: 0 })} ${esc(t("minShort"))}</span>` : ""}${isNum(overBy) && !avail.burning ? `<span class="chip bad">${esc(t("overLimit"))} ${numEl("over:" + (m.kaggle || "?"), overBy, { digits: 1 })} ${esc(hoursUnit(overBy))}</span>` : ""}${m.ticking ? `<span class="chip running">${esc(t("countingNow"))}</span>` : ""}</span><span class="strip-end">${accountFilterButton(m)}${infoDetails(stripInfo)}</span></span></div>
    <div class="account-strip-body">${quotaRing(m, "compact")}</div>
  </div>`;
}
function quotaCard(m, prominent) {
  const quota = state.board.quota || {};
  const total = isNum(m.hoursTotal) && m.hoursTotal > 0 ? m.hoursTotal : isNum(quota.limitH) && quota.limitH > 0 ? quota.limitH : null;
  const reset = quota.window ? fmtLocal(quota.window.resetAt, quota.window.resetLocal) : t("notRecorded");
  const reading = quotaReading(m);
  const readAt = panelReadText(m);
  const measured = isNum(m.usedH);
  const hoursLeft = quotaHoursLeft(m);
  const avail = accountAvailability(m, true);
  const details = `<div class="meta">
    <span>${esc(t("quotaHelp"))}</span>
    <span>${esc(t("weeklyLimit"))}: ${total == null ? esc(t("limitUnknown")) : fmtNum(total, 0) + " " + esc(hoursUnit(total))}</span>
    <span>${esc(t("source"))}: ${esc(sourceText(m.usedFrom))}</span>
    ${m.usedFrom === "kaggle api" ? `<span>${esc(t("apiReadAt"))}: ${esc((m.apiFetchedAt || m.figureAt) ? fmtLocal(m.apiFetchedAt || m.figureAt, null) : t("notRecorded"))}</span>` : `<span>${esc(t("kaggleReported"))}: ${esc(readAt)} · ${esc(m.panel && m.panel.submittedBy ? t("panelSubmittedBy") : t("panelSubmitterUnknown"))}</span>`}
    <span>${esc(t("kaggleListRead"))}: ${esc(quota.kaggleListAsOf ? fmtTime(quota.kaggleListAsOf) : t("notReported"))}</span>
    <span>${esc(t("windowStarted"))}: ${esc(quota.window ? fmtLocal(quota.window.start, quota.window.startLocal) : t("notRecorded"))}</span>
    ${measured ? "" : `<span>${esc(t("reason"))}: ${esc(t("quotaUnknownReason"))}</span>`}
    ${isNum(m.billedH) ? `<span>${esc(t("billed"))}: ${fmtNum(m.billedH)} ${esc(hoursUnit(m.billedH))}</span>` : ""}
    ${isNum(m.gapH) ? `<span>${esc(t("gap"))}: ${fmtNum(m.gapH)} ${esc(hoursUnit(m.gapH))}</span>` : ""}
  </div>`;
  return `<div class="card quota-card${prominent ? " quota-prominent" : ""}">
    <div class="row"><strong class="grow account-name" dir="ltr" title="${esc(m.kaggle || "")}">${esc(m.kaggle ? accountLabel(m.kaggle) : t("unknown"))}</strong><span class="chip status-badge ${avail.cls}" role="status">${esc(avail.text)}</span>${infoDetails(details)}</div>
    <div class="quota-layout">
      ${quotaRing(m, prominent)}
      <div class="quota-stats"><div class="kv quota-kv">
        <div class="card"><div class="k">${esc(t("usedHours"))}</div><div class="v num">${measured ? numEl("used:" + (m.kaggle || "?"), m.usedH, { digits: 1 }) + " " + esc(hoursUnit(m.usedH)) : unknownHtml("notCounted")}</div></div>
        <div class="card"><div class="k">${esc(t("leftHours"))}</div><div class="v num">${measured && isNum(hoursLeft) ? numEl("left:" + (m.kaggle || "?"), hoursLeft, { digits: 1 }) + " " + esc(hoursLeftUnit(hoursLeft)) : unknownHtml("notCounted")}</div></div>
        <div class="card reset-tile"><div class="k">${esc(t("reset"))}</div><div class="v"><bdi class="reset-date" title="${esc(reset)}">${esc(reset)}</bdi></div></div>
      </div></div>
    </div>
    <div class="quota-note"><span class="quota-age">${esc(quotaAgeText(m))}</span>${m.ticking ? `<span class="chip running">${esc(t("countingNow"))}</span>` : ""}${measured ? "" : `<span>${esc(t("accountState"))}: ${esc(accountStateText(m))}</span>`}</div>
    ${prominent ? "" : accountFilterButton(m)}
  </div>`;
}
function accountBusyWith(run) {
  if (!run) return "";
  const key = String(run.account || run.member || "").toLowerCase();
  if (!key) return "";
  const m = quotaMembers().find((q) => String(q.kaggle || "").toLowerCase() === key);
  const busy = m && m.running && m.running.runId ? String(m.running.runId) : "";
  return busy && busy !== String(run.runId) ? busy : "";
}
function freshnessHtml() {
  const board = state.board;
  const runs = board.runs || [];
  const running = runs.filter((r) => ["running", "starting", "dispatched"].includes(String(r.phase || "")) || chipWord(r) === "running");
  const trainIso = (r) => (r && r.trainProgressAt) || null;
  const ages = running.map((r) => liveAgeMin(trainIso(r), r.trainProgressAgeMin, board.at)).filter(isNum);
  const allMovedAges = runs.map((r) => liveAgeMin(trainIso(r), r.trainProgressAgeMin, board.at)).filter(isNum);
  const oldestAge = ages.length ? Math.max.apply(null, ages) : allMovedAges.length ? Math.min.apply(null, allMovedAges) : null;
  const oldestIso = running.map((r) => trainIso(r)).filter(Boolean).sort()[0] || null;
  const untrackedF = untrackedFacts(board);
  const untracked = untrackedF.rows;
  const pausedCount = runs.filter((r) => chipWord(r) === "paused" || r.phase === "paused").length;
  const sup = board.supervisor || {};
  const supAge = liveAgeMin(sup.lastTickAt, sup.lastTickAgeMin, board.at);
  const readAge = state.lastSuccessfulReadAt ? Math.max(0, ((state.nowMs || Date.now()) - state.lastSuccessfulReadAt.getTime()) / 60000) : null;
  const panelAges = quotaMembers().map((m) => m.panel && m.panel.readAt ? liveAgeMin(m.panel.readAt, null, board.at) : null).filter((a) => isNum(a) && a >= -5).map((a) => Math.max(0, a));
  const kaggleAge = panelAges.length ? Math.max.apply(null, panelAges) : null;
  const quotaRunning = quotaMembers().filter((m) => m.running);
  const boardIds = new Set(running.map((r) => r.runId));
  const quotaIds = new Set(quotaRunning.map((m) => m.running && m.running.runId).filter(Boolean));
  const mismatch = running.length !== quotaRunning.length || Array.from(boardIds).some((id) => quotaIds.size && !quotaIds.has(id)) || Array.from(quotaIds).some((id) => !boardIds.has(id));
  const runningCount = running.length;
  const untrackedRunning = untrackedF.running;
  const untrackedPresumed = 0;
  const untrackedHead = [untrackedRunning ? (state.lang === "ar" && untrackedRunning === 1 ? "" : fmtNum(untrackedRunning, 0) + " ") + (untrackedRunning === 1 ? t("untrackedRunning1") : t("untrackedRunningN")) : "", untrackedPresumed ? (state.lang === "ar" && untrackedPresumed === 1 ? "" : fmtNum(untrackedPresumed, 0) + " ") + (untrackedPresumed === 1 ? t("untrackedMayRun1") : t("untrackedMayRunN")) : ""].filter(Boolean).join(" · ");
  const statusWord = runningCount ? t("statusRunning") : (untrackedHead ? t("noTrackedRun") : t("nothingRunning"));
  const statusItems = [];
  if (runningCount) statusItems.push(fmtNum(runningCount, 0) + " " + t("runningCount") + (running.length ? ": " + running.map((r) => esc(r.runId)).join(", ") : ""));
  if (untrackedHead) statusItems.push(untrackedHead);
  if (!runningCount && pausedCount) statusItems.push(countText(pausedCount, "paused run", ["تشغيلة واحدة متوقفة", "تشغيلتان متوقفتان", "تشغيلات متوقفة", "تشغيلة متوقفة"]) + " · " + t("pausedInNeeds"));
  let html = `<div class="row status-chips" role="status">${[runningCount ? `<span class="chip running">${numEl("cnt:running", runningCount, { digits: 0 })} ${esc(t("runningCount"))}</span>` : `<span class="chip done">${esc(t("nothingRunning"))}</span>`, untrackedRunning ? `<span class="chip running">${numEl("cnt:untracked", untrackedRunning, { digits: 0 })} ${esc(t("untrackedKernel"))}</span>` : ""].join("")}</div>`;
  const newestPanel = quotaMembers().map((m) => m.panel && m.panel.readAt).filter(Boolean).sort().pop() || null;
  const clock = (label, iso, age) => `<span>${esc(label)}: ${iso ? esc(fmtTime(iso)) : isNum(age) ? esc(sinceAgeText(age)) : esc(t("notReported"))}</span>`;
  const untrackedChip = (untrackedFacts(board).rows.length || isNum(untrackedFacts(board).unknown))
    ? `<span class="chip ${untrackedFacts(board).running ? "running" : "unknown"}">${esc(t("untrackedChip"))} ${numEl("untracked:n", (untrackedFacts(board).rows.length || untrackedFacts(board).unknown), { digits: 0 })}</span>` : "";
  const anyApi = quotaMembers().some((m) => m.usedFrom === "kaggle api");
  const readLabel = anyApi ? t("apiReadAt") : t("kaggleReported");
  const clocksHtml = `<div class="meta freshness-ages">${clock(readLabel, newestPanel, kaggleAge)}${clock(t("supervisorChecked"), sup.lastTickAt || null, supAge)}${clock(t("frontendReceived"), state.lastSuccessfulReadAt ? state.lastSuccessfulReadAt.toISOString() : null, readAge)}${runningCount ? clock(t("lastMoved"), oldestIso, oldestAge) : (untrackedRunning || untrackedF.unreadRecent) ? "" : `<span>${esc(t("noRunRunning"))}</span>`}</div>`;
  html = html.replace("</div>", infoDetails(clocksHtml + untrackedChip) + "</div>");
  if (!isNum(supAge)) html += bannerHtml("freshness-old", t("supervisorUnknown") + " · " + t("supervisorChecked") + ": " + t("notReported"));
  else if (supAge >= 20) html += bannerHtml("freshness-old", t("dataStale") + " · " + t("supervisorChecked") + " " + (sup.lastTickAt ? fmtTime(sup.lastTickAt) : sinceAgeText(supAge)));
  if (mismatch && (running.length || quotaRunning.length)) html += bannerHtml("freshness-old", t("runningMismatch") + ": " + fmtNum(running.length, 0) + " / " + fmtNum(quotaRunning.length, 0));
  const visibleQuota = state.isOwner === true ? quotaMembers() : [ownQuotaMember()].filter(Boolean);
  visibleQuota.forEach((m) => {
    const reading = quotaReading(m);
    const left = quotaHoursLeft(m);
    // The reading, never the warning threshold: over 100% is a real reading
    // (his account was at 133%), and m.level is only where the warning sits.
    const qTotal = isNum(m.hoursTotal) && m.hoursTotal > 0 ? m.hoursTotal
      : isNum(state.board.quota && state.board.quota.limitH) && state.board.quota.limitH > 0 ? state.board.quota.limitH : null;
    const pct = isNum(m.usedPct) && m.usedPct >= 0 ? m.usedPct
      : isNum(m.usedH) && qTotal ? m.usedH / qTotal * 100 : null;
    const warnAt = state.board.quota && Array.isArray(state.board.quota.warnAt) && state.board.quota.warnAt.length
      ? Math.min.apply(null, state.board.quota.warnAt) * 100 : 90;
    if (!isNum(m.usedH) || pct == null || pct < warnAt || left == null) return;
    html += bannerHtml("bad", (reading.stale ? t("lastKnown") + ": " : "") + t("quotaWarning") + ": " + (m.kaggle || "") + " " + pctText(pct, 1) + " " + t("used") + ", " + hoursLeftText(left) + reading.suffix);
  });
  return html;
}
function staleBannerHtml() {
  if (!state.board) return "";
  const last = state.lastSuccessfulReadAt || state.boardReadAt;
  const ageMin = last ? ((state.nowMs || Date.now()) - last.getTime()) / 60000 : null;
  const inc = state.board.incomplete || {};
  const incomplete = Object.keys(inc).some((k) => inc[k] === true);
  if (!incomplete && !state.boardError && !(isNum(ageMin) && ageMin > 5)) return "";
  const parts = [incomplete ? t("incompleteData") : t("dataMayBeStale")];
  if (state.boardError) parts.push(state.boardErrorKey ? t(state.boardErrorKey) : state.boardError);
  if (last) parts.push(t("lastSuccessfulRead") + ": " + fmtTime(last.toISOString()) + (isNum(ageMin) ? " (" + sinceAgeText(ageMin) + ")" : ""));
  return bannerHtml("freshness-old", parts.join(" · "));
}
function needsYouRuns() {
  const runs = (state.board && state.board.runs) || [];
  const rank = (r) => chipWord(r) === "paused" || r.phase === "paused" ? 0
    : ["failed", "stalled", "not_advancing"].includes(chipWord(r)) || ["failed", "stalled", "not_advancing"].includes(r.phase) ? 1 : 2;
  return runs.filter((r) => rank(r) < 2).sort((a, b) => rank(a) - rank(b));
}
function untrackedFacts(board) {
  const u = board ? board.untracked : null;
  if (u && !Array.isArray(u) && typeof u === "object") {
    return {
      running: isNum(u.running) ? u.running : 0,
      unreadRecent: isNum(u.unreadRecent) ? u.unreadRecent : 0,
      rows: Array.isArray(u.rows) ? u.rows : []
    };
  }
  const list = Array.isArray(u) ? u : [];
  const running = list.filter((x) => (x && x.stillRunning === true) || String((x && x.status) || "").toLowerCase() === "running").length;
  const total = isNum(board && board.untrackedLive) ? board.untrackedLive : list.length;
  return { running: running, unreadRecent: Math.max(0, total - running), rows: list,
           unknown: isNum(board && board.untrackedUnknown) ? board.untrackedUnknown : null };
}
function untrackedNeedsRows(limit) {
  // A kernel he cannot start, stop or fix from here is information, not a
  // decision: only the ones still running stay on the board, and the rest is a
  // count. Every line is a chip, a label, a timestamp or the button; the words
  // live in the i beside the row.
  const all = untrackedFacts(state.board).rows;
  const running = all.filter((u) => u && u.stillRunning === true);
  const cap = isNum(limit) ? limit : 2;
  const list = running.slice(0, cap);
  const rest = all.length - list.length;
  const more = rest > 0 ? `<div class="meta"><span class="chip unknown">${esc(t("untrackedChip"))} ${numEl("untracked:more", rest, { digits: 0 })}</span></div>` : "";
  return list.map((u) => {
    const ref = String(u.ref || u.title || "");
    const url = u.url || (ref.indexOf("/") > 0 ? "https://www.kaggle.com/code/" + ref : "");
    const age = u.lastRun ? fmtTime(u.lastRun) : isNum(u.lastRunAgeMin) ? sinceAgeText(u.lastRunAgeMin) : t("notRecorded");
    const accel = u.accelerator === true ? t("gpuWord") : u.accelerator === false ? t("cpuWord") : t("unknown");
    const accelCls = (u.accelerator === true || u.accelerator === false) ? "paused" : "unknown";
    const note = `<div class="meta"><span>${esc(t("untrackedRunningNote"))}</span><span>${esc(t("untrackedNote"))}</span></div>`;
    return `<div class="card exception-row needs-row untracked-row"><span class="grow"><strong><bdi class="run-title kernel-ref">${wbrText(ref)}</bdi></strong> <span class="chip running">${esc(t("untrackedRunning1"))}</span><span class="chip ${accelCls}">${esc(accel)}</span>${String(u.status || "").toLowerCase() === "unknown" ? `<span class="chip unknown">${esc(t("unknown"))}</span>` : ""}<span class="meta"><span>${wbrText(accountLabel(u.account))}</span><span>${esc(t("untrackedLastRunLabel"))}: ${esc(age)}</span></span></span>${infoDetails(note)}${url ? `<a class="button-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(t("openOnKaggle"))}</a>` : ""}</div>`;
  }).join("") + more;
}
function needsYouHtml() {
  const rank = (r) => chipWord(r) === "paused" || r.phase === "paused" ? 0 : 1;
  const needs = needsYouRuns();
  const rows = needs.map((r) => {
    const target = runTarget(r);
    const paused = rank(r) === 0;
    const pct = isNum(r.step) && isNum(target) && target > 0 ? Math.min(100, Math.max(0, r.step / target * 100)) : null;
    return `<div class="card needs-card" data-run="${esc(r.runId)}" data-open-force="1" data-anim="needs:${esc(r.runId)}">
      <div class="row needs-head">
        <button type="button" class="needs-title-btn grow" data-action="open-run" data-open-force="1" data-run="${esc(r.runId)}" title="${esc(r.title || r.runId)}"><bdi class="run-title">${wbrText(repairTitle(r.title || r.runId))}</bdi></button>
        <span class="chip ${esc(chipWord(r))}">${esc(phaseText(r))}</span>
        ${accountBusyWith(r) ? `<span class="chip paused">${esc(t("accountBusy"))} <bdi dir="ltr">${esc(accountBusyWith(r))}</bdi></span>` : ""}
        ${paused && state.isOwner === true ? `<button type="button" class="primary" data-action="resume-run" data-run="${esc(r.runId)}">${esc(t("resumeRun"))}</button>` : ""}
        ${infoDetails(`<div class="meta"><span><bdi dir="ltr">${esc(r.runId)}</bdi></span>${r.phaseWhy ? `<span>${esc(reasonText(r.phaseWhy, r))}</span>` : ""}${paused ? `<span>${esc(t("resumeHelp"))}${isNum(r.step) ? " " + esc(fmtNum(r.step, 0)) : ""}</span>` : ""}${r.phaseWhy ? whyChip(r.phaseWhy, r) : ""}</div>`)}
      </div>
      <div class="kv needs-kv">
        <div class="card"><div class="k">${esc(t("step"))}</div><div class="v num">${isNum(r.step) ? numEl("nstep:" + r.runId, r.step, { digits: 0 }) : unknownHtml("stepNotReported")}</div><div class="small muted">${esc(t("ofWord"))} ${isNum(target) ? numEl("ntgt:" + r.runId, target, { digits: 0 }) : dashHtml("planUnknown")}</div></div>
        <div class="card"><div class="k">${esc(t("progress"))}</div><div class="v num" dir="ltr">${pct != null ? numEl("npct:" + r.runId, pct, { digits: 1, minDigits: 1 }) + "%" : dashHtml("planUnknown")}</div>${pct != null ? `<span class="bar" role="progressbar" aria-label="${esc(t("progress"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct.toFixed(1)}"><i data-bar data-bar-key="npct:${esc(r.runId)}" data-bar-value="${pct.toFixed(1)}" style="width:${pct.toFixed(1)}%"></i></span>` : ""}</div>
        <div class="card"><div class="k"><bdi>${esc(t("bestTop1"))}</bdi></div><div class="v">${bestValue(r) != null ? esc(pctText(bestValue(r), 1)) : unknownHtml("noResult")}</div>${bestValue(r) != null && isNum(target) && isNum(r.step) && r.step / target < 0.999 ? `<div class="small muted">${esc(t("interimChip"))}</div>` : ""}</div>
      </div>
    </div>`;
  }).join("");
  const untrackedRows = untrackedNeedsRows();
  if (!needs.length && !untrackedRows) {
    const anyRunning = ((state.board && state.board.runs) || []).some((r) => ["running", "starting", "dispatched"].includes(String(r.phase || "")) || chipWord(r) === "running");
    if (!anyRunning) return "";
  }
  const memberNote = state.isOwner !== true && needs.some((r) => rank(r) === 0)
    ? `<div class="muted small needs-member-note">${esc(t("ownerOnlyResume"))}</div>` : "";
  return `<section class="needs-you"><div class="needs-head-row"><h2>${esc(t("needsYou"))}</h2>${infoDetails(`<div class="meta"><span>${esc(t("needsHelp"))}</span><span>${esc(t("pausedNote"))}</span>${memberNote ? `<span>${esc(t("ownerOnlyResume"))}</span>` : ""}</div>`)}</div>${memberNote}${needs.length || untrackedRows ? rows + untrackedRows : `<div class="card muted">${esc(t("nothingNeedsYou"))}</div>`}</section>`;
}
function runIdentifiers(r) {
  return [r.memberLabel, r.member, r.account, r.kaggle, r.memberId, sessionAccount(r, null)].filter(Boolean).map((x) => String(x).trim().toLowerCase());
}
function baseFilteredRuns() {
  let runs = (state.board && state.board.runs) || [];
  if (state.accountFilter) {
    const wanted = String(state.accountFilter).trim().toLowerCase();
    runs = runs.filter((r) => runIdentifiers(r).includes(wanted));
  }
  if (state.search) {
    const q = state.search.trim().toLowerCase();
    runs = runs.filter((r) => ((r.title || "") + " " + r.runId + " " + runIdentifiers(r).join(" ") + " " + String(r.phase || "") + " " + chipWord(r) + " " + phaseText(r) + (chipWord(r) === "paused" ? " paused متوقفة" : "") + (chipWord(r) === "done" ? " finished done منتهية" : "")).toLowerCase().includes(q));
  }
  return runs;
}
function heldFilteredRuns() {
  let held = heldSpecs().map((x) => ({ runId: x.runId, title: x.title || x.runId, phase: "held", chip: "held", held: true, step: null, targetSteps: x.targetSteps || null, memberLabel: x.memberLabel || x.member || x.account || x.kaggle || "unassigned", account: x.account || x.kaggle || "", phaseWhy: t("heldExplanation") }));
  if (state.accountFilter) {
    const wanted = String(state.accountFilter).trim().toLowerCase();
    held = held.filter((r) => runIdentifiers(r).includes(wanted));
  }
  if (state.search) {
    const q = state.search.trim().toLowerCase();
    held = held.filter((r) => ((r.title || "") + " " + r.runId + " held محتجزة " + runIdentifiers(r).join(" ")).toLowerCase().includes(q));
  }
  return held;
}
function filteredRuns() {
  if (state.chip === "held") return heldFilteredRuns();
  let runs = baseFilteredRuns();
  if (state.chip !== "all") runs = runs.filter((r) => chipWord(r) === state.chip);
  const sorted = runs.slice();
  if (state.sort === "best") sorted.sort((a, b) => { const av = bestValue(a), bv = bestValue(b); if (av == null && bv == null) return String(runMovedIso(b) || "").localeCompare(String(runMovedIso(a) || "")); if (av == null) return 1; if (bv == null) return -1; return bv - av || String(runMovedIso(b) || "").localeCompare(String(runMovedIso(a) || "")); });
  else if (state.sort === "name") sorted.sort((a, b) => String(a.title || a.runId).localeCompare(String(b.title || b.runId)));
  else sorted.sort((a, b) => String(runMovedIso(b) || "").localeCompare(String(runMovedIso(a) || "")));
  return sorted;
}
function runTarget(run) {
  if (isNum(run.targetSteps)) return run.targetSteps;
  const spec = dedupedSpecs().find((x) => x.runId === run.runId);
  return spec && isNum(spec.targetSteps) ? spec.targetSteps : null;
}
function runRow(run) {
  const target = runTarget(run);
  const step = isNum(run.step) ? fmtNum(run.step, 0) : null;
  const pct = progressPct(run);
  const movedIso = runMovedIso(run);
  const kaggleAgo = String(run.phaseWhy || "").match(/Kaggle reported the kernel complete\s+([\d.]+)\s*h ago/i);
  const moved = movedIso ? `${esc(t("lastMoved"))}: ${esc(fmtLocal(movedIso, run.lastMovedLocal))} (${esc(sinceAgeText(liveAgeMin(movedIso, run.heartbeatAgeMin, state.board && state.board.at)))})`
    : kaggleAgo ? `${esc(t("lastMoved"))}: ${esc(t("completionNote"))} — ${esc(sinceAgeText(Number(kaggleAgo[1]) * 60))}`
    : `${esc(t("lastMoved"))}: ${unknownHtml("notRecordedTitle")}`;
  const reason = run.phaseWhy ? whyChip(run.phaseWhy, run) : "";
  const endWhen = run.completedAt || run.kaggleCompleteAt || run.finishedAt || null;
  const endReadable = /exit\s*0/i.test(String(run.phaseWhy || "")) ? esc(t("cleanExit")) : reason;
  const paused = chipWord(run) === "paused" || run.phase === "paused";
  return `<div class="runrow${run.held ? " held-row" : ""}" data-run="${esc(run.runId)}" data-anim="run:${esc(run.runId)}">
    <button type="button" class="run-main-btn" ${run.held ? "disabled aria-disabled=\"true\"" : `data-action="open-run" data-run="${esc(run.runId)}"`}>
      <span class="title"><bdi class="run-title" title="${esc(run.title || run.runId)}">${wbrText(repairTitle(run.title || run.runId))}</bdi></span> <span class="muted small">${esc(run.runId)}</span>
      <span class="meta"><span><bdi dir="ltr">${wbrText(accountLabel(run.memberLabel || run.member))}</bdi>${state.isOwner !== true && ownQuotaMember() && [run.memberLabel, run.member].some((x) => x && String(x).toLowerCase() === String(ownQuotaMember().kaggle || "").toLowerCase()) ? ` · ${esc(t("yours"))}` : ""}</span><span>${esc(t("step"))}: ${step == null ? unknownHtml("stepNotReported") : numEl("step:" + run.runId, run.step, { digits: 0 })} / ${isNum(target) ? numEl("tgt:" + run.runId, target, { digits: 0 }) : dashHtml("planUnknown")}</span><span><bdi>${esc(t("bestTop1"))}</bdi>: ${bestHtml(run)}</span><span>${moved}</span>${isFinishedRun(run) && !isNum(run.step) && !movedIso && !(Array.isArray(run.sessions) ? run.sessions.length : 0) ? `<span>${esc(t("doctorNoRunRecord"))}</span>` : ""}</span>
      ${pct != null ? `<span class="progress-line"><span class="bar" role="progressbar" aria-label="${esc(t("progress"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct.toFixed(1)}"><i data-bar data-bar-key="pct:${esc(run.runId)}" data-bar-value="${pct.toFixed(1)}" style="width:${pct.toFixed(1)}%"></i></span><span class="progress-pct"><span>${esc(t("progress"))}</span> <span class="num" dir="ltr">${numEl("pct:" + run.runId, pct, { digits: 1, minDigits: 1 })}%</span></span></span>` : ""}
    </button>
    <span class="run-side"><span class="chip ${esc(chipWord(run))}">${esc(phaseText(run))}</span>
    ${paused && state.isOwner === true ? `<button type="button" class="small primary" data-action="resume-run" data-run="${esc(run.runId)}">${esc(t("resumeRun"))}</button>` : ""}
    ${reason || endWhen || paused ? infoDetails(`<div class="meta"><span>${esc(t("finishedAt"))}: ${endWhen ? esc(fmtTime(endWhen)) : unknownHtml("notRecordedTitle")}</span>${endReadable ? `<span>${esc(t("runEndReason"))}: ${endReadable}</span>` : ""}${paused ? `<span>${esc(t("resumeHelp"))}${isNum(run.step) ? " " + esc(fmtNum(run.step, 0)) : ""}</span>` : ""}</div>`) : ""}</span>
  </div>`;
}
function sparklineCoords(points) {
  const pts = (points || []).filter((p) => Array.isArray(p) && isNum(p[1])).map((p) => {
    const raw = p[0];
    const time = isNum(raw) ? raw : new Date(raw).getTime();
    return { time: Number.isFinite(time) ? time : null, value: p[1] };
  });
  if (pts.length < 2) return "";
  const timed = pts.every((p) => p.time != null);
  if (timed) pts.sort((a, b) => a.time - b.time);
  const max = Math.max.apply(null, pts.map((p) => p.value));
  const min = Math.min.apply(null, pts.map((p) => p.value));
  const range = max - min || 1;
  const t0 = timed ? pts[0].time : 0;
  const t1 = timed ? pts[pts.length - 1].time : pts.length - 1;
  const span = t1 - t0 || 1;
  return pts.map((p, i) => (((timed ? p.time - t0 : i) / span) * 100).toFixed(1) + "," + (88 - (p.value - min) / range * 76).toFixed(1)).join(" ");
}
function sparkline(points, currentStep, currentAt, runId) {
  let pts = (points || []).filter((pt) => Array.isArray(pt) && isNum(pt[1])).slice();
  pts.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  const chartHi = pts.length ? Math.max.apply(null, pts.map((pt) => pt[1])) : null;
  if (isNum(currentStep) && pts.length && currentStep !== pts[pts.length - 1][1]) pts.push([currentAt || pts[pts.length - 1][0], currentStep]);
  const coords = sparklineCoords(pts);
  if (!coords) return "";
  const vals = pts.map((pt) => pt[1]);
  const lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
  const scale = lo === hi ? fmtNum(lo, 0) : fmtNum(lo, 0) + " \u2013 " + fmtNum(hi, 0);
  const startTick = pts.length ? fmtTime(pts[0][0]) : "";
  const endTick = pts.length ? fmtTime(pts[pts.length - 1][0]) : "";
  const unit = state.lang === "ar" ? `${esc(t("stepsWord"))}: <bdi dir="ltr">${esc(scale)}</bdi>` : `<bdi dir="ltr">${esc(scale)}</bdi> ${esc(t("stepsWord"))}`;
  const currentLabel = isNum(currentStep) ? `<span>${esc(t("chartCurrent"))}: ${numEl("spark:" + (runId || ""), currentStep, { digits: 0 })}</span>` : "";
  return `<figure class="spark-wrap"><figcaption><span>${esc(t("stepChart"))}</span><span class="num">${unit}</span>${currentLabel}</figcaption><svg class="spark" viewBox="0 0 100 92" preserveAspectRatio="none" role="img" aria-label="${esc(t("stepChart"))}: ${esc(scale)} ${esc(t("stepsWord"))}"><line x1="0" y1="12" x2="100" y2="12" stroke="currentColor" opacity=".18"/><line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" opacity=".18"/><line x1="0" y1="88" x2="100" y2="88" stroke="currentColor" opacity=".3"/><polyline points="${coords}" fill="none" stroke="currentColor" stroke-width="1.6" data-draw="spark:${esc(runId || "")}"/></svg><figcaption><span>${esc(startTick)}</span>${endTick && endTick !== startTick ? `<span>${esc(endTick)}</span>` : ""}</figcaption></figure>`;
}
function stopResultText(res) {
  if (!res) return t("stopUnreachable");
  const st = String(res.state || res.status || res.stopState || "").toLowerCase();
  if (res.ok || res.requested === true || st === "requested" || st === "stop_requested" || st === "pending" || res.stopped === true || st === "stopped" || st === "stop_confirmed") {
    return (res.stillRunning === false || res.stillUsingQuota === false) ? t("stopStopped") : t("stopRequested") + " · " + t("stopStillQuota");
  }
  return t("stopUnreachable");
}
function stopHtml(run) {
  if (state.isOwner !== true || !isStoppableRun(run)) return "";
  const supported = !!(state.board && state.board.capabilities && state.board.capabilities.stop === true);
  const result = state.stopResult ? bannerHtml("info stop-result", state.stopResult) : "";
  if (!supported) return `<button type="button" class="danger" disabled title="${esc(t("stopUnavailable"))}">${esc(t("stop"))}</button><span class="chip">${esc(t("stopUnavailable"))}</span>${result}`;
  return `<button type="button" class="danger" data-action="stop-run" data-run="${esc(run.runId)}" ${state.stopBusy ? "disabled" : ""}>${esc(state.stopBusy ? t("stopping") : state.stopArmed === run.runId ? t("tapAgainStop") + " " + run.runId : t("stop"))}</button>${result}`;
}
function detailEndReasonHtml(run) {
  // Show the same reason the run's newest session row shows, so the detail and
  // the table cannot disagree. A segment that only repeats the "session ended"
  // tile above is dropped.
  if (!run) return "";
  const sess = (run.sessions || []).slice().sort((a, b) => new Date(b.at || b.lastSeenAt || 0) - new Date(a.at || a.lastSeenAt || 0));
  const latest = sess[0];
  let text = latest ? sessionEndReason(latest, run) : run.phaseWhy ? reasonText(run.phaseWhy, run) : "";
  const when = run.completedAt || run.kaggleCompleteAt || run.finishedAt;
  const stamp = when ? fmtTime(when) : "";
  if (stamp) {
    text = text.split(/\s*·\s*/).filter((seg) => seg.trim() && seg.trim() !== stamp).join(" · ");
    text = text.split(stamp).join("").replace(/\s*·\s*(?=·|$)/g, "").replace(/^[\s·—-]+|[\s·—-]+$/g, "").trim();
  }
  if (!text || text === t("notRecorded") || text.toLowerCase() === phaseText(run).toLowerCase()) return "";
  return `<div class="meta"><span>${esc(t("endReasonLabel"))}: </span><span class="reason-text" title="${esc(text)}">${esc(text)}</span></div>`;
}
function sessionEndReason(s, run) {
  const sessFailed = ["failed", "died", "error"].includes(String(s.state || "").toLowerCase());
  const rawWhy = s.why || s.endReason || s.reason || "";
  const arabicWhy = state.lang === "ar" ? String(s.whyAr || s.endReasonAr || "").trim() : "";
  if (!(sessFailed && /cleanly|exit\s*0/i.test(String(rawWhy))) && arabicWhy) return westernDigits(arabicWhy);
  return sessFailed && /cleanly|exit\s*0/i.test(String(rawWhy)) ? t("failedCleanExit")
    : reasonText(rawWhy, run) || (String(s.state || "").toLowerCase() === "paused" ? t("pausedSession")
    : sessFailed ? (runPhase(run) === "failed" ? (reasonText(run.phaseWhy || "", run) || t("failedNoReason")) : t("failedNoReason")) : t("notRecorded"));
}
function runDetailHtml(run) {
  if (!run) return "";
  if (state.openRunId && run.runId !== state.openRunId) return `<section class="card" id="run-detail" aria-busy="${state.runLoading ? "true" : "false"}">${bannerHtml("info", t("loading"))}</section>`;
  const sess = run.sessions || [];
  const anyMinutes = sess.some((s) => isNum(s.minutes));
  const sessCap = cappedList("detail-sessions:" + run.runId, sess, 30);
  const sessions = sessCap.shown.map((s) => {
    const endReason = sessionEndReason(s, run);
    return `<tr><td>${esc(s.session || t("notReported"))}</td><td>${wbrText(accountLabel(sessionAccount(run, s)))}</td><td>${esc(sessionStateText(run, s))}</td><td class="num">${isNum(s.step) ? fmtNum(s.step, 0) : esc(t("stepNotReported"))}</td><td>${esc(s.resumed ? t("yes") : t("no"))}</td><td>${esc(fmtTableTime(s.lastSeenAt || s.at))}</td><td>${esc(endReason)}</td>${anyMinutes ? `<td class="num">${isNum(s.minutes) ? esc(durationText(s.minutes)) + (s.minutesSource && s.minutesSource !== "recorded" ? ` <span class="muted small">${esc(t("source"))}: ${esc(srcText(s.minutesSource))}</span>` : "") : esc(t("durationNotRecorded"))}</td>` : ""}</tr>`;
  }).join("");
  const histCap = cappedList("detail-history:" + run.runId, run.history || [], 30, true);
  const history = histCap.shown.map((h) => `<tr><td class="num">${esc(h.epoch == null ? t("unknown") : fmtNum(Number(h.epoch), 0))}</td><td class="num">${isNum(h.step) ? fmtNum(h.step, 0) : unknownHtml("notRecordedTitle")}</td><td class="num">${isNum(h.train_loss) ? fmtNum(h.train_loss, 4) : esc(t("missing"))}</td><td class="num">${isNum(h.val_loss) ? fmtNum(h.val_loss, 4) : esc(t("missing"))}</td><td class="num">${historyPct(h.top1) != null ? `<bdi class="num" dir="ltr">${esc(pctText(historyPct(h.top1), 1))}</bdi>` : esc(t("missing"))}</td><td class="num">${historyPct(h.top5) != null ? `<bdi class="num" dir="ltr">${esc(pctText(historyPct(h.top5), 1))}</bdi>` : esc(t("missing"))}</td><td>${esc(fmtTableTime(h.at))}</td></tr>`).join("");
  return `<section class="card" id="run-detail" data-anim="detail:${esc(run.runId)}" aria-busy="${state.runLoading ? "true" : "false"}">
    <div class="row"><h2 class="grow" style="margin:0"><bdi class="run-title" title="${esc(run.title || run.runId)}">${wbrText(repairTitle(run.title || run.runId))}</bdi> <span class="muted small">${esc(run.runId)}</span></h2><span class="chip ${esc(chipWord(run))}">${esc(phaseText(run))}</span><button type="button" class="small ghost detail-close" data-action="close-run" aria-label="${esc(t("close"))}">${esc(t("close"))} ×</button></div>
    <div class="kv">
      <div class="card"><div class="k">${esc(t("step"))}</div><div class="v num">${isNum(run.step) ? numEl("dstep:" + run.runId, run.step, { digits: 0 }) : unknownHtml("stepNotReported")}</div></div>
      <div class="card"><div class="k">${esc(t("targetSteps"))}</div><div class="v num">${isNum(runTarget(run)) ? numEl("dtgt:" + run.runId, runTarget(run), { digits: 0 }) : dashHtml("planUnknown")}</div></div>
      <div class="card"><div class="k"><bdi>${esc(t("valTop1"))}</bdi></div><div class="v">${bestHtml(run)}</div>${(() => { const hs = (run.history || []).filter((h) => historyPct(h.top1) != null); if (!hs.length) return ""; const best = hs.reduce((a, b) => historyPct(b.top1) > historyPct(a.top1) ? b : a); const tgt = runTarget(run); const prog = isNum(tgt) && isNum(run.step) ? run.step / tgt : null; return `<div class="small muted">${esc(t("fromEpochStep"))} ${esc(best.epoch == null ? t("unknown") : fmtNum(Number(best.epoch), 0))} · ${esc(isNum(best.step) ? fmtNum(best.step, 0) : t("notRecorded"))}${prog != null && prog < 0.999 ? " · " + esc(t("interimNote")) : ""}</div>`; })()}</div>
      <div class="card account-tile"><div class="k">${esc(t("account"))}</div><div class="v account-name" dir="ltr" title="${wbrText(accountLabel(run.memberLabel || run.member))}"><bdi dir="ltr">${wbrText(accountLabel(run.memberLabel || run.member))}</bdi></div></div>
      ${run.completedAt && runMovedIso(run) && String(run.completedAt) === String(runMovedIso(run)) ? "" : `<div class="card"><div class="k">${esc(t("updated"))}</div><div class="v">${esc(fmtLocal(runMovedIso(run), run.lastMovedLocal))}</div></div>`}
      <div class="card"><div class="k">${esc(t("exitCode"))}</div><div class="v">${run.exitCode == null ? esc(t("notRecorded")) : esc(run.exitCode)}</div></div>
      ${run.completedAt ? `<div class="card"><div class="k">${esc(t("completedAt"))}</div><div class="v">${esc(fmtTime(run.completedAt))}</div></div>` : ""}
    </div>
    ${run.repoMissing && !(run.sessions || []).length && !isNum(run.step) ? bannerHtml("freshness-old", t("noRunRecords")) : run.sessionsIncomplete && run.sessionsCountKnown !== false ? bannerHtml("freshness-old", t("incompleteData")) : ""}
    ${detailEndReasonHtml(run)}
    ${(() => { const movedMs = runMovedIso(run) ? new Date(runMovedIso(run)).getTime() : NaN; const sessEnd = Math.max.apply(null, sess.map((x) => new Date(x.at || x.lastSeenAt || 0).getTime()).concat([0])); return Number.isFinite(movedMs) && sessEnd > movedMs + 3600000 ? bannerHtml("freshness-old", t("dateContradiction")) : ""; })()}
    ${run.autoResumeNote ? `<div class="meta auto-resume-note"><span>${esc(state.lang === "ar" && run.autoResumeNoteAr ? run.autoResumeNoteAr : run.autoResumeNote)}</span></div>` : ""}
    ${chipWord(run) === "paused" || run.phase === "paused" ? `<div class="row">${infoDetails(`<div class="meta"><span>${esc(t("pausedNote"))}</span></div>`)}</div>` : ""}
    ${state.runLoading ? bannerHtml("info detail-loading-banner", t("detailLoading")) : ""}
    <div class="${state.runLoading ? "detail-loading" : ""}">
    ${sparkline(run.points, run.step, runMovedIso(run), run.runId)}${(() => { const pts = (run.points || []).filter((x) => Array.isArray(x) && isNum(x[1])); if (!pts.length) return ""; const first = pts[0][0]; return `<div class="meta small chart-from"><span>${esc(t("chartFrom"))}: ${esc(isNum(first) ? fmtTime(new Date(first).toISOString()) : fmtTime(first))}</span></div>`; })()}
    ${bannerHtml("bad", state.runDetailError)}
    ${sessions ? `<h3 class="detail-heading"><span>${esc(t("sessions"))}</span>${state.runLoading ? `<span class="chip">${esc(t("loading"))}</span>` : ""}</h3>${tableWrap(`<table><thead><tr><th>${esc(t("session"))}</th><th>${esc(t("account"))}</th><th>${esc(t("state"))}</th><th>${esc(t("step"))}</th><th>${esc(t("resumed"))}</th><th>${esc(t("lastSeen"))}</th><th>${esc(t("sessionEndReasonLabel"))}</th>${anyMinutes ? `<th>${esc(t("minutes"))}</th>` : ""}</tr></thead><tbody>${sessions}</tbody></table>`)}${sessCap.more}` : ""}
    ${history ? `<div class="row"><h3 class="detail-heading"><span>${esc(t("history"))}</span> ${infoDetails(`<div class="meta"><span>${esc(t("historySample"))}</span></div>`)}</div>${tableWrap(`<table><thead><tr><th>${esc(t("epoch"))}</th><th>${esc(t("step"))}</th><th>${esc(t("trainLoss"))}</th><th>${esc(t("valLoss"))}</th><th><bdi>${esc(t("top1"))}</bdi></th><th><bdi>${esc(t("top5"))}</bdi></th><th>${esc(t("updated"))}</th></tr></thead><tbody>${history}</tbody></table>`)}${histCap.more}` : ""}
    </div>
    ${state.isOwner === true && isStartableRun(run) ? `<div class="row" style="margin-top:14px"><button type="button" data-action="goto-start" data-run="${esc(run.runId)}">${esc(t("start"))}</button>
    <button type="button" data-action="goto-queue" data-run="${esc(run.runId)}">${esc(t("queue"))}</button>${stopHtml(run)}</div>` : state.isOwner === true && isStoppableRun(run) ? `<div class="row" style="margin-top:14px">${stopHtml(run)}</div>` : state.isOwner === true && isFinishedRun(run) ? `<div class="meta"><span>${esc(t("finishedNoStart"))}</span></div>` : ""}
  </section>`;
}
function boardHtml() {
  if (!state.board) {
    return `<h1>${esc(t("board"))}</h1>${bannerHtml("info", state.boardLoading ? t("readingBoard") : "")}${bannerHtml("bad", boardErrorText())}${state.boardError && !state.boardLoading ? `<button type="button" data-action="refresh">${esc(t("retry"))}</button>` : ""}`;
  }
  const runs = state.board.runs || [];
  const chipCount = (c) => c === "all" ? baseFilteredRuns().length : c === "held" ? heldFilteredRuns().length : baseFilteredRuns().filter((r) => chipWord(r) === c).length;
  const chips = ["all", "running", "paused", "done", "waiting", "stalled", "failed", "held"].filter((c) => c === "all" || c === "paused" || c === "done" || chipCount(c) > 0);
  const chipDefs = { waiting: state.lang === "ar" ? "في القائمة ولم تبدأ" : "queued, not started", paused: state.lang === "ar" ? "بين الجلسات ويمكن استئنافها" : "between sessions, resumable", stalled: state.lang === "ar" ? "بدأت ولا تتقدم" : "started but not advancing", running: state.lang === "ar" ? "قيد التشغيل الآن" : "running now", done: state.lang === "ar" ? "منتهية" : "finished", failed: state.lang === "ar" ? "فاشلة" : "failed", held: state.lang === "ar" ? "في التجارب وليست على اللوحة" : "in Experiments, not on the Board" };
  const countBase = baseFilteredRuns();
  const chipHtml = chips.map((c) => {
    const count = c === "all" ? countBase.length : c === "held" ? heldFilteredRuns().length : countBase.filter((r) => chipWord(r) === c).length;
    const zero = c !== "all" && count === 0;
    return `<button type="button" class="${state.chip === c ? "active" : ""}" data-action="chip" data-chip="${c}" title="${esc(chipDefs[c] || "")}" ${zero ? "disabled" : ""}>${esc(c === "all" ? t("all") : c === "held" ? t("heldNotStarted") : statusText(c))}${c === "all" ? "" : " " + numEl("chip:" + c, count, { digits: 0 })}</button>`;
  }).join("");
  const list = filteredRuns();
  const needsIds = new Set(needsYouRuns().map((r) => r.runId));
  const dedupeNeeds = state.chip === "all" && !state.search && !state.accountFilter && state.sort === "newest";
  const visibleList = dedupeNeeds ? list.filter((r) => !needsIds.has(r.runId)) : list;
  const dedupedNeeds = dedupeNeeds && visibleList.length !== list.length;
  const smoke = state.board.smoke || {};
  const ownQuota = ownQuotaMember();
  const quotaSection = state.isOwner === true
    ? `<h2>${esc(t("accounts"))}</h2><div class="accounts-strip">${quotaMembers().map(accountStripCard).join("") || `<div class="card">${esc(t("notReported"))}</div>`}</div>`
    : `<h2>${esc(t("myQuota"))}</h2>${ownQuota ? quotaCard(ownQuota, true) : `<div class="card"><div class="meta"><span>${esc(t("unknown"))} · ${esc(t("notCounted"))}</span><span>${esc(t("reason"))}: ${esc(t("quotaNoRecordReason"))}</span><a class="button-link small" href="#/chat">${esc(t("askOwnerPath"))}</a><span>${esc(t("checked"))}: ${esc(state.boardReadAt ? fmtTime(state.boardReadAt.toISOString()) : t("unknown"))}</span></div></div>`}`;
  return `<h1>${esc(t("board"))}</h1>
  ${freshnessHtml()}
  ${needsYouHtml()}
  ${quotaSection}
  ${state.isOwner === true && smoke.ready && smoke.runId ? (() => { const smokeRun = runs.find((r) => r.runId === smoke.runId); const smokeAge = liveAgeMin(smoke.at || smoke.checkedAt, smoke.ageMin, state.board.at); const boardAge = state.boardReadAt ? ((state.nowMs || Date.now()) - state.boardReadAt.getTime()) / 60000 : null; const smokeStale = (isNum(smokeAge) && smokeAge > 30) || (isNum(boardAge) && boardAge > 5) || (smokeRun && !isStartableRun(smokeRun)); const verdict = smokeStale ? t("gateVerdictStale") : smoke.state === "pass" || smoke.state === "self" ? t("gateVerdictPass") : smoke.state === "fail" ? t("gateVerdictFail") : t("gateVerdictNone"); const why = smokeStale ? t("gateWhyStale") : smokeRun && !isStartableRun(smokeRun) ? t("gateWhyNotStartable") : smoke.state === "fail" ? t("gateWhyFail") : smoke.state === "pass" || smoke.state === "self" ? t("gateWhyPass") : t("gateRequired"); return `<div class="smoke-row"><span class="chip ${smokeStale ? "warn" : smoke.state === "pass" || smoke.state === "self" ? "done" : "paused"}">${esc(t("gate"))}: ${esc(verdict)}</span><span class="small muted"><bdi dir="ltr">${esc(smoke.runId)}</bdi></span><button type="button" data-action="run-smoke" data-run="${esc(smoke.runId)}" ${state.smokeBusy || smokeStale ? "disabled" : ""}>${esc(state.smokeBusy ? t("starting") : state.smokeArmed === smoke.runId ? t("tapAgainSmoke") + " " + smoke.runId : t("runSmoke"))}</button>${infoDetails(`<div class="meta"><span>${esc(why)}</span><span>${esc(t("checkedAt"))}: ${esc(smoke.at || smoke.checkedAt ? fmtTime(smoke.at || smoke.checkedAt) : t("notRecorded"))}</span><span><bdi class="run-title">${wbrText(repairTitle((smokeRun && smokeRun.title) || smoke.runId))}</bdi></span></div>`)}</div>`; })() : ""}
  ${state.accountFilter ? `<div class="toolbar"><span>${esc(t("showingRuns"))}: <bdi dir="ltr">${wbrText(accountLabel(state.accountFilter))}</bdi></span><button type="button" class="small" data-action="clear-account">${esc(t("clearFilter"))}</button></div>` : ""}
  <div class="toolbar">
    <label class="sort-label" for="run-search">${esc(t("searchLabel"))}</label>
    <input class="search" type="search" id="run-search" placeholder="${esc(t("searchRuns"))}" value="${esc(state.search)}" aria-label="${esc(t("searchRuns"))}">
    <div class="chips" title="${esc(t("filterDefs"))}">${chipHtml}</div>
    <div class="meta chip-counts"><span>${esc(t("totalRuns"))}: ${numEl("cnt:total", countBase.length, { digits: 0 })}</span><span>${esc(t("shownRuns"))}: ${numEl("cnt:shown", visibleList.length, { digits: 0 })}</span><span>${esc(t("matchesLabel"))}: ${numEl("cnt:matches", list.length, { digits: 0 })}</span>${infoDetails(`<div class="meta"><span>${esc(t("filterDefs"))}</span><span>${esc(t("missingLegend"))}</span>${dedupedNeeds ? `<span>${esc(t("needsNotRepeated"))}</span>` : ""}</div>`)}${state.search || state.chip !== "all" || state.accountFilter || state.sort !== "newest" ? `<button type="button" class="small" data-action="clear-filters">${esc(t("clearFilters"))}</button>` : ""}</div>
    <label class="sort-label" for="run-sort">${esc(t("sort"))}</label>
    <select id="run-sort" aria-label="${esc(t("sort"))}">
      <option value="newest" ${state.sort === "newest" ? "selected" : ""}>${esc(t("sortNewest"))}</option>
      <option value="best" ${state.sort === "best" ? "selected" : ""}>${esc(t("sortBest"))}</option>
      <option value="name" ${state.sort === "name" ? "selected" : ""}>${esc(t("sortName"))}</option>
    </select>
  </div>
  ${heldSpecs().length ? `<div class="meta held-count"><span>${esc(t("boardRuns"))}: ${fmtNum(runs.length, 0)}</span><span>${esc(t("heldNotStarted"))}: ${fmtNum(heldSpecs().length, 0)}</span>${infoDetails(`<div class="meta"><span>${esc(t("heldExplanation"))}</span></div>`)}</div>` : ""}
  ${runs.length === 0 ? `<div class="card">${esc(t("noRuns"))}</div>` : visibleList.length === 0 && !dedupedNeeds ? `<div class="card">${esc(t("noMatch"))}</div>` : visibleList.map(runRow).join("")}
  ${state.openRunId && runs.some((r) => r.runId === state.openRunId) ? runDetailHtml(state.runDetail || runs.find((r) => r.runId === state.openRunId)) : ""}`;
}
function specOptions(selected, allowEmpty) {
  const specs = dedupedSpecs().filter((x) => { const run = ((state.board && state.board.runs) || []).find((r) => r.runId === x.runId); return !x.held && isStartableRun(run || x); });
  const empty = allowEmpty ? `<option value="" ${!selected ? "selected" : ""}>${esc(t("chooseRun"))}</option>` : "";
  return empty + specs.map((s) => `<option value="${esc(s.runId)}" ${s.runId === selected ? "selected" : ""}>${esc(repairTitle(s.title || s.runId))} (${esc(s.runId)})</option>`).join("");
}
function startHtml() {
  // With one startable run there is nothing to choose: preselect it, so the
  // screen does not make him pick from a list of one before it will check.
  if (state.board && !state.startRunId) {
    const startable = dedupedSpecs().filter((x) => { const r = (state.board.runs || []).find((y) => y.runId === x.runId); return !x.held && isStartableRun(r || x); });
    if (startable.length === 1) state.startRunId = startable[0].runId;
  }
  if (!state.board) return `<h1>${esc(t("start"))}</h1>${bannerHtml("info", t("readingRunList"))}${bannerHtml("bad", boardErrorText())}`;
  const pick = state.pick && state.pick.runId === state.startRunId ? state.pick : null;
  // One verdict for both screens: the pick's gate when the server sent one, and
  // otherwise the board's own smoke verdict, which is what the board prints.
  const boardSmoke = (state.board && state.board.smoke) || null;
  const gate = pick ? (pick.gate || (boardSmoke && boardSmoke.state ? { state: boardSmoke.state, why: boardSmoke.why || null } : null)) : null;
  const candidates = pick && pick.pick && Array.isArray(pick.pick.candidates)
    ? Array.from(new Map(pick.pick.candidates.filter((c) => c && c.kaggle).map((c) => [String(c.kaggle).toLowerCase(), c])).values()) : [];
  const recommended = pick && pick.pick ? pick.pick.recommended : null;
  const selectedRunEarly = (state.board.runs || []).find((r) => r.runId === state.startRunId) || dedupedSpecs().find((x) => x.runId === state.startRunId) || null;
  const pickAt = pick && (pick.at || (pick.pick && pick.pick.at));
  const pickAgeMin = pick ? liveAgeMin(pickAt, null, null) : null;
  const pickStale = !!pick && (!isNum(pickAgeMin) || pickAgeMin > 5);
  const gateBlocked = !gate || (gate.state !== "pass" && gate.state !== "self" && !state.override);
  const chosenCand = candidates.find((c) => c.kaggle === state.chosenAccount);
  const chosenFresh = !!chosenCand && chosenCand.eligible && (quotaFor(chosenCand.kaggle) ? accountAvailability(quotaFor(chosenCand.kaggle)).fresh : isNum(chosenCand.numbers && chosenCand.numbers.hoursLeft) && chosenCand.numbers.hoursLeft > 0);
  const chosenOver = isNum(overHours(quotaFor(state.chosenAccount) || {}));
  const startDisabled = !pick || pickStale || !state.chosenAccount || !chosenFresh || chosenOver || gateBlocked || (gate && gate.state === "fail") || state.startBusy || !!(selectedRunEarly && !isStartableRun(selectedRunEarly));
  const candHtml = candidates.map((c) => {
    const n = c.numbers || {};
    const q = quotaFor(c.kaggle);
    const fresh = q ? accountAvailability(q).fresh : isNum(n.hoursLeft);
    const eligible = c.eligible && fresh && !(isNum(n.hoursLeft) && n.hoursLeft <= 0) && !quotaExhausted(q || { usedH: n.usedH, hoursLeft: n.hoursLeft });
    return `<label class="radio-card ${state.chosenAccount === c.kaggle ? "selected" : ""} ${eligible ? "" : "disabled"}">
      <input type="radio" name="account" value="${esc(c.kaggle)}" ${state.chosenAccount === c.kaggle ? "checked" : ""} ${eligible ? "" : "disabled"}>
      <strong>${esc(c.label || c.kaggle)}</strong>
      ${recommended && recommended.kaggle === c.kaggle ? `<span class="chip done">${esc(t("recommended"))}</span>` : ""}
      <span class="meta"><span>${q ? esc(quotaAgeText(q)) : isNum(n.hoursLeft) ? esc(hoursLeftText(n.hoursLeft)) : esc(t("notCounted")) + " · " + esc(t("quotaUnknownReason"))}</span>
      <span>${isNum(n.usedH) ? fmtNum(n.usedH) + " " + esc(hoursUnit(n.usedH)) + " " + esc(t("used")) : esc(t("notCounted"))}</span>
      ${(() => { const oh = overHours(q || { usedH: n.usedH, hoursTotal: n.hoursTotal }); return isNum(oh) ? `<span class="chip bad">${esc(t("atLeast"))} ${numEl("startover:" + (c.kaggle || "?"), oh, { digits: 1 })} ${esc(hoursUnit(oh))} ${esc(t("overShort"))}</span>` : ""; })()}
      <span>${esc(fresh ? (n.running ? t("busy") : t("free")) : q && quotaReading(q).hasReading ? t("usageSinceUnknown") : t("noQuotaFigure"))}</span>
      ${q && state.board.quota && state.board.quota.window ? `<span>${esc(t("reset"))}: ${esc(fmtLocal(state.board.quota.window.resetAt, state.board.quota.window.resetLocal))}</span>` : ""}
      </span>
      ${((state.lang === "ar" && Array.isArray(c.blockersAr) ? c.blockersAr : c.blockers) || []).map((b) => `<span class="meta"><span>${reasonHtml(b)}</span></span>`).join("")}
    </label>`;
  }).join("");
  const selectedRun = (state.board.runs || []).find((r) => r.runId === state.startRunId) || dedupedSpecs().find((x) => x.runId === state.startRunId) || null;
  const selectedFinished = selectedRun && !isStartableRun(selectedRun);
  const selectedPreview = state.startRunId && selectedRun
    ? `<span>${esc(t("selected"))}: <strong><bdi class="run-title" title="${esc(selectedRun.title || selectedRun.runId)}">${wbrText(repairTitle(selectedRun.title || selectedRun.runId))}</bdi></strong> <span class="muted">${esc(state.startRunId)}</span></span><span>${esc(t("state"))}: ${esc(phaseText(selectedRun))}</span><span>${esc(t("step"))}: ${isNum(selectedRun.step) ? esc(fmtNum(selectedRun.step, 0)) : unknownHtml("stepNotReported")} / ${isNum(runTarget(selectedRun)) ? esc(fmtNum(runTarget(selectedRun), 0)) : dashHtml("planUnknown")}</span><span><bdi>${esc(t("bestTop1"))}</bdi>: ${bestHtml(selectedRun)}</span>${state.chosenAccount ? `<span>${esc(t("account"))}: <bdi dir="ltr">${esc(state.chosenAccount)}</bdi></span>` : ""}`
    : `<span>${esc(t("chooseToStart"))}</span>`;
  return `<h1>${esc(t("start"))}</h1>
  <div class="field"><label for="start-run">${esc(t("pickRun"))}</label>
  <select id="start-run">${specOptions(state.startRunId, true)}</select></div>
  <div class="meta"><span>${fmtNum(dedupedSpecs().filter((x) => { const r = (state.board.runs || []).find((y) => y.runId === x.runId); return !x.held && isStartableRun(r || x); }).length, 0)} / ${fmtNum(dedupedSpecs().length, 0)} ${esc(t("startableWord"))}</span></div>
  <div class="meta start-preview">${selectedPreview}</div>
  ${selectedFinished ? bannerHtml("bad", isFinishedRun(selectedRun) ? t("finishedNoStart") : t("runningNoStart")) : ""}
  <button type="button" class="primary" data-action="load-pick" ${state.pickLoading || !state.startRunId || selectedFinished ? "disabled" : ""}>${esc(state.pickLoading ? t("loading") : t("checkNow"))}</button>
  ${bannerHtml("bad", state.pickError)}
  ${!pick ? "" : ""}
  ${pick ? `${pickStale ? bannerHtml("bad", t("pickStale")) : ""}${!gate ? bannerHtml("bad", t("gateRequired")) : ""}<h2>${esc(t("gate"))}: ${esc(gate ? statusText(gate.state) : t("unknown"))}</h2>
  ${gate && gate.why ? `<div class="meta">${whyChip(gate.why)}</div>` : ""}
  <div class="meta"><span>${esc(t("needHours"))}: ${pick.pick && isNum(pick.pick.needH) ? fmtNum(pick.pick.needH) + " " + esc(hoursUnit(pick.pick.needH)) : esc(t("unknown"))}</span>
  <span>${esc(t("checkedAt"))}: ${esc(fmtTime(pick.pick && pick.pick.at))}</span></div>
  <h2>${esc(t("chooseAccount"))}</h2>
  ${candidates.length ? candHtml : `<div class="card">${esc(t("noAccount"))}</div>`}
  ${recommended ? "" : `<div class="banner">${esc(t("noAccount"))}</div>`}
  ${(!gate || (gate.state !== "pass" && gate.state !== "self" && gate.state !== "fail")) ? `<label class="checkline"><input type="checkbox" id="override" ${state.override ? "checked" : ""}><span>${esc(t("startAnyway"))}</span></label>` : ""}
  ${bannerHtml("ok", state.startResult)}
  ${bannerHtml("bad", state.startError)}
  <button type="button" class="primary" data-action="dispatch" ${startDisabled ? "disabled" : ""}>${esc(state.startBusy ? t("starting") : state.startArmed ? t("tapAgainStart") + " " + state.startRunId + " · " + state.chosenAccount : state.chosenAccount ? t("startOn") + " " + state.chosenAccount : t("start"))}</button>` : ""}`;
}
async function loadPick() {
  if (!state.startRunId) { state.pickError = t("chooseRun"); render(); return; }
  const requestedRunId = state.startRunId;
  state.pickLoading = true; state.pickError = ""; disarmStart(); render();
  try {
    const res = await endpoint({ action: "pick", runId: requestedRunId }, 45000);
    if (state.startRunId !== requestedRunId) { state.pickLoading = false; render(); return; }
    if (res && res.ok && res.runId === requestedRunId) {
      state.pick = res; if (!state.pick.at && !(res.pick && res.pick.at)) state.pick.at = new Date().toISOString();
      const rec = res.pick && res.pick.recommended;
      state.chosenAccount = rec && accountAvailability(quotaFor(rec.kaggle) || { usedH: rec.numbers && rec.numbers.usedH, panel: rec.numbers && rec.numbers.panelReadAt ? { readAt: rec.numbers.panelReadAt } : null }).fresh ? rec.kaggle : "";
    } else state.pickError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
  } catch (err) { if (state.startRunId === requestedRunId) state.pickError = t("endpointUnreachable"); }
  state.pickLoading = false;
  render();
}
async function dispatchRun(runId, account, bypass) {
  const res = await endpoint({ action: "dispatch", runId: runId, memberKaggle: account, gateBypass: !!bypass }, 45000);
  return res;
}
function queueEntriesHtml(queue) {
  const entries = (queue && queue.entries) || [];
  if (!entries.length) return `<div class="card">${esc(t("queueEmpty"))}</div>`;
  return entries.map((e) => `<div class="card" style="margin-bottom:10px">
    <div class="row"><strong class="grow">${esc(repairTitle(e.title || e.runId))}</strong><span class="chip waiting">${esc(statusText(e.state))}</span></div>
    <div class="meta">
      <span>${esc(t("position"))}: ${e.position == null ? esc(t("unknown")) : esc(e.position)}</span>
      <span>${esc(t("priority"))}: ${esc(statusText(e.priority))}</span>
      <span>${esc(t("wantAccount"))}: ${esc(!e.want || e.want === "auto" ? t("auto") : accountLabel(e.want))}</span>
      <span>${esc(t("deadline"))}: ${esc(e.deadline ? fmtTime(e.deadline) : t("notRecorded"))}</span>
      <span>${esc(t("gateAtAdd"))}: ${esc(e.gateAtAdd && e.gateAtAdd.state ? statusText(e.gateAtAdd.state) : t("unknown"))}</span>
      <span>${esc(t("ready"))}: ${e.ready == null ? esc(t("unknown")) : esc(e.ready ? t("yes") : t("no"))}</span>
    </div>
    ${e.waitingWhy ? `<div class="meta">${whyChip(e.waitingWhy)}</div>` : ""}
    ${e.gateAtAdd && e.gateAtAdd.why ? `<div class="meta">${whyChip(e.gateAtAdd.why)}</div>` : ""}
    ${e.note ? `<div class="meta"><span>${esc(e.note)}</span></div>` : ""}
    ${state.isOwner && e.state === "waiting" ? `<button type="button" class="small danger" data-action="queue-cancel" data-id="${esc(e.id)}" ${state.queueCancelBusy[e.id] ? "disabled aria-busy=\"true\"" : ""}>${esc(state.queueCancelBusy[e.id] ? t("working") : confirmLabel("queue-cancel:" + e.id, t("cancel")))}</button>` : ""}
  </div>`).join("");
}
function queueHtml() {
  if (!state.board) return `<h1>${esc(t("queue"))}</h1>${bannerHtml("info", t("readingRunList"))}${bannerHtml("bad", boardErrorText())}`;
  const queue = state.board.queue || {};
  const night = queue.night || {};
  const f = state.queueForm;
  const accounts = quotaMembers().map((m) => { const avail = accountAvailability(m); return `<option value="${esc(m.kaggle)}" ${f.want === m.kaggle ? "selected" : ""} ${avail.fresh ? "" : "disabled"}>${esc(m.kaggle)}${avail.fresh ? "" : " · " + esc(quotaExhausted(m) ? t("quotaExhausted") : quotaReading(m).hasReading ? t("staleAccount") : t("notCounted"))}</option>`; }).join("");
  const freshFree = quotaMembers().filter((m) => accountAvailability(m).fresh && !m.running && !quotaExhausted(m)).map((m) => m.kaggle);
  const queueRun = (state.board.runs || []).find((r) => r.runId === f.runId) || dedupedSpecs().find((x) => x.runId === f.runId);
  const queueFinished = queueRun && !isStartableRun(queueRun);
  return `<h1>${esc(t("queue"))}</h1>
  <div class="meta queue-status"><span>${esc(t("waitingCount"))}: ${queue.waiting == null ? unknownHtml("notReported") : esc(queue.waiting)}</span><span>${esc(t("nightWindow"))}: ${esc(nightText(night))}</span><span>${esc(t("freeAccounts"))}: ${esc(freshFree.join(", ") || (quotaMembers().some((m) => quotaExhausted(m)) ? t("quotaExhausted") : t("noFreshAccount")))}</span><span>${esc(t("longRun"))}: ${isNum(queue.longRunH) ? esc(hoursText(queue.longRunH)) : dashHtml("planUnknown")}</span><span>${esc(t("checkedAt"))}: ${esc(fmtTime(queue.checkedAt || queue.at))}</span></div>
  ${queueEntriesHtml(queue)}
  ${state.isOwner ? `<h2>${esc(t("queueReviewHeading"))}</h2>${queueFinished ? bannerHtml("bad", isFinishedRun(queueRun) ? t("finishedNoStart") : t("runningNoStart")) : ""}
  <form id="queue-form">
    <div class="field"><label for="q-run">${esc(t("pickRun"))}</label><select id="q-run" name="runId">${specOptions(f.runId)}</select></div>
    <div class="field"><label for="q-want">${esc(t("wantAccount"))}</label><select id="q-want" name="want"><option value="auto" ${f.want === "auto" ? "selected" : ""}>${esc(t("auto"))}</option>${accounts}</select></div>
    <div class="field"><label for="q-priority">${esc(t("priority"))}</label><select id="q-priority" name="priority">
      <option value="low" ${f.priority === "low" ? "selected" : ""}>${esc(t("low"))}</option>
      <option value="normal" ${f.priority === "normal" ? "selected" : ""}>${esc(t("normal"))}</option>
      <option value="high" ${f.priority === "high" ? "selected" : ""}>${esc(t("high"))}</option></select></div>
    <div class="field"><label for="q-deadline">${esc(t("deadline"))}</label><input id="q-deadline" name="deadline" type="datetime-local" dir="ltr" lang="en" value="${esc(f.deadline)}"></div>
    <div class="field"><label for="q-note">${esc(t("note"))}</label><input id="q-note" name="note" maxlength="200" placeholder="${esc(t("notePlaceholder"))}" value="${esc(f.note)}"></div>
    <label class="checkline"><input type="checkbox" name="startAnytime" ${f.startAnytime ? "checked" : ""}><span>${esc(t("startAnytime"))}</span></label>
    ${state.queueArmed && state.queueArmedForm ? `<div class="banner info" id="queue-confirm-banner">${esc(queueBannerText(state.queueArmedForm))}</div>` : ""}
    ${bannerHtml("ok", state.queueMsg)}${bannerHtml("bad", state.queueError)}
    <button type="submit" class="primary" ${state.queueBusy || queueFinished || !f.runId ? "disabled" : ""}>${esc(state.queueArmed ? t("confirmQueue") : t("reviewQueue"))}</button>
  </form>` : bannerHtml("info", t("ownerOnly"))}`;
}
function resumeHtml() {
  const resume = state.resume || (state.board && state.board.resume) || null;
  if (!resume) return `<h1>${esc(t("resume"))}</h1>${bannerHtml("info", t("loading"))}${bannerHtml("bad", state.resumeError)}`;
  const s = Object.assign({}, resume.settings || {}, state.resumeDraft || {});
  const modes = [["off", t("modeOff")], ["suggest", t("modeSuggest")], ["auto", t("modeAuto")]];
  const log = (resume.log || []).map((row) => `<tr><td>${esc(row.runId || t("unknown"))}</td><td class="num">${row.attempts == null ? esc(t("unknown")) : esc(row.attempts)}</td><td>${esc(row.day || t("unknown"))}</td><td>${esc(fmtLocal(row.lastAt, row.lastAtLocal))}</td><td>${wbrText(accountLabel(row.lastMember))}</td><td>${esc(statusText(row.lastMode))}</td><td>${esc(reasonText(state.lang === "ar" && row.lastWhyAr != null ? row.lastWhyAr : row.lastWhy || ""))}</td></tr>`).join("");
  const candidates = resumeCandidates();
  const candidateHtml = candidates.length ? candidates.map(({ run, action, account, why }) => {
    const pct = progressPct(run);
    return `<div class="card resume-candidate">
      <div class="row"><strong class="grow">${esc(run.title || run.runId)}</strong><span class="muted small">${esc(run.runId)}</span><span class="chip ${esc(chipWord(run))}">${esc(phaseText(run))}</span></div>
      <div class="meta"><span>${wbrText(accountLabel(account || run.memberLabel || run.member))}</span>
      <span>${esc(t("step"))}: ${isNum(run.step) ? numEl("cstep:" + run.runId, run.step, { digits: 0 }) : unknownHtml("stepNotReported")} / ${isNum(runTarget(run)) ? numEl("ctgt:" + run.runId, runTarget(run), { digits: 0 }) : dashHtml("planUnknown")}</span>
      <span><bdi>${esc(t("bestTop1"))}</bdi>: ${bestHtml(run)}</span>
      <span>${esc(t("lastMoved"))}: ${esc(fmtLocal(runMovedIso(run), run.lastMovedLocal))}</span>
      ${action ? `<span>${esc(t("candidate"))}: ${esc(statusText(action))}</span>` : ""}${why ? whyChip(why, run) : run.phaseWhy ? whyChip(run.phaseWhy, run) : ""}</div>
      ${pct != null ? `<span class="progress-line"><span class="bar" role="progressbar" aria-label="${esc(t("progress"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct.toFixed(1)}"><i data-bar data-bar-key="pct:${esc(run.runId)}" data-bar-value="${pct.toFixed(1)}" style="width:${pct.toFixed(1)}%"></i></span><span class="progress-pct"><span>${esc(t("progress"))}</span> <span class="num" dir="ltr">${numEl("pct:" + run.runId, pct, { digits: 1, minDigits: 1 })}%</span></span></span>` : ""}
      ${state.isOwner === true ? `<div class="row" style="margin-top:10px"><button type="button" class="small primary" data-action="resume-run" data-run="${esc(run.runId)}">${esc(t("resumeRun"))}</button><span class="small muted resume-note">${esc(t("resumeHelp"))}${isNum(run.step) ? " " + esc(fmtNum(run.step, 0)) : ""}</span></div>` : ""}
    </div>`;
  }).join("") : state.board ? `<div class="card">${esc(t("noCandidates"))}</div>` : bannerHtml("info", t("loading"));
  return `<h1>${esc(t("resume"))}</h1>
  ${bannerHtml("ok", state.resumeMsg)}${bannerHtml("bad", state.resumeError)}
  <div class="row"><div class="chips" role="group">${modes.map(([value, label]) => `<button type="button" class="${(resume.settings && resume.settings.mode) === value ? "active" : ""}" data-action="resume-mode" data-mode="${value}" ${state.isOwner && !state.resumeBusy ? "" : "disabled"} aria-busy="${state.resumeBusy ? "true" : "false"}">${esc(label)}</button>`).join("")}</div>${infoDetails(`<div class="meta"><span>${esc(t("modeHelp"))}</span></div>`)}</div>
  <div class="meta"><span>${esc(t("nightWindow"))}: ${esc(nightText(state.board && state.board.queue ? state.board.queue.night : null))}</span><span>${esc(t("startAnytimeLabel"))}: ${esc(s.startAnytime ? t("yes") : t("no"))}</span>${s.updatedAt ? `<span>${esc(t("updated"))}: ${esc(fmtTime(s.updatedAt))}</span>` : ""}</div>
  <div class="row"><h2>${esc(t("candidates"))} ${infoDetails(`<div class="meta"><span>${esc(t("pausedNote"))}</span></div>`)}</div>
  ${candidateHtml}
  ${state.isOwner ? `<form id="resume-form">
    <div class="field"><label for="r-max">${esc(t("maxPerDay"))}</label><input id="r-max" name="maxPerDay" type="number" min="0" max="10" step="1" value="${esc(s.maxPerDay == null ? "" : s.maxPerDay)}"></div>
    <div class="field"><label for="r-min">${esc(t("minQuota"))}</label><input id="r-min" name="minQuotaH" type="number" min="0" step="0.1" value="${esc(s.minQuotaH == null ? "" : s.minQuotaH)}"></div>
    <label class="checkline"><input type="checkbox" name="startAnytime" ${s.startAnytime ? "checked" : ""}><span>${esc(t("startAnytime"))}</span></label>
    <button type="submit" class="primary" id="resume-save" ${state.resumeDirty && !state.resumeBusy ? "" : "disabled"} aria-busy="${state.resumeBusy ? "true" : "false"}">${esc(state.resumeBusy ? t("working") : t("save"))}</button>
  </form>` : bannerHtml("info", t("ownerOnly"))}
  ${log ? `<h2>${esc(t("attempts"))}</h2>` : ""}
  ${log ? tableWrap(`<table><thead><tr><th>${esc(t("pickRun"))}</th><th>${esc(t("attempts"))}</th><th>${esc(t("attemptsDay"))}</th><th>${esc(t("updated"))}</th><th>${esc(t("account"))}</th><th>${esc(t("mode"))}</th><th>${esc(t("lastWhy"))}</th></tr></thead><tbody>${log}</tbody></table>`) : ""}`;
}
async function saveResume(set) {
  if (state.resumeBusy) return;
  state.resumeBusy = true;
  state.resumeError = ""; state.resumeMsg = ""; render();
  try {
    const res = await endpoint({ action: "autoresume", set: set });
    if (res && res.ok) {
      state.resume = { settings: res.settings, log: res.log || [] };
      state.resumeMsg = t("saved");
      if (!set || set.mode == null) { state.resumeDirty = false; state.resumeDraft = null; }
    } else state.resumeError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
  } catch (err) { if (!err.staleAccount) state.resumeError = mutationErrorText(err); }
  state.resumeBusy = false;
  render();
}
function opsHtml() {
  if (state.isOwner === false) return `<h1>${esc(t("ops"))}</h1>${bannerHtml("info", t("ownerOnly"))}${bannerHtml("bad", state.membersError)}`;
  if (!state.board) return `<h1>${esc(t("ops"))}</h1>${bannerHtml("info", t("readingBoard"))}${bannerHtml("bad", boardErrorText())}`;
  const runs = state.board.runs || [];
  const needs = needsYouRuns();
  const events = [];
  runs.forEach((r) => (r.sessions || []).forEach((s) => events.push({ runId: r.runId, title: r.title, phase: r.phase, session: s.session, state: s.state, step: s.step, at: s.at || s.lastSeenAt || s.recordAt, why: s.why || s.endReason || s.reason, member: sessionAccount(r, s) })));
  events.sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
  const memberByKaggle = {};
  (state.members || []).forEach((m) => { if (m.kaggle) memberByKaggle[m.kaggle] = m; });
  const accountRows = quotaMembers().map((m) => {
    const rec = memberByKaggle[m.kaggle] || {};
    const reading = quotaReading(m);
    const avail = accountAvailability(m, true);
    const over = overHours(m);
    const totalH = isNum(m.hoursTotal) ? m.hoursTotal : isNum(state.board.quota.limitH) ? state.board.quota.limitH : null;
    // One reading per cell: the figure, its state as a chip, and everything
    // about where it came from behind the i. No second line under a number.
    const details = `<div class="meta"><span>${esc(m.usedFrom === "kaggle api" ? t("apiReadAt") : t("kaggleReported"))}: ${esc(isNum(reading.readAgeMin) ? sinceAgeText(reading.readAgeMin) : t("notReported"))}</span><span>${esc(t("panelRead"))}: ${esc(panelReadText(m))}</span>${isNum(state.board.quota.window && state.board.quota.window.hoursToReset) ? `<span>${esc(t("resetIn"))}: ${esc(hoursText(state.board.quota.window.hoursToReset))}</span>` : ""}</div>`;
    return `<tr><td dir="ltr">${wbrText(accountLabel(m.kaggle))}</td>
    <td class="num used-cell">${reading.stale ? `<span class="chip paused">${esc(t("staleReadingChip"))}</span> ` : ""}<span class="used-value">${isNum(m.usedH) ? fmtNum(m.usedH, 1) + " / " + (totalH ? fmtNum(totalH, 0) : t("limitUnknown")) + " " + esc(hoursUnit(totalH)) : unknownHtml("notCounted")}</span></td>
    <td class="num">${isNum(m.hoursLeft) && isNum(m.usedH) ? fmtNum(m.hoursLeft, 1) : unknownHtml("notCounted")}</td>
    <td><span class="chip ${avail.cls}">${esc(avail.text)}</span>${isNum(over) && !avail.burning ? ` <span class="chip bad">${esc(t("overShort"))} ${numEl("ops-over:" + (m.kaggle || "?"), over, { digits: 2 })} ${esc(hoursUnit(over))}</span>` : ""}</td>
    <td>${rec.hasKey == null ? unknownHtml("notReported") : esc(rec.hasKey ? t("yes") : t("no"))}</td>
    <td class="source-cell">${esc(sourceText(m.usedFrom))}${infoDetails(details)}</td></tr>`;}).join("");
  const link = state.doctorLink;
  const untrackedList = untrackedFacts(state.board).rows;
  const untrackedRows = untrackedNeedsRows();
  const needRows = needs.map((r) => `<div class="card exception-row needs-row" data-run="${esc(r.runId)}" data-open-force="1"><span class="grow"><strong><bdi class="run-title" title="${esc(r.title || r.runId)}">${wbrText(repairTitle(r.title || r.runId))}</bdi></strong> <span class="chip ${esc(chipWord(r))}">${esc(phaseText(r))}</span><span class="meta"><span>${esc(t("step"))}: ${isNum(r.step) ? esc(fmtNum(r.step, 0)) : unknownHtml("stepNotReported")} / ${isNum(runTarget(r)) ? esc(fmtNum(runTarget(r), 0)) : dashHtml("planUnknown")}</span><span>${esc(t("lastMoved"))}: ${(() => { const iso = runMovedIso(r); return iso ? esc(fmtLocal(iso, r.lastMovedLocal)) + " (" + esc(sinceAgeText(liveAgeMin(iso, r.heartbeatAgeMin, state.board && state.board.at))) + ")" : unknownHtml("notRecordedTitle"); })()}</span>${r.phaseWhy ? whyChip(r.phaseWhy, r) : ""}</span></span>${r.phase === "paused" || chipWord(r) === "paused" ? `<button type="button" class="small primary" data-action="resume-run" data-run="${esc(r.runId)}">${esc(t("resumeRun"))}</button><span class="small muted resume-note">${esc(t("resumeHelp"))}${isNum(r.step) ? " " + esc(fmtNum(r.step, 0)) : ""}</span>` : `<button type="button" class="small" data-action="open-run" data-open-force="1" data-run="${esc(r.runId)}">${esc(t("open"))}</button>`}</div>`).join("");
  return `<h1>${esc(t("ops"))}</h1>
  ${freshnessHtml()}
  ${isNum(state.board.fetches) ? `<div class="meta"><span>${esc(t("boardChecked"))}: ${esc(state.board.fetches === 1 ? t("fetchOne") : fmtNum(state.board.fetches, 0) + " " + t("fetchMany"))}</span></div>` : ""}
  ${needs.length || untrackedList.length || runs.some((r) => ["running", "starting", "dispatched"].includes(String(r.phase || ""))) ? `<h2>${esc(t("needsYou"))}</h2>
  ${needs.length || untrackedList.length ? needRows + untrackedRows : `<div class="card muted">${esc(t("nothingNeedsYou"))}</div>`}` : ""}
  <h2>${esc(t("accounts"))}</h2>
  ${tableWrap(`<table class="ops-accounts"><thead><tr><th>${esc(t("account"))}</th><th>${esc(t("usedHours"))}</th><th>${esc(t("leftHours"))}</th><th>${esc(t("stateCol"))}</th><th>${esc(t("tokenOnFile"))}</th><th>${esc(t("source"))}</th></tr></thead><tbody>${accountRows}</tbody></table>`)}
  ${(() => {
    // The full list lives here: every kernel on the accounts that no run record
    // claims. The board keeps only the ones still running.
    const rows = untrackedFacts(state.board).rows;
    if (!rows.length) return "";
    const body = rows.map((u) => {
      const ref = String(u.ref || u.title || "");
      const url = u.url || (ref.indexOf("/") > 0 ? "https://www.kaggle.com/code/" + ref : "");
      const accel = u.accelerator === true ? t("gpuWord") : u.accelerator === false ? t("cpuWord") : t("unknown");
      const accelCls = (u.accelerator === true || u.accelerator === false) ? "paused" : "unknown";
      const age = u.lastRun ? fmtTime(u.lastRun) : isNum(u.lastRunAgeMin) ? sinceAgeText(u.lastRunAgeMin) : t("notRecorded");
      const stateWord = u.stillRunning === true ? t("runningCount") : String(u.status || "").toLowerCase() === "unknown" ? t("unknown") : statusText("done");
      const stateCls = u.stillRunning === true ? "running" : String(u.status || "").toLowerCase() === "unknown" ? "unknown" : "paused";
      return `<tr><td dir="ltr">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener"><bdi>${wbrText(ref)}</bdi></a>` : `<bdi>${wbrText(ref)}</bdi>`}</td><td dir="ltr">${wbrText(accountLabel(u.account))}</td><td><span class="chip ${accelCls}">${esc(accel)}</span></td><td><span class="chip ${stateCls}">${esc(stateWord)}</span></td><td>${esc(age)}</td></tr>`;
    }).join("");
    const unknownN = isNum(state.board.untrackedUnknown) ? state.board.untrackedUnknown : null;
    return `<h2>${esc(t("untrackedChip"))} ${numEl("ops-untracked", rows.length, { digits: 0 })} ${infoDetails(`<div class="meta"><span>${esc(t("untrackedNote"))}</span>${isNum(unknownN) ? `<span>${esc(t("untrackedUnknownChip"))}: ${fmtNum(unknownN, 0)}</span>` : ""}</div>`)}</h2>
    ${tableWrap(`<table class="ops-untracked"><thead><tr><th>${esc(t("untrackedKernel"))}</th><th>${esc(t("account"))}</th><th>${esc(t("accelerator"))}</th><th>${esc(t("stateCol"))}</th><th>${esc(t("untrackedLastRunLabel"))}</th></tr></thead><tbody>${body}</tbody></table>`)}`;
  })()}
  ${state.openRunId ? runDetailHtml(state.runDetail || runs.find((r) => r.runId === state.openRunId)) : ""}
  <h2>${esc(t("latestEvents"))}</h2>
  <div class="meta"><span>${esc(t("shownOf"))}: ${fmtNum(state.showMore["ops-events"] ? events.length : Math.min(30, events.length), 0)} / ${fmtNum(events.length, 0)}</span><span>${(() => { const noSess = runs.filter((r) => !(r.sessions || []).length); return esc(t("runsWithoutSessions")) + ": " + fmtNum(noSess.length, 0); })()}</span>${(() => { const noSess = runs.filter((r) => !(r.sessions || []).length); return noSess.length ? infoDetails(`<div class="meta"><span>${esc(t("runsWithoutSessions"))}</span>${noSess.map((r) => `<span>${esc(repairTitle(r.title || r.runId))}</span>`).join("")}</div>`) : ""; })()}</div>
  ${events.length ? (() => { const cap = cappedList("ops-events", events, 30); return tableWrap(`<table class="ops-events"><thead><tr><th>${esc(t("pickRun"))}</th><th>${esc(t("session"))}</th><th>${esc(t("state"))}</th><th>${esc(t("step"))}</th><th>${esc(t("account"))}</th><th>${esc(t("updated"))}</th><th>${esc(t("endReason"))}</th></tr></thead><tbody>${cap.shown.map((e) => `<tr><td><bdi class="run-title" title="${esc(e.title || e.runId)}">${wbrText(repairTitle(e.title || e.runId))}</bdi></td><td>${esc(e.session || t("unknown"))}</td><td>${esc(sessionStateText({ phase: e.phase }, e))}</td><td class="num">${isNum(e.step) ? fmtNum(e.step, 0) : unknownHtml("notRecordedTitle")}</td><td dir="ltr">${wbrText(accountLabel(e.member))}</td><td>${esc(fmtTime(e.at))}</td><td>${esc(["failed","died","error"].includes(String(e.state || "").toLowerCase()) && /cleanly|exit\s*0/i.test(String(e.why || "")) ? t("failedCleanExit") : reasonText(e.why || "", { phase: e.phase }) || t("notRecorded"))}</td></tr>`).join("")}</tbody></table>`) + cap.more; })() : `<div class="card muted">${esc(t("notReported"))}</div>`}
  <div class="row"><h2>${esc(t("doctor"))} ${infoDetails(`<div class="meta"><span>${esc(t("doctorHelp"))}</span></div>`)}</div>
  ${bannerHtml("bad", state.doctorLinkError)}
  <form id="doctor-link-form" class="card"><div class="field"><label for="d-label">${esc(t("doctorLabel"))}</label><input id="d-label" name="label" maxlength="80" placeholder="${esc(t("doctorLabelPlaceholder"))}" value="${esc(state.doctorLabelDraft || "")}"></div>
  <button type="submit" class="primary" ${state.doctorLinkBusy ? "disabled aria-busy=\"true\"" : ""}>${esc(state.doctorLinkBusy ? t("working") : t("newDoctorLink"))}</button></form>
  ${link ? `<div class="card" style="margin-top:12px"><div class="meta"><span>${esc(t("label"))}: ${esc(link.label || t("unknown"))}</span><span>${esc(t("expires"))}: ${esc(fmtTime(link.exp || link.expiresAt))}</span></div>
  <div class="field"><label for="doctor-url">${esc(t("doctor"))}</label><input id="doctor-url" readonly value="${esc(link.url || "")}"></div>
  <div class="row"><button type="button" data-action="copy-doctor">${esc(t("copy"))}</button>
  ${link.id ? `<button type="button" class="danger" data-action="revoke-doctor" data-id="${esc(link.id)}" ${state.busyKeys["revoke:" + link.id] ? "disabled aria-busy=\"true\"" : ""}>${esc(state.busyKeys["revoke:" + link.id] ? t("working") : confirmLabel("revoke:" + link.id, t("revoke")))}</button>` : ""}</div></div>` : ""}`;
}
async function loadLog(force) {
  if ((state.log && !force) || state.logLoading || (state.logTried && !force)) return;
  state.logLoading = true;
  state.logTried = true;
  try {
    const logs = await Promise.all(LOG_URLS.map(async (url) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const res = await fetch(url, { cache: "no-store", signal: controller.signal });
        if (!res.ok) return null;
        return await res.json();
      } catch (err) { return null; } finally { clearTimeout(timer); }
    }));
    const merged = mergeLogs(logs);
    if (!merged) throw new Error("no log");
    state.log = merged;
    state.compareIds = state.compareIds.filter((id) => merged.runs.some((r) => r.runId === id));
    state.logError = "";
  } catch (err) { state.logError = t("endpointUnreachable"); }
  state.logLoading = false;
  render();
}
function logValue(cell) {
  if (!cell || cell.v == null || cell.v === "") return null;
  return cell;
}
function experimentsHtml() {
  if (!state.log) {
    loadLog();
    return `<h1>${esc(t("experiments"))}</h1>${bannerHtml("info", state.logLoading ? t("loading") : "")}${bannerHtml("bad", state.logError)}${state.logError && !state.logLoading ? `<button type="button" data-action="reload-log">${esc(t("retry"))}</button>` : ""}`;
  }
  const log = state.log;
  const runs = Array.from(new Map((log.runs || []).filter((r) => r && r.runId).map((r) => [r.runId, r])).values());
  const fields = log.fields || [];
  const selected = runs.filter((r) => state.compareIds.includes(r.runId));
  const logState = (r) => String(r.state || (r.held ? "held" : "") || "unknown").toLowerCase();
  const expStates = Array.from(new Set(runs.map((r) => logState(r))));
  const boardRunsAll = state.board && Array.isArray(state.board.runs) ? state.board.runs : null;
  const boardIds = new Set((boardRunsAll || []).map((r) => r.runId));
  const offBoard = boardRunsAll ? runs.filter((r) => logState(r) !== "held" && !boardIds.has(r.runId)) : [];
  const offBoardIds = new Set(offBoard.map((r) => r.runId));
  const heldN = runs.filter((r) => logState(r) === "held").length;
  const expQuery = String(state.expSearch || "").trim().toLowerCase();
  const visibleRuns = runs.filter((r) => {
    const st = logState(r);
    if (state.expState !== "all" && st !== state.expState) return false;
    if (!expQuery) return true;
    return [r.title, r.runId, st, statusText(st)].join(" ").toLowerCase().includes(expQuery);
  });
  const pickerCap = cappedList("exp-picker", visibleRuns, 50);
  const picker = pickerCap.shown.map((r) => `<label class="radio-card ${state.compareIds.includes(r.runId) ? "selected" : ""}">
    <input type="checkbox" data-compare="${esc(r.runId)}" aria-label="${esc(t("compareCount"))}: ${esc(repairTitle(r.title || r.runId))}" ${state.compareIds.includes(r.runId) ? "checked" : ""} ${!state.compareIds.includes(r.runId) && selected.length >= 4 ? "disabled" : ""}>
    <strong><bdi class="run-title" title="${esc(r.title || r.runId)}">${wbrText(repairTitle(r.title || r.runId))}</bdi></strong> <span class="muted small">${esc(r.runId)}</span>
    <span class="meta"><span>${esc(statusText(logState(r)))}</span>${offBoardIds.has(r.runId) ? `<span class="off-board-chip">${esc(t("offBoardRuns"))}</span>` : ""}</span></label>`).join("");
  let compare = "";
  if (selected.length === 1) compare = bannerHtml("info", t("pickMore"));
  if (selected.length >= 2) {
    const diffs = [];
    let compared = 0;
    const bestCells = selected.map((r) => { const v = bestValue(r); return v == null ? null : { v: pctText(v, 1), src: "best" }; });
    if (bestCells.filter(Boolean).length >= 1) { compared += 1; if (bestCells.some((c) => !c) || new Set(bestCells.filter(Boolean).map((c) => c.v)).size > 1) diffs.push({ field: { key: "__best", label: t("bestTop1"), group: t("best") }, cells: bestCells }); }
    fields.forEach((f) => {
      if (bestCells.some(Boolean) && /^(best_top1|val_top1|top1|best)$/i.test(String(f.key || ""))) return;
      if (bestCells.some(Boolean) && /best.*top-?1|best val/i.test(String(f.label || ""))) return;
      const cells = selected.map((r) => logValue(r.values ? r.values[f.key] : null));
      const present = cells.filter(Boolean);
      if (!present.length) return;
      compared += 1;
      const vals = present.map((c) => JSON.stringify(c.v));
      if (present.length < cells.length || new Set(vals).size > 1) diffs.push({ field: f, cells: cells });
    });
    compare = `<h2 id="compare-section">${esc(t("compare"))}</h2><div class="meta"><span>${fmtNum(diffs.length, 0)} / ${fmtNum(compared, 0)} ${esc(t("fieldsDiffer"))}</span></div>`;
    if (!diffs.length) compare += `<div class="card">${esc(t("nothingDiffers"))}</div>`;
    else {
      let compareTable = `<table><thead><tr><th>${esc(t("group"))}</th><th>${esc(t("field"))}</th>${selected.map((r) => `<th>${esc(r.title || r.runId)}</th>`).join("")}</tr></thead><tbody>`;
      const fmtCell = (v) => {
        if (v == null || v === "") return t("missing");
        if (typeof v === "boolean") return v ? t("yes") : t("no");
        if (Array.isArray(v)) return v.map((x) => fmtCell(x)).join(", ");
        if (typeof v === "object") return Object.keys(v).sort().map((k) => k + ": " + fmtCell(v[k])).join(" · ");
        if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v)) return fmtTime(v);
        return isNum(v) ? fmtNum(v, 4) : String(v);
      };
      diffs.forEach((d) => {
        compareTable += `<tr><td><bdi>${esc(d.field.group || "")}</bdi></td><td><bdi>${esc(d.field.label || d.field.key)}</bdi></td>${d.cells.map((c) => `<td>${c ? esc(fmtCell(c.v)) + `<div class="small muted">${esc(t("fromFile"))}: ${esc(c.src === "best" ? t("bestResultField") : c.src || t("unknown"))}</div>` : esc(t("missing"))}</td>`).join("")}</tr>`;
      });
      compareTable += `</tbody></table>`;
      compare += tableWrap(compareTable);
    }
  }
  const logAge = liveAgeMin(log.generatedAt, null, null);
  const boardAgeBase = state.boardReadAt ? state.boardReadAt.getTime() : (state.nowMs || Date.now());
  const logBehind = log.generatedAt ? (boardAgeBase - new Date(log.generatedAt).getTime()) / 60000 : null;
  return `<h1>${esc(t("experiments"))}</h1>
  ${state.logError ? bannerHtml("bad", state.logError) : ""}
  ${isNum(logBehind) && logBehind > 60 ? bannerHtml("", t("logOld") + " · " + sinceAgeText(logAge) + (() => { const lg = new Date(log.generatedAt).getTime(); const newer = ((state.board && state.board.runs) || []).filter((r) => { const iso = r.lastMovedAt || r.updatedAt; return iso && new Date(iso).getTime() > lg; }).length; return newer ? " · " + countText(newer, "board run", ["تشغيلة", "تشغيلتان", "تشغيلات", "تشغيلة"]) + " " + t("newerThanLog") : ""; })()) : ""}
  ${log.incomplete ? bannerHtml("freshness-old", t("incompleteData") + " (" + fmtNum(log.sourcesOk, 0) + "/" + fmtNum(log.sourcesTotal, 0) + ")") : ""}
  <div class="meta"><span>${esc(t("generatedAt"))}: ${esc(fmtTime(log.generatedAt))}</span><span>${esc(t("experimentRuns"))}: ${fmtNum(runs.length, 0)}</span><span>${esc(t("heldRuns"))}: ${fmtNum(heldN, 0)}</span><span>${esc(t("boardRuns"))}: ${fmtNum((boardRunsAll || []).length, 0)}</span>${offBoard.length ? `<span>${esc(t("offBoardRuns"))}: ${fmtNum(offBoard.length, 0)}</span>` : ""}${infoDetails(`<div class="meta"><span>${esc(t("heldExplanation"))}</span></div>`)}</div>
  <div class="row"><h2 class="grow" style="margin:0">${esc(t("pickRuns"))}</h2><button type="button" data-action="reload-log" ${state.logLoading ? "disabled aria-busy=\"true\"" : ""}>${esc(state.logLoading ? t("refreshing") : t("refresh"))}</button><button type="button" class="primary" data-action="compare-runs" ${selected.length >= 2 ? "" : "disabled"}>${esc(t("compareMax"))} (${fmtNum(selected.length,0)}/4)</button></div>
  <div class="toolbar"><label class="sort-label" for="exp-search">${esc(t("searchLabel"))}</label><input class="search" type="search" id="exp-search" placeholder="${esc(t("searchExperiments"))}" value="${esc(state.expSearch)}" aria-label="${esc(t("searchExperiments"))}"><label class="sort-label" for="exp-state">${esc(t("expState"))}</label><select id="exp-state" aria-label="${esc(t("expState"))}"><option value="all" ${state.expState === "all" ? "selected" : ""}>${esc(t("allStates"))}</option>${expStates.map((st) => `<option value="${esc(st)}" ${state.expState === st ? "selected" : ""}>${esc(statusText(st))}</option>`).join("")}</select><span class="muted small">${fmtNum(visibleRuns.length, 0)} / ${fmtNum(runs.length, 0)}</span></div>
  ${visibleRuns.length ? picker + pickerCap.more : `<div class="card">${esc(runs.length ? t("noMatch") : t("noRuns"))}</div>`}
  ${compare}`;
}
function chatHtml() {
  const examples = [t("example1"), t("example2"), t("example3")];
  return `<h1>${esc(t("chat"))}</h1>
  <span class="chip">${esc(t("chatAssistant"))} · ${esc(t("readOnlyChat"))}</span>
  <div class="toolbar">${examples.map((q) => `<button type="button" class="small" data-action="chat-example" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
  <div class="chatlog" aria-live="polite">${state.chat.length ? "" : `<div class="card muted chat-empty">${esc(t("answersHere"))}</div>`}${state.chat.map((turn) => `<div class="msg q">${esc(turn.q)}</div><div class="msg a">${richText(turn.a)}${turn.grounded ? `<div class="meta"><span>${esc(turn.grounded.runs == null ? t("unknown") : countText(Number(turn.grounded.runs), "run", ["تشغيلة واحدة", "تشغيلتان", "تشغيلات", "تشغيلة"]))}</span><span>${esc(turn.grounded.specs == null ? t("unknown") : countText(Number(turn.grounded.specs), "spec", ["مواصفة واحدة", "مواصفتان", "مواصفات", "مواصفة"]))}</span><span>${esc(fmtTime(turn.grounded.at))}</span></div>` : ""}</div>`).join("")}</div>
  ${state.chatBusy ? bannerHtml("info", t("thinking")) : ""}
  ${bannerHtml("bad", state.chatError)}
  <form id="chat-form"><div class="field"><label for="chat-q">${esc(t("question"))}</label><textarea id="chat-q" name="q" maxlength="800" required placeholder="${esc(t("chatPlaceholder"))}">${esc(state.chatDraft || "")}</textarea></div>
  <button type="submit" class="primary" id="chat-ask" ${state.chatBusy || !String(state.chatDraft || "").trim() ? "disabled" : ""}>${esc(t("ask"))}</button></form>`;
}
function probeSentence(m) {
  if (m.probe && m.probe.state === "ok") return t("probeOk") + " · " + fmtTime(m.probe.at);
  if (m.probe && m.probe.state === "running") return t("probeRunning") + (m.probe.at ? " · " + fmtTime(m.probe.at) : "");
  if (m.probe && m.probe.state === "failed") return t("probeFailed") + (m.probe.at ? " · " + fmtTime(m.probe.at) : "") + (m.probe.note ? ": " + backendErrorText(m.probe.note) : "");
  if (m.hasKey === false) return t("noKeyYet");
  if (m.hasKey == null) return t("notReported");
  return t("unknown");
}
function memberStatus(m) {
  if (m.rejected) return t("rejectedWord");
  if (m.approved && !m.pending) return t("approved");
  return t("pending");
}
async function inviteMember() {
  const email = String(state.inviteEmail || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || state.inviteBusy) { state.inviteError = t("invalidEmail"); render(); return; }
  state.inviteBusy = true; state.inviteError = ""; state.inviteMsg = ""; render();
  try {
    const res = await endpoint({ action: "memberinvite", email: email }, 30000);
    if (res && res.ok) { state.inviteMsg = t("invited"); state.inviteEmail = ""; }
    else state.inviteError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
  } catch (err) { state.inviteError = mutationErrorText(err); }
  state.inviteBusy = false; render();
}
function membersHtml() {
  if (state.isOwner === false) return `<h1>${esc(t("members"))}</h1>${bannerHtml("info", t("ownerOnly"))}${bannerHtml("bad", state.membersError)}`;
  if (!state.members) return `<h1>${esc(t("members"))}</h1>${bannerHtml("info", t("loading"))}${bannerHtml("bad", state.membersError)}`;
  const quota = state.board && state.board.quota ? state.board.quota : {};
  const emailCounts = {};
  state.members.forEach((m) => { const e = String(m.email || "").trim().toLowerCase(); if (e) emailCounts[e] = (emailCounts[e] || 0) + 1; });
  const ownEmail = String((state.user && state.user.email) || "").trim().toLowerCase();
  const rows = state.members.map((m) => {
    const emailKey = String(m.email || "").trim().toLowerCase();
    const isOwn = !!ownEmail && emailKey === ownEmail;
    const isDup = !!emailKey && emailCounts[emailKey] > 1;
    const q = m.kaggle ? quotaFor(m.kaggle) : null;
    const accepted = m.approved && !m.pending;
    const details = `<div class="meta">
        <span>${esc(t("email"))}: <bdi dir="ltr" class="email-wrap">${wbrText(m.email || t("notReported"))}</bdi></span>
        <span>Kaggle: <bdi dir="ltr">${esc(m.kaggle || t("notRecorded"))}</bdi></span>
        <span>${esc(t("mode"))}: ${esc(statusText(m.mode))}</span>
        <span>${esc(t("keySaved"))}: ${esc(m.hasKey == null ? t("notReported") : m.hasKey ? t("yes") : t("no"))}</span>
        <span>${esc(t("kaggleAcceptedAt"))}: ${m.kaggleAt ? esc(fmtTime(m.kaggleAt)) : unknownHtml("notRecordedTitle")}</span><span>${esc(t("acceptedWord"))}: ${m.approvedAt ? esc(fmtTime(m.approvedAt)) : unknownHtml("notRecordedTitle")}</span>
        <span class="chip">${esc(probeSentence(m))}</span>
        ${q ? `<span>${esc(t("reset"))}: ${esc(quota.window ? fmtLocal(quota.window.resetAt, quota.window.resetLocal) : t("unknown"))}</span>
        <span>${esc((quotaReading(q).stale ? t("lastKnown") + ": " : "") + (q.running ? t("busy") : t("free")))}</span>
        <span>${esc(quotaAgeText(q))}</span>` : `<span>GPU: ${unknownHtml("notCounted")}</span>`}
      </div>
      ${q ? `<div class="member-quota">${quotaRing(q, "compact")}${(() => { const total = isNum(q.hoursTotal) && q.hoursTotal > 0 ? q.hoursTotal : isNum(quota.limitH) && quota.limitH > 0 ? quota.limitH : null; const pct = isNum(q.usedPct) ? q.usedPct : isNum(q.usedH) && total ? q.usedH / total * 100 : null; if (pct == null || pct < 0) return ""; const clamped = Math.min(100, pct); return `<span class="progress-line grow"><span class="bar ${clamped >= 90 ? "bad" : clamped >= 70 ? "warn" : ""}" role="progressbar" aria-label="${esc(t("progress"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${clamped.toFixed(1)}"><i data-bar data-bar-key="mempct:${esc(emailKey || m.kaggle || "?")}" data-bar-value="${clamped.toFixed(1)}" style="width:${clamped.toFixed(1)}%"></i></span><span class="progress-pct"><span>${esc(t("quotaUsedPct"))}</span> <span class="num" dir="ltr">${numEl("mempct:" + (emailKey || m.kaggle || "?"), clamped, { digits: 1, minDigits: 1 })}%</span></span></span>`; })()}</div>` : ""}`;
    return `<div class="card member-card${isOwn ? " own-member" : ""}" style="margin-bottom:10px">
      <div class="row"><strong class="grow account-name" dir="ltr" title="${esc(m.email || "")}">${wbrText(m.email || t("notReported"))}</strong>
      ${isOwn ? `<span class="chip done">${esc(t("you"))}</span>` : ""}${m.owner || (isOwn && state.isOwner === true) ? `<span class="chip done">${esc(t("owner"))}</span>` : ""}${isDup ? `<span class="chip paused">${esc(t("duplicateEmail"))} ×${fmtNum(emailCounts[emailKey], 0)}</span>` : ""}
      ${m.kaggle ? `<span class="muted small" dir="ltr">${esc(m.kaggle)}</span>` : ""}
      <span class="chip ${m.rejected ? "failed" : accepted ? "done" : "waiting"}">${esc(memberStatus(m))}</span>${infoDetails(details)}</div>
      ${accepted ? `<div class="meta"><span>${esc(t("approved"))}: ${esc(m.approvedAt ? fmtTime(m.approvedAt) : t("notRecorded"))} · ${esc(t("approvedByOwner"))}</span></div>` : ""}
      ${!m.owner && !isOwn ? (() => { const emailKey2 = String(m.email || "").toLowerCase(); const busy = !!(state.memberBusy["memberapprove:" + emailKey2] || state.memberBusy["memberreject:" + emailKey2]); const disabled = busy || isDup; return `<div class="row">
        ${m.pending && !m.rejected ? `<button type="button" class="primary small" data-action="member-approve" data-email="${esc(m.email || "")}" ${disabled ? "disabled" : ""} ${busy ? "aria-busy=\"true\"" : ""} ${isDup ? `title="${esc(t("duplicateActionDisabled"))}"` : ""}>${esc(busy ? t("working") : t("approve"))}</button>` : ""}
        <button type="button" class="danger small" data-action="member-reject" data-email="${esc(m.email || "")}" ${disabled ? "disabled" : ""} ${busy ? "aria-busy=\"true\"" : ""} ${isDup ? `title="${esc(t("duplicateActionDisabled"))}"` : ""}>${esc(busy ? t("working") : confirmLabel("memberreject:" + emailKey2, m.pending ? t("decline") : t("remove")))}</button>
        ${isDup ? `<span class="muted small">${esc(t("duplicateActionDisabled"))}</span>` : ""}
      </div>`; })() : ""}
    </div>`;
  }).join("");
  const readAt = state.membersReadAt;
  const canInvite = !state.board || !state.board.capabilities || state.board.capabilities.memberInvite !== false;
  return `<h1>${esc(t("members"))}</h1>
  ${canInvite ? `<form id="invite-form" class="card invite-card"><h2>${esc(t("inviteMember"))}</h2><div class="field"><label for="invite-email">${esc(t("inviteEmail"))}</label><input id="invite-email" type="text" inputmode="email" dir="ltr" autocomplete="email" spellcheck="false" value="${esc(state.inviteEmail)}" placeholder="name@example.com">${infoDetails(`<div class="meta"><span>${esc(t("inviteHelp"))}</span></div>`)}</div>${bannerHtml("ok", state.inviteMsg)}${bannerHtml("bad", state.inviteError)}<button type="submit" class="primary" ${state.inviteBusy || !String(state.inviteEmail || "").trim() ? "disabled" : ""}>${esc(state.inviteBusy ? t("inviting") : t("invite"))}</button></form>` : ""}
  <div class="meta"><span>${esc(t("readAt"))}: ${esc(fmtTime(readAt))}</span></div>
  ${bannerHtml("bad", state.membersError)}
  ${state.members.length ? rows : `<div class="card">${esc(t("membersEmpty"))}</div>`}`;
}
function doctorAgeText(minutes) {
  return sinceAgeText(minutes);
}
function doctorIsFinished(r) {
  return ["finished", "done", "complete", "completed"].includes(String((r && r.state) || "").toLowerCase());
}
function doctorPlanTarget(r) {
  if (!r) return null;
  const step = isNum(r.step) ? r.step : null;
  const cands = [r.targetSteps, r.planSteps, r.stepsTotal, r.planTarget];
  for (let i = 0; i < cands.length; i += 1) {
    const c = cands[i];
    if (!isNum(c) || c <= 0) continue;
    if (step != null && c === step) continue;
    return c;
  }
  return null;
}
function doctorStepText(r) {
  const step = isNum(r && r.step) ? r.step : null;
  if (step == null) return t("stepNotReported");
  const plan = doctorPlanTarget(r);
  if (plan == null) return fmtNum(step, 0) + " " + t("stepsWord") + " \u00b7 " + t("planUnknown");
  return fmtNum(step, 0) + " " + t("ofWord") + " " + fmtNum(plan, 0) + " (" + pctText((step / plan) * 100, 1) + ")";
}
function doctorSessionCount(r) {
  if (!r) return null;
  if (Array.isArray(r.sessions)) return r.sessions.length;
  if (isNum(r.sessions)) return r.sessions;
  if (isNum(r.sessionsCount)) return r.sessionsCount;
  return null;
}
function doctorBestLine(r, project) {
  const num = isNum(r.bestNum) ? r.bestNum : bestValue(r);
  if (num == null) return null;
  const unit = r.bestUnit || (project && project.bestMetric) || t("bestTop1");
  const bs = r.bestStep;
  const epoch = isNum(r.bestEpoch) ? r.bestEpoch : bs && isNum(bs.epoch) ? bs.epoch : null;
  const step = bs && isNum(bs.step) ? bs.step : isNum(bs) ? bs : null;
  const isPct = /percent|%/i.test(String(unit));
  /* The card already prints the label, and the endpoint sends bestUnit equal to it, so the
     figure used to read "Validation Top-1: 94.2 Validation Top-1". Print the unit only when
     it says something the label does not. */
  const label = String(t("bestTop1")).trim().toLowerCase();
  const showUnit = String(unit || "").trim().toLowerCase() !== label;
  const value = isPct ? pctText(pctNormalize(num, num > 0 && num <= 1), 1) : fmtNum(num, 1) + (showUnit ? " " + String(unit) : "");
  const where = [];
  if (epoch != null) where.push(t("epochLabel") + " " + fmtNum(epoch, 0));
  if (step != null) where.push(t("step") + " " + fmtNum(step, 0));
  return value + (where.length ? " \u00b7 " + where.join(", ") : "");
}
function doctorHistoryChart(r) {
  const hist = Array.isArray(r.history) ? r.history.filter((h) => h && isNum(h.epoch) && isNum(h.top1)) : [];
  if (hist.length < 2) return "";
  hist.sort((a, b) => a.epoch - b.epoch);
  const vals = hist.map((h) => h.top1 * 100);
  const max = Math.max.apply(null, vals);
  const min = Math.min.apply(null, vals);
  const span = max - min || 1;
  const pts = hist.map((h, i) => ((i / (hist.length - 1)) * 100).toFixed(2) + "," + (100 - ((h.top1 * 100 - min) / span) * 100).toFixed(2)).join(" ");
  const last = hist[hist.length - 1];
  return `<div class="doctor-chart" style="margin-top:8px;position:relative">
    <span class="small muted" style="position:absolute;top:-2px;left:0;font-size:11px;line-height:1">${esc(pctText(max, 1))}</span>
    <span class="small muted" style="position:absolute;bottom:18px;left:0;font-size:11px;line-height:1">${esc(pctText(min, 1))}</span>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:110px;display:block" role="img" aria-label="${esc(t("bestTop1"))} ${esc(pctText(max, 1))} - ${esc(pctText(min, 1))}">
      <polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="0.8" vector-effect="non-scaling-stroke"></polyline>
    </svg>
    <div class="chart-grid" aria-hidden="true">${[0.25, 0.5, 0.75].map((f) => `<span style="top:${(f * 100).toFixed(0)}%">${esc(pctText(min + (max - min) * (1 - f), 1))}</span>`).join("")}</div>
    <div class="meta"><span>${esc(t("epochLabel"))} <bdi dir="ltr">${esc(fmtNum(hist[0].epoch, 0))}-${esc(fmtNum(last.epoch, 0))}</bdi></span><span><bdi dir="ltr">${esc(pctText(min, 1))} → ${esc(pctText(max, 1))}</bdi></span></div>
  </div>`;
}
function doctorCardHtml(r, withChart) {
  const sess = doctorSessionCount(r);
  const lastMoved = r.lastMovedAt || r.updatedAt || null;
  const noRecord = !isNum(r.step) && !lastMoved && sess == null;
  const best = doctorBestLine(r, state.doctorData && state.doctorData.project);
  const why = reasonText(r.why || r.endReason || "", { phase: r.state });
  const meta = [`<span>${esc(t("stateCol"))}: ${esc(statusText(r.state))}</span>`, `<span>${esc(t("step"))}: ${esc(doctorStepText(r))}</span>`];
  if (sess != null) meta.push(`<span>${esc(t("sessions"))}: ${esc(countText(sess, "session", ["\u062c\u0644\u0633\u0629 \u0648\u0627\u062d\u062f\u0629", "\u062c\u0644\u0633\u062a\u0627\u0646", "\u062c\u0644\u0633\u0627\u062a", "\u062c\u0644\u0633\u0629"]))}</span>`);
  if (lastMoved) meta.push(`<span>${esc(t("lastMoved"))}: ${esc(fmtTime(lastMoved))} (${esc(doctorAgeText(liveAgeMin(lastMoved, null, null)))})</span>`);
  if (why) meta.push(`<span>${esc(why)}</span>`);
  return `<div class="card" style="margin-bottom:10px">
    <div class="row"><strong class="grow">${esc(repairTitle(r.title || r.runId))}</strong><span class="chip">${esc(statusText(r.state))}</span></div>
    <div class="meta"><span><bdi dir="ltr">${esc(r.runId || "")}</bdi></span>${r.account ? `<span>${wbrText(accountLabel(r.account))}</span>` : ""}</div>
    <div class="meta">${meta.join("")}</div>
    ${noRecord ? `<div class="meta"><span>${esc(t("doctorNoRunRecord"))}</span></div>` : ""}
    ${best ? `<div class="meta"><span>${esc(t("bestTop1"))}: <bdi class="num" dir="ltr">${esc(best)}</bdi></span><span class="chip ${doctorIsFinished(r) ? "done" : "paused"}">${esc(doctorIsFinished(r) ? t("statusFinished") : t("interimChip"))}</span><span class="chip">${esc(t("noTestChip"))}</span><span class="chip">${esc(t("streamNotRecorded"))}</span><span class="chip warn">${esc(t("supersededChip"))}</span></div>` : `<div class="meta"><span>${esc(t("bestTop1"))}: ${esc(t("doctorNoValidation"))}</span></div>`}
    ${withChart ? doctorHistoryChart(r) : ""}
  </div>`;
}
function doctorProjectLines(data) {
  const p = (data && data.project) || {};
  const out = [];
  out.push(p.title || t("doctorProject"));
  const splitText = state.lang === "ar" && p.splitAr ? String(p.splitAr) : (p.split ? String(p.split) : t("doctorSplitNote"));
  const dataset = state.lang === "ar" && p.datasetAr ? String(p.datasetAr) : (p.dataset ? String(p.dataset) : "");
  const splitRepeatsDataset = dataset && splitText.indexOf(dataset) >= 0;
  const bits = [t("doctorStudent")];
  if (dataset && !splitRepeatsDataset) bits.push(dataset);
  if (p.bestMetric) bits.push(t("metricLabel") + ": " + String(p.bestMetric));
  out.push(bits.join(" \u00b7 "));
  out.push(splitText);
  if (p.source) out.push(t("source") + ": " + String(p.source));
  return out;
}
function doctorHtml() {
  const data = state.doctorData;
  const pl = doctorProjectLines(data);
  const heading = `<h1>${esc(pl[0])}</h1>
  <div class="meta"><span>${esc(pl[1])}</span></div>
  <div class="meta"><span>${esc(pl[2])}</span>${pl[3] ? `<span>${esc(pl[3])}</span>` : ""}</div>`;
  if (!data) {
    const body = state.doctorError ? bannerHtml("bad", state.doctorError) : bannerHtml("info", state.doctorKey ? t("checkingLink") : "");
    return `${heading}
  <form id="doctor-form"><div class="field"><label for="doctor-key">${esc(t("doctorKey"))}</label>
  <div class="row"><input id="doctor-key" name="k" type="${state.doctorKeyShown ? "text" : "password"}" autocomplete="off" value="" style="flex:1" aria-invalid="${state.doctorError ? "true" : "false"}">
  <button type="button" class="small" data-action="toggle-key" data-target="doctor-key" aria-controls="doctor-key" aria-pressed="${state.doctorKeyShown ? "true" : "false"}">${esc(state.doctorKeyShown ? t("hideKey") : t("showKey"))}</button></div></div>
  <div class="row"><button type="submit" class="primary" ${state.doctorBusy ? "disabled aria-busy=\"true\"" : ""}>${esc(state.doctorBusy ? t("working") : t("openDoctor"))}</button></div></form>
  <div id="doctor-status" style="margin-top:16px" aria-live="polite">${body}</div>`;
  }
  const runs = Array.isArray(data.runs) ? data.runs : [];
  const research = runs.filter((r) => isNum(r.bestNum) || bestValue(r) != null || (isNum(r.step) && doctorPlanTarget(r) != null));
  const probes = runs.filter((r) => research.indexOf(r) < 0);
  const newest = runs.map((r) => r.lastMovedAt || r.updatedAt).filter(Boolean).sort().pop() || null;
  const runningN = runs.filter((r) => ["running", "starting", "dispatched"].includes(String((r && r.state) || "").toLowerCase())).length;
  const pausedN = runs.filter((r) => /paused/.test(String((r && r.state) || "").toLowerCase())).length;
  const finishedN = runs.filter(doctorIsFinished).length;
  const counts = `${countText(runs.length, "run", ["\u062a\u0634\u063a\u064a\u0644\u0629 \u0648\u0627\u062d\u062f\u0629", "\u062a\u0634\u063a\u064a\u0644\u062a\u0627\u0646", "\u062a\u0634\u063a\u064a\u0644\u0627\u062a", "\u062a\u0634\u063a\u064a\u0644\u0629"])} \u00b7 ${fmtNum(runningN, 0)} ${t("runningCount")} \u00b7 ${fmtNum(pausedN, 0)} ${t("statusPaused")} \u00b7 ${fmtNum(finishedN, 0)} ${t("statusFinished")}`;
  const freshness = `${t("doctorNewestData")}: ${newest ? fmtTime(newest) + " (" + doctorAgeText(liveAgeMin(newest, null, null)) + ")" : t("notRecorded")}`;
  const exp = data.expires || data.exp || data.expiresAt || null;
  const results = `<div class="kv results-kv">${DOCTOR_RESULTS.rows.map((row) => `<div class="card"><div class="k">${esc(t(row.key))}</div><div class="v num" dir="ltr">${esc(pctText(row.value, 2))}</div></div>`).join("")}</div>
  <div class="meta"><span>${esc(t("testSplit"))}</span><span class="chip warn">${esc(t("resultsAsOf"))}: ${esc(DOCTOR_RESULTS.at)}</span></div>`;
  return `${heading}
  ${results}
  <div class="meta"><span>${esc(freshness)}</span><span>${esc(counts)}</span>${(() => { const uf = untrackedFacts(data); const bits = []; if (uf.running > 0) bits.push(countPhrase(uf.running, "kernel running on Kaggle", "kernels running on Kaggle", ["نواة واحدة قيد التشغيل على Kaggle", "نواتان قيد التشغيل على Kaggle", "نوى قيد التشغيل على Kaggle", "نواة قيد التشغيل على Kaggle"])); if (uf.unreadRecent > 0) bits.push(countPhrase(uf.unreadRecent, "kernel with no recent state read", "kernels with no recent state read", ["نواة لم تُقرأ حالتها حديثًا", "نواتان لم تُقرأ حالتهما حديثًا", "نوى لم تُقرأ حالتها حديثًا", "نواة لم تُقرأ حالتها حديثًا"])); return bits.map((b) => `<span>${esc(b)}</span>`).join(""); })()}</div>
  ${bannerHtml("bad", state.doctorError)}
  <div class="row"><h2 class="grow">${esc(t("doctorResearch"))}</h2><button type="button" class="small" data-action="doctor-refresh" ${state.doctorBusy ? "disabled aria-busy=\"true\"" : ""}>${esc(state.doctorBusy ? t("refreshing") : t("refresh"))}</button></div>
  ${research.length ? research.map((r) => doctorCardHtml(r, true)).join("") : `<div class="card muted">${esc(t("noRuns"))}</div>`}
  ${probes.length ? `<details class="doctor-probes" style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;font-size:15px;padding:6px 0">${esc(t("doctorProbes"))} (${fmtNum(probes.length, 0)})</summary><div style="margin-top:10px">${probes.map((r) => doctorCardHtml(r, false)).join("")}</div></details>` : ""}
  <div class="meta doctor-foot" style="margin-top:14px"><span>${esc(t("doctorContact"))}</span><span>${esc(t("expires"))}: ${exp ? esc(fmtTime(exp)) : esc(t("noExpiry"))}</span></div>`;
}
async function loadDoctor(key) {
  if (!key) {
    state.doctorError = t("doctorKeyRequired");
    render();
    const input = document.getElementById("doctor-key");
    if (input) input.focus();
    return;
  }
  const token = ++state.doctorToken;
  state.doctorKey = key;
  state.doctorError = "";
  state.doctorBusy = true;
  render();
  try {
    const res = await endpoint({ action: "doctor", k: key });
    if (token !== state.doctorToken || state.doctorKey !== key) return;
    if (res && res.ok) {
      state.doctorData = res;
      state.doctorReadAt = res.at || new Date().toISOString();
      state.doctorError = "";
    } else {
      state.doctorError = doctorErrorText(res && res.error);
      if (state.doctorData && state.doctorData.label == null) state.doctorData = null;
    }
  } catch (err) { if (token === state.doctorToken) state.doctorError = t("endpointUnreachable"); }
  if (token !== state.doctorToken) return;
  state.doctorBusy = false;
  render();
}
function authHtml() {
  const join = state.join;
  let inner = "";
  if (!state.user) {
    inner = `<h1 class="auth-brand">${brandHtml()}</h1>
    <div class="meta auth-about"><span>${esc(t("landingLine"))}</span></div>
    ${bannerHtml("bad", state.authError)}
    ${inAppBrowser() ? bannerHtml("", t("inAppBrowser")) : ""}
    <button type="button" class="primary" data-action="signin" ${state.signingIn ? "disabled" : ""} aria-busy="${state.signingIn ? "true" : "false"}" style="width:100%">${esc(state.signingIn ? t("signingIn") : t("signIn"))}</button>
    ${state.signingIn ? `<div class="meta" style="margin-top:12px" role="status" aria-live="polite"><span class="chip waiting">${esc(t("signingInHint"))}</span></div>
    <button type="button" data-action="signin-cancel" style="width:100%;margin-top:12px">${esc(t("cancel"))}</button>` : ""}
    ${!state.signingIn && state.authRedirect ? `<button type="button" data-action="signin-redirect" style="width:100%;margin-top:12px">${esc(t("useRedirect"))}</button>` : ""}`;
  } else if (!join) {
    inner = `<h1 class="auth-brand">${brandHtml()}</h1>${bannerHtml("info", state.joinError ? "" : t("loading"))}${bannerHtml("bad", state.joinError)}
    ${state.joinError ? `<button type="button" data-action="join-refresh">${esc(t("retry"))}</button>` : ""}`;
  } else if (join.next === "add-key") {
    inner = `<div class="auth-brand">${brandHtml()}</div><h1>${esc(t("joinTitle"))}</h1>
    ${bannerHtml("bad", state.joinError)}
    <form id="join-form">
      <div class="field"><label for="join-name">${esc(t("name"))}</label><input id="join-name" name="name" autocomplete="name" value="${esc(state.joinName || state.user.displayName || join.name || "")}"></div>
      <div class="field"><label for="join-email">${esc(t("email"))}</label><input id="join-email" name="email" readonly value="${esc(join.email || state.user.email || "")}"></div>
      <div class="field"><label for="join-user">${esc(t("kaggleUser"))}</label><input id="join-user" name="username" autocomplete="username" required value="${esc(state.joinUser || join.kaggle || (safeGet("teamdash-kaggle-uid") === state.authUid ? safeGet("teamdash-kaggle") || "" : ""))}"></div>
      <div class="field"><label for="join-token">${esc(t("kaggleKey"))}</label>
      <div class="row"><input id="join-token" name="token" type="password" autocomplete="off" required style="flex:1">
      <button type="button" class="small" data-action="toggle-key" data-target="join-token" aria-controls="join-token" aria-pressed="false">${esc(t("showKey"))}</button></div></div>
      <button type="submit" class="primary" style="width:100%" ${state.joinBusy ? "disabled aria-busy=\"true\"" : ""}>${esc(state.joinBusy ? t("joining") : t("join"))}</button>
    </form>`;
  } else if (join.next === "waiting-probe") {
    inner = `<h1 class="auth-brand">${brandHtml()}</h1><div class="meta" style="margin-bottom:14px"><span class="chip waiting">${esc(t("waitingProbe"))}</span></div>
    ${bannerHtml("bad", state.joinError)}
    <button type="button" data-action="probe-check">${esc(t("probeRetry"))}</button>`;
  } else if (join.next === "waiting-approval") {
    inner = `<h1 class="auth-brand">${brandHtml()}</h1><div class="meta" style="margin-bottom:14px"><span class="chip waiting">${esc(t("waitingApproval"))}</span>${join.probe ? `<span class="chip">${esc(probeSentence({ probe: join.probe, hasKey: join.hasKey }))}</span>` : ""}</div>
    ${bannerHtml("bad", state.joinError)}
    <button type="button" data-action="join-refresh">${esc(t("refreshStatus"))}</button>`;
  } else if (join.next === "rejected") {
    inner = `<h1 class="auth-brand">${brandHtml()}</h1><div class="meta" style="margin-bottom:14px"><span class="chip failed">${esc(t("rejected"))}</span></div>${bannerHtml("bad", state.joinError)}`;
  } else {
    inner = `<h1 class="auth-brand">${brandHtml()}</h1>${bannerHtml("info", t("loading"))}`;
  }
  return `<div class="center"><div class="authbox">
    <div class="row" style="justify-content:flex-end;margin-bottom:12px">${themeButton()}${langButton()}
    ${state.user ? `<button type="button" data-action="signout">${esc(t("signOut"))}</button>` : ""}</div>
    ${inner}
  </div></div>`;
}
function screenHtml() {
  if (!canOpenScreen(state.screen)) return boardHtml();
  if (state.screen === "start") return startHtml();
  if (state.screen === "queue") return queueHtml();
  if (state.screen === "resume") return resumeHtml();
  if (state.screen === "ops") return opsHtml();
  if (state.screen === "experiments") return experimentsHtml();
  if (state.screen === "chat") return chatHtml();
  if (state.screen === "members") return membersHtml();
  return boardHtml();
}
function focusDescriptor(el) {
  if (!el || !el.dataset) return "";
  const d = el.dataset;
  if (d.action) return ["action", d.action, d.run || "", d.email || "", d.id || "", d.chip || "", d.mode || "", d.account || "", d.key || "", d.target || ""].join("|");
  if (d.compare) return "compare|" + d.compare;
  if (el.tagName === "SUMMARY") {
    const parent = el.parentElement;
    return "summary|" + (parent && parent.dataset ? parent.dataset.infoKey || "" : "");
  }
  if (el.getAttribute && el.getAttribute("href")) return "href|" + el.getAttribute("href");
  return "";
}
function restoreFocus(desc) {
  if (!desc) return;
  let el = null;
  if (desc.startsWith("summary|")) { const key = desc.split("|")[1]; const box = Array.from(document.querySelectorAll(".info-expander")).find((x) => x.dataset && x.dataset.infoKey === key); el = box ? box.querySelector("summary") : null; }
  else if (desc.startsWith("compare|")) el = document.querySelector('[data-compare="' + desc.split("|")[1] + '"]');
  else if (desc.startsWith("href|")) el = document.querySelector('a[href="' + desc.slice(5) + '"]');
  else if (desc.startsWith("action|")) {
    const parts = desc.split("|");
    el = Array.from(document.querySelectorAll("[data-action]")).find((x) => focusDescriptor(x) === desc) || null;
    if (!el && parts[1]) el = document.querySelector('[data-action="' + parts[1] + '"]');
  }
  if (el && !el.disabled) el.focus({ preventScroll: true });
}
function snapshotInputs() {
  const values = {};
  const active = document.activeElement;
  const isField = active && ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName);
  const focusKey = isField && (active.id || active.name) ? (active.id || active.name) : "";
  if (isField && focusKey && !["password", "file", "checkbox", "radio", "hidden", "submit", "button"].includes(active.type)) {
    values[focusKey] = { value: active.value };
  }
  let selStart = null, selEnd = null;
  try { selStart = active && active.selectionStart; selEnd = active && active.selectionEnd; } catch (err) {}
  const openInfo = Array.from(document.querySelectorAll(".info-expander")).filter((el) => el.open).map((el) => el.dataset ? el.dataset.infoKey : "");
  return { values: values, focusKey: focusKey, selStart: selStart, selEnd: selEnd, focusDesc: focusDescriptor(active), openInfo: openInfo, scrollY: window.scrollY || 0 };
}
function restoreInputs(snap) {
  if (!snap) return;
  const skipValues = state.skipValueRestore === true;
  state.skipValueRestore = false;
  document.querySelectorAll(".info-expander").forEach((el) => { if (snap.openInfo && el.dataset && snap.openInfo.includes(el.dataset.infoKey)) el.open = true; });
  if (snap.focusKey) {
    const el = document.getElementById(snap.focusKey) || document.querySelector('[name="' + snap.focusKey + '"]');
    const saved = snap.values[snap.focusKey];
    if (!skipValues && el && saved && !["password", "file", "checkbox", "radio", "hidden", "submit", "button"].includes(el.type) && el.value !== saved.value) el.value = saved.value;
    if (el && !el.disabled) {
      el.focus({ preventScroll: true });
      try { if (snap.selStart != null) el.setSelectionRange(snap.selStart, snap.selEnd); } catch (err) {}
      return;
    }
  }
  restoreFocus(snap.focusDesc);
}
let ENH = null;
let enhanceTried = false;
function enhanceAfterRender() {
  if (!ENH || !ENH.afterRender) return;
  const isDoctorPage = location.pathname.endsWith("doctor.html");
  const screenKey = isDoctorPage ? "doctor|" + (state.doctorData ? "data" : "form")
    : !state.user ? "auth" : (state.screen || "board") + "|" + (state.openRunId || "") + "|" + ((state.join && state.join.next) || "") + "|" + (state.board ? "board" : "loading");
  try { ENH.afterRender(document.getElementById("app"), { screenKey }); } catch (err) {}
}
function loadEnhance() {
  if (enhanceTried) return;
  enhanceTried = true;
  import("./enhance.js").then((mod) => {
    ENH = mod;
    return mod.init ? mod.init() : null;
  }).then(() => { render(); }).catch(() => {});
}
function render() {
  applyLiveQuota();
  const inputSnap = snapshotInputs();
  document.documentElement.lang = state.lang === "ar" ? "ar" : "en";
  if (document.documentElement.dataset) { document.documentElement.dataset.theme = resolvedTheme(); document.documentElement.dataset.themePref = state.theme; }
  if (document.documentElement.style) document.documentElement.style.colorScheme = resolvedTheme();
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  const badHashNow = (() => { const h = (location.hash || "").replace("#/", "").split("?")[0]; return h && h !== "doctor" && !SCREENS.includes(h) ? h : ""; })();
  document.title = location.pathname.endsWith("doctor.html") ? t("doctor") + " · Teamdash"
    : (badHashNow || state.routeError ? t("pageNotFound") : !state.user ? t("signInTitle") : t(state.screen)) + " · Teamdash";
  const app = document.getElementById("app");
  const isDoctorPage = location.pathname.endsWith("doctor.html");
  if (isDoctorPage) {
    app.innerHTML = `<div class="main"><div class="topbar"><div class="brand">${brandHtml()}</div><div class="row">${themeButton()}${langButton()}</div></div>${doctorHtml()}${buildFooter()}</div>${toastHtml()}`;
    bind();
    restoreInputs(inputSnap);
    enhanceAfterRender();
    if (window.scrollTo && window.scrollY !== inputSnap.scrollY) window.scrollTo(0, inputSnap.scrollY);
    return;
  }
  if (!state.user || ((!state.join || state.join.next !== "member") && !state.board)) {
    app.innerHTML = authHtml() + toastHtml();
    bind();
    restoreInputs(inputSnap);
    enhanceAfterRender();
    if (window.scrollTo && window.scrollY !== inputSnap.scrollY) window.scrollTo(0, inputSnap.scrollY);
    return;
  }
  const badHash = (() => { const h = location.hash.replace("#/", "").split("?")[0]; return h && h !== "doctor" && !SCREENS.includes(h) ? h : ""; })();
  if (badHash) state.routeError = t("pageNotFound") + ": #/" + badHash;
  app.innerHTML = `<div class="shell">${navHtml()}<main class="main">${topbarHtml()}${state.versionMismatch ? `<div class="banner freshness-old" role="status">${esc(t("versionMismatch"))}: <bdi dir="ltr">${esc(state.versionMismatch)}</bdi> · <bdi dir="ltr">${esc(BUILD)}</bdi> <button type="button" class="small" data-action="reload-app">${esc(t("reload"))}</button></div>` : ""}${staleBannerHtml()}${state.routeError ? `<h1>${esc(t("pageNotFound"))}</h1>${bannerHtml("bad", state.routeError)}<div class="row"><a class="button-link primary" href="#/board">${esc(t("board"))}</a></div>` : screenHtml()}${buildFooter()}</main></div>
  ${toastHtml()}`;
  bind();
  restoreInputs(inputSnap);
  enhanceAfterRender();
  if (window.scrollTo && window.scrollY !== inputSnap.scrollY) window.scrollTo(0, inputSnap.scrollY);
}
function readQueueForm(form) {
  state.queueForm = {
    runId: form.runId.value,
    want: form.want.value,
    priority: form.priority.value,
    deadline: form.deadline.value,
    note: form.note.value,
    startAnytime: form.startAnytime.checked
  };
}
function bind() {
  document.querySelectorAll("[data-action]").forEach((el) => {
    el.addEventListener("click", async () => {
      const action = el.dataset.action;
      const isDoctorPage = location.pathname.endsWith("doctor.html");
      if (state.isOwner !== true && (OWNER_ACTIONS.includes(action) || (action === "doctor-refresh" && !isDoctorPage))) {
        state.screen = "board";
        render();
        return;
      }
      if (action === "reload-app") { location.reload(); return; }
      else if (action === "show-more") { state.showMore[el.dataset.key] = true; render(); }
      else if (action === "theme") {
        toggleTheme();
      } else if (action === "lang") {
        state.lang = state.lang === "en" ? "ar" : "en";
        safeSet("teamdash-lang", state.lang);
        render();
      } else if (action === "signin") signIn(false);
      else if (action === "signin-redirect") signIn(true);
      else if (action === "signin-cancel") cancelSignIn();
      else if (action === "signout") signOutUser();
      else if (action === "join-refresh") refreshJoin();
      else if (action === "probe-check") { state.probeTries = 0; pollProbe(true); }
      else if (action === "toggle-key") {
        const input = document.getElementById(el.dataset.target || "join-token");
        if (!input) return;
        input.type = input.type === "password" ? "text" : "password";
        const shown = input.type === "text";
        if (input.id === "doctor-key") state.doctorKeyShown = shown;
        el.setAttribute("aria-pressed", shown ? "true" : "false");
        el.textContent = shown ? t("hideKey") : t("showKey");
        input.focus();
      } else if (action === "refresh") { state.refreshing = true; render(); try { await Promise.all([loadBoard(true), loadMembers(false)]); } finally { state.refreshing = false; render(); } }
      else if (action === "chip") { state.chip = el.dataset.chip; closeRunDetail(); render(); }
      else if (action === "account-filter") { state.accountFilter = state.accountFilter === el.dataset.account ? "" : el.dataset.account; state.screen = "board"; closeRunDetail(); render(); }
      else if (action === "close-run") { closeRunDetail(); render(); }
      else if (action === "clear-account") { state.accountFilter = ""; closeRunDetail(); render(); }
      else if (action === "open-run") openRun(el.dataset.run, el.dataset.openForce ? { force: true, clearFilters: true } : null);
      else if (action === "resume-run") { state.startRunId = el.dataset.run; state.startFromResume = true; state.pick = null; state.chosenAccount = ""; state.override = false; state.startResult = ""; state.startError = ""; disarmStart(); if (location.hash === "#/start") { state.screen = "start"; render(); } else location.hash = "#/start"; }
      else if (action === "compare-runs") { const el2 = document.getElementById("compare-section"); if (el2) el2.scrollIntoView({ behavior: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
      else if (action === "clear-filters") { if (state.searchTimer) { clearTimeout(state.searchTimer); state.searchTimer = null; } state.search = ""; state.chip = "all"; state.accountFilter = ""; state.sort = "newest"; state.skipValueRestore = true; render(); }
      else if (action === "goto-start") { if (el.dataset.run !== state.openRunId) { render(); return; } state.startRunId = el.dataset.run; state.startFromResume = true; state.pick = null; state.chosenAccount = ""; state.override = false; state.startResult = ""; state.startError = ""; disarmStart(); location.hash = "#/start"; }
      else if (action === "goto-queue") { if (el.dataset.run !== state.openRunId) { render(); return; } state.queueForm.runId = el.dataset.run; disarmQueue(); location.hash = "#/queue"; }
      else if (action === "stop-run") doStop(el.dataset.run);
      else if (action === "load-pick") loadPick();
      else if (action === "dispatch") doDispatch();
      else if (action === "run-smoke") doSmoke(el.dataset.run);
      else if (action === "queue-cancel") cancelQueue(el.dataset.id);
      else if (action === "resume-mode") saveResume({ mode: el.dataset.mode });
      else if (action === "member-approve") memberAction("memberapprove", el.dataset.email);
      else if (action === "member-reject") memberAction("memberreject", el.dataset.email);
      else if (action === "chat-example") {
        const box = document.getElementById("chat-q");
        if (box) { box.value = el.dataset.q; state.chatDraft = box.value; const ask = document.getElementById("chat-ask"); if (ask) ask.disabled = !box.value.trim() || state.chatBusy; box.focus(); }
      } else if (action === "reload-log") { state.logError = ""; loadLog(true); }
      else if (action === "copy-doctor") {
        const input = document.getElementById("doctor-url");
        if (input) { input.select(); try { await navigator.clipboard.writeText(input.value); toast(t("copied")); } catch (err) { document.execCommand("copy"); toast(t("copied")); } }
      } else if (action === "revoke-doctor") revokeDoctor(el.dataset.id);
      else if (action === "doctor-refresh") loadDoctor(state.doctorKey);
    });
  });
  document.querySelectorAll(".runrow, .needs-row").forEach((row) => {
    row.addEventListener("click", (event) => {
      if (event.target.closest("button, a, summary, details, input, select, textarea")) return;
      if (row.dataset.run && !row.classList.contains("held-row")) openRun(row.dataset.run, row.dataset.openForce ? { force: true, clearFilters: true } : null);
    });
  });
  const search = document.getElementById("run-search");
  if (search) {
    const applySearch = () => {
      if (state.searchComposing) return;
      const live = document.getElementById("run-search");
      if (!live) return;
      state.search = live.value; closeRunDetail();
      render();
    };
    search.addEventListener("compositionstart", () => { state.searchComposing = true; });
    search.addEventListener("compositionend", () => { state.searchComposing = false; applySearch(); });
    search.addEventListener("input", (event) => {
      if (event.isComposing || state.searchComposing) return;
      if (state.searchTimer) clearTimeout(state.searchTimer);
      state.searchTimer = setTimeout(applySearch, 180);
    });
  }
  const expSearch = document.getElementById("exp-search");
  if (expSearch) {
    let expTimer = null;
    expSearch.addEventListener("input", (event) => {
      if (event.isComposing) return;
      if (expTimer) clearTimeout(expTimer);
      expTimer = setTimeout(() => { state.expSearch = expSearch.value; render(); }, 180);
    });
  }
  const expState = document.getElementById("exp-state");
  if (expState) expState.addEventListener("change", () => { state.expState = expState.value; render(); });
  const inviteForm = document.getElementById("invite-form");
  if (inviteForm && state.isOwner === true) {
    const inviteEmail = document.getElementById("invite-email");
    if (inviteEmail) inviteEmail.addEventListener("input", () => { state.inviteEmail = inviteEmail.value; const btn = inviteForm.querySelector('button[type="submit"]'); if (btn) btn.disabled = state.inviteBusy || !inviteEmail.value.trim(); if (state.inviteError && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail.value.trim().toLowerCase())) { state.inviteError = ""; render(); } });
    inviteForm.addEventListener("submit", (event) => { event.preventDefault(); if (inviteEmail) state.inviteEmail = inviteEmail.value; inviteMember(); });
  }
  const sort = document.getElementById("run-sort");
  if (sort) sort.addEventListener("change", () => { state.sort = sort.value; closeRunDetail(); render(); });
  const startRun = document.getElementById("start-run");
  if (startRun) startRun.addEventListener("change", () => {
    state.startRunId = startRun.value; state.pick = null; state.chosenAccount = "";
    state.override = false; disarmStart(); state.startResult = ""; state.startError = "";
    render();
  });
  document.querySelectorAll("input[name=account]").forEach((radio) => {
    radio.addEventListener("change", () => { state.chosenAccount = radio.value; disarmStart(); render(); });
  });
  const override = document.getElementById("override");
  if (override) override.addEventListener("change", () => { state.override = override.checked; disarmStart(); render(); });
  document.querySelectorAll("[data-compare]").forEach((box) => {
    box.addEventListener("change", () => {
      const id = box.dataset.compare;
      if (box.checked) {
        if (state.compareIds.length >= 4) { box.checked = false; toast(t("pickRuns")); return; }
        state.compareIds.push(id);
      } else state.compareIds = state.compareIds.filter((x) => x !== id);
      render();
    });
  });
  const joinForm = document.getElementById("join-form");
  if (joinForm) joinForm.addEventListener("submit", submitJoin);
  const queueForm = document.getElementById("queue-form");
  if (queueForm && state.isOwner === true) {
    queueForm.addEventListener("submit", submitQueue);
    const syncQueue = () => {
      readQueueForm(queueForm);
      if (!state.queueArmed || !state.queueArmedForm) return;
      if (!queueFormChanged(state.queueForm, state.queueArmedForm)) return;
      disarmQueue();
      const banner = document.getElementById("queue-confirm-banner");
      if (banner) banner.remove();
      const submit = queueForm.querySelector('button[type="submit"]');
      if (submit) submit.textContent = t("reviewQueue");
    };
    queueForm.addEventListener("input", syncQueue);
    queueForm.addEventListener("change", syncQueue);
  }
  const resumeForm = document.getElementById("resume-form");
  if (resumeForm && state.isOwner === true) {
    const markResumeDirty = () => {
      state.resumeDirty = true;
      state.resumeDraft = {
        maxPerDay: resumeForm.maxPerDay.value === "" ? "" : Number(resumeForm.maxPerDay.value),
        minQuotaH: resumeForm.minQuotaH.value === "" ? "" : Number(resumeForm.minQuotaH.value),
        startAnytime: resumeForm.startAnytime.checked
      };
      const save = document.getElementById("resume-save"); if (save) save.disabled = state.resumeBusy;
    };
    resumeForm.addEventListener("input", markResumeDirty);
    resumeForm.addEventListener("change", markResumeDirty);
  }
  if (resumeForm && state.isOwner === true) resumeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    saveResume({
      maxPerDay: form.maxPerDay.value === "" ? undefined : Number(form.maxPerDay.value),
      minQuotaH: form.minQuotaH.value === "" ? undefined : Number(form.minQuotaH.value),
      startAnytime: form.startAnytime.checked
    });
  });
  const chatForm = document.getElementById("chat-form");
  if (chatForm && state.isOwner === true) {
    chatForm.addEventListener("submit", submitChat);
    const chatBox = document.getElementById("chat-q");
    if (chatBox) chatBox.addEventListener("input", () => { state.chatDraft = chatBox.value; const ask = document.getElementById("chat-ask"); if (ask) ask.disabled = !chatBox.value.trim() || state.chatBusy; });
  }
  if (joinForm) joinForm.addEventListener("input", () => {
    if (joinForm.name) state.joinName = joinForm.name.value;
    if (joinForm.username) state.joinUser = joinForm.username.value;
  });
  const doctorLabel = document.getElementById("d-label");
  if (doctorLabel) doctorLabel.addEventListener("input", () => { state.doctorLabelDraft = doctorLabel.value; });
  const doctorLinkForm = document.getElementById("doctor-link-form");
  if (doctorLinkForm && state.isOwner === true) doctorLinkForm.addEventListener("submit", mintDoctor);
  const doctorForm = document.getElementById("doctor-form");
  if (doctorForm && location.pathname.endsWith("doctor.html")) doctorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    loadDoctor(event.target.k.value.trim());
    event.target.k.value = "";
  });
}
async function openRun(runId, opts) {
  if (opts && opts.clearFilters) { state.search = ""; state.chip = "all"; state.accountFilter = ""; }
  if (opts && opts.force && state.openRunId === runId && state.runDetail) { render(); const d = document.getElementById("run-detail"); if (d) d.scrollIntoView({ block: "start" }); return; }
  state.openRunId = (!opts || !opts.force) && state.openRunId === runId ? "" : runId;
  if (state.openRunId) { try { localStorage.setItem("teamdash-open-run", state.openRunId); } catch (err) {} } else safeRemove("teamdash-open-run");
  state.runDetailError = "";
  state.stopResult = "";
  state.runDetail = null;
  const token = ++state.runDetailToken;
  if (!state.openRunId) { state.runLoading = false; render(); return; }
  state.runLoading = true;
  render();
  try {
    const res = await endpoint({ action: "run", runId: runId }, 45000);
    if (token !== state.runDetailToken || state.openRunId !== runId) return;
    if (res && res.ok && res.run && res.run.runId === runId) state.runDetail = res.run;
    else if (res && res.ok) state.runDetailError = t("endpointUnreachable");
    else state.runDetailError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
  } catch (err) {
    if (token !== state.runDetailToken || state.openRunId !== runId) return;
    state.runDetailError = t("endpointUnreachable");
  }
  if (token !== state.runDetailToken) return;
  state.runLoading = false;
  render();
  const detail = document.getElementById("run-detail");
  if (detail) detail.scrollIntoView({ behavior: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}
async function doDispatch() {
  if (state.startBusy) return;
  const run = ((state.board && state.board.runs) || []).find((r) => r.runId === state.startRunId) || dedupedSpecs().find((x) => x.runId === state.startRunId);
  if (!run || !isStartableRun(run)) { disarmStart(); state.startError = run && isFinishedRun(run) ? t("finishedNoStart") : t("runningNoStart"); render(); return; }
  if (!state.pick || state.pick.runId !== state.startRunId) { disarmStart(); state.startError = t("gateRequired"); render(); return; }
  const gate0 = state.pick.gate;
  if (!gate0 || ((gate0.state !== "pass" && gate0.state !== "self") && !state.override) || gate0.state === "fail") { disarmStart(); state.startError = t("gateRequired"); render(); return; }
  const pickAge = liveAgeMin(state.pick.at || (state.pick.pick && state.pick.pick.at), null, null);
  const cand = state.pick.pick && Array.isArray(state.pick.pick.candidates) ? state.pick.pick.candidates.find((c) => c.kaggle === state.chosenAccount) : null;
  const q = quotaFor(state.chosenAccount);
  const fresh = q ? accountAvailability(q).fresh : !!(cand && cand.numbers && isNum(cand.numbers.hoursLeft) && cand.numbers.hoursLeft > 0);
  if (!isNum(pickAge) || pickAge > 5 || !cand || !cand.eligible || !fresh || (cand.numbers && isNum(cand.numbers.hoursLeft) && cand.numbers.hoursLeft <= 0)) {
    disarmStart(); state.startError = t("pickStale"); render(); return;
  }
  if (!state.startArmed) { armStart(); render(); return; }
  disarmStart();
  state.startBusy = true; state.startError = ""; state.startResult = ""; render();
  try {
    const gate = state.pick && state.pick.gate;
    const bypass = !!(gate && gate.state !== "pass" && gate.state !== "self" && state.override);
    const res = await dispatchRun(state.startRunId, state.chosenAccount, bypass);
    if (res && res.ok) {
      state.startResult = t("startedOk") + ": " + (res.kernel || t("unknown")) + " · " + t("session") + " " + (res.session || t("unknown"));
      state.pick = null; state.chosenAccount = ""; state.override = false;
      await loadBoard(false);
    } else state.startError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
  } catch (err) { if (!err.staleAccount) state.startError = mutationErrorText(err); }
  state.startBusy = false;
  disarmStart();
  render();
}
async function doSmoke(runId) {
  if (state.smokeBusy) return;
  if (state.smokeArmed !== runId) { armSmoke(runId); render(); return; }
  disarmSmoke();
  state.smokeBusy = true;
  render();
  try {
    const smokeRun = ((state.board && state.board.runs) || []).find((r) => r.runId === runId);
    if (smokeRun && !isStartableRun(smokeRun)) { state.smokeBusy = false; toast(t("runningNoStart")); render(); return; }
    const pickRes = await endpoint({ action: "pick", runId: runId }, 45000);
    const rec = pickRes && pickRes.pick && pickRes.pick.recommended;
    const recQ = rec ? quotaFor(rec.kaggle) : null;
    const recFresh = rec && (recQ ? accountAvailability(recQ).fresh : isNum(rec.numbers && rec.numbers.hoursLeft) && rec.numbers.hoursLeft > 0);
    if (!rec || !recFresh || (rec.numbers && isNum(rec.numbers.hoursLeft) && rec.numbers.hoursLeft <= 0)) { state.smokeBusy = false; toast(t("noFreshAccount")); render(); return; }
    const res = await dispatchRun(runId, rec.kaggle, false);
    if (res && res.ok) { toast(t("startedOk") + ": " + (res.kernel || "")); await loadBoard(true); }
    else toast(res && res.error ? backendErrorText(res.error) : t("endpointUnreachable"));
  } catch (err) { if (!err.staleAccount) toast(mutationErrorText(err)); }
  state.smokeBusy = false;
  render();
}
async function doStop(runId) {
  if (state.stopBusy || runId !== state.openRunId) return;
  if (!(state.board && state.board.capabilities && state.board.capabilities.stop === true)) return;
  if (state.stopArmed !== runId) { armStop(runId); render(); return; }
  disarmStop();
  state.stopBusy = true; render();
  try {
    const prep = await endpoint({ action: "stoprequest", runId: runId }, 45000);
    const res = prep && prep.ok && prep.confirmToken
      ? await endpoint({ action: "stoprequest", runId: runId, confirmToken: prep.confirmToken }, 45000)
      : prep;
    state.stopResult = stopResultText(res);
    toast(state.stopResult);
    if (res && res.ok) await loadBoard(false);
  } catch (err) { state.stopResult = t("stopUnreachable"); toast(state.stopResult); }
  state.stopBusy = false;
  render();
}
async function submitQueue(event) {
  event.preventDefault();
  readQueueForm(event.target);
  if (state.queueBusy) return;
  if (!state.queueArmed || !state.queueArmedForm) { armQueue(state.queueForm); render(); return; }
  if (queueFormChanged(state.queueForm, state.queueArmedForm)) { armQueue(state.queueForm); render(); return; }
  const f = queueSnapshot(state.queueArmedForm);
  if (f.want !== "auto" && !accountAvailability(quotaFor(f.want) || {}).fresh) { state.queueError = t("staleAccount"); disarmQueue(); render(); return; }
  disarmQueue();
  state.queueBusy = true; state.queueError = ""; state.queueMsg = ""; render();
  try {
    const res = await endpoint({
      action: "queueadd", runId: f.runId, want: f.want, priority: f.priority,
      deadline: f.deadline ? new Date(f.deadline).toISOString() : null,
      note: f.note, startAnytime: f.startAnytime
    });
    if (res && res.ok) {
      state.queueMsg = t("queued") + (res.gate && res.gate.state ? " · " + t("gate") + ": " + statusText(res.gate.state) : "");
      state.queueForm = { runId: "", want: "auto", priority: "normal", deadline: "", note: "", startAnytime: false };
      await loadBoard(false);
    } else state.queueError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
  } catch (err) { if (!err.staleAccount) state.queueError = mutationErrorText(err); }
  state.queueBusy = false;
  disarmQueue();
  render();
}
async function cancelQueue(id) {
  if (state.queueCancelBusy[id]) return;
  if (state.confirmArmed !== "queue-cancel:" + id) { armConfirm("queue-cancel:" + id); render(); return; }
  disarmConfirm();
  state.queueCancelBusy[id] = true; render();
  try {
    const res = await endpoint({ action: "queuecancel", id: id });
    if (res && res.ok) toast(t("saved"));
    else toast(res && res.error ? backendErrorText(res.error) : t("endpointUnreachable"));
  } catch (err) { if (!err.staleAccount) toast(mutationErrorText(err)); }
  delete state.queueCancelBusy[id];
  await loadBoard(true);
}
async function submitChat(event) {
  event.preventDefault();
  const q = event.target.q.value.trim();
  if (!q || state.chatBusy) return;
  state.chatBusy = true; state.chatError = ""; render();
  try {
    const history = state.chat.slice(-4).map((turn) => ({ q: turn.q, a: turn.a }));
    const res = await endpoint({ action: "chat", q: q, history: history }, 45000);
    if (res && res.ok) { state.chat.push({ q: q, a: res.answer || "", grounded: res.grounded || null }); state.chatDraft = ""; }
    else { state.chatError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable"); state.chatDraft = q; }
  } catch (err) { if (!err.staleAccount) { state.chatError = t("endpointUnreachable"); state.chatDraft = q; } }
  state.chatBusy = false;
  render();
}
async function mintDoctor(event) {
  event.preventDefault();
  if (state.doctorLinkBusy) return;
  state.doctorLabelDraft = event.target.label.value;
  state.doctorLinkBusy = true;
  state.doctorLinkError = ""; render();
  try {
    const res = await endpoint({ action: "doctorlink", label: event.target.label.value.trim() });
    if (res && res.ok) { state.doctorLink = res; state.doctorLabelDraft = ""; }
    else state.doctorLinkError = res && res.error ? backendErrorText(res.error) : t("endpointUnreachable");
  } catch (err) { if (!err.staleAccount) state.doctorLinkError = mutationErrorText(err); }
  state.doctorLinkBusy = false;
  render();
}
async function revokeDoctor(id) {
  if (state.busyKeys["revoke:" + id]) return;
  if (state.confirmArmed !== "revoke:" + id) { armConfirm("revoke:" + id); render(); return; }
  disarmConfirm();
  state.busyKeys["revoke:" + id] = true; render();
  try {
    const res = await endpoint({ action: "doctorrevoke", id: id });
    if (res && res.ok) { state.doctorLink = null; toast(t("saved")); }
    else toast(res && res.error ? backendErrorText(res.error) : t("endpointUnreachable"));
  } catch (err) { if (!err.staleAccount) toast(mutationErrorText(err)); }
  delete state.busyKeys["revoke:" + id];
  render();
}
function closeRunDetail() { state.openRunId = ""; state.runDetail = null; state.runLoading = false; try { safeRemove("teamdash-open-run"); } catch (err) {} }
function route() {
  const hash = location.hash.replace("#/", "").split("?")[0];
  if (hash === "doctor" && !location.pathname.endsWith("doctor.html")) {
    state.screen = "board";
    history.replaceState(null, "", location.pathname + location.search + "#/board");
  } else if (hash && !SCREENS.includes(hash)) {
    state.screen = "board";
    state.routeError = t("pageNotFound") + ": #/" + hash;
  } else if (SCREENS.includes(hash)) {
    state.routeError = "";
    if (state.isOwner === false && hash !== "board") {
      state.screen = "board";
      history.replaceState(null, "", location.pathname + location.search + "#/board");
    } else {
      if (hash !== state.screen) closeRunDetail();
      if (hash === "start" && state.screen !== "start" && !state.startFromResume) {
        state.startRunId = ""; state.pick = null; state.chosenAccount = ""; state.override = false; disarmStart();
      }
      if (hash === "start") state.startFromResume = false;
      state.screen = hash;
    }
  }
  render();
}
function readDoctorFragment() {
  const hash = location.hash || "";
  const match = hash.match(/k=([^&]+)/);
  if (match) {
    const key = decodeURIComponent(match[1]);
    const isDoctorPage = location.pathname.endsWith("doctor.html");
    if (!isDoctorPage) {
      history.replaceState(null, "", location.pathname + location.search + "#/board");
      state.screen = "board";
      render();
      return true;
    }
    history.replaceState(null, "", location.pathname + location.search);
    safeSet("teamdash-doctor-k", key);
    loadDoctor(key);
    return true;
  }
  if (location.pathname.endsWith("doctor.html")) {
    const stored = safeGet("teamdash-doctor-k");
    if (stored) { loadDoctor(stored); return true; }
  }
  return false;
}
window.addEventListener("storage", (event) => {
  if (event.key === "teamdash-theme") {
    const nextTheme = ["light","dark","auto"].includes(event.newValue) ? event.newValue : "dark";
    if (nextTheme !== state.theme) { state.theme = nextTheme; applyTheme(); }
    return;
  }
  if (event.key !== "teamdash-lang") return;
  const next = event.newValue === "ar" ? "ar" : event.newValue === "en" ? "en" : "";
  if (!next || next === state.lang) return;
  state.lang = next;
  render();
});
if (window.matchMedia) { const mq = window.matchMedia("(prefers-color-scheme: light)"); const onScheme = () => { if (state.theme === "auto") applyTheme(); }; if (mq.addEventListener) mq.addEventListener("change", onScheme); else if (mq.addListener) mq.addListener(onScheme); }
window.addEventListener("hashchange", () => {
  if (!readDoctorFragment()) route();
});
setInterval(() => {
  if (document.visibilityState !== "visible") return;
  state.nowMs = Date.now();
  if (!state.user || ((!state.join || state.join.next !== "member") && !state.board)) return;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement && document.activeElement.tagName)) return;
  render();
}, 30000);
setInterval(() => {
  if (document.visibilityState !== "visible") return;
  if (!state.user || ((!state.join || state.join.next !== "member") && !state.board)) return;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement && document.activeElement.tagName)) return;
  loadBoard(false);
}, 90000);
setInterval(() => {
  if (document.visibilityState !== "visible") return;
  if (!state.user || ((!state.join || state.join.next !== "member") && !state.board)) return;
  if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement && document.activeElement.tagName)) return;
  if (state.isOwner === true && (state.screen === "members" || state.screen === "board" || state.screen === "ops")) loadMembers(false).then(render);
}, 180000);
async function checkVersion() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch("version.json", { cache: "no-store", signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return;
    const v = await res.json();
    if (v && v.build && v.build !== BUILD) { state.versionMismatch = String(v.build); render(); }
  } catch (err) {}
}
(async function init() {
  checkVersion();
  boot();
  const isDoctorPage = location.pathname.endsWith("doctor.html");
  if (isDoctorPage) {
    render();
    readDoctorFragment();
    return;
  }
  route();
  if (readDoctorFragment()) return;
  await initAuth();
  render();
})();
