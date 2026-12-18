/* Frontier Engineers — site behaviour. No cookies, no analytics, no third-party scripts. */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Year ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- Header state ---- */
  var header = document.querySelector(".site-header");
  if (header) {
    var setH = function () { document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px"); };
    setH();
    window.addEventListener("resize", setH);
    var forceSolid = header.hasAttribute("data-solid");
    var onScroll = function () { header.classList.toggle("is-solid", forceSolid || window.scrollY > 40); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---- Mobile nav ---- */
  var nav = document.getElementById("site-nav");
  var toggle = document.querySelector(".nav-toggle");
  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) { var first = nav.querySelector("a, button"); if (first) first.focus(); } else { toggle.focus(); }
  }
  if (toggle) toggle.addEventListener("click", function () { setNav(!nav.classList.contains("is-open")); });
  if (nav) {
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") || e.target.closest(".nav-close")) {
        if (nav.classList.contains("is-open")) setNav(false);
      }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) setNav(false); });
  }

  /* ---- Hero video (pause control required by WCAG 2.2.2) ---- */
  var video = document.querySelector(".hero-video");
  var vBtn = document.querySelector(".video-toggle");
  if (video) {
    var src = window.matchMedia("(max-width: 760px)").matches ? video.dataset.srcSm : video.dataset.src;
    var userPaused = false;
    function setBtn(playing) {
      if (!vBtn) return;
      vBtn.setAttribute("aria-pressed", String(!playing));
      vBtn.querySelector(".vt-label").textContent = playing ? "Pause video" : "Play video";
      vBtn.querySelector(".vt-pause").style.display = playing ? "" : "none";
      vBtn.querySelector(".vt-play").style.display = playing ? "none" : "";
    }
    video.src = src;
    // Keep the button in sync with the real state of the video.
    video.addEventListener("play", function () { setBtn(true); });
    video.addEventListener("pause", function () { setBtn(false); });
    setBtn(false);
    if (!reduceMotion) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    if (vBtn) vBtn.addEventListener("click", function () {
      if (video.paused) { userPaused = false; video.play().catch(function () {}); }
      else { userPaused = true; video.pause(); }
    });
    // Save battery/bandwidth: pause when hero is off-screen.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { if (!userPaused && !reduceMotion) video.play().catch(function () {}); }
          else video.pause();
        });
      }, { threshold: 0.05 }).observe(video);
    }
  }

  /* ---- Reveal on scroll ----
     Content fades in as it scrolls into view. Anything already on screen is shown
     immediately, and several fallbacks make sure nothing can stay invisible
     (some mobile browsers skip the visibility callback after a refresh or "back"). */
  var reveals = [].slice.call(document.querySelectorAll(".reveal"));
  function showInView() {
    var limit = window.innerHeight || document.documentElement.clientHeight;
    reveals.forEach(function (el) {
      if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < limit) el.classList.add("is-in");
    });
  }
  function showAll() { reveals.forEach(function (el) { el.classList.add("is-in"); }); }
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0 });
    reveals.forEach(function (el) { io.observe(el); });
    showInView();
    window.addEventListener("load", showInView);
    window.addEventListener("scroll", showInView, { passive: true });
    window.addEventListener("resize", showInView);
    window.addEventListener("pageshow", showInView);
    setTimeout(showInView, 400);
  } else {
    showAll();
  }

  /* ---- Contact dialog ---- */
  var dialog = document.getElementById("contact-dialog");
  var lastFocus = null;
  document.querySelectorAll("[data-open-contact]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      if (!dialog || typeof dialog.showModal !== "function") return; // falls back to #contact anchor
      e.preventDefault();
      lastFocus = document.activeElement;
      var svc = btn.getAttribute("data-service");
      if (svc) {
        var box = dialog.querySelector('input[name="services"][value="' + svc + '"]');
        if (box) box.checked = true;
      }
      dialog.showModal();
      var first = dialog.querySelector("input:not(.hp input), select, textarea");
      if (first) first.focus();
    });
  });
  if (dialog) {
    dialog.addEventListener("close", function () { if (lastFocus) lastFocus.focus(); });
    dialog.querySelectorAll("[data-close]").forEach(function (b) { b.addEventListener("click", function () { dialog.close(); }); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  }

  /* ---- Contact form ---- */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = form.querySelector(".form-status");
    var submit = form.querySelector('button[type="submit"]');

    function fail(msg, el) {
      status.textContent = msg;
      status.className = "form-status is-error";
      if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); }
    }

    form.addEventListener("input", function (e) { if (e.target.hasAttribute("aria-invalid")) e.target.removeAttribute("aria-invalid"); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.textContent = ""; status.className = "form-status";

      // Spam honeypot
      if (form.querySelector('input[name="_gotcha"]').value) return;

      var required = form.querySelectorAll("[required]");
      for (var i = 0; i < required.length; i++) {
        var f = required[i];
        if (f.type === "checkbox" ? !f.checked : !f.value.trim()) {
          var label = form.querySelector('label[for="' + f.id + '"]');
          return fail(f.type === "checkbox" ? "Please confirm you have read the Privacy Policy." : "Please complete: " + (label ? label.textContent.replace("*", "").trim() : "required field") + ".", f);
        }
        if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim())) return fail("Please enter a valid email address.", f);
      }

      var endpoint = form.getAttribute("action") || "";
      var data = new FormData(form);
      var services = data.getAll("services").join(", ");

      // Not yet connected to a form service: fall back to the visitor's own email app.
      if (!endpoint || endpoint.indexOf("YOUR_FORM_ID") !== -1) {
        var to = form.getAttribute("data-fallback-email");
        var body = [
          "Name: " + data.get("name"),
          "Company: " + (data.get("company") || ""),
          "Email: " + data.get("email"),
          "Phone: " + (data.get("phone") || ""),
          "Project location: " + (data.get("location") || ""),
          "Services: " + services,
          "Timeline: " + (data.get("timeline") || ""),
          "",
          data.get("message")
        ].join("\n");
        window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent("Project inquiry — " + data.get("name")) + "&body=" + encodeURIComponent(body);
        return;
      }

      submit.disabled = true;
      submit.querySelector(".btn-label").textContent = "Sending…";
      fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("bad status");
          form.hidden = true;
          var ok = document.getElementById("form-success");
          ok.hidden = false;
          ok.querySelector("h3").focus();
          form.reset();
        })
        .catch(function () {
          fail("Sorry — your message could not be sent. Please email us directly at " + form.getAttribute("data-fallback-email") + ".");
        })
        .then(function () {
          submit.disabled = false;
          submit.querySelector(".btn-label").textContent = "Send Inquiry";
        });
    });

    var again = document.querySelector("[data-reset-form]");
    if (again) again.addEventListener("click", function () {
      document.getElementById("form-success").hidden = true;
      form.hidden = false;
      form.querySelector("input:not(.hp input)").focus();
    });
  }
})();
