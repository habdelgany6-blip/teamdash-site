(function () {
  var lang = "en";
  try {
    lang = localStorage.getItem("teamdash-lang") === "ar" ? "ar" : "en";
    var th = localStorage.getItem("teamdash-theme");
    if (th === "light") { document.documentElement.dataset.theme = "light"; document.documentElement.style.colorScheme = "light"; }
  } catch (e) {}
  var btn = document.getElementById("nf-lang");
  function apply(next) {
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-en]").forEach(function (el) { el.textContent = el.dataset[lang]; });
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
      if (event.newValue === "light") { document.documentElement.dataset.theme = "light"; document.documentElement.style.colorScheme = "light"; }
      else { delete document.documentElement.dataset.theme; document.documentElement.style.colorScheme = "dark"; }
    }
  });
  apply(lang);
  var bf=document.getElementById("nf-build"); if(bf){bf.textContent="Build 2026-12-27.74"; fetch("version.json").then(function(r){return r.json();}).then(function(v){if(v&&v.build)bf.textContent="Build "+v.build;}).catch(function(){});}
})();
