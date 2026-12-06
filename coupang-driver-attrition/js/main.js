/* ==========================================================================
   main.js — 공통 내비게이션, 로딩 인디케이터, 스크롤 진행률, 맨 위로 버튼
   ========================================================================== */

(function () {
  'use strict';

  function initLoader() {
    var loader = document.getElementById('pageLoader');
    if (!loader) return;
    var hide = function () {
      loader.classList.add('done');
    };
    if (document.readyState === 'complete') {
      setTimeout(hide, 120);
    } else {
      window.addEventListener('load', function () {
        setTimeout(hide, 150);
      });
      setTimeout(hide, 1200);
    }
  }

  function initScrollProgressAndTopBtn() {
    var bar = document.getElementById('scrollProgress');
    var topBtn = document.getElementById('backToTop');

    function update() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      if (bar) bar.style.width = pct.toFixed(1) + '%';
      if (topBtn) {
        if (scrollTop > 280) {
          topBtn.classList.add('show');
        } else {
          topBtn.classList.remove('show');
        }
      }
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();

    if (topBtn) {
      topBtn.addEventListener('click', function () {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      });
    }
  }

  function initMobileNav() {
    var toggle = document.getElementById('navToggle');
    var nav = document.getElementById('mainNav');
    if (!toggle || !nav) return;

    function closeMenu() {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLoader();
    initScrollProgressAndTopBtn();
    initMobileNav();
  });
})();
