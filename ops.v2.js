import { initializeApp } from "./vendor/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged
} from "./vendor/firebase-auth.js";
import { getFirestore, collection, onSnapshot, doc, getDoc, deleteDoc, updateDoc, arrayUnion }
  from "./vendor/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDPaaNkgLIR7HCWcHmXGGEsFaokOl_VuhM",
  authDomain: "teamdash-934a0.firebaseapp.com",
  projectId: "teamdash-934a0",
  storageBucket: "teamdash-934a0.firebasestorage.app",
  messagingSenderId: "977796914848",
  appId: "1:977796914848:web:668760b1ddef420cc933c5"
};
const OWNER = "habdelgany6@gmail.com";
const EXEC = "https://script.google.com/macros/s/AKfycbyeDFFy-dilkmLr84eYwLGXm3bsPiBwImy-rHWX2UtjlKfYQf9CwIrmfq51eesCyB8q/exec";
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// One representation of a time, and it says which zone it is in. The
// supervisor sends a display string already in the project's zone (Cairo);
// anything else is UTC and is labelled as UTC instead of printed bare.
// The whole page speaks EET, so a millisecond stamp does too. Printing one
// column in UTC next to columns in EET made the same page tell two clocks.
const when = (ms) => {
  if (!ms) return "";
  const d = new Date(Number(ms));
  if (isNaN(d.getTime())) return "";
  try {
    return d.toLocaleString("en-GB", { timeZone: "Africa/Cairo", day: "2-digit", month: "short",
      hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", "") + " EET";
  } catch (e) { return d.toISOString().slice(5, 16).replace("T", " ") + " UTC"; }
};
const feedAge = () => (feedAt ? Math.max(0, Math.round((Date.now() - feedAt) / 60000)) : null);
// When the newest run row in the answer was written. The fetch time is when we
// asked; this is when the news happened, and only this one may lead a header.
function newestFeedMin() {
  const rows = (feed && feed.runs) || [];
  let newest = 0;
  rows.forEach((r) => { const t = Date.parse((r && r.updatedAt) || "") || 0; if (t > newest) newest = t; });
  if (!newest) return null;
  return Math.max(0, Math.round((Date.now() - newest) / 60000));
}
// Ages inside the snapshot were measured when the supervisor took it, not now.
// Printing them as if they were current told a reader a run moved a minute ago
// when the newest news was half an hour old, so they are dated instead.
// Supervisor events carry an ISO UTC stamp; the rest of this page speaks in
// EET. Print one clock, not two.
function eetStamp(ts) {
  var t = String(ts || "");
  if (!/[Zz]$|[+-]\d\d:?\d\d$/.test(t)) return t;
  var d = new Date(t);
  if (isNaN(d.getTime())) return t;
  try {
    return d.toLocaleString("en-GB", { timeZone: "Africa/Cairo", day: "2-digit", month: "short",
      hour: "2-digit", minute: "2-digit", hour12: false }).replace(",", "") + " EET";
  } catch (e) { return t; }
}
const atClock = (msAgo) => {
  if (!feedAt || msAgo === null || msAgo === undefined) return "";
  try {
    return new Date(feedAt - Number(msAgo) * 60000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch (e) { return ""; }
};
/** Where the numbers on this page come from and when they were taken. It is
 *  created here so this file needs nothing added to the page's markup. */
function feedNoteEl() {
  let el = document.getElementById("feednote");
  if (!el) {
    el = document.createElement("div");
    el.id = "feednote";
    el.className = "muted";
    el.setAttribute("style", "margin:8px 0 14px;font-size:12px");
    const anchor = document.getElementById("acct") || document.getElementById("ops");
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor);
    else document.body.appendChild(el);
  }
  return el;
}
function feedLine() {
  const min = feedAge();
  if (min === null) {
    // No answer has ever landed in this browser, so there is no age to quote.
    // Say what is missing and what is not: the runs and accounts below come from
    // the board's own records and are still worth reading.
    return feedError
      ? plainError(feedError) + " Everything below comes from the board's own records; the fields only the supervisor keeps are marked as not read."
      : "Reading the supervisor…";
  }
  let at = "";
  try { at = new Date(feedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch (e) {}
  const age = min < 2 ? "just now" : min < 90 ? `${min} min ago` : `${Math.round(min / 60)} h ago`;
  const d = newestFeedMin();
  const dataAge = d === null ? "no run row is dated"
    : d < 2 ? "newest run record just now"
    : d < 90 ? `newest run record ${d} min ago`
    : `newest run record ${Math.round(d / 60)} h ago`;
  const stale = d !== null && d >= 30 ? ` · STALE: nothing has moved for ${d < 90 ? d + " min" : Math.round(d / 60) + " h"}` : "";
  if (feedError) {
    return `The supervisor could not be reached. These are the numbers it gave at ${at}, ${age} · ${dataAge}.`;
  }
  return `Read from the supervisor at ${at}, ${age} · ${dataAge}.` + stale;
}
const feedNote = () => {
  const min = feedAge();
  if (min === null) return feedError ? "not read from the supervisor yet" : "reading the supervisor…";
  if (min < 2) return "from the supervisor just now";
  if (min < 90) return `from the supervisor ${min} min ago`;
  return `from the supervisor ${Math.round(min / 60)} h ago`;
};
/** The supervisor's row for one account, matched on the Kaggle username: the
 *  members collection is keyed by a sign-in id the supervisor never sees. */
const quotaFor = (m) => {
  const q = (feed && feed.quota && feed.quota.members) || [];
  const k = String((m && m.kaggle) || "").toLowerCase();
  if (!k) return null;
  return q.find((x) => String(x.kaggle || "").toLowerCase() === k) || null;
};
/* A quota reading exists only when the supervisor sent a number for hours
 * used. Zero hours used is a real reading and must print as 0.0, not as
 * "nothing measured": "0h used" and "never read" are different facts. */
const hasQuotaNumber = (q) => !!q && q.usedH !== null && q.usedH !== undefined &&
  q.usedH !== "" && isFinite(Number(q.usedH));
const quotaTotalH = (q) => Number((q && q.hoursTotal) || 30);
const quotaLeftH = (q) => {
  const l = q && q.hoursLeft;
  if (l !== null && l !== undefined && l !== "" && isFinite(Number(l))) return Number(l);
  return Math.max(0, quotaTotalH(q) - Number(q.usedH));
};
const quotaSource = (q) => {
  const at = q && q.panel && q.panel.readAtLocal;
  if (at) return "Kaggle panel read " + at;
  if (q && q.usedFrom) return String(q.usedFrom);
  return "source not recorded";
};
const runFor = (j) => {
  const runs = (feed && feed.runs) || [];
  return runs.find((r) => r.runId === (j.runId || j.id)) || null;
};

let members = [], jobs = [], stream = [];
// runId -> the state the store's own record gives it. Used only when the
// supervisor's answer is old, so a stale phase label cannot outrank the record.
let storeState = {};
let storeRuns = [];       // the record's own run list, the same one the board lists
let storeLogAt = "";      // when that record was built
// The table's own controls. They live here with the other state, not inside
// renderRuns, so a re-render keeps the filter the owner set.
let opFilter = "all";
let opQuery = "";
let opSort = "newest";
const opOpen = new Set();

async function loadStoreStates() {
  async function get(url) {
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (!r || !r.ok) return null;
      const j = await r.json();
      return j && j.runs ? j : null;
    } catch (e) { return null; }
  }
  const stamp = (o) => (o && o.generatedAt) || "";
  const remote = await get("https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/log.json?x=" + Date.now());
  const local = await get("./log.json");
  const log = (remote && (!local || stamp(remote) > stamp(local))) ? remote : local;
  const next = {};
  ((log && log.runs) || []).forEach((r) => { if (r && r.runId) next[r.runId] = r.state; });
  storeState = next;
  // The record's run list itself, not only its states: the board lists every
  // run the store knows, so a page that counted only the supervisor's rows
  // showed 8 against the board's 12.
  storeRuns = (log && log.runs) || [];
  storeLogAt = (log && log.generatedAt) || "";
  try { renderAll(); } catch (e) {}
}
let subs = [];
/* The supervisor's own answer: quota, what is running, each run's state and
 * best, and the tick. Firestore holds a copy the board writes while a page is
 * open, which is why this page used to disagree with the board and to show a
 * full tank for an account nothing had been counted on. Read the supervisor
 * and keep the last good answer, with the time it was taken, when a read
 * fails: the page never goes blank and never pretends to be current. */
let feed = null, feedAt = 0, feedError = "";
/* The last good answer is kept in this browser as well as in memory. A reload
 * while the supervisor is down then shows the numbers it gave at 10:54 with
 * their age, instead of a page of dashes that says nothing about when. */
const FEED_KEY = "ops.feed.v1";
function loadFeed() {
  try {
    const raw = localStorage.getItem(FEED_KEY);
    if (!raw) return;
    const o = JSON.parse(raw);
    const pageBuild = (document.querySelector('meta[name="build"]') || {}).content || "";
    // A feed cached by another build is stale by definition: drop it rather than
    // render words the current page no longer stands behind.
    if (o && o.build && pageBuild && o.build !== pageBuild) {
      try { localStorage.removeItem(FEED_KEY); } catch (e) {}
      return;
    }
    if (o && o.payload && o.payload.runs) {
      feed = o.payload;
      feedAt = Number(o.at) || 0;
    }
  } catch (e) {}
}
function saveFeed() {
  try {
    const pageBuild = (document.querySelector('meta[name="build"]') || {}).content || "";
    localStorage.setItem(FEED_KEY, JSON.stringify({ at: feedAt, build: pageBuild, payload: feed }));
  } catch (e) {}
}

function isOwner(u) { return !!u && (u.email || "").toLowerCase() === OWNER; }

/* Three answers, three different screens. A signed-in visitor who is not the
   owner used to get "Not found", which reads as a broken link; it is a
   permission, so the page says so and offers the way back to the board. */
function denied(title, body, actions) {
  $("ops").hidden = true;
  $("denied").hidden = false;
  $("dtitle").textContent = title;
  $("dbody").innerHTML = body;
  const box = $("dact");
  box.innerHTML = "";
  (actions || []).forEach((a) => {
    const el = a.href ? document.createElement("a") : document.createElement("button");
    el.className = "btn" + (a.primary ? " primary" : "");
    if (a.href) el.href = a.href;
    el.textContent = a.label;
    if (a.onclick) el.addEventListener("click", a.onclick);
    box.appendChild(el);
  });
}

async function endpoint(payload, idToken) {
  const r = await fetch(EXEC, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(Object.assign({ idToken: idToken }, payload))
  });
  try { return await r.json(); } catch (e) { return { ok: false, error: "The supervisor did not answer cleanly." }; }
}

async function signIn() {
  const p = new GoogleAuthProvider();
  try { await signInWithPopup(auth, p); }
  catch (err) {
    if ((err && err.code) === "auth/popup-blocked") { try { await signInWithRedirect(auth, p); } catch (e) {} }
    else denied("Sign-in did not complete", esc((err && (err.code || err.message)) || "unknown error"),
      [{ label: "Try again", primary: true, onclick: signIn }, { label: "Board", href: "./index.html" }]);
  }
}

// The record's word for a run, in the buckets this page counts. Same mapping
// as the board's, so the two pages cannot count the same twelve runs two ways.
function recordPhase(state) {
  const v = String(state || "").toLowerCase();
  if (v === "finished" || v === "complete" || v === "done") return "finished";
  if (v === "running" || v === "starting") return "running";
  if (v === "paused" || v === "stopped") return "paused";
  if (v === "died" || v === "failed" || v === "error" || v === "stalled") return "failed";
  return "waiting";
}
// Every run either source knows about, one row each. The supervisor's row wins
// where it has one; the record fills in the rest.
function mergedRuns() {
  const fromFeed = (feed && feed.runs) || [];
  const out = fromFeed.slice();
  const seen = {};
  fromFeed.forEach((r) => { if (r && r.runId) seen[r.runId] = true; });
  // The board's own rows fill in whatever the supervisor did not answer for.
  jobs.forEach((j) => {
    const id = j.runId || j.id;
    if (!id || seen[id]) return;
    seen[id] = true;
    out.push({ runId: id, title: j.name || id, phase: String(j.state || "waiting"), fromJob: true });
  });
  // The store's record fills in the rest, so this page cannot show a smaller
  // world than the board: 8 supervisor rows against the board's 12 runs was
  // the same twelve-run record counted two ways.
  storeRuns.forEach((r) => {
    if (!r || !r.runId || seen[r.runId]) return;
    seen[r.runId] = true;
    out.push({ runId: r.runId, title: r.title || r.runId, phase: recordPhase(r.state),
      phaseLabel: String(r.state || ""), fromRecord: true });
  });
  return out;
}

function renderStrip() {
  // One list, whichever sources answered: the supervisor first, the board's
  // rows next, the store's record last. Every tile counts that list.
  const all = mergedRuns();
  if (!all.length) {
    // Nothing measured is not zero: say so rather than printing a row of 0s.
    $("strip").innerHTML = [["Runs", "\u2013"], ["Running", "\u2013"], ["Waiting", "\u2013"],
      ["Paused", "\u2013"], ["Done", "\u2013"], ["Stalled", "\u2013"], ["Failed", "\u2013"]]
      .map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
    return;
  }
  const c = (s) => all.filter((r) => r.phase === s).length;
  $("strip").innerHTML = [["Runs", all.length], ["Running", c("running")], ["Waiting", c("waiting") + c("starting")],
    ["Paused", c("paused")], ["Done", c("finished") + c("done")], ["Stalled", c("not_advancing")], ["Failed", c("failed")]]
    .map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");
}

function renderAttention() {
  // Runs that need a person: failed, not advancing, or waiting with nothing
  // running. The supervisor's word, not the board's.
  const bad = ((feed && feed.runs) || []).filter((r) =>
    r.phase === "failed" || r.phase === "not_advancing" || r.phase === "waiting");
  $("attention").hidden = bad.length === 0;
    $("attnlist").innerHTML = bad.map((r) => `
    <div class="attn">
      <b>${esc(r.title || r.runId)}</b> · ${esc(r.phaseLabel || r.phase)}${r.memberLabel ? " · " + esc(r.memberLabel) : ""}
      ${r.phaseWhy ? `<div class="muted" style="margin-top:4px">${esc(r.phaseWhy)}</div>` : ""}
      ${r.phase === "failed" ? `<button class="btn mini" data-rerun="${esc(r.runId)}" style="margin-top:8px">Re-run</button>` : ""}
    </div>`).join("");
}

// The endpoint's own member records are the only place the probe evidence
// lives: whether Kaggle accepted the key, and whether a real kernel ran on the
// account. The owner should not press Approve next to an unknown probe, so the
// sentence under each row says which of those it knows.
let memberList = null, memberListAt = "", memberListErr = "", memberListTried = false, memberListTimer = null;

function probeLine(m) {
  const p = m.probe || {};
  if (!m.hasKey) return "no key yet";
  if (p.state === "ok") {
    return "Kaggle accepted the key and this account ran a real kernel" +
      (p.at ? " at " + when(Date.parse(p.at) || 0) : "") + (p.cpu ? ", CPU only" : "") + ".";
  }
  if (p.state === "running") return "the probe is running.";
  if (p.state === "failed") return "the probe failed" + (p.note ? ": " + p.note : "") + ".";
  return "no probe recorded for this account.";
}

async function refreshMemberList() {
  const cu = auth && auth.currentUser;
  if (!cu) return;
  let res = null;
  try {
    const tok = await cu.getIdToken();
    res = await endpoint({ action: "memberlist" }, tok);
  } catch (e) { res = null; }
  if (res && res.ok && Array.isArray(res.members)) {
    memberList = res.members;
    memberListAt = res.at || "";
    memberListErr = "";
  } else {
    memberList = null;
    memberListErr = (res && (res.error || res.code)) || "no answer";
  }
  renderAccounts();
}

function renderMemberList() {
  const rows = memberList.map((m) => {
    const q = quotaFor(m.kaggle || m.email);
    const live = (q && q.running) || null;
    const runningCell = live
      ? `<b>${esc(live.title)}</b>`
      : (q ? `<span class="muted">idle</span>` : `<span class="muted">unknown</span>`);
    let quotaCell;
    if (!q) quotaCell = `<span class="muted">not read yet</span>`;
    else if (!hasQuotaNumber(q)) quotaCell = `<span class="muted">quota not read for this account</span>`;
    else quotaCell = `${quotaLeftH(q).toFixed(1)}h of ${quotaTotalH(q)}h left` +
      `<div class="muted" style="font-size:11px">${Number(q.usedH).toFixed(1)}h used · ${esc(quotaSource(q))}</div>`;
    const keyCell = m.hasKey
      ? `<span class="chip done">key on file</span>` +
        (m.kaggleOk ? `<div class="muted" style="font-size:11px">Kaggle accepted it${m.kaggleAt ? " " + esc(when(Date.parse(m.kaggleAt) || 0)) : ""}</div>` : "")
      : `<span class="chip waiting">no key</span>`;
    const decision = m.rejected
      ? `<span class="chip stalled">rejected</span>`
      : (m.approved ? `<span class="chip done">approved</span>` : `<span class="chip waiting">pending</span>`);
    // A rejection is reversible: the owner can approve the address again, and
    // the person still has to put their key back, because removing them forgot
    // it. The wording says which of the two this button does.
    const approve = m.approved
      ? ""
      : `<button class="btn mini" data-approve="${esc(m.email || "")}">${m.rejected ? "approve again" : "Approve"}</button>`;
    const remove = `<button class="btn mini" data-rmemail="${esc(m.email || "")}">remove</button>`;
    return `<tr>
      <td data-label="Account"><b>${esc(m.kaggle || m.email || "Unnamed")}</b><div class="muted" style="font-size:11px">${esc(m.email || "")}</div></td>
      <td data-label="Running">${runningCell}</td>
      <td data-label="Quota">${quotaCell}</td>
      <td data-label="Kaggle">${keyCell}<div class="muted" style="font-size:11px;margin-top:3px">${esc(probeLine(m))}</div></td>
      <td data-label="Decision">${decision}</td>
      <td class="r" data-label="">${approve}${remove}</td>
    </tr>`;
  }).join("");
  $("acct").innerHTML = `<thead><tr><th>Account</th><th>Running</th><th>Quota</th><th>Kaggle</th><th>Decision</th><th></th></tr></thead><tbody>` +
    (rows || `<tr><td colspan="6" class="muted">The endpoint lists no member records.</td></tr>`) + `</tbody>`;
  const note = $("acctnote");
  if (note) note.textContent = memberListAt
    ? "The endpoint's member records, read " + when(Date.parse(memberListAt) || 0) + "."
    : "The endpoint's member records.";
}

function renderAccounts() {
  if (memberList) { renderMemberList(); return; }
  // One retry a minute while the endpoint has not answered: a page that loaded
  // before the endpoint's build turned over should pick the records up on its
  // own rather than waiting for a reload.
  if (!memberListTried) { memberListTried = true; refreshMemberList(); }
  else if (!memberList && !memberListTimer) {
    memberListTimer = setTimeout(function () { memberListTimer = null; refreshMemberList(); }, 60000);
  }
  const rows = members.map((m) => {
    const q = quotaFor(m);
    // What is running comes from the supervisor's own row for this account,
    // not from a join on a field the board never fills in.
    const live = (q && q.running) || null;
    const runningCell = live
      ? `<b>${esc(live.title)}</b><div class="muted" style="font-size:11px">${live.runningMin == null ? "" : "since " + esc(atClock(live.runningMin))}${live.step == null ? "" : " · step " + esc(Number(live.step).toLocaleString())}</div>`
      : (q ? `<span class="muted">idle</span>` : `<span class="muted">unknown</span>`);
    // A number is printed only when one was measured. An account nothing has
    // been counted on says so, with an empty bar: a missing value is never a
    // full tank.
    let quotaCell;
    if (!q) {
      quotaCell = `<span class="muted">${feedError ? "not read: the supervisor is out" : "not read yet"}</span><div class="bar uncounted"><i style="width:0%"></i></div>`;
    } else if (!hasQuotaNumber(q)) {
      quotaCell = `<span class="muted">quota not read for this account</span>
        <div class="bar uncounted"><i style="width:0%"></i></div>`;
    } else {
      const total = quotaTotalH(q), left = quotaLeftH(q);
      const pct = Math.max(0, Math.min(100, (left / (total || 1)) * 100));
      quotaCell = `${left.toFixed(1)}h of ${total}h left
        <div class="bar"><i style="width:${pct}%"></i></div>
        <div class="muted" style="font-size:11px">${Math.round(pct)}% remaining · ${Number(q.usedH).toFixed(1)}h used · ${esc(quotaSource(q))}</div>`;
    }
    return `<tr>
      <td data-label="Account"><b>${esc(m.name || "Unnamed")}</b><div class="muted" style="font-size:11px">${esc(m.kaggle || m.email || "")}</div></td>
      <td data-label="Running">${runningCell}</td>
      <td data-label="Quota" style="min-width:150px">${quotaCell}</td>
      <td data-label="Kaggle">${m.tokenOnFile ? `<span class="chip done">token on file</span>` : `<span class="chip waiting">no token</span>`}
        ${m.probeOk ? `<div class="muted" style="font-size:11px;margin-top:3px">ran a probe, CPU only</div>` : ""}</td>
      <td class="r" data-label=""><button class="btn mini" data-rm="${esc(m.id)}">remove</button></td>
    </tr>`;
  }).join("");
  $("acct").innerHTML = `<thead><tr><th>Account</th><th>Running</th><th>Quota</th><th>Kaggle</th><th></th></tr></thead><tbody>` +
    (rows || (feed
      ? `<tr><td colspan="5" class="muted">No accounts yet.</td></tr>`
      : `<tr><td colspan="5" class="muted">Reading the accounts list…</td></tr>`)) + `</tbody>`;
  const note = $("acctnote");
  if (note) {
    note.textContent = feedNote() + (memberListErr
      ? " The endpoint could not list its member records (" + memberListErr + "), so these rows are the board's own."
      : "");
  }
}

/** A best result as it should read on the page. The supervisor sends a
 *  percentage number; the board's own job rows store {top1, step, at} with top1
 *  a fraction. Anything that is not a number reads as a dash, never as NaN%. */
function bestLabel(v) {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "object") {
    const t = Number(v.top1);
    return isFinite(t) ? (t * 100).toFixed(1) + "%" : "—";
  }
  const n = Number(v);
  return isFinite(n) ? n.toFixed(1) + "%" : "—";
}

function chipWord(word) {
  const w = String(word || "").toLowerCase();
  if (w === "done") return "done";
  if (w === "running") return "running";
  if (w === "stalled" || w === "failed") return "stalled";
  if (w === "paused") return "paused";
  return "waiting";
}

// One descriptor per row, so filter, sort and search all run on the same list
// the table renders, and a clicked row can open its own detail underneath.
function opDesc(o) {
  const num = parseFloat(String(o.best || "").replace(/[^0-9.]/g, ""));
  return {
    id: String(o.id || ""),
    name: String(o.name || o.id || ""),
    word: String(o.word || "").toLowerCase(),
    cls: String(o.cls || "").toLowerCase(),
    best: isFinite(num) ? num : -1,
    updated: Number(o.updated) || 0,
    hay: String(o.hay || "").toLowerCase(),
    html: String(o.html || ""),
    extra: String(o.extra || "")
  };
}

function renderRuns() {
  // The supervisor's rows first: it holds the run's state, its best result and
  // the time it last moved. A run only the board knows about is still listed,
  // marked as one the supervisor has not answered for.
  const fromFeed = (feed && feed.runs) || [];
  const seen = {};
  const rows = fromFeed.map((r) => {
    seen[r.runId] = true;
    const best = bestLabel(r.bestNum);
    // The supervisor's own phase label while its answer is fresh; once the answer
    // is old the store's record wins, so a finished run cannot read "not advancing"
    // just because the last snapshot predates its finish.
    const age = feedAge();
    const stale = age === null || age >= 30;
    const store = storeState[r.runId];
    // A run the store's own record calls finished reads Done here too, whatever the
    // supervisor's last phase word was: a completed run must never read as paused,
    // stalled or not advancing. Otherwise the supervisor's label wins while its
    // answer is fresh, and the store's word takes over once it is old.
    // One word for one state: the supervisor's own phase, never its reason
    // sentence. The sentence belongs under the chip, where a reason goes, and
    // this is the same word the tiles count, so the Paused chip can select the
    // row the Paused tile counted.
    const word = (store === "finished" || store === "done")
      ? "Done"
      : stateWord(stale && store ? store : r.phase);
    const why = (r.phaseLabel && String(r.phaseLabel).toLowerCase() !== String(r.phase || "").toLowerCase())
      ? String(r.phaseLabel) : "";
    const html = `<tr class="oprow" data-oprun="${esc(r.runId)}">
      <td data-label="Run"><b>${esc(r.title || r.runId)}</b><div class="muted" style="font-size:11px">${esc(r.runId)}</div></td>
      <td data-label="Account">${esc(r.memberLabel || "unassigned")}</td>
      <td data-label="State"><span class="chip ${esc(chipWord(word))}" title="${esc(r.phaseWhy || "")}">${esc(word)}</span>
        ${why ? `<div class="muted" style="font-size:11px">${esc(why)}</div>` : ""}
        ${r.heartbeatAgeMin != null && r.phase === "running" ? `<div class="muted" style="font-size:11px">last moved ${esc(atClock(r.heartbeatAgeMin))}</div>` : ""}</td>
      <td data-label="Best">${best}</td>
      <td class="muted" data-label="Updated">${esc(r.atLocal || when(r.updatedAt) || "not recorded")}</td>
    </tr>`;
    return opDesc({
      id: r.runId, name: r.title || r.runId, word: word, cls: chipWord(word), best: best,
      updated: Date.parse(r.updatedAt || "") || Number(r.updatedMs) || 0,
      hay: [r.title, r.runId, r.memberLabel, word, r.phaseWhy].join(" "),
      html: html,
      extra: [r.phaseWhy, (r.heartbeatAgeMin != null && r.phase === "running") ? "Last moved " + atClock(r.heartbeatAgeMin) + "." : ""].filter(Boolean).join(" ")
    });
  });
  // A run the supervisor has not answered for still has the board's own record
  // of it: its last known state, step, best and when that was written. Printing
  // "not reported" and a dash threw that away and made a full page look empty.
  const extra = jobs.filter((j) => !seen[j.runId || j.id]).map((j) => {
    const st = String(j.state || storeState[j.runId || j.id] || "").toLowerCase();
    // The same word every page uses, and the supervisor's own phase label when it
    // sent one, so Operations and the board cannot name one state two ways.
    const label = stateWord(st || j.state || j.phaseLabel);
    const best = bestLabel(j.best);
    const step = (j.step === null || j.step === undefined)
      ? ""
      : `<div class="muted" style="font-size:11px">step ${Number(j.step).toLocaleString()}${
          j.targetSteps ? " · budget " + Number(j.targetSteps).toLocaleString() : ""}</div>`;
    const html = `<tr class="oprow" data-oprun="${esc(j.runId || j.id)}">
      <td data-label="Run"><b>${esc(j.name || "Untitled")}</b><div class="muted" style="font-size:11px">${esc(j.id)}</div></td>
      <td data-label="Account">${esc(j.memberName || "—")}</td>
      <td data-label="State"><span class="chip ${esc(chipWord(label))}"${j.phaseWhy ? ` title="${esc(j.phaseWhy)}"` : ""}>${esc(label)}</span>${step}
        <div class="muted" style="font-size:11px">the board\u2019s own record${j.phaseWhy ? ": " + esc(j.phaseWhy) : ""}</div></td>
      <td data-label="Best">${best}</td>
      <td class="muted" data-label="Updated"${(!j.updatedMs && newestEventMs(j)) ? ' title="This run has no updated time of its own; this is the time of its newest recorded event."' : ""}>${esc(when(j.updatedMs || newestEventMs(j)) || "not recorded")}</td>
    </tr>`;
    return opDesc({
      id: j.runId || j.id, name: j.name || j.id, word: label, cls: chipWord(label), best: best,
      updated: j.updatedMs || newestEventMs(j) || 0,
      hay: [j.name, j.id, j.runId, j.memberName, label, j.phaseWhy].join(" "),
      html: html,
      extra: [j.phaseWhy, j.step != null ? "step " + Number(j.step).toLocaleString() + (j.targetSteps ? " of a budget of " + Number(j.targetSteps).toLocaleString() : "") : ""].filter(Boolean).join(". ")
    });
  });
  // The record's own runs that neither the supervisor nor the board's rows
  // carry: listed, with the record's word and result, so this page cannot show
  // a smaller world than the board.
  const known = {};
  fromFeed.forEach((r) => { if (r && r.runId) known[r.runId] = true; });
  jobs.forEach((j) => { if (j && (j.runId || j.id)) known[j.runId || j.id] = true; });
  const recordRows = storeRuns.filter((r) => r && r.runId && !known[r.runId]).map((r) => {
    const word = stateWord(recordPhase(r.state) === "finished" ? "done" : String(r.state || ""));
    const v = r.values && r.values.best_top1;
    const pct = v && Number(v.v) * 100;
    const built = storeLogAt ? when(Date.parse(storeLogAt)) : "";
    const html = `<tr class="oprow" data-oprun="${esc(r.runId)}">
      <td data-label="Run"><b>${esc(r.title || r.runId)}</b><div class="muted" style="font-size:11px">${esc(r.runId)}</div></td>
      <td data-label="Account"><span class="muted">—</span></td>
      <td data-label="State"><span class="chip ${esc(chipWord(word))}">${esc(word)}</span>
        <div class="muted" style="font-size:11px">the store's record${built ? ", built " + esc(built) : ""}</div></td>
      <td data-label="Best">${isFinite(pct) && pct > 0 ? pct.toFixed(1) + "%" : "—"}</td>
      <td class="muted" data-label="Updated">${esc(built || "not recorded")}</td>
    </tr>`;
    return opDesc({
      id: r.runId, name: r.title || r.runId, word: word,
      best: (isFinite(pct) && pct > 0) ? pct.toFixed(1) + "%" : "",
      updated: Date.parse(storeLogAt || "") || 0,
      hay: [r.title, r.runId, word].join(" "),
      html: html,
      extra: "The store's record" + (built ? ", built " + built : "") + "."
    });
  });
  const all = rows.concat(extra).concat(recordRows);
  const q = opQuery.trim().toLowerCase();
  // The chips match the word each row actually shows, so a chip can never
  // select a different set from the one the tiles counted.
  const shown = all.filter((d) => (opFilter === "all" || d.cls === opFilter || d.word === opFilter) && (!q || d.hay.indexOf(q) >= 0));
  if (opSort === "best") shown.sort((a, b) => (b.best - a.best) || (b.updated - a.updated));
  else if (opSort === "name") shown.sort((a, b) => a.name.localeCompare(b.name));
  else shown.sort((a, b) => b.updated - a.updated);
  const note = $("opcount");
  if (note) {
    note.textContent = shown.length === all.length
      ? all.length + (all.length === 1 ? " run" : " runs")
      : shown.length + " of " + all.length + " runs";
  }
  $("runs").innerHTML = `<thead><tr><th>Run</th><th>Account</th><th>State</th><th>Best</th><th>Updated</th></tr></thead><tbody>` +
    (shown.map((d) => d.html + opDetail(d, opOpen.has(d.id))).join("") ||
      `<tr><td colspan="5" class="muted">No run matches this filter.</td></tr>`) + `</tbody>`;
}

// What a clicked row opens: the page's own note about that run, its newest
// events, and the way to it on the board.
function opDetail(d, open) {
  if (!open) return "";
  const evs = [];
  jobs.forEach((j) => {
    if ((j.runId || j.id) !== d.id) return;
    (j.events || []).forEach((e) => evs.push(e));
  });
  evs.sort((a, b) => (Date.parse((b && b.ts) || "") || 0) - (Date.parse((a && a.ts) || "") || 0));
  const lines = evs.slice(0, 6).map((e) =>
    `<div class="muted" style="font-size:12px">${esc(eetStamp(e.ts))} ${esc(e.text || "")}</div>`).join("");
  return `<tr class="opdetail"><td colspan="5">
    <div style="font-size:12px"><b>${esc(d.name || d.id)}</b> <span class="muted">${esc(d.id)}</span></div>
    ${d.extra ? `<div class="muted" style="font-size:12px">${esc(d.extra)}</div>` : ""}
    ${lines || `<div class="muted" style="font-size:12px">No events recorded for this run on this page.</div>`}
    <div style="font-size:12px;margin-top:6px"><a href="index.html#run=${esc(d.id)}">Link to this run</a></div>
  </td></tr>`;
}

function renderStream() {
  $("stream").innerHTML = stream.length ? stream.map((e) => `
    <div class="row"><span class="t">${esc(eetStamp(e.ts))}</span><span class="w">${esc(e.run || "")}</span><span>${esc(e.text || "")}</span></div>
  `).join("") : `<div class="muted">Nothing has happened yet.</div>`;
}

function collectStream() {
  const out = [];
  jobs.forEach((j) => (j.events || []).forEach((e) => out.push({ ts: e.ts || "", text: e.text || "", run: j.name || "" })));
  // Stamps arrive in two shapes (ISO from the supervisor, a display string from
  // the board's rows), so comparing them as strings put events out of order.
  const ms = (t) => { const n = Date.parse(String(t || "")); return isNaN(n) ? 0 : n; };
  out.sort((a, b) => ms(b.ts) - ms(a.ts));
  stream = out.slice(0, 60);
}

function renderAll() {
  renderStrip(); renderAttention(); renderAccounts(); renderRuns(); renderStream();
  try { feedNoteEl().textContent = feedLine(); } catch (e) {}
}

/* The supervisor's answer, once a minute. A failed read keeps the last good
 * one on screen with its age, and says so, instead of emptying the page. */
async function pullFeed() {
  try {
    const u = auth.currentUser;
    if (!u) return;
    const res = await endpoint({ action: "runs" }, await u.getIdToken());
    if (res && res.ok && res.runs && !res.runs.length && feed && (feed.runs || []).length) {
      // An answer with no runs is a partial read, not an empty world: keep the
      // last good one and say which reading is on screen.
      feedError = "the supervisor answered with an empty run list, so these are its numbers from " +
        (feedAt ? when(feedAt) : "earlier");
      renderAll();
      return;
    }
    if (res && res.ok && res.runs) {
      feed = res;
      feedAt = Date.now();
      feedError = "";
      saveFeed();
      renderAll();
    } else {
      feedError = plainError(res && res.error, "the supervisor did not answer");
      renderAll();
    }
  } catch (e) {
    feedError = plainError(e && e.message, "the supervisor could not be reached");
    renderAll();
  }
}

/* Polling costs the owner's daily URL-fetch allowance: every request is about
 * twenty fetches, and the allowance is twenty thousand a day. A tab left open
 * on this page was 1,440 requests a day on its own, which is what ran the
 * allowance out this morning. So the page asks only while somebody is looking:
 * nothing while the tab is hidden, nothing after ten idle minutes, and an
 * immediate refresh the moment it is looked at again. */
const POLL_MS = 180000;          // three minutes while it is being used
const IDLE_MS = 10 * 60000;      // untouched for this long: stop asking
let lastTouched = Date.now();
let pollTimer = null;

function beingLookedAt() {
  return !document.hidden && (Date.now() - lastTouched) < IDLE_MS;
}
function touch() {
  lastTouched = Date.now();
  if (!pollTimer) startPolling();
}
function startPolling() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(() => { if (beingLookedAt()) pullFeed(); }, POLL_MS);
}
function watchIdle() {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { touch(); pullFeed(); }
  });
  window.addEventListener("focus", () => { touch(); pullFeed(); });
  ["click", "keydown", "touchstart", "scroll"].forEach((ev) =>
    document.addEventListener(ev, touch, { passive: true }));
}

// The doctor link: minted by the endpoint for the owner only, shown once here
// and never stored, because the store keeps a hash of it and nothing else.
async function mintDoctorLink() {
  const out = $("doctorout");
  const btn = $("doctorbtn");
  btn.disabled = true;
  out.innerHTML = '<div class="muted">Asking the endpoint for a new link...</div>';
  try {
    const u = auth.currentUser;
    if (!u) { out.innerHTML = '<div class="muted">Sign in again to mint a link.</div>'; btn.disabled = false; return; }
    const res = await endpoint({ action: "doctorlink" }, await u.getIdToken());
    if (res && res.url) {
      out.innerHTML = '<div class="hint"><b>Copy it now.</b> This is the only time it will be shown: the store keeps a hash, not the link. Making another one kills this one.</div>' +
        '<input class="mono" id="doctorurl" readonly value="' + esc(res.url) + '" style="width:100%;margin:8px 0;padding:8px">' +
        '<button class="btn" id="doctorcopy">Copy</button>';
      const copy = $("doctorcopy");
      copy.onclick = async () => {
        try { await navigator.clipboard.writeText(res.url); copy.textContent = "Copied"; }
        catch (e) { const f = $("doctorurl"); f.select(); copy.textContent = "Select and copy"; }
      };
      $("doctorurl").select();
    } else {
      out.innerHTML = '<div class="muted">' + esc(plainError(res && res.error, "The endpoint did not return a link.")) + '</div>';
    }
  } catch (e) {
    out.innerHTML = '<div class="muted">' + esc(plainError(e && e.message, "The endpoint could not be reached.")) + '</div>';
  }
  btn.disabled = false;
}

function start() {
  $("doctorbtn").hidden = false;
  $("doctorbtn").onclick = () => { $("doctorpanel").hidden = false; mintDoctorLink(); };
  loadFeed();
  renderAll();
  pullFeed();
  watchIdle();
  startPolling();
  subs.forEach((f) => { try { f(); } catch (e) {} });
  subs = [];
  subs.push(onSnapshot(collection(db, "members"), (s) => {
    members = s.docs.map((d) => ({ id: d.id, ...d.data() })); renderAll();
  }, (e) => console.warn("members", e.message)));
  subs.push(onSnapshot(collection(db, "jobs"), (s) => {
    jobs = s.docs.map((d) => ({ id: d.id, ...d.data() })); collectStream(); renderAll();
  }, (e) => console.warn("jobs", e.message)));
  renderAll();
}

async function gate(u) {
  if (!isOwner(u)) {
    // This page is the owner's, whoever is asking. It used to ask the supervisor
    // whether the visitor was on the board at all, and a supervisor that could
    // not answer turned that into "Join the board first": a member who typed
    // this URL was told they were not a member. Closed, not emptied, and no
    // quota spent finding out.
    denied("Operations is the owner's page",
      "Your account is on the board, but the operations view is the owner's. Everything the team shares is on the board itself.",
      [{ label: "Back to the board", href: "./index.html", primary: true }]);
    return false;
  }
  // The owner-only document is the real gate: if the rules refuse it, this
  // address does not exist for this caller.
  try {
    await getDoc(doc(db, "ops", "access"));
    $("ops").hidden = false;
    $("denied").hidden = true;
    return true;
  } catch (err) {
    denied("Operations is not available",
      "The operations document could not be read: " + esc((err && err.message) || "permission denied") +
      ". The owner is the only account allowed to read it.",
      [{ label: "Back to the board", href: "./index.html", primary: true }]);
    return false;
  }
}

// Nothing is claimed about the visitor until Firebase has answered: a
// signed-out screen drawn a moment early is a wrong screen.
denied("Checking sign-in\u2026", "Reading whether this browser already has a session.", []);

onAuthStateChanged(auth, async (u) => {
  if (!u) {
    denied("Sign in to open Operations",
      "Operations is the owner's console. Sign in with the owner's Google account.",
      [{ label: "Sign in with Google", primary: true, onclick: signIn }, { label: "Board", href: "./index.html" }]);
    return;
  }
  const ok = await gate(u);
  if (!ok) return;
  $("who").textContent = u.email;
  start();
});

getRedirectResult(auth).catch(() => {});

$("signout").addEventListener("click", () => signOut(auth));

// Read the store's own record once the page is up: it is what the run table falls
// back to when the supervisor's answer is old.
loadStoreStates();
document.addEventListener("click", async (e) => {
  const rm = e.target.closest("[data-rm]");
  if (rm) {
    if (rm.dataset.armed === "1") { await deleteDoc(doc(db, "members", rm.dataset.rm)); return; }
    rm.dataset.armed = "1"; rm.textContent = "tap again";
    setTimeout(() => { rm.dataset.armed = ""; rm.textContent = "remove"; }, 4000);
    return;
  }
  const rr = e.target.closest("[data-rerun]");
  if (rr) {
    await updateDoc(doc(db, "jobs", rr.dataset.rerun), {
      state: "waiting", updatedMs: Date.now(),
      events: arrayUnion({ ts: new Date().toISOString().slice(0, 16).replace("T", " "), text: "Re-queued by the owner" })
    });
  }
});

// A row with no updated time of its own still has a last thing that happened.
// Printing "not recorded" over a run whose events the page is already holding
// was the page disagreeing with its own data: use the newest event or session
// time instead, and say in the title where the number came from.
function newestEventMs(j) {
  let t = 0;
  ((j && j.events) || []).forEach((e) => { const v = Date.parse((e && e.ts) || "") || 0; if (v > t) t = v; });
  ((j && j.sessions) || []).forEach((x) => { const v = Date.parse((x && (x.at || x.ts)) || "") || 0; if (v > t) t = v; });
  return t;
}

// The table's own controls, wired once. Filter, sort and search re-render the
// table from the same descriptors; a click on a row opens or closes its detail.
if ($("opsearch")) {
  $("opsearch").addEventListener("input", (e) => { opQuery = e.target.value || ""; renderRuns(); });
  $("opsort").addEventListener("change", (e) => { opSort = e.target.value || "newest"; renderRuns(); });
  document.addEventListener("click", (ev) => {
    const chip = ev.target.closest("[data-opfilter]");
    if (chip) {
      opFilter = chip.getAttribute("data-opfilter") || "all";
      document.querySelectorAll("[data-opfilter]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-opfilter") === opFilter));
      renderRuns();
      return;
    }
    const row = ev.target.closest("tr[data-oprun]");
    if (row) {
      const id = row.getAttribute("data-oprun");
      if (opOpen.has(id)) opOpen.delete(id); else opOpen.add(id);
      renderRuns();
    }
  });
}

// Approve and remove act on the endpoint's member record, which is what the join
// gate reads. The probe sentence next to the button is the evidence the owner
// decides on, so a failed or running probe is visible before the click.
document.addEventListener("click", async (ev) => {
  const ap = ev.target.closest && ev.target.closest("[data-approve]");
  const rm = ev.target.closest && ev.target.closest("[data-rmemail]");
  if (!ap && !rm) return;
  const cu = auth && auth.currentUser;
  if (!cu) return;
  const email = (ap || rm).getAttribute(ap ? "data-approve" : "data-rmemail");
  if (!email) return;
  if (rm && !confirm("Remove " + email + " from the board? They would have to join again.")) return;
  const btn = ap || rm;
  btn.disabled = true;
  try {
    const tok = await cu.getIdToken();
    const res = await endpoint({ action: ap ? "memberapprove" : "memberreject", email: email }, tok);
    if (!res || !res.ok) alert((ap ? "Could not approve: " : "Could not remove: ") + ((res && res.error) || "no answer"));
  } catch (e) {
    alert("That did not work: " + (e && e.message ? e.message : e));
  } finally {
    btn.disabled = false;
    refreshMemberList();
  }
});
