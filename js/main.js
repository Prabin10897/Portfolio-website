(function () {
  "use strict";
  var root = document.documentElement;
  var header = document.querySelector(".site-header");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme toggle: sunrise / nightfall ---------- */
  var themeBtn = document.getElementById("theme-toggle");
  function setThemeLabel() {
    themeBtn.setAttribute("aria-label", root.classList.contains("dark") ? "Switch to light mode" : "Switch to dark mode");
  }
  function applyTheme(dark) {
    root.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
    setThemeLabel();
  }
  setThemeLabel();

  // Decorative overlay: stars at nightfall, a ray burst at sunrise.
  function playThemeFx(dark, x, y, radius) {
    var fx = document.createElement("div");
    fx.className = "theme-fx";
    fx.setAttribute("aria-hidden", "true");
    if (dark) {
      for (var i = 0; i < 45; i++) {
        var star = document.createElement("span");
        star.className = "fx-star";
        star.style.left = Math.random() * 100 + "%";
        star.style.top = Math.random() * 100 + "%";
        star.style.setProperty("--s", (1 + Math.random() * 2.5).toFixed(1) + "px");
        star.style.animationDelay = (Math.random() * 0.9).toFixed(2) + "s";
        fx.appendChild(star);
      }
      var shooting = document.createElement("span");
      shooting.className = "fx-shooting";
      shooting.style.left = 35 + Math.random() * 45 + "%";
      shooting.style.top = 8 + Math.random() * 25 + "%";
      fx.appendChild(shooting);
    } else {
      var burst = document.createElement("span");
      var size = radius * 2.4;
      burst.className = "fx-sunburst";
      burst.style.left = x + "px";
      burst.style.top = y + "px";
      burst.style.width = burst.style.height = size + "px";
      fx.appendChild(burst);
    }
    document.body.appendChild(fx);
    setTimeout(function () { fx.remove(); }, 2600);
  }

  themeBtn.addEventListener("click", function () {
    var toDark = !root.classList.contains("dark");
    if (reduceMotion) { applyTheme(toDark); return; }

    var rect = themeBtn.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    function update() { applyTheme(toDark); playThemeFx(toDark, x, y, radius); }

    if (!document.startViewTransition) { update(); return; }

    root.classList.add("theme-switching", toDark ? "to-dark" : "to-light");
    var transition = document.startViewTransition(update);
    transition.ready.then(function () {
      var at = " at " + x + "px " + y + "px)";
      var small = "circle(0px" + at, big = "circle(" + radius + "px" + at;
      // Sunrise: the new day spreads out from the toggle.
      // Nightfall: the old day collapses back into it, uncovering the night.
      root.animate(
        { clipPath: toDark ? [big, small] : [small, big] },
        {
          duration: toDark ? 900 : 750,
          easing: toDark ? "cubic-bezier(0.65, 0, 0.35, 1)" : "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
          pseudoElement: toDark ? "::view-transition-old(root)" : "::view-transition-new(root)"
        }
      );
    }).catch(function () {});
    transition.finished.finally(function () {
      root.classList.remove("theme-switching", "to-dark", "to-light");
    });
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("menu-toggle");
  function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", function () {
    setMenu(!header.classList.contains("menu-open"));
  });
  document.querySelectorAll(".mobile-nav a").forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Header background on scroll ---------- */
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 16); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */
  var navLinks = document.querySelectorAll('.nav a, .mobile-nav a');
  var sections = Array.prototype.map.call(document.querySelectorAll(".nav a"), function (a) {
    return document.querySelector(a.getAttribute("href"));
  }).filter(Boolean);
  if ("IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = "#" + entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- Scroll reveal + stat count-up ---------- */
  function countUp(el) {
    var target = parseFloat(el.dataset.count);
    var decimals = parseInt(el.dataset.decimals || "0", 10);
    var suffix = el.dataset.suffix || "";
    if (reduceMotion) return;
    var start = null, duration = 1200;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        entry.target.querySelectorAll("[data-count]").forEach(countUp);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Download resume (print-to-PDF) ---------- */
  document.querySelectorAll("[data-print-resume]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setMenu(false);
      var prev = document.title;
      document.title = "Prabin-Sharma-Thakur-Resume"; // default PDF file name
      window.print();
      document.title = prev;
    });
  });

  /* ---------- Certificate lightbox ---------- */
  var dialog = document.getElementById("lightbox");
  var dialogImg = dialog.querySelector("img");
  document.querySelectorAll("[data-lightbox]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      dialogImg.src = btn.dataset.lightbox;
      if (btn.dataset.alt) dialogImg.alt = btn.dataset.alt;
      if (dialog.showModal) dialog.showModal(); else window.open(btn.dataset.lightbox, "_blank");
    });
  });
  dialog.querySelector(".lightbox-close").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });

  /* ---------- Contact form → opens the visitor's email app ---------- */
  var form = document.getElementById("contact-form");
  var hint = document.getElementById("form-hint");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.name, email = form.elements.email, message = form.elements.message;
    var bad = null;
    [name, email, message].forEach(function (f) {
      var ok = f.value.trim() !== "" && f.checkValidity();
      f.setAttribute("aria-invalid", String(!ok));
      if (!ok && !bad) bad = f;
    });
    if (bad) {
      hint.textContent = bad === email ? "Please enter a valid email address." : "Please fill in every field.";
      hint.className = "form-hint error";
      bad.focus();
      return;
    }
    var subject = "Portfolio enquiry from " + name.value.trim();
    var body = message.value.trim() + "\n\n— " + name.value.trim() + " (" + email.value.trim() + ")";
    window.location.href = "mailto:prabinsharma644@gmail.com?subject=" +
      encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    hint.textContent = "Opening your email app with the message filled in.";
    hint.className = "form-hint";
  });

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
