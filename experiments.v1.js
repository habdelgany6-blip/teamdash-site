/* Experiment log for the team training dashboard.
 *
 * Reads ./log.json, which code/experiments_log.py builds from the store: every
 * run spec, the job config it launched with, the harness's own run.json, and
 * the result the run wrote. Nothing here invents a value: a field no file
 * records is shown as "not recorded" and keeps the reason in its tooltip.
 *
 * Signing in adds live state from the endpoint's `runs` action (same one the
 * board uses). The log itself is readable without signing in.
 */
(function () {
  "use strict";

  var EXEC = "https://script.google.com/macros/s/AKfycbyeDFFy-dilkmLr84eYwLGXm3bsPiBwImy-rHWX2UtjlKfYQf9CwIrmfq51eesCyB8q/exec";
  var firebaseConfig = {
    apiKey: "AIzaSyDPaaNkgLIR7HCWcHmXGGEsFaokOl_VuhM",
    authDomain: "teamdash-934a0.firebaseapp.com",
    projectId: "teamdash-934a0",
    storageBucket: "teamdash-934a0.firebasestorage.app",
    messagingSenderId: "977796914848",
    appId: "1:977796914848:web:668760b1ddef420cc933c5"
  };

  var log = null;          // the built log: fields, groups, runs
  var live = {};           // runId -> row from the endpoint's runs action
  var liveState = "pending"; // "pending" | "ok" | "failed": whether the live read answered
  var picked = [];         // runIds in the comparison, in the order picked
  var filter = "all";
  var showSources = false;   // the "read from" column, on demand
  var syncBusy = false;
  var query = "";
  var user = null;
  var firebaseReady = false;

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s === undefined || s === null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ---------- values ---------- */

  function liveVal(runId, key) {
    var l = live[runId];
    if (!l) return null;
    if (key === "state") return l.state || null;
    if (key === "step") return l.step === undefined ? null : l.step;
    if (key === "sessions") return Array.isArray(l.sessions) ? l.sessions.length : null;
    if (key === "steps_lost") return l.stepsLost === undefined ? null : l.stepsLost;
    if (key === "finished_at") return l.updatedAt || null;
    if (key === "best_top1") return l.bestStep ? l.bestStep.top1 : null;
    if (key === "best_step") return l.bestStep ? l.bestStep.step : null;
    return null;
  }

  // One cell of the log: {v, src} when a file records it, {missing:true} when none does.
  function cell(run, key) {
    var lv = liveVal(run.runId, key);
    if (lv !== null && lv !== undefined) return { v: lv, src: "live, from the endpoint's runs action" };
    var rec = run.values[key];
    return rec ? { v: rec.v, src: rec.src, at: rec.at } : { missing: true };
  }

  // One word for one state, the same one the board uses: a spec the supervisor
  // ignores (a .hold file) has not been dispatched, so it is waiting. Whether it
  // is held is said in the run's own result block, where it explains why.
  function stateOf(run) {
    var c = cell(run, "state");
    if (c.missing) return "waiting";
    // The log's own build recorded "held" for a spec the supervisor ignores.
    // The board calls that state waiting, so this page does too; the run's own
    // result block still says the spec is held and why it cannot start.
    var v = String(c.v);
    return v === "held" ? "waiting" : v;
  }

  // The same four words the board uses, so one state never has two names.
  function stateLabel(state) {
    return (window.stateWord ? window.stateWord(state) : String(state || ""));
  }

  function chipClass(state) {
    var s = String(state || "");
    if (s === "finished" || s === "complete") return "done";
    if (s === "running" || s === "starting") return "running";
    if (s === "died" || s === "failed" || s === "error") return "stalled";
    return "waiting";
  }

  function fmtNum(v) {
    if (typeof v !== "number" || !isFinite(v)) return esc(v);
    if (v === 0) return "0";
    if (Math.abs(v) < 0.001) return v.toExponential(0).replace("e-", "e-");
    return String(Math.round(v * 1e6) / 1e6);
  }

  function fmt(kind, v) {
    if (v === null || v === undefined || v === "") return "";
    if (kind === "pct") return (Number(v) * 100).toFixed(1) + "%";
    if (kind === "int") return Number(v).toLocaleString();
    if (kind === "float") return fmtNum(Number(v));
    if (kind === "list") return Array.isArray(v) ? v.map(function (x) { return esc(x); }).join("<br>") : esc(v);
    return esc(v);
  }

  function fmtText(kind, v) {
    if (kind === "list" && Array.isArray(v)) return v.join(", ");
    if (kind === "pct") return (Number(v) * 100).toFixed(1) + "%";
    if (kind === "int") return Number(v).toLocaleString();
    if (kind === "float") return fmtNum(Number(v));
    return String(v);
  }

  function when(iso) {
    var t = Date.parse(iso);
    if (!t) return iso ? String(iso) : "";
    return new Date(t).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  /* ---------- the run list ---------- */

  function allRuns() {
    var out = (log ? log.runs.slice() : []);
    var known = {};
    out.forEach(function (r) { known[r.runId] = true; });
    Object.keys(live).forEach(function (id) {
      if (known[id]) return;
      // A run that appeared after the log was built: show it, say the config is not recorded yet.
      // A run that appeared after the log was built. Show what the live answer
      // actually carries and leave the rest as not recorded: the config fields come
      // from the store, and the store has not been rebuilt with this run yet.
      var L = live[id] || {};
      var vals = {};
      if (L.state) vals.state = { v: L.state, src: "live, from the endpoint's runs action" };
      if (L.step !== null && L.step !== undefined) vals.step = { v: L.step, src: "live, from the endpoint's runs action" };
      if (L.bestNum !== null && L.bestNum !== undefined && isFinite(Number(L.bestNum))) {
        vals.best_top1 = { v: Number(L.bestNum) / 100, src: "live, from the endpoint's runs action" };
      }
      out.push({ runId: id, title: L.title || id, spec: null, held: false, repo: L.repo || null,
                 created: null, state: L.state || "unknown", values: vals, missing: [], history: [], late: true });
    });
    return out;
  }

  function byId(id) {
    return allRuns().filter(function (r) { return r.runId === id; })[0] || null;
  }

  function isTwoStream(run) {
    var c = cell(run, "job");
    return !c.missing && /ucf_(smoke_)?job\.py$/.test(String(c.v));
  }

  function isProbe(run) {
    // A probe is a run that says so in its own id or title: the GPU steps/min
    // probe, the shard read probe, the notification probe. This filter used to
    // mean "not two-stream", which listed ten runs and called flow, TSN and RGB
    // probes. Everything that is not a probe is a training run.
    return /probe/i.test(String(run.runId || "")) || /probe/i.test(String(run.title || ""));
  }

  function visibleRuns() {
    var q = query.trim().toLowerCase();
    return allRuns().filter(function (r) {
      if (filter === "stream" && !isTwoStream(r)) return false;
      if (filter === "probes" && !isProbe(r)) return false;
      if (filter === "held" && !r.held) return false;
      if (!q) return true;
      var hay = [r.runId, r.title, r.spec, r.repo].join(" ");
      Object.keys(r.values).forEach(function (k) { hay += " " + r.values[k].v; });
      return hay.toLowerCase().indexOf(q) >= 0;
    });
  }

  function summaryLine(run) {
    var best = cell(run, "best_top1");
    var step = cell(run, "step");
    var bits = [];
    if (!best.missing) bits.push("<b>" + fmt("pct", best.v) + "</b> best top-1");
    if (!step.missing) bits.push("step " + Number(step.v).toLocaleString());
    var m = live[run.runId] && live[run.runId].member;
    if (m) bits.push(esc(m));
    if (!bits.length) bits.push("no result recorded");
    return bits.join(" · ");
  }

  function renderRuns() {
    var list = visibleRuns();
    var el = $("runs");
    if (!log) { el.innerHTML = '<div class="empty">Loading the log…</div>'; return; }
    if (!list.length) {
      el.innerHTML = '<div class="empty">Nothing matches that.</div>';
      return;
    }
    el.innerHTML = list.map(function (run) {
      var state = stateOf(run);
      var on = picked.indexOf(run.runId) >= 0;
      var open = "";
      var body = "";
      if (run.late) {
        body = '<div class="body"><div class="resline">This run is on the board but was launched after the log was built, so no config was recorded for it here. Rebuild the log to pick it up.</div></div>';
      } else {
        body = '<div class="body">' + configTable(run) + resultBlock(run) + '</div>';
      }
      return '<details class="run" data-run="' + esc(run.runId) + '"' + open + '>' +
        '<summary class="head">' +
          '<input class="pick" type="checkbox" data-pick="' + esc(run.runId) + '"' + (on ? " checked" : "") +
            (picked.length >= 3 && !on ? " disabled" : "") + ' title="Add to the comparison">' +
          '<span class="name">' + esc(run.title) + '</span>' +
          '<a class="runlink rid" href="#run=' + encodeURIComponent(run.runId) + '" title="A link that opens this run">' +
            esc(run.runId) + '</a>' +
          '<span class="chip ' + chipClass(state) + '">' + esc(stateLabel(state)) + '</span>' +
          // Only say "spec held" when the run really has not started. A spec can be
          // held from dispatch while its session is alive under a human's hand, and
          // then the state above it comes from the run's own history.
          (run.held && String(run.state || "") === "held" ? '<span class="chip waiting" title="The run spec is a .hold file: the supervisor ignores it until it is unheld">spec held</span>' : '') +
          '<span class="grow"></span>' +
          '<span class="num">' + summaryLine(run) + '</span>' +
        '</summary>' + body + '</details>';
    }).join("");
  }

  function configTable(run) {
    var rows = "";
    var group = null;
    (log.fields || []).forEach(function (f) {
      if (f.group === "Result") return;              // the result block below covers these
      var c = cell(run, f.key);
      if (c.missing && !run.held && !isTwoStream(run) && f.group !== "Launch") return;
      if (f.group !== group) {
        group = f.group;
        rows += '<tr class="grp"><td colspan="3">' + esc(group) + '</td></tr>';
      }
      rows += '<tr><td class="lab">' + esc(f.label) + '</td>' +
        '<td class="val">' + (c.missing ? '<span class="na" title="No file in the store records this for this run">not recorded</span>' : fmt(f.kind, c.v)) + '</td>' +
        '<td class="src">' + (c.missing ? "" : esc(c.src) + (c.at ? ' <span class="at">' + esc(c.at) + '</span>' : "")) + '</td></tr>';
    });
    return '<table class="cfg' + (showSources ? "" : " hide-src") + '"><tr><th>Field</th><th>Value</th>' +
      '<th class="src">Read from</th></tr>' + rows + '</table>';
  }

  function resultBlock(run) {
    var g = function (k) { return cell(run, k); };
    var best = g("best_top1"), bstep = g("best_step"), step = g("step"), loss = g("best_val_loss");
    var bits = [];
    if (!best.missing) {
      bits.push("Best validation top-1 <b>" + fmt("pct", best.v) + "</b>" +
        (bstep.missing ? "" : " at step <b>" + Number(bstep.v).toLocaleString() + "</b>") +
        (!loss.missing ? " (val loss " + fmt("float", loss.v) + ")" : "") + ".");
    } else {
      bits.push(run.held
        ? "Not dispatched, so it has no result. Its spec sits at <span class=\"mono\">" + esc(run.spec) + "</span> and the supervisor ignores <span class=\"mono\">.hold</span> files."
        : "No validation metrics were recorded for this run" + (step.missing ? "." : " (it stopped at step " + Number(step.v).toLocaleString() + ")."));
    }
    var meta = [];
    ["state", "step", "sessions", "steps_lost", "exit_code", "finished_at"].forEach(function (k) {
      var c = g(k);
      if (c.missing) return;
      var f = (log.fields || []).filter(function (x) { return x.key === k; })[0] || { label: k, kind: "text" };
      meta.push(esc(f.label) + " " + (k === "finished_at" ? esc(when(c.v)) : fmt(f.kind, c.v)));
    });
    var hist = "";
    if (run.history && run.history.length) {
      hist = '<table class="hist"><tr><th>Epoch</th><th>Step</th><th>Val top-1</th><th>Val loss</th><th>Train loss</th></tr>' +
        run.history.map(function (h) {
          return '<tr><td>' + esc(h.epoch) + '</td><td>' + (h.step == null ? "" : Number(h.step).toLocaleString()) +
            '</td><td>' + (h.val_top1 == null ? "" : (Number(h.val_top1) * 100).toFixed(1) + "%") +
            '</td><td>' + (h.val_loss == null ? "" : fmtNum(Number(h.val_loss))) +
            '</td><td>' + (h.train_loss == null ? "" : fmtNum(Number(h.train_loss))) + '</td></tr>';
        }).join("") + '</table>';
    }
    return '<div class="resline">' + bits.join(" ") + '</div>' +
      (meta.length ? '<div class="resline">' + meta.join(" · ") + '</div>' : "") + hist;
  }

  /* ---------- the comparison ---------- */

  function renderCompare() {
    var el = $("compare");
    var hint = $("cmphint");
    var runs = picked.map(byId).filter(Boolean);
    if (runs.length < 2) {
      el.innerHTML = "";
      // The hint element starts hidden in the page; it has to be unhidden or the
      // Compare box looks empty until two runs are picked.
      hint.hidden = false;
      hint.innerHTML = runs.length === 1
        ? "One run picked. Pick one more (or two more) above to compare."
        : "Pick two or three runs above. Rows where they differ are shaded.";
      return;
    }
    var rows = "", group = null, differ = 0, partial = 0, compared = 0;
    (log.fields || []).forEach(function (f) {
      var cells = runs.map(function (r) { return cell(r, f.key); });
      var present = cells.filter(function (c) { return !c.missing; });
      if (!present.length) return;                       // nothing to compare in this row
      compared++;
      var distinct = {};
      present.forEach(function (c) { distinct[JSON.stringify(c.v)] = 1; });
      var isDiff = Object.keys(distinct).length > 1;
      var isPartial = present.length < cells.length;
      if (isDiff) differ++; else if (isPartial) partial++;
      if (f.group !== group) {
        group = f.group;
        rows += '<tr class="grp"><td colspan="' + (runs.length + 1) + '">' + esc(group) + '</td></tr>';
      }
      rows += '<tr><td class="lab' + (isDiff ? " diff" : "") + '">' + esc(f.label) + '</td>' +
        cells.map(function (c) {
          var cls = "val" + (isDiff ? " diff" : "");
          if (c.missing) return '<td class="' + cls + '"><span class="na" title="No file records this for this run">not recorded</span></td>';
          var body = f.kind === "state"
            ? '<span class="chip ' + chipClass(c.v) + '">' + esc(c.v) + '</span>'
            : (f.key === "finished_at" ? esc(when(c.v)) : fmt(f.kind, c.v));
          var from = c.src + (c.at ? " \u00b7 " + c.at : "");
          return '<td class="' + cls + '" title="Read from ' + esc(from) + '">' + body + '</td>';
        }).join("") + '</tr>';
    });
    var head = '<tr><th class="col">Field</th>' + runs.map(function (r) {
      var s = stateOf(r);
      return '<th class="col">' + esc(r.title) +
        '<span class="rid">' + esc(r.runId) + ' · <span class="chip ' + chipClass(s) + '">' + esc(s) + '</span></span></th>';
    }).join("") + '</tr>';
    var note = '<div class="cmpnote"><b>' + differ + '</b> of ' + compared + ' compared fields differ' +
      (partial ? ', and <b>' + partial + '</b> more are recorded for only some of these runs' : '') + '.</div>';
    hint.hidden = false;
    hint.innerHTML = "Shaded rows are the ones that differ. Hover a value to see the file it was read from.";
    el.innerHTML = '<div class="cmpwrap"><table class="cmp">' + head + rows + '</table></div>' + note;
  }

  /* ---------- page ---------- */

  function renderStrip() {
    var runs = allRuns();
    var finished = runs.filter(function (r) { return stateOf(r) === "finished"; }).length;
    var scored = runs.filter(function (r) { return !cell(r, "best_top1").missing; });
    var best = null;
    scored.forEach(function (r) {
      var v = Number(cell(r, "best_top1").v);
      if (!best || v > best.v) best = { v: v, run: r };
    });
    var scoredLive = runs.filter(function (r) {
      var c = cell(r, "best_top1"); return !c.missing && c.src.indexOf("live") === 0;
    }).length;
    $("strip").innerHTML =
      '<div class="stat"><b>' + runs.length + '</b><span>runs listed</span></div>' +
      '<div class="stat"><b>' + finished + '</b><span>done</span></div>' +
      '<div class="stat"><b>' + scored.length + '</b><span>with a scored result</span></div>' +
      '<div class="stat"><b>' + (best ? fmt("pct", best.v) : "—") + '</b><span>' +
        (best ? (liveState === "ok" ? "best top-1 · " : "best in the record · ") + esc(best.run.runId) : "no result yet") + '</span></div>';
    // Say where the scores come from instead of hanging "live" off a count, which
    // read as a running job.
    window.__dataPaint = Math.round(performance.now());
    var hint = $("striphint");
    if (hint) {
      // When the live read has not answered, this page is the record and only
      // the record. Say so, with the time it was built, instead of letting the
      // numbers read as the current state of the site.
      if (liveState === "failed") {
        hint.hidden = false;
        hint.innerHTML = "The board's live state did not answer, so these numbers are the record built " +
          esc(log ? when(log.generatedAt) : "earlier") +
          ". The record is rebuilt from the store on a schedule; a run that started since the last build is not in it yet.";
      } else if (scoredLive) {
        hint.hidden = false;
        hint.innerHTML = "<b>" + scoredLive + "</b> of those scores came from the endpoint's live state; the rest were recorded when this log was built.";
      } else {
        hint.hidden = true;
        hint.innerHTML = "";
      }
    }
  }

  function renderFoot() {
    if (!log) return;
    $("foot").innerHTML = 'Built ' + esc(when(log.generatedAt)) + ' from <span class="mono">' + esc(log.store) +
      '</span> by <span class="mono">code/experiments_log.py</span>.';
  }

  /* The log is the owner's page. A member who types this URL gets the notice and
     nothing else: no counters, no filters, no comparison, no footer, and no link
     to the owner's other page. Hiding a link is not the same as closing a page. */
  var LOG_OWNER = "habdelgany6@gmail.com";
  var ownerView = false;
  function closeForViewer(u) {
    ownerView = !!u && String(u.email || "").toLowerCase() === LOG_OWNER;
    if (ownerView) return true;
    ["strip", "striphint", "cmppanel", "foot", "runs"].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.hidden = true;
    });
    var s = document.getElementById("search");
    var panel = s && s.closest ? s.closest(".panel") : null;
    if (panel) panel.hidden = true;
    var op = document.getElementById("opslink"); if (op) op.hidden = true;
    var lock = document.getElementById("lockmsg");
    if (lock) {
      lock.hidden = false;
      lock.innerHTML = "<b>The experiment log is the owner's page.</b>" +
        "<div class=\"muted\">" + (u
          ? "Your account is on the board, but the log of every run and its configs is the owner's."
          : "Sign in with the owner's Google account to read it.") +
        "</div><a class=\"btn\" href=\"./index.html\" style=\"margin-top:10px;display:inline-block\">Back to the board</a>";
    }
    return false;
  }

  function render() {
    if (!ownerView) return;
    renderStrip();
    renderRuns();
    renderCompare();
    renderFoot();
  }

  // A run's own address opens it, so a run can be linked instead of described.
  function openHashRun() {
    var m = /(?:^|[#&])run=([^&]+)/.exec(location.hash || "");
    if (!m) return;
    var id = decodeURIComponent(m[1]);
    var el = document.querySelector('details.run[data-run="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ block: "center" });
    el.classList.add("hit");
    setTimeout(function () { el.classList.remove("hit"); }, 2500);
  }

  function syncHash() {
    var h = picked.length ? "#runs=" + picked.join(",") : "";
    if (location.hash !== h) history.replaceState(null, "", h || location.pathname);
  }

  function togglePick(id, on) {
    var i = picked.indexOf(id);
    if (on && i < 0) {
      if (picked.length >= 3) return;
      picked.push(id);
    } else if (!on && i >= 0) {
      picked.splice(i, 1);
    }
    syncHash();
    render();
  }

  // A click on the tick box must not also open or close the run: the summary's
  // own activation is stopped in the capture phase, and the checkbox still does
  // its own job. This is why the box lives in the summary at all.
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains("pick")) e.stopPropagation();
  }, true);

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute("data-pick")) {
      togglePick(t.getAttribute("data-pick"), t.checked);
    }
  });

  $("search").addEventListener("input", function (e) { query = e.target.value; renderRuns(); });

  $("srctoggle").addEventListener("click", function () {
    showSources = !showSources;
    $("srctoggle").setAttribute("aria-pressed", showSources ? "true" : "false");
    $("srctoggle").textContent = showSources ? "Hide where values come from" : "Show where values come from";
    renderRuns();
  });

  function chips() {
    var defs = [["all", "All runs"], ["stream", "Two-stream"], ["probes", "Probes"], ["held", "Waiting"]];
    $("chips").innerHTML = defs.map(function (d) {
      return '<button class="fchip' + (filter === d[0] ? " on" : "") + '" data-filter="' + d[0] + '">' + d[1] + '</button>';
    }).join("");
  }
  $("chips").addEventListener("click", function (e) {
    var t = e.target.closest("[data-filter]");
    if (!t) return;
    filter = t.getAttribute("data-filter");
    chips();
    renderRuns();
  });

  /* ---------- live state (optional) ---------- */

  function setWho(text, on) {
    $("whotext").textContent = text;
    $("dot").className = "dot" + (on ? " live" : "");
  }

  async function syncLive() {
    if (!user || syncBusy) return;
    syncBusy = true;
    try {
      var token = await user.getIdToken();
      // Same deadline as everywhere else: a stalled request must not leave the
      // page waiting on live state it can live without.
      var ctrl = typeof AbortController === "function" ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
      var r = await fetch(EXEC, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ idToken: token, action: "runs" }),
        signal: ctrl ? ctrl.signal : undefined
      });
      if (timer) clearTimeout(timer);
      var res = await r.json();
      if (!res || !res.ok || !Array.isArray(res.runs)) {
        // The rail and the body must agree: both say live state did not answer.
        liveState = "failed";
        setWho("Signed in; live state did not answer", false);
        render();
        return;
      }
      var fresh = {};
      res.runs.forEach(function (row) { fresh[row.runId] = row; });
      live = fresh;
      liveState = "ok";
      setWho("Live: " + (user.email || "signed in"), true);
      render();
    } catch (e) {
      liveState = "failed";
      setWho("Signed in; live state did not answer", false);
      render();
    } finally {
      syncBusy = false;
    }
  }

  async function startLive() {
    var appMod, authMod;
    try {
      appMod = await import("./vendor/firebase-app.js");
      authMod = await import("./vendor/firebase-auth.js");
    } catch (e) {
      setWho("Signed out · live state unavailable", false);
      $("signin").hidden = true;
      return;
    }
    var app = appMod.initializeApp(firebaseConfig);
    var auth = authMod.getAuth(app);
    firebaseReady = true;
    authMod.getRedirectResult(auth).catch(function () {});
    $("signin").addEventListener("click", async function () {
      var provider = new authMod.GoogleAuthProvider();
      try {
        await authMod.signInWithPopup(auth, provider);
      } catch (err) {
        if (err && err.code === "auth/popup-blocked") {
          try { await authMod.signInWithRedirect(auth, provider); return; } catch (e2) { err = e2; }
        }
        setWho("Sign-in failed: " + (err && (err.code || err.message) ? (err.code || err.message) : err), false);
      }
    });
    $("signout").addEventListener("click", function () { authMod.signOut(auth); });
    authMod.onAuthStateChanged(auth, function (u) {
      user = u;
      // The Board link shipped with hidden="hidden" and nothing ever removed it,
      // so the log had no way back. The log itself is the owner's page now.
      var bl = document.getElementById("boardlink"); if (bl) bl.hidden = false;
      var op = document.getElementById("opslink"); if (op) op.hidden = !u;
      $("signin").hidden = !!u;
      $("signout").hidden = !u;
      if (!u) { live = {}; closeForViewer(null); setWho("Not signed in \u00b7 the log is the owner's", false); render(); return; }
      if (!closeForViewer(u)) { setWho("Signed in as " + (u.email || "you") + " \u00b7 the log is the owner's", false); return; }
      setWho("Signed in as " + (u.email || "you") + " · asking for live state", false);
      syncLive();
    });
  }

  /* ---------- start ---------- */

  (async function () {
    chips();
    // Two copies of the same record: the one shipped with this page, and the one
    // the store's builder republishes whenever a run spec changes. Read both and
    // keep whichever was built later, so a run that started after the last site
    // deploy still appears here without anyone rebuilding anything by hand.
    var REMOTE = "https://huggingface.co/datasets/heshamabdelgany/teamdash-public/resolve/main/app/log.json";
    async function getLog(url) {
      try {
        var r = await fetch(url, { cache: "no-store" });
        if (!r || !r.ok) return null;
        var j = await r.json();
        return (j && j.runs) ? j : null;
      } catch (e) { return null; }
    }
    var built = function (o) { return (o && o.generatedAt) || ""; };
    var local = await getLog("./log.json");
    var remote = await getLog(REMOTE + "?x=" + Date.now());
    log = (remote && (!local || built(remote) > built(local))) ? remote : local;
    if (!log) {
      $("runs").innerHTML = '<div class="empty">The log file did not load. Rebuild it with <span class="mono">code/experiments_log.py</span>.</div>';
      return;
    }
    var m = /(?:^|[#&])runs=([^&]+)/.exec(location.hash || "");
    if (m) {
      picked = decodeURIComponent(m[1]).split(",").filter(Boolean).slice(0, 3);
    }
    render();
    openHashRun();
    window.addEventListener("hashchange", openHashRun);
    startLive();
  })();
})();
