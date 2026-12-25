# Backend snapshot

## What this is

A read-only copy of the live teamdash Apps Script backend as it stood on **2026-12-25T20:35Z**
(build string `2026-12-25T20:35Z quota-gpuh +joinapprove +memberreject +accountfix +approvefirst +probefirst`,
3709 lines, sha256 `9c136cfa6d9f239339b268eb5bbe0b0c5346b9bd8b642266fce0ea1706a5577b`).
It is kept as the rollback reference, next to the hosting config, the Firestore rules and a manifest
of what was captured.

## It is not what runs

Nothing in this folder is executed. The live backend is evaluated by a loader in the Apps Script
project (id `1UxPmTfNDqMvOjONULCxbERFHfE4DY21V5EnjJuSCjTqHd5V_UooyEja0`) that reads `app/endpoint.gs`
from the public Hugging Face dataset `heshamabdelgany/teamdash-public`. Editing a file here changes
nothing on the site until that file is committed to the dataset, and the loader picks it up.

## What lives outside this file, and would be lost by a rewrite

- **ScriptProperties**: `HF_TOKEN`, `SUPERVISOR_KEY`, `MEMBER_TOKENS` (holds every member's Kaggle key),
  `GEMINI_KEY`, `OWNER_EMAIL`. Values are not recorded here or anywhere else in this repository.
- **Firestore**: the collections the app reads and writes, and their rules (a copy of the rules is in
  this folder; the live rules are what the project enforces).
- **The supervisor trigger**: `supervisorTick`, every 10 minutes.
- **The `/exec` web-app URL**, which the pages hard-code.
- **The doctor link hashes**, and the notification and quota state kept in the private Hugging Face store.

## Not in this snapshot at all

Two files exist only in the Apps Script editor and are not captured here: the loader `Code.gs` and
`appsscript.json`. A rewrite that assumes this folder is the whole backend would miss them.

## How to roll back

Commit `backend/2026-12-25T20-35Z/endpoint.gs` back to `app/endpoint.gs` in `heshamabdelgany/teamdash-public`.
The loader picks it up within about ten minutes. Confirm with a POST of `{"action":"version"}`, which
should answer with the build string on line 10 of the file.
