(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Header: scrolled state
     --------------------------------------------------------------------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (window.scrollY > 24) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------------------
     Mobile nav toggle
     --------------------------------------------------------------------- */
  var navToggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  function closeNav() {
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
  function openNav() {
    nav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
  }

  navToggle.addEventListener("click", function () {
    var isOpen = nav.classList.contains("is-open");
    if (isOpen) { closeNav(); } else { openNav(); }
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeNav(); }
  });

  /* ---------------------------------------------------------------------
     Scroll reveal
     --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll("[data-reveal]");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------------------------------------------------------------
     Stat counters
     --------------------------------------------------------------------- */
  var counters = document.querySelectorAll("[data-count]");

  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (prefersReducedMotion) {
      el.textContent = target;
      return;
    }
    var duration = 1400;
    var start = null;

    function step(timestamp) {
      if (start === null) { start = timestamp; }
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    window.requestAnimationFrame(step);
  }

  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------------------------------------------------------------------
     Acervo filters
     --------------------------------------------------------------------- */
  var filterChips = document.querySelectorAll(".filter-chip");
  var lots = document.querySelectorAll(".lot");

  filterChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      filterChips.forEach(function (c) {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-pressed", "true");

      var filter = chip.getAttribute("data-filter");
      lots.forEach(function (lot) {
        var matches = filter === "todos" || lot.getAttribute("data-category") === filter;
        lot.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ---------------------------------------------------------------------
     Chegadas filmstrip navigation
     --------------------------------------------------------------------- */
  var filmstrip = document.querySelector("[data-filmstrip]");
  var prevBtn = document.querySelector("[data-filmstrip-prev]");
  var nextBtn = document.querySelector("[data-filmstrip-next]");

  function scrollFilmstrip(direction) {
    if (!filmstrip) { return; }
    var card = filmstrip.querySelector(".filmcard");
    var amount = card ? card.getBoundingClientRect().width + 20 : 320;
    filmstrip.scrollBy({ left: direction * amount, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }
  if (prevBtn) { prevBtn.addEventListener("click", function () { scrollFilmstrip(-1); }); }
  if (nextBtn) { nextBtn.addEventListener("click", function () { scrollFilmstrip(1); }); }

  /* ---------------------------------------------------------------------
     Reservation form -> WhatsApp handoff
     --------------------------------------------------------------------- */
  var WHATSAPP_NUMBER = "5511998887766";
  var form = document.getElementById("form-reserva");
  var successPanel = document.getElementById("form-success");
  var resetBtn = document.querySelector("[data-form-reset]");

  // Prefill the "vehicle of interest" select when a catalog card's inquiry link is used.
  document.querySelectorAll("[data-whatsapp-inquiry]").forEach(function (link) {
    link.addEventListener("click", function () {
      var select = document.getElementById("veiculo");
      var wanted = link.getAttribute("data-whatsapp-inquiry");
      if (select) {
        var match = Array.prototype.find.call(select.options, function (opt) {
          return opt.text.indexOf(wanted) !== -1;
        });
        if (match) { select.value = match.value; }
      }
    });
  });

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var nome = String(data.get("nome") || "").trim();
      var whatsapp = String(data.get("whatsapp") || "").trim();
      var email = String(data.get("email") || "").trim();
      var veiculo = String(data.get("veiculo") || "").trim();
      var dataPref = String(data.get("data") || "").trim();
      var mensagem = String(data.get("mensagem") || "").trim();

      var lines = [
        "Olá, gostaria de solicitar uma reserva de visita.",
        "Nome: " + nome,
        "WhatsApp: " + whatsapp,
        "E-mail: " + email,
        "Veículo de interesse: " + veiculo
      ];
      if (dataPref) { lines.push("Data preferencial: " + dataPref); }
      if (mensagem) { lines.push("Mensagem: " + mensagem); }

      var text = encodeURIComponent(lines.join("\n"));
      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + text;

      window.open(url, "_blank", "noopener");

      form.hidden = true;
      if (successPanel) { successPanel.hidden = false; }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      successPanel.hidden = true;
    });
  }

  /* ---------------------------------------------------------------------
     Footer year
     --------------------------------------------------------------------- */
  var anoEl = document.getElementById("ano-atual");
  if (anoEl) { anoEl.textContent = new Date().getFullYear(); }
})();
