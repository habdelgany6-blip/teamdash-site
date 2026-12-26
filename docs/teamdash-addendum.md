# Teamdash rebuild — addendum to the specification

This addendum applies on top of `Teamdash rebuild spec`. Where the two disagree, this addendum wins. Every other line of the specification stands unchanged, including the front-end-only boundary in 1.5 and 1.6.

## A1. Automated checks on every push

Section 12 is manual. Make the machine check the parts a machine can check, on every push, failing the run on any of:

- `node --check` on every JavaScript file in the app folder.
- A secrets scan: no `hf_`, `ghp_`, `github_pat_`, `sk-` token, no Kaggle key, no owner email address, no supervisor key. The Firebase web config is the only key allowed, and only in its documented place.
- A scan of the shipped code for `console.log` and for commented-out code.
- The four files return HTTP 200 from the deployed preview: `index.html`, `doctor.html`, `app.js`, `styles.css`.
- A scan of the rendered markup for explanatory prose in the interface: every visible text node is a heading, a label, a data value, a control's own text, or an endpoint sentence (`phaseWhy`, `why`, `blockers`, `waitingWhy`). Nothing else.

The run's output is the evidence for A1, A2 and A6. A green run is not a claim, it is a record.

## A2. The unauthorized-domain state

A preview domain that is not yet authorized in Firebase is a setup state, not an app failure. The sign-in screen must say exactly which domain is missing and that it is added by the owner, and it must not retry, loop, or hide the reason.

The infrastructure side of this (one permanent preview hostname, authorized once) is handled outside this build. Do not change hosting configuration to work around it.

## A3. Bidi correctness in the Arabic interface

Arabic is RTL, but every number, time, date, run id, kernel ref, filename and Latin token inside it must render exactly as it does in English. Wrap each one in `<bdi>` or an element carrying `dir="ltr"`, and give the containers `unicode-bidi: isolate`.

Check at minimum: the quota card ("30h of 30h left", percentages, reset time), the freshness line, run ids and kernel refs, timestamps with a timezone, the member table, and the chat bubbles. A string must read the same in EN and in عربي apart from the words.

## A4. Security headers

Set on the hosting side, in the repository's hosting configuration:

- `Referrer-Policy: no-referrer`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- A `Content-Security-Policy` that allows only `'self'`, the endpoint origin, the Firebase auth domains the sign-in popup needs, and the public `log.json` host. No `unsafe-eval`.

After adding the CSP, sign-in must still complete on a real domain. If the popup needs an additional allowed origin, add that one origin explicitly rather than loosening the policy.

## A5. Read budget, and backing off

- Operations shows reads used today, the daily limit (20,000), and the share the supervisor depends on. If the endpoint does not send a figure, show "not reported" - never an estimate (8.1).
- On any endpoint failure: at most one retry after one second (10.9), then stop polling that action until the user acts or the screen is opened again. Never retry in a loop, and never shorten the polling intervals to compensate.

## A6. What the score covers

The owner wants the whole app at 10/10, so the audit covers the whole app: the front end that is being built now, and the backend.

`AUDIT.md` scores the front end in full on the rubric, then adds a backend section that scores the endpoint on the same rubric categories that apply to it: security, correctness, error handling, performance and read budget, maintainability. Score it from the source in the repository (`docs/kit/reference/endpoint.gs` and `backend/2026-12-25T20-35Z/`), not from assumptions.

The backend section names every gap that costs points, with the specific fix, in priority order, and says plainly which fixes are safe to deploy while training runs are live and which need a quiet window. The owner will run that backend pass himself, so it has to be good enough to work from directly.

None of this changes 1.5 and 1.6: the rebuild is still front end only, and nothing in this build touches the endpoint. Everything the backend needs goes in the plan under `docs/backend-plan/` with patches. Nothing is deployed.

## A7. Comments, clarified

The rule is about the interface, not the source: no commentary anywhere in the UI (9.3). In code, one short file header and section separators are allowed and wanted. Commented-out code, `TODO`/`FIXME` markers and explanatory prose in the source are not.
