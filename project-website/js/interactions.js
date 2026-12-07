/* ==========================================================================
   interactions.js — 등장 애니메이션, 숫자 카운트업, 인터랙티브 차트 툴팁
   ========================================================================== */

(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fmt(num, decimals) {
    return num.toLocaleString('ko-KR', {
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
      el.textContent = prefix + fmt(target, decimals) + suffix;
      return;
    }

    var duration = 850;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt(target * eased, decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = prefix + fmt(target, decimals) + suffix;
    }
    requestAnimationFrame(step);
  }

  function initRevealsAndCounts() {
    var reveals = document.querySelectorAll('.reveal');
    var counters = document.querySelectorAll('[data-count]');

    if (prefersReduced || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-visible'); });
      counters.forEach(animateCount);
      return;
    }

    var revealObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
    reveals.forEach(function (el) { revealObs.observe(el); });

    var countObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    counters.forEach(function (el) { countObs.observe(el); });
  }

  function initTooltips() {
    var tip = document.getElementById('chartTooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'chartTooltip';
      tip.className = 'chart-tooltip';
      tip.setAttribute('role', 'status');
      tip.setAttribute('aria-live', 'polite');
      document.body.appendChild(tip);
    }

    function showTip(target, clientX, clientY) {
      var title = target.getAttribute('data-tip-title') || '';
      var body = target.getAttribute('data-tip') || '';
      if (!body && !title) return;
      tip.innerHTML = (title ? '<strong>' + title + '</strong>' : '') + '<span>' + body + '</span>';
      tip.classList.add('show');

      var pad = 12;
      var rect = tip.getBoundingClientRect();
      var x = clientX + 14;
      var y = clientY - rect.height - 12;
      if (x + rect.width > window.innerWidth - pad) {
        x = window.innerWidth - rect.width - pad;
      }
      if (x < pad) x = pad;
      if (y < pad) y = clientY + 18;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    }

    function hideTip() {
      tip.classList.remove('show');
    }

    document.addEventListener('mouseover', function (e) {
      var el = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (el) showTip(el, e.clientX, e.clientY);
    });

    document.addEventListener('mousemove', function (e) {
      var el = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (el) showTip(el, e.clientX, e.clientY);
    });

    document.addEventListener('mouseout', function (e) {
      var el = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (el) hideTip();
    });

    document.addEventListener('focusin', function (e) {
      var el = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (el) {
        var r = el.getBoundingClientRect();
        showTip(el, r.left + r.width / 2, r.top);
      }
    });

    document.addEventListener('focusout', function (e) {
      var el = e.target.closest ? e.target.closest('[data-tip]') : null;
      if (el) hideTip();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initRevealsAndCounts();
    initTooltips();
  });
})();
