/* ==========================================================================
   charts.js — site-data.json 기반 SVG 데이터 시각화 (애니메이션 및 반응형)
   모든 수치는 data/site-data.json 및 부록 A 확정 수치표 기준
   ========================================================================== */

(function () {
  'use strict';

  // file:// 환경에서도 동일하게 동작하도록 확정된 site-data.json 스냅샷 포함
  var FALLBACK_DATA = {
    models: {
      '로지스틱 회귀': { acc: 0.7833333333333333, prec: 0.6804123711340206, rec: 0.4, f1: 0.5038167938931297, auc: 0.7834900731452457, prauc: 0.6264688856475762 },
      '의사결정나무': { acc: 0.7416666666666667, prec: 0.5595238095238095, rec: 0.28484848484848485, f1: 0.37751004016064255, auc: 0.705977011494253, prauc: 0.4787122770137082 },
      'XGBoost': { acc: 0.7783333333333333, prec: 0.6818181818181818, rec: 0.36363636363636365, f1: 0.4743083003952569, auc: 0.7797840473702542, prauc: 0.613163199947461 }
    },
    n: 3000,
    exit: 826,
    rate: 0.2753333333333333,
    by_emp: {
      '위탁': [1261, 0.37509912767644726],
      '직고용': [1739, 0.20299022426682]
    },
    by_region: {
      '강원·제주': [158, 0.2848101265822785],
      '경기·인천': [1080, 0.26944444444444443],
      '서울': [704, 0.2755681818181818],
      '영남': [468, 0.2606837606837607],
      '충청': [354, 0.2627118644067797],
      '호남': [236, 0.3432203389830508]
    },
    ttest: [
      { var: 'job_satisfaction', label: '직무 만족도 (5점)', d: -0.7575698951249501 },
      { var: 'injury_count_12m', label: '최근 12개월 부상 (회)', d: 0.41849205886477225 },
      { var: 'manager_1on1_count_6m', label: '1:1 면담 횟수 (6개월)', d: -0.40737505643300603 },
      { var: 'incentive_ratio', label: '성과급 비중', d: 0.39030340809411584 },
      { var: 'route_difficulty', label: '경로 난이도 (10점)', d: 0.38639036327476906 },
      { var: 'avg_daily_work_hours', label: '일 근무시간 (시간)', d: 0.38193846345665894 },
      { var: 'weekly_days_off', label: '주당 휴무일 (일)', d: -0.33604595145355215 },
      { var: 'tenure_months', label: '근속 개월', d: -0.27155317655618255 },
      { var: 'commute_minutes', label: '출퇴근 시간 (분)', d: 0.21800445250072667 },
      { var: 'avg_daily_deliveries', label: '일 배송량 (건)', d: 0.20632971205314307 },
      { var: 'night_shift_ratio', label: '야간 근무 비율', d: 0.14296664095307396 },
      { var: 'age', label: '나이 (세)', d: -0.09925272211628088 },
      { var: 'monthly_income_10k_krw', label: '월 소득 (만원)', d: -0.061709029728809574 }
    ],
    shap: {
      job_satisfaction: 0.38557007908821106,
      tenure_months: 0.27810603380203247,
      incentive_ratio: 0.2362159788608551,
      route_difficulty: 0.22277280688285828,
      avg_daily_work_hours: 0.2151661217212677,
      manager_1on1_count_6m: 0.19460634887218475,
      weekly_days_off: 0.1928177922964096,
      commute_minutes: 0.19260291755199432
    },
    base: 0.2732926309108734,
    whatif: {
      off: { mean: 0.21927998960018158, avoided: 162.0378875732422 },
      hrs: { mean: 0.22712500393390656, avoided: 138.50296020507812 },
      pkgA: { mean: 0.18009085953235626, avoided: 279.6053161621094 }
    },
    top_prof: {
      job_satisfaction: [2.599666666666667, 3.6395555555555554],
      manager_1on1_count_6m: [1.0466666666666666, 2.303703703703704],
      tenure_months: [11.25, 16.721481481481483],
      avg_daily_work_hours: [10.397333333333332, 9.828259259259259],
      weekly_days_off: [1.5533333333333332, 1.978888888888889],
      route_difficulty: [7.013999999999999, 5.322518518518518]
    }
  };

  var VAR_LABELS = {
    job_satisfaction: '직무 만족도',
    tenure_months: '근속 개월',
    incentive_ratio: '성과급 비중',
    route_difficulty: '경로 난이도',
    avg_daily_work_hours: '일 근무시간',
    manager_1on1_count_6m: '1:1 면담 횟수',
    weekly_days_off: '주당 휴무일',
    commute_minutes: '출퇴근 시간',
    injury_count_12m: '최근 12개월 부상',
    avg_daily_deliveries: '일 배송량',
    night_shift_ratio: '야간 근무 비율',
    age: '나이',
    monthly_income_10k_krw: '월 소득'
  };

  var COLORS = {
    blue: '#315E9E',
    blueLight: '#EAF1FA',
    slate: '#94A3B8',
    warn: '#C87936',
    ok: '#3D8065',
    grid: '#E5E8ED',
    text: '#20242B',
    muted: '#687385'
  };

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadData() {
    if (window.location.protocol === 'file:') {
      return Promise.resolve(FALLBACK_DATA);
    }
    return fetch('data/site-data.json')
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .catch(function () {
        return FALLBACK_DATA;
      });
  }

  function svgEl(tag, attrs, text) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, attrs[k]);
      });
    }
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function animateOnce(container, cb) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      cb();
      return;
    }
    var obs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          cb();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    obs.observe(container);
  }

  // 1. 전체 이탈 현황 도넛 차트
  function renderDonut(targetId, data) {
    var wrap = document.getElementById(targetId);
    if (!wrap) return;
    var total = data.n || 3000;
    var exitCnt = data.exit || 826;
    var stayCnt = total - exitCnt;
    var exitPct = (exitCnt / total) * 100;
    var stayPct = 100 - exitPct;

    var r = 68;
    var circ = 2 * Math.PI * r;
    var exitArc = (exitPct / 100) * circ;

    var svg = svgEl('svg', { viewBox: '0 0 380 200', class: 'chart-svg', role: 'img', 'aria-label': '전체 기사 3,000명 중 이탈 27.5%, 재직 72.5% 도넛 차트' });

    // Background track (재직)
    svg.appendChild(svgEl('circle', {
      cx: 105, cy: 100, r: r, fill: 'none', stroke: COLORS.blue, 'stroke-width': 26
    }));

    // Foreground arc (이탈)
    var arc = svgEl('circle', {
      cx: 105, cy: 100, r: r, fill: 'none', stroke: COLORS.warn, 'stroke-width': 26,
      'stroke-dasharray': '0 ' + circ,
      transform: 'rotate(-90 105 100)'
    });
    if (!reducedMotion) {
      arc.style.transition = 'stroke-dasharray 0.8s ease';
    }
    svg.appendChild(arc);

    svg.appendChild(svgEl('text', { x: 105, y: 96, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 22, 'font-weight': 800 }, exitPct.toFixed(1) + '%'));
    svg.appendChild(svgEl('text', { x: 105, y: 117, 'text-anchor': 'middle', fill: COLORS.muted, 'font-size': 12, 'font-weight': 600 }, '6개월 이탈률'));

    // Legend
    svg.appendChild(svgEl('rect', { x: 205, y: 56, width: 14, height: 14, rx: 3, fill: COLORS.warn }));
    svg.appendChild(svgEl('text', { x: 226, y: 68, fill: COLORS.text, 'font-size': 14, 'font-weight': 700 }, '이탈: ' + exitCnt.toLocaleString('ko-KR') + '명 (' + exitPct.toFixed(1) + '%)'));

    svg.appendChild(svgEl('rect', { x: 205, y: 94, width: 14, height: 14, rx: 3, fill: COLORS.blue }));
    svg.appendChild(svgEl('text', { x: 226, y: 106, fill: COLORS.text, 'font-size': 14, 'font-weight': 700 }, '재직: ' + stayCnt.toLocaleString('ko-KR') + '명 (' + stayPct.toFixed(1) + '%)'));

    svg.appendChild(svgEl('text', { x: 205, y: 142, fill: COLORS.muted, 'font-size': 12 }, '전체 분석 대상: ' + total.toLocaleString('ko-KR') + '명 (단위: 명, %)'));

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    animateOnce(wrap, function () {
      arc.setAttribute('stroke-dasharray', exitArc.toFixed(2) + ' ' + circ.toFixed(2));
    });
  }

  // 2. 고용형태별 & 지역별 이탈률 비교 막대그래프
  function renderEmpAndRegion(targetId, data) {
    var wrap = document.getElementById(targetId);
    if (!wrap) return;

    var items = [
      { group: '고용형태', label: '직고용', val: data.by_emp['직고용'][1] * 100, color: COLORS.blue },
      { group: '고용형태', label: '위탁', val: data.by_emp['위탁'][1] * 100, color: COLORS.warn },
      { group: '지역', label: '호남', val: data.by_region['호남'][1] * 100, color: COLORS.slate },
      { group: '지역', label: '강원·제주', val: data.by_region['강원·제주'][1] * 100, color: COLORS.slate },
      { group: '지역', label: '서울', val: data.by_region['서울'][1] * 100, color: COLORS.slate },
      { group: '지역', label: '경기·인천', val: data.by_region['경기·인천'][1] * 100, color: COLORS.slate },
      { group: '지역', label: '충청', val: data.by_region['충청'][1] * 100, color: COLORS.slate },
      { group: '지역', label: '영남', val: data.by_region['영남'][1] * 100, color: COLORS.slate }
    ];

    var W = 740, H = 300, padL = 52, padR = 24, padT = 36, padB = 52;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var maxY = 45;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '고용형태별 및 지역별 6개월 이탈률 막대그래프' });

    // Y gridlines
    [0, 10, 20, 30, 40].forEach(function (tick) {
      var y = padT + plotH - (tick / maxY) * plotH;
      svg.appendChild(svgEl('line', { x1: padL, x2: W - padR, y1: y, y2: y, stroke: COLORS.grid, 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: COLORS.muted, 'font-size': 11 }, tick + '%'));
    });

    // Overall average dashed line 27.5%
    var avgY = padT + plotH - (27.5 / maxY) * plotH;
    svg.appendChild(svgEl('line', { x1: padL, x2: W - padR, y1: avgY, y2: avgY, stroke: COLORS.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }));
    svg.appendChild(svgEl('text', { x: W - padR, y: avgY - 6, 'text-anchor': 'end', fill: COLORS.muted, 'font-size': 11, 'font-weight': 700 }, '전체 평균 27.5%'));

    // Divider between 고용형태 and 지역
    var divX = padL + plotW * (2.15 / 8.3);
    svg.appendChild(svgEl('line', { x1: divX, x2: divX, y1: padT, y2: padT + plotH, stroke: COLORS.grid, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
    svg.appendChild(svgEl('text', { x: padL + (divX - padL) / 2, y: 20, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 12, 'font-weight': 700 }, '고용형태 (p<0.001)'));
    svg.appendChild(svgEl('text', { x: divX + (W - padR - divX) / 2, y: 20, 'text-anchor': 'middle', fill: COLORS.muted, 'font-size': 12, 'font-weight': 700 }, '지역별 (p=0.26, 유의하지 않음)'));

    var bars = [];
    var step = plotW / items.length;
    items.forEach(function (it, idx) {
      var offset = idx >= 2 ? 12 : 0;
      var cx = padL + step * idx + step / 2 + offset * 0.4;
      var bw = Math.min(44, step * 0.56);
      var h = (it.val / maxY) * plotH;
      var y = padT + plotH - h;

      var rect = svgEl('rect', {
        x: cx - bw / 2, y: padT + plotH, width: bw, height: 0, rx: 4, fill: it.color
      });
      if (!reducedMotion) {
        rect.style.transition = 'y 0.65s ease, height 0.65s ease';
      }
      svg.appendChild(rect);
      bars.push({ rect: rect, y: y, h: h });

      svg.appendChild(svgEl('text', { x: cx, y: y - 7, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 12, 'font-weight': 700 }, it.val.toFixed(1) + '%'));
      svg.appendChild(svgEl('text', { x: cx, y: padT + plotH + 20, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 12 }, it.label));
    });

    svg.appendChild(svgEl('text', { x: padL, y: H - 10, fill: COLORS.muted, 'font-size': 11 }, '단위: 6개월 이탈률 (%) · 출처: P3_driver_attrition.csv (n=3,000)'));

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    animateOnce(wrap, function () {
      bars.forEach(function (b) {
        b.rect.setAttribute('y', b.y);
        b.rect.setAttribute('height', b.h);
      });
    });
  }

  // 3. Welch t-검정 효과 크기 (Cohen's d) 발산 막대그래프
  function renderCohenD(targetId, data) {
    var wrap = document.getElementById(targetId);
    if (!wrap) return;

    var rows = data.ttest.slice().sort(function (a, b) {
      return Math.abs(b.d) - Math.abs(a.d);
    });

    var W = 720, rowH = 30, padL = 165, padR = 56, padT = 34, padB = 40;
    var H = padT + rows.length * rowH + padB;
    var plotW = W - padL - padR;
    var minD = -0.9, maxD = 0.6;
    var zeroX = padL + ((0 - minD) / (maxD - minD)) * plotW;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '이탈자와 잔류자의 차이 크기 Cohen d 막대그래프' });

    [-0.8, -0.4, 0, 0.4].forEach(function (tick) {
      var x = padL + ((tick - minD) / (maxD - minD)) * plotW;
      svg.appendChild(svgEl('line', {
        x1: x, x2: x, y1: padT, y2: padT + rows.length * rowH,
        stroke: tick === 0 ? COLORS.text : COLORS.grid,
        'stroke-width': tick === 0 ? 1.5 : 1
      }));
      svg.appendChild(svgEl('text', { x: x, y: padT + rows.length * rowH + 16, 'text-anchor': 'middle', fill: COLORS.muted, 'font-size': 11 }, tick.toFixed(1)));
    });

    svg.appendChild(svgEl('text', { x: zeroX - 10, y: 18, 'text-anchor': 'end', fill: COLORS.blue, 'font-size': 11, 'font-weight': 700 }, '← 이탈자가 낮음'));
    svg.appendChild(svgEl('text', { x: zeroX + 10, y: 18, 'text-anchor': 'start', fill: COLORS.warn, 'font-size': 11, 'font-weight': 700 }, '이탈자가 높음 →'));

    var rects = [];
    rows.forEach(function (r, idx) {
      var yCenter = padT + idx * rowH + rowH / 2;
      var label = VAR_LABELS[r.var] || r.var;
      svg.appendChild(svgEl('text', { x: padL - 10, y: yCenter + 4, 'text-anchor': 'end', fill: COLORS.text, 'font-size': 12 }, label));

      var valX = padL + ((r.d - minD) / (maxD - minD)) * plotW;
      var xStart = r.d < 0 ? valX : zeroX;
      var width = Math.abs(valX - zeroX);
      var color = r.d < 0 ? COLORS.blue : COLORS.warn;

      var rect = svgEl('rect', {
        x: zeroX, y: yCenter - 9, width: 0, height: 18, rx: 3, fill: color
      });
      if (!reducedMotion) {
        rect.style.transition = 'x 0.65s ease, width 0.65s ease';
      }
      svg.appendChild(rect);
      rects.push({ rect: rect, x: xStart, width: width });

      var txtX = r.d < 0 ? valX - 6 : valX + 6;
      var anchor = r.d < 0 ? 'end' : 'start';
      var sign = r.d > 0 ? '+' : '';
      svg.appendChild(svgEl('text', { x: txtX, y: yCenter + 4, 'text-anchor': anchor, fill: COLORS.text, 'font-size': 11, 'font-weight': 700 }, sign + r.d.toFixed(2)));
    });

    svg.appendChild(svgEl('text', { x: padL, y: H - 6, fill: COLORS.muted, 'font-size': 11 }, "지표: Cohen's d (Welch t-검정, 다중 검정 보정 미적용)"));

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    animateOnce(wrap, function () {
      rects.forEach(function (b) {
        b.rect.setAttribute('x', b.x);
        b.rect.setAttribute('width', b.width);
      });
    });
  }

  // 4. 머신러닝 모델 비교 그룹 막대그래프 (3개 모델만 표시)
  function renderModelComparison(targetId, data) {
    var wrap = document.getElementById(targetId);
    if (!wrap) return;

    var order = ['로지스틱 회귀', 'XGBoost', '의사결정나무'];
    var metrics = [
      { key: 'auc', label: 'ROC-AUC', color: COLORS.blue },
      { key: 'prauc', label: 'PR-AUC', color: '#5A85C2' },
      { key: 'rec', label: '재현율', color: COLORS.warn }
    ];

    var W = 560, H = 280, padL = 48, padR = 20, padT = 40, padB = 46;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '로지스틱 회귀, XGBoost, 의사결정나무 모델 성능 비교 그래프' });

    // Legend
    metrics.forEach(function (m, i) {
      var lx = padL + i * 110;
      svg.appendChild(svgEl('rect', { x: lx, y: 10, width: 12, height: 12, rx: 2, fill: m.color }));
      svg.appendChild(svgEl('text', { x: lx + 17, y: 20, fill: COLORS.text, 'font-size': 12, 'font-weight': 600 }, m.label));
    });

    [0, 0.2, 0.4, 0.6, 0.8, 1.0].forEach(function (tick) {
      var y = padT + plotH - tick * plotH;
      svg.appendChild(svgEl('line', { x1: padL, x2: W - padR, y1: y, y2: y, stroke: COLORS.grid, 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: COLORS.muted, 'font-size': 11 }, tick.toFixed(1)));
    });

    var bars = [];
    var groupW = plotW / order.length;
    order.forEach(function (mName, gIdx) {
      var mObj = data.models[mName];
      var gx = padL + gIdx * groupW + groupW / 2;
      svg.appendChild(svgEl('text', { x: gx, y: padT + plotH + 22, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 13, 'font-weight': 700 }, mName));

      var bw = 34;
      var gap = 8;
      var startX = gx - ((metrics.length * bw + (metrics.length - 1) * gap) / 2);

      metrics.forEach(function (met, mIdx) {
        var val = mObj[met.key];
        var h = val * plotH;
        var y = padT + plotH - h;
        var x = startX + mIdx * (bw + gap);

        var rect = svgEl('rect', { x: x, y: padT + plotH, width: bw, height: 0, rx: 4, fill: met.color });
        if (!reducedMotion) {
          rect.style.transition = 'y 0.65s ease, height 0.65s ease';
        }
        svg.appendChild(rect);
        bars.push({ rect: rect, y: y, h: h });

        var valStr = met.key === 'rec' ? (val * 100).toFixed(1) + '%' : val.toFixed(3);
        svg.appendChild(svgEl('text', { x: x + bw / 2, y: y - 6, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 11, 'font-weight': 700 }, valStr));
      });
    });

    svg.appendChild(svgEl('text', { x: padL, y: H - 6, fill: COLORS.muted, 'font-size': 11 }, '검증 데이터 600명 기준 · 판정 기준 0.5 · 클래스 가중치 없음'));

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    animateOnce(wrap, function () {
      bars.forEach(function (b) {
        b.rect.setAttribute('y', b.y);
        b.rect.setAttribute('height', b.h);
      });
    });
  }

  // 5. XGBoost 변수 중요도 (SHAP 상위 8개) 가로 막대그래프
  function renderShapChart(targetId, data) {
    var wrap = document.getElementById(targetId);
    if (!wrap) return;

    var entries = Object.keys(data.shap).map(function (k) {
      return { key: k, label: VAR_LABELS[k] || k, val: data.shap[k] };
    });

    var W = 680, rowH = 34, padL = 130, padR = 64, padT = 20, padB = 42;
    var H = padT + entries.length * rowH + padB;
    var plotW = W - padL - padR;
    var maxVal = 0.42;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': 'XGBoost 변수 중요도 SHAP 상위 8개 가로 막대그래프' });

    [0, 0.1, 0.2, 0.3, 0.4].forEach(function (tick) {
      var x = padL + (tick / maxVal) * plotW;
      svg.appendChild(svgEl('line', { x1: x, x2: x, y1: padT, y2: padT + entries.length * rowH, stroke: COLORS.grid, 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: x, y: padT + entries.length * rowH + 16, 'text-anchor': 'middle', fill: COLORS.muted, 'font-size': 11 }, tick.toFixed(2)));
    });

    var bars = [];
    entries.forEach(function (e, idx) {
      var yc = padT + idx * rowH + rowH / 2;
      svg.appendChild(svgEl('text', { x: padL - 10, y: yc + 4, 'text-anchor': 'end', fill: COLORS.text, 'font-size': 12.5, 'font-weight': idx === 0 ? 700 : 500 }, (idx + 1) + '. ' + e.label));

      var w = (e.val / maxVal) * plotW;
      var rect = svgEl('rect', {
        x: padL, y: yc - 10, width: 0, height: 20, rx: 4,
        fill: idx === 0 ? COLORS.warn : COLORS.blue
      });
      if (!reducedMotion) {
        rect.style.transition = 'width 0.7s ease';
      }
      svg.appendChild(rect);
      bars.push({ rect: rect, w: w });

      svg.appendChild(svgEl('text', { x: padL + w + 8, y: yc + 4, fill: COLORS.text, 'font-size': 12, 'font-weight': 700 }, e.val.toFixed(3)));
    });

    svg.appendChild(svgEl('text', { x: padL, y: H - 6, fill: COLORS.muted, 'font-size': 11 }, '단위: 평균 |SHAP| (예측 기여도이며 인과관계가 아님)'));

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    animateOnce(wrap, function () {
      bars.forEach(function (b) { b.rect.setAttribute('width', b.w); });
    });
  }

  // 6. 고위험군(상위 10% = 300명) vs 나머지 비교 그래프
  function renderHighRiskChart(targetId, data) {
    var wrap = document.getElementById(targetId);
    if (!wrap) return;

    var specs = [
      { key: 'job_satisfaction', label: '직무 만족도 (5점)', max: 4.5, dec: 1 },
      { key: 'manager_1on1_count_6m', label: '1:1 면담 횟수', max: 3.0, dec: 1 },
      { key: 'tenure_months', label: '근속 개월', max: 20, dec: 0 },
      { key: 'avg_daily_work_hours', label: '일 근무시간 (h)', max: 12, dec: 1 },
      { key: 'weekly_days_off', label: '주당 휴무일 (일)', max: 2.5, dec: 1 },
      { key: 'route_difficulty', label: '경로 난이도 (10점)', max: 8.5, dec: 1 }
    ];

    var W = 740, H = 250, padL = 20, padR = 20, padT = 36, padB = 46;
    var colW = (W - padL - padR) / specs.length;
    var plotH = H - padT - padB;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '위험 상위 10% 300명과 나머지 2,700명 특성 비교 그래프' });

    // Legend
    svg.appendChild(svgEl('rect', { x: padL, y: 8, width: 12, height: 12, rx: 2, fill: COLORS.warn }));
    svg.appendChild(svgEl('text', { x: padL + 18, y: 18, fill: COLORS.text, 'font-size': 12, 'font-weight': 700 }, '상위 10% (300명)'));
    svg.appendChild(svgEl('rect', { x: padL + 145, y: 8, width: 12, height: 12, rx: 2, fill: COLORS.slate }));
    svg.appendChild(svgEl('text', { x: padL + 163, y: 18, fill: COLORS.text, 'font-size': 12, 'font-weight': 600 }, '나머지 (2,700명)'));

    var bars = [];
    specs.forEach(function (sp, idx) {
      var vals = data.top_prof[sp.key];
      var cx = padL + idx * colW + colW / 2;
      var bw = 26;

      svg.appendChild(svgEl('line', { x1: cx - 36, x2: cx + 36, y1: padT + plotH, y2: padT + plotH, stroke: COLORS.grid, 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: cx, y: padT + plotH + 22, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 11, 'font-weight': 600 }, sp.label));

      vals.forEach(function (v, vIdx) {
        var h = (v / sp.max) * plotH;
        var y = padT + plotH - h;
        var x = vIdx === 0 ? cx - bw - 3 : cx + 3;
        var color = vIdx === 0 ? COLORS.warn : COLORS.slate;

        var rect = svgEl('rect', { x: x, y: padT + plotH, width: bw, height: 0, rx: 4, fill: color });
        if (!reducedMotion) {
          rect.style.transition = 'y 0.65s ease, height 0.65s ease';
        }
        svg.appendChild(rect);
        bars.push({ rect: rect, y: y, h: h });

        var disp = sp.dec === 0 ? Math.round(v).toString() : v.toFixed(sp.dec);
        svg.appendChild(svgEl('text', { x: x + bw / 2, y: y - 6, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 11.5, 'font-weight': 700 }, disp));
      });
    });

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    animateOnce(wrap, function () {
      bars.forEach(function (b) {
        b.rect.setAttribute('y', b.y);
        b.rect.setAttribute('height', b.h);
      });
    });
  }

  // 7. What-if 시뮬레이션 막대그래프 (4개 시나리오만 표시, 면담/패키지B 제외)
  function renderWhatIfChart(targetId, data) {
    var wrap = document.getElementById(targetId);
    if (!wrap) return;

    var items = [
      { label: '기준 (현재)', val: data.base * 100, sub: '기준', color: COLORS.slate },
      { label: '휴무 +1일', val: data.whatif.off.mean * 100, sub: '−5.4%p (약 162명)', color: '#5A85C2' },
      { label: '근무 −1시간', val: data.whatif.hrs.mean * 100, sub: '−4.6%p (약 139명)', color: '#5A85C2' },
      { label: '핵심 패키지 (휴무+1 & 근무−1)', val: data.whatif.pkgA.mean * 100, sub: '−9.3%p (약 280명)', color: COLORS.ok }
    ];

    var W = 680, H = 290, padL = 52, padR = 24, padT = 34, padB = 58;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var maxY = 34;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': 'What-if 시뮬레이션 시나리오별 예상 이탈 확률 그래프' });

    [0, 10, 20, 30].forEach(function (tick) {
      var y = padT + plotH - (tick / maxY) * plotH;
      svg.appendChild(svgEl('line', { x1: padL, x2: W - padR, y1: y, y2: y, stroke: COLORS.grid, 'stroke-width': 1 }));
      svg.appendChild(svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: COLORS.muted, 'font-size': 11 }, tick + '%'));
    });

    var bars = [];
    var step = plotW / items.length;
    items.forEach(function (it, idx) {
      var cx = padL + idx * step + step / 2;
      var bw = 66;
      var h = (it.val / maxY) * plotH;
      var y = padT + plotH - h;

      var rect = svgEl('rect', { x: cx - bw / 2, y: padT + plotH, width: bw, height: 0, rx: 6, fill: it.color });
      if (!reducedMotion) {
        rect.style.transition = 'y 0.7s ease, height 0.7s ease';
      }
      svg.appendChild(rect);
      bars.push({ rect: rect, y: y, h: h });

      svg.appendChild(svgEl('text', { x: cx, y: y - 8, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 15, 'font-weight': 800 }, it.val.toFixed(1) + '%'));
      svg.appendChild(svgEl('text', { x: cx, y: padT + plotH + 20, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 12, 'font-weight': 700 }, it.label));
      svg.appendChild(svgEl('text', { x: cx, y: padT + plotH + 38, 'text-anchor': 'middle', fill: idx === 3 ? COLORS.ok : COLORS.muted, 'font-size': 11, 'font-weight': idx === 3 ? 700 : 500 }, it.sub));
    });

    svg.appendChild(svgEl('text', { x: padL, y: H - 6, fill: COLORS.muted, 'font-size': 11 }, '단위: 평균 예상 이탈 확률 (%) · 전체 3,000명 XGBoost 모델 시뮬레이션 기준'));

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    animateOnce(wrap, function () {
      bars.forEach(function (b) {
        b.rect.setAttribute('y', b.y);
        b.rect.setAttribute('height', b.h);
      });
    });
  }

  // 8. ROI 민감도 분석 막대그래프 (상위 10%, 1인당 비용별)
  function renderRoiSensitivityChart(targetId) {
    var wrap = document.getElementById(targetId);
    if (!wrap) return;

    var items = [
      { label: '30만원/인', roi: 159, color: COLORS.ok },
      { label: '60만원/인 (기준 가정)', roi: 29, color: COLORS.blue },
      { label: '100만원/인', roi: -22, color: COLORS.warn },
      { label: '150만원/인', roi: -48, color: COLORS.warn }
    ];

    var W = 620, H = 270, padL = 56, padR = 24, padT = 36, padB = 46;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var minY = -60, maxY = 180;
    var zeroY = padT + (maxY / (maxY - minY)) * plotH;

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart-svg', role: 'img', 'aria-label': '위험 상위 10% 적용 시 1인당 비용별 ROI 민감도 그래프' });

    [-50, 0, 50, 100, 150].forEach(function (tick) {
      var y = padT + ((maxY - tick) / (maxY - minY)) * plotH;
      svg.appendChild(svgEl('line', {
        x1: padL, x2: W - padR, y1: y, y2: y,
        stroke: tick === 0 ? COLORS.text : COLORS.grid,
        'stroke-width': tick === 0 ? 1.5 : 1
      }));
      svg.appendChild(svgEl('text', { x: padL - 8, y: y + 4, 'text-anchor': 'end', fill: COLORS.muted, 'font-size': 11 }, (tick > 0 ? '+' : '') + tick + '%'));
    });

    svg.appendChild(svgEl('text', { x: W - padR, y: 18, 'text-anchor': 'end', fill: COLORS.muted, 'font-size': 11.5, 'font-weight': 700 }, '손익분기 비용 ≈ 77.6만원/인 (이탈 비용 400만원 가정)'));

    var bars = [];
    var step = plotW / items.length;
    items.forEach(function (it, idx) {
      var cx = padL + idx * step + step / 2;
      var bw = 56;
      var yVal = padT + ((maxY - it.roi) / (maxY - minY)) * plotH;
      var yTop = it.roi >= 0 ? yVal : zeroY;
      var h = Math.abs(yVal - zeroY);

      var rect = svgEl('rect', { x: cx - bw / 2, y: zeroY, width: bw, height: 0, rx: 4, fill: it.color });
      if (!reducedMotion) {
        rect.style.transition = 'y 0.65s ease, height 0.65s ease';
      }
      svg.appendChild(rect);
      bars.push({ rect: rect, y: yTop, h: h });

      var lblY = it.roi >= 0 ? yTop - 7 : yTop + h + 15;
      var txt = (it.roi > 0 ? '+' : '') + it.roi + '%';
      svg.appendChild(svgEl('text', { x: cx, y: lblY, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 13, 'font-weight': 800 }, txt));
      svg.appendChild(svgEl('text', { x: cx, y: padT + plotH + 22, 'text-anchor': 'middle', fill: COLORS.text, 'font-size': 12, 'font-weight': 600 }, it.label));
    });

    svg.appendChild(svgEl('text', { x: padL, y: H - 6, fill: COLORS.muted, 'font-size': 11 }, '[가정 기반] 1인당 지원 비용 변화에 따른 상위 10%(300명) ROI 민감도'));

    wrap.innerHTML = '';
    wrap.appendChild(svg);

    animateOnce(wrap, function () {
      bars.forEach(function (b) {
        b.rect.setAttribute('y', b.y);
        b.rect.setAttribute('height', b.h);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var needsCharts = document.querySelector('[data-chart]');
    if (!needsCharts) return;

    loadData().then(function (data) {
      if (document.getElementById('chartDonut')) renderDonut('chartDonut', data);
      if (document.getElementById('chartEmpRegion')) renderEmpAndRegion('chartEmpRegion', data);
      if (document.getElementById('chartCohenD')) renderCohenD('chartCohenD', data);
      if (document.getElementById('chartModels')) renderModelComparison('chartModels', data);
      if (document.getElementById('chartShap')) renderShapChart('chartShap', data);
      if (document.getElementById('chartHighRisk')) renderHighRiskChart('chartHighRisk', data);
      if (document.getElementById('chartWhatIf')) renderWhatIfChart('chartWhatIf', data);
      if (document.getElementById('chartRoiSensitivity')) renderRoiSensitivityChart('chartRoiSensitivity');
    });
  });
})();
