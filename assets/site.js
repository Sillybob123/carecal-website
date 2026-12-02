/* CareCalendar · carecal.org
   Loaded in <head> without defer so the time-of-day scene is set before first paint.
   Everything here is optional: the site reads fine without it. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  // Old links ending in .html still work; show the clean address (/privacy, /terms, /support) instead.
  try {
    var path = location.pathname;
    if (/\.html$/.test(path) && !/\/404\.html$/.test(path) && window.history && history.replaceState) {
      history.replaceState(null, "", path.replace(/\/index\.html$/, "/").replace(/\.html$/, "") + location.search + location.hash);
    }
  } catch (e) { /* leave the address as it is */ }

  // Same rule as the app (TimeOfDay.swift): dark mode is night; otherwise dawn 5-11, day 11-17, dusk after.
  function sceneFor(date, dark) {
    if (dark) return "night";
    var h = date.getHours();
    if (h >= 5 && h < 11) return "dawn";
    if (h >= 11 && h < 17) return "day";
    return "dusk";
  }
  var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function applyScene() {
    root.setAttribute("data-tod", sceneFor(new Date(), !!(darkQuery && darkQuery.matches)));
  }
  applyScene();
  if (darkQuery) {
    if (darkQuery.addEventListener) darkQuery.addEventListener("change", applyScene);
    else if (darkQuery.addListener) darkQuery.addListener(applyScene);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Header: frosted with a hairline once the page scrolls, and a simple menu on phones.
    var header = document.querySelector(".site-header");
    if (header) {
      var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });

      var menuBtn = header.querySelector(".menu-btn");
      var setMenu = function (open) {
        header.classList.toggle("open", open);
        if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      };
      if (menuBtn) {
        menuBtn.addEventListener("click", function () { setMenu(!header.classList.contains("open")); });
        header.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".nav-links a")) setMenu(false); });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape" && header.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
        });
        window.addEventListener("resize", function () { if (window.innerWidth > 860) setMenu(false); });
      }
    }

    // The film: a quiet muted preview while it's on screen; any play button starts the full film with sound.
    var frame = document.querySelector("[data-film]");
    if (frame) {
      var video = frame.querySelector("video");
      var fullSrc, previewSrc;
      // Wide cut on computers and tablets, vertical cut on phones.
      var phoneQuery = window.matchMedia ? window.matchMedia("(max-width: 700px)") : null;
      var chooseCut = function () {
        var cut = phoneQuery && phoneQuery.matches && video.getAttribute("data-tall") ? "tall" : "wide";
        frame.classList.toggle("tall", cut === "tall");
        fullSrc = video.getAttribute("data-" + cut) || video.getAttribute("src");
        previewSrc = video.getAttribute("data-" + cut + "-preview");
        var poster = video.getAttribute("data-" + cut + "-poster");
        if (poster) video.setAttribute("poster", poster);
      };
      chooseCut();
      var pauseBtn = frame.querySelector("[data-pause]");
      var started = false;
      var userPaused = false;
      var saveData = navigator.connection && navigator.connection.saveData;
      var playButtons = document.querySelectorAll("[data-play]");

      // Hand the controls to our buttons until the visitor starts the film.
      video.removeAttribute("controls");
      video.muted = true;
      video.setAttribute("muted", "");
      video.loop = true;
      for (var b = 0; b < playButtons.length; b++) playButtons[b].hidden = false;

      var safePlay = function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); };
      var canPreview = previewSrc && !reduceMotion && !saveData && "IntersectionObserver" in window;
      if (!canPreview) video.setAttribute("src", fullSrc);
      var onScreen = false;
      var cutChanged = function () {
        if (started) return;
        var hadSrc = !!video.getAttribute("src");
        chooseCut();
        if (!canPreview) { video.setAttribute("src", fullSrc); return; }
        if (hadSrc) { video.src = previewSrc; if (onScreen && !userPaused) safePlay(); }
      };
      if (phoneQuery) {
        if (phoneQuery.addEventListener) phoneQuery.addEventListener("change", cutChanged);
        else if (phoneQuery.addListener) phoneQuery.addListener(cutChanged);
      }
      if (canPreview) {
        video.removeAttribute("src");
        if (pauseBtn) pauseBtn.hidden = false;
        var vio = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            onScreen = e.isIntersecting;
            if (started) return;
            if (e.isIntersecting && !userPaused) {
              if (!video.getAttribute("src")) { video.preload = "auto"; video.src = previewSrc; }
              safePlay();
            } else if (!e.isIntersecting) {
              video.pause();
            }
          });
        }, { threshold: 0.3 });
        vio.observe(frame);
        if (pauseBtn) pauseBtn.addEventListener("click", function () {
          userPaused = !userPaused;
          pauseBtn.setAttribute("aria-pressed", userPaused ? "true" : "false");
          pauseBtn.querySelector(".visually-hidden").textContent = userPaused ? "Play the preview" : "Pause the preview";
          if (userPaused) video.pause(); else { if (!video.getAttribute("src")) video.src = previewSrc; safePlay(); }
        });
      }

      var playFull = function () {
        if (!started) {
          started = true;
          frame.classList.add("playing");
          video.loop = false;
          video.muted = false;
          video.removeAttribute("muted");
          video.src = fullSrc;
          video.setAttribute("controls", "");
        }
        safePlay();
      };
      for (var c = 0; c < playButtons.length; c++) playButtons[c].addEventListener("click", playFull);
      // A tap anywhere on the preview starts the film too (but not on the pause button).
      video.addEventListener("click", function () { if (!started) playFull(); });

      // "Watch the film" in the hero: glide down to the film and start it.
      var watch = document.querySelectorAll("[data-watch]");
      for (var w = 0; w < watch.length; w++) {
        watch[w].addEventListener("click", function (e) {
          e.preventDefault();
          frame.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
          playFull();
        });
      }
    }

    // Gentle reveal as sections come into view.
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add("in");
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      for (var j = 0; j < items.length; j++) io.observe(items[j]);
    }

    // Pause the drifting shapes while they're off screen (saves battery on phones).
    var goos = document.querySelectorAll(".goo");
    if ("IntersectionObserver" in window && goos.length) {
      var gio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var blobs = e.target.querySelectorAll(".blob");
          for (var k = 0; k < blobs.length; k++) blobs[k].style.animationPlayState = e.isIntersecting ? "running" : "paused";
        });
      });
      for (var g = 0; g < goos.length; g++) gio.observe(goos[g]);
    }

    // Legal pages: highlight the section you're reading in "On this page".
    var tocLinks = document.querySelectorAll(".toc a");
    if (tocLinks.length && "IntersectionObserver" in window) {
      var byId = {};
      for (var t = 0; t < tocLinks.length; t++) byId[tocLinks[t].getAttribute("href").slice(1)] = tocLinks[t];
      var setActive = function (id) {
        for (var k in byId) byId[k].classList.toggle("active", k === id);
      };
      var visible = {};
      var tio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
        var secs = document.querySelectorAll(".legal-sec");
        for (var s = 0; s < secs.length; s++) { if (visible[secs[s].id]) { setActive(secs[s].id); return; } }
      }, { rootMargin: "-20% 0px -60% 0px" });
      document.querySelectorAll(".legal-sec").forEach(function (sec) { tio.observe(sec); });
    }

    // Keep the footer year current.
    var year = document.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
  });
})();
