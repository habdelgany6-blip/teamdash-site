const fs = require("fs"), assert = require("assert"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "backend/endpoint.gs"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; console.log("ok -", m); };
const cache = new Map(), commits = [];
const ctx = {
  console,
  CacheService: { getScriptCache: () => ({
    get: k => cache.has(k) ? cache.get(k) : null,
    put: (k, v) => cache.set(k, String(v)),
    remove: k => cache.delete(k)
  })},
  PropertiesService: { getScriptProperties: () => ({
    getProperty: k => k === "OWNER_EMAIL" ? "owner@example.com" : null,
    setProperty: () => {}
  })},
  Utilities: {
    DigestAlgorithm: { SHA_256: "SHA_256" }, Charset: { UTF_8: "UTF_8" },
    computeDigest: (a, s) => Array.from(crypto.createHash("sha256").update(String(s)).digest()).map(b => b > 127 ? b - 256 : b),
    getUuid: () => crypto.randomUUID(),
    base64Encode: s => Buffer.from(String(s)).toString("base64"),
    formatDate: () => ""
  },
  Session: { getScriptTimeZone: () => "Africa/Cairo" },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
  UrlFetchApp: { fetch: () => { throw new Error("network disabled in tests"); } },
  ContentService: { MimeType: { JSON: "JSON" },
    createTextOutput: t => ({ text: t, setMimeType() { return this; } }) }
};
vm.createContext(ctx);
vm.runInContext(src, ctx);
ctx.runSpec = id => id === "flow-001" ? { runId: id } : null;
ctx.hfCommit = (p, text, summary) => { commits.push({ p, text, summary }); return 200; };
ctx.hfJson = () => null;

ok(ctx.capabilitiesView().stop === true, "capabilities.stop true");
const deduped = ctx.dedupeSpecs([
  { runId: "flow-001", held: true }, { runId: "flow-001", title: "Flow", targetSteps: 10 },
  { runId: "x-1" }, { runId: "x-1", held: true }
]);
ok(deduped.length === 2 && deduped[0].title === "Flow", "specs deduped, best row wins");
const board = ctx.normalizeBoardPayload({ specs: deduped.concat(deduped) });
ok(board.capabilities.stop === true && board.specs.length === 2, "board payload normalized");

ok(ctx.stopRequest({ runId: "flow-001" }, "member@example.com").ok === false, "stoprequest owner-only");
ok(ctx.stopRequest({ runId: "../etc" }, "owner@example.com").ok === false, "stoprequest rejects bad runId");
const prep = ctx.stopRequest({ runId: "flow-001" }, "owner@example.com");
ok(prep.ok && prep.confirmRequired && prep.confirmToken, "stop step 1 issues confirm token");
ok(commits.length === 0, "stop step 1 writes nothing");
ok(ctx.stopRequest({ runId: "flow-001", confirmToken: "wrong" }, "owner@example.com").ok === false, "wrong confirm token rejected");
ok(commits.length === 0, "wrong confirm writes nothing");
const prep2 = ctx.stopRequest({ runId: "flow-001" }, "owner@example.com");
const done = ctx.stopRequest({ runId: "flow-001", confirmToken: prep2.confirmToken }, "owner@example.com");
ok(done.ok && done.stopRequested === true, "stop step 2 confirms");
ok(commits.length === 1 && commits[0].p === "runs/flow-001/stoprequest.json", "stoprequest recorded");
ok(!commits[0].summary.includes("@") && !commits[0].text.includes("owner@example.com"), "no owner email in stop record");
ok(ctx.stopRequest({ runId: "flow-001", confirmToken: prep2.confirmToken }, "owner@example.com").ok === false, "confirm token one-time");
const join = ctx.joinStatus("owner@example.com");
ok(join.owner === true && "kaggle" in join && join.capabilities.stop === true, "joinstatus owner/kaggle/capabilities");

// --- backend fixes round ---
ok(ctx.dedupeSpecs([{ runId: "held-1", held: true }]).length === 0, "held-only spec excluded from picker");
ok(ctx.planNoneOf({ runId: "gpuprobe-1" }) === true && ctx.planNoneOf({ runId: "flow-001", targetSteps: 10 }) === false,
   "probe plan-none flag");
const sess = ctx.sessionRow({ session: "s1", state: "paused", at: "2026-12-26T10:30:00Z",
  kernel_start: "2026-12-26T10:00:00Z" }, { member: "m@example.com", isLatest: true, exitCode: 0 });
ok(sess.member === "m@example.com" && sess.minutes === 30 && sess.exitCode === 0,
   "session filled from run (member/minutes/exit)");
const ph = ctx.phaseOf({ recordState: "failed", heartbeatAt: "2026-12-26T10:00:00Z",
  exitCode: 137, kernelEnd: "2026-12-26T10:05:00Z", nowMs: Date.parse("2026-12-26T11:00:00Z") });
ok(ph.phase === "failed" && ph.why.includes("exit 137") && ph.why.includes("kernel ended"),
   "reason carries exit code and kernel end");
const getKey = JSON.parse(ctx.doGet({ parameter: { k: "secret" } }).text);
ok(getKey.ok === false, "doGet rejects doctor key in URL");
const getVer = JSON.parse(ctx.doGet({ parameter: {} }).text);
ok(getVer.ok === true && getVer.build && getVer.fetchesNote.includes("loader"),
   "doGet version only, fetch counter notes loader");
// quota: unknown pct is null, hoursLeft clamped, stale panel flagged
ctx.memberTokens = () => [{ email: "m@example.com", username: "muser" }];
ctx.hfJson = path => path === "notify/kaggle-quota.json"
  ? { at: "2026-12-20T00:00:00Z", members: { muser: { usedH: 35, readAt: new Date().toISOString() } } } : {};
let qv = ctx.quotaView([], { nowMs: Date.now() });
ok(qv.members[0].hoursLeft === 0, "hoursLeft clamped at 0");
ctx.hfJson = () => ({});
qv = ctx.quotaView([], { nowMs: Date.now() });
ok(qv.members[0].pct === null && qv.members[0].hoursLeft === null, "unknown quota pct/hoursLeft null, not 0");
// picker: unknown hours blocks a long run, not a short one
ctx.accountFacts = () => [{ email: "m@example.com", kaggle: "muser", usedH: null, usedFrom: null,
  hoursLeft: null, measured: false, billedH: null, panelReadAt: null, running: null, level: 0,
  rate: { stepsPerMin: 10, sampleCount: 3 } }];
const longPick = ctx.pickAccounts({ runId: "flow-001", targetSteps: 10000 }, [], { nowMs: Date.now() });
ok(longPick.candidates[0].eligible === false &&
   longPick.candidates[0].blockers.join(" ").includes("unknown"), "picker blocks unknown quota for long run");
const shortPick = ctx.pickAccounts({ runId: "flow-001", targetSteps: 100 }, [], { nowMs: Date.now() });
ok(shortPick.candidates[0].eligible === true, "picker allows unknown quota for short run");
// poll: no last.json fetch
const polledPaths = [];
ctx.hfJson = path => { polledPaths.push(path); return path === "notify/runs.json"
  ? { "flow-001": { member: "m@example.com", phase: "running", step: 42,
      recordAt: "2026-12-26T10:00:00Z", dispatchedAt: "2026-12-26T09:00:00Z" } } : null; };
ctx.hfModelJson = () => null;
ctx.memberToken = () => null;
ctx.accountNames = () => ({ "m@example.com": "muser" });
const poll = ctx.pollRun("flow-001");
ok(poll.ok && poll.step === 42 && poll.dispatchedAt === "2026-12-26T09:00:00Z" &&
   !polledPaths.some(x => x.includes("last.json")), "poll uses supervisor record, no last.json");
// stop status fields
const prep3 = ctx.stopRequest({ runId: "flow-001" }, "owner@example.com");
ok(prep3.stillRunning === true && prep3.cooperative === true && prep3.kernelKilled === false,
   "stop prepare reports stillRunning/cooperative");
// join allowlist hook
const realProps = ctx.PropertiesService;
ctx.PropertiesService = { getScriptProperties: () => ({
  getProperty: k => k === "OWNER_EMAIL" ? "owner@example.com"
    : k === "JOIN_ALLOWLIST" ? "invited@example.com" : null, setProperty: () => {} }) };
ok(ctx.joinAllowed("invited@example.com") === true && ctx.joinAllowed("stranger@example.com") === false &&
   ctx.joinAllowed("owner@example.com") === true, "JOIN_ALLOWLIST enforced when set");
ctx.PropertiesService = realProps;
ok(ctx.joinAllowed("habdelgany0@gmail.com") === true && ctx.joinAllowed("anyone@example.com") === false, "allowlist default owner+second only");
// fail closed: rateLimit + withLock
const realCache = ctx.CacheService, realLock = ctx.LockService;
ctx.CacheService = { getScriptCache: () => { throw new Error("cache down"); } };
ok(ctx.rateLimit("x", 5, 60).ok === false, "rateLimit fails closed");
ctx.CacheService = realCache;
ctx.LockService = { getScriptLock: () => { throw new Error("lock down"); } };
ok(ctx.withLock(() => ({ ok: true })).ok === false, "withLock fails closed");
ctx.LockService = realLock;
// memberList cache: second call served from cache (same timestamp)
ctx.hfJson = () => null;
const ml1 = ctx.memberList("owner@example.com");
const ml2 = ctx.memberList("owner@example.com");
ok(ml1.ok && ml2.at === ml1.at, "memberlist cached");
// queue memo: one read per execution
let queueReads = 0;
ctx.QUEUE_MEMO = null;
ctx.hfJson = path => { if (path === "queue/queue.json") queueReads++; return { entries: [] }; };
ctx.queueFile(); ctx.queueFile();
ok(queueReads === 1, "queue file read once per execution");
ok(ctx.safeErrText(new Error("boom m@example.com hf_abcdefghijklmnop")).includes("[account hidden]") &&
   !ctx.safeErrText(new Error("boom hf_abcdefghijklmnop")).includes("hf_abc"), "safeErrText scrubs");
console.log(n + " tests passed");

// quota panel writer: explicit readings only, known usernames, validated
ctx.memberTokens = () => [{ email: "m@example.com", username: "muser" }];
ctx.hfJson = () => ({ members: {} });
const quotaWrite = ctx.writeQuotaPanel({ members: { muser: { usedH: 2, leftH: 28, totalH: 30 } } }, "owner@example.com", false);
ok(quotaWrite.ok && quotaWrite.updated === 1 && commits[commits.length - 1].p === "notify/kaggle-quota.json", "quota panel writer records explicit reading");
ok(ctx.writeQuotaPanel({ members: { stranger: { usedH: 1 } } }, "owner@example.com", false).ok === false, "quota writer rejects unknown username");
ok(ctx.writeQuotaPanel({ members: { muser: { usedH: -1 } } }, "owner@example.com", false).ok === false, "quota writer rejects invalid hours");
ok(ctx.capabilitiesView().cooperativeStop === true && ctx.capabilitiesView().kaggleKernelKill === false, "stop capability honest: cooperative, no kernel kill");

console.log(n + " tests passed (78)");
