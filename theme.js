/* One theme for every page. The operating system's preference decides until the
   visitor picks one; after that their choice wins, on every page and every
   visit. Loaded before the page paints so there is no flash. */
(function () {
  document.documentElement.classList.add("hasmenu");
  var KEY = "td.theme";
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function system() {
    try { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
    catch (e) { return "light"; }
  }
  function apply(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    var b = document.getElementById("themetoggle");
    if (b) b.textContent = mode === "dark" ? "Light mode" : "Dark mode";
  }
  window.tdTheme = {
    get: function () { return stored() || system(); },
    set: function (mode) { try { localStorage.setItem(KEY, mode); } catch (e) {} apply(mode); },
    toggle: function () { window.tdTheme.set(window.tdTheme.get() === "dark" ? "light" : "dark"); }
  };
  apply(window.tdTheme.get());
  document.addEventListener("DOMContentLoaded", function () {
    apply(window.tdTheme.get());
    var b = document.getElementById("themetoggle");
    if (b) b.addEventListener("click", function (e) { e.preventDefault(); window.tdTheme.toggle(); });
    var mb = document.getElementById("menubtn"), rail = document.querySelector("header.rail");
    if (mb && rail) mb.addEventListener("click", function (e) {
      e.preventDefault();
      var open = rail.classList.toggle("open");
      mb.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
})();

/* One plain sentence for a supervisor failure, on every page. The supervisor's
   own exception text arrives in Arabic one minute and English the next, with
   "urlfetch" in the middle, and it tells a reader nothing they can act on. It
   goes to the console and never to the screen. A message that is already a
   sentence written for a person is passed through unchanged. */
/* One state, one word, on every page. The board, Operations and the log all call
   this, so a state never has two names; a phase label the supervisor sends is
   used as it stands, because that is its own word for the state. */
window.stateWord = function (state) {
  var v = String(state || "").trim().toLowerCase();
  if (!v) return "Waiting";
  if (v === "done" || v === "finished" || v === "complete" || v === "completed") return "Done";
  if (v === "running" || v === "starting" || v === "queued running") return "Running";
  if (v === "stalled" || v === "not_advancing" || v === "not advancing") return "Stalled";
  if (v === "failed" || v === "error" || v === "died") return "Failed";
  if (v === "paused" || v === "stopped") return "Paused";
  if (v === "waiting" || v === "held" || v === "not started" || v === "not_started") return "Waiting";
  return String(state);
};

window.plainError = function (raw, fallback) {
  var t = String(raw || "");
  var plain = fallback || "The board could not reach the supervisor. Try again in a minute.";
  if (!t) return plain;
  var rawish = /urlfetch|too many times|\u062a\u0645 \u062a\u0641\u0639\u064a\u0644|^Endpoint error|Exception:|failed to fetch|networkerror|load failed|network request failed|^TypeError/i.test(t);
  if (!rawish) return t;
  try { console.warn("[supervisor]", t); } catch (e) {}
  if (/urlfetch|too many times|quota|\u062a\u0645 \u062a\u0641\u0639\u064a\u0644/i.test(t)) {
    return "The board could not reach the supervisor. It is out of its daily Google quota and resets tomorrow morning.";
  }
  if (/failed to fetch|networkerror|load failed|network request failed|^TypeError/i.test(t)) {
    return "The board could not reach the supervisor. Check the connection and try again.";
  }
  return "The board could not reach the supervisor. Try again in a minute.";
};
