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
  UrlFetchApp: { fetch: () => { throw new Error("network disabled in tests"); } }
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
console.log(n + " tests passed");
