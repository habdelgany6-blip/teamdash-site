# teamdash front-end rebuild kit

A brief for an outside AI app builder (v0, Lovable, Bolt or similar) to build a new front end for the team training dashboard. The backend is not changing: the new front end talks to the same Apps Script endpoint that the current one does.

Written 25 December 2026 against the endpoint source at commit `d44dc21` (19:27:43Z), whose build string is `2026-12-25T20:35Z quota-gpuh +joinapprove +memberreject +accountfix +approvefirst +probefirst`, and against the live front end at `https://teamdash-934a0.web.app` (build `2026-12-25T19:19:33Z`).

What is in this kit:

| File | What it is |
| --- | --- |
| `KIT.md` | This document. The brief. |
| `reference/` | The current front end as it is deployed today, unminified, plus `endpoint.gs` (the backend, for reading the contract at its source). |
| `examples/` | Real payloads captured from the live store on 25 December 2026, with every email address replaced by the account label the endpoint uses. |

---

## 0. How to hand this over

1. Ask the endpoint which build it is running: `POST {"action":"version"}`. The answer must contain `+probefirst`. That is the build this kit describes, and the join screen needs it. If the answer does not contain it, the deployment is behind the source and the join form will be refused until it catches up.
2. Give the builder `KIT.md` as the brief and upload the `reference/` and `examples/` folders with it. If the builder takes one file only, paste `KIT.md` and attach the folders in the same message.
3. Say plainly, in the first message: **front end only, no backend, no database, no server routes. One existing HTTPS endpoint, called from the browser.**
4. Point it at section 5 (the rules) and section 6 (the acceptance list). Those two sections are the contract; the rest is context.
5. When the new site has a URL, add that domain to the Firebase project's Authentication authorized domains (`teamdash-934a0` → Authentication → Settings → Authorized domains). Without it, Google sign-in fails with `auth/unauthorized-domain`. This is the one step the builder cannot do for you.
6. Keep the current app live at `teamdash-934a0.web.app` until the new one passes the walkthrough in section 10. Nothing in this kit asks anyone to change the live app.

---

## 1. What you are rebuilding

### The system as it stands

- **Front end:** static files on Firebase Hosting, `https://teamdash-934a0.web.app`. Plain HTML, CSS and vanilla JavaScript. Five pages: board (`index.html`), Operations (`ops.html`), experiment log (`experiments.html`), chat (`chat.html`) and doctor (`doctor.html`), plus the join and queue flows inside the board.
- **Sign-in:** Firebase Authentication, Google provider. The browser gets an ID token and sends it with every call. The token's email is the identity; the endpoint never trusts an email in the request body.
- **Backend:** one Apps Script web app (deployed on the owner's Google account) that answers JSON. It holds every secret. It reads and writes a private Hugging Face dataset that is the store of record.
- **Supervisor:** a script trigger inside the same Apps Script project that runs every 10 minutes, reads Kaggle for each run's kernel, records state, bills GPU minutes, sends mail, and starts what the queue says can start.

### What the rebuild replaces

Only the static files. The endpoint, the store, the supervisor, the Kaggle accounts and the Firebase project stay as they are.

The endpoint already serves the join order the owner chose (key and probe first, his decision second), so nothing in this brief asks for a backend change. The one thing to confirm before handover is that the deployed build carries it: `+probefirst` in the `version` answer (section 2.1).

```
browser (new front end, static)
   |  1. Google sign-in through Firebase Auth -> idToken
   |  2. POST JSON {idToken, action, ...}
   v
Apps Script endpoint  (verifies the token, holds the secrets)
   |  reads/writes
   v
private Hugging Face store  <--  supervisor (every 10 min)  <--  Kaggle API
```

### What the new front end must not do

- It must not write to Firestore. (The current one does, and that is the source of most of its wrong numbers. See section 7.)
- It must not hold a secret of any kind. The only credential in the browser is the Firebase web config, which is public by design.
- It must not call Hugging Face, Kaggle, or any other service directly. Everything goes through the endpoint, with one exception: the experiment log reads a public file, noted in R5 and section 9.
- It must not compute a run's state. The endpoint sends `phase`, `phaseLabel`, `chip` and a sentence saying why; the page displays them.
- It must not fill in a missing number with a zero.

---

## 2. The endpoint contract

Read from `reference/endpoint.gs`, which is the file the Apps Script project runs. Line numbers below refer to that file. The public copy of the same file is in the public dataset `heshamabdelgany/teamdash-public` at `app/endpoint.gs`.

### 2.1 Transport

- **URL:** `https://script.google.com/macros/s/AKfycbyeDFFy-dilkmLr84eYwLGXm3bsPiBwImy-rHWX2UtjlKfYQf9CwIrmfq51eesCyB8q/exec`
  This URL ships in the current front end, so every visitor already has it. It is not a secret; the secret is the `idToken` and the server-side keys. Keep it in one config constant, not scattered through components.
- **Method:** `POST`. `endpoint.gs` defines no GET handler, so do not rely on one.
- **Headers:** `Content-Type: text/plain;charset=utf-8`. This is deliberate. A `text/plain` body is a CORS "simple request", so the browser sends no preflight. If you send `application/json`, or add an `Authorization` header, the browser sends an `OPTIONS` preflight and Apps Script does not answer it, so the call fails.
- **Body:** a JSON object. Always `{"idToken": "<firebase id token>", "action": "<name>", ...fields}`. `version` and `doctor` are the only actions that take no token.
- **Response:** Apps Script answers `302` to `script.googleusercontent.com/macros/echo?...` and the JSON is on the redirect target. `fetch` follows it automatically; you do not handle it. The final response carries `content-type: application/json` and `access-control-allow-origin: *`, so the browser can read it from any origin.
- **Status codes are not used.** Every answer is HTTP 200. Success is `"ok": true`; failure is `"ok": false` with an `"error"` string meant to be shown to a person. Do not key any UI logic off the HTTP status.
- **`fetches`:** every response carries a `fetches` integer: how many outbound URL fetches that call cost the endpoint. It is not for display, but it is the honest measure of a page's cost. The account has 20,000 a day for everything.
- **Timeout:** allow 20 seconds per call. A cold `runs` read can take 10 or more. The current board uses 20 s for most calls and 45 s for `runs`.

Verified live on 25 December 2026:

```
POST {"action":"version"}
-> {"ok":true,"build":"2026-12-25T20:35Z quota-gpuh +joinapprove +memberreject +accountfix","fetches":0}

POST {"action":"joinstatus"}
-> {"ok":false,"error":"Sign-in could not be verified.","fetches":0}

POST {"action":"doctor","k":"nope"}
-> {"ok":false,"error":"This link is not valid any more.","fetches":1}
```

**Which build you are talking to.** `version` returns the endpoint's own build string. This kit is written against `2026-12-25T20:35Z quota-gpuh +joinapprove +memberreject +accountfix +approvefirst +probefirst`. The join screen needs that one: on the build before it, a Kaggle key submitted by someone the owner had not approved yet was refused. Call `version` once when the page loads, keep the string, and show it in a footer or a details line. It is the cheapest way to tell a stale deployment from a broken page. At 21:28 EET on 25 December the live URL still answered with the build before `+probefirst`, so check rather than assume.

### 2.2 Who may call what

Three levels of authority, decided inside `handle()` (line 297):

| Level | How the endpoint decides | What it can call |
| --- | --- | --- |
| **Open** | no token at all | `version`, `doctor` (needs the link key in the body) |
| **Signed in** | a Firebase ID token whose Google email is verified | `ping`, `joinstatus`, `kaggle`, `probe`, and every member action below once the person is on the board |
| **Member** | signed in, and the endpoint holds an approved Kaggle record for that email (`chatAllowed()`, line 2224) | `runs`, `run`, `poll`, `gate`, `pick`, `queue`, `chat` |
| **Owner** | the signed-in email equals the owner address | `memberlist`, `memberapprove`, `memberreject`, `dispatch`, `queueadd`, `queuecancel`, `autoresume`, `doctorlink`, `doctorrevoke`, `supervise`, `tickinstall`, `selftest` |
| **Supervisor key** | a shared secret in the body (`sup`), used by the 10-minute trigger, never by a page | `dispatch`, `runs`, `run`, `supervise`, `tickinstall`, `chattest`, `chatwho`, `chat`, `tokensmigrate` |

Two things a builder must get right:

- **Owner-only controls are hidden in the UI, but the endpoint is the gate.** A page may hide a button; it must never assume hiding is protection. Show the endpoint's `"Only the owner can do that."` if it comes back.
- **A signed-in stranger is not a member.** `runs`, `run`, `poll`, `gate`, `pick` and `queue` answer `{"ok": false, "join": true, "error": "Join the board first: ..."}` for someone who is signed in but not approved. Treat `join: true` as "show the join flow", not as a generic error.

### 2.3 Actions

The table is the whole surface. Nothing else exists; an unknown action answers `{"ok": false, "error": "Unknown action."}`.

| Action | Who | Body fields besides `idToken`/`action` | Returns (success) |
| --- | --- | --- | --- |
| `version` | open | none | `{ok, build, fetches}` |
| `doctor` | open, needs key | `k` (the link key) | `{ok, build, at, label, runs[]}` |
| `ping` | signed in | none | `{ok, email}` |
| `joinstatus` | signed in | none | `{ok, build, email, next, member, approved, hasKey, pending, rejected}` |
| `kaggle` | signed in | `username`, `token` | `{ok, username, mode, probe:{state, kernel}}` |
| `memberlist` | owner | none | `{ok, build, at, members[]}` |
| `probe` | signed in | `restart` (bool, optional) | `{ok, probe:{state, cpu, at, kernel}}` |
| `memberapprove` | owner | `email` | `{ok, email, approved, pending, hasKey, probe}` |
| `memberreject` | owner | `email` | `{ok, email, revoked, wasApproved, hadKey, probe}` |
| `memberlist` | owner | none | `{ok, build, at, members[]}` (section 3.9) |
| `runs` | member | none | the board payload (section 3.1) |
| `run` | member | `runId` | `{ok, build, run}` (section 3.2) |
| `poll` | member | `runId` | `{ok, runId, session, kaggle, checkpoint}` |
| `gate` | member | `runId` | `{ok, runId, gate, spec}` (section 3.4) |
| `pick` | member | `runId` | `{ok, runId, gate, pick}` (section 3.3) |
| `queue` | member | none | the queue view (section 3.5) |
| `queueadd` | owner | `runId`, `want`, `priority`, `deadline`, `note`, `startAnytime` | `{ok, entry, gate}` |
| `queuecancel` | owner | `id` (queue entry id) | `{ok, entry}` |
| `autoresume` | owner | `set` (object, optional) | `{ok, settings, log}` (section 3.6) |
| `chat` | member | `q`, `history` | `{ok, answer, model, grounded, build}` |
| `dispatch` | owner | `runId`, `member` or `memberKaggle`, `gateBypass` | `{ok, kernel, member, session, gate, gateBypassed}` |
| `supervise` | owner / supervisor key | none | internal; the UI does not call it |
| `tickinstall` | owner / supervisor key | none | `{ok, created}` or `{ok, already}` |
| `doctorlink` | owner | `label` | `{ok, build, id, created, exp, url}` |
| `doctorrevoke` | owner | `id` | `{ok, revoked}` |
| `selftest` | owner | none | `{ok, path}` |

### 2.4 Each action in detail

#### `version` (line 300)
No token. `{"action":"version"}` returns `{ok: true, build, fetches}`. `build` is a free-text label the endpoint gives itself, for example `2026-12-25T20:35Z quota-gpuh +joinapprove +memberreject +accountfix`. Use it to show which backend you are talking to, and never parse it.

#### `doctor` (line 301, view at 1613)
No token. Body `{"action":"doctor","k":"<key from the link fragment>"}`. The key arrives in the page URL fragment (`doctor.html#k=...`) and the page must strip it from the address bar after reading it. Returns:

```
{ ok: true, build, at, label,
  runs: [ { runId, title, state, step, totalSteps, account, best, sessions, updatedAt, points } ] }
```

`account` is an account label or `"unassigned"`, never an email. A bad, revoked or expired key returns `{ok: false, error: "This link is not valid any more."}` with no data at all. The doctor page needs no sign-in and must show nothing but this.

#### `ping` (line 340)
Signed in. Returns `{ok: true, email}`. This is the cheapest way to prove a token is valid; the page does not need it, because `joinstatus` does the same job and tells you more.

#### `joinstatus` (line 384, logic at 2308)
Signed in, no membership needed. This is the action the join screen is built on. Returns:

```
{ ok: true, build, email,
  next: "add-key" | "waiting-probe" | "waiting-approval" | "member" | "rejected",
  member: bool, approved: bool, hasKey: bool, pending: bool, rejected: bool,
  probe: { state, at, kernel, kaggle?, cpu?, note? } | null }
```

`next` is the state machine of the membership flow, decided on the server. The order of the checks is the order of the table.

| `next` | When | What the person sees |
| --- | --- | --- |
| `add-key` | No record yet, or a record with no key | The join form: name, their signed-in address (read only), Kaggle username, Kaggle key. |
| `waiting-probe` | Key stored, probe still running (`pending: true`) | "Kaggle accepted the key. A small test kernel is running on your account." Keep polling `probe`. |
| `waiting-approval` | Probe finished, owner has not decided (`approved: false`, no `rejectedAt`) | "The test kernel finished. The owner is looking at the result." A refresh control, no form. |
| `member` | Approved and the record is no longer pending | The board opens. |
| `rejected` | `approved: false` with a `rejectedAt` | "The owner did not approve this account." No retry loop. |

`probe` is the record of the kernel: `state` is `ok`, `running` or `failed`, `at` is when that was recorded, `kaggle` is the kernel status Kaggle reported, and `note` explains a failure. It is `null` before any probe.

#### `kaggle` (line 345, logic at 524)
Signed in. Body `{username, token}`. This is the join submission, and it is the first thing that happens in the flow: it checks the key against Kaggle, stores it in the script's own properties (never in a repo), pushes a small probe kernel to that Kaggle account, and returns:

```
{ ok: true, username, mode: "bearer" | "basic", probe: { state: "running", kernel: "teamdash-join-probe" } }
```

The record it stores carries `pending: true` and `approved: false` for anyone the owner has not already approved, so a stored key opens nothing on its own. `chatAllowed()` refuses both, which is what keeps the probe from becoming an approval. A key saved again by an already-approved member keeps their place.

Failures worth designing for, all with `ok: false` and a human sentence:
- `"The API key field was empty."`
- `"Kaggle rejected this credential (HTTP 401)."` with a hint about new-style `KGAT_` tokens versus classic `kaggle.json` keys.
- `"Kaggle accepted the key, but the board needs your Kaggle username (the name in your profile URL) to start the probe kernel."`
- `"Kaggle did not answer cleanly (HTTP n). Try again."`
- `"Kaggle accepted it but saving failed. Try again."`
- A probe that could not be pushed: `{ok: false, error, probe: {state: "failed"}}`.

A pasted whole `kaggle.json` is accepted in the key field. Do not add your own validation that rejects it. The limit is 8 submissions per address per hour.

#### `probe` (line 346, logic at 2840)
Signed in. Polls the join probe, and records what it finds on the person's record so the owner's row can show it. Returns `ok: true` only when the probe kernel finished cleanly (`{probe:{state:"ok",cpu:true,at,kernel}}`). While it runs: `ok: false` with `probe.state: "running"` and the message `"The probe kernel is running on this account."`. A failed probe: `ok: false`, `probe.state: "failed"`, and a note. `restart: true` pushes a fresh probe (rate limited, see 2.6).

#### `memberapprove` / `memberreject` (lines 382, 383, logic at 2246 and 2276)
Owner only. Body `{email}`. Both work on a record that already holds the key and the probe result, and both return that probe with the answer so the page can keep showing the evidence.

- Approve: `{ok: true, email, approved: true, pending, hasKey, probe}`. `pending` stays true until the probe has passed, so approving before the probe finishes does not open the board early.
- Reject: `{ok: true, email, revoked: true, wasApproved, hadKey, probe}`. It drops the stored Kaggle key, so re-approving asks for the key again. If the address was never a member: `{ok: false, error: "No record for that address: it was never a member here, so there is nothing to revoke."}`.

#### `memberlist` (line 385, logic at 2335)
Owner only, and the source of the owner's approve rows. Returns:

```
{ ok: true, build, at,
  members: [ { email, kaggle, mode, approved, pending, rejected,
               hasKey, kaggleOk, kaggleAt, savedAt, approvedAt, rejectedAt,
               probe: { state, at, kernel, kaggle?, cpu?, note? } | null } ] }
```

One row per stored record, sorted by address. No token, no key, ever. A non-owner gets `{ok: false, error: "Only the owner can read the member list."}`.

How to turn a row into the sentence beside Approve:

| Row state | Sentence |
| --- | --- |
| `probe.state === "ok"` | "Kaggle accepted the key and this account ran a real kernel at <probe.at>" |
| `probe.state === "running"` | "The probe is running" |
| `probe.state === "failed"` | "The probe failed: <probe.note>" |
| `hasKey === false` | "No key yet" |

`kaggleOk` with `kaggleAt` says Kaggle accepted the key even before a probe has been recorded; show it as a second line when it differs from the probe line. `approved`, `pending` and `rejected` decide which buttons the row gets.

#### `runs` (line 354)
Member. The board read. Returns the payload in section 3.1. This is the expensive call: on a cold snapshot it costs around thirty outbound fetches, and the endpoint leaves a snapshot behind that any page read within 3 minutes uses instead. Poll it no faster than once a minute, and only while the tab is visible.

#### `run` (line 362)
Member. Body `{runId}`. Returns `{ok: true, build, run}` with the full record (section 3.2): every session, the ledger points, the per-epoch history, the best result and the phase. Expensive per call (reads the run's model repo). Fetch it when a row is opened, and on an explicit refresh, not on a timer for every row.

#### `poll` (line 350)
Member. Body `{runId}`. A light read of one run: `{ok, runId, session: {member, memberLabel, session, at}, kaggle, checkpoint}`. `kaggle` and `checkpoint` may be `null` when the run has no session yet or no repo. The current front end does not use it; `run` covers the need. Keep it out of the rebuild unless you find a use.

#### `gate` (line 397, view at 3119)
Member. Body `{runId}`. The smoke gate for one run: whether a passing smoke exists for the code path this run will use. Section 3.4.

#### `pick` (line 401, view at 3292)
Member. Body `{runId}`. The account recommendation for one run, with the case for each account. Section 3.3.

#### `queue` (line 405)
Member. The queue as it stands. Section 3.5. The board payload already carries the same object under `queue`, so a page that has just called `runs` does not need this.

#### `queueadd` (line 410, logic at 3360)
Owner. Body `{runId, want, priority, deadline, note, startAnytime}`:

- `runId` must be a run spec that exists in the store. `want` is `"auto"` or a Kaggle account name on the board. `priority` is `"low"`, `"normal"` or `"high"` (anything else becomes `normal`). `deadline` is an ISO date string or null. `note` is cut to 200 characters. `startAnytime` lets a long run skip the night window.

Returns `{ok: true, entry, gate}` where `entry` is the stored queue entry. Failures: `"No such run in the store."`, `"That run is already waiting in the queue."`, `"No account on the board is called <want>."`, `"That deadline is not a date the queue can read."`

Note the gate: queueing a run whose smoke has not passed is allowed, and the returned `gate.state` says so. The supervisor will not start it. Show that on the queue row.

#### `queuecancel` (line 414, logic at 3396)
Owner. Body `{id}` (the queue entry id, `q...`). `{ok: true, entry}`. Failures: `"No such queue entry."`, `"That entry is already <state>."`

#### `autoresume` (line 418, logic at 3602)
Owner. With no `set`, returns the current setting and the last ten attempts: `{ok, settings, log}`. With `set`, saves first and returns the same shape. `set` accepts `mode` (`"off"`, `"suggest"`, `"auto"`), `maxPerDay` (0 to 10), `minQuotaH`, `startAnytime`. Validation errors: `"mode must be off, suggest or auto"`, `"maxPerDay must be between 0 and 10"`.

#### `chat` (line 386, logic at 2576)
Member. Body `{q, history}`. `q` is cut at 800 characters. `history` is the last few turns as `[{q, a}, ...]`; the endpoint keeps the last 4. Returns:

```
{ ok: true, answer, model, grounded: { runs, logRuns, specs, at }, build }
```

The chat is read-only and answers only from the board's own data. Failures to design for:
- `"Ask a question first."`
- `{ok: false, needKey: true, error: "The chat needs a Gemini key before it can answer. ..."}` (server config; show the sentence, do not offer a fix in the UI)
- `"One question at a time: the last one is still being answered."` (a 3-second gate on double submits)
- `{ok: false, rateLimited: true, error: "Gemini's free tier is rate limited right now, so no answer came back. Try again in a minute."}`
- `"The board came back with no runs at all, so an answer would be a guess. Nothing was asked of the model."`
- `"The model did not answer: <reason>"`

#### `dispatch` (line 347, logic at 880)
Owner. This starts a real training kernel on a real Kaggle account and spends GPU quota. Body `{runId, member | memberKaggle, gateBypass}`. The endpoint enforces the smoke gate itself:

```
{ ok: false, blocked: "smoke", gate: {...}, error: "Smoke gate: <why>. Nothing was started." }
```

Success:

```
{ ok: true, kernel: "<kaggle kernel ref>", member: "<account label>", session: "s1abc",
  gate: { state: "pass" | "missing" | "running" | "stale" | "fail" | "self", why },
  gateBypassed: bool }
```

`gateBypass: true` works only for the owner, only when the gate is not `fail`, and it is recorded on the dispatch. The UI needs two taps for this button and must say which account it will start on before the second tap.

#### `doctorlink` / `doctorrevoke` (lines 380, 381, logic at 1696 and 1658)
Owner. `doctorlink {label}` mints a new read-only link and kills the old one in the same write: `{ok: true, build, id, created, exp, url}`. The `url` contains the key and is shown exactly once; it cannot be recovered later. `doctorrevoke {id}` returns `{ok: true, revoked: id}`.

#### `supervise`, `tickinstall`, `selftest`, and the supervisor-key actions
Not for the page. `supervise` runs the 10-minute pass by hand; `tickinstall` installs the trigger; `selftest` writes a health file. The board does not call any of them, and the rebuild must not either.

### 2.5 How the page knows who the owner is

There is no "am I the owner" action, and the page must not hardcode an address. Two ways, in order of preference:

1. **Ask a read that only the owner can have.** `memberlist` is owner-only and returns the joiner rows: the owner gets `{ok: true, members: [...]}`, everyone else gets `"Only the owner can read the member list."` One call on sign-in tells the page whether to draw the owner controls and fills the approve list at the same time. `autoresume` with no `set` works the same way if a second check is ever wanted.
2. **Draw the control and let the endpoint refuse.** If the probe fails, hide the owner controls; if a control is somehow reached, show the endpoint's sentence.

Never put the owner's email address in the front end. The current code does, in five files, and it is one of the things the rebuild removes.

### 2.6 Rate limits and what the UI does about them

The endpoint keeps small fixed-window counters in the Apps Script cache. They are enforced server-side and they return `{ok: false, error: "Too many attempts. Wait a few minutes and try again."}`.

| Counter | Limit | Scope | Which UI path hits it |
| --- | --- | --- | --- |
| `doctor-try` | 60 per hour | every `doctor` call, all links together | opening the doctor page |
| `doctor-fail` | 40 per hour | a wrong key | a bad link, or someone guessing |
| `doctor-mint` | 6 per hour | `doctorlink` | the "New doctor link" button |
| `member-approve` | 60 per hour | `memberapprove` | the owner approving accounts |
| `member-reject` | 60 per hour | `memberreject` | the owner removing accounts |
| `join:<email>` | 8 per hour | `kaggle` per address | saving a Kaggle key |
| `probe:<email>` | 10 per hour | `probe` per address | the join probe, including restarts |

Two more limits that are not counters:

- **One chat question at a time** (3-second gate on the same address), and Gemini's free tier can answer `429`, which comes back as `rateLimited: true`.
- **One writer at a time** for the store's read-modify-write paths. A busy lock answers `{"ok": false, "busy": true, "error": "The endpoint is busy. Try again in a moment."}`. Retrying once after a second is right; retrying in a loop is not.

The daily budget matters more than any single limit: the Apps Script account has 20,000 URL fetches a day for everything, including the supervisor. The endpoint already caches hard (board snapshot 3 minutes, a run row 90 seconds, the board view 30 seconds). A page that polls `runs` every 60 seconds and fetches `run` only when a row is opened stays inside it. A page that polls every 5 seconds will spend the day's allowance in an hour and break the supervisor.

---

## 3. The payloads the pages render

Every shape below is what the endpoint actually returns. `examples/` holds real captures from 25 December 2026, with email addresses replaced by the account label:

| File | Action | What it is |
| --- | --- | --- |
| `examples/board-runs.json` | `runs` | A full board payload, cut to two runs and one account, every other field as sent. |
| `examples/run-detail.json` | `run` | `flow-001` in full: four sessions, 60 ledger points, nine epochs of history, the best result. |
| `examples/quota.json` | inside `runs` | The quota view for one account, with the panel reading, the billed hours and the Kaggle kernel list. |
| `examples/queue.json` | `queue` | The queue view with nothing waiting. |
| `examples/resume.json` | `autoresume` | The auto-resume setting at its default, with an empty attempt log. |
| `examples/supervisor.json` | inside `runs` | When the supervisor last looked. |

### 3.1 The board payload (`runs`)

```
{ ok, build, ri, at,
  runs: [ <run row> ],
  quota: { ... },
  specs: [ { runId, title, held, job, gpu, targetSteps, epochs } ],
  supervisor: { lastTickAt, lastTickLocal, lastTickAgeMin, lastTickTriggered, scheduled, everyMinutes },
  smoke: { ready, runId?, title?, state?, step?, at? },
  queue: <queue view>,
  resume: { settings, log } }
```

`ri` is the run-intelligence build label. `at` is when this payload was built. `smoke` is the store's own smoke run (`ready: false` when there is none).

**A run row.** This is the object the board draws. In a list read, `points` and `history` are empty arrays and `ledger` is `false`; the `run` action fills them.

| Field | Type | Meaning, and how the page may use it |
| --- | --- | --- |
| `runId` | string | The run's identity. The only key to use for links and actions. |
| `title` | string | Human name. Fall back to `runId`, never to an empty cell. |
| `repo` | string | The model repo the run writes to. Not needed by the UI. |
| `state` | string | Always equal to `phase`. Use `phase`, and show `phaseLabel`. |
| `step` | int or null | Last step the run recorded. `null` means no step was recorded, not zero. |
| `member` | string | The account label (`heshamabdelgany`) or `"unassigned"`. Never an email. |
| `memberId` | string | The same label, or `""`. |
| `memberLabel` | string | The display label. Use this one. |
| `gpu` | bool | Whether the run uses a GPU. |
| `sessions` | array | Every session the run has written, oldest first (see below). |
| `recordState` | string | The run's own word about itself: `running`, `paused`, `finished`, `died`, `failed`. |
| `totalSteps` | int or null | What the run's own record says it has done. |
| `stepsLost` | int or null | Steps redone after a restart. |
| `updatedAt` | ISO string or null | When the run's own record was last written. This is the heartbeat. |
| `heartbeatAt` | ISO string or null | Same instant, named for what it proves. |
| `heartbeatAgeMin` | number or null | Age of that instant in minutes. |
| `exitCode` | int or null | The process exit code, when the record has one. |
| `dispatchedAt` | ISO string or null | When the supervisor last started it. |
| `targetSteps` | int or null | The plan's step budget. `null` means the plan is unknown. |
| `epochs` | int or null | The plan's epoch count, when the job config names one. |
| `stepsPerEpoch` | int or null | Measured from the ledger. |
| `planIncomplete` | bool | True when the plan still has steps to run. This is why a run can be `paused` rather than `finished`. |
| `points` | array | `[[isoTime, step], ...]`, thinned to at most 60, for the run's chart. |
| `history` | array | Per-epoch metrics (below). |
| `ledger` | bool | False when the ledger file was missing or too big to parse. If false, the chart is built from session points instead. |
| `best` | string or null | `"94.2%"`, or `null` when no epoch recorded a top-1. |
| `bestNum` | number or null | `94.2`. The number the sort uses. |
| `bestStep` | object or null | `{step, epoch, at}` of the best epoch. |
| `smokeRunId` | string or null | The smoke this run's gate reads. |
| `smoke` | bool | True when this run is itself the smoke. |
| `smokeReady` | bool | True when `smokeRunId` names a spec that exists. |
| `phase` | string | One of `waiting`, `starting`, `running`, `not_advancing`, `paused`, `finished`, `failed`. |
| `phaseLabel` | string | The words to show: `waiting to start`, `starting`, `running`, `not advancing`, `paused between sessions`, `finished`, `failed`. |
| `phaseWhy` | string | A full sentence saying why the endpoint decided that phase. Show it; it is the answer to "why does this say that". |
| `chip` | string | The chip word: `waiting`, `running`, `stalled`, `paused`, `done`. |
| `atLocal`, `lastMovedLocal` | string or null | `25 Dec 21:16 EET`. Preformatted for people. |

A session row: `{session, member, memberLabel, state, step, resumed, at, minutes, kernelStart, kernelEnd}`. `minutes` and the kernel times are `null` when the kernel did not write them.

A history row: `{epoch, step, at, train_loss?, val_loss?, top1?, top5?, source?}`. `top1` and `top5` are fractions from 0 to 1, not percentages; multiply for display. A field the run did not record is absent, not zero.

### 3.2 The quota view (inside `runs`, also the whole of `examples/quota.json`)

The top level says where every number came from and when it was read: `limitH` (30), `warnAt` (`[0.7, 0.9]`), `since`, `window` (with `resetAt` and `hoursToReset`), `allowanceNote`, `rule`, `billedFrom`, `panelFrom`, `panelReadAt`, `panelReadAtLocal`, `kaggleListFrom`, `kaggleListAsOf`, `kaggleListAsOfLocal`.

One entry per account in `members[]`:

| Field | Meaning |
| --- | --- |
| `kaggle` | The Kaggle username. This is the account's name on the board. |
| `measured` | False when no number exists for this account this week. |
| `usedH`, `hoursLeft`, `usedPct` | `null` when not measured. Never render these as 0. |
| `usedFrom` | `"kaggle panel"`, `"supervisor billing"`, or `null`. |
| `panel` | The Quotas panel reading: `{usedH, totalH, leftH, raw, readAt, readAtLocal, ageH, thisWeek, source}`. |
| `panelLastWeek` | A reading from before this week's reset, kept as history and never shown as this week's usage. |
| `billedMeasured`, `billedH`, `handH`, `handNote`, `billedTo`, `billedToLocal`, `cpuH` | The supervisor's own billing, kept separate so a disagreement is visible. |
| `gapH` | Panel reading minus billed hours. `null` unless both exist. |
| `sessions`, `sessionCount`, `newestSessionAt`, `newestSessionAtLocal` | The sessions billed to this account, newest first. |
| `kaggleList` | `{username, at, kernels:[{ref, lastRun, lastRunLocal}], kernelsInWindow, newestStart, listed, error}`: what Kaggle says is on the account. |
| `running` | `{runId, title, step, recordAt, recordAtLocal, recordAgeMin}` or `null`. |
| `level` | `0`, `0.7` or `0.9`: the warn threshold crossed. |
| `warned` | The last warning the supervisor sent, or `null`. |
| `countedSince` | When the supervisor started counting this account. |

### 3.3 The run detail (`run`)

The same object as a run row with `points`, `history` and `ledger` filled, plus `stepsPerEpoch`. `examples/run-detail.json` is `flow-001`: `state: "paused"`, `step: 23251`, `targetSteps: 84880`, `epochs: 80`, `best: "94.2%"`, `planIncomplete: true`, and the sentence `"the session ended cleanly (exit 0) with steps left in the plan; nothing is running"`.

That example is worth reading closely, because it is the exact case the current app kept getting wrong: a run that stopped at 23,251 of 84,880 steps with exit code 0 is **paused**, not finished, and its last record is more than 20 hours old.

### 3.4 The pick view (`pick`)

```
{ ok, runId, gate: <gate view>,
  pick: { ok, runId, needH, fastestRate,
          recommended: <candidate> | null,
          candidates: [ <candidate> ],
          at, note } }
```

A candidate: `{kaggle, label, eligible, score, why: [sentence], blockers: [sentence], numbers: {usedH, hoursLeft, usedFrom, stepsPerMin, sampleCount, panelReadAt, panelReadAtLocal, running, level}}`.

- `needH` is how long this run needs at the fastest measured speed, or `null` when the run has no step target or no speed has been measured.
- `eligible` is the endpoint's verdict. `blockers` says why not, in a sentence: no hours left, not enough hours for this run, or a run already holding the account.
- `score` is the ranking number. Do not invent your own ranking; show theirs if you show one at all.
- `recommended` is the first eligible candidate, or `null` when nothing can take the run. When it is `null`, the page must say so and must not pre-select an account.
- `why` is the case for that account, already written as sentences with their sources ("6.4 h used, 23.6 h left this week (Kaggle's own Quotas panel, read 25 Dec 19:24 EET)"). Show them; they are the point of the screen.
- No email address is in this payload: the endpoint strips it.

### 3.5 The gate view (`gate`, and inside `pick`)

```
{ ok, runId,
  gate: { state, why, smokeRunId?, smoke?, checkedAt },
  spec: { runId, title, targetSteps, smoke, smokeRunId, held } }
```

`state` is one of:

| State | Meaning | May the owner start anyway? |
| --- | --- | --- |
| `pass` | A smoke reached at least 90% of its own step budget within the last 7 days. | It is not needed. |
| `self` | This run is the smoke. | Not needed. |
| `missing` | No smoke is named, or the named one does not exist. | Yes, with an explicit override. |
| `running` | The smoke is running now. | Yes, with an explicit override. |
| `stale` | The last passing smoke is more than 7 days old. | Yes, with an explicit override. |
| `fail` | The smoke failed, or stopped short of its budget. | **No.** The endpoint refuses even with the override. |

`smoke` (when present): `{runId, phase, phaseLabel, step, budget, needStep, at, atLocal, ageH, memberLabel, phaseWhy}`. `needStep` is the step the gate requires. `why` is a sentence to show as-is.

### 3.6 The queue view (`queue`, and inside `runs`)

```
{ at, checkedAt, waiting, freeAccounts: [kaggle],
  night: { open, text, startHour, endHour, tz },
  longRunH,
  entries: [ { id, runId, title, want, priority, deadline, note, state,
               createdAt, gateAtAdd, dispatch: {at, account, session} | null,
               position: int | null, waitingWhy: string | null, ready: bool | null } ] }
```

- `state` is `waiting`, `dispatched` or `canceled`.
- `position` is the place in the line, counting only waiting entries.
- `waitingWhy` is a sentence saying what it is waiting for. `ready` is `true` only when nothing blocks it. In a deep read (the `queue` action, and the first four entries of the board payload) these are filled; otherwise `ready` is `null` and `waitingWhy` is the last recorded reason.
- `night.text` is already a sentence: `"the night window opens at 22:00 Cairo, in about 1 h"`.
- The queue lives in the store and the supervisor starts what it can, one entry per tick. The page never starts a queued run itself.

### 3.7 The auto-resume setting (`autoresume`, and `resume` inside `runs`)

```
{ settings: { mode: "off" | "suggest" | "auto", maxPerDay, minQuotaH, startAnytime,
              updatedAt, updatedBy },
  log: [ { runId, attempts, day, lastAt, lastAtLocal, lastWhy, lastMember, lastMode } ] }
```

`log` is the last ten attempts, newest first, and `lastMember` is a label. The default is `mode: "suggest"`, `maxPerDay: 2`, `minQuotaH: 1.5`, `startAnytime: false`.

### 3.8 `joinstatus`

```
{ ok, build, email, next, member, approved, hasKey, pending, rejected, probe }
```

`next` is the only field the flow needs; the booleans are there so a page can explain itself. The five values and their order are in section 2.4.

### 3.9 `memberlist` (the owner's approve table)

```
{ ok, build, at,
  members: [ { email, kaggle, mode, approved, pending, rejected,
               hasKey, kaggleOk, kaggleAt, savedAt, approvedAt, rejectedAt,
               probe: { state, at, kernel, kaggle?, cpu?, note? } | null } ] }
```

One row per stored member record, sorted by address. This is the only action that shows the owner someone else's evidence, and it is owner-only. The sentences to build from each row are in section 2.4. There is no token and no key in the answer, so it is safe to render as-is.

### 3.10 Chat

```
{ ok: true, answer, model, grounded: { runs, logRuns, specs, at }, build }
```

`grounded` counts what the answer was built from. Show it under the answer as provenance ("answered from 8 runs, 8 specs, read 25 Dec 21:21").

### 3.11 Failure shapes

Every failure is HTTP 200 and looks like one of these:

```
{ ok: false, error: "<a sentence for a person>" }
{ ok: false, join: true, error: "Join the board first: ..." }
{ ok: false, busy: true, error: "The endpoint is busy. Try again in a moment." }
{ ok: false, blocked: "smoke", gate: {...}, error: "Smoke gate: ... Nothing was started." }
{ ok: false, code: "not-approved", error: "The owner has to approve this address ..." }   // only from a deployment older than +probefirst
{ ok: false, needKey: true, error: "The chat needs a Gemini key ..." }
{ ok: false, rateLimited: true, tried: [...], error: "Gemini's free tier is rate limited ..." }
{ ok: false, probe: { state: "running" | "failed" | "none", ... }, error: "..." }
```

There is also the failure that never reaches the endpoint: the network. The page must treat a timeout or a failed fetch as its own state, keep the last good reading, and say when that reading was taken.

---

## 4. The screens

Ten screens or flows. Each entry says what it is for, what it reads, and what it must be able to show. The per-control checklist is in section 6.

### 4.1 Sign in

**Purpose:** get a Google identity and an ID token.
**Reads:** nothing from the endpoint until signed in.
**Shows:** a sign-in panel with one button; the signed-in address and a sign-out control once in; a specific message when sign-in fails, because Google fails in ways a person can fix: a blocked popup, an account that needs verification, an in-app browser (WhatsApp, Instagram and similar block Google sign-in outright and must be named as the cause).
**States:** signed out, signing in, signed in, sign-in failed (with the reason and a retry), in-app browser.

### 4.2 Join and approval

**Purpose:** turn a signed-in stranger into a member. The person gives their Kaggle username and key at join time, the endpoint runs a real probe kernel on their account, and the owner decides with that result in front of him. A failed probe is a reason to decline.

**Reads:** `kaggle` on submit, `probe` while the kernel runs, `joinstatus` for where the person stands; on the owner's side `memberlist` for the rows, then `memberapprove` or `memberreject`.

**Shows:** one screen that changes with `next`:

1. `add-key`: the join form. Name, the signed-in address (read only, because it is the identity), Kaggle username, Kaggle key. One button. A whole `kaggle.json` pasted in the key field is accepted. This is also the state for an approved person who has not saved a key yet.
2. `waiting-probe`: "Kaggle accepted the key. A small test kernel is running on your account." Poll `probe` every few seconds, stop after a few minutes with a retry.
3. `waiting-approval`: "The test kernel finished. The owner is looking at the result." No form, no retry loop, a refresh control.
4. `member`: the board opens.
5. `rejected`: "The owner did not approve this account." No retry loop.

**On the owner's side:** a joiner list from `memberlist`, one row per person, with the name, the address, the Kaggle username, the probe sentence and the time it ran, and two buttons. The sentence comes from the row, in this order:

| Row | Sentence beside Approve |
| --- | --- |
| `probe.state === "ok"` | "Kaggle accepted the key and this account ran a real kernel at <probe.at>" |
| `probe.state === "running"` | "The probe is running" |
| `probe.state === "failed"` | "The probe failed: <probe.note>" |
| `hasKey === false` | "No key yet" |

Approve calls `memberapprove`; decline calls `memberreject`. When the probe failed, the row says so and the reason not to press Approve is on screen next to it. After either action, re-read `memberlist` rather than guessing the new state.

**The rule that must not break:** nobody is a member until the owner approves, whatever the probe said. The probe proves the account can run; it is not an approval. The endpoint keeps `pending: true` and `approved: false` until the owner acts, and the page must never treat a passed probe as membership.

### 4.3 Board

**Purpose:** the whole team's runs in one view, with an honest statement of how old the numbers are.
**Reads:** `runs` on load and on a slow poll; `run` when a row is opened.
**Shows, in this order:**

1. A **freshness header**: when the supervisor was last asked, how old the newest run record is, and a `STALE` flag when nothing has moved for 20 minutes or more. The header must lead with the data's clock, never with "as of now".
2. **Quota warnings**, when any account has crossed 70% or 90% of its weekly hours.
3. **Account cards**, one per account: the Kaggle name, hours used and left with their source and read time, what it is running right now, whether it is free, and (for the owner) a remove control. The joiner list sits beside the cards, built from `memberlist`: one row per person waiting, with the probe sentence and Approve and Decline.
4. **The queue panel** (owner): what is waiting, its position, what each entry is waiting for, and a cancel button per entry.
5. **The auto-resume panel** (owner): the three modes, the caps, and the recent attempts.
6. **The runs toolbar:** search, state chips with counts, a sort control, and (when the store has one) a "run the smoke" button.
7. **The run list:** one row per run. Each row shows title and id, the phase word and its chip, the account label, step against the plan's budget, the best result, how long ago the record moved, and the sentence `phaseWhy` when it is open.
8. **The run detail** (expanded row or a route): the chart of `points`, the history table, every session with its state and step, the best step, and the start panel.

**States:** loading (saying what it is waiting for), empty (no runs at all, which is different from a failed read), error (the read failed: keep the last good snapshot, say when it was taken, offer a retry), stale (a reading that is old but real), partial (some rows are showing an older reading than others, and the page says which).

### 4.4 The start panel

**Purpose:** start one run on one account, with the smoke gate in front of it and the recommendation explained.
**Reads:** `pick` (which also returns the gate) for the run; `dispatch` to start.
**Shows:** the gate state and its sentence; the recommended account and why; every candidate account with its numbers, its reasons and its blockers, ineligible ones disabled; the estimated length (`needH`) or "unknown" when there is no step target; and, when the gate is not `pass`, an explicit "start anyway" override that is disabled when the gate is `fail`.
**Two-tap start:** the first tap arms the button and repeats exactly what will happen ("tap again to start flow-001 on heshamabdelgany"); the second starts it. This is a real GPU spend, so it gets one confirmation.
**States:** gate not read yet, reading, read, no account can take it, gate failed, starting, started (show the kernel ref and the session), start refused (show `error` and the gate).

### 4.5 Queue

**Purpose:** put a run in line and see what the line is waiting for.
**Reads:** the `queue` view (or `runs`), `queueadd`, `queuecancel`.
**Shows:** the form (run spec, priority, optional deadline, optional account, note), the two-tap confirm with a summary of exactly what will be queued, then the list: position, title, priority, deadline, requested account, the gate state at the time it was added, and the sentence saying why it has not started.
**States:** the spec list loading (say "reading the run list", never "nothing to queue"), no specs at all, form invalid, queued (with the gate warning if the smoke has not passed), queue empty, entry canceled, cancel refused.

### 4.6 Auto-resume settings

**Purpose:** decide what happens when a session dies with steps left.
**Reads:** `autoresume`.
**Shows:** three modes as a single choice (off, suggest only, restart automatically), one sentence explaining the selected mode, the caps (restarts per run per day, minimum hours left on an account), and the recent attempts with their reasons.
**States:** saved, save failed (say so and keep the old choice visible), no attempts yet.

### 4.7 Operations

**Purpose:** the owner's working view: what needs a decision, what each account is doing, every run as a table, and the live event stream.
**Reads:** `runs`, `doctorlink`, `memberapprove`, `memberreject`.
**Shows:** a "needs you" block (runs that stopped and will not come back on their own); an accounts table (quota, what it is running, whether a token is on file); a runs table with search, sort, state filters and expandable rows; a live stream of the newest events across all runs; and a "new doctor link" control that shows the link exactly once.
**States:** signed out, signed in but not the owner (say so; do not render an empty page), loading, error, empty.

### 4.8 Experiment log and compare

**Purpose:** compare the settings and results of runs, field by field.
**Reads:** the public experiment log (`log.json`, published by the store's export; the current page reads the public copy and a local copy and takes the newer one).
**Shows:** a table of 34 fields in five groups (Model and data, Training, Harness, Launch, Result) with one column per run. Each cell carries its value and the file it came from. A missing value is shown as missing, never as zero. The compare view takes two to four selected runs and lists only the fields that differ, with a count ("7 of 21 compared fields differ") and the partial cases named.
**States:** no runs, one run selected ("pick one more to compare"), nothing differs, some fields missing on one side.

### 4.9 Chat

**Purpose:** ask about the board in plain English or Arabic and get an answer built only from the board's own data.
**Reads:** `chat` with the last few turns as history.
**Shows:** the read-only notice, example questions, the conversation, and the provenance line under each answer. When the answer says something is not recorded, that is the correct answer and the page must present it as one, not as an error.
**States:** signed out, not a member, empty (no question yet), thinking (one question at a time), answered, rate limited, model not configured, model failed.

### 4.10 Doctor

**Purpose:** a read-only view for someone outside the team, opened by a link, with no sign-in.
**Reads:** `doctor` with the key from the URL fragment.
**Shows:** for each run, its state, step, account label, best result, session count and when it last moved, plus the chart points. No names, no emails, no controls that write.
**States:** checking the link, invalid or revoked link (say so, show nothing else), loaded, refresh failed (keep the last good reading and say when it was taken).
**Rule:** the key goes in the fragment and is removed from the address bar as soon as it is read, so it does not sit in history or a referrer.

---

## 5. Rules the UI must not break

These are requirements, not style advice. Each one is testable, and each one exists because the current front end breaks it somewhere.

**R1. Never invent a number.** Every figure on screen comes from a field the endpoint sent. No estimating, no averaging, no "about", no filling a gap with a plausible value. If the endpoint does not send it, the page does not show it.

**R2. An unknown is shown as unknown, not as zero.** `null` is not `0`. An account with no quota reading shows "not counted" and says why, not "0 h used, 30 h left". A run with no recorded step shows "no step recorded", not "step 0". A run with no result shows "no result", not "0%". A missing plan shows "plan unknown", not "100% complete".

**R3. Every figure carries its source and the time it was read.** The payload already says where each number came from (`usedFrom`, `panelFrom`, `billedFrom`, `panelReadAt`, `kaggleListAsOf`, `updatedAt`, `heartbeatAgeMin`). Show it next to the number or on tap. "3.6 h left, Kaggle's Quotas panel, read 25 Dec 19:24 EET" is the standard; "3.6 h left" alone is not.

**R4. A failed read keeps the last good snapshot and says how old it is.** A page that cannot reach the endpoint must not blank the screen and must not show stale numbers as if they were live. Keep the last payload, mark it with the time it was read, and offer a retry. This includes partial failure: if some rows are older than others, say which.

**R5. One source of truth: the endpoint.** No second database, no local mirror of run state, no direct read of the private store. (The one allowed exception is the published experiment log, which is a public file with no secrets in it.) Every run, account, quota and queue fact comes from `runs`, `run`, `pick`, `gate` or `queue`.

**R6. The state word comes from the endpoint.** The page displays `phase`, `phaseLabel`, `chip` and `phaseWhy`. It never computes a state from timestamps, never maps a state to a different word, and never overrules the endpoint. If the phase looks wrong to a reader, `phaseWhy` is the answer.

**R7. Nobody is a member until the owner approves.** The person submits their Kaggle username and key at join time and a probe kernel runs on their account; the owner decides after seeing that result. The probe is evidence, never an approval: no screen may tell someone they are a member before `joinstatus` says `member`, and no screen may set or imply approval on its own. The endpoint keeps `pending: true` and `approved: false` until the owner acts, so a passed probe alone opens nothing.

**R8. Starting a run is a deliberate owner action.** The start button shows which account it will use, requires a second confirming tap, and is blocked by a failed smoke with no override. The page never starts anything on its own, and never starts a queued run.

**R9. Owner controls are hidden for everyone else, and the endpoint's refusal is shown as-is.** Hiding is courtesy; the endpoint is the gate. When it answers `"Only the owner can do that."`, show that sentence.

**R10. No secret in the browser.** The only credential the page holds is the Firebase web config. No Kaggle keys, no store tokens, no Gemini key, no supervisor key, no doctor link keys kept after use.

**R11. The page never writes.** Every change is an action call to the endpoint. No direct writes to any database, including Firestore.

**R12. Stay inside the read budget.** Poll `runs` no faster than once a minute, and only while the tab is visible. Fetch `run` when a row is opened and on an explicit refresh. Every screen that shows live data also shows when it was read.

**R13. It has to work on a phone.** The owner uses this on a phone more than a desktop. One column at 360 px, no horizontal page scroll, tap targets at least 44 px, tables that scroll inside their own box.

---

## 6. Acceptance list

The owner's own words for what he wants: *a clean interface with no comments in the code, everything working, every button verified and every state checked, an ideal interface.* That is the bar. Turned into checks a builder can be held to:

**A1. No comments in the code.** No `//`, no `/* */`, no `<!-- -->`, no commented-out code, no `TODO` or `FIXME` blocks, no dead functions. Names and structure carry the explanation. (The reference code in this kit is full of comments because it is a working record; it is not a model to copy.)

**A2. Every control is wired.** Each button, link, input, select, checkbox and row does something real: it calls an endpoint action, changes a filter, opens a view, or navigates. Nothing is decorative, nothing has an empty handler, nothing is present but hidden with no way to reach it.

**A3. Every state is designed.** For each screen: loading, empty, error, unknown, stale, partial, unauthorized, rate limited, and offline. No blank panels, no bare spinners without a sentence, no "something went wrong".

**A4. Each screen walks end to end.** Sign in, join, board, open a run, read the gate, start or queue, watch the queue, change auto-resume, read Operations, compare two runs, ask the chat, open a doctor link. No dead end, no step that requires a reload to continue.

**A5. Every number is traceable.** Tapping or hovering a figure shows its source and the time it was read (R3).

**A6. Clean console.** No errors, no unhandled promise rejections, no 404s for assets, in a full walkthrough.

**A7. Accessible basics.** Every input has a label, every button is a `<button>`, focus is visible, the page works with the keyboard alone, and colour is not the only carrier of state.

**A8. Phone first.** 360 px wide, nothing clipped, no horizontal page scroll (R13).

**A9. Sign-in works on the deployed domain.** The domain is added to Firebase Authentication's authorized domains and a real Google sign-in completes there.

### 6.1 The control checklist

One line per control. The builder fills in the last column with what it verified, and the owner can spot-check any line.

| # | Control | Screen | Calls | When it fails, show |
| --- | --- | --- | --- | --- |
| 1 | Sign in with Google | Sign in | Firebase Auth popup, then `joinstatus` | The reason: popup blocked, account needs verification, in-app browser, unauthorized domain. Never a silent no-op. |
| 2 | Sign out | Any | Firebase sign-out | The reason, and stay signed in rather than half out. |
| 3 | Join form: name, address (read only), Kaggle username, key, submit | Join | `kaggle` | The endpoint's sentence: key empty, Kaggle rejected it (401/403), username needed, Kaggle did not answer, saving failed. Never "saved" unless `ok` came back. |
| 4 | Probe status poll | Join, step 2 | `probe` | Running, failed with the note, stopped after a few minutes with a retry. |
| 5 | Refresh my status | Join, step 3 | `joinstatus` | Still waiting, now a member, or declined. Never an empty screen. |
| 6 | Joiner list refresh, then Approve this account (owner) | Joiner list | `memberlist`, then `memberapprove` | The list read fails: keep the last rows and say when they were read. Approve fails: "Which email address should be approved?", the rate limit, owner-only refusal. |
| 7 | Decline this account (owner) | Joiner list | `memberreject` | "No record for that address", the rate limit, owner-only refusal, and the row refreshed from `memberlist` afterwards. |
| 8 | Refresh the board | Board | `runs` | Keep the last reading, say when it was taken, offer retry. |
| 9 | Search runs | Board | none (local filter over the last payload) | "No run matches \"<text>\"", with a clear button. |
| 10 | State chips (all, running, waiting, paused, done, stalled) | Board | none | The chip shows its count; an empty result says "no runs in this state". |
| 11 | Sort (newest, best, name) | Board | none | Runs with no result sort last and say "no result". |
| 12 | Account card (filter) | Board | none | The count line names the filter and offers "show every account". |
| 13 | Open a run row | Board | `run` | "This run could not be read at HH:MM" with a retry, and the row keeps what it already had. |
| 14 | Load the gate and accounts ("check it now") | Start panel | `pick` | "The gate could not be read: <reason>" with a retry. |
| 15 | Choose an account (radio) | Start panel | none | Ineligible accounts disabled, with their blockers written next to them. |
| 16 | Start anyway (override checkbox) | Start panel | none | Not offered at all when the gate state is `fail`. |
| 17 | Start (two taps) | Start panel | `dispatch` | The gate sentence, the busy lock, "Nobody with a Kaggle token", owner-only refusal. Show the kernel ref on success. |
| 18 | Run the 100-step smoke | Board toolbar | `dispatch` on the smoke run | The same failures as start, plus "there is no smoke spec in the store". |
| 19 | Queue a run (open the form) | Board or Operations | none, reads `specs` from the last payload | "Reading the run list" until a read has actually returned; "no run specs in the store" only after that. |
| 20 | Queue form: run spec, priority, deadline, account, note | Queue dialog | `queueadd` on save | Field-level validation (a deadline that cannot be parsed), the endpoint's sentence, and the gate warning when the smoke has not passed. |
| 21 | Review, then confirm (two taps) | Queue dialog | `queueadd` | The summary of exactly what will be queued, and the endpoint's refusal if it changes its mind. |
| 22 | Cancel a queue entry | Queue panel | `queuecancel` | "That entry is already <state>", "No such queue entry", and the list refreshed from the answer. |
| 23 | Auto-resume mode (three buttons) | Auto-resume panel | `autoresume` with `set` | The save failure, with the previous choice still shown. |
| 24 | New doctor link (owner) | Operations | `doctorlink` | The rate limit, owner-only refusal, storage failure. Show the link once, with a copy control, and say the old link is now dead. |
| 25 | Refresh (doctor page) | Doctor | `doctor` | Keep the last reading, say when it was taken. |
| 26 | Theme toggle | Any | none | The choice persists locally. |
| 27 | Experiment log: select runs to compare | Experiment log | reads the public `log.json` | "Pick one more to compare"; a missing value shows as missing. |
| 28 | Experiment log: compare | Experiment log | none | "Nothing differs" or "N of M compared fields differ", with partial cases named. |
| 29 | Chat: send a question | Chat | `chat` | One-at-a-time, rate limited, not configured, model failed. Never an empty bubble. |
| 30 | Chat: example question chips | Chat | `chat` | Same as above; the chip fills the box, it does not send. |
| 31 | Navigation links (board, Operations, experiment log, chat) | Any | none | A missing page is a build error, not a state. |

Anything not on this list is either not needed or is a fault to remove. There is no "Add member" button in the rebuild: joining is a form the person fills in, and approval is a decision the owner makes on the joiner list (rows 3 to 7).

### 6.2 The join flow, as the endpoint serves it

The order is: key and probe first, the owner's decision second.

1. The person signs in and submits their name, their address, their Kaggle username and their Kaggle key.
2. `kaggle` checks the key against Kaggle, stores it, and pushes the probe kernel. The record is stored with `pending: true` and `approved: false` for anyone not already approved, so the stored key opens nothing.
3. `probe` reports the outcome of that kernel, and records it on the same row: `ok`, `running` or `failed`, with the time and Kaggle's own status.
4. `memberlist` gives the owner one row per person: the address, the Kaggle username, whether Kaggle accepted the key, the probe state and when it ran. The row is what the approve decision is made from.
5. `memberapprove` makes them a member once the probe has passed. `memberreject` declines and drops the stored key, so a later approval asks for the key again.

Three things a builder must not do here, because the endpoint's guarantee depends on them:

- **Do not treat a passed probe as membership.** `chatAllowed()` refuses a record that is `pending` or `approved: false`, and that is the only thing standing between a stranger and the board. The page reads `joinstatus.next`; it never decides.
- **Do not approve on the person's behalf.** `memberapprove` is owner-only and the endpoint refuses anyone else with `"Only the owner can approve a member."`
- **Do not keep the key anywhere.** It goes to the endpoint in one request and is never stored in the browser, never logged, and never shown again.

`version` must answer with a build containing `+probefirst`. On the build before it, `kaggle` refused a key from anyone not already approved, so the form in step 1 was refused before Kaggle was ever called. If the page is talking to that older build, show the refusal sentence as it comes and say the deployment is behind; do not invent a different message.

---

## 7. The current front end, and what is wrong with it

### 7.1 The reference files

`reference/` holds the deployed front end exactly as served today, plus the backend for reading the contract at its source. None of it is minified.

| File | What it is |
| --- | --- |
| `index.html`, `app.v4.js`, `styles.v3.css`, `styles.v2.css`, `theme.js` | The board: sign-in, join, account cards, queue panel, auto-resume panel, runs table, run detail, start panel, queue dialog. |
| `ops.html`, `ops.v2.js` | Operations: needs-you block, accounts table, runs table, live stream, doctor link. |
| `experiments.html`, `experiments.v1.js`, `experiments.v1.css`, `log.json` | The experiment log and its compare view, with the 34 field definitions and five groups. |
| `chat.html`, `chat.v1.js`, `chat.v1.css` | The chat. |
| `doctor.html` | The read-only doctor page. It carries its own copy of the endpoint URL and the Firebase config because it must work with no sign-in. |
| `endpoint.gs` | The backend, 3,709 lines at commit `d44dc21`. The contract in section 2 is read from this file. |

Two things to know before reading it:

- The board is not one page of one app. It is five static pages with four separate JavaScript files, each with its own copy of the endpoint call, the sign-in wiring and the config (the doctor page carries its script inline, which is a fifth copy). That duplication is a fault in itself.
- The front end writes to Firestore. You will see `setDoc`, `onSnapshot`, `deleteDoc` and a `jobs` collection. The rebuild removes all of it.

### 7.2 What is wrong, so the rebuild does not copy it

**F1. Two sources of truth.** Every board sync writes each run into a Firestore `jobs` document, then renders from a listener on that collection, and separately merges in runs from the store's published log (`allJobs()` = Firestore rows + `specJobs()`). The same screen therefore mixes three readings: the endpoint's live answer, a browser-side copy of it, and a static log file fetched straight from the public dataset. When they disagree the page shows both, which is how the board came to say 12 runs in one place and 8 in another, and how a run removed from the board reappeared. **In the rebuild: `runs` is the only source. No mirror, no listener, no second fetch.**

**F2. The best column.** Three different values are in play: the endpoint's `best` and `bestNum`, the `bestStep` from the run's own history, and `specBest` parsed from the published log. The cell could show one number while the sort used another, and a run with no result used to sort as if it had one, because a NaN comparator leaves the order untouched. It was patched to sort no-result runs last, but the column and the sort still read different fields. **In the rebuild: one number from the endpoint (`bestNum`), displayed as `best`, sorted by `bestNum`, and the words "no result" when it is null.**

**F3. The Operations table.** It is a second implementation of the board's table: its own search, its own sort, its own state chips, its own row detail, its own copy of the endpoint call. It reads a different source from the board (Firestore rows, not the endpoint's payload), so the two pages can disagree about how many runs exist. It was missing the chat link, the theme toggle, search, sort and clickable rows for a while, and each was added separately. **In the rebuild: one table component, one data source, one detail panel. Operations is the board plus the owner's extras, not a second app.**

**F4. The queue form's first second.** The form opens before the run list has arrived. For that first second it says "Reading the store's run list..." and the save button is disabled, and if the list never arrives it says "No run specs found in the store, so there is nothing to queue", which reads as "you have nothing" rather than "the read failed". The account dropdown is built from the quota view, which may also still be empty, so the list of accounts fills in under the reader's finger. It also needs a second tap to confirm, with the first tap only changing the button's label. **In the rebuild: open the form in a skeleton state with the controls disabled and one sentence saying what is being read; fill the run list and the accounts from the same payload before enabling anything; never say "nothing to queue" until a read has actually returned; and keep the two-tap confirm, but say what will happen in a line above the button.**

**F5. The account filter.** The chips and cards are built from Firestore member rows, and they filter runs by `memberId`, while the endpoint names each run's account with `memberLabel` (the Kaggle username) and sends `memberId` as the same label or an empty string. Matching had to grow a fallback that compares the account's name and address against the run's label. A run whose account was never recorded says `unassigned` and matches no account at all, so choosing an account can show zero runs while the board clearly has twelve. **In the rebuild: build the account list from `quota.members` and the labels actually present on runs; give `unassigned` its own filter entry; and when a filter yields nothing, say "no runs on this account" and offer to clear it.**

**F6. Smaller faults worth not repeating.** A header button called "Add member" that is never shown and has no handler. A `failed` run whose chip says `stalled` while its label says `failed`, so the same row carries two words. A "remove run" button that deletes the browser-side copy and leaves the run in the store, so it comes back on the next read. Three different refresh cadences for one picture (a Firestore listener, a 60-second sync, a 5-minute version check). A doctor page with its own copy of the config and the endpoint URL.

---

## 8. Which builder to use

All three can produce a front end that calls an existing HTTPS endpoint from the browser. They differ in what they generate by default and how much of their own backend they push at you.

### 8.1 Bolt.new (recommended first)

Bolt scaffolds a Vite + React single-page app by default and runs it in the browser. The build output is static files, which is exactly what this app needs: no server, no database, one `fetch` to the endpoint. It imports a GitHub repository, and it publishes either to Bolt's own hosting or to Netlify through a first-party integration. There is a real gotcha: choose the hosting provider **before** the first publish, because a project published to Bolt hosting cannot later be moved to Netlify.

**What it needs as input:** this kit, the `reference/` folder, the `examples/` folder, the endpoint URL, and one sentence of framing ("static SPA, front end only, no backend, no database, one existing endpoint").
**Static site that calls an existing endpoint:** yes, that is its default shape.
**Watch for:** it may reach for Supabase or its own cloud for anything that looks like state. Say no to both in the first message.

### 8.2 v0 (recommended second)

v0 is Vercel's builder. It defaults to Next.js and is happiest building full-stack, but it takes an existing repository (or a ZIP upload) and can call external APIs; environment variables are available if anything needs them, which here it does not. The output can be a static export deployed anywhere, or a Next app on Vercel where only the browser code talks to the endpoint.

**What it needs as input:** the same kit and folders, imported as a ZIP or a repo.
**Static site that calls an existing endpoint:** yes, with an explicit instruction: "no server routes, no server actions, no database, no integrations; a client-side app that calls one existing endpoint; static export". Without that sentence it will generate API routes you do not want.
**Watch for:** it will want to add a database or an integration. It also keeps the code in a real repo, which is a genuine advantage if the front end is going to be maintained.

### 8.3 Lovable (workable, third)

Lovable can call any external API and documents how, including the case with no credentials at all, which is this one. The catch is its stack: new projects use TanStack Start, which runs server-side code and needs a server-capable host, and it bundles a managed backend (database, auth, functions) that this app does not want. Older React + Vite projects in Lovable do compile to static files.

**What it needs as input:** the kit and folders, plus an explicit "React + Vite, no Supabase, no Lovable Cloud, no backend" in the first message.
**Static site that calls an existing endpoint:** possible, but it is swimming against the platform's default.
**Watch for:** it may route calls through its connector gateway or add its own auth. Neither is needed: sign-in is Firebase, and the endpoint takes a Firebase ID token.

### 8.4 What every builder needs, and what none of them needs

Give every builder: this document, `reference/`, `examples/`, the endpoint URL, the Firebase web config (it is public and it already ships to every visitor), and the sentence "front end only, static, one existing endpoint, no backend".

Give no builder: any Kaggle key, the Hugging Face token, the Gemini key, the supervisor key, a doctor link, or a member's email address. None of them is needed to build or run the front end, and all of them live on the server side of the endpoint.

---

## 9. What must never appear in the new front end

| Never in the browser | Where it belongs |
| --- | --- |
| A member's Kaggle username and key | Apps Script script properties, written only by the `kaggle` action |
| The Hugging Face token | Apps Script script properties |
| The Gemini key | Apps Script script properties |
| The supervisor key | Apps Script script properties |
| A doctor link key | Nowhere after the page reads it: strip it from the address bar |
| Member email addresses | Only in the owner's joiner list, because `memberlist` is what he approves from. Nowhere else: run rows, account cards and the doctor page carry account labels, and nothing shows an address to a non-owner |
| The private store's URL | The endpoint |

Public and fine to keep in the code: the endpoint URL, the Firebase web config (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`), and the public experiment log URL `https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/experiments/log.json`.


About the `apiKey` in that config: it is a Firebase web key, not a credential. It identifies the project to Google and it is already in every visitor's browser; what protects the project is the list of authorized domains and the server-side rules, not this string. It is needed for sign-in, so it stays. Nothing else in the kit looks like a key, because nothing else is one.

---

## 10. The walkthrough to accept the rebuild

Run this on the deployed site, on a phone, signed in as the owner. Every step has to pass before the new front end replaces the current one.

1. Open the site signed out. It asks you to sign in, and nothing else pretends to work.
2. Sign in with Google. The board opens, or the join form opens if this address is not approved.
3. Fill the join form with a real Kaggle username and key. The page says the probe is running, then that the owner is looking at the result.
4. As the owner, open the joiner list (`memberlist`). The row shows the address, the Kaggle username, that Kaggle accepted the key, the probe outcome and the time it ran. Approve it; the person's board opens on their next refresh. A declined row drops the key.
5. Read the freshness header. It names a time and an age, and says `STALE` if nothing has moved for 20 minutes.
6. Read the account cards. Each shows hours used and left with a source and a read time, or "not counted" with the reason. None shows a zero it cannot prove.
7. Filter by one account. The count line names the filter, and "show every account" clears it.
8. Sort by best. Runs with no result are last and say "no result".
9. Open `flow-001`. It reads paused, step 23,251 of an 84,880 budget, best 94.2%, and the sentence saying the session ended cleanly with steps left.
10. Open the start panel for a run with no passing smoke. The gate says what is missing, the start button is disabled, and "start anyway" is offered (and is not offered at all when the gate is `fail`).
11. Queue a run. The form is usable immediately or says what it is reading; the confirm names the run, the account and the priority; the entry appears with its position and what it is waiting for.
12. Cancel that entry. It leaves the list and the count drops by one.
13. Change auto-resume to "suggest only", reload, and see it kept.
14. Open Operations. The counts match the board exactly, and the runs table searches, sorts, filters and opens rows.
15. Compare two runs in the experiment log. The differing fields are listed with a count, and a missing value reads as missing.
16. Ask the chat "why is flow-001 paused?" and get an answer with its provenance line.
17. Mint a doctor link, open it in a private window, and see the read-only page with no sign-in. Open it again after minting a second link: the first one is dead.
18. Turn off the network, reload, and check that the page says it cannot reach the endpoint rather than showing an empty board.

---

## Appendix A. The state vocabulary

The endpoint decides one phase per run. These are the only words a page may use.

| `phase` | `phaseLabel` | `chip` | What it means |
| --- | --- | --- | --- |
| `waiting` | waiting to start | waiting | No session has ever been started. |
| `starting` | starting | running | Dispatched less than 4 minutes ago, no record yet. |
| `running` | running | running | Its record moved within the last 20 minutes. |
| `not_advancing` | not advancing | stalled | No record for 20 minutes or more. Not the same as failed: nothing has said it died. |
| `paused` | paused between sessions | paused | A session ended cleanly and the plan still has steps left. |
| `finished` | finished | done | The record says finished and the plan is complete, or there is no plan to contradict it. |
| `failed` | failed | stalled | The record says died or failed, or Kaggle reported an error. |

The `failed` row is where the current app contradicts itself: the chip says `stalled` and the label says `failed`. In the rebuild, show one word. If a chip is needed, give `failed` its own.

## Appendix B. What the endpoint holds, so nothing has to be in the browser

- The Hugging Face token, the Gemini key, the supervisor key, and every member's Kaggle key live in the Apps Script project's script properties. They were moved there from files in the store on 25 December 2026, after they were found sitting in the private dataset as plain files.
- The store itself (`heshamabdelgany/teamdash-data`) holds run specs, session records, ledgers, the queue, the auto-resume setting, the quota readings, the doctor link hashes and the supervisor's own records. It is private.
- The public dataset (`heshamabdelgany/teamdash-public`) holds this kit's source material: the front end as built, the endpoint, the rules, and the experiment log. It holds no secrets and no member addresses.


---

## `stop` — ask a run to stop (26 Dec)

**A stop is a request, never a claim.** The endpoint cannot cancel a Kaggle kernel: `CancelKernelSession` answers 403 `kernelSessions.cancel was denied` to our token, and calling it with the kernel id risks killing the current session instead of the one meant. So `stop` records a request and says what is true right now. Nothing in its answer may be worded as "stopped" or "cancelled" unless the run's own payload reports that state.

### Request

```json
{ "action": "stop", "runId": "flow-001", "idToken": "<firebase id token>" }
```

Owner only. A member's request is refused with `Only the owner can ask for a stop.` and nothing is recorded.
The supervisor path is the same shape with `"sup": "<app/supervisor.key>"` instead of `idToken`.

### Response, success

```json
{
  "ok": true,
  "runId": "flow-001",
  "stopRequest": { "at": "2026-12-26T14:07:00.000Z", "by": "habdelgany6@gmail.com" },
  "run": { "state": "running", "session": "running", "running": true, "unreachable": false },
  "message": "Stop requested at 26 Dec, 16:07 EET. The session is still running: it ends when the kernel reaches its next checkpoint and exits, or you stop it on the Kaggle page."
}
```

- `stopRequest.at` is the server's time, ISO. The page never invents this value; it prints `stopRequestLocal` from the run row when it wants a formatted time.
- `run.state` is the run's own state from its payload (`waiting`, `running`, `paused`, `failed`, `done`, `not_advancing`).
- `run.session` is Kaggle's answer for the kernel: `running`, `queued`, `complete`, `error`, `canceled`, `cancelAcknowledged`, or `unknown`.
- `run.running` is true only when `session` is `running` or `queued`.
- `run.unreachable` is true when neither Kaggle nor the record answered, i.e. whether a session is running is unknown.
- `message` is one sentence for a person, and it is the only place the page needs for wording.

### Response, failure

```json
{ "ok": false, "error": "The stop request could not be saved. Nothing was recorded." }
```

Also: `Which run?` when `runId` is missing, `No such run in the store.` when the spec is not there, `Only the owner can ask for a stop.` for a member. A failure never reports a request as recorded.

### What the page shows, per run

Four states, all read from the payload, never computed by the page:

| The page shows | When |
| --- | --- |
| **running** | `run.session` is `running` or `queued`, no `stopRequest` |
| **stop requested** | `stopRequest` is present; print `stopRequestLocal` beside it |
| **stopped** | the run's own payload reports it (`state` is `done`, `failed` or `paused` with `session` `complete`/`error`/`canceled`) |
| **session unreachable** | `run.unreachable` is true |

A run row carries `stopRequest` and `stopRequestLocal` (`null` when none). The run detail carries the same two fields.

### What actually ends a session

The kernel template checks for the request at its checkpoint boundary and exits cleanly, writing its own stopped state. So the honest sequence is: request, then the kernel's own exit, then the payload says so. Until that happens the session is still burning quota, and the message says so.

### Effects on everything else

- Auto-resume skips a run with a request and says why: `a stop was requested by <who> at <time>`.
- The queue and the supervisor come through `dispatch` with `opts.system`, and `dispatch` refuses a requested run with `A stop was requested by <who> at <time>. Nothing was started.`
- An explicit start by a person clears the request: starting it again is the un-stop.

## The store's commit API reports success without writing

The dataset commit API answered success, with a commit id, for a file it never changed - once with a delete op, once with an addOrUpdate op carrying a document. The file kept its old bytes and both the resolve and raw paths still served them.

What works: a real clone, edit, commit and push with the token as the password. That cleared the file first try.

The rule: after any store write, read the bytes back and compare them with what you meant to write. A commit id is not proof; only the read-back is. Inside the endpoint the same trap is hfCommit(), which returns the HTTP code and never throws, so a try/catch around it catches nothing - check the code.
