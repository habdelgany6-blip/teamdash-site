# reference

The current teamdash front end, copied from the live site `https://teamdash-934a0.web.app` on 25 December 2026 (build `2026-12-25T19:19:33Z`), plus the backend for reading the endpoint contract at its source.

This is a working record, not a model to copy. It is full of comments, it duplicates its own plumbing across pages, and it writes to Firestore. `KIT.md` section 7 says exactly what is wrong with it and what the rebuild should do instead.

| File | What it is |
| --- | --- |
| `index.html` | The board page. |
| `app.v4.js` | The board's script: sign-in, join, account cards, queue panel, auto-resume panel, runs table, run detail, start panel, queue dialog. |
| `styles.v3.css`, `styles.v2.css`, `theme.js` | The board's styles and the light/dark toggle. |
| `ops.html`, `ops.v2.js` | Operations. |
| `experiments.html`, `experiments.v1.js`, `experiments.v1.css`, `log.json` | The experiment log, its compare view, and the field definitions it renders. |
| `chat.html`, `chat.v1.js`, `chat.v1.css` | The chat. |
| `doctor.html` | The read-only doctor page. It carries its own copy of the endpoint URL and the Firebase config because it must work with no sign-in. |
| `endpoint.gs` | The backend at commit `d44dc21`, 3,709 lines, which is where every shape and message in `KIT.md` section 2 comes from. This is ahead of what the live deployment answers at the time of writing: the live build string does not yet contain `+probefirst`, so check `version` before assuming the join flow is live. |

Two changes were made to these copies, and only these two:

1. The owner's email address was replaced with `owner@example.invalid` in `app.v4.js`, `chat.v1.js`, `experiments.html`, `experiments.v1.js`, `ops.v2.js` and `endpoint.gs`. The real address is not needed to build a front end, and the endpoint decides who the owner is anyway.
2. Nothing else. The files are otherwise byte-for-byte as served.

The `apiKey` you will see in the Firebase config is a public web key, not a credential: it ships to every visitor's browser and is protected by the project's authorized domains and server-side rules. It is the only key-like value in this folder. No Kaggle key, Hugging Face token, Gemini key, supervisor key or member address is here.
