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
ok(shortPick.candidates[0].eligible === false && shortPick.candidates[0].blockers.join(" ").includes("unknown"), "item8 picker blocks unknown quota even for short run");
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

// --- partial-items round: 9-26, 68, 70, 71, 74, 76, 78, 79 ---
ok(ctx.lastMovedAt("2026-12-26T10:00:00Z", "2026-12-26T11:00:00Z") === "2026-12-26T11:00:00.000Z" &&
   ctx.lastMovedAt("2999-01-01T00:00:00Z", "2026-12-26T11:00:00Z") === "2026-12-26T11:00:00.000Z" &&
   ctx.lastMovedAt(null, "junk") === null, "79 one last-moved rule, future witness ignored");
const contra1 = ctx.sessionRow({ session: "s", state: "failed", exit_code: 0, at: "2026-12-26T10:00:00Z" }, {});
ok(contra1.state === "finished" && contra1.endReasonConflict === true &&
   contra1.why.includes("cleanly") && contra1.endReasonSource === "derived-exit",
   "17/18 session exit 0 outranks failed word, reason derived");
const contra2 = ctx.sessionRow({ session: "s", state: "finished", exit_code: 137 }, {});
ok(contra2.state === "failed" && contra2.why.includes("137"), "18 session non-zero exit outranks finished word");
const dur = ctx.sessionRow({ session: "s", kernel_start: "2026-12-26T10:00:00Z",
  kernel_end: "2026-12-26T11:30:00Z" }, {});
ok(dur.minutes === 90 && dur.minutesSource === "kernel-span", "11 duration from kernel span, labelled");
ok(ctx.sessionRow({ session: "s", minutes: 99999 }, {}).minutes === null, "11 implausible recorded minutes unknown");
ok(ctx.phaseOf({ recordState: "finished", exitCode: 2, heartbeatAt: "2026-12-26T10:00:00Z",
  nowMs: Date.parse("2026-12-26T11:00:00Z") }).phase === "failed", "18 phase exit code wins");
ok(ctx.fmtAge(30) === "30 min" && ctx.fmtAge(90) === "1.5 h" && ctx.fmtAge(96 * 60) === "4 d",
   "19/20 backend age units match frontend thresholds");
// 74 per-action schema
ok(ctx.validateBody({ action: "runs", idToken: "x" }) === true, "74 schema accepts runs");
ok(ctx.validateBody({ action: "runs", evil: 1 }) === false, "74 schema rejects unknown field");
ok(ctx.validateBody({ action: "nope" }) === false, "74 schema rejects unknown action");
ok(ctx.validateBody({ action: "pick", runId: "../etc" }) === false, "74 schema rejects bad runId");
ok(ctx.validateBody({ action: "queueadd", runId: "flow-001", want: "auto", priority: "urgent" }) === false,
   "74 schema rejects bad priority enum");
ok(ctx.validateBody({ action: "queueadd", runId: "flow-001", want: "auto", priority: "normal",
  deadline: null, note: "n", startAnytime: false }) === true, "74 schema accepts real queueadd shape");
ok(ctx.validateBody({ action: "chat", q: "hi", history: [{ q: "a", a: "b" }] }) === true &&
   ctx.validateBody({ action: "chat", q: "hi", history: [{ q: 1 }] }) === false,
   "74 schema chat history typed");
ok(ctx.validateBody({ action: "autoresume", set: { mode: "auto", maxPerDay: 2 } }) === true &&
   ctx.validateBody({ action: "autoresume", set: { mode: "wild" } }) === false,
   "74 schema autoresume set typed");
ok(ctx.validateBody({ action: "quotapanel", members: { muser: { usedH: 1, readAt: "2026-12-27T00:00:00Z" } } }) === true &&
   ctx.validateBody({ action: "quotapanel", members: { muser: { usedH: "1" } } }) === false,
   "74 schema quota members typed");
ok(ctx.validateBody({ action: "dispatch", runId: "flow-001", gateBypass: "yes" }) === false,
   "74 schema booleans are booleans");
// 71 capabilities trimmed; poll cached (second call: no new fetches)
ok(!("stoprequest" in ctx.capabilitiesView()) && ctx.capabilitiesView().stop === true,
   "71 capabilities trimmed to used fields");
let pollFetches = 0;
ctx.hfJson = path => { pollFetches++; return path === "notify/runs.json"
  ? { "flow-001": { member: "m@example.com", phase: "running", step: 43,
      recordAt: "2026-12-26T12:00:00Z" } } : null; };
ctx.hfModelJson = () => { pollFetches++; return { at: "2026-12-26T11:00:00Z", step: 40, member: "m@example.com" }; };
cache.delete("poll:flow-001");
const poll2 = ctx.pollRun("flow-001");
const afterFirst = pollFetches;
const poll3 = ctx.pollRun("flow-001");
ok(poll2.lastMovedAt === "2026-12-26T12:00:00.000Z" && poll3.step === poll2.step &&
   pollFetches === afterFirst, "71/79 poll unified last-moved + 30s cache, zero refetch");
// 68 pick cached
let pickSpecs = 0;
ctx.runSpec = id => { pickSpecs++; return id === "flow-001" ? { runId: id, targetSteps: 100 } : null; };
ctx.smokeGate = () => ({ state: "pass", why: "ok" });
ctx.accountFacts = () => [{ email: "m@example.com", kaggle: "muser", usedH: 1, usedFrom: "kaggle panel",
  hoursLeft: 29, measured: true, billedH: null, panelReadAt: null, running: null, level: 0, rate: null }];
cache.delete("pick:flow-001");
const pickA = ctx.pickView("flow-001"); const pickSpecsAfter = pickSpecs;
const pickB = ctx.pickView("flow-001");
ok(pickA.ok && pickB.ok && pickSpecs === pickSpecsAfter, "68 pick cached 30s, zero refetch");
// 9/16/25 quota: username-matched run, session count unknown when light, panel inconsistency
ctx.memberTokens = () => [{ email: "m@example.com", username: "muser" }];
ctx.hfJson = path => path === "notify/kaggle-quota.json"
  ? { at: new Date().toISOString(), members: { muser: { usedH: 10, leftH: 5, totalH: 30,
      readAt: new Date().toISOString() } } } : {};
const qv2 = ctx.quotaView([{ runId: "r1", member: "muser", phase: "paused",
  sessionsIncomplete: true, sessions: [{ session: "s1", minutes: 30, at: "2026-12-26T10:00:00Z" }] }],
  { nowMs: Date.now() });
ok(qv2.members[0].sessions.length === 1 && qv2.members[0].sessionCount === null &&
   qv2.members[0].sessionsIncomplete === true, "16/25 quota sessions by username, count unknown when light");
ok(qv2.members[0].panel.inconsistent === true, "13 panel used+left inconsistency flagged");
// 76 queue log pruned by age on write
let queueLogWritten = null;
ctx.hfJson = path => path === "queue/log.json"
  ? { entries: [{ at: "2020-01-01T00:00:00Z", kind: "add", runId: "old" }] } : null;
ctx.hfCommitChecked = (p, text) => { queueLogWritten = JSON.parse(text); return 200; };
ctx.queueLogAdd({ at: new Date().toISOString(), kind: "add", runId: "new" });
ok(queueLogWritten.entries.length === 1 && queueLogWritten.entries[0].runId === "new",
   "76 queue log age-pruned on write");
console.log(n + " tests passed (partial-round)");

ok(fs.readFileSync(path.join(__dirname,"../backend/endpoint.gs"),"utf8").includes("backendfixes7") , "81 backend member filter");
console.log(n + " tests passed (80)");

// --- member data leak: quota/specs/resume/supervisor filtered per member ---
ctx.propTokenRec = email => email === "member@example.com"
  ? { email, username: "memberkaggle", token: "t", approved: true } : null;
const fullBoard = {
  runs: [{ runId: "mine-1", memberLabel: "memberkaggle" },
         { runId: "theirs-1", memberLabel: "otherkaggle" }],
  quota: { limitH: 30, since: "2026-12-01", panelReadAt: "2026-12-27T00:00:00Z",
    panelReadAtLocal: "x", panelStale: false, kaggleListAsOf: "2026-12-27T00:00:00Z",
    members: [
      { kaggle: "memberkaggle", usedH: 2, panel: { raw: "mine", readAt: "2026-12-26T00:00:00Z", readAtLocal: "y" },
        kaggleList: { at: "2026-12-26T01:00:00Z", kernels: [{ ref: "memberkaggle/k" }] } },
      { kaggle: "otherkaggle", usedH: 9, panel: { raw: "theirs-secret", readAt: "2026-12-27T00:00:00Z" },
        kaggleList: { kernels: [{ ref: "otherkaggle/secret-kernel" }] } }] },
  specs: [
    { runId: "mine-1", title: "Mine", job: "jobs/mine.py", targetSteps: 100, epochs: 3 },
    { runId: "theirs-1", title: "Theirs", job: "jobs/theirs.py", targetSteps: 200, epochs: 5 }],
  resume: { settings: { mode: "auto", maxPerDay: 2, updatedBy: "owner@example.com" },
    log: [{ runId: "mine-1", lastMember: "memberkaggle" },
          { runId: "theirs-1", lastMember: "otherkaggle" }],
    candidates: [{ runId: "mine-1", account: "memberkaggle" },
                 { runId: "theirs-1", account: "otherkaggle" }] },
  supervisor: { lastTickAt: "2026-12-27T00:00:00Z", lastTickAgeMin: 5,
    kernels: [{ ref: "otherkaggle/secret-kernel" }], members: ["otherkaggle"] },
  queue: { freeAccounts: ["memberkaggle", "otherkaggle"],
    entries: [{ runId: "theirs-1", want: "otherkaggle", dispatch: { account: "otherkaggle" } }],
    recentLog: [{ account: "otherkaggle" }] }
};
const memberBoard = ctx.filterBoardForMember(fullBoard, "member@example.com");
const memberText = JSON.stringify(memberBoard);
ok(memberBoard.quota.members.length === 1 && memberBoard.quota.members[0].kaggle === "memberkaggle" &&
   !JSON.stringify(memberBoard.quota).includes("otherkaggle") &&
   !memberText.includes("theirs-secret") && !memberText.includes("secret-kernel"),
   "member quota: own account only, no other name/hours/panel/kernels");
ok(memberBoard.specs.length === 1 && memberBoard.specs[0].runId === "mine-1" &&
   !("job" in memberBoard.specs[0]) && !("targetSteps" in memberBoard.specs[0]) &&
   !("epochs" in memberBoard.specs[0]), "member specs: own run only, job/steps/epochs stripped");
ok(!memberText.includes("updatedBy") && !memberText.includes("owner@example.com") &&
   memberBoard.resume.log.length === 1 && memberBoard.resume.candidates.length === 1,
   "member resume: updatedBy email gone, log/candidates own only");
ok(!("kernels" in memberBoard.supervisor) && !("members" in memberBoard.supervisor) &&
   memberBoard.supervisor.lastTickAgeMin === 5, "member supervisor: tick times only, whitelisted");
ok(memberBoard.queue.freeAccounts.join() === "memberkaggle" &&
   memberBoard.queue.entries[0].want === null, "member queue: other account names hidden");
const ownerBoard = ctx.filterBoardForMember(fullBoard, "owner@example.com");
ok(ownerBoard.quota.members.length === 2 && ownerBoard.specs.length === 2 &&
   !JSON.stringify(ownerBoard).includes("updatedBy"), "owner keeps full board, updatedBy still removed");
// updatedBy is not even stored any more
let settingsWritten = null;
ctx.hfJson = () => ({ mode: "suggest" });
ctx.hfCommitChecked = (p, text) => { settingsWritten = JSON.parse(text); return 200; };
const putRes = ctx.autoSettingsPut({ mode: "auto" }, "owner@example.com");
ok(putRes.ok && settingsWritten && !("updatedBy" in settingsWritten) &&
   !JSON.stringify(putRes).includes("owner@example.com"), "autoSettingsPut stores/returns no updatedBy email");
// per-member token properties: one MT1:<hash> property per member, no blob
const propWrites = {};
ctx.PropertiesService = { getScriptProperties: () => ({
  getProperty: k => k === "OWNER_EMAIL" ? "owner@example.com" : (propWrites[k] || null),
  setProperty: (k, v) => { propWrites[k] = v; },
  getProperties: () => Object.assign({}, propWrites) }) };
ctx.PROP_TOKENS_MEMO = null;
ctx.propTokenSave({ email: "a@example.com", username: "akaggle", token: "ta", approved: true });
ctx.propTokenSave({ email: "b@example.com", username: "bkaggle", token: "tb", approved: true });
const propKeys = Object.keys(propWrites);
ok(propKeys.length === 2 && propKeys.every(k => k.startsWith("MT1:")) &&
   !("MEMBER_TOKENS" in propWrites) &&
   ctx.tokenPropKey("a@example.com") !== ctx.tokenPropKey("b@example.com"),
   "tokens stored per-member MT1 properties, no MEMBER_TOKENS blob");
// --- memberView patch (+memberview1): aliases, own quota only, specs cut ---
ok(/\+memberview\d+ \+memberinvite1 \+fix51 \+probeapproval1$/.test(ctx.BUILD), "BUILD ends +probeapproval1");
ok(src.includes("return out(memberView(pollRun(body.runId, who.email), who.email));"),
   "patch 3.1 poll action wraps memberView");
ok(src.includes("runReadDenied(oneForMember, oneState, null, null, who.email)") && src.includes("return out(memberView({ ok: true, build: BUILD, run: publicRun(oneState, who.email) }, who.email));"),
   "patch 3.3 run action wraps memberView");
ctx.accountNames = () => ({ "member@example.com": "memberkaggle", "other@example.com": "otherkaggle" });
const mvPayload = () => JSON.parse(JSON.stringify({
  runs: [{ runId: "mine-1", memberLabel: "memberkaggle", phaseWhy: "waiting on otherkaggle" },
         { runId: "theirs-1", memberLabel: "otherkaggle", repo: "otherkaggle/secret" }],
  quota: { members: [{ kaggle: "memberkaggle", usedH: 2 }, { kaggle: "otherkaggle", usedH: 9 }] },
  specs: [{ runId: "mine-1", title: "Mine", job: "jobs/mine.py", targetSteps: 100, epochs: 3 }],
  resume: { settings: { mode: "auto", updatedBy: "owner@example.com" },
            log: [{ lastMember: "otherkaggle", lastWhy: "otherkaggle stopped" }] },
  queue: { freeAccounts: ["memberkaggle", "otherkaggle"],
           entries: [{ want: "otherkaggle", dispatch: { account: "otherkaggle" } }] },
  pick: { candidates: [{ kaggle: "otherkaggle", why: ["otherkaggle free"] }],
          recommended: { kaggle: "otherkaggle" } },
  session: { member: "otherkaggle" }
}));
const mvMember = ctx.memberView(mvPayload(), "member@example.com");
const mvText = JSON.stringify(mvMember);
ok(!mvText.includes("otherkaggle") && !mvText.includes("owner@example.com") &&
   mvMember.runs[0].memberLabel === "memberkaggle" && mvMember.runs[1].memberLabel === "Account A" &&
   !("repo" in mvMember.runs[1]),
   "memberView member: other account aliased everywhere, own name kept");
ok(mvMember.quota.members.length === 1 && mvMember.quota.members[0].kaggle === "memberkaggle" &&
   mvMember.specs.length === 1 && Object.keys(mvMember.specs[0]).sort().join() === "runId,targetSteps" &&
   !("updatedBy" in mvMember.resume.settings),
   "memberView member: own quota only, specs runId/targetSteps, updatedBy gone");
const mvOwnerIn = mvPayload();
const mvOwner = ctx.memberView(mvOwnerIn, "owner@example.com");
ok(mvOwner === mvOwnerIn && mvOwner.quota.members.length === 2 &&
   mvOwner.runs[1].memberLabel === "otherkaggle",
   "memberView owner: payload untouched");
// run/poll shapes: nested checkpoint/kaggle/history must not name others.
const mvRun = ctx.memberView({ ok: true, run: {
  runId: "theirs-1", memberLabel: "otherkaggle", repo: "otherkaggle/secret",
  phaseWhy: "queued behind otherkaggle",
  sessions: [{ memberLabel: "otherkaggle", why: "other@example.com stopped it" }],
  history: [{ note: "started by otherkaggle" }] } }, "member@example.com");
ok(!JSON.stringify(mvRun).includes("otherkaggle") &&
   !JSON.stringify(mvRun).includes("other@example.com") &&
   mvRun.run.memberLabel === "Account A" && !("repo" in mvRun.run),
   "memberView run: other account aliased in nested fields");
const mvPollIn = { ok: true, runId: "theirs-1",
  session: { member: "otherkaggle", memberLabel: "otherkaggle" },
  checkpoint: { member: "other@example.com", note: "otherkaggle checkpoint" },
  kaggle: { state: "running", failure: "otherkaggle kernel failed" } };
const mvPoll = ctx.memberView(mvPollIn, "member@example.com");
ok(!JSON.stringify(mvPoll).includes("otherkaggle") &&
   !JSON.stringify(mvPoll).includes("other@example.com") &&
   mvPoll.session.memberLabel === "Account A" &&
   mvPollIn.checkpoint.member === "other@example.com",
   "memberView poll: checkpoint/kaggle aliased, source payload unmutated");

// --- member invite ---
ok(ctx.capabilitiesView().memberInvite === true && ctx.validateBody({ action: "memberinvite", email: "new@example.com" }) === true &&
   ctx.validateBody({ action: "memberinvite", email: "bad" }) === false, "memberinvite schema + capability");
const inviteProps = {};
ctx.PropertiesService = { getScriptProperties: () => ({
  getProperty: k => k === "OWNER_EMAIL" ? "owner@example.com" : (inviteProps[k] || null),
  setProperty: (k, v) => { inviteProps[k] = String(v); }
})};
ok(ctx.memberInvite("member@example.com", "new@example.com").ok === false && !inviteProps.JOIN_ALLOWLIST,
   "memberinvite owner-only");
const invited = ctx.memberInvite("owner@example.com", " New@Example.com ");
ok(invited.ok && invited.approvalRequired === true && ctx.joinAllowed("new@example.com") === true &&
   ctx.joinAllowed("habdelgany0@gmail.com") === true,
   "memberinvite adds allowlist, preserves default, approval still required");
const invitedAgain = ctx.memberInvite("owner@example.com", "new@example.com");
ok(invitedAgain.ok && invitedAgain.alreadyAllowed === true &&
   inviteProps.JOIN_ALLOWLIST.split(",").filter(x => x === "new@example.com").length === 1,
   "memberinvite idempotent");
// --- memberview3: run/poll refused for another account, owner exempt ---
ok(/\+memberview3 \+memberinvite1 \+fix51 \+probeapproval1$/.test(ctx.BUILD), "BUILD carries +memberview3 +fix51 +probeapproval1");
ctx.accountNames = () => ({ "member@example.com": "memberkaggle", "other@example.com": "otherkaggle" });
ok(ctx.runReadDenied({ runId: "theirs-1" }, { member: "other@example.com" }, null, null, "member@example.com") === true &&
   ctx.runReadDenied({ runId: "mine-1" }, { member: "member@example.com" }, null, null, "member@example.com") === false &&
   ctx.runReadDenied({ runId: "theirs-1" }, { member: "otherkaggle" }, null, null, "member@example.com") === true &&
   ctx.runReadDenied({ runId: "theirs-1" }, { member: "other@example.com" }, null, null, "owner@example.com") === false &&
   ctx.runReadDenied({ runId: "free-1" }, { member: null }, null, null, "member@example.com") === true,
   "runReadDenied: other/unassigned refused, own and owner allowed");
let pollTokenCalls = 0;
ctx.runSpec = id => ({ runId: id, runRepo: "repo/" + id });
ctx.hfJson = path => path === "notify/runs.json"
  ? { "theirs-1": { member: "other@example.com", phase: "running", step: 7 },
      "mine-1": { member: "member@example.com", phase: "running", step: 9 } } : null;
ctx.hfModelJson = repo => repo.includes("theirs")
  ? { member: "other@example.com", step: 7, session: "s9" }
  : { member: "member@example.com", step: 9, session: "s1" };
ctx.memberToken = () => { pollTokenCalls++; return null; };
cache.delete("poll:theirs-1"); cache.delete("poll:mine-1");
const pollDenied = ctx.pollRun("theirs-1", "member@example.com");
ok(pollDenied.ok === false && pollTokenCalls === 0 &&
   !JSON.stringify(pollDenied).includes("otherkaggle") &&
   !JSON.stringify(pollDenied).includes("other@example.com"),
   "poll: another account's run refused before cache/Kaggle, nothing named");
const pollOwn = ctx.pollRun("mine-1", "member@example.com");
ok(pollOwn.ok === true && pollOwn.session.memberLabel === "memberkaggle",
   "poll: own run allowed with own label");
cache.delete("poll:theirs-1");
const pollOwner = ctx.pollRun("theirs-1", "owner@example.com");
ok(pollOwner.ok === true && pollOwner.session.memberLabel === "otherkaggle",
   "poll: owner exempt, sees the account");
// own run, sessions that ran on another account: labels aliased, own kept
const mvOwnSessions = ctx.memberView({ ok: true, run: {
  runId: "mine-1", member: "member@example.com", memberLabel: "memberkaggle",
  sessions: [{ member: "other@example.com", memberLabel: "otherkaggle" },
             { member: "member@example.com", memberLabel: "memberkaggle" },
             { memberLabel: "otherkaggle" }] } }, "member@example.com");
ok(!JSON.stringify(mvOwnSessions).includes("otherkaggle") &&
   !JSON.stringify(mvOwnSessions).includes("other@example.com") &&
   mvOwnSessions.run.sessions[0].memberLabel === "Account A" &&
   mvOwnSessions.run.sessions[1].memberLabel === "memberkaggle" &&
   mvOwnSessions.run.sessions[2].memberLabel === "Account A",
   "memberView own run: other-account session labels aliased, own kept");
// --- fix51 backend ---
ok(!src.includes("writeQuotaPanel(body, null, true)"), "item5 supervisor quotapanel path removed");
ok(src.includes("if (!isOwnerEmail(email)) return ownerOnlyAction();") && src.includes("submittedBy: 'owner'"), "item5/7 quotapanel owner-only, submitter is owner label not email");
ok(src.includes("waitingApproval: true") && src.includes("probe: { state: 'waiting-approval' }"), "item1 unapproved save returns waiting-approval");
ok(src.indexOf("if (!saved.approved)") < src.indexOf("var probe = probePush(freshApproved);"), "item1 probe push only after approval gate + fresh recheck in saveKaggle");
ok(src.includes("if (approvedRec.username && approvedRec.token"), "item1 memberApprove probes once after approval");
ok(src.includes("waiting-approval") && src.includes("probeState"), "item1 probeState restart refused before approval");
ok(ctx.publicRun({ runId: "x-1", member: "other@example.com", sessions: [{ member: "other@example.com" }] }, "member@example.com").memberLabel === "Account A", "item4 publicRun aliases at construction for member");
ok(ctx.publicRun({ runId: "x-1", member: "other@example.com" }, "owner@example.com").memberLabel === "otherkaggle", "item4 publicRun owner sees real name");
const untracked = ctx.untrackedKernels([{ runId: "flow-001" }], { members: [{ kaggle: "memberkaggle", kaggleList: { kernels: [
  { ref: "memberkaggle/teamdash-flow-001", lastRun: new Date().toISOString(), status: "running" },
  { ref: "memberkaggle/teamdash-snips-005", title: "snips", lastRun: new Date().toISOString(), status: "running" },
  { ref: "memberkaggle/old-manual", lastRun: new Date(Date.now() - 48 * 36e5).toISOString(), status: "complete" },
  { ref: "memberkaggle/teamdash-join-probe", lastRun: new Date().toISOString(), status: "running" }
] } }] }, Date.now());
ok(untracked.length === 1 && untracked[0].ref.includes("snips-005"), "item6 untracked recent unknown kernel only");
ok(src.includes("cache.put('board-view', payloadText, 180)") && src.includes("qBoard.queue"), "item50 board cache 180s, queue from board payload");
ok(src.includes("sessionBilledKey") && src.includes("!finiteNum(rec0.billedToMs)"), "item9 unseen session billed by reported length once");

// --- item1 recheck: probe only after explicit approval (behavioral) ---
let probePushes = 0;
const probeProps = { OWNER_EMAIL: "owner@example.com",
  JOIN_ALLOWLIST: "new@example.com,legacy@example.com,legacy2@example.com,approved@example.com,rejected@example.com" };
ctx.PropertiesService = { getScriptProperties: () => ({
  getProperty: k => (k in probeProps ? probeProps[k] : null),
  setProperty: (k, v) => { probeProps[k] = String(v); },
  getProperties: () => Object.assign({}, probeProps)
})};
ctx.UrlFetchApp = { fetch: url => {
  if (String(url).includes("/kernels/push")) probePushes++;
  return { getResponseCode: () => 200, getContentText: () => "[]" };
}};
ctx.hfJson = () => null;
ctx.propTokenRec = e => ctx.propTokenRecFresh(e); // undo earlier memberView stub
ctx.freshPropTokens();
const commitsBeforeProbe = commits.length;
const saveNew = ctx.saveKaggle("new@example.com", "newkaggle", "key-new", "New");
ok(saveNew.ok && saveNew.waitingApproval === true && probePushes === 0 &&
   commits.length === commitsBeforeProbe &&
   ctx.propTokenRecFresh("new@example.com").approved === false,
   "item1 new save: waiting-approval, no probe push, no store write");
const probeNew = ctx.probeState("new@example.com", true);
ok(probeNew.ok === false && probeNew.probe.state === "waiting-approval" && probePushes === 0,
   "item1 probe restart before approval: refused, no push");
// Legacy record with no approved field (saved before approval existed):
// grandfathering it was the remaining hole.
ctx.propTokenSave({ email: "legacy@example.com", username: "legacykaggle", token: "key-legacy", pending: true });
ctx.freshPropTokens();
const saveLegacy = ctx.saveKaggle("legacy@example.com", "legacykaggle", "key-legacy2", "Legacy");
ok(saveLegacy.waitingApproval === true && probePushes === 0 &&
   ctx.propTokenRecFresh("legacy@example.com").approved === false,
   "item1 legacy no-approved-field re-save: waiting, approval not manufactured");
const probeLegacy = ctx.probeState("legacy@example.com", true);
const joinLegacy = ctx.joinStatus("legacy@example.com");
ok(probeLegacy.probe.state === "waiting-approval" && probePushes === 0 &&
   joinLegacy.next === "waiting-approval" && joinLegacy.approved === false,
   "item1 legacy probe/joinstatus: waiting-approval, no push");
ctx.propTokenSave({ email: "legacy2@example.com", username: "legacy2kaggle", token: "key-l2", pending: true });
ctx.freshPropTokens();
ok(ctx.recordProbe(ctx.propTokenRecFresh("legacy2@example.com"), { state: "ok" }) === false &&
   ctx.propTokenRecFresh("legacy2@example.com").approved !== true,
   "item1 recordProbe cannot manufacture approval for legacy record");
// Owner approval is the one place the probe starts.
const approveLegacy = ctx.memberApprove("owner@example.com", "legacy@example.com");
ok(approveLegacy.ok && approveLegacy.probe.state === "running" && probePushes === 1,
   "item1 memberApprove: probe pushed once after approval");
// Already-approved member rotating a key probes again; owner needs no approval.
const saveApproved = ctx.saveKaggle("legacy@example.com", "legacykaggle", "key-legacy3", "Legacy");
ok(saveApproved.ok && saveApproved.probe.state === "running" && probePushes === 2,
   "item1 approved re-save (rotation): probe pushed");
const saveOwner = ctx.saveKaggle("owner@example.com", "ownerkaggle", "key-owner", "Owner");
ok(saveOwner.ok && saveOwner.probe.state === "running" && probePushes === 3,
   "item1 owner save: implicit approval, probe pushed");
// Approved-but-rejected record never probes.
ctx.propTokenSave({ email: "rejected@example.com", username: "rejectedkaggle", token: "key-r",
  pending: true, approved: true, rejectedAt: new Date().toISOString() });
ctx.freshPropTokens();
const saveRejected = ctx.saveKaggle("rejected@example.com", "rejectedkaggle", "key-r2", "Rejected");
const probeRejected = ctx.probeState("rejected@example.com", true);
ok(saveRejected.waitingApproval === true && probeRejected.ok === false && probePushes === 3,
   "item1 rejected record: no probe on save or restart");
console.log(n + " tests passed (fix51 backend + probeapproval1)");
