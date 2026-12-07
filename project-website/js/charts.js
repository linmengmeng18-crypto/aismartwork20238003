/* ==========================================================================
   charts.js — ANALYSIS_DATA 기반 인터랙티브 SVG 차트 (네이비 블루 + 골드)
   마우스 호버 툴팁, 항목 클릭/탭 선택, 탭 지표 전환, 애니메이션 지원
   ========================================================================== */

(function () {
  'use strict';

  var D = window.ANALYSIS_DATA;
  if (!D) return;

  var C = {
    navy: '#102747',
    blue: '#1C3761',
    blueMid: '#3B649B',
    gold: '#D6AF43',
    risk: '#C85A32',
    ok: '#2E7D5B',
    slate: '#8A99AE',
    grid: '#E2E7F0',
    text: '#273449',
    muted: '#5A697E'
  };

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, text) {
    var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    }
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function onEnter(target, fn) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      fn();
      return;
    }
    var obs = new IntersectionObserver(function (entries, o) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          fn();
          o.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    obs.observe(target);
  }

  // 공용 단순 세로 막대그래프
  function drawSimpleBars(id, opts) {
    var wrap = document.getElementById(id);
    if (!wrap) return;
    var items = opts.items;
    var W = opts.width || 540, H = opts.height || 260;
    var padL = 50, padR = 24, padT = 32, padB = 48;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var maxY = opts.maxY;
    var minY = opts.minY || 0;
    var span = maxY - minY;
    var zeroY = padT + (maxY / span) * plotH;

    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': opts.ariaLabel });

    opts.ticks.forEach(function (t) {
      var y = padT + ((maxY - t) / span) * plotH;
      svg.appendChild(el('line', {
        x1: padL, x2: W - padR, y1: y, y2: y,
        stroke: t === 0 ? C.navy : C.grid, 'stroke-width': t === 0 ? 1.4 : 1
      }));
      svg.appendChild(el('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: C.muted, 'font-size': 11 }, opts.fmtTick ? opts.fmtTick(t) : t));
    });

    if (opts.avgLine !== undefined) {
      var ay = padT + ((maxY - opts.avgLine) / span) * plotH;
      svg.appendChild(el('line', { x1: padL, x2: W - padR, y1: ay, y2: ay, stroke: C.gold, 'stroke-width': 1.8, 'stroke-dasharray': '5 4' }));
      svg.appendChild(el('text', { x: W - padR, y: ay - 6, 'text-anchor': 'end', fill: '#8A6914', 'font-size': 11, 'font-weight': 700 }, opts.avgLabel));
    }

    var bars = [];
    var step = plotW / items.length;
    items.forEach(function (it, idx) {
      var cx = padL + idx * step + step / 2;
      var bw = Math.min(opts.barW || 56, step * 0.56);
      var yVal = padT + ((maxY - it.val) / span) * plotH;
      var yTop = it.val >= 0 ? yVal : zeroY;
      var h = Math.max(2, Math.abs(yVal - zeroY));

      var rect = el('rect', {
        x: cx - bw / 2, y: zeroY, width: bw, height: 0, rx: 5, fill: it.color,
        tabindex: 0, 'data-tip-title': it.label, 'data-tip': it.tip
      });
      if (!reducedMotion) rect.style.transition = 'y 0.65s ease, height 0.65s ease';
      svg.appendChild(rect);
      bars.push({ rect: rect, y: yTop, h: h });

      var lblY = it.val >= 0 ? yTop - 7 : yTop + h + 15;
      svg.appendChild(el('text', { x: cx, y: lblY, 'text-anchor': 'middle', fill: C.navy, 'font-size': 12.5, 'font-weight': 800 }, it.valText));
      svg.appendChild(el('text', { x: cx, y: padT + plotH + 20, 'text-anchor': 'middle', fill: C.text, 'font-size': 12, 'font-weight': 700 }, it.label));
      if (it.sub) {
        svg.appendChild(el('text', { x: cx, y: padT + plotH + 36, 'text-anchor': 'middle', fill: C.muted, 'font-size': 10.5 }, it.sub));
      }
    });

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    onEnter(wrap, function () {
      bars.forEach(function (b) {
        b.rect.setAttribute('y', b.y);
        b.rect.setAttribute('height', b.h);
      });
    });
  }

  // 1. 홈 미리보기 차트들 + 데이터 분석 차트들
  function initHomeAndAnalysisCharts() {
    // 고용형태별 이탈률 (홈 & 데이터 분석 공통)
    ['chartPreviewEmp', 'chartEmpAttrition'].forEach(function (cid) {
      drawSimpleBars(cid, {
        ariaLabel: '고용형태별 6개월 이탈률 비교 막대그래프',
        maxY: 45,
        ticks: [0, 10, 20, 30, 40],
        fmtTick: function (t) { return t + '%'; },
        avgLine: 27.5,
        avgLabel: '전체 평균 27.5%',
        items: [
          { label: '직고용', sub: '1,739명', val: 20.3, valText: '20.3%', color: C.navy, tip: '인원: 1,739명 · 이탈률: 20.3% (353명)' },
          { label: '위탁', sub: '1,261명', val: 37.5, valText: '37.5%', color: C.gold, tip: '인원: 1,261명 · 이탈률: 37.5% (473명, 직고용의 약 1.8배)' }
        ]
      });
    });

    // 홈 미리보기: 모델 AUC
    drawSimpleBars('chartPreviewAuc', {
      ariaLabel: '예측 모델별 ROC-AUC 비교 막대그래프',
      maxY: 1.0,
      ticks: [0, 0.2, 0.4, 0.6, 0.8, 1.0],
      fmtTick: function (t) { return t.toFixed(1); },
      items: D.models.map(function (m) {
        return {
          label: m.name.replace('(깊이 5)', ''),
          sub: '정확도 ' + m.accuracy + '%',
          val: m.auc,
          valText: m.auc.toFixed(3),
          color: m.name === 'XGBoost' ? C.gold : C.navy,
          tip: 'AUC: ' + m.auc.toFixed(3) + ' · 정확도: ' + m.accuracy + '% · 재현율: ' + m.recall + '%'
        };
      })
    });

    // 홈 미리보기: 시뮬레이션
    drawSimpleBars('chartPreviewSim', {
      ariaLabel: '조건 변경 시나리오별 예상 이탈 확률 미리보기',
      maxY: 34,
      ticks: [0, 10, 20, 30],
      fmtTick: function (t) { return t + '%'; },
      items: D.simulation.map(function (s) {
        return {
          label: s.id === 'package' ? '휴무+1 & 근무-1' : s.label.replace(' (기준)', ''),
          sub: s.avoided > 0 ? '약 ' + s.avoided + '명 감소' : '기준선',
          val: s.rate,
          valText: s.rate.toFixed(1) + '%',
          color: s.id === 'package' ? C.ok : (s.id === 'base' ? C.slate : C.blueMid),
          tip: '예상 이탈 확률: ' + s.rate.toFixed(1) + '% (' + s.diffText + ')'
        };
      })
    });

    // 지역별 이탈률 (data-analysis.html)
    drawSimpleBars('chartRegionAttrition', {
      ariaLabel: '지역별 6개월 이탈률 막대그래프 (p=0.26 유의하지 않음)',
      width: 600,
      maxY: 42,
      ticks: [0, 10, 20, 30, 40],
      fmtTick: function (t) { return t + '%'; },
      avgLine: 27.5,
      avgLabel: '전체 평균 27.5% (p=0.26)',
      barW: 44,
      items: D.regions.items.map(function (r) {
        return {
          label: r.name,
          sub: r.n + '명',
          val: r.rate,
          valText: r.rate.toFixed(1) + '%',
          color: C.slate,
          tip: r.name + ' (' + r.n + '명) · 이탈률 ' + r.rate.toFixed(1) + '% (지역 차이 유의하지 않음)'
        };
      })
    });
  }

  // 2. 직고용·위탁 근무 환경 비교 (지표 선택형 인터랙티브 차트)
  function initWorkEnvChart() {
    var wrap = document.getElementById('chartWorkEnv');
    if (!wrap) return;
    var tabs = document.querySelectorAll('[data-env-key]');
    var activeKey = 'all';

    function render(key) {
      if (key === 'all') {
        // 정규화 비율(%) + 실제 값 라벨 표시 (5개 소형 가로 비교 바)
        var W = 680, rowH = 54, padL = 148, padR = 95, padT = 30, padB = 26;
        var H = padT + D.workEnvByEmp.length * rowH + padB;
        var plotW = W - padL - padR;
        var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '직고용과 위탁 기사의 근무 환경 5개 항목 비교' });

        svg.appendChild(el('rect', { x: padL, y: 6, width: 12, height: 12, rx: 2, fill: C.navy }));
        svg.appendChild(el('text', { x: padL + 18, y: 16, fill: C.navy, 'font-size': 12, 'font-weight': 700 }, '직고용'));
        svg.appendChild(el('rect', { x: padL + 84, y: 6, width: 12, height: 12, rx: 2, fill: C.gold }));
        svg.appendChild(el('text', { x: padL + 102, y: 16, fill: C.text, 'font-size': 12, 'font-weight': 700 }, '위탁'));

        var bars = [];
        D.workEnvByEmp.forEach(function (it, idx) {
          var y0 = padT + idx * rowH;
          var maxV = Math.max(it.direct, it.consigned) * 1.15;
          svg.appendChild(el('text', { x: padL - 10, y: y0 + 26, 'text-anchor': 'end', fill: C.text, 'font-size': 12.5, 'font-weight': 700 }, it.label));

          var w1 = (it.direct / maxV) * plotW;
          var w2 = (it.consigned / maxV) * plotW;
          var r1 = el('rect', {
            x: padL, y: y0 + 6, width: 0, height: 15, rx: 3, fill: C.navy,
            tabindex: 0, 'data-tip-title': it.label + ' (직고용)', 'data-tip': '직고용 평균: ' + it.direct + it.unit
          });
          var r2 = el('rect', {
            x: padL, y: y0 + 24, width: 0, height: 15, rx: 3, fill: C.gold,
            tabindex: 0, 'data-tip-title': it.label + ' (위탁)', 'data-tip': '위탁 평균: ' + it.consigned + it.unit
          });
          if (!reducedMotion) {
            r1.style.transition = 'width 0.6s ease';
            r2.style.transition = 'width 0.6s ease';
          }
          svg.appendChild(r1);
          svg.appendChild(r2);
          bars.push({ r: r1, w: w1 }, { r: r2, w: w2 });

          svg.appendChild(el('text', { x: padL + w1 + 8, y: y0 + 18, fill: C.navy, 'font-size': 11.5, 'font-weight': 700 }, it.direct + (it.unit === '비중' ? '' : it.unit)));
          svg.appendChild(el('text', { x: padL + w2 + 8, y: y0 + 36, fill: '#8A6914', 'font-size': 11.5, 'font-weight': 800 }, it.consigned + (it.unit === '비중' ? '' : it.unit)));
        });

        wrap.innerHTML = '';
        wrap.appendChild(svg);
        onEnter(wrap, function () {
          bars.forEach(function (b) { b.r.setAttribute('width', b.w); });
        });
      } else {
        var found = D.workEnvByEmp.filter(function (x) { return x.key === key; })[0];
        if (!found) return;
        var m = Math.max(found.direct, found.consigned) * 1.25;
        drawSimpleBars('chartWorkEnv', {
          ariaLabel: found.label + ' 직고용 vs 위탁 비교',
          width: 480,
          height: 240,
          maxY: m,
          ticks: [0, m * 0.25, m * 0.5, m * 0.75, m],
          fmtTick: function (t) { return found.unit === '비중' || found.unit === '점' ? t.toFixed(2) : Math.round(t); },
          items: [
            { label: '직고용', val: found.direct, valText: found.direct + (found.unit === '비중' ? '' : found.unit), color: C.navy, tip: found.label + ' 직고용: ' + found.direct + found.unit },
            { label: '위탁', val: found.consigned, valText: found.consigned + (found.unit === '비중' ? '' : found.unit), color: C.gold, tip: found.label + ' 위탁: ' + found.consigned + found.unit }
          ]
        });
      }
    }

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        tabs.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeKey = btn.getAttribute('data-env-key');
        render(activeKey);
      });
    });

    render(activeKey);
  }

  // 3. 이탈자 vs 잔류자 비교 그룹 막대그래프 + Cohen's d
  function initGroupComparisonCharts() {
    var grpWrap = document.getElementById('chartGroupCompare');
    if (grpWrap) {
      var W = 700, rowH = 44, padL = 155, padR = 110, padT = 32, padB = 26;
      var H = padT + D.groupComparison.length * rowH + padB;
      var plotW = W - padL - padR;
      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '이탈자와 잔류자 주요 8개 요인 평균 비교' });

      svg.appendChild(el('rect', { x: padL, y: 6, width: 12, height: 12, rx: 2, fill: C.risk }));
      svg.appendChild(el('text', { x: padL + 18, y: 16, fill: C.text, 'font-size': 12, 'font-weight': 700 }, '이탈자 평균'));
      svg.appendChild(el('rect', { x: padL + 115, y: 6, width: 12, height: 12, rx: 2, fill: C.navy }));
      svg.appendChild(el('text', { x: padL + 133, y: 16, fill: C.navy, 'font-size': 12, 'font-weight': 700 }, '잔류자 평균'));

      var bars = [];
      D.groupComparison.forEach(function (g, idx) {
        var y0 = padT + idx * rowH;
        var maxV = Math.max(g.attrited, g.retained) * 1.15;
        svg.appendChild(el('text', { x: padL - 10, y: y0 + 23, 'text-anchor': 'end', fill: C.text, 'font-size': 12, 'font-weight': 700 }, g.label));

        var wA = (g.attrited / maxV) * plotW;
        var wR = (g.retained / maxV) * plotW;

        var rA = el('rect', {
          x: padL, y: y0 + 5, width: 0, height: 13, rx: 3, fill: C.risk,
          tabindex: 0, 'data-tip-title': g.label, 'data-tip': '이탈자: ' + g.attrited + ' / 잔류자: ' + g.retained + ' (' + g.direction + ')'
        });
        var rR = el('rect', {
          x: padL, y: y0 + 21, width: 0, height: 13, rx: 3, fill: C.navy,
          tabindex: 0, 'data-tip-title': g.label, 'data-tip': '잔류자: ' + g.retained + ' / 이탈자: ' + g.attrited + ' (효과 크기 d=' + g.d + ')'
        });
        if (!reducedMotion) {
          rA.style.transition = 'width 0.6s ease';
          rR.style.transition = 'width 0.6s ease';
        }
        svg.appendChild(rA);
        svg.appendChild(rR);
        bars.push({ r: rA, w: wA }, { r: rR, w: wR });

        svg.appendChild(el('text', { x: padL + wA + 6, y: y0 + 16, fill: C.risk, 'font-size': 11, 'font-weight': 700 }, g.attrited));
        svg.appendChild(el('text', { x: padL + wR + 6, y: y0 + 32, fill: C.navy, 'font-size': 11, 'font-weight': 700 }, g.retained));
      });

      grpWrap.innerHTML = '';
      grpWrap.appendChild(svg);
      onEnter(grpWrap, function () {
        bars.forEach(function (b) { b.r.setAttribute('width', b.w); });
      });
    }

    var dWrap = document.getElementById('chartCohenD');
    if (dWrap) {
      var rows = D.cohenDAll;
      var W = 680, rowH = 29, padL = 148, padR = 54, padT = 32, padB = 34;
      var H = padT + rows.length * rowH + padB;
      var plotW = W - padL - padR;
      var minD = -0.9, maxD = 0.6;
      var zeroX = padL + ((0 - minD) / (maxD - minD)) * plotW;

      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '13개 수치 변수 효과 크기 Cohen d 비교 그래프' });

      [-0.8, -0.4, 0, 0.4].forEach(function (tick) {
        var x = padL + ((tick - minD) / (maxD - minD)) * plotW;
        svg.appendChild(el('line', {
          x1: x, x2: x, y1: padT, y2: padT + rows.length * rowH,
          stroke: tick === 0 ? C.navy : C.grid, 'stroke-width': tick === 0 ? 1.5 : 1
        }));
        svg.appendChild(el('text', { x: x, y: padT + rows.length * rowH + 16, 'text-anchor': 'middle', fill: C.muted, 'font-size': 11 }, tick.toFixed(1)));
      });

      svg.appendChild(el('text', { x: zeroX - 8, y: 18, 'text-anchor': 'end', fill: C.navy, 'font-size': 11, 'font-weight': 700 }, '← 이탈자가 낮음'));
      svg.appendChild(el('text', { x: zeroX + 8, y: 18, 'text-anchor': 'start', fill: C.risk, 'font-size': 11, 'font-weight': 700 }, '이탈자가 높음 →'));

      var rects = [];
      rows.forEach(function (r, idx) {
        var yc = padT + idx * rowH + rowH / 2;
        svg.appendChild(el('text', { x: padL - 10, y: yc + 4, 'text-anchor': 'end', fill: C.text, 'font-size': 12 }, r.label));
        var valX = padL + ((r.d - minD) / (maxD - minD)) * plotW;
        var xStart = r.d < 0 ? valX : zeroX;
        var w = Math.abs(valX - zeroX);
        var color = r.d < 0 ? C.navy : C.risk;
        var sign = r.d > 0 ? '+' : '';
        var rect = el('rect', {
          x: zeroX, y: yc - 8, width: 0, height: 16, rx: 3, fill: color,
          tabindex: 0, 'data-tip-title': r.label, 'data-tip': "Cohen's d = " + sign + r.d.toFixed(2)
        });
        if (!reducedMotion) rect.style.transition = 'x 0.6s ease, width 0.6s ease';
        svg.appendChild(rect);
        rects.push({ rect: rect, x: xStart, w: w });

        svg.appendChild(el('text', {
          x: r.d < 0 ? valX - 6 : valX + 6, y: yc + 4,
          'text-anchor': r.d < 0 ? 'end' : 'start', fill: C.text, 'font-size': 11, 'font-weight': 700
        }, sign + r.d.toFixed(2)));
      });

      dWrap.innerHTML = '';
      dWrap.appendChild(svg);
      onEnter(dWrap, function () {
        rects.forEach(function (b) {
          b.rect.setAttribute('x', b.x);
          b.rect.setAttribute('width', b.w);
        });
      });
    }
  }

  // 4. AI 예측 모델 페이지 (지표 전환 가능한 모델 비교 + SHAP 상위 8개)
  function initPredictionCharts() {
    var mWrap = document.getElementById('chartModelMetrics');
    if (mWrap) {
      var tabs = document.querySelectorAll('[data-model-metric]');
      var renderMetric = function (key) {
        var cfg = {
          auc: { label: 'ROC-AUC', maxY: 1.0, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1.0], fmt: function (v) { return v.toFixed(3); }, tickFmt: function (t) { return t.toFixed(1); } },
          accuracy: { label: '정확도 (%)', maxY: 100, ticks: [0, 25, 50, 75, 100], fmt: function (v) { return v.toFixed(1) + '%'; }, tickFmt: function (t) { return t + '%'; } },
          precision: { label: '정밀도 (%)', maxY: 100, ticks: [0, 25, 50, 75, 100], fmt: function (v) { return v.toFixed(1) + '%'; }, tickFmt: function (t) { return t + '%'; } },
          recall: { label: '재현율 (%)', maxY: 100, ticks: [0, 25, 50, 75, 100], fmt: function (v) { return v.toFixed(1) + '%'; }, tickFmt: function (t) { return t + '%'; } }
        }[key];

        drawSimpleBars('chartModelMetrics', {
          ariaLabel: '검증 데이터 600명 기준 모델별 ' + cfg.label + ' 비교 그래프',
          width: 580,
          height: 270,
          maxY: cfg.maxY,
          ticks: cfg.ticks,
          fmtTick: cfg.tickFmt,
          items: D.models.map(function (m) {
            return {
              label: m.name,
              sub: m.note,
              val: m[key],
              valText: cfg.fmt(m[key]),
              color: m.name === 'XGBoost' ? C.gold : (m.name === '로지스틱 회귀' ? C.navy : C.slate),
              tip: m.name + ' · ' + cfg.label + ': ' + cfg.fmt(m[key])
            };
          })
        });
      };

      tabs.forEach(function (t) {
        t.addEventListener('click', function () {
          tabs.forEach(function (x) { x.classList.remove('active'); });
          t.classList.add('active');
          renderMetric(t.getAttribute('data-model-metric'));
        });
      });

      renderMetric('auc');
    }

    var shapWrap = document.getElementById('chartShapTop8');
    if (shapWrap) {
      var rows = D.shapTop8;
      var W = 640, rowH = 34, padL = 135, padR = 64, padT = 20, padB = 38;
      var H = padT + rows.length * rowH + padB;
      var plotW = W - padL - padR;
      var maxV = 0.42;

      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': 'XGBoost SHAP 변수 중요도 상위 8개 가로 막대그래프' });

      [0, 0.1, 0.2, 0.3, 0.4].forEach(function (t) {
        var x = padL + (t / maxV) * plotW;
        svg.appendChild(el('line', { x1: x, x2: x, y1: padT, y2: padT + rows.length * rowH, stroke: C.grid, 'stroke-width': 1 }));
        svg.appendChild(el('text', { x: x, y: padT + rows.length * rowH + 16, 'text-anchor': 'middle', fill: C.muted, 'font-size': 11 }, t.toFixed(1)));
      });

      var bars = [];
      rows.forEach(function (r, idx) {
        var yc = padT + idx * rowH + rowH / 2;
        svg.appendChild(el('text', { x: padL - 10, y: yc + 4, 'text-anchor': 'end', fill: C.navy, 'font-size': 12.5, 'font-weight': idx < 3 ? 700 : 500 }, r.rank + '. ' + r.label));
        var w = (r.value / maxV) * plotW;
        var rect = el('rect', {
          x: padL, y: yc - 10, width: 0, height: 20, rx: 4,
          fill: idx === 0 ? C.gold : C.navy,
          tabindex: 0, 'data-tip-title': r.rank + '위 · ' + r.label, 'data-tip': '평균 |SHAP| = ' + r.value.toFixed(3) + ' (예측 기여도)'
        });
        if (!reducedMotion) rect.style.transition = 'width 0.7s ease';
        svg.appendChild(rect);
        bars.push({ rect: rect, w: w });

        svg.appendChild(el('text', { x: padL + w + 8, y: yc + 4, fill: C.text, 'font-size': 12, 'font-weight': 700 }, r.value.toFixed(3)));
      });

      svg.appendChild(el('text', { x: padL, y: H - 6, fill: C.muted, 'font-size': 11 }, '평균 |SHAP| (예측 기여도이며 인과관계가 아님)'));
      shapWrap.innerHTML = '';
      shapWrap.appendChild(svg);

      onEnter(shapWrap, function () {
        bars.forEach(function (b) { b.rect.setAttribute('width', b.w); });
      });
    }
  }

  // 5. 시뮬레이션 페이지 (클릭 선택 + 막대 강조 + 상세 설명 업데이트)
  function initSimulationChart() {
    var wrap = document.getElementById('chartSimulation');
    if (!wrap) return;

    var btns = document.querySelectorAll('.sim-btn');
    var detailTitle = document.getElementById('simDetailTitle');
    var detailDesc = document.getElementById('simDetailDesc');
    var detailRate = document.getElementById('simDetailRate');
    var detailDiff = document.getElementById('simDetailDiff');
    var detailAvoided = document.getElementById('simDetailAvoided');

    var selectedId = 'package';

    function updateDetail(id) {
      selectedId = id;
      var sc = D.simulation.filter(function (s) { return s.id === id; })[0] || D.simulation[3];
      btns.forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-sim-id') === id);
      });
      if (detailTitle) detailTitle.textContent = sc.label;
      if (detailDesc) detailDesc.textContent = sc.desc;
      if (detailRate) detailRate.textContent = sc.rate.toFixed(1) + '%';
      if (detailDiff) detailDiff.textContent = sc.diffText;
      if (detailAvoided) detailAvoided.textContent = sc.avoided > 0 ? '약 ' + sc.avoided + '명' : '-';
      renderBars(false);
    }

    function renderBars(animate) {
      var W = 680, H = 290, padL = 52, padR = 24, padT = 34, padB = 56;
      var plotW = W - padL - padR, plotH = H - padT - padB, maxY = 34;

      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '조건 변경 시나리오별 예상 이탈 확률 인터랙티브 막대그래프' });

      [0, 10, 20, 30].forEach(function (t) {
        var y = padT + plotH - (t / maxY) * plotH;
        svg.appendChild(el('line', { x1: padL, x2: W - padR, y1: y, y2: y, stroke: C.grid, 'stroke-width': 1 }));
        svg.appendChild(el('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: C.muted, 'font-size': 11 }, t + '%'));
      });

      var bars = [];
      var step = plotW / D.simulation.length;
      D.simulation.forEach(function (s, idx) {
        var cx = padL + idx * step + step / 2;
        var bw = 68;
        var h = (s.rate / maxY) * plotH;
        var y = padT + plotH - h;
        var isSel = s.id === selectedId;
        var fill = s.id === 'package' ? C.ok : (s.id === 'base' ? C.slate : C.navy);

        if (isSel) {
          svg.appendChild(el('rect', {
            x: cx - bw / 2 - 4, y: y - 4, width: bw + 8, height: h + 8, rx: 8,
            fill: 'none', stroke: C.gold, 'stroke-width': 3
          }));
        }

        var rect = el('rect', {
          x: cx - bw / 2, y: animate ? padT + plotH : y, width: bw, height: animate ? 0 : h, rx: 6, fill: fill,
          tabindex: 0, 'data-tip-title': s.label,
          'data-tip': '예상 이탈 확률: ' + s.rate.toFixed(1) + '% (' + s.diffText + ', ' + (s.avoided > 0 ? '약 ' + s.avoided + '명 감소' : '기준') + ')'
        });
        if (!reducedMotion && animate) rect.style.transition = 'y 0.65s ease, height 0.65s ease';
        rect.addEventListener('click', function () { updateDetail(s.id); });
        rect.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); updateDetail(s.id); }
        });

        svg.appendChild(rect);
        bars.push({ rect: rect, y: y, h: h });

        svg.appendChild(el('text', { x: cx, y: y - 10, 'text-anchor': 'middle', fill: C.navy, 'font-size': 14.5, 'font-weight': 800 }, s.rate.toFixed(1) + '%'));
        svg.appendChild(el('text', { x: cx, y: padT + plotH + 20, 'text-anchor': 'middle', fill: C.text, 'font-size': 12, 'font-weight': isSel ? 800 : 600 }, s.label.replace(' (기준)', '')));
        svg.appendChild(el('text', { x: cx, y: padT + plotH + 37, 'text-anchor': 'middle', fill: s.id === 'package' ? C.ok : C.muted, 'font-size': 11, 'font-weight': 700 }, s.avoided > 0 ? s.diffText + ' (약 ' + s.avoided + '명)' : '기준선'));
      });

      wrap.innerHTML = '';
      wrap.appendChild(svg);
      if (animate) {
        onEnter(wrap, function () {
          bars.forEach(function (b) {
            b.rect.setAttribute('y', b.y);
            b.rect.setAttribute('height', b.h);
          });
        });
      }
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateDetail(btn.getAttribute('data-sim-id'));
      });
    });

    renderBars(true);
  }

  // 6. 고위험군 비교 & ROI 차트
  function initPolicyAndRoiCharts() {
    var hrWrap = document.getElementById('chartHighRisk');
    if (hrWrap) {
      var specs = [
        { label: '직무 만족도', top: 2.6, rest: 3.6, max: 4.5, dec: 1 },
        { label: '1:1 면담', top: 1.0, rest: 2.3, max: 3.0, dec: 1 },
        { label: '근속 개월', top: 11.2, rest: 16.7, max: 20, dec: 1 },
        { label: '일 근무시간', top: 10.4, rest: 9.8, max: 12, dec: 1 },
        { label: '주당 휴무일', top: 1.6, rest: 2.0, max: 2.5, dec: 1 },
        { label: '경로 난이도', top: 7.0, rest: 5.3, max: 8.5, dec: 1 }
      ];
      var W = 700, H = 250, padL = 20, padR = 20, padT = 36, padB = 44;
      var colW = (W - padL - padR) / specs.length, plotH = H - padT - padB;
      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '위험 상위 10% 300명과 나머지 2,700명 특성 비교' });

      svg.appendChild(el('rect', { x: padL, y: 8, width: 12, height: 12, rx: 2, fill: C.risk }));
      svg.appendChild(el('text', { x: padL + 18, y: 18, fill: C.text, 'font-size': 12, 'font-weight': 700 }, '상위 10% 고위험군 (300명)'));
      svg.appendChild(el('rect', { x: padL + 195, y: 8, width: 12, height: 12, rx: 2, fill: C.navy }));
      svg.appendChild(el('text', { x: padL + 213, y: 18, fill: C.navy, 'font-size': 12, 'font-weight': 700 }, '나머지 (2,700명)'));

      var bars = [];
      specs.forEach(function (sp, idx) {
        var cx = padL + idx * colW + colW / 2;
        var bw = 24;
        svg.appendChild(el('line', { x1: cx - 34, x2: cx + 34, y1: padT + plotH, y2: padT + plotH, stroke: C.grid, 'stroke-width': 1 }));
        svg.appendChild(el('text', { x: cx, y: padT + plotH + 22, 'text-anchor': 'middle', fill: C.text, 'font-size': 11.5, 'font-weight': 700 }, sp.label));

        [sp.top, sp.rest].forEach(function (v, vi) {
          var h = (v / sp.max) * plotH;
          var y = padT + plotH - h;
          var x = vi === 0 ? cx - bw - 3 : cx + 3;
          var rect = el('rect', {
            x: x, y: padT + plotH, width: bw, height: 0, rx: 4, fill: vi === 0 ? C.risk : C.navy,
            tabindex: 0, 'data-tip-title': sp.label, 'data-tip': (vi === 0 ? '상위 10%: ' : '나머지: ') + v.toFixed(sp.dec)
          });
          if (!reducedMotion) rect.style.transition = 'y 0.65s ease, height 0.65s ease';
          svg.appendChild(rect);
          bars.push({ rect: rect, y: y, h: h });
          svg.appendChild(el('text', { x: x + bw / 2, y: y - 6, 'text-anchor': 'middle', fill: C.text, 'font-size': 11, 'font-weight': 700 }, v.toFixed(sp.dec)));
        });
      });

      hrWrap.innerHTML = '';
      hrWrap.appendChild(svg);
      onEnter(hrWrap, function () {
        bars.forEach(function (b) { b.rect.setAttribute('y', b.y); b.rect.setAttribute('height', b.h); });
      });
    }

    drawSimpleBars('chartRoiTargets', {
      ariaLabel: '적용 대상별 가정 기반 ROI 비교 막대그래프',
      width: 560,
      height: 270,
      minY: -50,
      maxY: 45,
      ticks: [-40, -20, 0, 20, 40],
      fmtTick: function (t) { return (t > 0 ? '+' : '') + t + '%'; },
      items: D.roi.targets.map(function (t) {
        return {
          label: t.label,
          sub: t.n.toLocaleString('ko-KR') + '명 · 비용 ' + t.cost,
          val: t.roi,
          valText: (t.roi > 0 ? '+' : '') + t.roi + '%',
          color: t.roi > 0 ? C.ok : C.risk,
          tip: t.label + ' (' + t.n.toLocaleString('ko-KR') + '명) · 비용 ' + t.cost + ' · 절감 ' + t.saving + ' · ROI ' + (t.roi > 0 ? '+' : '') + t.roi + '%'
        };
      })
    });

    drawSimpleBars('chartRoiSensitivity', {
      ariaLabel: '위험 상위 10% 적용 시 1인당 지원 비용별 ROI 민감도',
      width: 560,
      height: 270,
      minY: -65,
      maxY: 180,
      ticks: [-50, 0, 50, 100, 150],
      fmtTick: function (t) { return (t > 0 ? '+' : '') + t + '%'; },
      items: D.roi.sensitivity.map(function (s, idx) {
        return {
          label: s.costLabel,
          sub: idx === 1 ? '손익분기 77.6만원/인' : '',
          val: s.roi,
          valText: (s.roi > 0 ? '+' : '') + s.roi + '%',
          color: s.roi > 0 ? (idx === 1 ? C.gold : C.ok) : C.risk,
          tip: s.costLabel + ' 기준 예상 ROI: ' + (s.roi > 0 ? '+' : '') + s.roi + '%'
        };
      })
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHomeAndAnalysisCharts();
    initWorkEnvChart();
    initGroupComparisonCharts();
    initPredictionCharts();
    initSimulationChart();
    initPolicyAndRoiCharts();
  });
})();
