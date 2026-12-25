import { initializeApp } from "./vendor/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged
} from "./vendor/firebase-auth.js";
import { getFirestore, doc, getDoc } from "./vendor/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDPaaNkgLIR7HCWcHmXGGEsFaokOl_VuhM",
  authDomain: "teamdash-934a0.firebaseapp.com",
  projectId: "teamdash-934a0",
  storageBucket: "teamdash-934a0.firebasestorage.app",
  messagingSenderId: "977796914848",
  appId: "1:977796914848:web:668760b1ddef420cc933c5"
};
const EXEC = "https://script.google.com/macros/s/AKfycbyeDFFy-dilkmLr84eYwLGXm3bsPiBwImy-rHWX2UtjlKfYQf9CwIrmfq51eesCyB8q/exec";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let user = null;
let authKnown = false;  // no signed-out state is drawn before Firebase answers
let displayName = "";   // the name the board shows for this person
let busy = false;
let turns = [];        // {q, a} pairs kept for follow-ups
let build = "";

function clock(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Every call carries a deadline. Without one a stalled request leaves the
// bubble on "Thinking..." forever: no error, no retry, no way forward. That is
// worse than a plain failure, because it looks like work is still happening.
const CALL_TIMEOUT_MS = 15000;
async function endpoint(payload) {
  const body = Object.assign({}, payload);
  if (user) body.idToken = await user.getIdToken();
  const ctrl = typeof AbortController === "function" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), CALL_TIMEOUT_MS) : null;
  let r;
  try {
    r = await fetch(EXEC, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    });
  } catch (e) {
    if (timer) clearTimeout(timer);
    return { ok: false, timeout: true,
      error: "The board did not answer within " + Math.round(CALL_TIMEOUT_MS / 1000) +
             " seconds, so this question was not answered. It is the board that is not answering, not your question." };
  }
  if (timer) clearTimeout(timer);
  try { return await r.json(); }
  catch (e) { return { ok: false, error: "The endpoint did not answer cleanly. Try again." }; }
}

function addMsg(kind, who, text, src) {
  const hello = document.querySelector(".hello");
  if (hello) hello.remove();
  const eh = $("emptyhint");
  if (eh) eh.hidden = true;
  const el = document.createElement("div");
  el.className = "msg " + kind;
  el.innerHTML = '<div class="who">' + esc(who) + '</div>' +
    '<div class="body">' + esc(text) + '</div>' +
    (src ? '<div class="src">' + esc(src) + '</div>' : '');
  $("log").appendChild(el);
  el.scrollIntoView({ block: "end", behavior: "smooth" });
  return el;
}

function setBusy(on) {
  busy = on;
  $("send").disabled = on;
  $("q").disabled = on;
  $("hint").textContent = on ? "Reading the board and thinking…" : "Enter sends, Shift+Enter adds a line.";
}

function showNeedKey(text) {
  $("needkey").hidden = false;
  $("needkeytext").textContent = text || "";
}

async function ask(q) {
  if (!isOwner()) return;
  if (busy) return;
  q = String(q || "").trim();
  if (!q) return;
  if (!authKnown) { addMsg("err", "Board", "Still checking whether this browser is signed in. One moment, then ask again.", ""); return; }
  if (!user) { addMsg("err", "Board", "Sign in with Google first: the chat reads the same board you do.", ""); return; }
  $("q").value = "";
  addMsg("me", displayName || user.displayName || user.email || "You", q, "");
  const pending = addMsg("bot pending", "Ask the board", "Thinking…", "");
  setBusy(true);

  const res = await endpoint({ action: "chat", q: q, history: turns.slice(-4) });
  pending.remove();
  setBusy(false);

  if (res && res.ok) {
    const n = res.grounded || {};
    const src = "From the board: " + (n.runs || 0) + " runs, " + (n.logRuns || 0) +
      " in the experiment log, quota as measured · " + clock(n.at);
    addMsg("bot", "Ask the board", res.answer, src);
    turns.push({ q: q, a: String(res.answer || "").slice(0, 800) });
    if (res.build) { build = res.build; paintFoot(); }
    return;
  }

  if (res && res.needKey) {
    showNeedKey(plainError(res.error, ""));
    addMsg("err", "Ask the board", res.error || "The chat needs a key before it can answer.", "");
    return;
  }
  // One plain sentence for a supervisor failure, on this page too: the raw
  // exception goes to the console, never into the bubble.
  const el = addMsg("err", "Ask the board", plainError(res && res.error, "No answer came back. Try again."), "");
  if (res && res.timeout) {
    const again = document.createElement("button");
    again.className = "btn mini";
    again.textContent = "Try again";
    again.onclick = () => { el.remove(); ask(q); };
    el.querySelector(".body").appendChild(document.createElement("br"));
    el.querySelector(".body").appendChild(again);
  }
}

function paintFoot() {
  // No build stamp here: it reads as leftover debug output on a page people show
  // to other people. The build marker still comes back from the version action.
  $("foot").textContent = "Answers are built from the board's own data and can be wrong about details; " +
    "the board and the experiment log are the record.";
}

// Same owner test as the board. The chat, the experiment log and Operations are
// the owner's pages: a member's rail is the board, the theme and sign out, and a
// member who reaches one of these pages by its address gets a notice and a way
// back, never an empty page and never the tools.
const OWNER = "owner@example.invalid";
function isOwner() { return !!user && String(user.email || "").toLowerCase() === OWNER; }

// Closing a page is not hiding its link: hide every part of it and put one
// sentence and a way back in their place.
function closeForViewer(u) {
  if (isOwner()) return true;
  ["rule", "log", "composer", "emptyhint", "needkey", "foot"].forEach((id) => {
    const el = $(id); if (el) el.hidden = true;
  });
  document.querySelectorAll(".panel").forEach((el) => {
    if (el.id !== "lockmsg") el.hidden = true;
  });
  const lock = $("lockmsg");
  if (lock) {
    lock.hidden = false;
    lock.innerHTML = "<b>The board's chat is the owner's page.</b>" +
      '<div class="muted">' + (u
        ? "Your account is on the board. The chat that reads the runs is the owner's."
        : "Sign in with the owner's Google account to use it.") +
      '</div><a class="btn" href="./index.html" style="margin-top:10px;display:inline-block">Back to the board</a>';
  }
  return false;
}
function paintRail() {
  const ex = $("explink"), op = $("opslink");
  if (ex) ex.hidden = !isOwner();
  if (op) op.hidden = !isOwner();
}

function paintAuth() {
  if (!authKnown) {
    $("whotext").textContent = "Checking sign-in\u2026";
    $("dot").classList.remove("on");
    $("signin").hidden = true;
    $("signout").hidden = true;
    return;
  }
  if (user) {
    $("whotext").textContent = displayName || user.displayName || user.email || "Signed in";
    $("dot").classList.add("on");
    $("signin").hidden = true;
    $("signout").hidden = false;
    paintRail();
    closeForViewer(user);
  } else {
    $("whotext").textContent = "Signed out";
    $("dot").classList.remove("on");
    $("signin").hidden = false;
    $("signout").hidden = true;
    paintRail();
  }
}

$("signin").addEventListener("click", async () => {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    if ((e && e.code) === "auth/popup-blocked") {
      try { await signInWithRedirect(auth, provider); return; } catch (e2) { e = e2; }
    }
    addMsg("err", "Board", "Sign-in did not start: " + (e && (e.code || e.message) ? (e.code || e.message) : e), "");
  }
});
$("signout").addEventListener("click", () => signOut(auth));

$("composer").addEventListener("submit", (e) => {
  e.preventDefault();
  ask($("q").value);
});

$("q").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    ask($("q").value);
  }
});

$("examples").addEventListener("click", (e) => {
  const b = e.target.closest("button.chip");
  if (b) ask(b.textContent);
});

// The board calls a person by the name on their member row, so the chat does
// the same instead of showing the Google account's own display name.
async function boardName(u) {
  if (!u) return "";
  try {
    const snap = await getDoc(doc(db, "members", u.uid));
    if (snap.exists() && snap.data().name) return String(snap.data().name);
  } catch (e) {}
  return "";
}

onAuthStateChanged(auth, async (u) => {
  user = u;
  authKnown = true;
  paintAuth();
  displayName = u ? await boardName(u) : "";
  paintAuth();
});

getRedirectResult(auth).catch(() => {});
paintAuth();
paintFoot();

// Show the live build marker on load. A version call needs no sign-in and
// spends nothing.
endpoint({ action: "version" }).then((v) => {
  if (v && v.build) { build = v.build; paintFoot(); }
}).catch(() => {});
