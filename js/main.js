/* ============================================================
   C-AIR GLOBAL — main.js
   Thème, menu mobile, header, reveals, compteurs, cube 3D,
   formulaire, retour en haut + moteur de vidéo scrubbée au scroll.
   ============================================================ */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Thème (persisté) ---------- */
  var THEME_KEY = 'cairglobal-theme';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle] i').forEach(function (icon) {
      icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    });
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    applyTheme(saved === 'light' ? 'light' : 'dark');

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
        applyTheme(next);
      });
    });
  }

  /* ---------- Menu mobile ---------- */
  function initMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var menu = document.querySelector('[data-mobile-menu]');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      toggle.querySelector('i').className = open ? 'fas fa-xmark' : 'fas fa-bars';
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('is-open');
        toggle.querySelector('i').className = 'fas fa-bars';
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Header : ombre au scroll ---------- */
  function initHeader() {
    var header = document.querySelector('.header');
    if (!header) return;
    var update = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------- Reveal au scroll ---------- */
  function initReveals() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    els.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Compteurs animés ---------- */
  function initCounters() {
    var counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    function animate(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      if (prefersReducedMotion) { el.textContent = target + suffix; return; }
      var duration = 1600;
      var start = null;
      function tick(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animate);
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Conteneur maritime 3D ---------- */
  function initCrate() {
    var crate = document.querySelector('[data-crate]');
    if (!crate || prefersReducedMotion) return;
    // inclinaison fixe pour une belle vue 3/4 ; seule la rotation Y est animée
    // (un tangage X en plus donnait une trajectoire imprévisible / "buguée")
    var angle = 0;
    (function tick() {
      angle = (angle + 0.18) % 360;
      crate.style.transform = 'rotateX(14deg) rotateY(' + angle + 'deg)';
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- Formulaire de contact ---------- */
  function initForm() {
    var form = document.querySelector('[data-quote-form]');
    if (!form) return;
    var success = document.querySelector('[data-form-success]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      form.querySelectorAll('[required]').forEach(function (field) {
        var error = field.parentElement.querySelector('.form__error');
        var empty = !field.value.trim();
        var badEmail = field.type === 'email' && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
        var isInvalid = empty || badEmail;
        field.classList.toggle('is-invalid', isInvalid);
        if (error) error.classList.toggle('is-visible', isInvalid);
        if (isInvalid) valid = false;
      });

      if (!valid) return;

      var submitBtn = form.querySelector('.form__submit');
      var originalHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending…';
      }

      fetch('send-mail.php', { method: 'POST', body: new FormData(form) })
        .then(function (res) { return res.text(); })
        .then(function (raw) {
          var payload;
          try {
            payload = JSON.parse(raw.trim().replace(/^﻿/, ''));
          } catch (err) {
            throw new Error('Server error');
          }
          if (!payload.success) throw new Error(payload.message || 'Submission failed');
          form.style.display = 'none';
          if (success) success.classList.add('is-visible');
        })
        .catch(function () {
          alert('There was an error sending your message.\n\nPlease try again or call us directly at 289-459-1715.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalHtml;
          }
        });
    });

    form.querySelectorAll('[required]').forEach(function (field) {
      field.addEventListener('input', function () {
        field.classList.remove('is-invalid');
        var error = field.parentElement.querySelector('.form__error');
        if (error) error.classList.remove('is-visible');
      });
    });
  }

  /* ---------- Retour en haut ---------- */
  function initToTop() {
    var btn = document.querySelector('[data-to-top]');
    if (!btn) return;
    window.addEventListener('scroll', function () {
      btn.classList.toggle('is-visible', window.scrollY > 700);
    }, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ============================================================
     VIDÉO SCRUBBÉE AU SCROLL (hero de la page d'accueil)
     La section .scrolly mesure 420vh ; son enfant sticky occupe
     l'écran. La progression du scroll (0 → 1) pilote
     video.currentTime, avec un lissage (lerp) dans une boucle rAF.
     Les chapitres (.scrolly__stage) fondent selon des plages
     data-from / data-to de cette même progression.
     ============================================================ */
  function initScrollVideo() {
    var section = document.querySelector('[data-scrolly]');
    if (!section || prefersReducedMotion) return;

    var video = section.querySelector('.scrolly__video');
    var stages = Array.prototype.slice.call(section.querySelectorAll('.scrolly__stage'));
    var dots = Array.prototype.slice.call(section.querySelectorAll('.scrolly__dot'));
    var hint = section.querySelector('.scrolly__hint');

    var duration = 0;
    var targetTime = 0;
    var currentTime = 0;
    var progress = 0;

    video.pause();

    function onMeta() { duration = video.duration || 0; }
    if (video.readyState >= 1) onMeta();
    video.addEventListener('loadedmetadata', onMeta);

    /* Certains serveurs (ex. python http.server) ne gèrent pas les
       requêtes Range : le seek échoue alors silencieusement. On charge
       la vidéo en Blob (scrubbable à coup sûr) ; si fetch échoue
       (ex. file://), on garde la source directe qui, elle, se seek bien. */
    fetch(video.currentSrc || video.src)
      .then(function (r) { return r.blob(); })
      .then(function (b) {
        video.src = URL.createObjectURL(b);
        video.load();
      })
      .catch(function () {});

    /* iOS/Safari : un play() muet immédiatement suivi d'un pause()
       force le chargement des frames et rend le scrub possible. */
    function primer() {
      var p = video.play();
      if (p && p.then) p.then(function () { video.pause(); }).catch(function () {});
      window.removeEventListener('touchstart', primer);
      window.removeEventListener('scroll', primer);
    }
    window.addEventListener('touchstart', primer, { once: true, passive: true });
    window.addEventListener('scroll', primer, { once: true, passive: true });

    function computeProgress() {
      var rect = section.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      if (total <= 0) return 0;
      return Math.min(Math.max(-rect.top / total, 0), 1);
    }

    function updateStages(p) {
      stages.forEach(function (stage) {
        var from = parseFloat(stage.getAttribute('data-from'));
        var to = parseFloat(stage.getAttribute('data-to'));
        var fade = 0.06; // marge de fondu en entrée/sortie
        var opacity = 0;

        if (p >= from && p <= to) {
          // pas de fondu d'entrée pour le 1er chapitre, ni de sortie pour le dernier
          var inEdge = from <= 0 ? 1 : Math.min((p - from) / fade, 1);
          var outEdge = to >= 1 ? 1 : Math.min((to - p) / fade, 1);
          opacity = Math.min(inEdge, outEdge);
        }
        stage.style.opacity = opacity.toFixed(3);
        stage.classList.toggle('is-live', opacity > 0.5);

        // léger mouvement vertical pour accompagner le fondu
        var drift = (1 - opacity) * 24;
        stage.style.transform = 'translateY(' + (p > (from + to) / 2 ? -drift : drift) + 'px)';
      });

      if (dots.length) {
        var idx = Math.min(Math.floor(p * dots.length), dots.length - 1);
        dots.forEach(function (dot, i) { dot.classList.toggle('is-active', i === idx); });
      }

      if (hint) hint.style.opacity = p > 0.03 ? '0' : '1';
    }

    function onScroll() { progress = computeProgress(); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    (function tick() {
      targetTime = progress * duration;
      // lissage : la vidéo "rattrape" doucement la position du scroll
      currentTime += (targetTime - currentTime) * 0.14;

      if (duration && video.readyState >= 2 && Math.abs(video.currentTime - currentTime) > 0.01) {
        try { video.currentTime = currentTime; } catch (e) {}
      }
      updateStages(progress);
      requestAnimationFrame(tick);
    })();
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initMenu();
    initHeader();
    initReveals();
    initCounters();
    initCrate();
    initForm();
    initToTop();
    initScrollVideo();
  });
})();
