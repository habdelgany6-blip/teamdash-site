# AUDIT — the antigravity build

Written 26 December 2026 against `antigravity/` on branch `antigravity`, four files:
`index.html`, `doctor.html`, `app.js`, `styles.css`. The spec is `docs/antigravity-spec.md`,
the addendum `docs/teamdash-addendum.md`, the build rules `docs/antigravity-csp.md`.

Two kinds of claim appear below and they are kept apart: **verified** means I saw it happen
(harness with the captured payloads, the live preview in a real browser, or the CI run);
**unverified** means it needs a signed-in owner session, which I could not have.

## What was checked, and how

- A harness drives the real `app.js` in a headless DOM with the endpoint stubbed from
  `docs/kit/examples/` and `docs/kit/reference/log.json`: every screen, both languages, every
  control, the failure states. Result: no raw keys, no `undefined`, no `NaN`, no blank screens.
- The deployed preview was opened in a real browser at 360×780: sign-in, the build line from the
  live endpoint, the language toggle, `doctor.html` with no sign-in, console empty.
- CI (`.github/workflows/antigravity-checks.yml`) runs the A1 gates on every push: syntax, secrets,
  console and comments, inline code, the four files serving the exact commit, and a rendered-markup
  prose scan.

## 12.2 acceptance checks

| Check | Result |
| --- | --- |
| A1 no comments in the code | Pass. One file header and `// ---- section ----` separators only; the CI scan fails on anything else. |
| A2 every control wired | Pass. Every `data-act` and `data-form` in the harness ran without throwing, and each maps to an action, a filter or a route. |
| A3 every state designed | Pass for the states a stub can produce: loading, empty, error with the last good reading, unknown, stale, partial, unauthorized, rate limited, offline. The join flow's five states were each rendered from a `joinstatus` fixture. |
| A4 each screen walks end to end | Partly verified. Signed-out, board, run detail, start gate, queue add/cancel, auto-resume save, operations, experiments compare, chat, members, doctor all walked against fixtures. Sign-in, join with a real Kaggle key, approve/decline and dispatch need an owner session: **unverified**. |
| A5 every number traceable | Pass. Each figure renders from a field the endpoint sent, with `usedFrom`/`panelReadAt`/`updatedAt`/`heartbeatAgeMin` beside it; unknowns read "not counted", "no step recorded", "plan unknown", "no result", "not recorded". |
| A6 clean console | Pass on the preview and in the harness. No errors, no failed asset loads. |
| A7 accessible basics | Pass as far as a machine can see: every input labelled, every control a `<button>`/`<a>`, visible focus, colour never the only carrier (every chip carries its word). Not screen-reader tested: **unverified**. |
| A8 phone first, 360px | Pass. One column, no horizontal page scroll, tables scroll in their own box, tap targets 44px, bottom tab bar. |
| A9 sign-in on the deployed domain | **Unverified.** The domain is authorized and the sign-in screen loads, but the sign-in itself needs the owner's Google account. |

## 9 design

Dark emerald palette exactly as 9.1, sidebar 220px with brand, build line, nine screens, language
toggle, signed-in address and sign out; content capped at 1240px; mobile bottom tab bar at 820px
and below; system font stack only; tabular numbers; sparkline from `points`; quota bar with the
0.7/0.9 colours; chips that always carry their word. Every one of these was seen on the preview at
360px and in the harness at desktop width.

## 10 security

No secret in the browser beyond the documented Firebase web config, which appears exactly once in
`app.js` (the CI scan enforces that). No email address anywhere in the shipped files. The Kaggle key
is cleared from the field on submit and never stored. The doctor key is read from the fragment and
stripped with `history.replaceState` before any render. No direct database write, no Firestore, no
Kaggle or Hugging Face call except the public `log.json`. No inline script, no inline handler, no
`eval`, no `new Function`, no style block, no inline style attribute: the loading shell is class-based
in `styles.css`.

## 11 read budget

`runs` at most once a minute, only while the tab is visible and no input is focused. `memberlist`
every 30s on Board, Operations and Members only. `run` only when a row opens. `pick` only when asked.
`probe` every 15s, at most 8 tries, then a retry control. One retry after one second on `busy: true`
and nothing else retries.

## Judgment calls, and where I deviated

1. **9.9's inline styles vs the CSP rule.** 9.9 asks for inline styles in the loading shell; the CSP
   build rule forbids inline styles. I followed the CSP rule. The stylesheet is render-blocking, so
   inline styles could not have painted earlier anyway.
2. **5.5's name field.** The join form has no name input: no action accepts a name, so it would be a
   control that does nothing (9.12). The address is the identity and is shown read-only.
3. **Asset URLs are versioned** (`app.js?v=1`, `styles.css?v=1`). `firebase.json` marks js and css
   immutable for a year and may not be touched, so without this a reader keeps the old build after a
   deploy. **Every change to `app.js` or `styles.css` must bump the number in both HTML files.**
4. **A4's security headers are not applied.** They belong in `firebase.json`, which the start document
   puts outside this build. Applying them is the owner's step.
5. **A2's permanent preview hostname** is the owner's step. Until it is set, the sign-in screen names
   the missing domain instead of retrying.

## Score

Scored on the whole app, as A6 asks: this front end, plus the endpoint in the section below.

| Category | Score | Why not higher |
| --- | --- | --- |
| Security (front end) | 9 | Nothing left to fix in the browser; the missing point is that the strict CSP is not applied yet, which is the owner's edit to `firebase.json`. |
| Correctness | 8 | Every screen renders from the documented fields and the harness catches regressions, but the signed-in paths (join, approve, dispatch, chat as a member) have not run against the live backend. |
| Error handling | 9 | Every failure shape in 3.6 has a state, the last good reading is kept with its time, and the busy lock retries once. Untested: what the page does when the endpoint returns a shape the kit never documented. |
| Performance and read budget | 9 | Cadence matches section 11. The one open risk is many tabs open at once, which is a backend snapshot question, not a page question. |
| Maintainability | 8 | One file per concern, one table component, no dead code, no comments; the cost is a single 2,000-line `app.js` rather than modules, because 2.6 forbids a build step. |
| Design | 9 | Matches 9.1–9.11 and reads well at 360px. Arabic typography is the weakest part: the fallback stack has no Arabic-specific tuning. |
| Honest data | 9 | No invented number anywhere, every figure carries its source and read time, unknowns are words not zeros. The missing point is that `usedPct` is displayed from the endpoint without a second check. |


## Round 2 — what the owner's signed-in walkthrough found, and what changed

The owner walked the preview signed in on 26 December. Six defects came out of it. Each is fixed,
deployed and re-checked; the commit is `bb451a5` and checks run #8 is green.

| Found | Cause | Fix |
| --- | --- | --- |
| "0 h used / 30 h left" beside "Panel read: not recorded" | the read time is in `quota.members[].panel.readAtLocal` / `readAt`, which the card never read | the card takes the time from the panel object, and with no read time at all it prints "not counted · no read time for this account" instead of a zero. Same rule in the Operations accounts table. |
| "All 8" while the store has 12 specs | the strip counted runs with records and said "All" | the line now says "8 runs with records · 12 specs in the store · read <time>", and the specs with no record are listed under the runs with "no record yet" — no invented state word. |
| Experiments showed an older log | the Hugging Face resolve URL is CDN-cached | the request is cache-busted and the generated time comes from the file that came back. |
| Arabic swapped the step fraction and broke the probe timestamp | two isolated numbers with a slash between them; the timestamp was not isolated | the fraction is one isolated unit; the timestamp is one isolated token that does not wrap. |
| Arabic left the night window and the ages in English, and "1.1 ي مضت" | `night.text` is an endpoint sentence; single-letter unit keys | the night window is built from `startHour`/`endHour`/`tz` in Arabic; ages use real units with Arabic plural forms ("منذ 21.4 ساعة", "منذ 6 دقائق"); dates use Arabic month names with Latin digits. |
| 360px unusable: four tabs reachable, tables clipping their own headers | a horizontal scroller and a fixed table layout | the tab bar is a 3×3 grid — all nine screens inside the viewport — and the accounts and members tables become stacked rows with their own labels. |
| The owner's own row offered only Decline | the row logic offered Decline to every row | the row for the signed-in address says "your account" and offers nothing destructive; an approved row shows "Approved". |

Two more faults were found while fixing those: the members probe sentence printed a literal `<bdi>`
tag because already-safe markup was escaped a second time, and the doctor page showed "Enter the
doctor key first" before anyone pressed Open.

**360px, measured rather than eyeballed.** All nine screens were rendered at 360×780 in headless
Chrome with the captured payloads: no horizontal overflow on any screen, all nine tabs inside the
viewport, the members table stacked with its labels, no console errors. That is the evidence behind
A8; the signed-in rendering of those screens is still the owner's to confirm.

**The checks workflow was red four times before it was green, and all four were mine.** The handler
scan matched the word "versionError"; the prose scan was too blunt and flagged the build string; then
it correctly flagged "Teamdash is private to the team." and the doctor's empty-key sentence, which
were real violations of 9.3 that I removed. A green run is now a record, not a claim: run #8 on
`bb451a5` passed every gate including the preview job.

Score after round 2: **front end 9.0 / 10**, up from 8.7 — design and honest-data each gain a point
for the read times and the stacked mobile layout. What still keeps it off 10 is not code: it is the
owner's own session on the deployed domain, and the two owner steps in `firebase.json` and Firebase
Auth.

**Front end: 9.0 / 10.** The remaining 1.0 is one real session on the deployed domain, not more code.

**Backend: 6 / 10** — see `docs/backend-plan/README.md`, which lists every gap that costs a point,
its fix, and whether the fix is safe while runs are live.

## Round 3 — the second signed-in pass

Five more defects, each fixed and deployed; checks runs #9 and #10 are green on the commits that carry
them. The deployed `app.js` (sha256 `92cae7ab…`) is byte-identical to the file in the branch.

| Found | Cause | Fix |
| --- | --- | --- |
| Experiments showed "24 Dec 02:41" while the published log says 25 Dec 10:43 | not staleness in the page: the spec's URL (`app/experiments/log.json`) holds an old file (24 Dec, 8 runs) while the live app reads `app/log.json` (25 Dec, 12 runs). Pinning by dataset sha returns the same old bytes, because that is what is committed. | the page reads both published copies and shows the newer one, naming it: "Log generated: 25 Dec, 10:43 EET · app/log.json". |
| The owner's own row still offered Decline | the condition was "approved and not pending", and the live owner record is approved with `pending` still true | any approved row shows "Approved"; the row for the signed-in address shows "your account" with no controls. |
| Queue said "Checked: not recorded" beside "Waiting: 0" | `queue.checkedAt` is null in the payload | the line shows the page's own read time when the endpoint sends none. |
| The runs line said 13 specs but accounted for 12 | the payload carries 13 specs with one `runId` twice; the count used the raw list while the "no record" list deduplicated | specs are deduplicated by `runId` everywhere, and the line says when it did: "12 specs in the store (13 with duplicates)". |
| The queue's run picker listed `flow-001` twice | same duplicate | same fix. |
| Arabic kept the panel read in English, and the error banner ended in two full stops | the panel string was echoed as sent; a period was appended to a sentence that already had one | the read time is formatted from its ISO instant in Arabic and says when it is old ("القراءة عمرها 1.3 ساعة"); the banner adds no second stop. |
| Sign-in gave no feedback for 50 seconds | the button changed label but nothing else happened while the popup was open | after 20 seconds a banner says "Still waiting for Google…" and the button stays usable. |

Also: the last control on a 360-wide screen was sliding under the tab bar; the content padding now
clears it.

**What this round could not verify.** No signed-in session was available in the browser profiles, so
the deployed build was checked by rendering its exact bytes against payloads matching the live facts
(13 specs with one duplicated, `checkedAt` null, panel read 26 Dec 02:25 EET with an age, owner row
approved with `pending` true). Those renders are evidence about the deployed code, not a live
session, and they are labelled that way in the report to the owner.

Known cosmetic left: hours inside the Arabic billing lines read "3 ساعة" rather than "3 ساعات"; the
ages use proper plurals, those lines do not yet.
