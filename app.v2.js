import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc,
  serverTimestamp, query, orderBy
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDPaaNkgLIR7HCWcHmXGGEsFaokOl_VuhM",
  authDomain: "teamdash-934a0.firebaseapp.com",
  projectId: "teamdash-934a0",
  storageBucket: "teamdash-934a0.firebasestorage.app",
  messagingSenderId: "977796914848",
  appId: "1:977796914848:web:668760b1ddef420cc933c5"
};

const OWNER = "habdelgany6@gmail.com";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let members = [];
let jobs = [];
let user = null;
let filter = "all";
let picked = null;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function isOwner() {
  return !!user && (user.email || "").toLowerCase() === OWNER;
}

function fmtHours(n) {
  const v = Number(n || 0);
  return (Math.round(v * 10) / 10).toString();
}

function renderStats() {
  const running = jobs.filter((j) => j.state === "running").length;
  const done = jobs.filter((j) => j.state === "done").length;
  const stalled = jobs.filter((j) => j.state === "stalled").length;
  $("strip").innerHTML = [
    ["Runs", jobs.length],
    ["Running", running],
    ["Done", done],
    ["Stalled", stalled]
  ].map(([label, value]) => `<div class="stat"><b>${value}</b><span>${label}</span></div>`).join("");
}

function renderMembers() {
  const el = $("members");
  if (!members.length) {
    el.innerHTML = `<div class="empty-state"><b>No accounts yet.</b><div class="muted">${
      isOwner() ? "Add the first teammate with Add member." : "The owner adds teammates."
    }</div></div>`;
    return;
  }
  el.innerHTML = members.map((m) => {
    const live = jobs.some((j) => j.state === "running" && j.memberId === m.id);
    const total = Number(m.hoursTotal || 30);
    const left = Number(m.hoursLeft ?? total);
    const pct = Math.max(0, Math.min(100, (left / (total || 1)) * 100));
    return `<button class="member ${live ? "running" : ""} ${picked === m.id ? "picked" : ""}" data-member="${esc(m.id)}">
      <div class="top"><span class="nm">${esc(m.name || "Unnamed")}</span><span class="lane">${live ? "running" : esc(m.lane || "free")}</span></div>
      <div class="quota">${fmtHours(left)}h of ${fmtHours(total)}h left${m.email ? " · " + esc(m.email) : ""}</div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      ${isOwner() ? `<div class="muted rm" style="margin-top:8px;font-size:11px">remove</div>` : ""}
    </button>`;
  }).join("");
}

function visibleJobs() {
  const q = ($("search").value || "").trim().toLowerCase();
  let out = jobs.filter((j) => {
    if (filter !== "all" && j.state !== filter) return false;
    if (picked && j.memberId !== picked) return false;
    if (!q) return true;
    const hay = [j.name, j.memberName, j.note, j.state]
      .concat((j.events || []).map((e) => e.text)).join(" ").toLowerCase();
    return hay.includes(q);
  });
  const sort = $("sort").value;
  out.sort((a, b) => {
    if (sort === "name") return String(a.name || "").localeCompare(String(b.name || ""));
    if (sort === "best") return Number(b.best || 0) - Number(a.best || 0);
    return Number(b.updatedMs || 0) - Number(a.updatedMs || 0);
  });
  return out;
}

function renderRuns() {
  const list = visibleJobs();
  $("count").textContent = `${list.length} of ${jobs.length} runs`;
  const el = $("runs");
  if (!jobs.length) {
    el.innerHTML = `<div class="empty-state"><b>No runs yet.</b><div class="muted">Queue one and it shows up here the moment it starts.</div></div>`;
    return;
  }
  if (!list.length) {
    el.innerHTML = `<div class="empty-state"><b>Nothing matches that.</b><div class="muted">Clear the search or pick another filter.</div></div>`;
    return;
  }
  el.innerHTML = list.map((j) => `
    <details class="run" data-run="${esc(j.id)}">
      <summary class="head">
        <span class="name">${esc(j.name || "Untitled run")}</span>
        <span class="who">${esc(j.memberName || "unassigned")}</span>
        <span class="chip ${esc(j.state || "waiting")}">${esc(j.state || "waiting")}</span>
        <span class="num">${j.best ? Number(j.best).toFixed(2) : ""}</span>
      </summary>
      <div class="body">
        ${j.note ? `<div class="muted" style="margin-bottom:8px">${esc(j.note)}</div>` : ""}
        <div class="events">${(j.events || []).map((e) => `<div class="eventlog"><span class="ts">${esc(e.ts || "")}</span> ${esc(e.text || "")}</div>`).join("") || `<div class="muted">No events recorded yet.</div>`}</div>
      </div>
    </details>`).join("");
}

function renderAll() {
  renderStats();
  renderMembers();
  renderRuns();
  $("opslink").hidden = !isOwner();
  $("addbtn").hidden = !isOwner();
  $("queuebtn").hidden = !isOwner();
}

$("chips").innerHTML = ["all", "running", "waiting", "done", "stalled"]
  .map((s) => `<button class="fchip ${s === "all" ? "on" : ""}" data-filter="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`)
  .join("");

$("chips").addEventListener("click", (e) => {
  const b = e.target.closest("[data-filter]");
  if (!b) return;
  filter = b.dataset.filter;
  [...$("chips").children].forEach((c) => c.classList.toggle("on", c === b));
  renderRuns();
});
$("search").addEventListener("input", renderRuns);
$("sort").addEventListener("change", renderRuns);
$("members").addEventListener("click", async (e) => {
  const card = e.target.closest("[data-member]");
  if (!card) return;
  const id = card.dataset.member;
  if (isOwner() && e.target.classList.contains("rm")) {
    if (e.target.dataset.armed === "1") {
      try {
        await deleteDoc(doc(db, "members", id));
      } catch (err) {
        alert("Could not remove: " + (err && err.message ? err.message : err));
      }
      return;
    }
    e.target.dataset.armed = "1";
    e.target.textContent = "tap again to remove";
    setTimeout(() => { e.target.dataset.armed = ""; e.target.textContent = "remove"; }, 4000);
    return;
  }
  picked = picked === id ? null : id;
  renderMembers();
  renderRuns();
});

function showDialog(kind) {
  const d = $("dialog");
  d.hidden = false;
  d.dataset.kind = kind;
  if (kind === "member") {
    $("dlgtitle").textContent = "Add member";
    $("dlghint").textContent = "They can take runs once they sign in with this email.";
    $("dlgfields").innerHTML = `
      <input class="search" id="f_name" placeholder="Name">
      <input class="search" id="f_email" placeholder="Email (their Google account)">
      <input class="search" id="f_hours" placeholder="Weekly GPU hours" value="30" style="flex:0 0 160px">`;
  } else {
    $("dlgtitle").textContent = "Queue a run";
    $("dlghint").textContent = "It goes to whichever account has quota when the supervisor ticks.";
    $("dlgfields").innerHTML = `
      <input class="search" id="f_job" placeholder="Run name">
      <input class="search" id="f_needs" placeholder="What it needs, e.g. 1 GPU, 3 h">`;
  }
  d.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

$("addbtn").addEventListener("click", () => showDialog("member"));
$("queuebtn").addEventListener("click", () => showDialog("run"));
$("dlgcancel").addEventListener("click", () => { $("dialog").hidden = true; });
$("dlgsave").addEventListener("click", async () => {
  const kind = $("dialog").dataset.kind;
  try {
    if (kind === "member") {
      const name = $("f_name").value.trim();
      const email = $("f_email").value.trim();
      const hours = Number($("f_hours").value || 30);
      if (!name) return alert("Give them a name.");
      await addDoc(collection(db, "members"), {
        name, email, hoursTotal: hours, hoursLeft: hours, lane: "free", createdAt: serverTimestamp()
      });
    } else {
      const name = $("f_job").value.trim();
      const needs = $("f_needs").value.trim();
      if (!name) return alert("Give the run a name.");
      await addDoc(collection(db, "jobs"), {
        name, needs, state: "waiting", best: 0, note: "", memberId: "", memberName: "",
        updatedMs: Date.now(), createdAt: serverTimestamp(),
        events: [{ ts: new Date().toISOString().slice(0, 16).replace("T", " "), text: "Queued by the owner" }]
      });
    }
    $("dialog").hidden = true;
  } catch (err) {
    alert("Could not save: " + (err && err.message ? err.message : err));
  }
});

function doSignIn() {
  signInWithRedirect(auth, new GoogleAuthProvider()).catch((err) => alert("Sign-in failed: " + err.message));
}
getRedirectResult(auth).catch((err) => alert("Sign-in failed: " + err.message));
$("signin").addEventListener("click", doSignIn);
$("signin2").addEventListener("click", doSignIn);
$("signout").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, (u) => {
  user = u;
  $("signedout").hidden = !!u;
  $("app").hidden = !u;
  $("signin").hidden = !!u;
  $("signin2") && ($("signin2").hidden = !!u);
  $("signout").hidden = !u;
  $("dot").classList.toggle("live", !!u);
  $("whotext").textContent = u ? (u.email + (isOwner() ? " · owner" : "")) : "Signed out";
  $("membershint").textContent = isOwner()
    ? "Who can take a run right now. Click a card to filter the runs."
    : "Who can take a run right now.";
  if (u) {
    onSnapshot(query(collection(db, "members"), orderBy("name")), (snap) => {
      members = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderMembers();
    }, (err) => console.warn("members", err.message));
    onSnapshot(collection(db, "jobs"), (snap) => {
      jobs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderStats(); renderRuns();
    }, (err) => console.warn("jobs", err.message));
  }
  renderAll();
});

renderAll();
