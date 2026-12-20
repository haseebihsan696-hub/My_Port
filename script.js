/**
 * SOC Command Center (HUD Dashboard) interactions:
 * - mobile nav toggle
 * - header scroll state
 * - reveal-on-scroll with stagger
 * - footer year
 * - subtle live SOC terminal status line
 * - active nav link scroll spy
 */
(function () {
  "use strict";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Header scroll state
  var header = document.getElementById("site-header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav
  var toggle = document.getElementById("nav-toggle");
  var menu = document.getElementById("nav-menu");

  function closeMenu() {
    if (!toggle || !menu) return;
    toggle.classList.remove("active");
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  function openMenu() {
    if (!toggle || !menu) return;
    toggle.classList.add("active");
    menu.classList.add("open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.contains("open");
      if (isOpen) closeMenu();
      else openMenu();
    });

    // Close when a nav link is clicked
    menu.querySelectorAll("a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu();
      });
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        closeMenu();
        toggle.focus();
      }
    });

    // Reset on resize to desktop
    var resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 768) {
          closeMenu();
        }
      }, 100);
    });
  }

  // Reveal on scroll
  var revealTargets = [
    ".about__text",
    ".info-card",
    ".skill-card",
    ".project-card",
    ".cert-card",
    ".edu-card",
    ".contact-item",
    ".section__heading"
  ];

  var nodes = [];
  revealTargets.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      el.classList.add("reveal");
      nodes.push(el);
    });
  });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    nodes.forEach(function (el, i) {
      var delay = (i % 4) * 60;
      el.style.transitionDelay = delay + "ms";
      observer.observe(el);
    });
  } else {
    nodes.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Active nav link scroll spy
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav__menu a.nav__link[href^='#']");
  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.getAttribute("id");
            navLinks.forEach(function (link) {
              var isMatch = link.getAttribute("href") === "#" + id;
              link.style.color = isMatch ? "var(--accent)" : "";
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach(function (sec) { spy.observe(sec); });
  }

  // Subtle SOC live UTC clock in the terminal card header (no HTML edits needed)
  var termLabel = document.querySelector(".terminal-card__label");
  if (termLabel) {
    var baseLabel = termLabel.textContent.trim();
    function updateClock() {
      var now = new Date();
      var utc = now.toISOString().slice(11, 19);
      termLabel.textContent = baseLabel + "  //  UTC " + utc;
    }
    updateClock();
    window.setInterval(updateClock, 1000);
  }
})();