const fs = require("fs"), assert = require("assert"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const ep = fs.readFileSync(path.join(root, "backend/endpoint.gs"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; console.log("ok -", m); };

const el = () => ({ innerHTML: "", dataset: {}, style: {}, addEventListener() {}, querySelectorAll: () => [], focus() {} });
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
vm.runInContext(app + "\n;globalThis.__x={state,statusText,phaseText,accountLabel,nightText,dedupedSpecs,resumeCandidates,quotaRing,runRow,resumeHtml,chatHtml};", ctx);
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
