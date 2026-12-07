/* ==========================================================================
   main.js — 공통 상단 내비게이션, 모바일 햄버거 메뉴, 스크롤 진행률, 맨 위로 버튼
   ========================================================================== */

(function () {
  'use strict';

  function initScrollAndTop() {
    var progress = document.getElementById('scrollProgress');
    var topBtn = document.getElementById('backToTop');

    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var h = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var pct = h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0;
      if (progress) progress.style.width = pct.toFixed(1) + '%';
      if (topBtn) {
        if (y > 260) topBtn.classList.add('show');
        else topBtn.classList.remove('show');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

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

    function close() {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        close();
        toggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
        close();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initScrollAndTop();
    initMobileNav();
  });
})();
