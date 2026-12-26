const fs = require("fs"), assert = require("assert"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const ep = fs.readFileSync(path.join(root, "backend/endpoint.gs"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; console.log("ok -", m); };

const el = () => ({ innerHTML: "", dataset: {}, style: {}, addEventListener() {}, querySelectorAll: () => [], focus() {}, scrollIntoView() {} });
const ctx = {
  console, setTimeout, clearTimeout, setInterval: () => 0, URL, AbortController, fetch: async () => ({ ok: false }),
  localStorage: { getItem: () => "ar", setItem() {} },
  navigator: { userAgent: "node" },
  location: { hash: "", pathname: "/muse/", search: "" },
  history: { replaceState() {} },
  document: {
    documentElement: {}, visibilityState: "visible", activeElement: null,
    getElementById: () => el(), querySelector: () => null, querySelectorAll: () => []
  },
  window: { addEventListener() {} }
};
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(app + "\n;globalThis.__x={state,statusText,phaseText,accountLabel,nightText,dedupedSpecs,resumeCandidates,quotaRing,runRow,resumeHtml,chatHtml,mergeLogs,armStart,disarmStart,disarmSmoke,doSmoke,loadMembers,snapshotInputs,restoreInputs,openRun,ARM_MS,runDetailHtml,queueSnapshot,queueFormChanged,queueBannerText,armQueue,disarmQueue,submitQueue,liveAgeMin,whyChip,ownQuotaMember,sparklineCoords,opsHtml,queueEntriesHtml,startHtml,refreshJoin,loadBoard,doStop,disarmStop,repairTitle,reasonText,specOptions,quotaCard,membersHtml,boardHtml,sessionAccount,runningStateText,freshnessHtml,themeButton,fmtNum,fmtTime,bestValue,bestHtml,sessionStateText,filteredRuns,fmtLocal,sparkline,t,ageText,topbarHtml,navHtml,sinceAgeText,westernDigits,toggleTheme,applyTheme,authErrorText,experimentsHtml,queueHtml,unknownHtml,route,BUILD,infoDetails};", ctx);
const x = ctx.__x;

ok(x.statusText("paused") === "متوقفة مؤقتًا", "ar status paused");
ok(x.phaseText({ phase: "paused", phaseLabel: "paused between sessions" }) === "متوقفة مؤقتًا", "ar phase ignores english label");
ok(x.statusText("running") === "قيد التشغيل" && x.statusText("failed") === "فاشلة", "ar statuses");
ok(x.accountLabel("unassigned") === "غير مسندة" && x.accountLabel("") === "غير مسندة", "ar unassigned");
const night = x.nightText({ open: false, text: "the night window opens at 22:00 Cairo, in about 1 h", startHour: 22, endHour: 7, tz: "Africa/Cairo" });
ok(!/night window|Cairo/.test(night) && night.includes("القاهرة") && night.includes("22:00"), "ar night window structured");

x.state.board = {
  specs: [
    { runId: "flow-001", title: "Two-stream", held: true },
    { runId: "flow-001", title: "Two-stream, RAFT flow, 80 epochs", held: false, targetSteps: 84880 },
    { runId: "flow-001", title: "Two-stream", held: false }
  ],
  runs: [{ runId: "flow-001", title: "Two-stream, RAFT flow, 80 epochs", phase: "paused", chip: "paused", step: 23251, targetSteps: 84880, memberLabel: "unassigned", best: "94.2%" }],
  quota: { limitH: 30, members: [] }
};
const specs = x.dedupedSpecs();
ok(specs.length === 1 && specs[0].held === false && specs[0].targetSteps === 84880, "start specs deduped flow-001");
const cands = x.resumeCandidates();
ok(cands.length === 1 && cands[0].run.runId === "flow-001", "resume candidate paused flow-001");
x.state.resume = { settings: { mode: "suggest", maxPerDay: 2, minQuotaH: 1.5 }, log: [] };
x.state.isOwner = true;
const resume = x.resumeHtml();
ok(resume.includes("تشغيلات للاستئناف") && resume.includes("flow-001") && resume.includes("متوقفة مؤقتًا"), "resume screen shows candidate ar");

const ring = x.quotaRing({ kaggle: "heshamabdelgany", measured: false, usedH: 26.43, hoursLeft: 3.57, hoursTotal: 30 }, false);
ok(ring.includes("quota-ring") && ring.includes("<svg") && ring.includes("<circle"), "quota ring circular svg");
const ringUnknown = x.quotaRing({ kaggle: "heshamab234", measured: false, usedH: null, hoursTotal: 30 }, true);
ok(ringUnknown.includes("quota-ring unknown") && ringUnknown.includes("quota-ring unknown") && !ringUnknown.includes("غير محسوب"), "quota ring unknown visible");
ok(app.includes('quotaRing(q, "compact")'), "members quota ring not just bar");

const row = x.runRow({ runId: "flow-001", title: "T", phase: "paused", step: 999999, targetSteps: 84880, memberLabel: "unassigned" });
ok(row.includes('width:100.0%') && row.includes("غير مسندة"), "progress clamped + ar unassigned");
ok(/\.bar\{display:block;width:100%;max-width:100%;overflow:hidden\}/.test(css), "progress bar cannot overflow card");
ok(css.includes(".run-main{display:block;min-width:0;overflow:hidden}"), "run row shrinkable");
ok(css.includes(".quota-ring.unknown .quota-ring-track"), "unknown ring track visible");
ok(x.chatHtml().includes("مساعد التشغيلات") && !x.chatHtml().includes("قراءة بس"), "chat label ar assistant");
ok(ep.includes("var seen = {};") && ep.includes("seen[sp.runId]"), "backend specs deduped");
console.log(n + " tests passed");

(async () => {
  const x2 = x;
  ok(app.includes('import("./vendor/firebase-app.js")') && app.includes('import("./vendor/firebase-auth.js")') && !app.includes("../vendor/"), "vendor local imports");
  ok(fs.existsSync(path.join(root, "vendor/firebase-app.js")) && fs.existsSync(path.join(root, "vendor/firebase-auth.js")), "vendor files bundled");
  ok(fs.readFileSync(path.join(root, "vendor/firebase-auth.js"), "utf8").includes('from"./firebase-app.js"'), "vendor auth imports sibling app");

  const merged = x2.mergeLogs([
    { generatedAt: "2026-12-24T00:00:00Z", fields: [{ key: "a" }], runs: [{ runId: "r1", title: "old", values: { a: { v: 1 } } }, { runId: "r2", values: {} }] },
    { generatedAt: "2026-12-25T00:00:00Z", fields: [{ key: "b" }], runs: [{ runId: "r1", title: "new", values: { b: { v: 2 } } }, { runId: "r3", values: {} }] },
    null
  ]);
  ok(merged.runs.length === 3 && merged.fields.length === 2 && merged.generatedAt.startsWith("2026-12-25"), "experiments merge both logs runs+fields");
  const r1 = merged.runs.find((r) => r.runId === "r1");
  ok(r1.title === "new" && r1.values.a.v === 1 && r1.values.b.v === 2, "experiments merge newer wins values union");
  ok(app.includes("app/log.json") && app.includes("app/experiments/log.json") && app.includes('"./log.json"'), "experiments reads both log files");

  ok(x2.ARM_MS === 10000, "arm timeout 10s");
  x2.armStart(); ok(x2.state.startArmed === true && !!x2.state.startArmedTimer, "start armed with timer");
  x2.disarmStart(); ok(x2.state.startArmed === false && !x2.state.startArmedTimer, "start disarm clears timer");
  ok(/setTimeout\(\(\) => \{ state\.startArmed = false/.test(app), "start auto-disarms after timeout");

  let fetchCalls = 0;
  ctx.fetch = async () => { fetchCalls++; return { json: async () => ({ ok: false, error: "busy" }) }; };
  x2.state.user = { getIdToken: async () => "x" };
  x2.state.isOwner = true; x2.state.members = [{ email: "a@b" }];
  await x2.loadMembers(false);
  ok(x2.state.isOwner === true && x2.state.members.length === 1, "owner kept after failed memberlist + retry");
  x2.state.isOwner = null;
  ctx.fetch = async () => ({ json: async () => ({ ok: false, error: "Only the owner can read the member list." }) });
  await x2.loadMembers(false);
  ok(x2.state.isOwner === false, "explicit not-owner still downgrades unconfirmed");

  fetchCalls = 0;
  ctx.fetch = async () => { fetchCalls++; return { json: async () => ({ ok: true }) }; };
  x2.disarmSmoke(); x2.state.smokeBusy = false;
  await x2.doSmoke("smoke-1");
  ok(fetchCalls === 0 && x2.state.smokeArmed === "smoke-1", "smoke first tap only arms");
  x2.state.smokeBusy = true;
  await x2.doSmoke("smoke-1");
  ok(fetchCalls === 0, "smoke double-click guard while busy");
  x2.state.smokeBusy = false; x2.disarmSmoke();

  const note = { id: "q-note", name: "note", type: "text", value: "typed note", tagName: "INPUT" };
  const secret = { id: "join-token", name: "token", type: "password", value: "secret", tagName: "INPUT" };
  ctx.document.querySelectorAll = () => [note, secret];
  ctx.document.activeElement = Object.assign(note, { selectionStart: 5, selectionEnd: 5, focus() { this.focused = true; }, setSelectionRange(a, b) { this.sel = [a, b]; } });
  ctx.document.getElementById = (id) => (id === "q-note" ? note : el());
  const snap = x2.snapshotInputs();
  ok(snap.values["q-note"].value === "typed note" && !snap.values["join-token"], "snapshot keeps typing, excludes password");
  note.value = ""; note.focused = false;
  x2.restoreInputs(snap);
  ok(note.value === "typed note" && note.focused && note.sel[0] === 5, "restore typing + focus + cursor");
  ctx.document.querySelectorAll = () => []; ctx.document.activeElement = null;

  const delays = { "run-a": 60, "run-b": 5 };
  ctx.fetch = async (url, opts) => {
    const body = JSON.parse(opts.body);
    await new Promise((r) => setTimeout(r, delays[body.runId] || 0));
    return { json: async () => ({ ok: true, run: { runId: body.runId, title: body.runId } }) };
  };
  x2.state.openRunId = ""; x2.state.runDetail = null;
  const pa = x2.openRun("run-a");
  const pb = x2.openRun("run-b");
  await Promise.all([pa, pb]);
  ok(x2.state.openRunId === "run-b" && x2.state.runDetail && x2.state.runDetail.runId === "run-b", "run detail race token guard");
  // Claude suggestions round
  x2.state.isOwner = true; x2.state.openRunId = "run-b";
  const wrongDetail = x2.runDetailHtml({ runId: "run-a", title: "Wrong" });
  ok(!wrongDetail.includes("Wrong") && !wrongDetail.includes("goto-start"), "detail refuses wrong run + its Start");
  const rightDetail = x2.runDetailHtml({ runId: "run-b", title: "Right", phase: "paused", phaseWhy: "session ended cleanly" });
  ok(rightDetail.includes('data-action="goto-start" data-run="run-b"') && rightDetail.includes("انتهت الجلسة"), "detail Start bound to shown run + phaseWhy chip ar");
  ok(rightDetail.includes("disabled") && rightDetail.includes("الإيقاف غير متاح"), "stop disabled with reason (no backend stop)");
  ok(!app.includes('"members", "doctor"') && app.includes("doctorHtml") && app.includes("doctor.html"), "doctor screen removed, standalone kept");

  const qf = { runId: "flow-001", want: "auto", priority: "normal", deadline: "", note: "n1", startAnytime: false };
  x2.state.queueForm = Object.assign({}, qf);
  x2.armQueue(qf);
  ok(x2.queueBannerText(x2.state.queueArmedForm).includes("flow-001"), "queue banner from armed snapshot");
  const changed = Object.assign({}, qf, { note: "n2" });
  ok(x2.queueFormChanged(changed, x2.state.queueArmedForm) === true, "queue change detected vs banner");
  let queueSent = null;
  ctx.fetch = async (url, opts) => { const b = JSON.parse(opts.body); if (b.action === "queueadd") queueSent = b; return { json: async () => b.action === "runs" ? { ok: true, at: "2026-12-26T11:00:00Z", runs: [], specs: [], quota: { members: [] } } : { ok: true, gate: { state: "pass", why: "smoke reached step" } } }; };
  const mkForm = (vals) => ({ runId: { value: vals.runId }, want: { value: vals.want }, priority: { value: vals.priority }, deadline: { value: vals.deadline }, note: { value: vals.note }, startAnytime: { checked: vals.startAnytime } });
  await x2.submitQueue({ preventDefault() {}, target: mkForm(changed) });
  ok(queueSent === null && x2.state.queueArmedForm.note === "n2" && x2.queueBannerText(x2.state.queueArmedForm).includes("n2"), "queue changed value re-arms banner, not sent");
  await x2.submitQueue({ preventDefault() {}, target: mkForm(changed) });
  ok(queueSent && queueSent.action === "queueadd" && queueSent.note === "n2", "queue second tap sends shown value");

  x2.state.nowMs = new Date("2026-12-26T12:00:00Z").getTime();
  ok(Math.round(x2.liveAgeMin("2026-12-26T10:00:00Z", 3, "2026-12-26T09:57:00Z")) === 120, "age live from timestamp not frozen 3 min");
  ok(Math.round(x2.liveAgeMin(null, 3, "2026-12-26T11:00:00Z")) === 63, "age fallback advances from payload time");
  ok(app.includes("state.boardReadAt = res.at") && app.includes("state.doctorReadAt = res.at"), "read time from payload");
  ok(/setInterval\(\(\) => \{[\s\S]*state\.nowMs = Date\.now\(\);[\s\S]*render\(\);\s*\}, 30000\)/.test(app), "age tick re-renders 30s");

  x2.state.isOwner = true; x2.state.join = { next: "member", owner: true };
  x2.state.board = { at: "2026-12-26T11:00:00Z", runs: [], specs: [], quota: { members: [{ kaggle: "only-one" }] } };
  ctx.fetch = async () => ({ json: async () => ({ ok: false, error: "busy" }) });
  await x2.refreshJoin(true);
  ok(x2.state.isOwner === true && x2.state.join.next === "member", "join fail keeps owner + board");
  x2.state.join = { next: "member", owner: false };
  ctx.fetch = async () => ({ json: async () => ({ ok: true, next: "member", owner: false }) });
  // refreshJoin would load board; stub fetch for runs too
  ctx.fetch = async (url, opts) => { const b = JSON.parse(opts.body); return { json: async () => b.action === "runs" ? { ok: true, at: "2026-12-26T11:00:00Z", runs: [], specs: [], quota: { members: [] } } : b.action === "memberlist" ? { ok: false, error: "busy" } : { ok: true, next: "member", owner: false } }; };
  await x2.refreshJoin();
  ok(x2.state.isOwner === true, "join owner:false does not downgrade confirmed owner");

  const qEntry = x2.queueEntriesHtml({ entries: [{ id: "1", runId: "flow-001", state: "waiting", waitingWhy: "night window closed", gateAtAdd: { state: "pass", why: "smoke ok" } }] });
  ok(qEntry.includes("نافذة الليل مغلقة") && qEntry.includes("الاختبار ناجح") && !qEntry.includes("night window closed"), "waitingWhy + gate why chips ar in queue");
  x2.state.board = { at: "2026-12-26T11:00:00Z", runs: [], specs: [{ runId: "flow-001", title: "F" }], quota: { members: [] } };
  x2.state.startRunId = "flow-001";
  x2.state.pick = { runId: "flow-001", gate: { state: "fail", why: "smoke failed at step 10" }, pick: { candidates: [], recommended: null, needH: 2, at: "2026-12-26T11:00:00Z" } };
  ok(x2.startHtml().includes("smoke failed at step 10") || x2.startHtml().includes("الاختبار"), "gate why chip on start");

  const coords = x2.sparklineCoords([["2026-12-26T00:00:00Z", 0], ["2026-12-26T00:10:00Z", 10], ["2026-12-26T10:00:00Z", 20]]);
  const xs = coords.split(" ").map((c) => parseFloat(c.split(",")[0]));
  ok(xs[0] === 0 && xs[1] < 5 && xs[2] === 100, "chart x by time not point index");

  x2.state.join = { next: "member", kaggle: "someone-else" };
  x2.state.board = { runs: [], specs: [], quota: { members: [{ kaggle: "only-one", usedH: 1 }] } };
  ok(x2.ownQuotaMember() === null, "quota no single-account fallback for other member");

  x2.state.isOwner = true; x2.state.search = "flow"; x2.state.chip = "paused"; x2.state.accountFilter = "heshamabdelgany"; x2.state.sort = "best";
  x2.state.board = { at: "2026-12-26T11:00:00Z", runs: [{ runId: "flow-001", title: "F", phase: "paused", chip: "paused", memberLabel: "heshamabdelgany" }], specs: [], quota: { members: [], limitH: 30 }, supervisor: {} };
  x2.state.members = [];
  const ops = x2.opsHtml();
  ok(!ops.includes("المرشحات") && (ops.match(/exception-row/g) || []).length === 1, "ops second run list removed, needs-you only");
  ok(!/SCREENS = \[[^\]]*"doctor"/.test(app) && !app.includes('state.screen === "doctor"'), "doctor nav/route removed");

  // Nine defects round
  ok(x2.repairTitle("TSN flow R50 ? resumed from epoch 62") === "TSN flow R50 \u2014 resumed from epoch 62", "1 title ? repaired to em dash");
  x2.state.board = { at: "2026-12-26T11:00:00Z", runs: [], specs: [{ runId: "tsn-1", title: "TSN flow R50 ? resumed from epoch 62" }], quota: { limitH: 30, panelReadAt: "2026-12-26T00:25:00Z", panelReadAtLocal: "26 Dec 02:25 EET", members: [{ kaggle: "heshamab234", usedH: null, hoursLeft: null, hoursTotal: 30, usedFrom: null, panel: null, running: null }] }, supervisor: {}, queue: { entries: [{ id: "1", runId: "tsn-1", title: "TSN flow R50 ? resumed from epoch 62", state: "waiting" }] } };
  ok(x2.specOptions("tsn-1").includes("TSN flow R50 \u2014 resumed") && !x2.specOptions("tsn-1").includes(" ? "), "1 Start spec title repaired");
  ok(x2.queueEntriesHtml(x2.state.board.queue).includes("TSN flow R50 \u2014 resumed"), "1 Queue title repaired");
  x2.state.nowMs = new Date("2026-12-26T17:25:00Z").getTime();
  const noReadCard = x2.quotaCard(x2.state.board.quota.members[0], false);
  ok(noReadCard.includes("—") && !noReadCard.includes("26 Dec 02:25"), "2 no read time without panel reading");
  ok(noReadCard.includes("قراءة اللوحة"), "7 stale/no-reading Free labelled with age basis");
  const staleCard = x2.quotaCard({ kaggle: "heshamabdelgany", usedH: 0, hoursLeft: 30, hoursTotal: 30, usedFrom: "kaggle panel", panel: { readAt: "2026-12-26T00:25:00Z", readAtLocal: "26 Dec 02:25 EET" }, running: null }, false);
  ok(staleCard.includes("متاح") && staleCard.includes("منذ"), "7 Free carries 17h reading age");
  x2.state.isOwner = true; x2.state.members = [{ email: "o@x", kaggle: "heshamabdelgany", hasKey: true, approved: true }, { email: "m@x", kaggle: "heshamab234", hasKey: true, approved: true }];
  x2.state.board.runs = [{ runId: "flow-001", title: "F", phase: "paused", chip: "paused", memberLabel: "heshamabdelgany", sessions: [{ session: "s1", state: "finished", step: 10, at: "2026-12-26T10:00:00Z" }] }];
  const ops2 = x2.opsHtml();
  const eventsPart = ops2.slice(ops2.indexOf("الأحداث"));
  ok(eventsPart.includes("heshamabdelgany") && !eventsPart.includes("غير مسندة"), "3 ops events account from run");
  ok(css.includes(".quota-ring.unknown .quota-ring-center strong{font-size:19px}") && css.includes("overflow-wrap:anywhere"), "4 quota ring arabic overflow css");
  const reason = x2.reasonText("the session ended cleanly (exit 0) with steps left in the plan; nothing is running");
  ok(reason.includes("انتهت الجلسة دون خطأ") && reason.includes("لا شيء قيد التشغيل") && !/session ended|nothing is running/.test(reason), "5 reason sentence arabic");
  const gateReason = x2.reasonText("smoke gate: no smoke is named on this run's spec (smokeRunId), so no smoke has been proven for it");
  ok(gateReason.includes("بوابة الاختبار") && !gateReason.includes("no smoke is named"), "5 gate reason arabic");
  const members2 = x2.membersHtml();
  ok(!members2.includes("GPU: لسه مش محسوبة") && !members2.includes("لسه مش محسوبة · غير معروف") && members2.includes("quota-ring unknown"), "6 members unknown once (ring only)");
  ok(x2.statusText("missing") === "مفقودة" && x2.statusText("missing") !== x2.statusText("unknown"), "8 smoke missing distinct from unknown ar");
  ok(css.includes(".runrow>.chip{max-width:150px") && css.includes("white-space:normal"), "9 paused badge wraps inside oval");
  // Remaining three round
  x2.state.board.runs = [{ runId: "flow-001", title: "F", phase: "paused", chip: "paused", memberLabel: "heshamabdelgany", member: "heshamabdelgany", sessions: [{ session: "s4", member: "unassigned", memberLabel: "unassigned", state: "paused", step: 23251, at: "2026-12-26T10:00:00Z" }] }];
  const ops3 = x2.opsHtml();
  const events3 = ops3.slice(ops3.indexOf("الأحداث"));
  ok(events3.includes("heshamabdelgany") && !events3.includes("غير مسندة"), "R1 ops events: literal unassigned session falls back to run account");
  x2.state.board.quota.members = [
    { kaggle: "heshamabdelgany", usedH: 0, hoursLeft: 30, hoursTotal: 30, panel: { readAt: "2026-12-26T00:25:00Z" }, running: null, sessions: [{ runId: "orphan-001", session: "s9", recordAt: "2026-12-26T09:00:00Z" }] },
    { kaggle: "heshamab234", usedH: null, hoursLeft: null, hoursTotal: 30, panel: null, running: null, sessions: [] }
  ];
  ok(x2.sessionAccount({ runId: "orphan-001", memberLabel: "unassigned" }, { session: "s9", memberLabel: "unassigned", at: "2026-12-26T09:00:00Z" }) === "heshamabdelgany", "R1 session mapped via quota account sessions table");
  ok(x2.sessionAccount({ runId: "nope-001", memberLabel: "unassigned" }, { session: "sx", memberLabel: "unassigned" }) === "", "R1 truly unmapped session stays unassigned, not guessed");
  const staleAr = x2.quotaCard(x2.state.board.quota.members[0], false);
  ok(staleAr.includes("آخر حالة معروفة: متاح") && !staleAr.includes("الحالة الآن: متاح"), "R2 stale Free is last-known in arabic, not running now");
  x2.state.lang = "en";
  const staleEn = x2.quotaCard(x2.state.board.quota.members[0], false);
  ok(staleEn.includes("Last known: Available") && staleEn.includes("ago") && !staleEn.includes("as of"), "R2 stale Free is Last known as of age in english");
  const freshEn = x2.quotaCard({ kaggle: "heshamabdelgany", usedH: 0, hoursLeft: 30, hoursTotal: 30, usedFrom: "kaggle panel", panel: { readAt: new Date(x2.state.nowMs - 5 * 60000).toISOString() }, running: null }, false);
  ok(freshEn.includes("Available") && !freshEn.includes("Last known") && !freshEn.includes("Last known"), "R2 fresh Free still Running now");
  x2.state.lang = "ar";
  ok(css.includes('html[lang="en"] .quota-ring.unknown .quota-ring-center strong{font-size:16px;white-space:nowrap;overflow-wrap:normal;word-break:normal'), "R3 english unknown ring word cannot break");
  ok(css.includes('html[lang="en"] .quota-ring.compact.unknown .quota-ring-center strong{font-size:12.5px}'), "R3 english unknown compact ring fits");
  const fj = JSON.parse(fs.readFileSync(path.join(root, "firebase.json"), "utf8"));
  ok(fj.hosting.ignore.includes("muse/backend/**") && fj.hosting.ignore.includes("muse/tests/**"), "firebase ignores muse backend/tests");


  // member findings round
  x2.state.lang = "ar"; x2.state.theme = "dark";
  ok(x2.themeButton().includes('data-action="theme"') && x2.themeButton().includes("المظهر"), "M1 theme toggle restored for member topbar");
  ok(css.includes('html[data-theme="light"]') && app.includes('localStorage.setItem("teamdash-theme"'), "M1 light theme css + persisted");
  const nowIso = new Date(x2.state.nowMs).toISOString();
  x2.state.board = { at: nowIso, supervisor: { lastTickAt: new Date(x2.state.nowMs - 3*60000).toISOString() },
    runs: [{ runId: "flow-001", phase: "paused", heartbeatAt: new Date(x2.state.nowMs - 1.9*1440*60000).toISOString() }],
    quota: { limitH: 30, members: [] } };
  x2.state.boardReadAt = new Date(x2.state.nowMs);
  const fresh = x2.freshnessHtml();
  ok(fresh.includes("آخر نشاط للتشغيلات منذ") && fresh.includes("وقت قراءة البيانات") && !fresh.includes("قديمة ·"), "M2 old run activity not labelled stale data");
  x2.state.board.supervisor.lastTickAt = new Date(x2.state.nowMs - 120*60000).toISOString();
  ok(x2.freshnessHtml().includes("البيانات قديمة"), "M2 stale supervisor still stale banner");
  x2.state.board.supervisor.lastTickAt = new Date(x2.state.nowMs - 3*60000).toISOString();
  x2.state.isOwner = false; x2.state.join = { next: "member", kaggle: "heshamab234" };
  x2.state.board.quota.members = [{ kaggle: "heshamab234", usedH: null, hoursLeft: null, hoursTotal: 30, usedFrom: null, panel: null, running: null }];
  const memberBoard = x2.boardHtml();
  ok(memberBoard.includes("لا توجد قراءة من Kaggle بعد") && memberBoard.includes("فحص اللوحة") && memberBoard.includes("EET"), "M3 member quota unknown reason + checked timestamp");
  x2.state.board.quota.members = [];
  ok(x2.boardHtml().includes("لا يوجد سجل حصة بعد"), "M3 member quota no-record reason");
  ok(x2.sessionStateText({ phase: "paused" }, { state: "running" }).includes("سجل قديم"), "M4 stopped run running session labelled historical");
  ok(!x2.sessionStateText({ phase: "running" }, { state: "running" }).includes("سجل قديم"), "M4 live run session not historical");
  ok(x2.fmtNum(23251, 0) === "23,251" && !/[٠-٩]/.test(x2.fmtTime(nowIso)), "M5 arabic numerals consistent western digits");
  ok(x2.fmtTime(nowIso).includes("EET"), "M7 timezone name visible");
  x2.state.board.runs = [
    { runId: "low", title: "Low", phase: "done", best: "41.2%", bestNum: 41.2, updatedAt: "2026-12-26T00:00:00Z" },
    { runId: "none", title: "None", phase: "done", best: null, bestNum: null, updatedAt: "2026-12-26T01:00:00Z" },
    { runId: "high", title: "High", phase: "done", best: "94.2%", bestNum: 94.2, updatedAt: "2026-12-25T00:00:00Z" }
  ];
  x2.state.sort = "best"; x2.state.chip = "all"; x2.state.search = ""; x2.state.accountFilter = "";
  ok(x2.filteredRuns().map(r=>r.runId).join(",") === "high,low,none", "M6 best sort descending percent, no-result last");
  ok(x2.bestHtml({ bestNum: 94.2 }).includes('dir="ltr"') && x2.bestHtml({ bestNum: 94.2 }).includes("94.2%"), "M6 percent direction pinned ltr");

  // final polish round
  ok(x2.fmtTime("2026-01-15T12:00:00Z").includes("EET") && !x2.fmtTime("2026-01-15T12:00:00Z").includes("EEST"), "F1 winter EET dynamic");
  ok(x2.fmtTime("2026-07-15T12:00:00Z").includes("EEST"), "F1 summer EEST dynamic");
  ok(x2.fmtLocal("2026-07-15T12:00:00Z", "15 Jul 02:00 EET").includes("EEST"), "F1 fmtLocal ignores stale hardcoded EET");
  ok(css.includes(".quota-kv .reset-tile{grid-column:1/-1") && css.includes(".reset-tile .v{white-space:normal") && app.includes('class="reset-date"') && !app.includes('<bdi class="nowrap">${esc(reset)}'), "reset date full-width tile wraps, no overflow");
  x2.state.theme = "light"; ok(x2.themeButton().includes("المظهر: فاتح"), "F3 theme button shows current light");
  x2.state.theme = "dark"; ok(x2.themeButton().includes("المظهر: داكن"), "F3 theme button shows current dark");
  ok(x2.t("notCounted").includes("غير محسوب") && x2.t("quotaUnknownReason").length < 40, "F4 not counted clear + no action needed");
  ok(x2.t("contactOwner").includes("محادثة الفريق"), "F4 no-record tells member action");
  ok(x2.sessionStateText({ phase: "paused" }, { state: "running" }) === "ليست قيد التشغيل الآن (سجل قديم)", "F5 historical session clear not running now");
  const chart = x2.sparkline([["2026-12-26T00:00:00Z", 0], ["2026-12-26T01:00:00Z", 23251]]);
  ok(chart.includes("الخطوات عبر الوقت") && chart.includes("23,251") && chart.includes("figcaption"), "F6 chart title + scale");
  // 32 findings
  ok(css.includes("overflow-x:hidden") && css.includes(".bottomnav.single{display:none}") && css.includes("minmax(min(150px,100%)"), "16 mobile overflow guards + single nav hidden");
  ok(x2.ageText(1.9*1440).includes("1.9") && x2.ageText(2*1440)==="ساعتان" || x2.ageText(2*1440).includes("48"), "2/25 age precision + grammar");
  ok(x2.t("epoch")==="دورة التدريب" && x2.t("theme")==="المظهر", "21/24 epoch + appearance terms");
  ok(x2.t("searchRuns").includes("العنوان") && x2.t("sortBest").includes("أول إجابة"), "29/30 sort/search labels");
  ok(app.includes("filterDefs") && app.includes("pausedNote") && app.includes("historySample"), "13/27/28 definitions notes");
  ok(app.includes("info-expander") && app.includes("contactOwner"), "5/6 quota split + contact hint");
  ok(css.includes(".account-name") && css.includes("word-break:keep-all"), "9 account name no mid-word break");
  ok(app.includes("lastSeen") && app.includes("anyMinutes"), "10/11 sessions last seen + duration column conditional");
  ok(app.includes('state.boardError && !state.boardLoading') && app.includes('state.logError && !state.logLoading'), "19 retry only on fail");
  ok(x2.themeButton().includes("الحالي"), "20 theme current label");

  // owner 11
  ok(css.includes(".reason-chip{display:block;flex:1 1 100%") && css.includes(".row>*,.meta>*"), "O1-3 reason bar flex min-width root cause");
  ok(css.includes("grid-template-columns:minmax(0,1fr)") && css.includes(".tablewrap{width:100%"), "O1-2 tables/shell shrink mobile");
  ok(css.includes("mask-image:linear-gradient") && css.includes("scroll-snap-type:x"), "O4 bottomnav scroll hint fade");
  ok(css.includes(".account-name{flex:1 1 auto;min-width:0;white-space:nowrap") && app.includes("account-tile"), "O5 account name no mid break");
  const nf = fs.readFileSync(path.join(root, "404.html"), "utf8");
  ok(nf.includes('src="404.js"') && !nf.includes("(function") && fs.existsSync(path.join(root, "404.js")), "O6 404 external script CSP");
  ok(fs.readFileSync(path.join(root, "index.html"), "utf8").includes('src="boot.js"'), "O6 index boot external CSP");
  x2.state.lang = "ar";
  ok(x2.statusText("bearer") === "بالمفتاح", "O7 bearer arabic");
  ok(x2.statusText("held") === "محتجزة" && x2.statusText("held") !== x2.statusText("paused"), "O8 held arabic");
  const ver = JSON.parse(fs.readFileSync(path.join(root, "version.json"), "utf8"));
  ok(ver.build === "2026-12-26.73" && app.includes(ver.build), "O9 version.json no stale hash");
  const arReason = x2.reasonText("[exit 0]; nothing is running");
  ok(!arReason.includes("[") && !arReason.includes(";") && arReason.includes("؛"), "O10 arabic reason punctuation");
  ok(x2.t("runSmoke").includes("الاختبار"), "O11 smoke label arabic");
  // remaining+new round
  x2.state.lang = "ar";
  const kaggleRow = x2.runRow({ runId: "k1", title: "K", phase: "done", chip: "done", step: 10, targetSteps: 10, memberLabel: "heshamabdelgany", phaseWhy: "Kaggle reported the kernel complete" });
  ok(kaggleRow.includes("info-expander") && kaggleRow.includes("أبلغ Kaggle"), "7 kaggle completion vs last activity explained");
  const probeRow = x2.runRow({ runId: "probe-1", title: "P", phase: "done", chip: "done", step: null, targetSteps: 100, memberLabel: "heshamabdelgany", phaseWhy: "the session ended cleanly" });
  ok((probeRow.match(/آخر نشاط/g) || []).length <= 1, "33 probe row no duplicate last-moved line");
  ok(!probeRow.includes("الخطوة الخطوة") && probeRow.includes("—"), "34 step label not duplicated");
  x2.state.lang = "en";
  const chartEn = x2.sparkline([["2026-12-26T00:00:00Z", 0], ["2026-12-26T01:00:00Z", 23251]]);
  ok(chartEn.includes("steps") && !/>[^<]*\bStep<\//.test(chartEn), "15 steps unit plural en");
  x2.state.lang = "ar";
  const chartAr = x2.sparkline([["2026-12-26T00:00:00Z", 0], ["2026-12-26T01:00:00Z", 23251]]);
  ok(chartAr.includes("خطوة") && chartAr.includes("23,251"), "32 rtl steps unit before range");
  ok(x2.westernDigits("٢٦ ديسمبر ٢٠٢٦") === "26 ديسمبر 2026" && !/[٠-٩]/.test(x2.fmtLocal(null, "٢٦ ديسمبر ٠٢:٢٥")), "22 western numerals in arabic dates");
  ok(x2.t("unknown") === "—" && x2.t("notRecorded") === "—" && x2.t("noRuns").startsWith("لا توجد"), "23 egyptian dialect labels");
  ok(css.includes(".topbar{flex-wrap:nowrap") && css.includes(".themebtn{") && css.includes("text-overflow:ellipsis;white-space:nowrap;font-size:12px"), "31/39 compact mobile header email ellipsis");
  ok(x2.sinceAgeText(2*60) === "منذ ساعتين" && x2.sinceAgeText(60) === "منذ ساعة" && x2.sinceAgeText(4*1440) === "منذ 4 أيام", "35 منذ يومين grammar");
  ok(x2.reasonText("the session ended cleanly").startsWith("متوقفة مؤقتًا —"), "36 ar reason starts with state like en");
  x2.state.lang = "en";
  ok(x2.reasonText("Kaggle reported the kernel complete").startsWith("Finished —"), "36 en reason starts with state");
  x2.state.lang = "ar"; x2.state.isOwner = false; x2.state.openRunId = "flow-001"; x2.state.runLoading = true;
  const loadingDetail = x2.runDetailHtml({ runId: "flow-001", title: "F", phase: "paused", sessions: [{ session: "s1", state: "finished", step: 1, at: "2026-12-26T10:00:00Z" }], points: [["2026-12-26T00:00:00Z", 0], ["2026-12-26T01:00:00Z", 10]] });
  ok(loadingDetail.includes('aria-busy="true"') && loadingDetail.includes("جارٍ التحميل") && loadingDetail.includes("detail-loading") && loadingDetail.includes("جارٍ التحميل"), "37 detail loading state chart+sessions");
  x2.state.runLoading = false;
  ok(x2.t("sortBest").includes("أول إجابة") && x2.t("top1").includes("أول إجابة"), "38 Top-1 explained arabic");
  ok(app.includes("function toggleTheme()") && app.includes("applyTheme(); }") && !/action === "theme"[\s\S]{0,120}render\(\);/.test(app), "40 theme label updates immediately without full render");
  x2.state.theme = "dark";
  ok(x2.themeButton().includes("<svg") && !/>[^<]*المظهر/.test(x2.themeButton()) && x2.themeButton().includes('aria-label="المظهر: داكن'), "theme icon only, label in aria");
  ok(!x2.boardHtml().includes("filterDefs"), "no explanatory filter text visible");
  // auth/internal-error: CSP must allow Firebase auth iframe + Google script, error friendly
  for (const rel of ["firebase.json", "backend/firebase.json"]) {
    const csp = JSON.parse(fs.readFileSync(path.join(root, rel), "utf8")).hosting.headers[0].headers.find((h) => h.key === "Content-Security-Policy").value;
    ok(/script-src[^;]*https:\/\/apis\.google\.com/.test(csp), rel + " CSP script-src apis.google.com");
    ok(/frame-src[^;]*https:\/\/teamdash-934a0\.firebaseapp\.com/.test(csp), rel + " CSP frame-src firebaseapp auth iframe");
    ok(/connect-src[^;]*https:\/\/teamdash-934a0\.firebaseapp\.com/.test(csp), rel + " CSP connect-src firebaseapp");
  }
  x2.state.lang = "ar";
  const authErr = x2.authErrorText({ code: "auth/internal-error" });
  ok(authErr === "لم يكتمل تسجيل الدخول، حاول مجددًا" && !authErr.includes("auth/"), "internal-error friendly arabic, no raw code");
  ok(!x2.authErrorText({ code: "auth/whatever-new" }).includes("auth/"), "unknown auth code never shown raw");
  x2.state.lang = "en";
  ok(!x2.authErrorText({ code: "auth/internal-error" }).includes("auth/"), "internal-error friendly english, no raw code");
  ok(app.includes('code.includes("internal-error")') && app.includes("state.authRedirect = true"), "internal-error offers redirect fallback");

  // 73 owner notes + compact verdict
  x2.state.lang = "ar"; x2.state.isOwner = true;
  const probe2 = x2.runRow({ runId: "gpuprobe-001", title: "Probe", phase: "done", chip: "done", step: null, targetSteps: null, memberLabel: "heshamabdelgany", phaseWhy: "Kaggle reported the kernel complete 33.1 h ago" });
  ok(!probe2.includes("Step step") && !probe2.includes("الخطوة الخطوة") && probe2.includes("info-expander"), "73-1/2 step not duplicated, reason behind info");
  ok(probe2.includes("منذ 33.1 ساعة") && !probe2.includes("33.1 h"), "73-3/30 kaggle completion age arabic hours");
  ok(x2.reasonText("the run recorded that it finished", { exitCode: 0, step: 10, targetSteps: 10 }).includes("رمز الخروج 0"), "73-5 finished reason real exit/steps");
  ok(x2.t("free") === "متاح" && x2.t("freeAccounts") === "الحسابات المتاحة" && x2.t("queueEmpty").includes("فارغة"), "73-25/26/27 free=available distinct empty");
  ok(x2.t("statusHeld") === "محتجزة" && x2.t("statusPaused") === "متوقفة مؤقتًا", "73-32/33/73 held distinct paused no english");
  ok(x2.t("modeOff") === "متوقف" && x2.t("candidates").includes("للاستئناف") && x2.t("queue") !== x2.t("statusWaiting"), "73-36/37/44 candidates/off/queue terms");
  ok(!/لسه|دلوقتي|مفيش|مش |بس/.test(JSON.stringify(x2.t("noRuns")) + x2.t("unknownTitle")), "73-31 fusha labels");
  ok(x2.fmtTime("2027-01-02T00:00:00Z").includes("2027") && /00:00|02:00/.test(x2.fmtTime("2027-01-02T00:00:00Z")), "73-18/42 reset year + 24h");
  ok(x2.ageText(48*60).includes("48") && x2.ageText(96*60).includes("أيام"), "73-13/24 hours under 72 then days");
  x2.state.lang = "en";
  ok(x2.t("probeOk") === "Connection test passed" && x2.t("mode") === "Access" && x2.t("statusBearer") === "token", "73-45/46 plain english");
  ok(x2.t("statusDone") === x2.t("statusFinished") && x2.t("keySaved") === x2.t("tokenOnFile"), "73-11/54 unified done/key terms");
  const pausedRow = x2.runRow({ runId: "flow-001", title: "F", phase: "paused", chip: "paused", step: 1, targetSteps: 10, memberLabel: "heshamabdelgany", phaseWhy: "session ended cleanly" });
  ok(pausedRow.includes('data-action="resume-run"') && pausedRow.includes("Resume"), "verdict resume button paused row");
  ok(x2.unknownHtml().includes('title="Unknown"') && x2.unknownHtml().includes("—"), "verdict dash + tooltip");
  x2.state.chat = []; ok(x2.chatHtml().includes("Answers appear here"), "74/75 chat answer area placeholder");
  x2.state.log = { generatedAt: new Date(x2.state.nowMs - 8*3600000).toISOString(), runs: [{ runId: "a", title: "A", state: "done", values: {} }], fields: [] };
  x2.state.compareIds = ["a"]; x2.state.logError = "";
  const exp = x2.experimentsHtml();
  ok(exp.includes("Compare (1/2)") && exp.includes("disabled") && exp.includes("Experiment log is old"), "73-19/74 experiments stale + compare counting disabled");
  x2.state.board = { at: new Date(x2.state.nowMs).toISOString(), runs: [], specs: [], quota: { members: [] }, queue: { waiting: 0, entries: [], night: { startHour: 22, endHour: 7, tz: "Africa/Cairo", open: false }, freeAccounts: [], longRunH: 3, checkedAt: new Date(x2.state.nowMs).toISOString() } };
  ok(x2.queueHtml().includes("Long-run threshold: 3 h") && x2.queueHtml().includes("queue-status"), "73-21 queue one status line long-run threshold");
  ok(css.includes('html[data-theme="light"] .chip.paused{color:#92400e;background:#fef3c7'), "73-70 amber chip AA light");
  ok(css.includes(".info-expander") && css.includes(".exception-row") && css.includes(".build-footer"), "verdict compact css + build footer");
  ok(app.includes('localStorage.setItem("teamdash-open-run"') && app.includes("state.routeError") && app.includes("pageNotFound"), "73-63/68 hash error + open run persist");
  ok(app.includes("state.refreshing = true") && app.includes("refresh-spinner"), "73-67 refresh indicator");
  ok(app.includes("loadLog(true)") && !app.includes("state.log = null; state.logError"), "73-65 experiments offline keeps data");
  ok(x2.BUILD === "2026-12-26.73", "73-69 build shown");
  console.log(n + " tests passed (with async)");
})().catch((e) => { console.error(e); process.exit(1); });
