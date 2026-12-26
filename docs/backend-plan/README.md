# Backend plan — the endpoint, scored and patched

Scored from the source in this repository: `docs/kit/reference/endpoint.gs` (3,709 lines) and
`backend/2026-12-25T20-35Z/`. Nothing here is deployed: the rebuild is front end only, and every
change below is the owner's to apply in the Apps Script editor.

**Read this first:** the two copies of the endpoint in this repository are not identical.
`docs/kit/reference/endpoint.gs` and `backend/2026-12-25T20-35Z/endpoint.gs` differ, so one of them
is stale. Before applying any patch, diff them and decide which one is the deployed build; the scores
and patches below were read from the kit reference.

## Score

| Category | Score | The reason it is not 10 |
| --- | --- | --- |
| Security | 6 | Member Kaggle keys sit in plaintext in one script property, and the supervisor key opens every maintenance action including the token migration. |
| Correctness | 7 | The one-writer lock and the server-side gate are right; dispatch has no idempotency key, so a retried request can start a second kernel. |
| Error handling | 6 | 81 `catch` blocks, many of them empty, and one place hands `String(e)` back to the caller. Failures are invisible in the execution log. |
| Performance and read budget | 7 | Identity verification costs an outbound fetch on every signed-in call, and a cold board read is ~30 fetches with a 3-minute snapshot. |
| Maintainability | 6 | One 3,709-line file, a duplicated `endpoint.gs`, and an action reachable two ways with different authority. |

**6 / 10.** Every point below is worth one; the first three are safe to deploy while training runs
are live.

## What is already right, and should not be touched

- Every signed-in action verifies the ID token server-side through `identitytoolkit accounts:lookup`
  and takes the email from the token, never from the body. Unverified addresses are refused.
- Owner checks are server-side on every owner action; the UI hiding controls is only courtesy.
- `withLock()` wraps the read-modify-write paths and answers `busy: true` instead of interleaving.
- `rateLimit()` counters are per action and per address, and the sentences are meant for people.
- No `eval`, no `Logger`, no HTML templating: nothing in the endpoint writes a secret to a log.
- The smoke gate is enforced server-side on `dispatch`, including the `fail` state that no override
  can pass.

## Gaps, in priority order

### 1. Member Kaggle keys are one plaintext JSON blob in a script property

`TOKENS_PROP` holds every member's username and key as a single JSON string in
`PropertiesService.getScriptProperties()`. Anyone with editor access to the Apps Script project reads
every member's Kaggle key in one value, and Apps Script keeps property history.

Fix, and the order matters: (a) confirm the old plaintext files in the private dataset are deleted
after `tokensmigrate` ran on 25 December; (b) move to one property per member
(`kaggle:<sha256(email)>`) so a single read cannot dump them all; (c) rotate every member's Kaggle key
once, because the old value has been sitting in a shared store; (d) keep the editor list to the owner
alone and re-rotate on any change to it.

Safe while runs are live: (a) and (d) now, (b) with a read that falls back to the old blob, (c) only
when no kernel is running, because a rotation breaks a dispatch mid-flight.

### 2. The supervisor key opens maintenance actions

`if (body.sup && supKeyOk(body.sup))` grants `dispatch`, `runs`, `run`, `supervise`, `tickinstall`,
`chattest`, `chatwho`, `chat` and `tokensmigrate`. `tokensmigrate` rewrites the token store, so a
leaked supervisor key (it lives in a script property and in the trigger's own body) is full control.

Fix: move `tokensmigrate` and `tickinstall` behind the owner check (`isOwnerEmail(who.email)`), and
leave the supervisor key only the actions the 10-minute trigger actually uses.

Safe live: yes. The trigger does not call either action.

### 3. Identity verification costs one outbound fetch per signed-in call

`verify()` calls `accounts:lookup` every time, on top of the data fetches, and it is on the path of
every `runs` read. A token is valid for an hour; the answer for the same token cannot change except
by revocation.

Fix: cache `{email, verified}` in `CacheService` under `id:<sha256 of the token>` for 300 seconds.
Worst case a revoked token survives five minutes, which the store's own actions then refuse anyway.

Safe live: yes, it only removes fetches.

### 4. Dispatch has no idempotency key

A retried `dispatch` — a network retry, a double tap on a slow connection, a supervisor tick that
raced a manual start — starts a second kernel on the same account.

Fix: accept an optional `nonce` from the caller, store `dispatch:<nonce>` for ten minutes, and answer
the first result again instead of starting anything. The page sends a nonce per armed start.

Safe live: yes, additive.

### 5. The doctor rate limit is one counter for every link

`doctor-try` is 60 an hour across all links. One busy reader, or one crawler with a stale link,
locks out the doctor for everybody.

Fix: key the counter by the link id (`doctor-try:<id>`) and keep the global cap as a backstop.

Safe live: yes.

### 6. Errors are swallowed, and one is echoed

81 `catch` blocks, many with an empty body, and `out2.rates = { error: String(e) }` returns an
internal message to the caller. When the store or Kaggle fails, the execution log shows nothing, so
the only symptom is a wrong number on the board.

Fix: replace empty catches with `console.error(<action>, <a fixed label>, e && e.message)` — never a
token, a key or a payload — and replace `String(e)` with a fixed sentence.

Safe live: yes.

### 7. The board read is the budget

A cold `runs` is ~30 outbound fetches; the snapshot lasts 3 minutes. One reader polling once a minute
is inside the 20,000/day budget; three tabs are not, and the supervisor's own ticks then starve.

Fix: raise the board snapshot to 5 minutes and serve every reader from the same snapshot; make the
page's poll interval 90 seconds once the snapshot is longer. Keep `run` at 90 seconds.

Needs a quiet window in the sense that it changes what a reader sees after a start; it is not
dangerous, but do it when nobody is watching a run.

### 8. Two copies of the endpoint in the repository

`docs/kit/reference/endpoint.gs` and `backend/2026-12-25T20-35Z/endpoint.gs` differ. One is stale, and
the kit is what every outside builder was told to trust.

Fix: keep one copy, generated from the Apps Script project, and delete the other.

## Patches

### P1 — supervisor key stops opening maintenance

```js
    if (body.sup && supKeyOk(body.sup)) {
      if (body.action === 'tokensmigrate' || body.action === 'tickinstall') {
        return out({ ok: false, error: 'Only the owner can do that.' });
      }
      if (body.action === 'run') {
```

### P2 — cache the identity for five minutes

```js
function verify(idToken) {
  if (!idToken) return null;
  var cache = CacheService.getScriptCache();
  var key = 'id:' + Utilities.base64Encode(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, String(idToken))).slice(0, 40);
  var hit = cache.get(key);
  if (hit) { try { return JSON.parse(hit); } catch (e) { cache.remove(key); } }
  var r = hfFetch(KEY_URL, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ idToken: idToken }),
    muteHttpExceptions: true
  });
  if (r.getResponseCode() !== 200) return null;
  var d = JSON.parse(r.getContentText());
  var u = d.users && d.users[0];
  if (!u || !u.email) return null;
  var who = { email: u.email, verified: u.emailVerified === true };
  try { cache.put(key, JSON.stringify(who), 300); } catch (e) {}
  return who;
}
```

### P3 — idempotent dispatch

```js
    if (body.action === 'dispatch') return out(withLock(function () {
      var nonce = String(body.nonce || '').trim();
      if (nonce) {
        var nk = 'dispatch:' + nonce;
        var seen = CacheService.getScriptCache().get(nk);
        if (seen) { try { return JSON.parse(seen); } catch (e) {} }
      }
      var res = dispatch(body.runId, body.member, who.email, null, body.memberKaggle,
        { gateBypass: body.gateBypass === true });
      if (nonce && res && res.ok) {
        try { CacheService.getScriptCache().put(nk, JSON.stringify(res), 600); } catch (e) {}
      }
      return res;
    }));
```

### P4 — doctor counter per link

```js
function doctorView(k) {
  var id = String(k || '').slice(0, 12) || 'none';
  var per = rateLimit('doctor-try:' + id, 30, 3600);
  if (!per.ok) return { ok: false, error: per.error };
  var all = rateLimit('doctor-try', 60, 3600);
  if (!all.ok) return { ok: false, error: all.error };
  ...
```

### P5 — stop echoing internals

```js
  catch (e) { out2.rates = { error: 'The rate table could not be read.' }; }
```

## What the front end needs from this, in order

1. P1 and P2: authority and budget, both invisible to the page.
2. P3: the page will send a nonce per armed start as soon as the endpoint accepts one; until then a
   double start is possible and the two-tap confirmation is the only guard.
3. P4 and P5: no page change.
4. The token store work is the only item that needs a quiet window; everything else can be applied
   between ticks.
