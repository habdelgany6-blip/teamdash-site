import { initializeApp } from "./vendor/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged
} from "./vendor/firebase-auth.js";
import {
  getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc, setDoc, getDoc,
  serverTimestamp, query, orderBy
} from "./vendor/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDPaaNkgLIR7HCWcHmXGGEsFaokOl_VuhM",
  authDomain: "teamdash-934a0.firebaseapp.com",
  projectId: "teamdash-934a0",
  storageBucket: "teamdash-934a0.firebasestorage.app",
  messagingSenderId: "977796914848",
  appId: "1:977796914848:web:668760b1ddef420cc933c5"
};

const OWNER = "owner@example.invalid";
const EXEC = "https://script.google.com/macros/s/AKfycbyeDFFy-dilkmLr84eYwLGXm3bsPiBwImy-rHWX2UtjlKfYQf9CwIrmfq51eesCyB8q/exec";

window.__tdReady = true;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let members = [];
let jobs = [];
// The store's specs are the record: every run that exists there, read from the
// same published log the Experiment log page reads. A spec with no supervisor
// row still gets a card, marked not started.
let specRuns = [];
// When the store's record was built: every card that shows a number the record
// owns names this, so a record figure can never pass for a live one.
let specLogAt = "";
let user = null;
let filter = "all";
let picked = null;
// What the supervisor last said about each run: the chart points it pushed,
// the plan it is measured against, and the best step it recorded.
let liveRuns = {};
let quota = null;      // measured weekly GPU hours per account (supervisor's own numbers)
let smokeSpec = null;
let runSpecs = [];       // run specs that exist in the store: what can be queued  // the store's 100-step smoke, when there is one
// True only once the endpoint has confirmed this signed-in person is the owner
// or a member whose Kaggle token it verified. Nothing about runs, members or
// quota is fetched or rendered before that: a stranger's page has no
// subscription and no board data to show.
let confirmed = false;
// Where the membership question stands: "idle", "checking" (asked, no answer
// yet), "member" (the endpoint confirmed it), "stranger" (a confirmed
// non-member, the only case that shows the Join form) or "error" (the endpoint
// did not answer, so we do not know and we say so).
let memberState = "idle";
// Approval comes first: the endpoint's joinstatus says which step a signed-in
// person is on (ask-owner, add-key, waiting-probe, member, rejected), and this
// page renders that step. The page never asks for a Kaggle key before an owner
// has approved the address.
let joinNext = "";
let joinAsked = false;
let joinPoll = null;
// Where the board's data stands: "idle", "loading", "ok" or "error". Loading,
// failed and empty are three different things and each says its own thing.
let loadState = "idle";
let loadError = "";
// Firebase reports the session a moment after the page loads. Until it has, no
// page may show a signed-out, join or empty state: it would be a guess, and the
// wrong one for anyone who is signed in.
let authKnown = false;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// A member sees who ran something by name, never by address: another member's
// email is not the board's to publish. The owner keeps the addresses, because
// they are his own accounts.
function memberNameFor(email) {
  const e = String(email || "").toLowerCase();
  if (!e) return "";
  const m = members.find((x) => String(x.email || "").toLowerCase() === e);
  return (m && m.name) || "";
}
// Anything the supervisor wrote as free text (event lines, notes) can carry an
// address. For a member it is replaced by the person's name; the owner sees the
// text as it is.
function redact(text) {
  const t = String(text || "");
  if (isOwner()) return t;
  return t.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, (m) => memberNameFor(m) || "a teammate");
}

function whoLabel(email) {
  const e = String(email || "");
  if (!e) return "";
  if (isOwner()) return e;
  return memberNameFor(e) || "a teammate";
}

function isOwner() {
  return !!user && (user.email || "").toLowerCase() === OWNER;
}

function meDoc() {
  if (!user) return null;
  const em = (user.email || "").toLowerCase();
  return members.find((m) => (m.uid && m.uid === user.uid) || ((m.email || "").toLowerCase() === em)) || null;
}

function onboarded() {
  const m = meDoc();
  return !!m && m.tokenOnFile === true;
}

// Every call carries a deadline. A request that never answers used to hold the
// page on its spinner forever: the browser keeps a stalled fetch open for
// minutes, so the page has to give up on its own.
const CALL_TIMEOUT_MS = 20000;
async function endpoint(payload) {
  const token = await user.getIdToken();
  const ctrl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), CALL_TIMEOUT_MS) : null;
  try {
    const r = await fetch(EXEC, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ idToken: token }, payload)),
      signal: ctrl ? ctrl.signal : undefined
    });
    try {
      return await r.json();
    } catch (e) {
      return { ok: false, error: "The verifier did not answer cleanly. Try again." };
    }
  } catch (e) {
    return { ok: false, __timeout: (e && e.name) === "AbortError",
             error: (e && e.name) === "AbortError" ? "The verifier did not answer in time." : "The verifier could not be reached." };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// A promise with a deadline of its own: whoever wins, the caller carries on.
function withTimeout(promise, ms, what) {
  return new Promise((resolve) => {
    let done = false;
    const t = setTimeout(() => { if (!done) { done = true; resolve({ __timeout: true, what: what }); } }, ms);
    promise.then((v) => { if (!done) { done = true; clearTimeout(t); resolve(v); } })
           .catch((e) => { if (!done) { done = true; clearTimeout(t); resolve({ __error: e, what: what }); } });
  });
}

// The board's own clock formatter: the smoke button's tooltip reads it, and it
// was referenced but never defined, which threw on every sync and stopped the
// run rows being written at all.
function clockOf(iso) {
  const d = new Date(iso);
  if (!d || isNaN(d.getTime())) return "";
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function fmtHours(n) {
  const v = Number(n || 0);
  return (Math.round(v * 10) / 10).toString();
}

// One chart, drawn in a fixed 320x118 box so the labels keep their shape when
// the row is narrow. The plot has three value labels down the left and the two
// ends of the time range underneath; the caption sits below the box, not inside
// the plot. Colours come from the theme variables, so dark mode is a CSS change.
const CH = { w: 320, h: 118, l: 38, r: 8, t: 8, b: 20 };
function r2(n) { return Math.round(n * 10) / 10; }
function fmtVal(v) {
  const a = Math.abs(v);
  if (a >= 1000) return Math.round(v).toLocaleString();
  if (a >= 100) return String(Math.round(v));
  if (a >= 10) return v.toFixed(1);
  if (a >= 1) return v.toFixed(2);
  return v.toFixed(3);
}
// A range inside one day reads as a time at each end; a longer one as the date.
// Two "Dec 24" labels tell a reader nothing about where the points sit.
function fmtDay(t, spanMs) {
  const d = new Date(t);
  if (isNaN(d.getTime())) return "";
  if (spanMs && spanMs < 36 * 3600 * 1000) {
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function lineChart(series, opt) {
  opt = opt || {};
  const all = [];
  series.forEach((s) => (s.pts || []).forEach((p) => {
    if (p && p[0] && p[1] !== null && p[1] !== undefined && isFinite(Number(p[1]))) all.push([p[0], Number(p[1])]);
  }));
  if (all.length < 2) return "";
  const ts = all.map((p) => Date.parse(p[0])).filter((t) => isFinite(t));
  if (ts.length < 2) return "";
  const t0 = Math.min.apply(null, ts), t1 = Math.max.apply(null, ts);
  let v0 = Math.min.apply(null, all.map((p) => p[1]));
  let v1 = Math.max.apply(null, all.map((p) => p[1]));
  if (!(v1 > v0)) { const pad = Math.max(Math.abs(v0) * 0.05, 1e-3); v0 -= pad; v1 += pad; }
  const spanT = Math.max(1, t1 - t0), spanV = v1 - v0;
  const pw = CH.w - CH.l - CH.r, ph = CH.h - CH.t - CH.b;
  const X = (iso) => r2(CH.l + ((Date.parse(iso) - t0) / spanT) * pw);
  const Y = (v) => r2(CH.t + ph - ((v - v0) / spanV) * ph);
  let out = '<svg class="plot" viewBox="0 0 ' + CH.w + ' ' + CH.h + '" role="img" aria-label="' +
    esc(opt.label || "chart") + '">';
  [v1, (v0 + v1) / 2, v0].forEach((v) => {
    const y = Y(v);
    out += '<line class="grid" x1="' + CH.l + '" y1="' + y + '" x2="' + (CH.w - CH.r) + '" y2="' + y + '"></line>' +
      '<text class="ax" x="' + (CH.l - 5) + '" y="' + (y + 3) + '" text-anchor="end">' + esc(fmtVal(v)) + '</text>';
  });
  out += '<text class="ax" x="' + CH.l + '" y="' + (CH.h - 6) + '">' + esc(fmtDay(t0, t1 - t0)) + '</text>' +
    '<text class="ax" x="' + (CH.w - CH.r) + '" y="' + (CH.h - 6) + '" text-anchor="end">' + esc(fmtDay(t1, t1 - t0)) + '</text>';
  series.forEach((ser, i) => {
    const pts = (ser.pts || []).filter((p) => p && p[0] && p[1] !== null && p[1] !== undefined && isFinite(Number(p[1])));
    if (!pts.length) return;
    const xy = pts.map((p) => X(p[0]) + "," + Y(Number(p[1])));
    if (i === 0 && series.length === 1 && opt.area !== false) {
      out += '<polygon class="area" points="' + CH.l + "," + (CH.t + ph) + " " + xy.join(" ") + " " +
        X(pts[pts.length - 1][0]) + "," + (CH.t + ph) + '"></polygon>';
    }
    out += '<polyline class="line s' + (i + 1) + '" points="' + xy.join(" ") + '" fill="none"></polyline>';
    if (ser.dot !== false) {
      const last = pts[pts.length - 1];
      out += '<circle class="dot s' + (i + 1) + '" cx="' + X(last[0]) + '" cy="' + Y(Number(last[1])) + '" r="2"></circle>';
    }
  });
  if (opt.mark && opt.mark.at && isFinite(Date.parse(opt.mark.at))) {
    const mx = X(opt.mark.at);
    out += '<line class="mk" x1="' + mx + '" y1="' + CH.t + '" x2="' + mx + '" y2="' + (CH.t + ph) + '"></line>';
    if (opt.mark.v !== undefined && opt.mark.v !== null && isFinite(Number(opt.mark.v))) {
      out += '<circle class="mkdot" cx="' + mx + '" cy="' + Y(Number(opt.mark.v)) + '" r="2.6"></circle>';
    }
  }
  return out + "</svg>";
}

function isLive(state) {
  const s = String(state || "").toLowerCase();
  return s === "running" || s === "starting";
}

// Steps a minute, measured over the recent end of the run rather than its whole
// history, so a resumed session is measured at its own speed.
function recentRate(points) {
  const pts = (points || []).filter((p) => p && p[0] && p[1] !== null && p[1] !== undefined);
  if (pts.length < 2) return null;
  const now = Date.now();
  let win = pts.filter((p) => Date.parse(p[0]) >= now - 30 * 60000);
  if (win.length < 3) win = pts.slice(-6);
  if (win.length < 2) return null;
  const t0 = Date.parse(win[0][0]), t1 = Date.parse(win[win.length - 1][0]);
  const mins = (t1 - t0) / 60000;
  const gained = Number(win[win.length - 1][1]) - Number(win[0][1]);
  if (!(mins > 0) || !(gained > 0)) return null;
  return gained / mins;
}

// When the run should finish, from the steps a minute it is actually doing.
function etaText(run) {
  if (!run || !isLive(run.state)) return "";
  const target = Number(run.targetSteps || 0);
  const step = Number(run.step);
  if (!target || !isFinite(step) || step <= 0) return "";
  const rate = recentRate(run.points);
  if (!rate) return "";
  const left = target - step;
  if (left <= 0) return "";
  const mins = left / rate;
  if (!isFinite(mins) || mins > 60 * 48) return "";
  return "about " + dur(mins) + " left";
}

function runCharts(run) {
  const hist = (run && run.history) || [];
  const blocks = [];
  if (hist.length >= 2) {
    const train = hist.filter((h) => h.train_loss !== undefined && h.train_loss !== null).map((h) => [h.at, h.train_loss]);
    const val = hist.filter((h) => h.val_loss !== undefined && h.val_loss !== null).map((h) => [h.at, h.val_loss]);
    const lossLines = [];
    if (train.length) lossLines.push({ pts: train });
    if (val.length) lossLines.push({ pts: val });
    if (lossLines.length && (train.length + val.length) >= 2) {
      blocks.push('<div class="chart">' + lineChart(lossLines, { area: false, label: "Loss per epoch" }) +
        '<div class="cap">Loss per epoch <span class="key"><i class="k1"></i>train <i class="k2"></i>validation</span></div></div>');
    }
    const accRows = hist.filter((h) => h.top1 !== undefined && h.top1 !== null)
      .map((h) => ({ at: h.at, pct: Number(h.top1) * 100, step: h.step }));
    const acc = accRows.map((r) => [r.at, r.pct]);
    if (acc.length >= 2) {
      // The best is the peak of the run's own validation points. history.json is
      // written by the trainer at every validation point on the held-out split, so
      // the maximum is the run's best; the ledger's last recorded value only
      // understates it (82.8 was this run one epoch before 90.5). Never show less
      // than either source says.
      const peak = accRows.reduce((a, p) => (!a || p.pct > a.pct ? p : a), null);
      const ledger = run.bestStep ? { pct: Number(run.bestStep.top1) * 100, at: run.bestStep.at, step: run.bestStep.step } : null;
      // The supervisor's copy of the run's history can be older than the trainer's
      // own file. The store's record is built from that file, so take its best too:
      // the two pages then show the same number for the same run.
      const fromStore = specBest[run.id] || null;
      const best = [peak, ledger, fromStore].filter((b) => b && isFinite(b.pct)).sort((a, b) => b.pct - a.pct)[0] || null;
      blocks.push('<div class="chart">' + lineChart([{ pts: acc }], {
        label: "Top-1 accuracy per epoch",
        mark: best && best.at ? { at: best.at, v: best.pct } : null
      }) + '<div class="cap">Top-1 accuracy per epoch, percent' +
        (best ? " \u00b7 best " + best.pct.toFixed(1) + "%" + (best.step != null ? " at step " + Number(best.step).toLocaleString() : "") : "") +
        "</div></div>");
    }
  }
  if (blocks.length) return blocks.join("");
  const pts = (run && run.points) || [];
  const rate = recentRate(pts);
  if (pts.length >= 2) {
    return '<div class="chart">' + lineChart([{ pts: pts.map((p) => [p[0], Number(p[1])]) }], { label: "Steps over time" }) +
      '<div class="cap">Steps over time' + (rate ? " \u00b7 " + rate.toFixed(1) + " a minute" : "") + "</div></div>";
  }
  return '<div class="chart"><div class="cap">' + (run ? "No step history recorded for this run" : "Waiting for the supervisor") + "</div></div>";
}

function quotaFor(kaggle) {
  const m = (quota && quota.members) || [];
  const want = String(kaggle || "").toLowerCase();
  if (!want) return null;
  return m.find((q) => String(q.kaggle || "").toLowerCase() === want) || null;
}
// The supervisor's row names an account by its Kaggle username, never by the
// address behind it: the payload carries no member emails at all (25 Dec).
function nameForQuota(q) {
  const k = String((q && q.kaggle) || "").toLowerCase();
  if (k) {
    const mm = members.find((x) => String(x.kaggle || "").toLowerCase() === k);
    if (mm && mm.name) return mm.name;
  }
  return (q && (q.kaggle || q.email)) || "a teammate";
}

// Where one quota number came from, in words, with the time it was taken. Two
// sources exist and they are never mixed: a reading of Kaggle's own Quotas panel
// (the only place the real used/left numbers exist - no Kaggle API serves them),
// and the supervisor's billing of the sessions it watched run (a lower bound).
function quotaSource(q) {
  if (!q) return "";
  if (q.usedFrom === "kaggle panel" && q.panel) {
    return "Kaggle's own Quotas panel, read " + (q.panel.readAtLocal || "at an unknown time") +
      (q.panel.ageH != null ? " (" + fmtHours(q.panel.ageH) + "h ago)" : "");
  }
  if (q.usedFrom === "supervisor billing") {
    return q.billedToLocal
      ? "Counted from the sessions the supervisor recorded, billed up to " + q.billedToLocal
      : "Counted from the sessions the supervisor recorded, a lower bound";
  }
  return "";
}

// The quota week, from the endpoint when it says (window), and otherwise computed
// here the same way: Kaggle resets on Saturday 00:00 UTC, which its docs state as
// "the quota resets weekly" and its own quota panel and users give as the day and
// time. No Kaggle API reports it, so the rule is named wherever it is used.
function quotaWeek() {
  const w = (quota && quota.window) || null;
  if (w && w.resetLocal) return w;
  const now = new Date();
  const day = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const back = (new Date(day).getUTCDay() - 6 + 7) % 7;
  const end = day - back * 864e5 + 7 * 864e5;
  const reset = new Date(end);
  return {
    end: reset.toISOString(),
    resetLocal: reset.toLocaleString([], { weekday: "short", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit" }),
    hoursToReset: Math.round(((end - now.getTime()) / 36e5) * 10) / 10,
    rule: "Saturday 00:00 UTC"
  };
}

function quotaResetLine() {
  const win = quotaWeek();
  if (!win || !win.resetLocal) return "";
  return "The week's allowance comes back " + win.resetLocal +
    (win.hoursToReset != null ? " (in " + fmtHours(win.hoursToReset) + "h)" : "") +
    ", on Kaggle's Saturday 00:00 UTC reset.";
}

// One account's quota: used, left, where the number came from and when it was
// taken, when the allowance comes back, and - when both exist - how far our own
// count sits from Kaggle's. No number is printed that nothing measured.
function quotaBlock(q, total) {
  // The endpoint can be a build behind the page. Its payload names the same
  // measurement gpuH / hoursLeft / measured; use it, still labelled as billing.
  if (q && q.usedH == null && q.measured === true && q.gpuH != null) {
    q = Object.assign({}, q, {
      usedH: Number(q.gpuH),
      hoursLeft: q.hoursLeft != null ? Number(q.hoursLeft) : Math.max(0, total - Number(q.gpuH)),
      usedPct: q.pct != null ? Number(q.pct) : null,
      usedFrom: "supervisor billing",
      billedH: Number(q.gpuH),
      billedToLocal: null
    });
  }
  if (!q || q.usedH == null) {
    return '<div class="quota">quota not read for this account</div>' +
      '<div class="quota barcap">No number: Kaggle reports hours left to no API, and its account page ' +
      'has not been read for this account. Nothing here is a zero or a full tank.</div>' +
      '<div class="quota barcap">' + esc(quotaResetLine()) + "</div>";
  }
  const used = Number(q.usedH);
  const left = q.hoursLeft != null ? Number(q.hoursLeft) : Math.max(0, total - used);
  const pctLeft = Math.max(0, Math.min(100, (left / (total || 1)) * 100));
  const panel = q.usedFrom === "kaggle panel" && q.panel;
  const out = [];
  out.push('<div class="quota"><b>' + fmtHours(used) + "h of " + fmtHours(total) + "h used</b> \u00b7 " +
    fmtHours(left) + "h left this week</div>");
  out.push('<div class="bar" role="img" aria-label="' + Math.round(pctLeft) +
    ' percent of this account\u2019s weekly GPU left"><i style="width:' + pctLeft + '%"></i></div>');
  out.push('<div class="quota barcap">' + esc(quotaSource(q)) + ".</div>");
  out.push('<div class="quota barcap">' + esc(quotaResetLine()) + "</div>");
  if (panel) {
    out.push('<div class="quota barcap">That is Kaggle\u2019s own number, not an estimate: a reading is only true at the moment it was taken.</div>');
    if (q.billedH != null) {
      const ours = Number(q.billedH) + Number(q.handH || 0);
      const gap = q.gapH != null ? Number(q.gapH) : (used - ours);
      if (Math.abs(gap) >= 0.2) {
        out.push('<div class="quota barcap">Our own count of recorded sessions says ' + fmtHours(ours) +
          "h, so the sessions we recorded miss " + fmtHours(Math.abs(gap)) + "h of what Kaggle billed.</div>");
      } else {
        out.push('<div class="quota barcap">Our own count of recorded sessions agrees: ' + fmtHours(ours) + "h.</div>");
      }
    }
  } else {
    out.push('<div class="quota barcap">Estimated from recorded sessions, not read from Kaggle: a session whose record never moved while it ran is not counted.</div>');
  }
  if (q.running && left > 0) {
    out.push('<div class="quota barcap">Running now: ' + esc(q.running.title || q.running.runId) +
      ". A session spends an hour of GPU an hour, so at that rate this account has about " + fmtHours(left) +
      "h before it is out.</div>");
  }
  if (q.usedPct != null && q.usedPct >= 70) {
    out.push('<div class="quota"><span class="chip ' + (q.usedPct >= 90 ? "failed" : "needs_tap") + '">' +
      (q.usedPct >= 90 ? "nearly out" : "watch") + "</span></div>");
  }
  return out.join("");
}

function renderQuota() {
  const el = $("quotawarn");
  if (!el) return;
  const hot = ((quota && quota.members) || [])
    .filter((m) => m.usedH != null && m.usedPct != null && m.usedPct >= 70)
    .sort((a, b) => b.usedPct - a.usedPct);
  if (!hot.length) { el.innerHTML = ""; return; }
  el.innerHTML = hot.map((m) => {
    const crit = m.usedPct >= 90;
    return '<div class="warn' + (crit ? "" : " soft") + '"><b>' + esc(nameForQuota(m)) + "</b> has used <b>" +
      fmtHours(m.usedH) + " h of its " + Number(quota.limitH) + " h</b> weekly GPU (" + Math.round(m.usedPct) +
      "%), " + fmtHours(m.hoursLeft) + " h left. Read from " + esc(quotaSource(m)) + ". " +
      (crit ? "It is nearly out: send the next long run to another account, or wait for the week to reset."
            : "The next long run should go to another account.") +
      (quotaResetLine() ? " " + esc(quotaResetLine()) : "") + "</div>";
  }).join("");
}

function renderSmoke() {
  const btn = $("smokebtn"), hint = $("smokehint");
  if (!btn) return;
  const ready = !!(smokeSpec && smokeSpec.ready);
  btn.hidden = !isOwner() || !ready;
  if (hint) hint.hidden = true;
  if (ready && btn) {
    const s = smokeSpec;
    btn.title = "100-step smoke of the two-stream job (" + s.runId + ")" +
      (s.state ? " · last " + s.state +
        (s.step !== null && s.step !== undefined ? " at step " + Number(s.step).toLocaleString() : "") +
        (s.at ? ", " + clockOf(s.at) : "") : "");
  }
}

// The store's specs are the record of which runs exist. Both pages read the same
// published log, so they cannot disagree about how many runs there are.
const SPEC_LOG_REMOTE = "https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/log.json";

// runId -> the store record's best val top-1, as a percentage, with its step.
const specBest = {};

function specStateOf(state) {
  const v = String(state || "").toLowerCase();
  if (v === "finished" || v === "complete" || v === "done") return "done";
  if (v === "running" || v === "starting") return "running";
  if (v === "paused" || v === "stopped") return "paused";
  if (v === "died" || v === "failed" || v === "error" || v === "stalled") return "stalled";
  return "waiting";
}

// The runs only the store knows about, shaped like a job row so the counters, the
// search and the sort treat them the same way.
function specJobs() {
  const have = {};
  jobs.forEach((j) => { if (j.id) have[j.id] = true; if (j.specId) have[j.specId] = true; });
  return specRuns
    .filter((r) => r && r.runId && !have[r.runId])
    .map((r) => ({
      id: r.runId,
      specId: r.runId,
      name: r.title || r.runId,
      state: specStateOf(r.state),
      // The record's own word, kept beside the board's bucket: the card shows
      // the record's word so a finished run can never read "not started".
      specWord: String(r.state || ""),
      specWhy: String(r.reason || r.note || ""),
      best: (specBest[r.runId] ? specBest[r.runId].pct : null),
      bestStep: (specBest[r.runId] ? specBest[r.runId].step : null),
      specOnly: true,
      updatedMs: 0,
      step: null,
      memberName: ""
    }));
}

function allJobs() {
  return jobs.concat(specJobs());
}

async function loadSpecLog() {
  async function get(url) {
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (!r || !r.ok) return null;
      const j = await r.json();
      return j && j.runs ? j : null;
    } catch (e) { return null; }
  }
  const stamp = (o) => (o && o.generatedAt) || "";
  const remote = await get(SPEC_LOG_REMOTE + "?x=" + Date.now());
  const local = await get("./log.json");
  const log = (remote && (!local || stamp(remote) > stamp(local))) ? remote : local;
  specRuns = (log && log.runs) || [];
  specLogAt = (log && log.generatedAt) || "";
  Object.keys(specBest).forEach((k) => delete specBest[k]);
  specRuns.forEach((r) => {
    const v = r && r.values && r.values.best_top1;
    const step = r && r.values && r.values.best_step;
    const pct = v && Number(v.v) * 100;
    if (r && r.runId && isFinite(pct) && pct > 0) {
      specBest[r.runId] = { pct: pct, at: null, step: step && step.v != null ? step.v : null };
    }
  });
  try { renderAll(); } catch (e) {}
  // The queue form can be open before this lands (Operations links straight to
  // #queue): fill it in rather than leaving "reading the run list" on screen.
  const dlg = $("dialog");
  if (dlg && !dlg.hidden && dlg.dataset.kind === "run") { try { showDialog("run"); } catch (e) {} }
}

function chipClass(word) {
  const w = String(word || "").toLowerCase();
  if (w === "done") return "done";
  if (w === "running") return "running";
  if (w === "stalled" || w === "failed") return "stalled";
  if (w === "paused") return "paused";
  return "waiting";
}

function renderStats() {
  const all = allJobs();
  const c = (s) => all.filter((j) => j.state === s).length;
  const cards = [
    // Say what the number counts: it is the store's run list, which can differ
    // from the supervisor's own view while the supervisor is out.
    ["Runs in the store", all.length],
    ["Running", c("running")],
    // paused belongs with waiting: not running now, not finished, not failed.
    ["Waiting", c("waiting")],
    // Paused is its own bucket: counting it under Running made the tiles claim a
    // run was going when the endpoint said none was.
    ["Paused", c("paused")],
    ["Done", c("done")],
    ["Stalled", c("stalled")]
  ];
  // The counters are only as fresh as the newest record behind them, so they say
  // how old that is instead of letting an old reading pass for a live one.
  const newest = jobs.reduce((a, j) => Math.max(a, Number(j.updatedMs || 0)), 0);
  let age = "";
  if (newest) {
    const min = Math.max(0, Math.round((Date.now() - newest) / 60000));
    age = min < 2 ? "counted from a record written just now"
      : min < 90 ? "counted from records, newest " + min + " min old"
      : "counted from records, newest " + Math.round(min / 60) + " h old";
  } else if (!jobs.length) {
    age = "";
  }
  // A run the supervisor does not report can still be running (a session under a
  // human's hand). The tile counts it, so the caption names it: a bare "1 Running"
  // the supervisor's own answer contradicts is worse than no number.
  const runningNames = all.filter((j) => j.state === "running").map((j) => j.id);
  const named = runningNames.length
    ? " · running: " + runningNames.join(", ") + (jobs.some((j) => j.state === "running") ? "" : " (from the store's own record, not the supervisor)")
    : "";
  $("strip").innerHTML = cards.map(([label, value]) =>
    `<div class="stat"><b>${loadState === "ok" || jobs.length ? value : "\u2013"}</b><span>${label}</span></div>`).join("") +
    ((age || named) ? `<div class="muted" id="stripage" style="grid-column:1/-1;font-size:11px;margin-top:2px">${esc(age + named)}</div>` : "");
}

// The tiles and the cards are two renderings of one list. This is the check the
// review asked for: if a bucket and the cards it counts ever disagree, say so on
// the page rather than leaving a reader to spot it.
function selfCheck(all) {
  const bucket = (s) => all.filter((j) => j.state === s).length;
  const tiles = { running: bucket("running"), waiting: bucket("waiting"), paused: bucket("paused"),
    done: bucket("done"), stalled: bucket("stalled") };
  const words = all.map((j) => stateWord(j.state).toLowerCase());
  const cards = { running: 0, waiting: 0, paused: 0, done: 0, stalled: 0 };
  words.forEach((w) => { if (cards[w] !== undefined) cards[w] += 1; });
  const off = Object.keys(tiles).filter((k) => tiles[k] !== cards[k]);
  if (!off.length) return "";
  try { console.warn("[board] tiles and cards disagree", tiles, cards); } catch (e) {}
  return ` \u00b7 the tiles and the cards below disagree on ` + off.map((k) => k + " " + tiles[k] + " vs " + cards[k]).join(", ");
}

function retryButton(what, label) {
  return `<button class="btn" data-retry="${esc(what)}" style="margin-top:10px">${esc(label || "Try again")}</button>`;
}

function renderMembers() {
  const el = $("members");
  if (!members.length) {
    if (loadState === "loading" || (loadState === "ok" && !jobs.length)) {
      el.innerHTML = `<div class="empty-state"><b>Loading accounts\u2026</b><div class="muted">Asking the supervisor which accounts are on the board.</div></div>`;
      return;
    }
    if (loadState === "error") {
      el.innerHTML = `<div class="empty-state"><b>The accounts did not load.</b><div class="muted">${esc(loadError || "The supervisor did not answer.")}</div>${retryButton("all")}</div>`;
      return;
    }
    el.innerHTML = `<div class="empty-state"><b>No accounts yet.</b><div class="muted">${
      isOwner() ? "Nobody has joined yet. A teammate joins by signing in and adding their Kaggle username and key." : "Nobody has joined yet."
    }</div></div>`;
    return;
  }
  const seen = new Set();
  const shown = members.filter((m) => {
    const key = String(m.email || m.id).toLowerCase();
    if (m.uid) { seen.add(key); return true; }
    return !seen.has(key);
  }).filter((m) => {
    const key = String(m.email || m.id).toLowerCase();
    if (m.uid) return true;
    return !members.some((o) => o.uid && String(o.email || "").toLowerCase() === key);
  });
  el.innerHTML = shown.map((m) => {
    const live = jobs.some((j) => j.state === "running" && j.memberId === m.id);
    // The only hours this board can count are the sessions the supervisor saw
    // running. A run started any other way spends the account's week without
    // appearing here, so a confident "30h of 30h left, 0% used" would be wrong
    // in the reassuring direction. Print the number only when something has
    // actually been counted, and say what it counts when we do.
    const total = Number((quota && quota.limitH) || m.hoursTotal || 30);
    const q = quotaFor(m.kaggle || m.email);
    return `<div class="membercell"><button class="member ${live ? "running" : ""} ${picked === m.id ? "picked" : ""}" data-member="${esc(m.id)}">
      <div class="top"><span class="nm">${esc(m.name || "Unnamed")}</span><span class="lane">${live ? "running" : esc(m.lane || "free")}</span></div>
      ${quotaBlock(q, total)}
      ${isOwner() && m.email ? `<div class="quota email">signed in as ${esc(m.email)}</div>` : ""}
      ${lastSyncMs ? `<div class="quota barcap">board read ${esc(clockOf(new Date(lastSyncMs)))}</div>` : ""}
      ${m.probeOk ? `<div class="quota"><span class="chip done" title="The join probe ran a real kernel on this account, CPU only">runs, CPU only</span></div>` : ""}
    </button>
      ${isOwner() ? `<button class="rm" data-member-rm="${esc(m.id)}" data-member-name="${esc(m.name || "")}">Remove ${esc(m.name || "account")}</button>` : ""}
      ${isOwner() && m.tokenOnFile !== true ? `<button class="rm" data-member-ok="${esc(m.id)}" data-member-name="${esc(m.name || "")}">Approve ${esc(m.name || "account")}</button>` : ""}
    </div>`;
  }).join("");
}

// What the search looks at: the run id and spec id, the run's title, the account
// that ran it (name and email), the notes, every session line and every event.
// The placeholder promises all of those, and the Experiment log already matches
// ids, so the board matches them too.
function searchHay(j) {
  // No repo name here: every run repo is heshamabdelgany/teamdash-run-<id>, so
  // searching an account name matched every run, including unassigned ones.
  const bits = [j.id, j.specId, j.name, j.memberName, j.note, j.state];
  // Only look a member up when the run names an account: an unassigned run has an
  // empty memberName, and an empty member email used to match it to every query.
  const who = String(j.memberName || "").toLowerCase();
  const m = (j.memberId && members.find((x) => x.id === j.memberId)) ||
    (who ? members.find((x) => [x.name, x.email, x.kaggle].some((v) => String(v || "").toLowerCase() === who)) : null);
  if (m) bits.push(m.name, m.email, m.kaggle);
  (j.sessions || []).forEach((x) => bits.push(x.session, x.member, x.state));
  (j.events || []).forEach((e) => bits.push(e.text, e.ts));
  const live = liveRuns[j.id];
  if (live) bits.push(live.title, live.member, live.state);
  return bits.filter(Boolean).join(" ").toLowerCase();
}

// An id query ranks by how well it hits an id: the exact run first, then ids that
// start with it, then ids that contain it, then everything else. A full id
// therefore returns its run at the top and a partial id cannot outrank it.
function idScore(j, full) {
  if (!full) return 3;
  const id = String(j.id || "").toLowerCase();
  const spec = String(j.specId || "").toLowerCase();
  if (id === full || spec === full) return 0;
  if (id.indexOf(full) === 0 || spec.indexOf(full) === 0) return 1;
  if (id.indexOf(full) >= 0 || spec.indexOf(full) >= 0) return 2;
  return 3;
}

function bestNum(v) {
  const n = parseFloat(String(v === null || v === undefined ? "" : v));
  return isFinite(n) && n > 0 ? n : null;
}

function visibleJobs() {
  const q = ($("search").value || "").trim().toLowerCase();
  const terms = q ? q.split(/\s+/).filter(Boolean) : [];
  let out = allJobs().filter((j) => {
    // Waiting means waiting. A paused run is its own bucket on the tiles, so it
    // is its own filter too: mixing them made this filter say 4 while the tiles
    // said 3, and neither number was wrong on its own.
    if (filter !== "all" && j.state !== filter) return false;
    // The account filter has to work off what the run actually carries. A run
    // that the supervisor reported carries memberName, not always memberId, so
    // matching the id alone showed every account zero of twelve.
    if (picked) {
      const pm = members.find((m) => m.id === picked);
      const names = pm ? [pm.name, pm.email, pm.kaggle].filter(Boolean).map((v) => String(v).toLowerCase()) : [];
      const jn = String(j.memberName || "").toLowerCase();
      const hit = (j.memberId && j.memberId === picked) || (jn && names.indexOf(jn) >= 0);
      if (!hit) return false;
    }
    if (!terms.length) return true;
    const hay = searchHay(j);
    return terms.every((t) => hay.indexOf(t) >= 0);
  });
  const sort = $("sort").value;
  const base = (a, b) => {
    if (sort === "name") return String(a.name || "").localeCompare(String(b.name || ""));
    if (sort === "best") {
      // A run with no result is not a zero: Number("85.2%") is NaN, and a NaN
      // comparator leaves the order untouched, which put two runs with no
      // result above the one run that has 85.2. No result sorts last, always.
      const av = bestNum(a.best), bv = bestNum(b.best);
      if (av === null && bv === null) return Number(b.updatedMs || 0) - Number(a.updatedMs || 0);
      if (av === null) return 1;
      if (bv === null) return -1;
      return bv - av;
    }
    return Number(b.updatedMs || 0) - Number(a.updatedMs || 0);
  };
  out.sort((a, b) => {
    if (q) {
      const d = idScore(a, q) - idScore(b, q);
      if (d) return d;
    }
    return base(a, b);
  });
  return out;
}

function stepText(j, run) {
  if (j.step === null || j.step === undefined) return "";
  let t = "step " + Number(j.step).toLocaleString();
  // The number the run aims at is a budget, not a total: a finished 100-step
  // smoke reads "step 96 \u00b7 budget 100", never "step 96 of 100". The budget is
  // written onto the job row as well, because the board now opens before the
  // supervisor's payload lands and a row without it lost the pairing.
  const budget = (run && run.targetSteps) || j.targetSteps;
  if (budget) t += " \u00b7 budget " + Number(budget).toLocaleString();
  return t;
}

function renderRuns() {
  renderFresh();
  const list = visibleJobs();
  const q = ($("search").value || "").trim();
  const who = picked ? ((members.find((m) => m.id === picked) || {}).name || "that account") : null;
  const mismatch = selfCheck(allJobs());
  $("count").innerHTML =
    (allJobs().length ? `${list.length} of ${allJobs().length} runs` : "") +
    (who ? ` \u00b7 <button class="fclear" data-clearacct="1">showing only ${esc(who)} \u00b7 show every account</button>` : "") +
    esc(staleNote()) +
    (dataBuild ? ` <span class="databuild" title="The build string the supervisor reports about itself. It is a label, not the time of this reading.">supervisor build ${esc(dataBuild)} (its own label)</span>` : "") +
    (specLogAt ? ` <span class="databuild">record built ${esc(clockOf(new Date(specLogAt)))}</span>` : "") +
    (mismatch ? `<span class="stale">${esc(mismatch)}</span>` : "");
  const el = $("runs");
  if (!allJobs().length) {
    if (loadState === "loading" || (loadState === "ok" && Object.keys(liveRuns).length)) {
      el.innerHTML = `<div class="empty-state"><b>Loading runs\u2026</b><div class="muted">The board is asking the supervisor which runs exist.</div></div>`;
      return;
    }
    if (loadState === "error") {
      const nowT = clockOf(new Date());
      const lastGood = lastSyncMs ? clockOf(new Date(lastSyncMs)) : "";
      el.innerHTML = `<div class="empty-state"><b>The board could not be read at ${esc(nowT)}.</b><div class="muted">${esc(loadError || "The supervisor did not answer.")}${lastGood ? " Last good reading " + esc(lastGood) + "." : ""} Nothing is shown rather than a board that looks empty.</div>${retryButton("all")}</div>`;
      return;
    }
    el.innerHTML = `<div class="empty-state"><b>No runs yet.</b><div class="muted">Queue one and it shows up here the moment it starts.</div></div>`;
    return;
  }
  if (!list.length) {
    let why = "Nothing matches that.";
    // A search for a person who is on the board but has no runs is not a failed
    // search: say who they are and that they have nothing yet.
    if (q) {
      const ql = q.toLowerCase();
      const who = members.find((m) => [m.name, m.email, m.kaggle].some((v) => String(v || "").toLowerCase().indexOf(ql) >= 0));
      const hasRuns = who && jobs.some((j) => (j.memberId && j.memberId === who.id) ||
        String(j.memberName || "").toLowerCase() === String(who.name || "").toLowerCase());
      if (who && !hasRuns) {
        const shown = isOwner() && who.email ? `${esc(who.name || "That account")} (${esc(who.email)})` : esc(who.name || "That account");
        el.innerHTML = `<div class="empty-state"><b>${shown} has no runs yet.</b><div class="muted">They are on the board, so their runs will appear here as soon as one starts.</div><button class="btn" data-clear="1" style="margin-top:10px">Clear the search</button></div>`;
        return;
      }
    }
    if (q) why = `No run matches \u201c${esc(q)}\u201d`;
    else if (picked) why = "No runs on that account";
    else if (filter !== "all") why = `No runs are ${esc(filter)}`;
    el.innerHTML = `<div class="empty-state"><b>${why}.</b><div class="muted">${q
      ? "Search covers run ids, titles, accounts, notes and events."
      : (filter !== "all" ? "Pick another filter, or All." : "Pick another account, or click the card again to clear it.")}</div>${q
      ? '<button class="btn" data-clear="1" style="margin-top:10px">Clear the search</button>' : ""}</div>`;
    return;
  }
  el.innerHTML = list.map((j) => {
    if (j.specOnly) {
      // The store's record is a record, not a placeholder: it knows a run
      // finished and what it scored. Printing "not started" over that hid the
      // project's own result and made four cards disagree with the tiles. The
      // card shows the record's word, its best, and the build it came from.
      const word = stateWord(j.state);
      const best = j.best ? Number(j.best).toFixed(1) + "% best top-1" : "";
      const built = specLogAt ? clockOf(new Date(specLogAt)) : "";
      return `
    <details class="run" data-run="${esc(j.id)}"${openRuns.has(j.id) ? " open" : ""}>
      <summary class="head">
        <span class="name">${esc(j.name)}</span>
        <span class="who">unassigned</span>
        <span class="chip ${esc(chipClass(word))}">${esc(word)}</span>
        <span class="num">${esc(best)}</span>
      </summary>
      <div class="body">
        <div class="runmeta"><span class="rid">${esc(j.id)}</span>
          <a class="runlink" href="#run=${encodeURIComponent(j.id)}" title="Link to this run">Link to this run</a></div>
        <div class="events"><div class="eventlog">From the store's record${built ? " built " + esc(built) : ""}: this run is <b>${esc(j.specWord || "listed")}</b>${j.specWhy ? " - " + esc(j.specWhy) : ""}. The supervisor has no live row for it, so there is no step, account or history here.</div></div>
        ${isOwner() ? startPanel(j) : ""}
      </div>
    </details>`;
    }
    const run = liveRuns[j.id] || null;
    // The supervisor's own phase label wins when it is there; otherwise the store's
    // state goes through the same word map every page uses.
    const word = stateWord((run && run.phaseLabel) || j.state);
    const eta = etaText(run);
    const spec = runSpecs.find((x) => x.runId === (j.specId || j.id)) || null;
    const held = !!(spec && spec.held);
    return `
    <details class="run" data-run="${esc(j.id)}"${(openRuns.has(j.id) || (run && isLive(run.state))) ? " open" : ""}>
      <summary class="head">
        <span class="name">${esc(j.name || "Untitled run")}</span>
        <span class="who">${esc(j.memberName ? whoLabel(j.memberName) : "unassigned")}</span>
        <span class="chip ${esc(chipClass(word))}">${esc(word)}</span>
        ${bestNum(j.best) !== null ? `<span class="num">${esc(bestNum(j.best).toFixed(1) + "% best top-1")}</span>` : ""}
        ${rowOlder(j)}
        ${staleText(j) ? `<span class="stale" title="The supervisor's last record for this run has not moved; the session may have died without writing a new state">${esc(staleText(j))}</span>` : ""}
        ${held ? `<span class="chip needs_tap" title="This run's spec is held: the supervisor ignores a .hold file, so it cannot start until the spec is unheld">spec held</span>` : ""}
        <span class="num">${esc(stepText(j, run))}</span>
        ${eta ? `<span class="num eta">${esc(eta)}</span>` : ""}
      </summary>
      <div class="body">
        <div class="runmeta"><span class="rid">${esc(j.id)}</span>
          <a class="runlink" href="#run=${encodeURIComponent(j.id)}" title="Link to this run">Link to this run</a></div>
        ${detailPending.has(j.id)
          ? '<div class="chart"><div class="cap">Loading this run\u2019s history\u2026</div></div>'
          : (detailFailed.has(j.id) && !((run && run.history) || []).length)
            ? `<div class="chart"><div class="cap">This run\u2019s history did not load. ${esc(detailFailed.get(j.id))} Nothing is drawn rather than an empty chart.</div><button class="btn" data-detail-retry="${esc(j.id)}" style="margin-top:8px">Try again</button></div>`
            : (runCharts(run) + (detailFailed.has(j.id)
              ? `<div class="cap" style="margin-top:6px">This run\u2019s own page did not answer, so the chart is the board\u2019s last reading (${esc(detailFailed.get(j.id))}). <button class="rm" data-detail-retry="${esc(j.id)}">Try again</button></div>`
              : ""))}
        ${isOwner() ? startPanel(j) : ""}
        ${isOwner() ? `<div style="margin-bottom:8px"><button class="rm" data-run-rm="${esc(j.id)}">Remove run ${esc(j.id)}</button></div>` : ""}
        ${(j.sessions && j.sessions.length) ? `<div class="events">${j.sessions.map((s) => `<div class="eventlog"><span class="ts">${esc(s.session || "")}</span> ${esc(s.member ? whoLabel(s.member) : "unknown account")} \u00b7 ${s.resumed ? "resumed" : "fresh start"} \u00b7 ${s.step === null || s.step === undefined ? "no step reported yet" : "step " + Number(s.step).toLocaleString()} \u00b7 ${esc(s.state || "")}</div>`).join("")}</div>` : ""}
        <div class="events">${(j.events || []).map((e) => `<div class="eventlog"><span class="ts">${esc(clockOf(e.ts) || e.ts || "")}</span> ${esc(redact(e.text || ""))}</div>`).join("") || `<div class="muted">No events recorded yet.</div>`}</div>
      </div>
    </details>`;
  }).join("");
}

function renderChecking() {
  const el = $("checking");
  if (!el) return;
  if (!authKnown) {
    el.innerHTML = `<b>Checking sign-in\u2026</b>
      <div class="muted">Reading whether this browser already has a session.</div>
      <div class="spinner" aria-hidden="true"></div>`;
    return;
  }
  if (memberState === "unknown") {
    el.innerHTML = `<b>The board could not confirm your account.</b>
      <div class="muted">The supervisor that keeps the member list is not answering, so this is not about your sign-in: nothing is wrong with your Google account. It usually clears by the morning. If you are joining the team, you can fill in the join form now.</div>
      <div class="muted" style="font-size:11px">${esc(loadError)}</div>
      ${retryButton("membership")}
      <button class="btn" data-showjoin="1" style="margin-top:10px">Join the board</button>`;
    return;
  }
  if (memberState === "error") {
    el.innerHTML = `<b>Could not check whether you are on the board.</b>
      <div class="muted">${esc(loadError || "The supervisor did not answer.")}</div>
      ${retryButton("membership")}`;
    return;
  }
  el.innerHTML = `<b>Checking membership\u2026</b>
    <div class="muted">Asking the supervisor whether this Google account is on the board. This takes a moment.</div>
    <div class="spinner" aria-hidden="true"></div>
    ${retryButton("membership", "Try again")}`;
}

function renderAll() {
  const m = meDoc();
  const ok = onboarded();
  const canSee = !!user && (confirmed || isOwner());
  const checking = !authKnown || (!!user && !canSee && memberState !== "stranger");
  if (canSee) {
    renderFresh();
    renderStats();
    renderMembers();
    renderRuns();
    renderQuota();
    renderSmoke();
    renderQueue();
    renderResume();
    if (!queueAsked && user && isOwner()) { queueAsked = true; refreshQueue(); }
    if (!resumeAsked && user && isOwner()) { resumeAsked = true; refreshResume(); }
  } else {
    members = [];
    jobs = [];
    liveRuns = {};
    quota = null;
    smokeSpec = null;
    if ($("strip")) $("strip").innerHTML = "";
    if ($("members")) $("members").innerHTML = "";
    if ($("runs")) $("runs").innerHTML = "";
    if ($("count")) $("count").textContent = "";
    if ($("quotawarn")) $("quotawarn").innerHTML = "";
    if ($("queuepanel")) $("queuepanel").hidden = true;
    if ($("resumepanel")) $("resumepanel").hidden = true;
  }
  // The Join form is only for a confirmed non-member: until the answer is in,
  // the page says it is checking rather than asking a member for their key.
  renderChecking();
  if ($("checking")) $("checking").hidden = !checking;
  if ($("signedout")) $("signedout").hidden = !authKnown || !!user;
  $("onboard").hidden = !user || canSee || memberState !== "stranger";
  $("app").hidden = !user || !canSee;
  if (user && !ok && memberState === "stranger") {
    if ($("ob_email")) $("ob_email").value = user.email || "";
    if (m && !$("ob_name").value) $("ob_name").value = m.name || "";
    if (m && m.kaggle && !$("ob_user").value) $("ob_user").value = m.kaggle;
    const step = joinNext;
    if (step === "add-key") {
      $("obtitle").textContent = "Add your Kaggle key";
      $("obhint").textContent = "The owner approved this address. Paste the Kaggle username and API key from your kaggle.json (Kaggle -> Settings -> Create New Token). The key goes straight to the private store; it is never kept in this page or in the board data.";
    } else if (step === "waiting-probe") {
      $("obtitle").textContent = "Checking that this account can run";
      $("obhint").textContent = "A small CPU kernel is being started on this Kaggle account, because Kaggle refuses a kernel to an account whose phone is unverified. This page checks back on its own.";
    } else if (step === "ask-owner") {
      $("obtitle").textContent = "Waiting for the owner";
      $("obhint").textContent = "Your request is in. The owner approves accounts by hand, and this page opens on the board as soon as they do. You will add your Kaggle key after that.";
    } else if (step === "rejected") {
      $("obtitle").textContent = "This account was removed";
      $("obhint").textContent = "The owner removed this address from the board. If that was a mistake, ask them to approve it again.";
    } else if (step === "member") {
      $("obtitle").textContent = "You are on the board";
      $("obhint").textContent = "Opening the board…";
    } else {
      $("obtitle").textContent = "Join the board";
      $("obhint").textContent = "Your name and the address you signed in with. The owner approves accounts by hand; after that you add your Kaggle key, and only then can the supervisor start a run for you.";
    }
    if ($("objoin")) $("objoin").hidden = !(step === "" || step === "member");
    if ($("obkey")) $("obkey").hidden = step !== "add-key";
    if (!joinAsked && memberState === "stranger") { joinAsked = true; askJoinStatus(); }
  }
  // The board is the member's page. The chat, the log and Operations are the
  // owner's, by his word on 24 Dec 15:18: every member sees the board only.
  // A member gets the board and the chat, and nothing else. The log is the
  // owner's console, like Operations, so it leaves the rail entirely rather
  // than sitting there and refusing to open.
  const expLink = $("explink"), chatLink = $("chatlink");
  if (expLink) expLink.hidden = !isOwner();
  if (chatLink) chatLink.hidden = !isOwner();
  $("opslink").hidden = !isOwner();
  $("queuebtn").hidden = !isOwner();
}

$("chips").innerHTML = ["all", "running", "waiting", "paused", "done", "stalled"]
  .map((s) => `<button class="fchip ${s === "all" ? "on" : ""}" data-filter="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`)
  .join("");

$("chips").addEventListener("click", (e) => {
  const b = e.target.closest("[data-filter]");
  if (!b) return;
  filter = b.dataset.filter;
  [...$("chips").children].forEach((c) => c.classList.toggle("on", c === b));
  renderRuns();
});
document.addEventListener("click", (e) => {
  const j = e.target.closest && e.target.closest("[data-showjoin]");
  if (!j) return;
  memberState = "stranger";
  renderAll();
});
$("search").addEventListener("input", renderRuns);
$("sort").addEventListener("change", renderRuns);
$("members").addEventListener("click", async (e) => {
  const ok = e.target.closest("[data-member-ok]");
  if (ok) {
    // Only the owner can activate a member now: the row a person writes for
    // themselves is pending until someone the rules trust says yes.
    e.preventDefault();
    e.stopPropagation();
    try {
      await setDoc(doc(db, "members", ok.dataset.memberOk),
        { tokenOnFile: true, pending: false, approvedAt: serverTimestamp() }, { merge: true });
      const approvedRow = members.find((x) => x.id === ok.dataset.memberOk);
      const approvedEmail = approvedRow && approvedRow.email;
      if (approvedEmail) {
        const rec = await endpoint({ action: "memberapprove", email: approvedEmail });
        if (!rec || !rec.ok) {
          alert("The board row is approved, but the endpoint did not record it: " +
            ((rec && rec.error) || "no answer") + " Press Approve again once it answers.");
        }
      }
    } catch (err) {
      alert("Could not approve: " + (err && err.message ? err.message : err));
    }
    return;
  }
  const rm = e.target.closest("[data-member-rm]");
  if (rm) {
    // Removing a teammate is a data change, so it asks first and says what it
    // will do. A bare word inside a card that is itself a click target is a
    // fat-finger delete waiting to happen on a phone.
    e.preventDefault();
    e.stopPropagation();
    const who = rm.dataset.memberName || "this account";
    if (!confirm("Remove " + who + " from the board? Their runs stay in the ledger, but they lose access.")) return;
    const goneRow = members.find((x) => x.id === rm.dataset.memberRm);
    const goneEmail = goneRow && goneRow.email;
    try {
      await deleteDoc(doc(db, "members", rm.dataset.memberRm));
      if (goneEmail) {
        const rec = await endpoint({ action: "memberreject", email: goneEmail });
        if (!rec || !rec.ok) {
          alert("The row is gone, but the endpoint did not revoke them: " +
            ((rec && rec.error) || "no answer") + " Press Remove again once it answers.");
        }
      }
    } catch (err) {
      alert("Could not remove: " + (err && err.message ? err.message : err));
    }
    return;
  }
  const card = e.target.closest("[data-member]");
  if (!card) return;
  const id = card.dataset.member;
  picked = picked === id ? null : id;
  renderMembers();
  renderRuns();
});

function showDialog(kind) {
  const d = $("dialog");
  d.hidden = false;
  d.dataset.kind = kind;
  if (kind === "run") {
    $("dlgtitle").textContent = "Queue a run";
    $("dlghint").textContent = "Pick a run spec that exists in the store. The board queues that spec, not a name typed by hand.";
    // One entry per run id: the store can hold both a spec and its .hold copy,
    // and listing both queued the same id twice under two different labels.
    const uniq = [];
    const at = {};
    runSpecs.forEach((s) => {
      if (at[s.runId] === undefined) { at[s.runId] = uniq.length; uniq.push(Object.assign({}, s)); }
      else if (s.held) uniq[at[s.runId]].held = true;
    });
    $("dlgfields").innerHTML = uniq.length
      ? `<select class="search" id="f_spec" style="flex:1 1 320px">${uniq.map((s) => {
          const st = s.held ? "held, will not start" : "ready";
          return `<option value="${esc(s.runId)}">${esc(s.runId)}${s.title ? " - " + esc(s.title) : ""} (${st})</option>`;
        }).join("")}</select>`
      : (specLogAt
        ? `<div class="hint" style="margin:0">No run specs found in the store, so there is nothing to queue.</div>`
        : `<div class="hint" style="margin:0">Reading the store\u2019s run list\u2026</div>`);
    $("dlgfields").innerHTML += `
      <select class="search" id="f_prio" style="flex:0 0 150px" title="Priority: an earlier deadline always wins, then this, then who asked first">
        <option value="normal">normal priority</option>
        <option value="high">high priority</option>
        <option value="low">low priority</option>
      </select>
      <label class="field" style="flex:0 0 220px">Due by (optional)
        <input class="search" id="f_due" type="datetime-local">
      </label>
      <select class="search" id="f_acct" style="flex:0 0 220px" title="Which account: the supervisor picks the best one it can measure, or you name one">
        <option value="auto">any account (recommended)</option>
        ${(((quota && quota.members) || []).map((m) => m.kaggle)).filter(Boolean)
          .map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join("")}
      </select>`;
    $("dlgsummary").textContent = "";
    $("dlgsave").textContent = "Review";
    $("dlgsave").dataset.armed = "";
    $("dlgsave").disabled = !runSpecs.length;
    if (runSpecs.length) $("f_spec").addEventListener("change", () => {
      $("dlgsave").textContent = "Review";
      $("dlgsave").dataset.armed = "";
      $("dlgsummary").textContent = "";
    });
  }
  d.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

$("runs").addEventListener("click", async (e) => {
  const again = e.target.closest("[data-detail-retry]");
  if (again) { e.preventDefault(); loadRunDetail(again.dataset.detailRetry, true); return; }
  const btn = e.target.closest("[data-run-rm]");
  if (!btn || !isOwner()) return;
  e.preventDefault();
  const id = btn.dataset.runRm;
  if (!confirm("Remove run " + id + " from the board? Its record stays in the ledger, but the board stops listing it.")) return;
  try {
    await deleteDoc(doc(db, "jobs", id));
  } catch (err) {
    alert("Could not remove: " + (err && err.message ? err.message : err));
  }
});

// An account filter with no visible state looks like an empty board. The count
// line names it and offers the way back.
document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest ? e.target.closest("[data-clearacct]") : null;
  if (!b) return;
  picked = null;
  renderMembers();
  renderRuns();
});

// Opening a row asks the endpoint for that run's own detail: the ledger series,
// the history and every session. Nothing else on the board pays for it.
$("runs").addEventListener("toggle", (e) => {
  const d = e.target;
  if (!d || d.tagName !== "DETAILS" || !d.dataset || !d.dataset.run) return;
  if (d.open) { openRuns.add(d.dataset.run); loadRunDetail(d.dataset.run); }
  else { openRuns.delete(d.dataset.run); detailAsked.delete(d.dataset.run); }
}, true);

$("smokebtn") && $("smokebtn").addEventListener("click", async () => {
  const btn = $("smokebtn");
  if (!isOwner() || !smokeSpec || !smokeSpec.ready) return;
  if (btn.dataset.armed !== "1") {
    btn.dataset.armed = "1";
    btn.textContent = "tap again to launch the smoke";
    setTimeout(() => { btn.dataset.armed = ""; btn.textContent = "Run the 100-step smoke"; }, 5000);
    return;
  }
  btn.dataset.armed = "";
  btn.disabled = true;
  btn.textContent = "Launching...";
  try {
    const res = await endpoint({ action: "dispatch", runId: smokeSpec.runId });
    if (!res || !res.ok) {
      alert("Could not launch the smoke: " + ((res && res.error) || "no answer from the supervisor"));
    } else {
      alert("Smoke launched: " + smokeSpec.runId + " on " + (res.member || "a team account") +
        " (session " + (res.session || "?") + "). It shows up on the board as it runs.");
    }
  } catch (err) {
    alert("Could not launch the smoke: " + (err && err.message ? err.message : err));
  } finally {
    btn.disabled = false;
    btn.textContent = "Run the 100-step smoke";
  }
});

$("queuebtn").addEventListener("click", () => showDialog("run"));
$("dlgcancel").addEventListener("click", () => { $("dialog").hidden = true; });
$("dlgsave").addEventListener("click", async () => {
  const kind = $("dialog").dataset.kind;
  const btn = $("dlgsave");
  try {
    if (kind === "run") {
      const picked = ($("f_spec") || {}).value || "";
      const spec = runSpecs.find((s) => s.runId === picked);
      if (!spec) {
        $("dlgsummary").textContent = "That is not a run spec in the store. Nothing was queued.";
        return;
      }
      const kindOf = spec.gpu === false ? "CPU" : "GPU";
      const line = `Spec ${spec.runId}` + (spec.title ? ` (${spec.title})` : "") +
        ` - job ${spec.job || "from the spec"} - ${kindOf}` +
        (spec.targetSteps ? ` - ${spec.targetSteps} steps` : "") +
        (spec.held ? " - HELD: the supervisor ignores a held spec, so it would wait in the queue until the spec is unheld." : "");
      const prio = ($("f_prio") || {}).value || "normal";
      const dueRaw = ($("f_due") || {}).value || "";
      const acct = ($("f_acct") || {}).value || "auto";
      const due = dueRaw ? new Date(dueRaw).toISOString() : null;
      const line2 = line + ` - ${prio} priority` + (due ? ` - due ${new Date(due).toLocaleString()}` : "") +
        ` - ${acct === "auto" ? "any account" : "on " + acct}`;
      if (btn.dataset.armed !== "1") {
        btn.dataset.armed = "1";
        btn.textContent = "Tap again to queue " + spec.runId;
        $("dlgsummary").textContent = line2;
        return;
      }
      // The real queue lives in the store and the supervisor starts what it can
      // (25 Dec). The old Firestore row was a note nothing ever read.
      const qres = await endpoint({ action: "queueadd", runId: spec.runId, priority: prio,
        deadline: due, want: acct, note: "queued from the board" });
      if (!qres || !qres.ok) {
        if (qres && /Unknown action/i.test(qres.error || "")) {
          // The page reached a supervisor that does not have the queue yet:
          // fall back to the old note rather than pretending it was queued.
          await addDoc(collection(db, "jobs"), {
            name: spec.title || spec.runId, specId: spec.runId,
            needs: `${spec.job || "spec"} - ${kindOf}`, state: "waiting", best: 0,
            note: "spec " + spec.runId, memberId: "", memberName: "",
            updatedMs: Date.now(), createdAt: serverTimestamp(),
            events: [{ ts: new Date().toISOString().slice(0, 16).replace("T", " "),
              text: "Queued as a note only: this supervisor has no queue yet" }]
          });
          alert("This supervisor does not have the queue yet, so it was only recorded as a note. Nothing will start it.");
        } else {
          $("dlgsummary").textContent = "Not queued: " + ((qres && qres.error) || "no answer from the supervisor");
          btn.dataset.armed = "";
          btn.textContent = "Review";
          return;
        }
      } else {
        if (qres.gate && qres.gate.state !== "pass") {
          alert("Queued. Its smoke has not passed (" + qres.gate.why + "), so the supervisor will not start it until it has.");
        }
        refreshQueue();
      }
      btn.dataset.armed = "";
      btn.textContent = "Review";
    }
    $("dialog").hidden = true;
  } catch (err) {
    alert("Could not save: " + (err && err.message ? err.message : err));
  }
});

function setMsg(t, kind) {
  const m = $("ob_msg");
  m.textContent = t;
  m.className = "hint " + (kind || "");
}

// The probe is a real kernel on the member's own account, so it takes a minute
// or two. The page says what is happening while it waits, and a failure is
// retryable: the form stays filled in and the same button starts a fresh probe.
async function waitForProbe() {
  const started = Date.now();
  for (let i = 0; i < 40; i++) {
    let res = null;
    try { res = await endpoint({ action: "probe" }); } catch (e) { res = null; }
    if (res && res.ok) return { ok: true, probe: res.probe || {} };
    const st = (res && res.probe && res.probe.state) || "running";
    if (st === "failed" || st === "none") {
      return { ok: false, error: (res && res.error) || "The probe kernel did not finish." };
    }
    const secs = Math.round((Date.now() - started) / 1000);
    setMsg("Proving this account can run: a small CPU kernel is starting on it and has been going " +
      secs + "s. This usually takes a minute or two.", "");
    await new Promise((r) => setTimeout(r, 6000));
  }
  return { ok: false, error: "The probe did not answer within four minutes." };
}

// One call decides the step. If the endpoint cannot answer, the page keeps the
// plain join form rather than guessing an approval.
async function askJoinStatus() {
  if (!user) return;
  let res = null;
  try { res = await endpoint({ action: "joinstatus" }); } catch (e) { res = null; }
  if (res && res.ok) {
    joinNext = String(res.next || "");
    if (res.rejected) joinNext = "rejected";
  }
  renderAll();
  if (joinNext === "member" && !canSee) { try { await runGate(); } catch (e) {} }
  if (joinNext === "waiting-probe" && !joinPoll) {
    let tries = 0;
    joinPoll = setInterval(async () => {
      tries += 1;
      let r2 = null;
      try { r2 = await endpoint({ action: "joinstatus" }); } catch (e) { r2 = null; }
      if (r2 && r2.ok) {
        joinNext = String(r2.next || "");
        renderAll();
        if (joinNext === "member") { try { await runGate(); } catch (e) {} }
        if (joinNext !== "waiting-probe") { clearInterval(joinPoll); joinPoll = null; }
      }
      if (tries > 40) { clearInterval(joinPoll); joinPoll = null; }
    }, 6000);
  }
}

$("ob_save").addEventListener("click", async () => {
  const name = $("ob_name").value.trim();
  if (!name) { setMsg("Add your name.", "bad"); return; }
  $("ob_save").disabled = true;
  setMsg("Sending your request\u2026", "");
  try {
    const m = meDoc();
    // The row a person may write for themselves: their own, pending, and with
    // no key claimed. Only the owner's Approve makes it an account that can
    // start a run, and only the endpoint ever holds the key.
    const row = {
      name: name,
      email: user.email,
      uid: user.uid,
      tokenOnFile: false,
      pending: true,
      hoursTotal: (m && m.hoursTotal) || 30,
      hoursLeft: (m && m.hoursLeft != null) ? m.hoursLeft : ((m && m.hoursTotal) || 30),
      lane: (m && m.lane) || "free",
      joinedAt: (m && m.joinedAt) || serverTimestamp()
    };
    await setDoc(doc(db, "members", user.uid), row, { merge: true });
    joinNext = "ask-owner";
    renderAll();
    setMsg("Request sent. The owner approves accounts by hand; this page opens on the board as soon as they do.", "");
    askJoinStatus();
  } catch (err) {
    setMsg("Could not send the request: " + (err && err.message ? err.message : err), "bad");
  } finally {
    $("ob_save").disabled = false;
  }
});

// The second step, reachable only once the owner has approved this address.
// The endpoint refuses the key for a caller it has not approved, and that
// refusal is shown as it is rather than blamed on a mistyped key.
$("ob_keysave").addEventListener("click", async () => {
  const kuser = $("ob_user").value.trim();
  const ktok = $("ob_token").value.trim();
  if (!kuser || !ktok) { setMsg("Both the Kaggle username and token are needed.", "bad"); return; }
  $("ob_keysave").disabled = true;
  setMsg("Sending the key to the private store\u2026", "");
  try {
    const res = await endpoint({ action: "kaggle", username: kuser, token: ktok });
    if (!res || !res.ok) {
      const code = String((res && (res.code || res.error)) || "");
      if (/not-approved|not approved/i.test(code)) {
        setMsg("This address is not approved yet, so a key cannot be stored. Nothing was sent to Kaggle and nothing was saved.", "bad");
        joinNext = "ask-owner";
        renderAll();
        return;
      }
      setMsg((res && res.error) || "That did not work. Check the username and token and try again.", "bad");
      return;
    }
    $("ob_token").value = "";
    // The key lives on the endpoint. The board only needs the account name to
    // match this person's row to the runs on that account.
    const m = meDoc();
    await setDoc(doc(db, "members", user.uid), {
      kaggle: kuser,
      keyAt: new Date().toISOString(),
      hoursTotal: (m && m.hoursTotal) || 30,
      hoursLeft: (m && m.hoursLeft != null) ? m.hoursLeft : ((m && m.hoursTotal) || 30)
    }, { merge: true });
    joinNext = "waiting-probe";
    renderAll();
    setMsg("Key saved. Checking that this account can run: a small CPU kernel is starting on it.", "");
    if (joinPoll) { clearInterval(joinPoll); joinPoll = null; }
    askJoinStatus();
  } catch (err) {
    setMsg("Could not save the key: " + (err && err.message ? err.message : err), "bad");
  } finally {
    $("ob_keysave").disabled = false;
  }
});

// The supervisor holds the truth about every run: which account ran which
// session, whether it resumed, and how far it got. The page asks it and writes
// what it learns into the board, so the board shows the runs that actually ran.
// "paused" is a run that stopped between sessions with steps still to do. It is
// neither done nor stalled, and it must not read as either.
// The supervisor's vocabulary, translated into the board's five chips. Both the
// old and the new names are here so a change on its side never blanks a row.
// The page never decides a state of its own: whatever it reports is what shows.
const STATE = { finished: "done", done: "done", died: "stalled", failed: "stalled",
  not_advancing: "stalled", running: "running", starting: "running", paused: "paused",
  waiting: "waiting" };

// A run that says it is running while its session record has not moved for 20
// minutes is not running any more, or it has stopped reporting. Either way the
// row must not read as live without saying how old its news is: that is how a
// session that dies at hour four gets noticed.
const STALE_MIN = 20;
function staleText(j) {
  if (!j || (j.state !== "running" && j.state !== "starting")) return "";
  // On a cached reading older than a quarter of an hour the row's own "no record
  // for N h" sentence is about the cache, not about now, so it is left out.
  if (cacheOnly && lastSyncMs && Date.now() - lastSyncMs > 15 * 60000) return "";
  const ms = Number(j.updatedMs || 0) || Date.parse(j.updatedAt || "") || 0;
  if (!ms) return "";
  const min = Math.round((Date.now() - ms) / 60000);
  if (min < STALE_MIN) return "";
  if (min < 90) return `last update ${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 48) return `last update ${h} h ago`;
  return `last update ${Math.round(h / 24)} d ago`;
}

// A row the reader opened stays open when the list re-renders, and opening one
// is what asks for its charts: the list itself only carries one session record
// per run, so a cold board read does not pay for every run's ledger.
const openRuns = new Set();
async function loadRunDetail(id, force) {
  if (!id || detailPending.has(id)) return;
  if (detailAsked.has(id) && !force) return;
  detailAsked.add(id);
  detailPending.add(id);
  detailFailed.delete(id);
  renderRuns();
  try {
    const res = await withTimeout(endpoint({ action: "run", runId: id }), 12000, "run");
    if (res && res.ok && res.run) liveRuns[id] = Object.assign({}, liveRuns[id] || {}, res.run);
    else detailFailed.set(id, plainError(res && (res.error || (res.__error && res.__error.message))));
  } catch (err) {
    detailFailed.set(id, plainError(err && err.message));
  } finally {
    detailPending.delete(id);
    renderRuns();
  }
}
let failedRuns = [];   // runs whose copy into the store did not acknowledge in 5 s
let lastSyncMs = 0;    // when the board last received a full answer from the supervisor
let prevSyncMs = 0;    // the answer before that: the reading a stale row is still showing
let cacheOnly = false;  // true until a sync lands: what is on screen came from this browser's cache
let rowAt = {};        // run id -> when that row was last written to the store successfully
let dataBuild = "";    // the endpoint build the numbers on this page came from
let detailPending = new Set();   // runs whose own page data is still on its way
let detailFailed = new Map();    // run id -> why its own page did not answer, so the loader never spins forever
// Asking for a run's own page re-renders the list, and putting an open <details>
// back into the page fires its toggle event again. Without this, every render
// asked again and the loader never left the card: the row was always "still
// loading" something that had already been asked for.
let detailAsked = new Set();

// A warning that names runs the reader can see is worse than no warning. What
// the page can honestly say is how old its own picture is: this clears the
// moment a sync lands, because lastSyncMs moves and the next render drops it.
function staleNote() {
  // The freshness line owns this when the page is showing a cached reading.
  if (!lastSyncMs || cacheOnly) return "";
  const mins = Math.floor((Date.now() - lastSyncMs) / 60000);
  if (mins < 2) return "";
  return ` \u00b7 the board last refreshed ${mins} min ago, so these numbers may be behind`;
}
// What the page can honestly say about its own picture: when it arrived, and
// which rows are still showing an older reading because their copy did not
// acknowledge. It never names a run as failed to load while showing it.
// How old the newest run record on screen is. The only clock this header may
// lead with is the data's: a line that says "as of now" over records that have
// not moved in two hours is the one lie a board must never tell.
function dataAgeMin() {
  let newest = 0;
  const take = (t) => { const n = Number(t) || 0; if (n > newest) newest = n; };
  jobs.forEach((j) => { take(j.updatedMs); take(Date.parse(j.updatedAt || "")); });
  Object.keys(liveRuns).forEach((id) => { const r = liveRuns[id] || {}; take(Date.parse(r.updatedAt || "")); });
  if (!newest) return null;
  return Math.max(0, Math.round((Date.now() - newest) / 60000));
}
function ageWords(min) {
  if (min === null || min === undefined) return "age unknown";
  if (min < 2) return "just now";
  if (min < 90) return min + " min ago";
  const h = Math.round(min / 60);
  return h < 48 ? h + " h ago" : Math.round(h / 24) + " d ago";
}
let partialNote = "";
function freshLine() {
  if (!lastSyncMs) return "";
  const asked = clockOf(new Date(lastSyncMs));
  const dmin = dataAgeMin();
  // No successful sync this session: say where the numbers came from and how
  // old they are, instead of letting cached counters pass for live ones.
  if (cacheOnly) {
    return `These numbers are from ${asked}${dmin !== null ? ", newest run record " + ageWords(dmin) : ""} \u00b7 ${partialNote || "the board could not reach the supervisor to refresh them"}`;
  }
  const head = dmin === null
    ? `Asked the supervisor at ${asked}, which has not dated a run yet`
    : `Newest run record ${ageWords(dmin)} \u00b7 asked the supervisor at ${asked}`;
  let tail = "";
  if (failedRuns.length) {
    let oldest = lastSyncMs;
    failedRuns.forEach((id) => { const t = rowAt[id] || prevSyncMs || lastSyncMs; if (t < oldest) oldest = t; });
    tail = ` \u00b7 ${failedRuns.length} run${failedRuns.length > 1 ? "s" : ""} showing a reading from ${clockOf(new Date(oldest))}`;
  }
  const stale = dmin !== null && dmin >= STALE_MIN
    ? ` \u00b7 STALE: nothing has moved for ${dmin < 90 ? dmin + " min" : Math.round(dmin / 60) + " h"}`
    : "";
  return head + tail + stale;
}
function renderFresh() {
  const el = $("fresh");
  if (!el) return;
  let t = freshLine();
  if (!t) {
    // No reading has ever arrived in this browser, so there is no age to quote.
    // Say what is happening instead of leaving five dashes and two Loading
    // boxes with no explanation.
    // The counters and the runs below come from the ledger this browser already
    // holds, so they are filled even when the supervisor is not answering. What
    // is missing is its live numbers, and that is what this line must say.
    t = loadState === "error"
      ? "The supervisor that keeps the live numbers is not answering. The counters and the runs below come from the ledger the board already holds, so they are the record, not the live state."
      : "Reading the supervisor for its live numbers. The counters and the runs below are already here from the ledger the board holds.";
  }
  el.textContent = t;
  el.hidden = !t;
}
function rowOlder(j) {
  if (failedRuns.indexOf(j.id) < 0) return "";
  const t = rowAt[j.id] || prevSyncMs || lastSyncMs;
  return `<span class="older" title="The supervisor answered, but this row's copy into the browser's store did not acknowledge, so it still shows the reading from ${esc(clockOf(new Date(t)))}">older reading \u00b7 ${esc(clockOf(new Date(t)))}</span>`;
}

let syncInFlight = false;

async function syncRuns() {
  // Keeping the board current is not the same question as who may see it. The
  // endpoint refuses a stranger on its own, and a page that has not finished
  // confirming membership must still refresh: otherwise it renders once and
  // then sits there confidently stale.
  if (syncInFlight || !user) return;
  syncInFlight = true;
  try {
    // The whole pass is bounded, not just the fetch: a write that never
    // settles used to leave syncInFlight true for good, and from then on every
    // later sync returned immediately, so a newly dispatched run never reached
    // the board. A pass that overruns is dropped and the next one tries again.
    await Promise.race([
      doSyncRuns(),
      new Promise((r) => setTimeout(r, 30000))
    ]);
  } finally {
    syncInFlight = false;
  }
}

async function doSyncRuns() {
  const res = await withTimeout(endpoint({ action: "runs" }), 45000, "runs");
  if (!res || res.__timeout || res.__error) {
    // A rate-limited or unreachable supervisor is not an empty board: keep what
    // is on screen, mark it as a cached reading, and let the freshness line say
    // how old it is. Only a page with nothing to show becomes an error.
    if (jobs.length || Object.keys(liveRuns).length) {
      cacheOnly = true;
      loadState = "ok";
      renderRuns();
      return;
    }
    if (loadState !== "ok") {
      loadState = "error";
      loadError = plainError("", "The supervisor did not answer within 45 seconds.");
      renderAll();
    }
    return;
  }
  if (!res.ok) {
    if (res.join) return;   // not a member: the gate owns that, not the board
    if (jobs.length || Object.keys(liveRuns).length) {
      cacheOnly = true;
      loadState = "ok";
      renderRuns();
      return;
    }
    if (loadState !== "ok") {
      loadState = "error";
      loadError = plainError(res && res.error);
      renderAll();
    }
    return;
  }
  // An answer that says ok but carries no runs, while this browser already
  // holds some, is a partial read and not an empty board. Twelve runs do not
  // become zero because one request came back thin: keep the last good
  // snapshot, and let the header say which reading is on screen and how old.
  if (!(res.runs || []).length && (jobs.length || Object.keys(liveRuns).length)) {
    partialNote = "the supervisor answered with an empty run list, so this is the last good reading";
    cacheOnly = true;
    loadState = "ok";
    loadError = "";
    renderRuns();
    return;
  }
  partialNote = "";
  applyBoard(res);
  if (res.build) dataBuild = res.build;
  loadState = "ok";
  loadError = "";
  prevSyncMs = lastSyncMs;
  lastSyncMs = Date.now();
  cacheOnly = false;
  renderMembers();
  renderRuns();
  renderStats();
  renderQuota();
  renderSmoke();
  renderQueue();
  renderResume();
  for (const r of res.runs || []) {
    // Whatever the supervisor says the state is, that is what the row shows.
    // The page only translates its vocabulary into the board's chips; it never
    // keeps a state of its own or overrules the supervisor.
    const state = STATE[r.state] || "waiting";
    const sessions = (r.sessions || []).map((x) => ({
      session: x.session, member: x.memberLabel || "", resumed: !!x.resumed,
      step: x.step, state: x.state, at: x.at
    }));
    const bits = [];
    if (r.step != null) bits.push(`step ${Number(r.step).toLocaleString()}`);
    if (sessions.length) bits.push(`${sessions.length} session${sessions.length > 1 ? "s" : ""}`);
    if (r.stepsLost) bits.push(`${Number(r.stepsLost).toLocaleString()} steps redone`);
    try {
      // One write that never acknowledges must not hold the whole pass: the
      // guard that stops overlapping syncs would stay set and every later sync
      // would return immediately, which is how a live run stayed off the board.
      await Promise.race([setDoc(doc(db, "jobs", r.runId), {
        name: r.title || r.runId,
        memberName: r.memberLabel || "",
        memberId: r.memberId || "",
        best: r.best === undefined ? null : r.best,
        state: state,
        step: r.step === undefined ? null : r.step,
        totalSteps: r.totalSteps === undefined ? null : r.totalSteps,
        targetSteps: r.targetSteps === undefined ? null : r.targetSteps,
        stepsLost: r.stepsLost === undefined ? null : r.stepsLost,
        repo: r.repo || "",
        note: bits.join(" \u00b7 "),
        sessions: sessions,
        events: [{ ts: r.updatedAt || "", text: `supervisor: ${r.state}${r.memberLabel ? " on " + r.memberLabel : ""}` }],
        updatedAt: r.updatedAt || "",
        // No time is no time: stamping now made a two-hour-old row read as
        // "just now" in the header, which is the lie this page must not tell.
        updatedMs: Date.parse(r.updatedAt || "") || 0,
        source: "supervisor"
      }, { merge: true }),
        new Promise((_, rej) => setTimeout(() => rej(new Error("the write did not acknowledge in 5 seconds")), 5000))
      ]);
      failedRuns = failedRuns.filter((x) => x !== r.runId);
      rowAt[r.runId] = Date.now();
    } catch (e) {
      // A run the board could not write is named rather than dropped: seven
      // rows that look complete are worse than seven rows and one that says it
      // could not be loaded.
      if (failedRuns.indexOf(r.runId) === -1) failedRuns.push(r.runId);
      console.warn("run write failed", r.runId, e && e.message);
    }
  }
}

// A sign-in that does not complete has to say why on the page: a Google account
// that is new to this browser, blocked by its admin, or challenged for a
// verification step fails here, and an alert is easy to miss.
function signInFailed(err) {
  const code = (err && err.code) || "";
  const msg = (err && err.message) || String(err || "unknown error");
  const el = $("signinerr");
  if (!el) { alert("Sign-in failed: " + msg); return; }
  const hint = IN_APP_BROWSER || /in-app/i.test(code)
    ? "Open the board in Chrome (or Safari) rather than inside WhatsApp or Instagram: Google will not sign you in from an in-app browser."
    : /popup|redirect|cancelled|network|internal|unauthorized/i.test(code + " " + msg)
      ? "If Google asked you to verify it is you, or said this app is blocked for that account, finish that step in the Google tab and try again."
      : "";
  el.hidden = false;
  el.innerHTML = "<b>Sign-in did not complete.</b> " + esc(msg) +
    (code ? " <span class=\"muted\">(" + esc(code) + ")</span>" : "") +
    (hint ? " " + esc(hint) : "");
}

// Google refuses sign-in inside the webview of WhatsApp, Instagram, Facebook and
// friends, and it says so on its own page rather than coming back here. Say it
// up front instead of letting a tap do nothing.
const IN_APP_BROWSER = /(WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Line\/|LinkedInApp|Twitter)/i.test(navigator.userAgent || "");

// Popup first: it fails with a reason the page can show. The full-page redirect
// is the fallback for a blocked popup, and the redirect's own failure - coming
// back with no session, which is silent - is caught by the marker below.
async function doSignIn() {
  const el = $("signinerr");
  if (el) el.hidden = true;
  if (IN_APP_BROWSER) {
    signInFailed({ code: "auth/in-app-browser",
      message: "This is an in-app browser, and Google blocks sign-in inside it." });
    return;
  }
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
    return;
  } catch (err) {
    const code = (err && err.code) || "";
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
      // Chrome blocked the window. Say so, and take the full-page route from
      // here so the visitor is not left with a button that did nothing.
      const box = $("signinerr");
      if (box) {
        box.hidden = false;
        box.innerHTML = "<b>Chrome blocked the Google sign-in window.</b> Allow pop-ups for this site and press " +
          "Sign in again, or press Continue below to sign in on a full page instead.";
        const btn = document.createElement("button");
        btn.className = "btn";
        btn.style.marginLeft = "8px";
        btn.textContent = "Continue";
        btn.addEventListener("click", async () => {
          try { sessionStorage.setItem("td.signin", "redirect"); } catch (e) {}
          try { await signInWithRedirect(auth, provider); } catch (err2) { signInFailed(err2); }
        });
        box.appendChild(btn);
      }
      try { sessionStorage.setItem("td.signin", "redirect"); } catch (e) {}
      return;
    }
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      if (el) {
        el.hidden = false;
        el.innerHTML = "<b>Sign-in was closed before it finished.</b> Press it again and complete the Google step.";
      }
      return;
    }
    signInFailed(err);
  }
}
getRedirectResult(auth).catch(signInFailed);
try {
  if (sessionStorage.getItem("td.signin") === "redirect") {
    sessionStorage.removeItem("td.signin");
    setTimeout(() => {
      if (!user) signInFailed({ code: "auth/redirect-returned-empty",
        message: "Google sent you back to the board, but the sign-in did not complete." });
    }, 2500);
  }
} catch (e) {}
$("signin").addEventListener("click", doSignIn);
$("signin2").addEventListener("click", doSignIn);
$("signout").addEventListener("click", () => signOut(auth));

// One question, asked of the endpoint: is this person on the team? It answers
// only for the owner and for a member whose Kaggle token it verified itself.
// Until it says yes the page subscribes to nothing and renders no board data.
// One answer per sign-in, one request at a time. A second call while the first
// is still out returns the same promise instead of firing another verification
// (the duplicate requests a member saw came from exactly that).
let gatePromise = null;

function settleMembership(force) {
  if (!user) return Promise.resolve();
  if (gatePromise && !force) return gatePromise;
  if (force) gatePromise = null;
  gatePromise = runGate().catch((e) => {
    confirmed = false;
    memberState = "error";
    loadState = "error";
    loadError = plainError(e && e.message);
    renderAll();
  }).then(() => { gatePromise = null; });
  return gatePromise;
}

// The last good supervisor payload, kept on the device. The board opens before
// the supervisor answers (that answer takes about nine seconds), so without this
// a row would show its step and lose its budget until the payload landed. It is
// a cache, not a source of truth: a fresh payload replaces it, and a run that
// disappears from the store disappears from here.
const RUNS_CACHE = "td.runs.v1";
const PAGE_BUILD = (document.querySelector('meta[name="build"]') || {}).content || "";

function saveRunsCache(res) {
  try {
    localStorage.setItem(RUNS_CACHE, JSON.stringify({ at: Date.now(), build: res.build || dataBuild || PAGE_BUILD,
      runs: res.runs || [], quota: res.quota || null, smoke: res.smoke || null, specs: res.specs || [] }));
  } catch (e) {}
}

function loadRunsCache() {
  try {
    const c = JSON.parse(localStorage.getItem(RUNS_CACHE) || "null");
    if (!c || !Array.isArray(c.runs) || !c.runs.length) return false;
    // A payload written by another build is stale by definition: the page has
    // changed since, so its words may no longer be true. Drop it and read fresh.
    if (c.build && PAGE_BUILD && c.build !== PAGE_BUILD) {
      try { localStorage.removeItem(RUNS_CACHE); } catch (e) {}
      return false;
    }
    const fresh = {};
    for (const r of c.runs) fresh[r.runId] = r;
    liveRuns = fresh;
    // The payload's own arrival time is the only honest age the page has when
    // the first sync cannot land.
    lastSyncMs = Number(c.at) || 0;
    cacheOnly = true;
    quota = c.quota || null;
    smokeSpec = c.smoke || null;
    runSpecs = Array.isArray(c.specs) ? c.specs : [];
    return true;
  } catch (e) { return false; }
}

function applyBoard(res) {
  if (!res) return false;
  const fresh = {};
  for (const r of res.runs || []) fresh[r.runId] = r;
  liveRuns = fresh;
  quota = res.quota || null;
  smokeSpec = res.smoke || null;
  runSpecs = Array.isArray(res.specs) ? res.specs : [];
  // The queue and the auto-resume setting arrive with the same snapshot as
  // every other number (25 Dec).
  if (res.queue) queueData = res.queue;
  if (res.resume) resumeData = res.resume;
  saveRunsCache(res);
  return true;
}

async function runGate() {
  confirmed = false;
  memberState = "checking";
  if (loadState !== "ok") { loadState = "loading"; loadError = ""; }
  renderAll();

  // 1. The board's own row, read straight from Firestore: one document, the
  // same rule the run data is gated on, and normally a few hundred milliseconds.
  // A slow supervisor must not be able to hold a member on a spinner.
  const snap = await withTimeout(getDoc(doc(db, "members", user.uid)), 6000, "row");
  let row = null;
  let rowError = "";
  if (snap && snap.__timeout) rowError = "the board's member row did not answer in 6 seconds";
  else if (snap && snap.__error) rowError = "member row unreadable";
  else if (snap && typeof snap.exists === "function" && snap.exists()) row = snap.data();

  if (isOwner() || (row && row.tokenOnFile === true)) {
    confirmed = true;
    memberState = "member";
    loadError = "";
    loadRunsCache();        // what the supervisor said last time, so no row loses its budget
    attach(false);          // no fresh payload yet: the data loads on its own deadline
    renderAll();
    return;
  }

  // 2. No usable row. The verifier is the authority, and it gets one deadline.
  const res = await withTimeout(endpoint({ action: "runs" }), 15000, "verifier");
  if (res && res.ok) {
    confirmed = true;
    memberState = "member";
    loadState = "ok";
    loadError = "";
    applyBoard(res);
    attach(true);           // the payload is already in hand: no second call
  } else if (res && res.join) {
    memberState = "stranger";
    loadState = "idle";
    renderAll();
    if (row && row.pending === true && $("ob_msg")) {
      setMsg("Your account is verified and waiting for the owner to approve it.", "good");
    }
  } else {
    // Nothing could confirm this person either way: no row to read and no
    // answer from the verifier. A first-time visitor must not be left on an
    // error they cannot clear, so this is its own state, with the join form
    // one press away and no claim that they are or are not a member.
    // Every answer that did not confirm this person is the same state: a
    // timeout, no row, or the supervisor answering with an error. A newcomer
    // must never land on a screen whose only way forward is Try again.
    memberState = "unknown";
    loadState = "error";
    loadError = plainError(res && (res.error || (res.__error && res.__error.message)),
      "The supervisor did not answer within 15 seconds.");
    if (rowError) { try { console.warn("[supervisor]", rowError); } catch (e) {} }
  }
  renderAll();
}

// The board's reads are gated on being a member, so a stranger's snapshot is
// refused; that is expected and must not blank the page. attach() is called
// again after a join so the new member sees the board without a reload.
let attached = false;
function attach(hasPayload) {
  if (attached || !user) return;
  attached = true;
  onSnapshot(query(collection(db, "members"), orderBy("name")), (snap) => {
    members = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderAll();
  }, (err) => console.warn("members", err.message));
  if (!hasPayload) syncRuns();
  // The board refreshes while it is open, whatever the membership check is
  // doing. A confirmation that failed is retried here in the background rather
  // than leaving the page frozen with a Try again button nobody pressed.
  // Each refresh costs the supervisor a request out of a small daily
  // allowance, so a tab that nobody is looking at spends nothing: no poll while
  // the tab is hidden or untouched for ten minutes, and a refresh the moment it
  // is used again. The freshness sentence says how old the numbers are, so
  // nothing is hidden by the pause.
  let lastTouch = Date.now();
  const touch = () => { lastTouch = Date.now(); };
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach((ev) =>
    document.addEventListener(ev, touch, { passive: true }));
  const idle = () => document.hidden || Date.now() - lastTouch > 10 * 60000;
  // Three minutes, not one: the supervisor's allowance is about a thousand
  // requests a day at twenty fetches each, and a minute would spend it on a
  // single tab left open. The freshness sentence states the age of the numbers,
  // so the slower refresh hides nothing.
  setInterval(() => {
    if (!user || idle()) return;
    if (memberState === "error") runGate();
    else syncRuns();
  }, 180000);
  // The age in the header has to keep moving while the page sits open, or a
  // reading that is two hours old still says "just now" a minute later.
  setInterval(() => { try { renderFresh(); renderStats(); } catch (e) {} }, 60000);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    touch();
    if (!user) return;
    if (memberState === "error") runGate();
    else syncRuns();
  });
  onSnapshot(collection(db, "jobs"), (snap) => {
    jobs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderStats(); renderRuns();
  }, (err) => console.warn("jobs", err.message));
}

function clearSignInError() {
  const el = $("signinerr");
  if (!el || window.__tdBootFailed) return;
  el.hidden = true;
  el.textContent = "";
}

onAuthStateChanged(auth, (u) => {
  const before = user ? user.uid : null;
  user = u;
  authKnown = true;
  if (u) clearSignInError();
  $("signedout").hidden = !authKnown || !!u;
  $("app").hidden = !u;
  $("signin").hidden = !!u;
  $("signin2") && ($("signin2").hidden = !!u);
  $("signout").hidden = !u;
  $("dot").classList.toggle("live", !!u);
  $("whotext").textContent = u ? (u.email + (isOwner() ? " \u00b7 owner" : "")) : "Signed out";
  document.documentElement.classList.toggle("signedout", !u);
  if ($("membershint")) $("membershint").textContent = "";
  if (u) {
    if (before !== u.uid) {
      attached = false; liveRuns = {}; jobs = []; members = []; loadState = "idle";
      pickInfo = {}; pickErr = {}; startChoice = {}; startOverride = {};
      queueData = null; resumeData = null; queueAsked = false; resumeAsked = false;
    }
    settleMembership(before !== u.uid);
  } else {
    confirmed = false;
    memberState = "idle";
    attached = false;
    loadState = "idle";
    clearSignInError();
  }
  renderAll();
});

// Read the store's run list once the page is up: a run that exists must never be
// invisible on the board just because the supervisor has no row for it.
loadSpecLog();

$("signout").addEventListener("click", async () => {
  try { await signOut(auth); } finally { clearSignInError(); }
});

// Retry and clear-the-search are re-rendered controls, so they are handled once
// here at page level instead of being bound on every render.
document.addEventListener("click", (e) => {
  const r = e.target.closest("[data-retry]");
  if (r) {
    if (r.dataset.retry === "membership") { attached = false; settleMembership(true); }
    else { loadState = "loading"; renderAll(); syncRuns(); }
    return;
  }
  const c = e.target.closest("[data-clear]");
  if (c) { $("search").value = ""; renderRuns(); }
});

// A run has its own address: #run=<id> opens it and scrolls to it, so a run can
// be linked from a message instead of described.
function openHashRun() {
  const m = /(?:^|[#&])run=([^&]+)/.exec(location.hash || "");
  if (!m) {
    // #queue is the address Operations uses for its "Queue a run" button: it
    // opens the same form the board's own button opens, instead of leaving the
    // reader on the board with the form still shut.
    if (/(?:^|[#&])queue(?:$|[&])/.test(location.hash || "") && isOwner()) showDialog("run");
    return;
  }
  const id = decodeURIComponent(m[1]);
  const el = document.querySelector('details.run[data-run="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
  if (!el) return;
  el.open = true;
  openRuns.add(id);
  loadRunDetail(id);
  el.scrollIntoView({ block: "center" });
  el.classList.add("hit");
  setTimeout(() => el.classList.remove("hit"), 2500);
}
window.addEventListener("hashchange", openHashRun);
setTimeout(openHashRun, 1500);

renderAll();

// A tab left open all day keeps running its own copy of this file. The build it
// was served with is on the page; version.json carries the one that is live.
let versionBannerShown = false;
function showVersionBanner(build) {
  if (versionBannerShown || !build) return;
  versionBannerShown = true;
  const el = document.createElement("div");
  el.className = "newver";
  el.setAttribute("role", "status");
  const when = clockOf(new Date(build));
  el.innerHTML = '<span>A new version of the board was deployed' + (when ? " at " + esc(when) : "") +
    '. Reload to get it.</span><button class="btn primary" id="reloadnow">Reload</button>';
  document.body.appendChild(el);
  const b = el.querySelector("#reloadnow");
  if (b) b.onclick = () => location.reload();
}
async function checkVersion() {
  if (!PAGE_BUILD || !navigator.onLine) return;
  try {
    const r = await fetch("./version.json?x=" + Date.now(), { cache: "no-store" });
    if (!r.ok) return;
    const v = await r.json();
    if (v && v.build && v.build !== PAGE_BUILD) showVersionBanner(v.build);
  } catch (e) { /* an unreachable version file must never break the board */ }
}
checkVersion();
setInterval(checkVersion, 300000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkVersion(); });
window.addEventListener("pageshow", (e) => { if (e.persisted) checkVersion(); });

/* ===========================================================================
 * Run intelligence on the page (25 Dec 2026): the start panel with the account
 * picker, the smoke gate in front of every start, the queue, and the setting
 * that decides what happens when a session dies.
 *
 * The rule this section keeps: nothing on it is a number the page invented.
 * Every figure comes from the supervisor's answer (a Kaggle panel reading with
 * the time it was read, the supervisor's own billed hours labelled as the lower
 * bound they are, a measured steps-per-minute from past runs, or the run that
 * is holding the account), and every one of them is shown with where it came
 * from. When something is unknown the page says unknown, and the start button
 * stays where it is.
 * =========================================================================== */

var pickInfo = {};      // runId -> {gate, pick}: the gate and the account case
var pickBusy = {};      // runId -> true while that answer is on its way
var pickErr = {};       // runId -> why it did not arrive
var startChoice = {};   // runId -> the account the owner picked instead
var startOverride = {}; // runId -> true when he chose to start without a pass
var startArmed = {};    // runId -> "1" once the button has been pressed once
var queueData = null;   // the queue as the last supervisor pass left it
var resumeData = null;  // the auto-resume setting and the last attempts
// Asked once per signed-in owner: these were used before they were declared,
// and in a module (strict mode) reading an undeclared name throws, which is
// what left the board stuck on "Checking sign-in..." after the 17:41 deploy.
var queueAsked = false;
var resumeAsked = false;

function gateWord(state) {
  return ({ pass: "passed", fail: "FAILED", running: "running now", stale: "too old",
            missing: "not run", self: "not needed" })[state] || String(state || "unknown");
}

/* The one line that decides whether a start is possible, in his words. */
function gateLineHTML(gate) {
  if (!gate) return "";
  const pass = gate.state === "pass" || gate.state === "self";
  return `<div class="${pass ? "okline" : "warn"}" style="margin:8px 0 4px"><b>Smoke gate: ${esc(gateWord(gate.state))}</b> \u2014 ${esc(gate.why || "")}</div>`;
}

function startPanel(j) {
  const id = j.specId || j.id;
  const info = pickInfo[id] || null;
  const gate = info ? info.gate : null;
  const pick = info ? info.pick : null;
  const rec = pick ? pick.recommended : null;
  const hardFail = !!(gate && gate.state === "fail");
  const target = startChoice[id] || (rec && rec.kaggle) || "";
  let h = `<div class="startbox" style="border:1px solid rgba(128,128,128,.35);border-radius:10px;padding:10px;margin:10px 0">`;
  h += `<div style="font-weight:600;margin-bottom:4px">Start this run</div>`;
  if (pickBusy[id]) h += `<div class="muted">Reading the smoke gate and the accounts\u2026</div>`;
  if (pickErr[id]) {
    h += `<div class="warn">The gate could not be read: ${esc(pickErr[id])}
      <button class="rm" data-pick-retry="${esc(id)}">Try again</button></div>`;
  }
  if (!info && !pickBusy[id] && !pickErr[id]) {
    h += `<div class="muted">Open this run to see the gate and the accounts.
      <button class="rm" data-pick-load="${esc(id)}">Check it now</button></div>`;
  }
  if (gate) h += gateLineHTML(gate);
  if (pick) {
    h += `<div class="hint" style="margin:6px 0 4px">` +
      (rec ? `Suggested account: <b>${esc(rec.kaggle)}</b>` : `<b>No account can take this run right now</b>`) +
      (pick.needH !== null && pick.needH !== undefined
        ? ` \u00b7 this run is about ${esc(String(pick.needH))} h at the measured speed`
        : ` \u00b7 no step target on record, so its length is unknown`) + `</div>`;
    h += (pick.candidates || []).map((c) => {
      const chosen = target === c.kaggle;
      return `<label style="display:block;padding:6px 0;border-top:1px solid rgba(128,128,128,.18)">` +
        `<input type="radio" name="acct-${esc(id)}" data-start-acct="${esc(id)}" value="${esc(c.kaggle)}"` +
        (chosen ? " checked" : "") + (c.eligible ? "" : " disabled") + `> ` +
        `<b>${esc(c.kaggle)}</b>` + (c.eligible ? "" : ` <span class="stale">cannot take it</span>`) +
        `<div class="muted" style="margin-left:20px">${(c.why || []).map((w) => esc(w)).join(" \u00b7 ")}</div>` +
        ((c.blockers || []).length
          ? `<div class="stale" style="margin-left:20px">${c.blockers.map((w) => esc(w)).join(" \u00b7 ")}</div>` : "") +
        `</label>`;
    }).join("");
  }
  if (gate && gate.state !== "pass" && gate.state !== "self") {
    if (hardFail) {
      h += `<div class="stale" style="margin-top:6px">A smoke that failed cannot be overridden. Run the smoke again and let it pass.</div>`;
    } else {
      h += `<label class="hint" style="display:block;margin-top:6px"><input type="checkbox" data-start-override="${esc(id)}"` +
        (startOverride[id] ? " checked" : "") + `> start anyway, without a passing smoke (recorded on the run)</label>`;
    }
  }
  const canStart = !!target && !!gate && !hardFail &&
    (gate.state === "pass" || gate.state === "self" || startOverride[id] === true);
  h += `<div style="margin-top:8px"><button class="btn primary" data-start="${esc(id)}"` +
    (canStart ? "" : " disabled") + `>${startArmed[id] === "1"
      ? "tap again to start on " + esc(target)
      : (target ? "Start on " + esc(target) : "Start")}</button>` +
    (canStart ? "" : `<span class="muted" style="margin-left:8px">${!gate
      ? "the gate has not been read yet"
      : (hardFail ? "the smoke failed" : (target ? "the smoke has not passed" : "no account can take it"))}</span>`) +
    `</div></div>`;
  return h;
}

async function loadPick(runId) {
  if (pickBusy[runId]) return;
  pickBusy[runId] = true;
  pickErr[runId] = "";
  renderRuns();
  try {
    const res = await withTimeout(endpoint({ action: "pick", runId: runId }), 20000, "pick");
    if (!res || !res.ok) {
      pickErr[runId] = (res && res.error) || "the supervisor did not answer";
    } else {
      pickInfo[runId] = { gate: res.gate, pick: res.pick };
    }
  } catch (e) {
    pickErr[runId] = (e && e.message) || String(e);
  } finally {
    pickBusy[runId] = false;
    renderRuns();
  }
}

async function doStart(runId) {
  const info = pickInfo[runId] || null;
  const rec = info && info.pick ? info.pick.recommended : null;
  const target = startChoice[runId] || (rec && rec.kaggle) || "";
  if (!target) { alert("No account is selected."); return; }
  const gate = info ? info.gate : null;
  const bypass = !!(gate && gate.state !== "pass" && gate.state !== "self" && startOverride[runId]);
  startArmed[runId] = "";
  renderRuns();
  const res = await endpoint({ action: "dispatch", runId: runId, memberKaggle: target, gateBypass: bypass });
  if (!res || !res.ok) {
    const why = (res && res.gate && res.gate.why) ? "Smoke gate: " + res.gate.why
      : ((res && res.error) || "no answer from the supervisor");
    alert("Nothing was started. " + why);
    if (res && res.gate) { pickInfo[runId] = { gate: res.gate, pick: info && info.pick }; }
    renderRuns();
    return;
  }
  alert("Started " + runId + " on " + target + " (session " + (res.session || "?") + ")." +
    (res.gateBypassed ? " It was started without a passing smoke, and the dispatch says so." : ""));
  syncRuns();
}

/* ---- the queue ---------------------------------------------------------- */

function renderQueue() {
  const el = $("queuepanel");
  if (!el) return;
  if (!isOwner()) { el.hidden = true; return; }
  el.hidden = false;
  const q = queueData;
  const hint = $("queuehint"), body = $("queuebody");
  if (!hint || !body) return;
  if (!q) {
    hint.textContent = "The supervisor has not sent the queue yet.";
    body.innerHTML = "";
    return;
  }
  const waiting = (q.entries || []).filter((e) => e.state === "waiting");
  const started = (q.entries || []).filter((e) => e.state === "dispatched").slice(-3);
  hint.innerHTML = (waiting.length
      ? `<b>${waiting.length}</b> waiting \u00b7 ` : `Nothing is waiting \u00b7 `) +
    `free accounts: ${(q.freeAccounts || []).length ? q.freeAccounts.map(esc).join(", ") : "none"} \u00b7 ` +
    `long runs (over ${esc(String(q.longRunH))} h): ${esc((q.night || {}).text || "")}` +
    (q.checkedAt ? ` \u00b7 last checked by the supervisor at ${esc(clockOf(q.checkedAt))}` : "");
  if (!waiting.length && !started.length) {
    body.innerHTML = `<div class="muted">Queue a run and it waits here until an account is free, its smoke has passed and, for a long run, the night window is open.</div>`;
    return;
  }
  body.innerHTML = waiting.map((e) => `
    <div class="eventlog" style="padding:6px 0;border-top:1px solid rgba(128,128,128,.18)">
      <b>${esc(String(e.position || ""))}. ${esc(e.title || e.runId)}</b>
      <span class="muted"> \u00b7 ${esc(e.priority || "normal")} priority` +
      (e.deadline ? ` \u00b7 due ${esc(clockOf(e.deadline) || e.deadline)}` : "") +
      (e.want && e.want !== "auto" ? ` \u00b7 asked for ${esc(e.want)}` : ` \u00b7 any account`) +
      (e.gateAtAdd && e.gateAtAdd !== "pass" ? ` \u00b7 smoke at add: ${esc(gateWord(e.gateAtAdd))}` : "") + `</span>` +
      (e.waitingWhy ? `<div class="stale">${esc(e.waitingWhy)}</div>`
                    : `<div class="muted">ready to start on the next supervisor pass</div>`) +
      `<button class="rm" data-queue-cancel="${esc(e.id)}">Cancel</button>
    </div>`).join("") +
    started.map((e) => `<div class="eventlog" style="opacity:.75;padding:4px 0">started <b>${esc(e.title || e.runId)}</b>` +
      ` on ${esc((e.dispatch && e.dispatch.account) || "an account")} at ${esc(clockOf(e.dispatch && e.dispatch.at))}</div>`).join("");
}

/* ---- what happens when a session dies ----------------------------------- */

function renderResume() {
  const el = $("resumepanel");
  if (!el) return;
  if (!isOwner()) { el.hidden = true; return; }
  el.hidden = false;
  const d = resumeData;
  const hint = $("resumehint"), modes = $("resumemodes"), log = $("resumelog");
  if (!hint || !modes || !log) return;
  const mode = (d && d.settings && d.settings.mode) || "suggest";
  const words = {
    off: "Nothing happens on its own. A run that dies stays paused on the board until someone starts it.",
    suggest: "The supervisor says what it would restart and on which account, and waits for you.",
    auto: "The supervisor restarts a run that died with steps left in its plan, on an account that passes the same gate and headroom tests as any start."
  };
  hint.textContent = words[mode] || "";
  modes.innerHTML = [["off", "Off"], ["suggest", "Suggest only"], ["auto", "Restart automatically"]]
    .map(([k, label]) => `<button class="btn${k === mode ? " primary" : ""}" data-resume-mode="${k}">${label}</button>`).join("") +
    (d && d.settings ? `<span class="muted" style="margin-left:8px">up to ${esc(String(d.settings.maxPerDay))} restart(s) per run per day` +
      (d.settings.minQuotaH ? `, and only on an account with at least ${esc(String(d.settings.minQuotaH))} h left` : "") + `</span>` : "");
  const rows = (d && d.log) || [];
  log.innerHTML = rows.length
    ? rows.map((r) => `<div class="eventlog"><span class="ts">${esc(r.lastAtLocal || "")}</span> ${esc(r.runId)} \u00b7 ${esc(r.lastMode || "")} \u00b7 ${esc(r.lastWhy || "")}</div>`).join("")
    : `<div class="muted">No restart has been tried yet.</div>`;
}

async function setResumeMode(mode) {
  const res = await endpoint({ action: "autoresume", set: { mode: mode } });
  if (!res || !res.ok) { alert("Could not save that: " + ((res && res.error) || "no answer")); return; }
  resumeData = { settings: res.settings, log: res.log };
  renderResume();
}

/* ---- one delegated click/key handler for the section -------------------- */

document.addEventListener("click", (e) => {
  const t = e.target;
  if (!t || !t.closest) return;
  const retry = t.closest("[data-pick-retry]");
  if (retry) { loadPick(retry.dataset.pickRetry); return; }
  const load = t.closest("[data-pick-load]");
  if (load) { loadPick(load.dataset.pickLoad); return; }
  const start = t.closest("[data-start]");
  if (start) {
    const id = start.dataset.start;
    if (startArmed[id] === "1") { doStart(id); }
    else {
      startArmed[id] = "1";
      renderRuns();
      setTimeout(() => { if (startArmed[id] === "1") { startArmed[id] = ""; renderRuns(); } }, 6000);
    }
    return;
  }
  const cancel = t.closest("[data-queue-cancel]");
  if (cancel) {
    const id = cancel.dataset.queueCancel;
    if (!confirm("Take this run out of the queue?")) return;
    endpoint({ action: "queuecancel", id: id }).then((res) => {
      if (!res || !res.ok) alert("Could not cancel: " + ((res && res.error) || "no answer"));
      else if (queueData) {
        queueData.entries = (queueData.entries || []).map((x) => x.id === id ? Object.assign({}, x, { state: "canceled" }) : x);
        renderQueue();
      }
    });
    return;
  }
  const mode = t.closest("[data-resume-mode]");
  if (mode) { setResumeMode(mode.dataset.resumeMode); return; }
});

document.addEventListener("change", (e) => {
  const t = e.target;
  if (!t) return;
  if (t.dataset && t.dataset.startAcct) {
    startChoice[t.dataset.startAcct] = t.value;
    startArmed[t.dataset.startAcct] = "";
    renderRuns();
    return;
  }
  if (t.dataset && t.dataset.startOverride) {
    startOverride[t.dataset.startOverride] = t.checked === true;
    startArmed[t.dataset.startOverride] = "";
    renderRuns();
  }
});

/* The gate and the pick for a run are read when its card is opened, not for
 * every row on every poll: each answer costs a smoke read and a quota read. */
document.addEventListener("toggle", (e) => {
  const d = e.target;
  if (!d || d.tagName !== "DETAILS" || !d.dataset || !d.dataset.run) return;
  if (!d.open || !isOwner()) return;
  const id = d.dataset.run;
  if (pickInfo[id] || pickBusy[id]) return;
  loadPick(id);
}, true);

async function refreshQueue() {
  if (!isOwner() || !user) return;
  const res = await withTimeout(endpoint({ action: "queue" }), 25000, "queue");
  if (res && res.ok) { queueData = res; renderQueue(); }
}

async function refreshResume() {
  if (!isOwner() || !user) return;
  const res = await withTimeout(endpoint({ action: "autoresume" }), 20000, "autoresume");
  if (res && res.ok) { resumeData = { settings: res.settings, log: res.log }; renderResume(); }
}

