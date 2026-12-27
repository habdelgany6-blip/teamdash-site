(function () {
  var lang = "en", theme = "dark";
  try {
    lang = localStorage.getItem("teamdash-lang") === "ar" ? "ar" : "en";
    var pref = localStorage.getItem("teamdash-theme"); theme = pref === "light" || (pref === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) ? "light" : "dark"; document.documentElement.dataset.themePref = ["light","dark","auto"].includes(pref) ? pref : "dark";
  } catch (e) {}
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  var isDoctor = location.pathname.endsWith("doctor.html");
  document.title = lang === "ar"
    ? (isDoctor ? "صفحة الدكتور · Teamdash" : "اللوحة · Teamdash")
    : (isDoctor ? "Doctor view · Teamdash" : "Board · Teamdash");
  var box = document.querySelector(".boot-loading");
  if (box && theme === "light") { box.style.background = "#f4f8f5"; box.style.color = "#10241a"; }
  var text = document.querySelector("[data-boot-text]");
  if (text) {
    text.textContent = lang === "ar" ? "جارٍ التحميل…" : "Loading…";
    if (theme === "light") text.style.color = "#4d6a58";
  }
  setTimeout(function () {
    var still = document.querySelector(".boot-loading");
    if (!still) return;
    var msg = lang === "ar" ? "تعذر تحميل التطبيق." : "The app could not load.";
    var retry = lang === "ar" ? "إعادة المحاولة" : "Retry";
    still.innerHTML = "";
    var p = document.createElement("div");
    p.textContent = msg;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = retry;
    btn.style.cssText = "min-height:44px;padding:9px 16px;border-radius:10px;cursor:pointer";
    btn.addEventListener("click", function () { location.reload(); });
    still.appendChild(p);
    still.appendChild(btn);
  }, 20000);
})();
