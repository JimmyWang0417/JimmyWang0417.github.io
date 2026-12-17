(function () {
  var STORAGE_KEY = "jw-homepage-lang";
  var dict = window.SITE_I18N;
  var root = document.documentElement;

  function resolveLang() {
    var query = new URLSearchParams(location.search).get("lang");
    if (query === "en" || query === "zh") return query;
    try {
      if (localStorage.getItem(STORAGE_KEY) === "zh") return "zh";
    } catch (_) {}
    return "en";
  }

  function applyLang(lang) {
    var strings = dict[lang];
    root.lang = lang === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = strings[el.dataset.i18n];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = strings[el.dataset.i18nHtml];
    });
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.dataset.lang === lang);
    });
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}
  }

  function setupControls() {
    var theme = document.querySelector(".theme-toggle");
    theme.setAttribute("aria-pressed", root.dataset.theme === "dark");
    theme.addEventListener("click", function () {
      var dark = root.dataset.theme !== "dark";
      root.dataset.theme = dark ? "dark" : "light";
      theme.setAttribute("aria-pressed", dark);
      try { localStorage.setItem("jw-homepage-theme", root.dataset.theme); } catch (_) {}
    });

    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lang = btn.dataset.lang;
        if (lang === root.lang.slice(0, 2)) return;
        var section = document.querySelector(".nav [aria-current]").hash;
        var target = document.querySelector(section);
        var offset = target.getBoundingClientRect().top;
        applyLang(lang);
        // Keep the current section in view when translated paragraphs reflow.
        window.scrollBy({ top: target.getBoundingClientRect().top - offset, behavior: "instant" });
        if (!btn.offsetWidth) document.querySelector('[data-lang][aria-pressed="false"]').focus();
        var url = new URL(location.href);
        if (url.searchParams.has("lang")) {
          url.searchParams.set("lang", lang);
          history.replaceState(null, "", url);
        }
      });
    });
  }

  function setupMenu() {
    var menuButton = document.querySelector(".menu-toggle");
    var sidebar = document.querySelector(".sidebar");
    function close() { menuButton.setAttribute("aria-expanded", "false"); }
    menuButton.addEventListener("click", function () {
      menuButton.setAttribute("aria-expanded", menuButton.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("click", function (event) {
      if (!sidebar.contains(event.target) || event.target.closest("a")) close();
    });
    document.addEventListener("focusin", function (event) {
      if (!sidebar.contains(event.target)) close();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
        close();
        menuButton.focus();
      }
    });
    window.matchMedia("(max-width: 860px)").addEventListener("change", close);
  }

  function setupActiveNav() {
    var sections = document.querySelectorAll("main [data-section]");
    var links = document.querySelectorAll(".nav a");
    var current;
    function update() {
      var active = sections[0];
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.28) active = section;
      });
      // The short Links section cannot scroll all the way to the top.
      if (window.scrollY + window.innerHeight >= root.scrollHeight - 2) {
        active = sections[sections.length - 1];
      }
      if (active === current) return;
      current = active;
      links.forEach(function (link) {
        if (link.hash === "#" + active.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    new ResizeObserver(update).observe(document.querySelector("main"));
    update();
  }

  applyLang(resolveLang());
  setupControls();
  setupMenu();
  setupActiveNav();
})();
