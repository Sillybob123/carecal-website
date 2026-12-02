/* CareCalendar · carecal.org
   Loaded in <head> without defer so the time-of-day scene is set before first paint.
   Everything here is optional: the site reads fine without it. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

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
    // Header hairline once the page scrolls.
    var header = document.querySelector(".site-header");
    if (header) {
      var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 8); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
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

    // Keep the footer year current.
    var year = document.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
  });
})();
