# Read this first

This file, `docs/antigravity-spec.md` and `docs/teamdash-addendum.md` are your whole brief, in that order: this page, then the specification, then the addendum.

The specification is the owner's document, verbatim. The addendum applies on top of it, and where the two disagree the addendum wins; every other line of the specification stands. A6 in the addendum was corrected after it was written: the audit covers the whole app, front end and backend, not the front end only.

Two facts changed after the specification was written, and only these two. Wherever it says `muse`, read `antigravity`, for the branch and for the folder both:
- The branch is `antigravity`. It already exists, created from `main`, and it is the branch this conversation is on. Never push to `main`.
- The folder is `antigravity/` at the repo root, at the same depth as `muse/`, so the `../vendor/` imports in 2.8 still resolve.

Three boundaries:
- Do not edit `firebase.json` or `.github/workflows/deploy.yml`. A4's security headers live in `firebase.json`, which is hosting configuration outside your folder: leave it alone, and record in AUDIT.md that applying it is the owner's step. You may add one new workflow file under `.github/workflows/` for A1's checks, as long as `deploy.yml` is untouched.
- Nothing in this build touches the Apps Script endpoint and nothing is deployed to it. The backend work is the AUDIT.md backend section and `docs/backend-plan/` only.
- A2's permanent preview hostname is the owner's job. Render the unauthorized-domain state honestly and do not work around it.

When the first push lands, report the preview URL from the Actions run in the conversation.
