# Teamdash backend (muse branch copy)

Source of truth copied from `backend/2026-12-25T20-35Z/` on branch `muse`
(build 2026-12-25T20:35Z, +probefirst), then hardened. This folder is NOT
deployed by pushing: Apps Script and Firestore rules deploy separately and
only by the owner after review. Never push to `main` from here.

## Files
- `endpoint.gs` — Google Apps Script backend (one POST endpoint).
- `firestore.rules` — membership cannot be self-activated; email bound to auth.
- `firebase.json` — hosting security headers + CSP; backend/tests excluded from hosting.
- `../tests/security.test.js` — run `node tests/security.test.js`.

## Hardening in this copy
Generic server errors, no Kaggle token prefix in logs/responses, no email in
onboard commit summaries, constant-time supervisor-key compare, 64KB request
cap, chat question/history caps, dispatch returns Kaggle label not email.
Already present in the copied build: owner-only supervise/tickinstall/selftest,
email scrubbing in board payloads, tokens in Script Properties, rate limits,
locks, smoke gate, probe-first join with owner approval.

## Remaining risks / owner deploy checklist
1. Kaggle tokens are plaintext inside Script Properties (better than a repo,
   not encryption). Rotate after any suspected leak; envelope encryption
   needs an external KMS and is not in Apps Script alone.
2. Transition fallback still reads old `tokens/` files in the private HF
   store until `tokensmigrate` runs and deletes them. Run it, then remove fallback.
3. Add the preview domain to Firebase Auth authorized domains before sign-in tests.
4. Deploy endpoint as a NEW Apps Script version, check `version` build string,
   then walk join -> probe -> approve -> board with a non-owner account.
5. Firestore rules deploy separately; the endpoint is the membership authority.

## Stop request
`capabilities.stop` is true. Owner-only `stoprequest` is two-step: first call
returns a one-time confirm token (2 min, bound to owner+run, stored hashed);
second call with it writes `runs/<id>/stoprequest.json`. It never deletes the
Kaggle kernel/outputs. Automatic dispatch is blocked while a stop is
requested; a manual owner dispatch clears it. Run
`node tests/backend.test.js` too.
