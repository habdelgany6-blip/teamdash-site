const fs = require("fs"), assert = require("assert"), path = require("path");
const root = path.join(__dirname, "..");
const ep = fs.readFileSync(path.join(root, "backend/endpoint.gs"), "utf8");
const rules = fs.readFileSync(path.join(root, "backend/firestore.rules"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; console.log("ok -", m); };
ok(ep.includes("+probefirst") && ep.includes("+hardened"), "build markers");
ok(!ep.includes("Endpoint error: ' + err"), "no internal error leak");
ok(!ep.includes("tokenPrefix") && !ep.includes("prefix: diag"), "no token prefix stored/returned");
ok(!ep.includes("'onboard ok: ' + email"), "no email in onboard commit summary");
ok(ep.includes("function secretEq"), "constant-time secret compare");
ok(!/String\(body\.sup\)\.trim\(\) ===/.test(ep), "supervisor key not plain compared");
ok(ep.includes("rawBody.length > 65536"), "request size cap");
ok(ep.includes("body.history.slice(-8)"), "chat history capped");
ok(ep.includes("memberLabel: member.username"), "dispatch returns label not email");
for (const a of ["supervise","tickinstall","selftest","queueadd","queuecancel","autoresume","stoprequest"])
  ok(new RegExp("action === '" + a + "'[\\s\\S]{0,200}isOwnerEmail").test(ep), a + " owner-only");
ok(rules.includes("tokenOnFile == false"), "rules: self-create pending only");
ok(rules.includes("email_verified == true"), "rules: verified email");
ok(rules.includes("request.resource.data.email.lower() == request.auth.token.email.lower()"), "rules: email bound to auth");
ok(rules.includes("match /{document=**}"), "rules: default deny");
ok(!/(KGAT_[A-Za-z0-9]{10,}|hf_[A-Za-z0-9]{10,})/.test(ep + app), "no Kaggle/HF secrets hardcoded (Firebase web apiKey is public config)");
ok(app.includes("visibilityState"), "frontend polling pauses when hidden");
ok(app.includes("replaceState"), "doctor key removed from address bar");
ok(ep.includes("capabilities: capabilitiesView()"), "board capabilities exposed");
ok(ep.includes("confirmRequired: true"), "stop two-step confirm");
ok(app.includes('action: "stoprequest"'), "frontend uses stoprequest");

ok(ep.includes("JOIN_ALLOWLIST") && ep.includes("function joinAllowed"), "join allowlist hook");
ok(ep.includes("function doGet") && ep.includes("Keys are not accepted in a URL"), "doGet rejects keys in URL");
ok(ep.includes("function doPost"), "doPost entrypoint in source");
const supSection = ep.slice(ep.indexOf("body.sup && supKeyOk"), ep.indexOf("var who = verify"));
ok(!supSection.includes("action === 'chat'") && !supSection.includes("stoprequest"),
   "supervisor key scope: no chat, no stop");
ok(!ep.includes("String(err)") && !ep.includes("error: String("), "no raw String(err) to members/records");
ok(!/catch \(\w+\) \{\}/.test(ep), "no empty catches");
ok(ep.includes("rate limit unavailable") && ep.includes("lock unavailable"), "rateLimit/withLock fail closed");
ok(ep.includes("var SNAP_MIN = 11;"), "snapshot window 11 min");
ok((ep.match(/health\/board\.json/g) || []).length >= 2 &&
   !ep.slice(ep.indexOf("function boardView"), ep.indexOf("The read-only doctor")).includes("hfCommit"),
   "board read does not write snapshot");
ok(!ep.includes("last.json"), "poll dead last.json fetch removed");
ok(ep.includes("pct: frac === null ? null"), "unknown quota pct null");
ok(ep.includes("Math.max(0, Math.round((limitForRow - usedH)"), "hoursLeft clamped");
ok(ep.includes("panelStale"), "quota panel stale flag");
ok(ep.includes("r.held !== true"), "picker dedupe excludes held");
ok(ep.includes("fetchesNote") && ep.includes("loader fetch"), "fetch counter loader note");
ok(ep.includes("PROP_TOKENS_MEMO") && ep.includes("QUEUE_MEMO") && ep.includes("member-list"),
   "token store / queue / memberlist caches");
ok(ep.includes("stillRunning") && ep.includes("kernelKilled: false"), "stop cooperative status fields");
ok(ep.includes("quota-unknown") && ep.includes("not eligible until the Quotas panel"),
   "quota unknown blocks long runs (picker + server)");
ok(!ep.includes("tokenLen") && !ep.includes("tokenKind:"), "onboard log: no token-derived fields");
ok(ep.includes("dispatchedAt: atIso"), "dispatchedAt recorded and preserved");
ok(ep.includes("function usableRec") && ep.includes("backendfixes2"), "75 usable records + backend build");
ok(ep.includes("idem:") && ep.includes("idempotencyKey"), "75 backend idempotency dedupe");
ok(!ep.includes("put('member-tokens'"), "75 no tokens in cache service");
ok(rules.includes("hasOnly") && rules.includes("allow list"), "75 firestore whitelist/list");

ok(ep.includes("backendfixes3") && ep.includes("approvedBy") && ep.includes("already-running"), "77 backend guard + approvedBy");
ok(ep.includes("doctor-fail") && ep.includes("Too many attempts"), "77 doctor throttle enforced");
console.log(n + " tests passed");

ok(ep.includes("DEFAULT_JOIN_ALLOWLIST") && ep.includes("habdelgany0@gmail.com"), "78 default join allowlist owner+second");
ok(ep.includes("function writeQuotaPanel") && ep.includes("action === 'quotapanel'"), "78 quota panel writer owner/supervisor");
ok(ep.includes("kaggleKernelKill: false"), "78 no false Kaggle kill claim");

console.log(n + " tests passed (78)");

// --- partial-items round ---
ok(ep.includes("function validateBody") && ep.includes("BODY_SCHEMA"), "74 per-action JSON schema");
ok(ep.includes("function lastMovedAt"), "79 unified last-moved rule");
ok(ep.includes("incomplete: { runs:") || ep.includes("var incomplete = { runs:"), "9 board incomplete all sources");
ok(ep.includes("'poll:' + runId") && ep.includes("'pick:' + runId") && ep.includes("'queue-deep'"),
   "68/71 poll/pick/queue caches");
ok(!ep.includes("stopTwoStep"), "71 capabilities trimmed");
ok(ep.includes("recentLog"), "76 queue log read back, not write-only");
console.log(n + " tests passed (partial-round)");

ok(ep.includes("backendfixes7") && ep.includes("kaggleKernelKill: false"), "80 no false kill / build");
console.log(n + " tests passed (80)");

// --- member leak round (.81) ---
ok(ep.includes("function filterBoardForMember") &&
   ep.includes("filterBoardForMember(boardView(), who.email)"),
   "81 signed-in board filtered per member before it leaves");
ok(!ep.includes("updatedBy: email"), "81 resume updatedBy email never stored");
ok(ep.includes("TOKEN_PROP_PREFIX = 'MT1:'") && ep.includes("tokenPropKey(email)"),
   "81 per-member token properties");
console.log(n + " tests passed (81 member-leak)");
ok((ep.match(/Owner-only: pick\/queue\/gate/g) || []).length === 3, "81 pick/queue/gate owner-only (same leak via API)");
console.log(n + " tests passed (81 owner-only reads)");
