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

    // Films: a quiet muted preview while on screen; a play button starts the full film with sound.
    // Computers: the film plays with sound in a full-window player (the hero shows a silent loop).
    // Tablets and phones: the film section below the hero plays it in place (vertical cut on phones).
    // Only the visible one ever loads.
    var saveData = navigator.connection && navigator.connection.saveData;
    var phoneQuery = window.matchMedia ? window.matchMedia("(max-width: 700px)") : null;
    var safePlay = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    var films = [];

    // The full-window player (a modal <dialog>: focus stays inside, Esc closes it).
    var theater = document.querySelector("[data-theater-dialog]");
    if (theater && typeof theater.showModal !== "function") theater = null;
    var theaterVideo = theater && theater.querySelector("video");
    var theaterFrom = null, theaterOpener = null;
    var heroSync = function () {};
    var openTheater = function (f) {
      for (var o = 0; o < films.length; o++) if (films[o].started) films[o].frame.querySelector("video").pause();
      theaterFrom = f || null;
      theaterOpener = document.activeElement;
      if (f) f.frame.querySelector("video").pause();
      if (!theaterVideo.getAttribute("src")) theaterVideo.src = theaterVideo.getAttribute("data-src");
      if (theaterVideo.ended) theaterVideo.currentTime = 0;
      root.classList.add("theater-open");
      theater.showModal();
      heroSync();
      safePlay(theaterVideo);
    };
    if (theater) {
      theater.addEventListener("close", function () {
        theaterVideo.pause();
        root.classList.remove("theater-open");
        var f = theaterFrom;
        if (f && f.onScreen && !f.userPaused && !f.started) safePlay(f.frame.querySelector("video"));
        heroSync();
        if (theaterOpener && theaterOpener.focus && document.contains(theaterOpener)) theaterOpener.focus({ preventScroll: true });
      });
      theater.querySelector(".theater-close").addEventListener("click", function () { theater.close(); });
      // A click on the dimmed area around the film closes it.
      theater.addEventListener("click", function (e) { if (e.target === theater || e.target.classList.contains("theater-box")) theater.close(); });
      theaterVideo.addEventListener("ended", function () { theater.close(); });
    }

    var setupFilm = function (frame) {
      var video = frame.querySelector("video");
      var pauseBtn = frame.querySelector("[data-pause]");
      var f = { frame: frame, started: false, userPaused: false, onScreen: false, fullSrc: "", previewSrc: "" };
      var chooseCut = function () {
        var cut = phoneQuery && phoneQuery.matches && video.getAttribute("data-tall") ? "tall" : "wide";
        frame.classList.toggle("tall", cut === "tall");
        f.fullSrc = video.getAttribute("data-" + cut) || video.getAttribute("src");
        f.previewSrc = video.getAttribute("data-" + cut + "-preview");
        var poster = video.getAttribute("data-" + cut + "-poster");
        if (poster) video.setAttribute("poster", poster);
      };
      chooseCut();

      // Hand the controls to our buttons until the visitor starts the film.
      video.removeAttribute("controls");
      video.muted = true;
      video.setAttribute("muted", "");
      video.loop = true;
      var inner = frame.querySelectorAll("[data-play]");
      for (var b = 0; b < inner.length; b++) inner[b].hidden = false;

      var canPreview = f.previewSrc && !reduceMotion && !saveData && "IntersectionObserver" in window;
      // With no moving preview, show a still from the film instead of the loop's first frame.
      if (!canPreview && video.getAttribute("data-still")) video.setAttribute("poster", video.getAttribute("data-still"));
      if (!canPreview) video.setAttribute("src", f.fullSrc);
      var cutChanged = function () {
        if (f.started) return;
        var hadSrc = !!video.getAttribute("src");
        chooseCut();
        if (!canPreview) { video.setAttribute("src", f.fullSrc); return; }
        if (hadSrc) { video.src = f.previewSrc; if (f.onScreen && !f.userPaused) safePlay(video); }
      };
      if (phoneQuery && video.getAttribute("data-tall")) {
        if (phoneQuery.addEventListener) phoneQuery.addEventListener("change", cutChanged);
        else if (phoneQuery.addListener) phoneQuery.addListener(cutChanged);
      }
      if (canPreview) {
        video.removeAttribute("src");
        if (pauseBtn) pauseBtn.hidden = false;
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            f.onScreen = e.isIntersecting;
            if (f.started) return;
            if (e.isIntersecting && !f.userPaused && !(theater && theater.open)) {
              if (!video.getAttribute("src")) { video.preload = "auto"; video.src = f.previewSrc; }
              safePlay(video);
            } else if (!e.isIntersecting) {
              video.pause();
            }
          });
        }, { threshold: 0.2 }).observe(frame);
        if (pauseBtn) pauseBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          f.userPaused = !f.userPaused;
          pauseBtn.setAttribute("aria-pressed", f.userPaused ? "true" : "false");
          pauseBtn.querySelector(".visually-hidden").textContent = f.userPaused ? "Play the preview" : "Pause the preview";
          if (f.userPaused) video.pause(); else { if (!video.getAttribute("src")) video.src = f.previewSrc; safePlay(video); }
        });
      }

      f.playFull = function () {
        if (theater && frame.hasAttribute("data-theater")) { openTheater(f); return; }
        for (var o = 0; o < films.length; o++) if (films[o] !== f && films[o].started) films[o].frame.querySelector("video").pause();
        if (!f.started) {
          f.started = true;
          frame.classList.add("playing");
          video.loop = false;
          video.muted = false;
          video.removeAttribute("muted");
          video.src = f.fullSrc;
          video.setAttribute("controls", "");
        }
        safePlay(video);
      };
      for (var c = 0; c < inner.length; c++) inner[c].addEventListener("click", function (e) { e.stopPropagation(); f.playFull(); });
      // A click anywhere on the preview starts the film too.
      frame.addEventListener("click", function () { if (!f.started) f.playFull(); });
      films.push(f);
    };
    var frames = document.querySelectorAll("[data-film]");
    for (var fi = 0; fi < frames.length; fi++) setupFilm(frames[fi]);

    // The film section someone can see at this screen size (none on computers, where the film
    // plays in the full-window player instead).
    var visibleFilm = function () {
      for (var v = 0; v < films.length; v++) if (films[v].frame.offsetParent !== null) return films[v];
      return null;
    };
    if (films.length || theater) {
      // Play buttons outside a frame ("Play with sound" beside the film).
      var outer = document.querySelectorAll("[data-play]");
      for (var q = 0; q < outer.length; q++) {
        if (outer[q].closest("[data-film]")) continue;
        outer[q].hidden = false;
        outer[q].addEventListener("click", function () { var f = visibleFilm(); if (f) f.playFull(); else if (theater) openTheater(null); });
      }
      // "Watch the film" in the hero and "Watch" in the menu: open the player on computers;
      // elsewhere bring the film into view and start it in place.
      var watch = document.querySelectorAll('[data-watch], .nav-links a[href="#film"]');
      for (var w = 0; w < watch.length; w++) {
        watch[w].addEventListener("click", function (e) {
          e.preventDefault();
          var f = visibleFilm();
          if (!f) { if (theater) openTheater(null); return; }
          if (!(theater && f.frame.hasAttribute("data-theater"))) {
            f.frame.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
          }
          f.playFull();
        });
      }
    }

    // Computers: the film plays silently behind the hero. It loads only on screens where it shows,
    // never with Reduce Motion or Data Saver on, pauses off screen and while the full film plays,
    // and has its own pause button.
    var heroVideo = document.querySelector("[data-hero-video]");
    if (heroVideo) {
      var heroPause = document.querySelector("[data-hero-pause]");
      var desktopQuery = window.matchMedia ? window.matchMedia("(min-width: 901px)") : null;
      var heroCan = !reduceMotion && !saveData && !!desktopQuery;
      var heroSeen = true, heroUserPaused = false;
      // Sharp on Retina and large screens: when the film covers more than ~2100 device pixels across (it fills
      // the hero, so it is as wide as the window or 16:9 of its height), 4K in HEVC where the browser plays it
      // (Safari, and Chrome or Edge on a Mac), else 1440p; full HD on other screens.
      var heroSource = function () {
        var across = Math.max(window.innerWidth, window.innerHeight * 16 / 9) * (window.devicePixelRatio || 1);
        if (across > 2100) {
          var uhd = heroVideo.getAttribute("data-src-uhd");
          if (uhd && heroVideo.canPlayType && heroVideo.canPlayType('video/mp4; codecs="hvc1.1.6.L150.90"')) return uhd;
          return heroVideo.getAttribute("data-src-hd") || heroVideo.getAttribute("data-src");
        }
        return heroVideo.getAttribute("data-src");
      };
      heroSync = function () {
        var shown = heroCan && desktopQuery.matches;
        if (heroPause) heroPause.hidden = !shown;
        if (shown && heroSeen && !heroUserPaused && !(theater && theater.open)) {
          if (!heroVideo.getAttribute("src")) { heroVideo.preload = "auto"; heroVideo.src = heroSource(); }
          safePlay(heroVideo);
        } else if (!heroVideo.paused) {
          heroVideo.pause();
        }
      };
      heroVideo.addEventListener("playing", function () { heroVideo.classList.add("ready"); });
      heroVideo.addEventListener("error", function () {
        // If the 4K HEVC file won't decode after all, fall back to 1440p.
        var hd = heroVideo.getAttribute("data-src-hd");
        if (hd && heroVideo.getAttribute("src") === heroVideo.getAttribute("data-src-uhd")) { heroVideo.src = hd; heroSync(); }
      });
      if (heroPause) heroPause.addEventListener("click", function () {
        heroUserPaused = !heroUserPaused;
        heroPause.setAttribute("aria-pressed", heroUserPaused ? "true" : "false");
        heroPause.querySelector(".visually-hidden").textContent = heroUserPaused ? "Play the background film" : "Pause the background film";
        heroSync();
      });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          heroSeen = entries[entries.length - 1].isIntersecting; heroSync();
        }, { threshold: 0.05 }).observe(heroVideo.closest(".hero") || heroVideo);
      }
      if (desktopQuery) {
        if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", heroSync);
        else if (desktopQuery.addListener) desktopQuery.addListener(heroSync);
      }
      heroSync();
    }

    // The finale's app icon: the logo forms out of liquid inside the tile, once, when it comes into view.
    // Not with Reduce Motion or Data Saver on; if the clip can't play, the still icon fades back in.
    var forms = document.querySelector("[data-logo-forms]");
    if (forms && !reduceMotion && !saveData && "IntersectionObserver" in window) {
      var fv = document.createElement("video");
      fv.muted = true; fv.playsInline = true; fv.preload = "none";
      fv.setAttribute("muted", ""); fv.setAttribute("playsinline", ""); fv.setAttribute("aria-hidden", "true");
      fv.width = 128; fv.height = 128;
      forms.appendChild(fv);
      forms.classList.add("armed");
      var formsStarted = false, formsTimer = 0, formsOff = false;
      var formsStill = function () {
        formsOff = true; clearTimeout(formsTimer);
        forms.classList.remove("armed", "playing");
        fv.pause();
      };
      fv.addEventListener("playing", function () {
        if (formsOff) { fv.pause(); return; }
        clearTimeout(formsTimer); forms.classList.add("playing");
      });
      fv.addEventListener("error", formsStill);
      var formsLoad = function () {
        if (fv.getAttribute("src")) return;
        var dark = darkQuery && darkQuery.matches;
        fv.preload = "auto";
        fv.src = forms.getAttribute(dark ? "data-src-dark" : "data-src");
      };
      new IntersectionObserver(function (entries, obs) {
        if (entries[entries.length - 1].isIntersecting) { formsLoad(); obs.disconnect(); }
      }, { rootMargin: "500px 0px" }).observe(forms);
      new IntersectionObserver(function (entries, obs) {
        if (!entries[entries.length - 1].isIntersecting || formsStarted) return;
        formsStarted = true; obs.disconnect(); formsLoad();
        // Let the section's reveal settle, then play; give up on a slow or blocked clip after a few seconds.
        setTimeout(function () {
          var p = fv.play();
          if (p && p.catch) p.catch(formsStill);
        }, 350);
        formsTimer = setTimeout(formsStill, 3500);
      }, { threshold: 0.6 }).observe(forms);
      if (darkQuery) {
        var formsTheme = function () {
          if (formsStarted) { formsStill(); return; }
          if (fv.getAttribute("src")) { fv.removeAttribute("src"); fv.load(); formsLoad(); }
        };
        if (darkQuery.addEventListener) darkQuery.addEventListener("change", formsTheme);
        else if (darkQuery.addListener) darkQuery.addListener(formsTheme);
      }
    }

    // Header: highlight the section you're reading.
    var spy = document.querySelectorAll('.nav-links a[href^="#"]');
    if (spy.length && "IntersectionObserver" in window) {
      var spyMap = [];
      for (var si = 0; si < spy.length; si++) {
        var target = document.getElementById(spy[si].getAttribute("href").slice(1));
        if (target) spyMap.push({ link: spy[si], el: target });
      }
      var spyOn = {};
      var spyIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { spyOn[e.target.id] = e.isIntersecting; });
        var current = null;
        for (var k = 0; k < spyMap.length; k++) if (spyOn[spyMap[k].el.id]) current = spyMap[k].link;
        for (var m = 0; m < spyMap.length; m++) spyMap[m].link.classList.toggle("active", spyMap[m].link === current);
      }, { rootMargin: "-45% 0px -50% 0px" });
      for (var sj = 0; sj < spyMap.length; sj++) spyIo.observe(spyMap[sj].el);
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
