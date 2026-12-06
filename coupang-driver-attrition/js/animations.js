/* ==========================================================================
   animations.js — 스크롤 등장 애니메이션 & KPI 숫자 카운트업
   ========================================================================== */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function formatNumber(val, decimals) {
    return val.toLocaleString('ko-KR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function animateCount(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';

    var target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;

    var decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
    var prefix = el.dataset.prefix || '';
    var suffix = el.dataset.suffix || '';

    if (prefersReduced) {
      el.textContent = prefix + formatNumber(target, decimals) + suffix;
      return;
    }

    var duration = 850;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var elapsed = ts - start;
      var p = Math.min(1, elapsed / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var current = target * eased;
      el.textContent = prefix + formatNumber(current, decimals) + suffix;
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = prefix + formatNumber(target, decimals) + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  function initRevealAndCounters() {
    var reveals = document.querySelectorAll('.reveal');
    var counters = document.querySelectorAll('[data-count]');

    if (prefersReduced || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-visible'); });
      counters.forEach(animateCount);
      return;
    }

    var revealObs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    reveals.forEach(function (el) { revealObs.observe(el); });

    var countObs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    counters.forEach(function (el) { countObs.observe(el); });
  }

  document.addEventListener('DOMContentLoaded', initRevealAndCounters);
})();
