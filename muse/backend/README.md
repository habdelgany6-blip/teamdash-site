# Teamdash backend (muse branch copy)

This folder is **not deployed by pushing**. The Apps Script endpoint and the
Firestore rules deploy separately, only by the owner, after review. The live
site and the live endpoint may be running older code than this copy: nothing
in this folder is live until the owner deploys it as a new Apps Script
version and checks the build string. Never push to `main` from here.

Current build string ends with `+backendfixes2`.

## Files
- `endpoint.gs` — Google Apps Script backend (one POST endpoint).
- `firestore.rules` — membership cannot be self-activated; fields whitelisted.
- `firebase.json` — hosting security headers + CSP; backend/tests excluded.
- `../tests/backend.test.js`, `../tests/security.test.js` — node tests.

## ⚠ Before deploying this version: run tokensmigrate on the live one
This version **removed the old store fallbacks**: `tokens/<email>.json` files
and `app/supervisor.key` in the HF store are no longer honoured, because a
stale file could resurrect a member the owner had rejected (or a pending
member) in script properties. So, in order:

1. On the **currently deployed** endpoint, call `tokensmigrate` with the
   supervisor key. It copies every old token file and the supervisor key
   into script properties and deletes the files. Existing property records
   (approved, pending or rejected) always win over files.
2. Confirm the script properties hold `OWNER_EMAIL` (the repo copy carries
   only the placeholder `owner@example.invalid`; `ownerEmail()` reads the
   property everywhere, and the placeholder must never be the live value),
   `SUPERVISOR_KEY`, `HF_TOKEN`, and member records.
3. Replace the deployed code with this `endpoint.gs`, deploy as a **new
   version**, POST `{"action":"version"}` and check `+backendfixes2`.
4. Call `tokensmigrate` again: it now also copies the legacy
   `MEMBER_TOKENS` map into per-email properties (`MT1:<sha256(email)>`)
   and deletes the legacy map once every record reads back.
5. Walk join → probe → approve → board with a non-owner account, and mint a
   fresh doctor link (links with no readable expiry now fail closed).

If step 1 is skipped, members whose keys exist only in old store files lose
access until the owner runs the migration or they re-join. That is the safe
direction, but it is a real outage for them, so do step 1 first.

## ⚠ Live code may be a loader (owner action required)
The deployed Apps Script was reportedly a small loader fetching code from a
**public** Hugging Face dataset and `eval`ing it. If that is still true, the
live backend is only as trustworthy as that dataset, and none of this
folder's fixes are live. Migration: paste this full `endpoint.gs` into the
Apps Script editor (it defines `doPost`/`doGet` itself), deploy a new
version on the same web-app URL, verify the build string, then delete the
code file from the public dataset (or make it private) and rotate the HF
token. Until then, treat every fix here as **not live**. The `fetches`
counter counts only fetches made by this code; `fetchesNote` says so.

## Kaggle tokens: plaintext in Script Properties (decision required)
Member Kaggle tokens live as plaintext in script properties (one per email,
`MT1:...`). That is private to the script and in no repo, but it is **not
encryption**: anyone with editor access to the script can read every token.
They are never put in CacheService. Options, owner's call:

- **Accept + rotate**: restrict script editors to the owner only; rotate
  every member's Kaggle key after any suspected leak, after the loader
  migration, and when a member leaves (memberreject wipes the stored key).
- **Envelope encryption** with a key held outside Apps Script (external
  KMS). A key in another script property is the same trust boundary.

Per-email properties also fix the old race: saving one member no longer
read-modify-writes every other member's record. The legacy `MEMBER_TOKENS`
map is still read as a fallback until `tokensmigrate` deletes it, but a
per-email record (including a rejection tombstone) always shadows it.

## Join, identity and approval
- A stored key opens nothing: the record is `pending` until the probe kernel
  passes, and unusable (`usableRec` false) until the owner approves.
  `memberTokens`/`memberToken`/chat/board/dispatch all require usable.
- One Kaggle username binds to one board account: a second address claiming
  a username already on file is refused at join.
- Classic keys bind identity by basic auth. KGAT bearer tokens have no
  Kaggle "who am I" endpoint: the claimed username is checked against the
  owner in the account's own kernel refs when it has kernels; otherwise the
  binding is the probe push itself (Kaggle refuses a slug under a username
  the token does not own) plus owner approval. The onboard log records
  which case applied (`identity`), never anything derived from the token.
- Probe completion re-reads the record inside the lock and aborts if the
  member was rejected or the key rotated meanwhile.
- `JOIN_ALLOWLIST` script property: if set, only those addresses (and the
  owner) may store a key. Unset defaults to owner + the second account;
  malformed values fail closed to owner-only.

## Quota: unknown blocks
- Unknown hours left block long runs **and** runs whose length cannot be
  estimated, in the picker and again server-side at dispatch
  (`blocked: "quota-unknown"`). A stale Quotas-panel reading counts as
  unknown for this. Known-but-insufficient hours block any run
  (`blocked: "quota-insufficient"`). The owner may override explicitly from
  the page (`quotaOverride`); it is recorded on the dispatch.
- Panel figures use the panel's own `totalH` when it reports one (Kaggle
  sometimes grants more than 30 h); otherwise 30 h. NaN/non-finite figures
  are unknown, never zero; future-dated panel readings are not used;
  username/email matching is case-insensitive everywhere billing happens.
- Billing splits at the Saturday 00:00 UTC week boundary, clamps future
  timestamps, and archives the closed week (keeping up to 52 weeks). If the
  archive write fails, billing is **not** reset.

## Hardening in this copy
Generic server errors (`safeErrText` for logs/records only), no empty
catches, no token material or email addresses in logs/commit summaries,
constant-time secret/hash compares, 64 KB request cap, chat question/history
caps with scrubbing of question, history, board data, notes and answer,
fixed-window rate limits (supervisor-key guessing, supervisor/member reads,
chat per account, join/probe/stop/doctor-mint), doctor links validated
first with failures only counted, fail-closed doctor expiry, locks around
supervisor tick and every write action, `supervise` options whitelisted and
clamped (the request body is never passed through), `validRunId` in
`runSpec` and segment-encoded HF paths, memo invalidation on every commit/
delete, critical `hfCommit` failures checked/thrown instead of silently
lost, board snapshot rejected when future-dated, from older code, or older
than 11 min (and not cached when too large for CacheService), doctor view
from light rows capped at 60 runs, queue entries expire (deadline passed or
waiting >14 days), terminal entries pruned (30 days / 50 kept), blocked
entries cancellable, queue committed only when something changed, the smoke
itself is queueable, smoke gate requires finite step/budget and a readable,
non-future, ≤7-day-old pass, supervisor asks Kaggle as witness only when
the run's own record cannot settle the state, run mail carries the reason,
the witness and the plan, and a daily retention sweep deletes only
timestamp-named log files older than 90 days (max 50 per sweep; run,
dispatch, probe and quota records are never touched).

Firestore rules: members read only their own document, listing members is
owner-only, non-owner writes are field-whitelisted and cannot touch
`uid`/`email`/`tokenOnFile`/`approved`/`pending`/`status`, `meta` is
member/owner-only. The endpoint remains the membership authority; deploy
rules separately.

## Stop request — check the live contract before deploying
This copy's `stoprequest` is two-step: first call returns a one-time
confirm token (2 min, bound to owner+run, stored hashed); second call with
it writes `runs/<id>/stoprequest.json`. **Stop is cooperative only**: it
does not kill the Kaggle kernel and never deletes outputs; responses say
`cooperative: true, kernelKilled: false` and `stillRunning` from the
supervisor record. The live frontend may expect a one-call stop contract
instead — confirm which contract the deployed page uses before deploying
this endpoint, or the stop button will break.

## Remaining risks / owner deploy checklist
1. Loader migration above — nothing here is live until the deployed code is
   this file. Verify with the build string.
2. `tokensmigrate` on the live version **before** deploying this one
   (fallbacks removed), then again after (legacy map → per-email).
3. `OWNER_EMAIL` property set to the real owner address; placeholder in the
   repo is only a fallback and must never be live.
4. Kaggle tokens plaintext in Script Properties — decision above.
5. Verify the default `JOIN_ALLOWLIST` live after deploy; override the property only if membership changes.
6. Mint a fresh doctor link; dateless/expired links now fail closed.
7. Deploy Firestore rules separately; walk join → probe → approve → board
   with a non-owner account; confirm the stop contract matches the page.


## Poll, capabilities and cache windows (.80)
`poll` is retained deliberately as the supervisor/member single-run surface;
it is cached 60 s and uses the unified last-moved rule. Capabilities expose
only fields the page uses (`stop`, `cooperativeStop`, `kaggleKernelKill`).
Cache windows: queue 60 s, run 120 s, specs/config 600 s, doctor runs 90 s.
Live timing and fetch-count verification still require the deployed build.

## fix51 (.83, +fix51)
- Probe runs only after owner approval (`memberApprove`), never on save;
  unapproved save returns waiting-approval. `probeState` restart also gated.
- Supervisor key can no longer write the quota panel; owner only. Panel
  records `submittedBy: "owner"` (label, never an email in payloads).
- Unknown/stale quota blocks any non-smoke/probe/CPU run, short ones included.
- Unseen sessions bill by reported session length once (only when no tick
  billing exists for that session).
- Untracked kernels: `kernels/list` every 10 min, recent kernels status-
  checked (max 5/account), board payload carries `untracked[]`, member-
  filtered to own account.
- Board cache 180 s; queue served from board payload when nothing waiting.
- Item 49 unchanged: per-member plaintext properties remain; real isolation
  (Secret Manager / billed GCP) is an owner decision, not done here.
