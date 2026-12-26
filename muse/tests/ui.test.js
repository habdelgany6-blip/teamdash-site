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
vm.runInContext(app + "\n;globalThis.__x={state,statusText,phaseText,accountLabel,nightText,dedupedSpecs,resumeCandidates,quotaRing,runRow,resumeHtml,chatHtml,mergeLogs,armStart,disarmStart,disarmSmoke,doSmoke,loadMembers,snapshotInputs,restoreInputs,openRun,ARM_MS};", ctx);
const x = ctx.__x;

ok(x.statusText("paused") === "متوقفة مؤقتًا", "ar status paused");
ok(x.phaseText({ phase: "paused", phaseLabel: "paused between sessions" }) === "متوقفة مؤقتًا", "ar phase ignores english label");
ok(x.statusText("running") === "شغالة" && x.statusText("failed") === "فشلت", "ar statuses");
ok(x.accountLabel("unassigned") === "غير مُسند" && x.accountLabel("") === "غير مُسند", "ar unassigned");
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
ok(resume.includes("المرشحات") && resume.includes("flow-001") && resume.includes("متوقفة مؤقتًا"), "resume screen shows candidate ar");

const ring = x.quotaRing({ kaggle: "heshamabdelgany", measured: false, usedH: 26.43, hoursLeft: 3.57, hoursTotal: 30 }, false);
ok(ring.includes("quota-ring") && ring.includes("<svg") && ring.includes("<circle"), "quota ring circular svg");
const ringUnknown = x.quotaRing({ kaggle: "heshamab234", measured: false, usedH: null, hoursTotal: 30 }, true);
ok(ringUnknown.includes("quota-ring unknown") && ringUnknown.includes("غير محسوب"), "quota ring unknown visible");
ok(app.includes('quotaRing(q, "compact")'), "members quota ring not just bar");

const row = x.runRow({ runId: "flow-001", title: "T", phase: "paused", step: 999999, targetSteps: 84880, memberLabel: "unassigned" });
ok(row.includes('width:100.0%') && row.includes("غير مُسند"), "progress clamped + ar unassigned");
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
  console.log(n + " tests passed (with async)");
})().catch((e) => { console.error(e); process.exit(1); });
