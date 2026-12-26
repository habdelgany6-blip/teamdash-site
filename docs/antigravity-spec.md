# Teamdash — Frontend Rebuild Specification

> A complete, numbered, section-by-section specification for rebuilding the Teamdash frontend from scratch, matching the latest version reached.
> Sources: `docs/kit/KIT.md` (the documented contract, written 25 December 2026 against backend build `2026-12-25T20:35Z quota-gpuh +joinapprove +memberreject +accountfix +approvefirst +probefirst`), the payloads in `docs/kit/examples/`, and the built frontend in the `muse/` folder (`index.html`, `doctor.html`, `app.js`, `styles.css`).
> Rule of this document: no invented fields. Every field name and action below exists in KIT.md or in the built code. If you need something that is not documented, ask — never guess a field name.

---

## 1. Idea and goal

1.1. Teamdash is a private dashboard for a small team working on a two-stream action-recognition graduation project.

1.2. It starts and monitors GPU training runs on Kaggle, tracks the team's accounts and each account's GPU quota, and reports progress.

1.3. Each team member signs in with a Google account, supplies their Kaggle username and Kaggle key, and after the owner's approval their account becomes available for running experiments on their quota.

1.4. Goal of the rebuild: one clean interface instead of five scattered pages, no comments in the code, every button working and verified, every state designed, and honest numbers carrying their source and read time.

1.5. The rebuild is front end only: no new backend, no database, no server routes. Static files talking to one existing HTTPS endpoint from the browser.

1.6. Only the static files are replaced. The endpoint, the store, the supervisor, the Kaggle accounts, and the Firebase project stay as they are.

1.7. The current live app stays live until the new one passes the acceptance walkthrough (section 12). Nothing in this specification asks anyone to change the live app.

---

## 2. Architecture, hosting, and branches

2.1. Repository: `github.com/habdelgany6-blip/teamdash-site`.

2.2. Branch `main` is what is live now at `https://teamdash-934a0.web.app` (Firebase Hosting). Never push to `main` during the rebuild.

2.3. All work happens on branch `muse`, created from `main`. Every push to `muse` deploys a preview URL shown in the GitHub Actions run; pushing to `muse` never changes the live site.

2.4. Build the new app in a new folder `muse/` at the repo root. Do not modify the existing files at the root or under `v2/` — the current site has to keep working while we compare.

2.5. The app in `muse/` is four files:
   - `index.html` — main page shell with an immediate loading screen.
   - `doctor.html` — doctor page shell with an immediate loading screen.
   - `app.js` — all logic (about 1,222 lines in the built version).
   - `styles.css` — all styling.

2.6. Technology: plain HTML, CSS, and vanilla JavaScript, no framework, no build step. Output is static files.

2.7. In-app navigation uses hash routing: `#/board`, `#/start`, `#/queue`, `#/resume`, `#/ops`, `#/experiments`, `#/chat`, `#/members`, `#/doctor`. Screen names in code: `board, start, queue, resume, ops, experiments, chat, members, doctor`.

2.8. Sign-in imports Firebase from `../vendor/firebase-app.js` and `../vendor/firebase-auth.js` (as the reference does), so the `muse/` folder must be published inside the repo next to the existing `vendor/` folder. Without it, the sign-in screen shows a clear error instead of crashing.

2.9. No analytics, no tracking, no ads, no external fonts, no external scripts. Keep every network call inside the documented endpoints; the single exception is the public `log.json` file (sections 6.7 and 14.6).

2.10. System diagram:

```
browser (new front end, static)
   |  1. Google sign-in through Firebase Auth -> idToken
   |  2. POST JSON {idToken, action, ...}
   v
Apps Script endpoint (verifies the token, holds the secrets)
   |  reads/writes
   v
private Hugging Face store  <--  supervisor (every 10 min)  <--  Kaggle API
```

---

## 3. Backend contract, endpoint, and actions

### 3.1. Transport

3.1.1. One endpoint URL, kept in one config constant, never scattered through components:
`https://script.google.com/macros/s/AKfycbyeDFFy-dilkmLr84eYwLGXm3bsPiBwImy-rHWX2UtjlKfYQf9CwIrmfq51eesCyB8q/exec`
This URL ships in the current front end, so every visitor already has it. It is not a secret; the secret is the `idToken` and the server-side keys.

3.1.2. Method is `POST` only. The endpoint defines no GET handler, so do not rely on one.

3.1.3. Header: `Content-Type: text/plain;charset=utf-8`. This is deliberate: a `text/plain` body is a CORS "simple request", so the browser sends no preflight. Sending `application/json`, or adding an `Authorization` header, makes the browser send an `OPTIONS` preflight that Apps Script does not answer, and the call fails.

3.1.4. Body is a JSON object, always `{"idToken": "<firebase id token>", "action": "<name>", ...fields}`. The only actions that take no token are `version` and `doctor`.

3.1.5. Apps Script answers `302` to `script.googleusercontent.com/macros/echo?...` and the JSON is on the redirect target. `fetch` follows it automatically; do not handle it yourself.

3.1.6. Status codes are not used. Every answer is HTTP 200. Success is `"ok": true`; failure is `"ok": false` with an `"error"` string meant to be shown to a person. Do not key any UI logic off the HTTP status.

3.1.7. Every response carries a `fetches` integer: how many outbound URL fetches that call cost the endpoint. It is not for display, but it is the honest measure of a page's cost. The account has 20,000 a day for everything.

3.1.8. Timeout: 20 seconds per call, and 45 seconds for the heavy calls in the built version (`runs`, `run`, `pick`, `dispatch`, `kaggle`, `chat`). A cold `runs` read can take 10 seconds or more.

3.1.9. If the response is `busy: true` (the one-writer lock), wait one second and retry once. Retrying in a loop is not allowed.

### 3.2. Build check (`version`)

3.2.1. On page load, call `version` once: `POST {"action":"version"}` returns `{ok, build, fetches}`.

3.2.2. The build string must contain `+probefirst`. That is the build this specification is written against, and the join screen needs it: on the build before it, a Kaggle key submitted by someone the owner had not approved yet was refused before Kaggle was ever called.

3.2.3. Show the build string in a footer or details line. It is the cheapest way to tell a stale deployment from a broken page. Never parse the string beyond checking for `+probefirst`.

3.2.4. If `+probefirst` is missing, warn that the deployed backend is behind and joining may be refused, and show the refusal sentence as it comes. Do not invent a different message.

### 3.3. Authority levels

3.3.1. Open (no token): `version`, and `doctor` (needs the link key in the body).

3.3.2. Signed in (a Firebase ID token whose Google email is verified): `ping`, `joinstatus`, `kaggle`, `probe`, and every member action once the person is on the board.

3.3.3. Member (signed in, and the endpoint holds an approved Kaggle record for that email): `runs`, `run`, `poll`, `gate`, `pick`, `queue`, `chat`.

3.3.4. Owner (the signed-in email equals the owner address): `memberlist`, `memberapprove`, `memberreject`, `dispatch`, `queueadd`, `queuecancel`, `autoresume`, `doctorlink`, `doctorrevoke`, `supervise`, `tickinstall`, `selftest`.

3.3.5. Supervisor key (a shared secret in the body, `sup`, used by the 10-minute trigger, never by a page): `dispatch`, `runs`, `run`, `supervise`, `tickinstall`, `chattest`, `chatwho`, `chat`, `tokensmigrate`.

3.3.6. An unknown action answers `{"ok": false, "error": "Unknown action."}`. The table in 3.4 is the whole surface; nothing else exists.

3.3.7. A signed-in stranger is not a member: `runs`, `run`, `poll`, `gate`, `pick`, and `queue` answer `{"ok": false, "join": true, "error": "Join the board first: ..."}`. Treat `join: true` as "show the join flow", not as a generic error.

### 3.4. Action table

| Action | Who | Body fields besides `idToken`/`action` | Returns on success |
| --- | --- | --- | --- |
| `version` | open | none | `{ok, build, fetches}` |
| `doctor` | open, needs key | `k` | `{ok, build, at, label, runs[]}` |
| `ping` | signed in | none | `{ok, email}` |
| `joinstatus` | signed in | none | `{ok, build, email, next, member, approved, hasKey, pending, rejected, probe}` |
| `kaggle` | signed in | `username`, `token` | `{ok, username, mode, probe:{state, kernel}}` |
| `probe` | signed in | `restart` (bool, optional) | `{ok, probe:{state, cpu, at, kernel}}` |
| `memberlist` | owner | none | `{ok, build, at, members[]}` |
| `memberapprove` | owner | `email` | `{ok, email, approved, pending, hasKey, probe}` |
| `memberreject` | owner | `email` | `{ok, email, revoked, wasApproved, hadKey, probe}` |
| `runs` | member | none | the board payload (3.5.1) |
| `run` | member | `runId` | `{ok, build, run}` (3.5.4) |
| `poll` | member | `runId` | `{ok, runId, session, kaggle, checkpoint}` |
| `gate` | member | `runId` | `{ok, runId, gate, spec}` (3.5.6) |
| `pick` | member | `runId` | `{ok, runId, gate, pick}` (3.5.5) |
| `queue` | member | none | the queue view (3.5.7) |
| `queueadd` | owner | `runId`, `want`, `priority`, `deadline`, `note`, `startAnytime` | `{ok, entry, gate}` |
| `queuecancel` | owner | `id` | `{ok, entry}` |
| `autoresume` | owner | `set` (object, optional) | `{ok, settings, log}` (3.5.8) |
| `chat` | member | `q`, `history` | `{ok, answer, model, grounded, build}` |
| `dispatch` | owner | `runId`, `member` or `memberKaggle`, `gateBypass` | `{ok, kernel, member, session, gate, gateBypassed}` |
| `doctorlink` | owner | `label` | `{ok, build, id, created, exp, url}` |
| `doctorrevoke` | owner | `id` | `{ok, revoked}` |
| `supervise` | owner / supervisor key | none | internal; the UI does not call it |
| `tickinstall` | owner / supervisor key | none | `{ok, created}` or `{ok, already}` |
| `selftest` | owner | none | `{ok, path}` |

3.4.1. `ping` is the cheapest way to prove a token is valid, but the page does not need it because `joinstatus` does the same job and tells you more.

3.4.2. `poll` is a light read of one run; `kaggle` and `checkpoint` may be `null`. The current front end does not use it and `run` covers the need. Keep it out of the rebuild unless you find a use.

3.4.3. `supervise`, `tickinstall`, and `selftest` are not for the page: the first runs the 10-minute pass by hand, the second installs the trigger, the third writes a health file. The board calls none of them.

3.4.4. The built frontend actually calls: `version`, `joinstatus`, `kaggle`, `probe`, `runs`, `run`, `pick`, `dispatch`, `queueadd`, `queuecancel`, `autoresume`, `chat`, `memberlist`, `memberapprove`, `memberreject`, `doctorlink`, `doctorrevoke`, `doctor`. (The queue view arrives inside the `runs` payload and the smoke gate arrives inside `pick`, so no separate `queue` or `gate` call is needed after a board read.)

### 3.5. Payloads the pages render

#### 3.5.1. The board payload (`runs`)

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

- `ri` is the run-intelligence build label. `at` is when this payload was built. `smoke` is the store's own smoke run (`ready: false` when there is none).
- This is the expensive call: on a cold snapshot it costs around thirty outbound fetches, and the endpoint leaves a snapshot behind that any page read within 3 minutes uses instead.

#### 3.5.2. A run row

In a list read, `points` and `history` are empty arrays and `ledger` is `false`; the `run` action fills them.

| Field | Type | Meaning, and how the page may use it |
| --- | --- | --- |
| `runId` | string | The run's identity. The only key to use for links and actions. |
| `title` | string | Human name. Fall back to `runId`, never to an empty cell. |
| `repo` | string | The model repo the run writes to. Not needed by the UI. |
| `state` | string | Always equal to `phase`. Use `phase`, and show `phaseLabel`. |
| `step` | int or null | Last step the run recorded. `null` means no step was recorded, not zero. |
| `member` | string | The account label or `"unassigned"`. Never an email. |
| `memberId` | string | The same label, or `""`. |
| `memberLabel` | string | The display label. Use this one. |
| `gpu` | bool | Whether the run uses a GPU. |
| `sessions` | array | Every session the run has written, oldest first. |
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
| `best` | string or null | Like `"94.2%"`, or `null` when no epoch recorded a top-1. |
| `bestNum` | number or null | Like `94.2`. The number the sort uses. |
| `bestStep` | object or null | `{step, epoch, at}` of the best epoch. |
| `smokeRunId` | string or null | The smoke this run's gate reads. |
| `smoke` | bool | True when this run is itself the smoke. |
| `smokeReady` | bool | True when `smokeRunId` names a spec that exists. |
| `phase` | string | One of `waiting`, `starting`, `running`, `not_advancing`, `paused`, `finished`, `failed`. |
| `phaseLabel` | string | The words to show: `waiting to start`, `starting`, `running`, `not advancing`, `paused between sessions`, `finished`, `failed`. |
| `phaseWhy` | string | A full sentence saying why the endpoint decided that phase. Show it; it is the answer to "why does this say that". |
| `chip` | string | The chip word: `waiting`, `running`, `stalled`, `paused`, `done`. |
| `atLocal`, `lastMovedLocal` | string or null | Like `25 Dec 21:16 EET`. Preformatted for people. |

- A session row: `{session, member, memberLabel, state, step, resumed, at, minutes, kernelStart, kernelEnd}`. `minutes` and the kernel times are `null` when the kernel did not write them.
- A history row: `{epoch, step, at, train_loss?, val_loss?, top1?, top5?, source?}`. `top1` and `top5` are fractions from 0 to 1, not percentages; multiply for display. A field the run did not record is absent, not zero.

#### 3.5.3. The quota view (inside `runs`)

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
| `level` | `0`, `0.7`, or `0.9`: the warn threshold crossed. |
| `warned` | The last warning the supervisor sent, or `null`. |
| `countedSince` | When the supervisor started counting this account. |

#### 3.5.4. The run detail (`run`)

The same object as a run row with `points`, `history`, and `ledger` filled, plus `stepsPerEpoch`. The example `examples/run-detail.json` is `flow-001`: `state: "paused"`, `step: 23251`, `targetSteps: 84880`, `epochs: 80`, `best: "94.2%"`, `planIncomplete: true`, and the sentence saying the session ended cleanly (exit 0) with steps left in the plan and nothing is running. A run that stopped at 23,251 of 84,880 steps with exit code 0 is **paused**, not finished, and its last record is more than 20 hours old in the example.

Expensive per call (it reads the run's model repo). Fetch it when a row is opened and on an explicit refresh, not on a timer for every row.

#### 3.5.5. The pick view (`pick`)

```
{ ok, runId, gate: <gate view>,
  pick: { ok, runId, needH, fastestRate,
          recommended: <candidate> | null,
          candidates: [ <candidate> ],
          at, note } }
```

- A candidate: `{kaggle, label, eligible, score, why: [sentence], blockers: [sentence], numbers: {usedH, hoursLeft, usedFrom, stepsPerMin, sampleCount, panelReadAt, panelReadAtLocal, running, level}}`.
- `needH` is how long this run needs at the fastest measured speed, or `null` when the run has no step target or no speed has been measured.
- `eligible` is the endpoint's verdict. `blockers` says why not, in a sentence: no hours left, not enough hours for this run, or a run already holding the account.
- `score` is the ranking number. Do not invent your own ranking; show theirs if you show one at all.
- `recommended` is the first eligible candidate, or `null` when nothing can take the run. When it is `null`, the page must say so and must not pre-select an account.
- `why` is the case for that account, already written as sentences with their sources. Show them; they are the point of the screen.
- No email address is in this payload: the endpoint strips it.

#### 3.5.6. The gate view (`gate`, and inside `pick`)

```
{ ok, runId,
  gate: { state, why, smokeRunId?, smoke?, checkedAt },
  spec: { runId, title, targetSteps, smoke, smokeRunId, held } }
```

| `state` | Meaning | May the owner start anyway? |
| --- | --- | --- |
| `pass` | A smoke reached at least 90% of its own step budget within the last 7 days. | It is not needed. |
| `self` | This run is the smoke. | Not needed. |
| `missing` | No smoke is named, or the named one does not exist. | Yes, with an explicit override. |
| `running` | The smoke is running now. | Yes, with an explicit override. |
| `stale` | The last passing smoke is more than 7 days old. | Yes, with an explicit override. |
| `fail` | The smoke failed, or stopped short of its budget. | **No.** The endpoint refuses even with the override. |

`smoke` (when present): `{runId, phase, phaseLabel, step, budget, needStep, at, atLocal, ageH, memberLabel, phaseWhy}`. `needStep` is the step the gate requires. `why` is a sentence to show as-is.

#### 3.5.7. The queue view (`queue`, and inside `runs`)

```
{ at, checkedAt, waiting, freeAccounts: [kaggle],
  night: { open, text, startHour, endHour, tz },
  longRunH,
  entries: [ { id, runId, title, want, priority, deadline, note, state,
               createdAt, gateAtAdd, dispatch: {at, account, session} | null,
               position: int | null, waitingWhy: string | null, ready: bool | null } ] }
```

- `state` is `waiting`, `dispatched`, or `canceled`.
- `position` is the place in the line, counting only waiting entries.
- `waitingWhy` is a sentence saying what it is waiting for. `ready` is `true` only when nothing blocks it. In a deep read (the `queue` action, and the first four entries of the board payload) these are filled; otherwise `ready` is `null` and `waitingWhy` is the last recorded reason.
- `night.text` is already a sentence, for example that the night window opens at 22:00 Cairo. The night window for long runs is 22:00–07:00.
- The queue lives in the store and the supervisor starts what it can, one entry per tick. The page never starts a queued run itself.
- The board payload already carries the same object under `queue`, so a page that has just called `runs` does not need the `queue` action.

#### 3.5.8. The auto-resume setting (`autoresume`, and `resume` inside `runs`)

```
{ settings: { mode: "off" | "suggest" | "auto", maxPerDay, minQuotaH, startAnytime,
              updatedAt, updatedBy },
  log: [ { runId, attempts, day, lastAt, lastAtLocal, lastWhy, lastMember, lastMode } ] }
```

`log` is the last ten attempts, newest first, and `lastMember` is a label. The default is `mode: "suggest"`, `maxPerDay: 2`, `minQuotaH: 1.5`, `startAnytime: false`.

Saving: `set` accepts `mode` (`off`/`suggest`/`auto`), `maxPerDay` (0 to 10), `minQuotaH`, `startAnytime`. Validation errors: `"mode must be off, suggest or auto"` and `"maxPerDay must be between 0 and 10"`. With no `set` it returns the current setting and the last ten attempts; with `set` it saves first and returns the same shape.

#### 3.5.9. `joinstatus`, `memberlist`, `chat`, and `doctor`

- `joinstatus`: `{ok, build, email, next, member, approved, hasKey, pending, rejected, probe}`. `next` is the only field the flow needs; the booleans are there so a page can explain itself. `probe` is the kernel record: `state` is `ok`, `running`, or `failed`; `at` is when that was recorded; `kaggle` is the kernel status Kaggle reported; `note` explains a failure. It is `null` before any probe.
- `memberlist`: `{ok, build, at, members: [{email, kaggle, mode, approved, pending, rejected, hasKey, kaggleOk, kaggleAt, savedAt, approvedAt, rejectedAt, probe}]}`. One row per stored member record, sorted by address. No token and no key in the answer, ever. A non-owner gets `"Only the owner can read the member list."`
- `chat`: `{ok: true, answer, model, grounded: {runs, logRuns, specs, at}, build}`. `grounded` counts what the answer was built from; show it under the answer as provenance.
- `doctor`: `{ok: true, build, at, label, runs: [{runId, title, state, step, totalSteps, account, best, sessions, updatedAt, points}]}`. `account` is an account label or `"unassigned"`, never an email. A bad, revoked, or expired key returns `{ok: false, error: "This link is not valid any more."}` with no data at all.

### 3.6. Failure shapes

3.6.1. Every failure is HTTP 200 and looks like one of these:

```
{ ok: false, error: "<a sentence for a person>" }
{ ok: false, join: true, error: "Join the board first: ..." }
{ ok: false, busy: true, error: "The endpoint is busy. Try again in a moment." }
{ ok: false, blocked: "smoke", gate: {...}, error: "Smoke gate: ... Nothing was started." }
{ ok: false, code: "not-approved", error: "The owner has to approve this address ..." }
{ ok: false, needKey: true, error: "The chat needs a Gemini key ..." }
{ ok: false, rateLimited: true, tried: [...], error: "Gemini's free tier is rate limited ..." }
{ ok: false, probe: { state: "running" | "failed" | "none", ... }, error: "..." }
```

(`code: "not-approved"` only comes from a deployment older than `+probefirst`.)

3.6.2. There is also the failure that never reaches the endpoint: the network. The page must treat a timeout or a failed fetch as its own state, keep the last good reading, and say when that reading was taken.

3.6.3. `kaggle` failures worth designing for, all with `ok: false` and a human sentence:
- `"The API key field was empty."`
- `"Kaggle rejected this credential (HTTP 401)."` with a hint about new-style `KGAT_` tokens versus classic `kaggle.json` keys.
- `"Kaggle accepted the key, but the board needs your Kaggle username (the name in your profile URL) to start the probe kernel."`
- `"Kaggle did not answer cleanly (HTTP n). Try again."`
- `"Kaggle accepted it but saving failed. Try again."`
- A probe that could not be pushed: `{ok: false, error, probe: {state: "failed"}}`.

3.6.4. `queueadd` failures: `"No such run in the store."`, `"That run is already waiting in the queue."`, `"No account on the board is called <want>."`, `"That deadline is not a date the queue can read."` Queueing a run whose smoke has not passed is allowed, and the returned `gate.state` says so; the supervisor will not start it, and that must be shown on the queue row.

3.6.5. `queuecancel` failures: `"No such queue entry."`, `"That entry is already <state>."`

3.6.6. `chat` failures to design for:
- `"Ask a question first."`
- `{ok: false, needKey: true, error: "The chat needs a Gemini key before it can answer. ..."}` (server config; show the sentence, do not offer a fix in the UI)
- `"One question at a time: the last one is still being answered."` (a 3-second gate on double submits)
- `{ok: false, rateLimited: true, error: "Gemini's free tier is rate limited right now, so no answer came back. Try again in a minute."}`
- `"The board came back with no runs at all, so an answer would be a guess. Nothing was asked of the model."`
- `"The model did not answer: <reason>"`

3.6.7. `dispatch` failure: the endpoint enforces the smoke gate itself: `{ok: false, blocked: "smoke", gate: {...}, error: "Smoke gate: <why>. Nothing was started."}`. Success: `{ok: true, kernel: "<kaggle kernel ref>", member: "<account label>", session, gate: {state, why}, gateBypassed: bool}`. `gateBypass: true` works only for the owner, only when the gate is not `fail`, and it is recorded on the dispatch.

3.6.8. `memberapprove` returns `{ok: true, email, approved: true, pending, hasKey, probe}`. `pending` stays true until the probe has passed, so approving before the probe finishes does not open the board early. `memberreject` returns `{ok: true, email, revoked: true, wasApproved, hadKey, probe}` and drops the stored Kaggle key, so re-approving asks for the key again. An address that was never a member: `{ok: false, error: "No record for that address: it was never a member here, so there is nothing to revoke."}`

3.6.9. `doctorlink {label}` mints a new read-only link and kills the old one in the same write: `{ok: true, build, id, created, exp, url}`. The `url` contains the key and is shown exactly once; it cannot be recovered later. `doctorrevoke {id}` returns `{ok: true, revoked: id}`.

### 3.7. Rate limits

3.7.1. The endpoint keeps small fixed-window counters in the Apps Script cache. They are enforced server-side and return `{ok: false, error: "Too many attempts. Wait a few minutes and try again."}`:

| Counter | Limit | Scope | Which UI path hits it |
| --- | --- | --- | --- |
| `doctor-try` | 60 per hour | every `doctor` call, all links together | opening the doctor page |
| `doctor-fail` | 40 per hour | a wrong key | a bad link, or someone guessing |
| `doctor-mint` | 6 per hour | `doctorlink` | the "New doctor link" button |
| `member-approve` | 60 per hour | `memberapprove` | the owner approving accounts |
| `member-reject` | 60 per hour | `memberreject` | the owner removing accounts |
| `join:<email>` | 8 per hour | `kaggle` per address | saving a Kaggle key |
| `probe:<email>` | 10 per hour | `probe` per address | the join probe, including restarts |

3.7.2. Two more limits that are not counters: one chat question at a time (3-second gate on the same address), with Gemini's free tier able to answer `429`, which comes back as `rateLimited: true`; and one writer at a time for the store's read-modify-write paths, where a busy lock answers `busy: true`.

3.7.3. The daily budget matters more than any single limit: the Apps Script account has 20,000 URL fetches a day for everything, including the supervisor. The endpoint already caches hard (board snapshot 3 minutes, a run row 90 seconds, the board view 30 seconds). Read cadence rules are in section 11.

---

## 4. Authentication and roles (owner / member / pending / rejected / doctor)

4.1. Sign-in is Firebase Authentication with the Google provider. The browser gets an ID token and sends it with every call. The token's email is the identity; the endpoint never trusts an email in the request body.

4.2. The only credential in the browser is the Firebase web config (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`), which is public by design. The `apiKey` identifies the project to Google; what protects the project is the authorized-domains list and server-side rules, not that string.

4.3. Owner: only the owner's account is approved by default. The owner sees and can use the owner controls: member list with approve/decline, dispatch (start), queue add/cancel, auto-resume settings, doctor link mint/revoke.

4.4. There is no "am I the owner" action, and the page must not hardcode an address. Preferred detection: ask a read only the owner can have. `memberlist` is owner-only: the owner gets `{ok: true, members: [...]}`, everyone else gets `"Only the owner can read the member list."` One call on sign-in tells the page whether to draw the owner controls and fills the approve list at the same time. `autoresume` with no `set` works the same way if a second check is ever wanted.

4.5. Never put the owner's email address in the front end.

4.6. Member: signed in, approved by the owner, with a stored Kaggle record. The board opens. Member actions: `runs`, `run`, `poll`, `gate`, `pick`, `queue`, `chat`, plus the signed-in actions.

4.7. Pending: signed in, key stored, probe running or finished, owner has not decided. The endpoint keeps `pending: true` and `approved: false`. The board does not open.

4.8. Rejected: `approved: false` with a `rejectedAt`. The person sees that the owner did not approve this account. No retry loop. Rejection drops the stored Kaggle key, so a later approval asks for the key again.

4.9. Doctor: no sign-in at all. A read-only view opened by its own link with a key. No names, no emails, no controls that write.

4.10. Owner-only controls are hidden for everyone else in the UI, but hiding is courtesy; the endpoint is the gate. When it answers `"Only the owner can do that."`, show that sentence as-is.

4.11. Nobody is a member until the owner approves, whatever the probe said. The probe proves the account can run; it is not an approval. No screen may tell someone they are a member before `joinstatus` says `member`, and no screen may set or imply approval on its own.

4.12. Sign-in screen states: signed out, signing in, signed in, sign-in failed (with the reason and a retry), in-app browser.

4.13. Sign-in failure messages must be specific, because Google fails in ways a person can fix:
   - Blocked popup: allow popups for this site and try again. (The built version falls back to redirect sign-in when the popup is blocked or unsupported.)
   - Unauthorized domain: this domain is not in the Firebase authorized domains yet (section 10.6).
   - In-app browser: Google sign-in is blocked inside in-app browsers such as WhatsApp and Instagram; open the page in Chrome or Safari. Name it as the cause.
   - Auth could not load: check the connection and retry.
   - Never a silent no-op.

4.14. Once signed in, show the signed-in address and a sign-out control. Sign-out failure shows the reason and stays signed in rather than half out.

4.15. Nothing is read from the endpoint before sign-in, except `version` (and `doctor` on the doctor page).

---

## 5. Join flow (outside the app)

5.1. The join flow lives outside the app. There is no Join entry inside the dashboard navigation. A signed-out or non-member visitor never sees the board; they see sign-in, then the join states. Only a member enters the dashboard.

5.2. Order is fixed: key and probe first, the owner's decision second.

5.3. Step 1 — sign in with Google. The signed-in address is the identity.

5.4. Step 2 — `joinstatus` decides the screen through its `next` field. The page reads `next`; it never decides membership itself. The five values, in the order the endpoint checks them:

| `next` | When | What the person sees |
| --- | --- | --- |
| `add-key` | No record yet, or a record with no key | The join form (5.5). Also the state for an approved person who has not saved a key yet. |
| `waiting-probe` | Key stored, probe still running (`pending: true`) | "Kaggle accepted the key. A small test kernel is running on your account." Poll `probe`. |
| `waiting-approval` | Probe finished, owner has not decided (`approved: false`, no `rejectedAt`) | "The test kernel finished. The owner is looking at the result." A refresh control, no form, no retry loop. |
| `member` | Approved and the record is no longer pending | The board opens. |
| `rejected` | `approved: false` with a `rejectedAt` | "The owner did not approve this account." No retry loop. |

5.5. The join form (`add-key`): name, the signed-in address (read only, because it is the identity), Kaggle username, Kaggle key, one submit button. A whole `kaggle.json` pasted into the key field is accepted; do not add validation that rejects it. The key field is a password field with show/hide.

5.6. Submit calls `kaggle` with `{username, token}`. The endpoint checks the key against Kaggle, stores it in the script's own properties (never in a repo), pushes a small probe kernel to that Kaggle account, and returns `{ok: true, username, mode: "bearer" | "basic", probe: {state: "running", kernel: "teamdash-join-probe"}}`.

5.7. The stored record carries `pending: true` and `approved: false` for anyone the owner has not already approved, so a stored key opens nothing on its own. A key saved again by an already-approved member keeps their place.

5.8. Never say "saved" unless `ok` came back. Show the endpoint's failure sentence (3.6.3). The limit is 8 submissions per address per hour.

5.9. The token is cleared from the field immediately on submit, is never stored in the browser, never logged, and never shown again. It goes to the endpoint in one request only.

5.10. Step 3 — probe polling. `probe` polls the join probe and records what it finds on the person's record so the owner's row can show it. It returns `ok: true` only when the probe kernel finished cleanly (`{probe:{state:"ok",cpu:true,at,kernel}}`). While it runs: `ok: false` with `probe.state: "running"`. A failed probe: `ok: false`, `probe.state: "failed"`, and a note. `restart: true` pushes a fresh probe (rate limited, 3.7.1).

5.11. Poll `probe` every few seconds while waiting (the built version polls every 15 seconds, up to 8 tries), then stop with a retry control ("Check the probe again"). Never an endless loop.

5.12. Step 4 — waiting approval. No form. A "Refresh my status" control re-reads `joinstatus`: still waiting, now a member, or declined. Never an empty screen.

5.13. Step 5 — the owner decides from the member list (section 6.8): `memberapprove` makes them a member once the probe has passed; `memberreject` declines and drops the stored key. After either action, re-read `memberlist` rather than guessing the new state.

5.14. Three things a builder must not do here, because the endpoint's guarantee depends on them:
   - Do not treat a passed probe as membership.
   - Do not approve on the person's behalf. `memberapprove` is owner-only and the endpoint refuses anyone else with `"Only the owner can approve a member."`
   - Do not keep the key anywhere in the browser.

5.15. There is no "Add member" button in the rebuild: joining is a form the person fills in, and approval is a decision the owner makes on the member list.

---

## 6. The nine screens, one by one

General for every screen: usable on a phone as well as a laptop; loading, empty, error, unknown, stale, partial, unauthorized, rate-limited, and offline states are designed (section 12); no blank panels; no bare spinners without a sentence; no "something went wrong". Every screen that shows live data also shows when it was read.

### 6.1. Board

- **Purpose:** the whole team's runs in one view, with an honest statement of how old the numbers are.
- **Reads:** `runs` on load and on a slow poll; `run` when a row is opened; `memberlist` for the joiner list beside the account cards (owner).
- **Shows, in this order:**
  1. A freshness header: when the supervisor was last asked, how old the newest run record is, and a `STALE` flag when nothing has moved for 20 minutes or more. The header leads with the data's clock, never with "as of now".
  2. Quota warnings when any account has crossed 70% or 90% of its weekly hours (`level` 0.7 or 0.9).
  3. Account cards, one per account: the Kaggle name, hours used and left with their source and read time, what it is running right now, whether it is free, and (for the owner) a remove control. The joiner list sits beside the cards: one row per person waiting, with the probe sentence and Approve and Decline.
  4. The queue panel (owner): what is waiting, its position, what each entry is waiting for, and a cancel button per entry.
  5. The auto-resume panel (owner): the three modes, the caps, and the recent attempts.
  6. The runs toolbar: search, state chips with counts, a sort control, and (when the store has one) a "run the smoke" button ("Run the 100-step smoke").
  7. The run list: one row per run. Each row shows title and id, the phase word and its chip, the account label, step against the plan's budget, the best result, how long ago the record moved, and the sentence `phaseWhy` when it is open.
  8. The run detail (expanded row or a route): the chart of `points`, the history table, every session with its state and step, the best step, and the start panel.
- **Controls:**
  - Refresh the board (`runs`): on failure keep the last reading, say when it was taken, offer retry.
  - Search runs: local filter over the last payload. No match says so, with a clear button.
  - State chips (all, running, waiting, paused, done, stalled): each chip shows its count; an empty result says there are no runs in this state.
  - Sort (newest, best, name): runs with no result sort last and say "no result". Sort by `bestNum`, display `best`; one number, one source.
  - Account card filter: the count line names the filter and offers "show every account". Build the account list from `quota.members` and the labels actually present on runs; give `unassigned` its own filter entry; a filter with no runs says "no runs on this account" and offers to clear it.
  - Open a run row (`run`): on failure say the run could not be read, with a retry, and the row keeps what it already had.
  - Run the 100-step smoke (`dispatch` on the smoke run): same failures as start, plus "there is no smoke spec in the store".
- **States:** loading (saying what it is waiting for, e.g. "Reading the board"), empty (no runs at all, different from a failed read), error (keep the last good snapshot, say when it was taken, offer retry), stale (old but real), partial (some rows showing an older reading than others, and the page says which).
- **One source of truth:** `runs` only. No Firestore mirror, no listener, no second fetch, no merging with a static log. The same screen must never say 12 runs in one place and 8 in another.

### 6.2. Start

- **Purpose:** start one run on one account, with the smoke gate in front of it and the recommendation explained. Show what will happen before it starts.
- **Reads:** `pick` (which also returns the gate) for the run; `dispatch` to start. Run specs come from `specs` in the board payload.
- **Shows:** run picker; "Check gate and accounts" control; the gate state and its sentence (`gate.why` as-is); the recommended account and why (`why` sentences); every candidate account with its numbers, its reasons, and its blockers, ineligible ones disabled with blockers written next to them; the estimated length (`needH`) or "unknown" when there is no step target; per-account GPU quota used/left/reset/free-busy (section 7).
- **Start anyway:** when the gate is not `pass`, an explicit "start anyway" override checkbox. It is not offered at all when the gate state is `fail`. The endpoint enforces this too and records the bypass.
- **Two-tap start:** the first tap arms the button and repeats exactly what will happen ("tap again to start flow-001 on heshamabdelgany"); the second tap starts it. The button names the account it will use. This is a real GPU spend, so it gets one confirmation.
- **States:** gate not read yet, reading, read, no account can take it (say so, pre-select nothing), gate failed, starting, started (show the kernel ref and the session), start refused (show `error` and the gate, including the busy lock and owner-only refusal).
- Starting a run is a deliberate owner action. The page never starts anything on its own, and never starts a queued run.

### 6.3. Queue

- **Purpose:** put a run in line and see what the line is waiting for, in order, with the night window it will run in.
- **Reads:** the queue view inside `runs` (or the `queue` action); `queueadd` and `queuecancel` (owner).
- **Shows:** night window state and sentence (`night.text`), free accounts, waiting count, long-run threshold (`longRunH`), checked-at time; the form; then the list: position, title, priority, deadline, requested account (`want`), the gate state at the time it was added (`gateAtAdd`), ready state, and `waitingWhy` — the sentence saying why it has not started.
- **Form:** run spec, priority (`low`/`normal`/`high`), optional deadline (ISO date or null), optional account (`want`: `"auto"` or a Kaggle account name on the board), note (cut to 200 characters), `startAnytime` (lets a long run skip the night window). Field-level validation, e.g. a deadline that cannot be parsed.
- **Two-tap confirm:** Review first, with a summary of exactly what will be queued (run, account, priority); the confirm tap calls `queueadd`. Show the endpoint's refusal if it changes its mind, and the gate warning when the smoke has not passed.
- **Cancel:** per entry (owner), calls `queuecancel`; failures "That entry is already <state>" and "No such queue entry"; the list refreshes from the answer.
- **States:** spec list loading (say "Reading the run list", never "nothing to queue"), no specs at all (only after a read has actually returned), form invalid, queued (with the gate warning if the smoke has not passed), queue empty ("Nothing is waiting in the queue."), entry canceled, cancel refused.
- Open the form in a skeleton state with controls disabled and one sentence saying what is being read; fill the run list and the accounts from the same payload before enabling anything.

### 6.4. Auto-resume

- **Purpose:** decide what happens when a session dies with steps left.
- **Reads:** `autoresume` (owner). The board payload also carries `resume: {settings, log}`.
- **Shows:** three modes as a single choice — Off (`off`), Suggest only (`suggest`), Restart automatically (`auto`) — one sentence explaining the selected mode, the caps (max restarts per run per day, `maxPerDay`; minimum hours left on an account, `minQuotaH`; `startAnytime`), and the recent attempts with their reasons (`runId`, `attempts`, `day`, `lastAt`, `lastWhy`, `lastMember`, `lastMode`).
- **Defaults:** `mode: "suggest"`, `maxPerDay: 2`, `minQuotaH: 1.5`, `startAnytime: false`. The night window applies unless `startAnytime` is set.
- **Controls:** mode buttons and cap inputs call `autoresume` with `set`.
- **States:** saved, save failed (say so and keep the old choice visible), no attempts yet.
- Read-only where the backend has no write action; the mode/caps write goes through `autoresume` only.

### 6.5. Operations

- **Purpose:** the owner's working view: what needs a decision, what each account is doing, every run as a table, and the live event stream. The supervisor state and the resume settings, read-only where the backend has no write action.
- **Reads:** `runs`, `doctorlink`, `memberapprove`, `memberreject`.
- **Shows:** a "needs you" block (runs that stopped and will not come back on their own); an accounts table (quota, what it is running, whether a token is on file); a runs table with search, sort, state filters, and expandable rows; a live stream of the newest events across all runs; supervisor state (last tick, age, smoke readiness, quota warn/stop thresholds); and a "new doctor link" control.
- **One table, one source:** Operations is the board plus the owner's extras, not a second app. Same data source, same counts as the board exactly, same detail panel. No second implementation with its own search/sort/chips reading a different source.
- **Doctor link control:** label input plus mint button calls `doctorlink`. Show the link exactly once, with a copy control, and say the old link is now dead. Revoke calls `doctorrevoke`. Failures: the rate limit (6 mints per hour), owner-only refusal, storage failure.
- **States:** signed out, signed in but not the owner (say so; do not render an empty page), loading, error, empty.

### 6.6. Experiments

- **Purpose:** compare the settings and results of past runs, side by side, field by field.
- **Reads:** the public experiment log `log.json` (section 14.6). This is the one allowed exception to "everything through the endpoint": a public file with no secrets in it.
- **Shows:** a table of 34 fields in five groups (Model and data, Training, Harness, Launch, Result) with one column per run. Each cell carries its value and the file it came from. A missing value is shown as missing, never as zero. Show when the log was generated.
- **Compare:** select 2 to 4 runs; the compare view lists only the fields that differ, with a count ("7 of 21 compared fields differ") and the partial cases named.
- **States:** no runs, one run selected ("Pick one more to compare"), nothing differs, some fields missing on one side, log failed to load (say so; never render an empty table as if there were no runs).

### 6.7. Chat

- **Purpose:** ask about the board in plain English or Arabic and get an answer built only from the board's own data.
- **Reads:** `chat` with `{q, history}`. `q` is cut at 800 characters. `history` is the last few turns as `[{q, a}, ...]`; the endpoint keeps the last 4.
- **Shows:** the read-only notice, example question chips, the conversation, and the provenance line under each answer (from `grounded`: runs, specs, read time). When the answer says something is not recorded, that is the correct answer and the page presents it as one, not as an error.
- **Controls:** question box plus Ask button. Example chips fill the box; they do not send. One question at a time; the send control is disabled while thinking.
- **States:** signed out, not a member, empty (no question yet), thinking, answered, rate limited (`rateLimited: true`), model not configured (`needKey: true` — show the sentence, offer no fix in the UI), model failed. Never an empty bubble.

### 6.8. Members

- **Purpose:** one row per person. A new person appears the moment they ask to join, and the list refreshes itself while the tab is open.
- **Reads:** `memberlist` (owner), then `memberapprove` or `memberreject`. Per-member GPU quota comes from `quota.members` in the board payload, matched by Kaggle username.
- **Fields per row:** email, Kaggle username, `mode`, approved/pending/rejected status, whether a key is saved (`hasKey`), and the probe result.
- **Also shown:** `kaggleOk` with `kaggleAt` (Kaggle accepted the key at …) as a second line when it differs from the probe line; `savedAt`, `approvedAt`, `rejectedAt` when present; the probe sentence and the time it ran.
- **`kaggleAt` empty means "not recorded". It never means "not accepted".**
- **The sentence beside Approve**, built from the row in this order:

| Row state | Sentence |
| --- | --- |
| `probe.state === "ok"` | "Kaggle accepted the key and this account ran a real kernel at <probe.at>" |
| `probe.state === "running"` | "The probe is running" |
| `probe.state === "failed"` | "The probe failed: <probe.note>" |
| `hasKey === false` | "No key yet" |

- When the probe failed, the row says so and the reason not to press Approve is on screen next to it.
- **Controls:** Approve (`memberapprove`), Decline (`memberreject`), refresh. After either action, re-read `memberlist`. Approve failures: which-email errors, the rate limit, owner-only refusal. Decline failures: "No record for that address", the rate limit, owner-only refusal.
- **Auto-refresh:** while the tab is open and visible, re-read `memberlist` on a timer (the built version: every 30 seconds when the Members, Board, or Operations screen is showing), so a new joiner appears without a manual refresh. Show the read time (`at`). If the list read fails, keep the last rows and say when they were read.
- **States:** loading, empty ("No member records yet."), error with last rows kept, not the owner (say this screen is for the owner; show the endpoint's refusal sentence).
- Email addresses appear only here, because this is the list the owner approves from. Nowhere else: run rows, account cards, and the doctor page carry account labels, and nothing shows an address to a non-owner.

### 6.9. Doctor

- **Purpose:** a read-only health view for someone outside the team, opened by its own link, with no sign-in.
- **Reads:** `doctor` with the key from the URL fragment: `doctor.html#k=...`.
- **Shows:** label, build, read time; for each run its state, step against `totalSteps`, account label, best result, session count, and when it last moved, plus the chart points. No names, no emails, no controls that write.
- **Key handling:** the key goes in the fragment and is removed from the address bar as soon as it is read (`history.replaceState`), so it does not sit in history or a referrer. It is never kept after use.
- **Manual entry:** a Doctor key field plus Open button for opening without a fragment. Pressing Open with an empty field shows a clear error ("Enter the doctor key first, then press Open.") and focuses the field — never silent.
- **Controls:** Open, Refresh (`doctor` again), language toggle.
- **States:** checking the link, invalid or revoked link (say so, show nothing else), loaded, refresh failed (keep the last good reading and say when it was taken).
- The doctor page works standalone (`doctor.html`) and as the `#/doctor` screen; both read the fragment the same way.

---

## 7. GPU quota per member

7.1. Every member who joins shows their GPU quota clearly. Whoever enters, their GPU appears: how much we used, how much is left, and when it resets.

7.2. Source: `quota` inside the `runs` payload (3.5.3). One entry per account in `quota.members[]`, keyed by Kaggle username (`kaggle`). No other source, no local computation of usage.

7.3. Per member, show: Kaggle username; GPU used hours (`usedH`); remaining hours (`hoursLeft`); total (`limitH`, 30); used percent (`usedPct`) with a quota bar/ring; reset time (`window.resetAt`, `hoursToReset`); free or busy (`running` is null or names the run holding the account); last read time and source (`usedFrom`, `panelReadAt`/`panelReadAtLocal`).

7.4. Where it appears: Board account cards and the "GPU quota by member" section, the Members page rows, the Start account candidate cards, and the member's own view after approval. The same quota card component is reused everywhere; approving a waiting joiner makes them appear in all of these places on the next read.

7.5. Unknown is unknown: when `measured` is false, `usedH`/`hoursLeft`/`usedPct` are `null` and render as "not counted" with the reason — never "0 h used, 30 h left". A newly approved member with no reading yet shows unknown quota, not zero.

7.6. Warnings: `warnAt` is `[0.7, 0.9]`; `level` is `0`, `0.7`, or `0.9`. Crossing 70% or 90% of the weekly hours raises a quota warning on the Board and colors the quota bar (warning, then bad).

7.7. Keep the two accountings separate and visible: the Kaggle Quotas panel reading (`panel`, `panelFrom`) and the supervisor's own billing (`billedH`, `billedFrom`, `handH`, `cpuH`), with `gapH` when both exist. A disagreement must be visible, not averaged away.

7.8. `panelLastWeek` is history from before this week's reset; never show it as this week's usage.

7.9. Account selection uses the same numbers: `pick` candidates carry `numbers: {usedH, hoursLeft, usedFrom, stepsPerMin, sampleCount, panelReadAt, panelReadAtLocal, running, level}`, and `why` sentences already state used/left with source and read time. Show them as sent.

7.10. When a run starts on a member's account, the quota is deducted from that member. The board chooses the account with more time left, subject to eligibility and blockers from `pick`.

---

## 8. Honest-data rules

These are requirements, not style advice. Each one is testable.

8.1. **Never invent a number.** Every figure on screen comes from a field the endpoint sent. No estimating, no averaging, no "about", no filling a gap with a plausible value. If the endpoint does not send it, the page does not show it. No fake data, no placeholder numbers, no sample rows that look real.

8.2. **An unknown is shown as unknown, not as zero.** `null` is not `0`. An account with no quota reading shows "not counted" and says why. A run with no recorded step shows "no step recorded", not "step 0". A run with no result shows "no result", not "0%". A missing plan shows "plan unknown", not "100% complete". A missing experiment value shows as missing. Empty `kaggleAt` means "not recorded", never "not accepted".

8.3. **Every figure carries its source and the time it was read.** The payload already says where each number came from (`usedFrom`, `panelFrom`, `billedFrom`, `panelReadAt`, `kaggleListAsOf`, `updatedAt`, `heartbeatAgeMin`). Show it next to the number or on tap. "3.6 h left, Kaggle's Quotas panel, read 25 Dec 19:24 EET" is the standard; "3.6 h left" alone is not.

8.4. **A failed read keeps the last good snapshot and says how old it is.** A page that cannot reach the endpoint must not blank the screen and must not show stale numbers as if they were live. Keep the last payload, mark it with the time it was read ("Showing the last good reading from …"), and offer a retry. This includes partial failure: if some rows are older than others, say which. If a screen cannot load, it says so on the screen; it never renders an empty state as if the number were zero.

8.5. **One source of truth: the endpoint.** No second database, no local mirror of run state, no direct read of the private store, no Firestore writes or listeners. The one allowed exception is the published experiment log, a public file with no secrets. Every run, account, quota, and queue fact comes from `runs`, `run`, `pick`, `gate`, or `queue`.

8.6. **The state word comes from the endpoint.** Display `phase`, `phaseLabel`, `chip`, and `phaseWhy`. Never compute a state from timestamps, never map a state to a different word, never overrule the endpoint. If the phase looks wrong, `phaseWhy` is the answer. Show one word per row: a `failed` run gets its own chip word, not `stalled` beside a `failed` label.

   State vocabulary (the only words a page may use):

   | `phase` | `phaseLabel` | `chip` | Meaning |
   | --- | --- | --- | --- |
   | `waiting` | waiting to start | waiting | No session has ever been started. |
   | `starting` | starting | running | Dispatched less than 4 minutes ago, no record yet. |
   | `running` | running | running | Its record moved within the last 20 minutes. |
   | `not_advancing` | not advancing | stalled | No record for 20 minutes or more. Not the same as failed. |
   | `paused` | paused between sessions | paused | A session ended cleanly and the plan still has steps left. |
   | `finished` | finished | done | The record says finished and the plan is complete, or there is no plan to contradict it. |
   | `failed` | failed | stalled | The record says died or failed, or Kaggle reported an error. |

8.7. **Freshness and STALE.** The Board header leads with the data's clock: when the supervisor was last asked (`supervisor.lastTickAt`, `lastTickAgeMin`), how old the newest run record is, and a `STALE` flag when nothing has moved for 20 minutes or more. Never lead with "as of now" over old data.

8.8. **Counts must agree.** Board, Operations, Experiments, and Queue counts come from the same payload and must match exactly. Store-only runs are shown with their state, not hidden. A run removed from the board must not reappear from a second source.

8.9. **Best result:** one number from the endpoint — display `best`, sort by `bestNum`, and say "no result" when it is null. No second best value from any log or history parse.

8.10. **The page never writes directly.** Every change is an action call to the endpoint. No direct writes to any database, including Firestore.

---

## 9. Design

9.1. Dark emerald theme. Built palette: background `#07110d`, panels `#0c1a14` / `#10241a`, borders `#1d3a2b`, text `#e8f5ee`, muted `#9db8a9`, accent emerald `#10b981`, accent light `#34d399`, warning `#f59e0b`, bad `#f87171`, info `#38bdf8`, radius 14px. Dark color scheme declared in the page head.

9.2. English by default. A language toggle at the top (**EN | عربي**) switches every label to Arabic with RTL layout; pressing EN returns to English LTR. The choice persists locally (`localStorage` key `teamdash-lang`). The toggle works on the sign-in screen, the join flow, all nine screens, and the doctor page.

9.3. Clean interface: headings, labels, data, and buttons only. No explanatory paragraphs under main or sub headings, no comment text in the UI, no "why" boxes beyond the endpoint's own sentences (`phaseWhy`, gate `why`, candidate `why`/`blockers`, `waitingWhy`), which are data, not decoration.

9.4. Desktop layout: sidebar navigation (220px) with brand, backend build line, the nine screens, language toggle, signed-in address, and sign out. Content column max-width 1240px.

9.5. Mobile layout (≤820px): sidebar hidden, bottom tab bar fixed with the nine screens (horizontally scrollable), one column, no horizontal page scroll. Works at 360px wide, nothing clipped.

9.6. Tap targets at least 44px. Tables scroll inside their own box, never the page.

9.7. System font stack only (`system-ui`, `-apple-system`, "Segoe UI", Roboto, "Noto Sans Arabic", sans-serif). No external fonts. Tabular numbers for figures.

9.8. Components: cards, quota bar/ring, state chips (color is never the only carrier of state — the word is always shown), banners (info / ok / warning / bad), run rows, radio account cards (selected and disabled states), tables, chat bubbles (RTL-aware alignment), toast, sparkline chart from `points`.

9.9. Immediate loading shell: `index.html` and `doctor.html` render a branded loading indicator with bilingual text ("Loading Teamdash… / جاري تحميل Teamdash…") and a spinner before `app.js` executes, with inline styles so it shows even if CSS is slow, and `prefers-reduced-motion` support. The app render replaces it automatically. No blank dark screen.

9.10. Accessibility basics: every input has a label, every button is a `<button>`, focus is visible, the page works with the keyboard alone.

9.11. No comments in the code: no `//`, no `/* */`, no `<!-- -->`, no commented-out code, no `TODO`/`FIXME`, no dead functions. Names and structure carry the explanation.

9.12. Every control is wired: each button, link, input, select, checkbox, and row calls an endpoint action, changes a filter, opens a view, or navigates. Nothing decorative, nothing with an empty handler, nothing present but hidden with no way to reach it.

---

## 10. Security

10.1. No secret in the browser. The only credential the page holds is the Firebase web config. Never hardcode a key, a token, or a password anywhere.

10.2. What must never appear in the front end:

| Never in the browser | Where it belongs |
| --- | --- |
| A member's Kaggle key | Apps Script script properties, written only by the `kaggle` action |
| The Hugging Face token | Apps Script script properties |
| The Gemini key | Apps Script script properties |
| The supervisor key | Apps Script script properties |
| A doctor link key | Nowhere after the page reads it: strip it from the address bar |
| Member email addresses | Only in the owner's member list. Nowhere else |
| The private store's URL | The endpoint |
| The owner's email address | Nowhere in the front end (detect ownership via `memberlist`, 4.4) |

10.3. Public and fine to keep in the code: the endpoint URL, the Firebase web config, and the public experiment log URL.

10.4. The Kaggle token goes to the endpoint in one `kaggle` request, is cleared from the field on submit, and is never stored, logged, or shown again in the browser. The endpoint stores it server-side; the member list never returns it.

10.5. Doctor key: arrives in the URL fragment (`doctor.html#k=...`), is read once, and is removed from the address bar immediately so it does not sit in history or a referrer. A minted doctor link is shown exactly once with a copy control; minting a new one kills the old one; revoke kills it explicitly.

10.6. Firebase authorized domains: when the site has a new URL (including each preview domain), add that domain to the Firebase project's Authentication authorized domains (`teamdash-934a0` → Authentication → Settings → Authorized domains). Without it, Google sign-in fails with `auth/unauthorized-domain`. This is the one step the builder cannot do; the owner does it in the Firebase console.

10.7. The page must not write to Firestore, must not call Hugging Face, Kaggle, or any other service directly (except the public `log.json`), and must not compute run state.

10.8. Owner controls hidden in the UI are courtesy only; the endpoint is the gate, and its refusal sentence is shown as-is.

10.9. Rate limits (3.7) are enforced server-side; the UI surfaces their sentence and does not retry in a loop. The only automatic retry is one retry after one second on `busy: true`.

---

## 11. Performance and read budget

11.1. Stay inside the read budget. The Apps Script account has 20,000 URL fetches a day for everything, including the supervisor. A page polling `runs` every 5 seconds will spend the day's allowance in an hour and break the supervisor.

11.2. Poll `runs` no faster than once a minute, and only while the tab is visible. Built version: board refresh every 60 seconds when the tab is visible, the user is a member, and no input/textarea/select is focused.

11.3. Member list auto-refresh: every 30 seconds while the tab is visible and the Members, Board, or Operations screen is showing, so a new joiner appears the moment they ask. Same focus guard as 11.2.

11.4. Fetch `run` when a row is opened and on an explicit refresh. Never on a timer for every row.

11.5. Fetch `pick` when the Start screen asks for gate and accounts, not on a timer.

11.6. Probe polling: every 15 seconds, maximum 8 tries, then stop with a retry control (5.11). Respect the `probe:<email>` limit of 10 per hour.

11.7. `version` is called once on page load. Chat is one question at a time.

11.8. Timeouts: 20 seconds default, 45 seconds for `runs`, `run`, `pick`, `dispatch`, `kaggle`, `chat` (3.1.8).

11.9. Rely on the endpoint's caching (board snapshot 3 minutes, run row 90 seconds, board view 30 seconds); do not add a local mirror of run state. The only local persistence is the language choice.

11.10. Every screen that shows live data also shows when it was read.

---

## 12. Testing and acceptance

12.1. The bar: a clean interface with no comments in the code, everything working, every button verified, and every state checked.

12.2. Acceptance checks:
   - **A1.** No comments in the code (9.11).
   - **A2.** Every control is wired (9.12).
   - **A3.** Every state is designed per screen: loading, empty, error, unknown, stale, partial, unauthorized, rate limited, offline.
   - **A4.** Each screen walks end to end: sign in, join, board, open a run, read the gate, start or queue, watch the queue, change auto-resume, read Operations, compare two runs, ask the chat, open a doctor link. No dead end, no step that requires a reload to continue.
   - **A5.** Every number is traceable to its source and read time (8.3).
   - **A6.** Clean console: no errors, no unhandled promise rejections, no 404s for assets, in a full walkthrough.
   - **A7.** Accessible basics (9.10).
   - **A8.** Phone first: 360px wide, nothing clipped, no horizontal page scroll.
   - **A9.** Sign-in works on the deployed domain: the domain is in Firebase authorized domains and a real Google sign-in completes there.

12.3. Control checklist — every control, what it calls, and what failure shows:

| # | Control | Screen | Calls | When it fails, show |
| --- | --- | --- | --- | --- |
| 1 | Sign in with Google | Sign in | Firebase Auth popup, then `joinstatus` | The reason: popup blocked, account needs verification, in-app browser, unauthorized domain. Never a silent no-op. |
| 2 | Sign out | Any | Firebase sign-out | The reason, and stay signed in rather than half out. |
| 3 | Join form: name, address (read only), Kaggle username, key, submit | Join | `kaggle` | The endpoint's sentence: key empty, Kaggle rejected it (401/403), username needed, Kaggle did not answer, saving failed. Never "saved" unless `ok` came back. |
| 4 | Probe status poll | Join, step 2 | `probe` | Running, failed with the note, stopped after a few minutes with a retry. |
| 5 | Refresh my status | Join, step 3 | `joinstatus` | Still waiting, now a member, or declined. Never an empty screen. |
| 6 | Member list refresh, then Approve (owner) | Members | `memberlist`, then `memberapprove` | List read fails: keep the last rows and say when they were read. Approve fails: which-email error, the rate limit, owner-only refusal. |
| 7 | Decline (owner) | Members | `memberreject` | "No record for that address", the rate limit, owner-only refusal, row refreshed from `memberlist` afterwards. |
| 8 | Refresh the board | Board | `runs` | Keep the last reading, say when it was taken, offer retry. |
| 9 | Search runs | Board | none (local filter) | "No run matches", with a clear button. |
| 10 | State chips (all, running, waiting, paused, done, stalled) | Board | none | Chip shows its count; empty result says no runs in this state. |
| 11 | Sort (newest, best, name) | Board | none | Runs with no result sort last and say "no result". |
| 12 | Account card filter | Board | none | Count line names the filter and offers "show every account". |
| 13 | Open a run row | Board | `run` | "This run could not be read" with a retry; row keeps what it had. |
| 14 | Check gate and accounts | Start | `pick` | "The gate could not be read: <reason>" with a retry. |
| 15 | Choose an account (radio) | Start | none | Ineligible accounts disabled, blockers written next to them. |
| 16 | Start anyway (override checkbox) | Start | none | Not offered at all when the gate state is `fail`. |
| 17 | Start (two taps) | Start | `dispatch` | The gate sentence, the busy lock, "Nobody with a Kaggle token", owner-only refusal. Show the kernel ref on success. |
| 18 | Run the 100-step smoke | Board toolbar | `dispatch` on the smoke run | Same failures as start, plus "there is no smoke spec in the store". |
| 19 | Queue a run (open the form) | Queue | none, reads `specs` from the last payload | "Reading the run list" until a read has actually returned; "no run specs in the store" only after that. |
| 20 | Queue form: spec, priority, deadline, account, note | Queue | `queueadd` on save | Field-level validation, the endpoint's sentence, the gate warning when the smoke has not passed. |
| 21 | Review, then confirm (two taps) | Queue | `queueadd` | Summary of exactly what will be queued, and the endpoint's refusal if it changes its mind. |
| 22 | Cancel a queue entry | Queue | `queuecancel` | "That entry is already <state>", "No such queue entry", list refreshed from the answer. |
| 23 | Auto-resume mode (three buttons) | Auto-resume | `autoresume` with `set` | The save failure, with the previous choice still shown. |
| 24 | New doctor link (owner) | Operations | `doctorlink` | The rate limit, owner-only refusal, storage failure. Link shown once, with copy control, old link now dead. |
| 25 | Refresh (doctor page) | Doctor | `doctor` | Keep the last reading, say when it was taken. |
| 26 | Language toggle EN / عربي | Any | none | Choice persists locally; RTL flips with Arabic. |
| 27 | Experiment log: select runs to compare | Experiments | reads public `log.json` | "Pick one more to compare"; a missing value shows as missing. |
| 28 | Experiment log: compare | Experiments | none | "Nothing differs" or "N of M compared fields differ", partial cases named. |
| 29 | Chat: send a question | Chat | `chat` | One-at-a-time, rate limited, not configured, model failed. Never an empty bubble. |
| 30 | Chat: example question chips | Chat | none until sent | The chip fills the box; it does not send. |
| 31 | Navigation links (nine screens) | Any | none | A missing page is a build error, not a state. |

Anything not on this list is either not needed or a fault to remove.

12.4. Acceptance walkthrough — run on the deployed site, on a phone, signed in as the owner. Every step passes before the new front end replaces the current one:
   1. Open the site signed out. It asks you to sign in, and nothing else pretends to work.
   2. Sign in with Google. The board opens, or the join form opens if this address is not approved. The owner's account enters as owner, not as a normal account.
   3. Fill the join form with a real Kaggle username and key. The page says the probe is running, then that the owner is looking at the result.
   4. As the owner, open the member list. The row shows the address, the Kaggle username, that Kaggle accepted the key, the probe outcome, and the time it ran. Approve it; the person's board opens on their next refresh. A declined row drops the key.
   5. Read the freshness header. It names a time and an age, and says `STALE` if nothing has moved for 20 minutes.
   6. Read the account cards. Each shows hours used and left with a source and a read time, or "not counted" with the reason. None shows a zero it cannot prove.
   7. Filter by one account. The count line names the filter, and "show every account" clears it.
   8. Sort by best. Runs with no result are last and say "no result".
   9. Open `flow-001`. It reads paused, step 23,251 of an 84,880 budget, best 94.2%, and the sentence saying the session ended cleanly with steps left. (Values as in the captured example; live values will differ.)
   10. Open the start panel for a run with no passing smoke. The gate says what is missing, the start button is disabled, and "start anyway" is offered (and is not offered at all when the gate is `fail`).
   11. Queue a run. The form is usable immediately or says what it is reading; the confirm names the run, the account, and the priority; the entry appears with its position and what it is waiting for.
   12. Cancel that entry. It leaves the list and the count drops by one.
   13. Change auto-resume to "suggest only", reload, and see it kept.
   14. Open Operations. The counts match the board exactly, and the runs table searches, sorts, filters, and opens rows.
   15. Compare two runs in the experiment log. The differing fields are listed with a count, and a missing value reads as missing.
   16. Ask the chat "why is flow-001 paused?" and get an answer with its provenance line.
   17. Mint a doctor link, open it in a private window, and see the read-only page with no sign-in. Open it again after minting a second link: the first one is dead.
   18. Turn off the network, reload, and check that the page says it cannot reach the endpoint rather than showing an empty board.

12.5. Screens that need data only a real signed-in session produces are verified in a real owner session. Say so rather than faking it; never insert sample data to make a screen look verified.

12.6. Local verification before pushing: JavaScript syntax check (`node --check app.js`), serve the four files locally and confirm HTTP 200, scan for code comments (none), scan for secrets (no Kaggle/HF/Gemini/supervisor keys, no owner email; only the public Firebase web config).

---

## 13. Publishing and preview

13.1. Push only to branch `muse`, into the `muse/` folder. Never push to `main`. Do not modify root files or `v2/`.

13.2. Every push to `muse` triggers the GitHub Actions deploy-preview workflow, which publishes a Firebase Hosting preview channel URL (shape: `https://teamdash-934a0--muse-<suffix>.web.app`) and shows it in the Actions run. The app is then at `<preview>/muse/` and the doctor page at `<preview>/muse/doctor.html`. Preview channels expire (the expiry is shown in the Actions run).

13.3. After pushing, read the Actions run, open the preview URL, and check every screen there yourself before saying it is done.

13.4. Before testing real sign-in on a preview, add the preview domain to Firebase authorized domains (10.6). Until then, sign-in correctly reports that the domain is not authorized yet — that is expected behavior, not an app bug.

13.5. Keep the current app live at `teamdash-934a0.web.app` until the new one passes the walkthrough in 12.4. Replacing the live site is a separate, explicit owner decision.

13.6. If write access through the GitHub connector is not granted for the repo, upload the four files through the owner's signed-in GitHub account into `muse/` on branch `muse`, with a clear commit message, and confirm the four files exist there and the Actions preview succeeded.

---

## 14. What each part needs

### 14.1. Frontend (this rebuild)
- Static hosting (Firebase Hosting) serving `muse/` next to the existing `vendor/` folder.
- The endpoint URL constant, the Firebase web config, and the public `log.json` URL. Nothing else.
- A browser with `fetch`, hash routing, and `localStorage` for the language choice only.

### 14.2. Firebase Auth
- Project `teamdash-934a0`, Google provider enabled.
- The Firebase web config in the code (public).
- `../vendor/firebase-app.js` and `../vendor/firebase-auth.js` served beside `muse/`.
- Every serving domain (live and each preview) added to Authentication → Settings → Authorized domains by the owner.
- ID tokens sent as `idToken` in the POST body; the endpoint verifies them and takes the email from the verified token, never from the body.

### 14.3. Apps Script endpoint
- The existing deployed web app at the URL in 3.1.1, running a build containing `+probefirst` (verify with `version` before handover).
- Holds every secret in script properties: member Kaggle keys, the Hugging Face token, the Gemini key, the supervisor key.
- Enforces authority levels, the smoke gate, rate limits, and the one-writer lock server-side.
- Daily budget: 20,000 URL fetches for everything, including the supervisor. The frontend's polling cadence (section 11) is designed around it.
- No backend changes are requested by this specification. If something is needed that is not in the contract, ask; do not invent fields or actions.

### 14.4. Kaggle
- One Kaggle account per member, with the member's own username and API key supplied at join time.
- The join probe kernel (`teamdash-join-probe`) runs on the member's account to prove the key works.
- Training kernels run on member accounts and spend their GPU quota (30 h/week limit per account, `limitH`); the board tracks used/left/reset per member (section 7).
- The endpoint reads Kaggle for kernel state and the Quotas panel; the frontend never calls Kaggle directly.

### 14.5. Hugging Face store
- Private dataset `heshamabdelgany/teamdash-data`: the store of record — run specs, session records, ledgers, the queue, the auto-resume setting, quota readings, doctor link hashes, and the supervisor's own records. The frontend never reads it directly and never sees its URL.
- Public dataset `heshamabdelgany/teamdash-public`: the kit's source material (front end as built, endpoint source, rules) and the experiment log. It holds no secrets and no member addresses.

### 14.6. Experiment log (`log.json`)
- Public URL: `https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/experiments/log.json`
- Published by the store's export. The Experiments screen reads it directly; this is the single exception to "everything through the endpoint", allowed because the file is public and contains no secrets.
- 34 fields in five groups (Model and data, Training, Harness, Launch, Result); each cell carries its value and the file it came from; missing shows as missing.

### 14.7. Supervisor
- A script trigger inside the same Apps Script project, running every 10 minutes (`supervisor.everyMinutes`, `lastTickAt`, `lastTickAgeMin` in the board payload).
- Reads Kaggle for each run's kernel, records state, bills GPU minutes, sends mail and quota warnings, applies auto-resume policy, and starts what the queue says can start (one entry per tick, respecting the night window for long runs).
- The frontend only displays supervisor state; it never calls `supervise` or `tickinstall`, and never starts a queued run itself.

### 14.8. Chat model
- A Gemini key held server-side in script properties. Without it, `chat` returns `needKey: true` and the UI shows the sentence with no fix offered.
- Answers are built only from the board's own data, with `grounded` provenance returned to the UI. Free-tier rate limiting surfaces as `rateLimited: true`.

### 14.9. Owner-only setup steps (cannot be done by the builder)
- Add each new serving domain to Firebase authorized domains (10.6).
- Approve or decline joiners from the Members screen.
- Mint and distribute doctor links.
- Decide when the new frontend replaces the live site.

---

*End of specification. 14 sections: 1 Idea and goal · 2 Architecture, hosting, and branches · 3 Backend contract, endpoint, and actions · 4 Authentication and roles · 5 Join flow · 6 The nine screens · 7 GPU quota per member · 8 Honest-data rules · 9 Design · 10 Security · 11 Performance and read budget · 12 Testing and acceptance · 13 Publishing and preview · 14 What each part needs.*
