/* Personal portfolio interactivity: theme persistence, scroll reveals,
   scroll-spy navigation and accessible client-side form validation. */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "yn-theme";

  /* ---- theme ------------------------------------------------------- */
  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    var toggle = document.getElementById("themeToggle");
    if (toggle) {
      toggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }

  function preferredTheme() {
    var stored = null;
    try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) { stored = null; }
    if (stored === "dark" || stored === "light") { return stored; }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark" : "light";
  }

  applyTheme(preferredTheme());

  var toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) { /* private mode */ }
    });
  }

  /* ---- scroll reveal ----------------------------------------------- */
  var revealTargets = document.querySelectorAll(".section h2, .card, .timeline li");
  Array.prototype.forEach.call(revealTargets, function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.1 });
    Array.prototype.forEach.call(revealTargets, function (el) { observer.observe(el); });
  } else {
    Array.prototype.forEach.call(revealTargets, function (el) { el.classList.add("is-visible"); });
  }

  /* ---- scroll spy --------------------------------------------------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-list a"));
  var sections = links.map(function (link) {
    return document.querySelector(link.getAttribute("href"));
  }).filter(Boolean);

  function setActive() {
    var offset = window.scrollY + 120;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop <= offset) { current = section; }
    });
    links.forEach(function (link) {
      var active = current && link.getAttribute("href") === "#" + current.id;
      if (active) {
        link.setAttribute("aria-current", "true");
        link.style.color = "var(--text)";
      } else {
        link.removeAttribute("aria-current");
        link.style.color = "";
      }
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () { setActive(); ticking = false; });
  }, { passive: true });
  setActive();

  /* ---- footer year -------------------------------------------------- */
  var year = document.getElementById("year");
  if (year) { year.textContent = String(new Date().getFullYear()); }

  /* ---- contact form ------------------------------------------------- */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");

  function validate(field) {
    var value = (field.value || "").trim();
    var ok = true;
    if (field.type === "email") {
      ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    } else {
      ok = value.length >= 2;
    }
    field.setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }

  if (form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll("input, textarea"));
    fields.forEach(function (field) {
      field.addEventListener("blur", function () { validate(field); });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var valid = fields.map(validate).every(Boolean);
      if (!valid) {
        status.textContent = "Please check the highlighted fields.";
        status.style.color = "#d64545";
        return;
      }
      status.textContent = "Thanks — the message passed validation (demo only, nothing was sent).";
      status.style.color = "var(--accent)";
      form.reset();
      fields.forEach(function (field) { field.removeAttribute("aria-invalid"); });
    });
  }
})();
