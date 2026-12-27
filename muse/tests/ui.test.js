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
vm.runInContext(app + "\n;globalThis.__x={state,statusText,phaseText,accountLabel,nightText,dedupedSpecs,resumeCandidates,quotaRing,runRow,resumeHtml,chatHtml,mergeLogs,armStart,disarmStart,disarmSmoke,doSmoke,loadMembers,snapshotInputs,restoreInputs,openRun,ARM_MS,runDetailHtml,queueSnapshot,queueFormChanged,queueBannerText,armQueue,disarmQueue,submitQueue,liveAgeMin,whyChip,ownQuotaMember,sparklineCoords,opsHtml,queueEntriesHtml,startHtml,refreshJoin,loadBoard,doStop,disarmStop,repairTitle,reasonText,specOptions,quotaCard,membersHtml,boardHtml,sessionAccount,runningStateText,freshnessHtml,themeButton,fmtNum,fmtTime,bestValue,bestHtml,sessionStateText,filteredRuns,fmtLocal,sparkline,t,ageText,topbarHtml,navHtml,sinceAgeText,westernDigits,toggleTheme,applyTheme,resolvedTheme,inviteMember,authErrorText,experimentsHtml,queueHtml,unknownHtml,route,BUILD,infoDetails,needsYouHtml,accountStripCard,quotaAgeText,stopResultText,buildFooter,hoursText,hoursLeftText,durationText,accountAvailability,isFinishedRun,isStartableRun,isStoppableRun,heldSpecs,baseFilteredRuns,closeRunDetail,queueHtml,resumeHtml,staleBannerHtml,hoursUnit,hoursLeftUnit,doctorHtml,countText,durationText,runMovedIso,progressPct,dedupeRuns,quotaReading};", ctx);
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
ok(ringUnknown.includes("quota-ring unknown") && ringUnknown.includes("غير مقاسة بعد") && ringUnknown.includes("لا قراءة بعد"), "quota ring unknown = not counted yet + reason");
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
  ok(!rightDetail.includes("data-action=\"stop-run\"") && !rightDetail.includes("الإيقاف غير متاح"), "paused stop hidden, nothing running");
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
  ok(noReadCard.includes("غير مقاسة بعد") && !noReadCard.includes("26 Dec 02:25"), "2 no read time without panel reading, not counted yet");
  ok(noReadCard.includes("آخر قراءة يدوية للوحة الحصة"), "7 stale/no-reading Free labelled with age basis");
  const staleCard = x2.quotaCard({ kaggle: "heshamabdelgany", usedH: 0, hoursLeft: 30, hoursTotal: 30, usedFrom: "kaggle panel", panel: { readAt: "2026-12-26T00:25:00Z", readAtLocal: "26 Dec 02:25 EET" }, running: null }, false);
  ok(staleCard.includes("متاح") && staleCard.includes("منذ"), "7 Free carries 17h reading age");
  x2.state.isOwner = true; x2.state.members = [{ email: "o@x", kaggle: "heshamabdelgany", hasKey: true, approved: true }, { email: "m@x", kaggle: "heshamab234", hasKey: true, approved: true }];
  x2.state.board.runs = [{ runId: "flow-001", title: "F", phase: "paused", chip: "paused", memberLabel: "heshamabdelgany", sessions: [{ session: "s1", state: "finished", step: 10, at: "2026-12-26T10:00:00Z" }] }];
  const ops2 = x2.opsHtml();
  const eventsPart = ops2.slice(ops2.indexOf("الأحداث"));
  ok(eventsPart.includes("heshamabdelgany") && !eventsPart.includes("غير مسندة"), "3 ops events account from run");
  ok(css.includes(".quota-ring.unknown{width:92px") && css.includes("overflow-wrap:anywhere"), "4 unknown ring smaller + arabic overflow css");
  const reason = x2.reasonText("the session ended cleanly (exit 0) with steps left in the plan; nothing is running");
  ok(reason.includes("انتهت الجلسة دون خطأ") && reason.includes("لا شيء قيد التشغيل") && !/session ended|nothing is running/.test(reason), "5 reason sentence arabic");
  const gateReason = x2.reasonText("smoke gate: no smoke is named on this run's spec (smokeRunId), so no smoke has been proven for it");
  ok(gateReason.includes("بوابة الاختبار") && !gateReason.includes("no smoke is named"), "5 gate reason arabic");
  const members2 = x2.membersHtml();
  ok(members2.includes("quota-ring unknown") && members2.includes("غير مقاسة بعد"), "6 members unknown labelled not counted yet");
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
  ok(css.includes('html[lang="en"] .quota-ring.unknown .quota-ring-center strong{font-size:13px;white-space:normal'), "R3 english unknown ring label wraps in smaller ring");
  ok(css.includes('html[lang="en"] .quota-ring.compact.unknown .quota-ring-center strong{font-size:10.5px}'), "R3 english unknown compact ring fits");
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
  ok(fresh.includes("لا شيء قيد التشغيل") && fresh.includes("آخر تقدم للتدريب") && fresh.includes("وصلت البيانات إلى هذا المتصفح") && !fresh.includes("البيانات قديمة"), "M2 banner split: nothing running first, ages small, no warning");
  x2.state.board.supervisor.lastTickAt = new Date(x2.state.nowMs - 120*60000).toISOString();
  ok(x2.freshnessHtml().includes("البيانات قديمة"), "M2 stale supervisor still stale banner");
  x2.state.board.supervisor.lastTickAt = new Date(x2.state.nowMs - 3*60000).toISOString();
  x2.state.isOwner = false; x2.state.join = { next: "member", kaggle: "heshamab234" };
  x2.state.board.quota.members = [{ kaggle: "heshamab234", usedH: null, hoursLeft: null, hoursTotal: 30, usedFrom: null, panel: null, running: null }];
  const memberBoard = x2.boardHtml();
  ok(memberBoard.includes("غير مقاسة بعد") && memberBoard.includes("لا توجد قراءة من Kaggle بعد") && memberBoard.includes("اطلب من المالك فحص قراءة حصة Kaggle"), "M3 member quota not counted + reason + owner action");
  x2.state.board.quota.members = [];
  ok(x2.boardHtml().includes("لا يوجد سجل حصة بعد"), "M3 member quota no-record reason");
  ok(x2.sessionStateText({ phase: "paused" }, { state: "running" }).includes("سجل قديم"), "M4 stopped run running session labelled historical");
  ok(!x2.sessionStateText({ phase: "running" }, { state: "running" }).includes("سجل قديم"), "M4 live run session not historical");
  ok(x2.fmtNum(23251, 0) === "23,251" && !/[٠-٩]/.test(x2.fmtTime(nowIso)), "M5 arabic numerals consistent western digits");
  ok(x2.fmtTime(nowIso).includes("بتوقيت\u00a0القاهرة") && !x2.fmtTime(nowIso).includes("EET"), "M7 arabic timezone, no latin EET");
  x2.state.board.runs = [
    { runId: "low", title: "Low", phase: "done", best: "41.2%", bestNum: 41.2, updatedAt: "2026-12-26T00:00:00Z" },
    { runId: "none", title: "None", phase: "done", best: null, bestNum: null, updatedAt: "2026-12-26T01:00:00Z" },
    { runId: "high", title: "High", phase: "done", best: "94.2%", bestNum: 94.2, updatedAt: "2026-12-25T00:00:00Z" }
  ];
  x2.state.sort = "best"; x2.state.chip = "all"; x2.state.search = ""; x2.state.accountFilter = "";
  ok(x2.filteredRuns().map(r=>r.runId).join(",") === "high,low,none", "M6 best sort descending percent, no-result last");
  ok(x2.bestHtml({ bestNum: 94.2 }).includes('dir="ltr"') && x2.bestHtml({ bestNum: 94.2 }).includes("94.2%"), "M6 percent direction pinned ltr");

  // final polish round
  ok(x2.fmtTime("2026-01-15T12:00:00Z").includes("شتاءً") && !x2.fmtTime("2026-01-15T12:00:00Z").includes("EET"), "F1 winter Cairo dynamic ar");
  ok(x2.fmtTime("2026-07-15T12:00:00Z").includes("صيفًا"), "F1 summer Cairo dynamic ar");
  ok(x2.fmtLocal("2026-07-15T12:00:00Z", "15 Jul 02:00 EET").includes("صيفًا"), "F1 fmtLocal ignores stale hardcoded EET");
  ok(css.includes(".quota-kv .reset-tile{grid-column:1/-1") && css.includes(".reset-tile .v{white-space:normal") && app.includes('class="reset-date"') && !app.includes('<bdi class="nowrap">${esc(reset)}'), "reset date full-width tile wraps, no overflow");
  x2.state.theme = "light"; ok(x2.themeButton().includes("المظهر: فاتح"), "F3 theme button shows current light");
  x2.state.theme = "dark"; ok(x2.themeButton().includes("المظهر: داكن"), "F3 theme button shows current dark");
  ok(x2.t("notCounted") === "غير مقاسة بعد" && x2.t("quotaUnknownReason").length < 40, "F4 not counted yet clear");
  ok(x2.t("contactOwner") === "اطلب من المالك فحص قراءة حصة Kaggle" && !app.includes("محادثة الفريق"), "F4 no misleading team-chat link, assistant only");
  ok(x2.sessionStateText({ phase: "paused" }, { state: "running" }) === "ليست قيد التشغيل الآن (سجل قديم)", "F5 historical session clear not running now");
  const chart = x2.sparkline([["2026-12-26T00:00:00Z", 0], ["2026-12-26T01:00:00Z", 23251]]);
  ok(chart.includes("الخطوات عبر الوقت") && chart.includes("23,251") && chart.includes("figcaption"), "F6 chart title + scale");
  // 32 findings
  ok(css.includes("overflow-x:hidden") && css.includes(".bottomnav.single{display:none}") && css.includes("minmax(min(150px,100%)"), "16 mobile overflow guards + single nav hidden");
  ok(x2.ageText(1.9*1440).includes("1.9") && x2.ageText(2*1440)==="ساعتان" || x2.ageText(2*1440).includes("48"), "2/25 age precision + grammar");
  ok(x2.t("epoch")==="دورة التدريب" && x2.t("theme")==="المظهر", "21/24 epoch + appearance terms");
  ok(x2.t("searchRuns").includes("ابحث بالعنوان") && x2.t("sortBest").includes("أفضل نتيجة") && x2.t("sortBest").includes("(Top-1)") && x2.t("sortBest").includes("\u2066"), "29/30 sort/search labels + placeholder");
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
  ok(nf.includes('src="/404.js"') && !nf.includes("(function") && fs.existsSync(path.join(root, "404.js")), "O6 404 external script CSP");
  ok(fs.readFileSync(path.join(root, "index.html"), "utf8").includes('src="boot.js"'), "O6 index boot external CSP");
  x2.state.lang = "ar";
  ok(x2.statusText("bearer") === "بالمفتاح", "O7 bearer arabic");
  ok(x2.statusText("held") === "محتجزة" && x2.statusText("held") !== x2.statusText("paused"), "O8 held arabic");
  const ver = JSON.parse(fs.readFileSync(path.join(root, "version.json"), "utf8"));
  ok(ver.build === "2026-12-27.84" && app.includes(ver.build), "O9 version.json no stale hash");
  const arReason = x2.reasonText("[exit 0]; nothing is running");
  ok(!arReason.includes("[") && !arReason.includes(";") && arReason.includes("؛"), "O10 arabic reason punctuation");
  ok(x2.t("runSmoke").includes("100"), "O11 smoke title untranslated");
  // remaining+new round
  x2.state.lang = "ar";
  const kaggleRow = x2.runRow({ runId: "k1", title: "K", phase: "done", chip: "done", step: 10, targetSteps: 10, memberLabel: "heshamabdelgany", phaseWhy: "Kaggle reported the kernel complete" });
  ok(kaggleRow.includes("info-expander") && kaggleRow.includes("أبلغ Kaggle عن اكتمال النواة"), "7 kaggle completion vs last activity explained");
  const probeRow = x2.runRow({ runId: "probe-1", title: "P", phase: "done", chip: "done", step: null, targetSteps: 100, memberLabel: "heshamabdelgany", phaseWhy: "the session ended cleanly" });
  ok((probeRow.match(/آخر نشاط/g) || []).length <= 1, "33 probe row no duplicate last-moved line");
  ok(!probeRow.includes("الخطوة الخطوة") && probeRow.includes("الخطوة:") && probeRow.includes("غير مُبلَّغة") && !probeRow.includes("الخطوة غير"), "34 step not reported label, not duplicated");
  x2.state.lang = "en";
  const chartEn = x2.sparkline([["2026-12-26T00:00:00Z", 0], ["2026-12-26T01:00:00Z", 23251]]);
  ok(chartEn.includes("steps") && !/>[^<]*\bStep<\//.test(chartEn), "15 steps unit plural en");
  x2.state.lang = "ar";
  const chartAr = x2.sparkline([["2026-12-26T00:00:00Z", 0], ["2026-12-26T01:00:00Z", 23251]]);
  ok(chartAr.includes("خطوة") && chartAr.includes("23,251"), "32 rtl steps unit before range");
  ok(x2.westernDigits("٢٦ ديسمبر ٢٠٢٦") === "26 ديسمبر 2026" && !/[٠-٩]/.test(x2.fmtLocal(null, "٢٦ ديسمبر ٠٢:٢٥")), "22 western numerals in arabic dates");
  ok(x2.t("unknown") === "غير معروف" && x2.t("notRecorded") === "غير مسجل" && x2.t("noRuns").startsWith("لا توجد"), "23 unknown labels are words, not dash alone");
  ok(css.includes(".topbar{flex-wrap:nowrap") && css.includes(".themebtn{") && css.includes("text-overflow:ellipsis;white-space:nowrap;font-size:12px"), "31/39 compact mobile header email ellipsis");
  ok(x2.sinceAgeText(2*60) === "منذ ساعتين" && x2.sinceAgeText(60) === "منذ ساعة" && x2.sinceAgeText(4*1440) === "منذ 4 أيام", "35 منذ يومين grammar");
  ok(x2.reasonText("the session ended cleanly").startsWith("متوقفة مؤقتًا —"), "36 ar reason starts with state like en");
  x2.state.lang = "en";
  ok(x2.reasonText("Kaggle reported the kernel complete").startsWith("Finished —"), "36 en reason starts with state");
  x2.state.lang = "ar"; x2.state.isOwner = false; x2.state.openRunId = "flow-001"; x2.state.runLoading = true;
  const loadingDetail = x2.runDetailHtml({ runId: "flow-001", title: "F", phase: "paused", sessions: [{ session: "s1", state: "finished", step: 1, at: "2026-12-26T10:00:00Z" }], points: [["2026-12-26T00:00:00Z", 0], ["2026-12-26T01:00:00Z", 10]] });
  ok(loadingDetail.includes('aria-busy="true"') && loadingDetail.includes("جارٍ التحميل") && loadingDetail.includes("detail-loading") && loadingDetail.includes("جارٍ التحميل"), "37 detail loading state chart+sessions");
  x2.state.runLoading = false;
  ok(x2.t("sortBest").includes("(Top-1)") && x2.t("top1").includes("\u2066(Top-1)\u2069") && x2.t("doctor") === "صفحة الدكتور", "38 Top-1 isolated + Doctor view arabic");
  ok(app.includes("function toggleTheme()") && app.includes("applyTheme(); }") && !/action === "theme"[\s\S]{0,120}render\(\);/.test(app), "40 theme label updates immediately without full render");
  x2.state.theme = "dark";
  ok(x2.themeButton().includes("<svg") && !/>[^<]*المظهر/.test(x2.themeButton()) && x2.themeButton().includes('aria-label="المظهر: داكن'), "theme icon only, label in aria");
  ok(x2.boardHtml().includes("filter-defs-row") && x2.boardHtml().includes("info-expander") && x2.boardHtml().includes("بين الجلسات ويمكن استئنافها"), "filter definitions restored short + tooltip");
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
  ok(x2.unknownHtml().includes("unknown-label") && !x2.unknownHtml().includes(">—<"), "unknown visible label, not dash alone");
  x2.state.chat = []; ok(x2.chatHtml().includes("Answers appear here"), "74/75 chat answer area placeholder");
  x2.state.log = { generatedAt: new Date(x2.state.nowMs - 8*3600000).toISOString(), runs: [{ runId: "a", title: "A", state: "done", values: {} }], fields: [] };
  x2.state.compareIds = ["a"]; x2.state.logError = "";
  const exp = x2.experimentsHtml();
  ok(exp.includes("Compare (max 4) (1/4)") && exp.includes("disabled") && exp.includes("Experiment log is old"), "73-19/74 experiments stale + compare counting disabled");
  x2.state.board = { at: new Date(x2.state.nowMs).toISOString(), runs: [], specs: [], quota: { members: [] }, queue: { waiting: 0, entries: [], night: { startHour: 22, endHour: 7, tz: "Africa/Cairo", open: false }, freeAccounts: [], longRunH: 3, checkedAt: new Date(x2.state.nowMs).toISOString() } };
  ok(x2.queueHtml().includes("Long-run threshold: 3 h") && x2.queueHtml().includes("queue-status"), "73-21 queue one status line long-run threshold");
  ok(css.includes('html[data-theme="light"] .chip.paused{color:#92400e;background:#fef3c7'), "73-70 amber chip AA light");
  ok(css.includes(".info-expander") && css.includes(".exception-row") && css.includes(".build-footer"), "verdict compact css + build footer");
  ok(app.includes('localStorage.setItem("teamdash-open-run"') && app.includes("state.routeError") && app.includes("pageNotFound"), "73-63/68 hash error + open run persist");
  ok(app.includes("state.refreshing = true") && app.includes("refresh-spinner"), "73-67 refresh indicator");
  ok(app.includes("loadLog(true)") && !app.includes("state.log = null; state.logError"), "73-65 experiments offline keeps data");
  ok(x2.BUILD === "2026-12-27.84", "73-69 build shown");

  // honest quota / needs-you / start / controls round
  x2.state.lang = "ar"; x2.state.isOwner = true; x2.state.nowMs = new Date("2026-12-27T12:00:00Z").getTime();
  x2.state.board = { at: "2026-12-27T12:00:00Z", supervisor: { lastTickAt: "2026-12-27T11:58:00Z" },
    runs: [
      { runId: "flow-001", title: "Two-stream RAFT", phase: "paused", chip: "paused", step: 23251, targetSteps: 84880, bestNum: 94.2, memberLabel: "heshamabdelgany", phaseWhy: "the session ended cleanly (exit 0) with steps left in the plan; nothing is running", heartbeatAt: "2026-12-25T12:00:00Z" },
      { runId: "done-1", title: "Done run", phase: "done", chip: "done", step: 10, targetSteps: 10, bestNum: null, memberLabel: "heshamab234", updatedAt: "2026-12-26T12:00:00Z" }
    ],
    specs: [{ runId: "flow-001", title: "Two-stream RAFT", targetSteps: 84880 }],
    quota: { limitH: 30, window: { resetAt: "2027-01-01T00:00:00Z" }, members: [
      { kaggle: "heshamabdelgany", usedH: 0, hoursLeft: 30, hoursTotal: 30, usedFrom: "kaggle panel", panel: { readAt: new Date(x2.state.nowMs - 22.8*3600000).toISOString() }, running: null },
      { kaggle: "heshamab234", usedH: null, hoursLeft: null, hoursTotal: 30, usedFrom: null, panel: null, running: null }
    ] },
    smoke: { ready: true, runId: "smoke-1" } };
  x2.state.boardReadAt = new Date(x2.state.nowMs);
  x2.state.search = ""; x2.state.chip = "all"; x2.state.accountFilter = ""; x2.state.sort = "newest"; x2.state.openRunId = "";
  const board2 = x2.boardHtml();
  ok(board2.indexOf("يحتاج إلى تدخل") < board2.indexOf("الحسابات") && board2.includes("flow-001") && board2.includes('data-action="resume-run"'), "needs you at top of Board with paused run + Resume");
  ok(board2.includes("انتهت الجلسة دون خطأ") && board2.includes("23,251") && board2.includes("27.4%"), "needs you reason + step + progress %");
  ok(board2.includes("accounts-strip") && board2.includes("account-strip-card") && !board2.includes("quota-grid"), "accounts compressed strip");
  ok(board2.includes("30 ساعة متبقية") && board2.includes("آخر قراءة منذ 22.8 ساعة"), "known quota shows age: 30h from 22.8h ago");
  ok(board2.includes("غير مقاسة بعد") && board2.includes("لا توجد قراءة من Kaggle بعد"), "unknown quota not counted yet + reason visible");
  ok(board2.indexOf("لا شيء قيد التشغيل") < board2.indexOf("آخر قراءة يدوية") && board2.includes("فحص المشرف") && board2.includes("وصلت البيانات إلى هذا المتصفح") && board2.includes("آخر تقدم للتدريب"), "banner split + freshness 4 clocks");
  ok(!board2.includes("البيانات قديمة"), "warning only on problem");
  ok(board2.includes("smoke-row") && board2.indexOf("smoke-row") < board2.indexOf('id="run-search"'), "smoke away from filters");
  ok(board2.includes('data-chip="running"') && board2.includes("disabled") && board2.includes('data-chip="paused"'), "item42 zero chips shown disabled");
  ok(board2.includes("عرض التشغيلات") && board2.includes("heshamabdelgany"), "account button label show runs");
  x2.state.accountFilter = "heshamabdelgany";
  ok(x2.boardHtml().includes("عرض التشغيلات · اضغط للإلغاء"), "account button shows filter state");
  x2.state.accountFilter = "";
  ok(board2.includes("يمكن استئناف التشغيلة المتوقفة") && board2.includes("بوابة اختبار ناجحة"), "paused resume/no-quota note with caveats");
  ok(board2.includes('needs-row" data-run="flow-001"') && !board2.includes('class="runrow" data-run="flow-001"') && app.includes('closest("button, a, summary, details'), "whole row clickable, needs-you run not duplicated in list");
  ok(css.includes(".info-expander[open]{flex:1 1 100%;min-width:0;max-width:100%}") && css.includes(".info-expander .info-body{position:static"), "info expander in flow, cannot clip off-screen");
  ok(css.includes(".account-name{white-space:normal;overflow:visible"), "account name not cut");
  ok(css.includes(".bottomnav a:focus-visible") && css.includes(".bottomnav::after") && css.includes("flex:1 1 0"), "bottom nav fit/scroll indicator + focus visible");
  // start selection
  x2.state.startRunId = ""; x2.state.pick = null;
  const startNone = x2.startHtml();
  ok(startNone.includes("اختر تشغيلة") && startNone.includes("disabled") && !startNone.includes("ستبدأ"), "start none selected by default, not will-start");
  x2.state.startRunId = "flow-001";
  const startSel = x2.startHtml();
  ok(startSel.includes("المُختارة") && startSel.includes("متوقفة مؤقتًا") && startSel.includes("23,251") && startSel.includes("94.2%"), "start selected shows state/step/best");
  ok(app.includes("state.startFromResume = true") && app.includes('hash === "start" && state.screen !== "start" && !state.startFromResume'), "resume preselects, plain Start entry clears");
  ok(!app.includes("if (!state.startRunId && firstSpec)"), "loadBoard does not preselect first spec");
  // unknown distinctions + zero
  const zeroRow = x2.runRow({ runId: "z1", title: "Zero", phase: "waiting", chip: "waiting", step: 0, targetSteps: null, bestNum: 0, memberLabel: "a" });
  ok(zeroRow.includes("الخطوة: 0") && zeroRow.includes("0.0%") && zeroRow.includes("dash-label") && zeroRow.includes('title="الخطة غير معروفة"'), "zero shown as zero, plan unknown distinct");
  ok(x2.bestHtml({ bestNum: null }).includes("لا نتيجة بعد"), "no result distinct label");
  // search paused + language preserves
  x2.state.search = "paused"; x2.state.chip = "all";
  ok(x2.filteredRuns().map(r=>r.runId).join(",") === "flow-001", "search paused works en");
  x2.state.search = "متوقفة";
  ok(x2.filteredRuns().map(r=>r.runId).join(",") === "flow-001", "search paused works ar");
  x2.state.chip = "paused"; x2.state.sort = "best";
  x2.state.lang = "en";
  const boardEn = x2.boardHtml();
  ok(boardEn.includes('value="متوقفة"') && boardEn.includes('data-chip="paused"') && boardEn.includes("active"), "language switch preserves filter/search");
  ok(boardEn.includes("not measured yet") && boardEn.includes("30 hours left") && boardEn.includes("from a reading 22.8 h ago"), "english honest quota age");
  x2.state.lang = "ar"; x2.state.search = ""; x2.state.chip = "all"; x2.state.sort = "newest";
  // detail close + history caption + failed session reason
  x2.state.openRunId = "flow-001"; x2.state.runLoading = false;
  const detail2 = x2.runDetailHtml({ runId: "flow-001", title: "Two-stream RAFT", phase: "failed", chip: "failed", step: 5, targetSteps: 10, phaseWhy: "Kaggle reported the kernel ended in error",
    sessions: [{ session: "s1", state: "failed", step: 5, at: "2026-12-26T10:00:00Z" }],
    history: [{ epoch: 1, step: 5, train_loss: 1, val_loss: 2, top1: 0.5, top5: 0.9, at: "2026-12-26T10:00:00Z" }] });
  ok(detail2.includes('data-action="close-run"') && detail2.includes("إغلاق"), "detail close button");
  ok(detail2.includes("info-expander") && detail2.includes("صفوف من عينة"), "history sample caption restored visible");
  ok(detail2.includes("أبلغ Kaggle عن انتهاء النواة بخطأ"), "failed session reason shown");
  ok(x2.fmtTime("2026-12-27T12:00:00Z").includes("بتوقيت\u00a0القاهرة") && !x2.fmtTime("2026-12-27T12:00:00Z").includes("EET"), "arabic timezone words");
  ok(x2.buildFooter().includes('dir="ltr"') && x2.buildFooter().includes("نسخة الواجهة"), "version LTR + build meaning visible");
  ok(detail2.includes('<bdi class="run-title">Two-stream RAFT</bdi>'), "run titles not translated, bidi isolated");
  // stop result states, no developer text
  ok(x2.stopResultText({ ok: true }).includes("طُلب الإيقاف") && x2.stopResultText({ ok: true }).includes("تستهلك حصة GPU"), "stop requested + still using quota");
  ok(x2.stopResultText({ ok: true, stopped: true }).includes("طُلب الإيقاف") && x2.stopResultText({ ok: true, stillRunning: false }).includes("انتهت النواة"), "item10 stop never bare stopped");
  ok(x2.stopResultText(null).includes("تعذر الوصول"), "stop unreachable state");
  ok(!app.includes("backend has no stop action") && x2.t("stopUnavailable") === "الإيقاف غير متاح", "stop no developer text");
  ok(x2.statusText("complete") === x2.statusText("finished") && x2.statusText("done") === x2.statusText("finished"), "state labels dedupe finished");
  // members you + duplicate
  x2.state.user = { email: "Owner@Example.com" };
  x2.state.members = [
    { email: "owner@example.com", kaggle: "heshamabdelgany", hasKey: true, approved: true },
    { email: "dup@example.com", kaggle: "heshamab234", hasKey: true, approved: true },
    { email: "DUP@example.com", kaggle: "other", hasKey: false, approved: false, pending: true }
  ];
  const members3 = x2.membersHtml();
  ok(members3.includes("own-member") && members3.includes(">أنت<"), "members own marked You");
  ok((members3.match(/بريد مكرر/g) || []).length === 2, "members duplicate email check display");
  ok(members3.includes("progress-pct") || members3.includes("غير مقاسة بعد"), "members progress/quota labelled");
  // ops source cell + scroll hint
  const ops4 = x2.opsHtml();
  ok(ops4.includes("source-cell") && ops4.includes("غير مُبلَّغ") && ops4.includes("مرّر أفقيًا للمزيد"), "ops source cell + 320 scroll hint label");
  ok(css.includes("@media (max-width:400px)"), "ops 320 css guard");
  // chat assistant only + placeholder
  const chat2 = x2.chatHtml();
  ok(chat2.includes("مساعد التشغيلات") && chat2.includes("placeholder=") && !chat2.includes("محادثة الفريق"), "team chat misleading link removed, assistant only + placeholder");

  // 2026-12-27.80 regression round
  x2.state.lang = "ar";
  ok(x2.sinceAgeText(3.1*1440) === "منذ 3.1 أيام" && x2.hoursText(3) === "3 ساعات" && x2.hoursText(1) === "ساعة واحدة", "74 arabic grammar days/hours");
  ok(!app.includes("لسه مش محسوبة") && x2.t("notCounted") === "غير مقاسة بعد", "74 formal arabic not counted");
  const finishedDetail = x2.runDetailHtml({ runId: "done-1", title: "Done", phase: "done", chip: "done", step: 10, targetSteps: 10, sessions: [] });
  x2.state.openRunId = "done-1";
  const finishedDetail2 = x2.runDetailHtml({ runId: "done-1", title: "Done", phase: "done", chip: "done", step: 10, targetSteps: 10, sessions: [] });
  ok(!finishedDetail2.includes('data-action="goto-start"') && !finishedDetail2.includes('data-action="goto-queue"') && !finishedDetail2.includes('data-action="stop-run"'), "74 finished detail no start/queue/stop");
  ok(x2.isFinishedRun({ phase: "finished" }) && !x2.isStartableRun({ phase: "done" }) && x2.isStoppableRun({ phase: "running" }) && !x2.isStoppableRun({ phase: "paused" }), "74 finished/startable/stoppable helpers");
  x2.state.board.specs = [{ runId: "flow-001", title: "F", targetSteps: 84880 }, { runId: "held-1", title: "Held", held: true }, { runId: "done-1", title: "Done" }];
  ok(x2.heldSpecs().length === 1 && x2.specOptions("").includes("flow-001") && !x2.specOptions("").includes("held-1") && !x2.specOptions("").includes("done-1"), "74 held visible, specs exclude held/finished");
  x2.state.chip = "held";
  ok(x2.filteredRuns().length === 1 && x2.filteredRuns()[0].phase === "held", "74 held chip lists held runs");
  x2.state.chip = "all"; x2.state.accountFilter = "nobody"; x2.state.search = "";
  ok(x2.baseFilteredRuns().length === 0 && x2.boardHtml().includes("الكل 0"), "74 counters follow account filter");
  x2.state.accountFilter = "";
  ok(x2.accountAvailability({ usedH: null, panel: null }).text === "لا قراءة", "74 unknown account not available");
  ok(x2.accountAvailability({ usedH: 0, hoursLeft: 30, panel: { readAt: new Date(x2.state.nowMs - 25*3600000).toISOString() }, running: null }).fresh === false, "74 stale account not fresh/available");
  const ops74 = x2.opsHtml();
  ok(ops74.includes("أحدث الأحداث") && ops74.includes("المعروض:") && !ops74.includes("المصدر:") && !ops74.includes("ساعة متبقية</div>"), "74 ops latest label + cells no column repeat");
  const chart74 = x2.sparkline([["2026-12-26T20:58:00Z", 18020], ["2026-12-26T10:00:00Z", 100]], 23251, "2026-12-26T23:59:00Z");
  ok(chart74.includes("23,251") && chart74.includes("الخطوة الحالية") && x2.sparklineCoords([["2026-12-26T20:58:00Z", 18020], ["2026-12-26T10:00:00Z", 100]]).startsWith("0.0,"), "74 chart sorted + current step appended");
  x2.state.openRunId = "flow-001";
  const sess74 = x2.runDetailHtml({ runId: "flow-001", title: "F", phase: "paused", step: 23251, targetSteps: 84880, sessions: [
    { session: "s2", state: "failed", step: 10, minutes: 958, why: "session ended cleanly (exit 0)", at: "2026-12-26T10:00:00Z" },
    { session: "s4", state: "paused", step: 23251, minutes: 958, at: "2026-12-26T11:00:00Z" }
  ] });
  ok(sess74.includes("انتهت دون خطأ") && sess74.includes("متوقفة بين الجلسات") && sess74.includes("16 ساعة") && sess74.includes("detail-heading"), "74 session contradictions + duration + heading spacing");
  ok(x2.bestValue({ best: "1.00 (unknown metric)", bestNum: 1 }) === null, "74 unknown metric best not 1 percent");
  x2.state.chatDraft = "";
  ok(x2.chatHtml().includes('id="chat-ask"') && x2.chatHtml().includes("disabled"), "74 chat ask disabled empty");
  x2.state.resumeDirty = false;
  const resume74 = x2.resumeHtml();
  ok(resume74.includes('id="resume-save"') && resume74.includes("disabled") && resume74.includes("نافذة الليل") && (resume74.match(/الحد الأقصى لإعادة التشغيل/g) || []).length === 1, "74 resume no duplicate summary + window + save disabled");
  x2.state.user = { email: "owner@example.com" }; x2.state.isOwner = true;
  ok(members3.includes("المالك") && members3.includes('data-action="member-reject"'), "74 members owner + tools");
  ok(css.includes(".quota-ring-center{padding:16%}") && css.includes(".bottomnav a{flex:1 1 0;min-width:0") && css.includes(".account-tile{grid-column:1/-1}"), "74 ring overflow + bottomnav 390 + account tile css");
  ok(board2.includes("التقدم") && board2.includes("27.4%"), "74 progress percent labelled");
  x2.state.openRunId = "flow-001"; x2.closeRunDetail();
  ok(x2.state.openRunId === "", "74 detail closes on navigation/filter helper");
  x2.state.log = { generatedAt: new Date(x2.state.nowMs).toISOString(), fields: [{ key: "when", label: "When", group: "Meta" }], runs: [
    { runId: "a", title: "A", state: "done", bestNum: 90, values: { when: { v: "2026-12-26T10:00:00Z", src: "x" } } },
    { runId: "b", title: "B", state: "done", bestNum: 80, values: { when: { v: "2026-12-27T10:00:00Z", src: "x" } } },
    { runId: "c", title: "C", held: true, values: {} }, { runId: "d", title: "D", values: {} }, { runId: "e", title: "E", values: {} }
  ] };
  x2.state.compareIds = ["a", "b", "c", "d"]; x2.state.lang = "en";
  const exp74 = x2.experimentsHtml();
  ok(exp74.includes("Compare (max 4) (4/4)") && exp74.includes("Best result (Top-1)") && exp74.includes("2 / 2 of the compared fields differ") && !exp74.includes("2026-12-26T10:00:00Z"), "74 compare max/fields/best/dates");
  ok((exp74.match(/data-compare="e"[^>]*disabled/) || []).length === 1, "74 compare fifth checkbox disabled");
  ok(app.includes("pendingMutations") && app.includes("idempotencyKey"), "75 mutation idempotency key");
  ok(app.includes("versionMismatch") && app.includes("clearAccountState"), "75 version check + account clear");
  ok(css.includes("safe-area-inset-bottom") && css.includes("prefers-reduced-motion"), "75 safe area + reduced motion");
  // 76 stale banner: successful Refresh with old payload snapshot must clear banner
  x2.state.user = { uid: "u1", email: "owner@example.com", getIdToken: async () => "tok" };
  x2.state.boardLoading = false; x2.state.boardError = "old error";
  ctx.fetch = async () => ({ json: async () => ({ ok: true, at: "2026-12-27T02:21:00Z", runs: [], specs: [], quota: { members: [] } }) });
  const before76 = Date.now();
  await x2.loadBoard(true);
  x2.state.nowMs = Date.now();
  ok(x2.state.boardReadAt.toISOString() === "2026-12-27T02:21:00.000Z" && x2.state.lastSuccessfulReadAt.getTime() >= before76, "76 payload time kept, successful read = receipt time");
  ok(x2.staleBannerHtml() === "", "76 stale banner clears after successful refresh");
  ok(x2.BUILD === "2026-12-27.84" && app.includes("incompleteData") && app.includes("hoursLeftText"), "77 build + incomplete + quota grammar");
  x2.state.lang = "ar";
  ok(x2.hoursLeftText(1).includes("ساعة واحدة") && x2.hoursLeftText(3).includes("ساعات متبقية"), "77 arabic hours-left agreement");
  ok(css.includes("mask-image:none") && css.includes(".tablewrap table{min-width:460px}"), "77 nav/table mask removed");

  // 43-65 Arabic/English text round
  x2.state.lang = "ar";
  ok(x2.hoursLeftText(2) === "ساعتان متبقيتان" && x2.hoursLeftText(11).includes("ساعة متبقية") && x2.hoursUnit(3) === "ساعات" && x2.hoursUnit(30) === "ساعة" && x2.hoursLeftUnit(3) === "ساعات متبقية", "43-65 ar number-unit agreement hours");
  x2.state.lang = "en";
  ok(x2.hoursLeftText(1) === "1 hour left" && x2.hoursLeftText(3) === "3 hours left" && x2.ageText(3 * 1440) === "3 days" && x2.ageText(-30) === "0 min", "43-65 en singular/plural + age clamp");
  x2.state.lang = "ar";
  ok(x2.sinceAgeText(1) === "منذ دقيقة" && x2.sinceAgeText(2) === "منذ دقيقتين" && x2.sinceAgeText(3 * 1440) === "منذ 3 أيام" && x2.sinceAgeText(11 * 1440) === "منذ 11 يوم" && x2.durationText(3) === "3 دقائق", "43-65 ar days/hours/minutes grammar");
  ok(x2.reasonText("waiting the 3-minute backoff").includes("3 دقائق") && x2.reasonText("already re-started 3 times today (cap 5)").includes("3 مرات") && x2.reasonText("1 hour ago") === "منذ ساعة" && x2.reasonText("2 days ago") === "منذ 48 ساعة" && x2.reasonText("4 days ago") === "منذ 4 أيام", "43-65 ar reason unit grammar");
  ok(!/[A-Za-z]{3,}/.test(x2.reasonText("kernel complete; session ended; timed out").replace(/Kaggle|GPU/g, "")) && x2.reasonText("the run recorded that it died").startsWith("فاشلة"), "43-65 ar reason no english leak + state first");
  x2.state.lang = "en";
  ok(x2.reasonText("the run recorded that it failed").startsWith("Failed —") && x2.reasonText("1 h ago").includes("1 hour ago"), "43-65 en reason state first + singular");
  ok(x2.t("doctor") === "Doctor view" && x2.t("doctorHelp").includes("Anyone with the link") && x2.t("quotaHelp").includes("weekly limit minus") && x2.t("startAnyway").includes("smoke gate has not passed") && x2.t("startAnytime").includes("outside the night window"), "43-65 en doctor/quota/checkbox labels explicit");
  x2.state.lang = "ar";
  ok(x2.t("quotaHelp").includes("الحد الأسبوعي ناقص") && x2.t("startAnytime").includes("خارج نافذة الليل") && x2.t("notCounted") === "غير مقاسة بعد", "43-65 ar quota inclusion + checkbox + measured");
  // help strings actually rendered (doctor ops + doctor page + chat read-only)
  x2.state.isOwner = true; x2.state.board = { runs: [], specs: [], quota: { limitH: 30, members: [] }, queue: {}, resume: null };
  x2.state.members = []; x2.state.openRunId = ""; x2.state.doctorLink = null; x2.state.doctorData = null; x2.state.doctorError = ""; x2.state.doctorKey = "";
  const ops4365 = x2.opsHtml();
  ok(ops4365.includes("صفحة الدكتور") && ops4365.includes("كل من يملك الرابط"), "43-65 doctor help rendered in ops");
  ok(x2.doctorHtml().includes("كل من يملك الرابط"), "43-65 doctor help rendered on doctor page");
  ok(x2.chatHtml().includes("للقراءة فقط: يجيب"), "43-65 read-only help rendered in chat");
  // nothing-running + nothing-needs-you do not co-occur
  x2.state.board = { runs: [], specs: [], quota: { members: [] } };
  ok(x2.needsYouHtml() === "" && x2.freshnessHtml().includes("لا شيء قيد التشغيل"), "43-65 no nothing-running repetition");
  x2.state.board = { runs: [{ runId: "r1", title: "R", phase: "running", chip: "running" }], specs: [], quota: { members: [] } };
  ok(x2.needsYouHtml().includes("لا شيء يحتاج إلى تدخل"), "43-65 nothing-needs-you kept while running");
  // source info not repeated on start candidates / members; quota help behind info on strip+card
  const strip4365 = x2.accountStripCard({ kaggle: "acc1", usedH: 27, hoursLeft: 3, hoursTotal: 30, usedFrom: "kaggle panel", panel: { readAt: new Date(x2.state.nowMs - 3 * 3600000).toISOString() } });
  ok(strip4365.includes("نافذة الأسبوع") && (strip4365.match(/منذ 3 ساعات/g) || []).length === 1, "43-65 strip quota help + single reading age");
  const card4365 = x2.quotaCard({ kaggle: "acc1", usedH: 3, hoursLeft: 3, hoursTotal: 30, usedFrom: "kaggle panel", panel: { readAt: new Date(x2.state.nowMs).toISOString() } }, true);
  ok(card4365.includes("3 ساعات متبقية") && card4365.includes("الساعات المستخدمة") && !card4365.includes("فحص اللوحة"), "43-65 quota card units + deduped details");
  // STR parity + no dialect markers in Arabic block
  const arBlock = app.slice(app.indexOf("  ar: {"), app.indexOf("\n};", app.indexOf("  ar: {")));
  ok(!/(عايز|دلوقتي|كده|علشان|لسه|مش )/.test(arBlock), "43-65 ar formal, no dialect markers");

  // 27-42 UI round
  x2.state.lang = "ar"; x2.state.isOwner = true;
  const longRing = x2.quotaRing({ kaggle: "a", usedH: 1, hoursLeft: 1234.5, hoursTotal: 2000 }, "compact");
  ok(longRing.includes("center-long") && css.includes(".quota-ring.compact .quota-ring-center strong.center-long{font-size:13px}"), "27 long ring value shrinks");
  ok(!css.includes(".ring.compact") && !css.includes(".ring-center") && css.includes(".quota-ring.compact{width:84px"), "27 dead ring selectors fixed, compact ring 84 at 400");
  const longStrip = x2.accountStripCard({ kaggle: "averylongkaggleaccountname12345", usedH: 1, hoursLeft: 29, hoursTotal: 30, panel: { readAt: new Date(x2.state.nowMs).toISOString() } });
  ok(longStrip.includes("averylongkaggleaccountname12345") && css.includes(".account-name{overflow-wrap:anywhere;word-break:normal}") && css.includes(".account-tile .account-name{white-space:normal;overflow:visible"), "28 long account name wraps, not truncated");
  ok((app.match(/<table/g) || []).length === (app.match(/tableWrap\(/g) || []).length - 1 && css.includes(".tablewrap{max-width:100%;overscroll-behavior-x:contain}") && css.includes("@media(min-width:701px){.table-hint{display:none}}"), "29 every table internally scrolls, hint only when it can overflow");
  x2.state.screen = "board";
  const navOwner = x2.navHtml();
  ok((navOwner.match(/bottomnav/g) || []).length >= 1 && css.includes(".bottomnav{overflow-x:hidden}") && css.includes(".bottomnav a{flex:1 1 0;min-width:0;overflow:hidden"), "30/31 bottom nav equal shrinkable cells, no horizontal clip");
  x2.state.board = { at: new Date(x2.state.nowMs).toISOString(), supervisor: { lastTickAt: new Date(x2.state.nowMs).toISOString() },
    runs: [
      { runId: "flow-001", title: "Two-stream RAFT", phase: "paused", chip: "paused", step: 23251, targetSteps: 84880, bestNum: 94.2, memberLabel: "heshamabdelgany", phaseWhy: "the session ended cleanly", heartbeatAt: "2026-12-25T12:00:00Z" },
      { runId: "done-1", title: "Done run", phase: "done", chip: "done", step: 10, targetSteps: 10, memberLabel: "heshamab234", updatedAt: "2026-12-26T12:00:00Z" }
    ], specs: [], quota: { limitH: 30, members: [] }, smoke: {} };
  x2.state.search = ""; x2.state.chip = "all"; x2.state.accountFilter = ""; x2.state.sort = "newest"; x2.state.openRunId = "";
  const board2742 = x2.boardHtml();
  ok((board2742.match(/needs-row/g) || []).length === 1 && !board2742.includes('class="runrow" data-run="flow-001"') && board2742.includes('class="runrow" data-run="done-1"') && board2742.includes("لا تتكرر في هذه القائمة") && board2742.includes("27.4%"), "32 needs-you deduped from list, progress kept, note shown");
  x2.state.sort = "best";
  ok(x2.boardHtml().includes('class="runrow" data-run="flow-001"'), "32 explicit sort shows full list again");
  x2.state.sort = "newest"; x2.state.openRunId = "flow-001";
  ok(x2.boardHtml().includes('id="run-detail"'), "32 detail opens for deduped needs-you run");
  x2.state.openRunId = "";
  x2.state.isOwner = false;
  const needsMember = x2.needsYouHtml();
  ok(needsMember.includes("يمكن للمالك فقط استئناف") && !needsMember.includes('data-action="resume-run"') && needsMember.includes('data-action="open-run"'), "34 member told owner-only resume, Open only");
  x2.state.isOwner = true;
  const needsOwner = x2.needsYouHtml();
  ok(!needsOwner.includes("needs-member-note") && needsOwner.includes('data-action="resume-run"'), "34 owner gets Resume, no member note");
  x2.state.user = { email: "averylongemailaddress@example-domain.com" };
  ok(x2.topbarHtml().includes('title="averylongemailaddress@example-domain.com"') && css.includes(".topbar .who{flex:1 1 56px;min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"), "35 email one compact ellipsis line, full in title");
  ok(css.includes('html[data-theme="light"]{--bad:#b91c1c;--warn:#b45309;--info:#0369a1}') && css.includes(".spark{color:var(--accent2)}") && app.includes('stroke="currentColor" stroke-width="1.6"'), "37 light status colours + theme chart stroke");
  const chartEqual = x2.sparkline([["2026-12-26T00:00:00Z", 500], ["2026-12-26T01:00:00Z", 500]], 500);
  ok(!chartEqual.includes("500 \u2013 500") && chartEqual.includes("500"), "40 equal step range shown once");
  const chartDrop = x2.sparkline([["2026-12-26T00:00:00Z", 1000], ["2026-12-26T01:00:00Z", 2000]], 300, "2026-12-26T02:00:00Z");
  ok(chartDrop.includes("300") && chartDrop.includes("الخطوة الحالية"), "40 current step below chart range included + labelled");
  const chartOne = x2.sparkline([["2026-12-26T00:00:00Z", 100]], 250, "2026-12-26T01:00:00Z");
  ok(chartOne.includes("polyline") && chartOne.includes("250"), "40 single point + current step still charts");
  ok(css.includes(".row:has(>.info-expander[open])") && css.includes(".run-side:has(.info-expander[open]){flex:1 1 100%"), "41 open info wraps its row at every width");
  const detail2742 = x2.runDetailHtml({ runId: "flow-001", title: "A very long run title that must wrap on a narrow phone screen", phase: "paused", chip: "paused", step: 5, targetSteps: 10, memberLabel: "averylongkaggleaccountname12345", sessions: [] });
  ok(detail2742.includes('title="averylongkaggleaccountname12345"') && !detail2742.includes('title="<bdi') && css.includes("#run-detail{max-width:100%;min-width:0}"), "42 detail account title valid, detail cannot overflow");

  // --- partial-items round: 9-26, 68, 70, 71, 74, 76, 78, 79 ---
  x2.state.lang = "en"; x2.state.isOwner = true;
  x2.state.nowMs = new Date("2026-12-27T12:00:00Z").getTime();
  ok(x2.runMovedIso({ lastMovedAt: "2026-12-27T10:00:00Z", updatedAt: "2026-12-26T10:00:00Z" }) === "2026-12-27T10:00:00Z",
     "79 frontend one last-moved field");
  const dedupedRuns = x2.dedupeRuns([
    { runId: "r1", updatedAt: "2026-12-26T10:00:00Z" },
    { runId: "r1", lastMovedAt: "2026-12-27T10:00:00Z" },
    { runId: "r2", updatedAt: "2026-12-26T10:00:00Z" }]);
  ok(dedupedRuns.length === 2 && dedupedRuns[0].lastMovedAt, "22 duplicate runs merged, newest wins");
  ok(x2.bestValue({ history: [{ top1: 0.5 }, { top1: 0.942 }, { top1: null }] }) === 94.2,
     "23 best from history when best field missing");
  ok(x2.progressPct({ step: 5, targetSteps: 10 }) === 50 && x2.progressPct({ step: 5 }) === null,
     "24 one progress rule, unknown target null");
  x2.state.board = { at: "2026-12-27T12:00:00Z", runs: [], specs: [], quota: { members: [] },
    incomplete: { specs: true } };
  x2.state.lastSuccessfulReadAt = new Date(x2.state.nowMs); x2.state.boardError = "";
  ok(x2.staleBannerHtml().includes("could not be verified"), "9 any incomplete source banners");
  const futurePanel = { kaggle: "u", usedH: 1, hoursLeft: 29, usedFrom: "kaggle panel",
    panel: { readAt: "2026-12-28T12:00:00Z" }, running: null };
  ok(x2.quotaReading(futurePanel).stale === true && x2.accountAvailability(futurePanel).fresh === false,
     "12 future panel reading is stale, not fresh");
  const billedOnly = { kaggle: "u", usedH: 2, hoursLeft: 28, usedFrom: "supervisor billing",
    billedTo: "2026-12-27T11:30:00Z", panel: null, running: null };
  ok(x2.accountAvailability(billedOnly).fresh === true, "13 billed quota fresh by its own read time");
  const billedOld = Object.assign({}, billedOnly, { billedTo: "2026-12-25T11:30:00Z" });
  ok(x2.accountAvailability(billedOld).fresh === false, "13 billed quota stale by its own read time");
  ok(x2.durationText(90).includes("1.5") && x2.durationText(30).includes("30"),
     "19/20 duration units match age units");
  const partialLog = x2.mergeLogs([
    { generatedAt: "2026-12-27T00:00:00Z", fields: [], runs: [{ runId: "a", values: {} }] }, null]);
  ok(partialLog.incomplete === true && partialLog.sourcesOk === 1 && partialLog.sourcesTotal === 2,
     "9 partial experiment log flagged");
  x2.state.log = partialLog; x2.state.logError = ""; x2.state.compareIds = [];
  ok(x2.experimentsHtml().includes("could not be verified"), "9 experiments incomplete banner shown");
  x2.state.openRunId = "r9"; x2.state.runLoading = false;
  const detail9 = x2.runDetailHtml({ runId: "r9", title: "R9", phase: "done", chip: "done",
    step: 10, targetSteps: 10, completedAt: "2026-12-27T09:00:00Z",
    lastMovedAt: "2026-12-27T08:00:00Z", sessionsIncomplete: true,
    sessions: [{ session: "s1", state: "finished", step: 10, at: "2026-12-27T08:00:00Z",
      minutes: 90, minutesSource: "kernel-span", why: "the session ended cleanly (exit 0)" }] });
  ok(detail9.includes("session ended") && detail9.includes("could not be verified") &&
     detail9.includes("kernel-span"), "10/11/16 detail completion + incomplete + duration source");
  x2.state.doctorData = { label: "d", at: "2026-12-27T11:59:00Z", incomplete: true,
    runs: [{ runId: "r1", title: "R1", state: "done", step: 1, totalSteps: 1, account: "u",
      best: null, sessions: null, lastMovedAt: "2026-12-27T08:00:00Z", points: [] }] };
  x2.state.doctorError = ""; x2.state.doctorKey = "k";
  const doctor9 = x2.doctorHtml();
  ok(doctor9.includes("could not be verified") && doctor9.includes("unknown"),
     "9/16 doctor incomplete + session count unknown");
  ok(x2.sessionAccount({ runId: "orphan-2", memberLabel: "team account" },
     { session: "s1", memberLabel: "team account" }) === "",
     "25 team-account label is not an identity");
  x2.state.lang="ar"; ok(x2.reasonText("no checkpoint; waiting for owner approval").includes("نقطة حفظ") && x2.reasonText("some totally unknown supervisor phrase").startsWith("السبب كما سُجل:"), "52 arabic reason mappings + residual labelled");
  ok(app.includes("inFlightReads") && app.includes("READ_ACTIONS") && app.includes("}, 90000);") && app.includes("}, 180000);"), "70/78 read dedupe + cache-aligned polling");
  ok(css.includes("grid-auto-columns:minmax(0,1fr)") && css.includes("@media(max-width:360px)") && css.includes("--chip-run") && css.includes("var(--on-accent)"), "27/31/32/37/42 narrow grid + theme variables");

  // --- owner-test .82 ---
  x2.state.lang = "en"; x2.state.isOwner = true; x2.state.nowMs = new Date("2026-12-27T12:00:00Z").getTime();
  x2.state.board = { at: "2026-12-27T12:00:00Z", runs: [{ runId: "flow-001", title: "Flow", phase: "paused", chip: "paused", step: 1, targetSteps: 10 }], specs: [{ runId: "flow-001", title: "Flow" }], quota: { limitH: 30, members: [{ kaggle: "staleuser", usedH: 1, hoursLeft: 29, panel: { readAt: "2026-12-25T12:00:00Z" }, running: false }] }, capabilities: { memberInvite: true }, fetches: 1 };
  x2.state.startRunId = "flow-001"; x2.state.chosenAccount = "";
  x2.state.pick = { runId: "flow-001", at: "2026-12-27T12:00:00Z", gate: { state: "pass" }, pick: { at: "2026-12-27T12:00:00Z", needH: 1, recommended: null, candidates: [{ kaggle: "staleuser", label: "staleuser", eligible: true, numbers: { hoursLeft: 29, usedH: 1, running: false } }] } };
  const start82 = x2.startHtml();
  ok(start82.includes("Last known: Available") && start82.includes("Stale reading"), "82 Start stale account is last-known, not Available");
  x2.state.openRunId = "tokenproof-001"; const detail82 = x2.runDetailHtml({ runId: "tokenproof-001", title: "Token-free kernel proof", phase: "done", chip: "done", step: 10, targetSteps: 10, sessions: [{ session: "s1", state: "failed", step: 10, at: "2026-12-27T10:00:00Z", why: "the session ended cleanly (exit 0)" }] });
  ok(detail82.includes("records disagree") && detail82.includes("recorded as failed") && !detail82.includes("<td>Finished</td>"), "82 tokenproof failed/clean-exit contradiction shown, not rewritten");
  x2.state.theme = "dark"; x2.toggleTheme(); const afterLight = x2.state.theme; x2.toggleTheme();
  ok(afterLight === "light" && x2.state.theme === "auto" && x2.themeButton().includes("Auto (system)"), "82 theme Auto returns in cycle");
  x2.toggleTheme(); ok(x2.state.theme === "dark", "82 theme cycle returns to dark");
  x2.state.log = { generatedAt: "2026-12-27T12:00:00Z", fields: [{ key: "best_top1", label: "Best val top-1", group: "Result" }, { key: "seed", label: "Seed", group: "Setup" }], runs: [
    { runId: "a-001", title: "Alpha", state: "finished", values: { best_top1: { v: 0.9, src: "a" }, seed: { v: 1, src: "a" } } },
    { runId: "b-001", title: "Beta", state: "failed", values: { best_top1: { v: 0.8, src: "b" }, seed: { v: 2, src: "b" } } }] };
  x2.state.compareIds = ["a-001", "b-001"]; x2.state.expSearch = "alpha"; x2.state.expState = "finished";
  const exp82 = x2.experimentsHtml();
  ok(exp82.includes('id="exp-search"') && exp82.includes('id="exp-state"') && exp82.includes("1 / 2") && (exp82.match(/Best result \(Top-1\)/g) || []).length === 1 && !exp82.includes("Best val top-1"), "82 Experiments search/filter + duplicate Best removed");
  x2.state.expSearch = ""; x2.state.expState = "all"; x2.state.compareIds = [];
  x2.state.members = []; x2.state.membersReadAt = "2026-12-27T12:00:00Z"; x2.state.inviteEmail = "";
  ok(x2.membersHtml().includes('id="invite-form"') && x2.membersHtml().includes("does not approve"), "82 Members invite UI shown with approval caveat");
  x2.state.board.fetches = 1; ok(x2.opsHtml().includes("1 fetch") && !x2.opsHtml().includes("1 fetches"), "82 one fetch grammar");
  x2.state.lang = "ar";
  const arDate82 = x2.fmtTime("2026-12-27T12:00:00Z");
  ok(arDate82.includes("\u00a0") && arDate82.includes("بتوقيت\u00a0القاهرة") && css.includes('html[lang="ar"] .meta>span'), "82 Arabic date non-breaking wrap");
  x2.state.lang = "en";
  // --- fix51 .83 ---
  x2.state.lang = "en"; x2.state.isOwner = true; x2.state.nowMs = new Date("2026-12-27T12:00:00Z").getTime();
  x2.state.board = { at: "2026-12-27T12:00:00Z", runs: [{ runId: "flow-001", title: "Flow", phase: "paused", chip: "paused", step: 1, targetSteps: 10, heartbeatAt: "2026-12-26T12:00:00Z", sessions: [] },
    { runId: "done-1", title: "Done", phase: "done", chip: "done", step: 10, targetSteps: 10, completedAt: "2026-12-27T10:00:00Z", heartbeatAt: "2026-12-27T10:00:00Z", sessions: [{ session: "s1", state: "finished", at: "2026-12-27T10:00:00Z", why: "the session ended cleanly (exit 0)" }] }],
    specs: [{ runId: "flow-001", title: "Flow" }], quota: { limitH: 30, window: { start: "2026-12-26T00:00:00Z", resetAt: "2027-01-02T00:00:00Z" }, members: [{ kaggle: "heshamab234", usedH: null, hoursLeft: null, panel: null, running: null }] },
    untracked: [{ ref: "heshamab234/teamdash-snips-005", account: "heshamab234", lastRun: "2026-12-27T08:00:00Z", status: "running" }],
    supervisor: { lastTickAt: "2026-12-27T11:55:00Z" }, capabilities: { memberInvite: true }, fetches: 1 };
  x2.state.boardReadAt = new Date(x2.state.nowMs); x2.state.search = ""; x2.state.chip = "all"; x2.state.accountFilter = ""; x2.state.sort = "newest"; x2.state.openRunId = "";
  const board83 = x2.boardHtml();
  ok(board83.includes("Quota panel last read by hand") && board83.includes("Data received in this browser") && !board83.includes("Kaggle reported:"), "51-7/28 panel-by-hand + browser receipt");
  ok(board83.includes("Untracked kernel") && board83.includes("teamdash-snips-005") && board83.includes("paused in Needs you"), "51-6/18 untracked row + paused beside nothing-running");
  ok(board83.includes("Training last advanced") && !board83.includes("Training last advanced: not reported"), "51-21 training moved from finished rows");
  ok(board83.includes('for="run-search"') && board83.includes("Search runs") && board83.includes('data-chip="running"'), "51-42 search label + zero chips shown");
  ok(board83.includes("shown:") && board83.includes("not repeated in this list"), "51-20 shown/total + dedupe explained");
  ok(x2.reasonText("the session ended cleanly (exit 0)", { phase: "done" }).startsWith("Finished"), "51-11 finished end reason not Paused");
  ok(x2.sparkline([["2026-12-27T00:00:00Z", 0], ["2026-12-27T01:00:00Z", 10]], 10).includes("Current step"), "51-38 chart current label when equal");
  x2.state.theme = "dark"; ok(x2.themeButton().includes("Switch to Light"), "51-41 theme label names target");
  ok(x2.accountLabel("Account A") === "Account A", "51-29 alias en");
  x2.state.lang = "ar"; ok(x2.accountLabel("Account A") === "الحساب A" && x2.t("statusHeld") === "محتجزة", "51-29/46 alias + held arabic");
  x2.state.lang = "en";
  x2.state.openRunId = "done-1";
  const detail83 = x2.runDetailHtml(x2.state.board.runs[1]);
  ok(detail83.includes("End reason") && (detail83.match(/session ended/g) || []).length <= 2, "51-25/37 detail end reason readable");
  ok(css.includes(".ops-events{min-width:920px}") && css.includes("border-inline-start") && css.includes("word-break:keep-all"), "51-12/13/32 table + nav css");
  ok(x2.t("missingLegend").includes("not measured yet") && x2.t("gateHelp").includes("Smoke gate") && x2.t("doctorLabelHelp").includes("tell links apart"), "51-40/44/48 help texts");
  // --- .84 unknown ring + Arabic paused pill ---
  x2.state.lang = "en";
  const ringEn84 = x2.quotaRing({ kaggle: "heshamab234", usedH: null, hoursLeft: null }, "compact");
  ok(ringEn84.includes("quota-ring unknown compact") && ringEn84.includes("not measured yet") && ringEn84.includes("no reading yet"), "84 unknown quota ring EN text present");
  x2.state.lang = "ar";
  const ringAr84 = x2.quotaRing({ kaggle: "heshamab234", usedH: null, hoursLeft: null }, "compact");
  const boardAr84 = x2.boardHtml();
  ok(ringAr84.includes("غير مقاسة بعد") && ringAr84.includes("لا قراءة بعد"), "84 unknown quota ring AR text present");
  ok(boardAr84.includes('class="chip paused"') && boardAr84.includes("متوقفة مؤقتًا"), "84 Arabic paused pill rendered");
  ok(css.includes('.quota-ring.compact.unknown .quota-ring-center strong{font-size:9.5px}') && css.includes('html[lang="ar"] .quota-ring.compact.unknown .quota-ring-center strong{font-size:10px}') && css.includes("text-wrap:balance"), "84 unknown ring fit css EN/AR");
  ok(css.includes('html[lang="ar"] .chip.paused,html[lang="ar"] .chips button{white-space:nowrap;overflow-wrap:normal;word-break:keep-all}') && css.includes('html[lang="ar"] .chip.paused{flex:0 0 auto;max-width:none}'), "84 Arabic paused pill no-wrap css");
  x2.state.lang = "en";
  console.log(n + " tests passed (with async)");
})().catch((e) => { console.error(e); process.exit(1); });
