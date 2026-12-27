(function () {
  var lang = "en";
  var BUILD = "2026-12-27.83";
  try {
    lang = localStorage.getItem("teamdash-lang") === "ar" ? "ar" : "en";
    var th = localStorage.getItem("teamdash-theme");
    if (th === "light" || (th === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches)) { document.documentElement.dataset.theme = "light"; document.documentElement.style.colorScheme = "light"; }
  } catch (e) {}
  var btn = document.getElementById("nf-lang");
  var bf = document.getElementById("nf-build");
  var published = "";
  function buildText() {
    var label = lang === "ar" ? "الإصدار" : "Build";
    var text = label + " " + BUILD;
    if (published && published !== BUILD) {
      text += lang === "ar" ? " · المنشور " + published : " · published " + published;
    }
    return text;
  }
  function apply(next) {
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = lang === "ar" ? "404 · غير موجود · Teamdash" : "404 · Not found · Teamdash";
    document.querySelectorAll("[data-en]").forEach(function (el) { el.textContent = el.dataset[lang]; });
    if (bf) bf.textContent = buildText();
    if (btn) {
      btn.textContent = lang === "en" ? "عربي" : "EN";
      btn.lang = lang === "en" ? "ar" : "en";
      btn.setAttribute("aria-label", lang === "en" ? "Switch to Arabic" : "Switch to English");
    }
  }
  if (btn) btn.addEventListener("click", function () {
    apply(lang === "en" ? "ar" : "en");
    try { localStorage.setItem("teamdash-lang", lang); } catch (e) {}
  });
  window.addEventListener("storage", function (event) {
    if (event.key === "teamdash-lang" && (event.newValue === "ar" || event.newValue === "en")) apply(event.newValue);
    if (event.key === "teamdash-theme") {
      if (event.newValue === "light" || (event.newValue === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches)) { document.documentElement.dataset.theme = "light"; document.documentElement.style.colorScheme = "light"; }
      else { delete document.documentElement.dataset.theme; document.documentElement.style.colorScheme = "dark"; }
    }
  });
  apply(lang);
  fetch("/version.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (v) {
    if (v && v.build) { published = String(v.build); if (bf) bf.textContent = buildText(); }
  }).catch(function () {});
})();
