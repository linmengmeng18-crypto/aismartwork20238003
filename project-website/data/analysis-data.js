/* ==========================================================================
   analysis-data.js — 쿠팡 배송기사 이탈 예측과 리텐션 정책 확정 분석 데이터
   출처: P3_배송기사_이탈예측_최종보고서.pdf & P3_driver_attrition.csv (3,000명)
   ========================================================================== */

window.ANALYSIS_DATA = {
  meta: {
    projectTitle: '쿠팡 배송기사 이탈 예측과 리텐션 정책',
    subtitle: '데이터 기반 이탈 요인 분석과 선제 관리 제안',
    author: '왕린',
    affiliation: '한림대학교 경영학과',
    course: 'AI 스마트워크',
    dataFile: 'P3_driver_attrition.csv',
    dataDisclaimer: '본 분석 데이터는 교육용 가상(합성) 데이터이며 실제 쿠팡의 공식 통계가 아닙니다.'
  },

  overview: {
    totalDrivers: 3000,
    attritedDrivers: 826,
    retainedDrivers: 2174,
    actualAttritionRate: 27.5, // 826 / 3,000 = 27.53%
    variablesCount: 16,
    columnsTotal: 17,
    missingValues: 0,
    consignedCount: 1261,
    directCount: 1739,
    consignedRate: 37.5,
    directRate: 20.3,
    xgboostAuc: 0.780,
    highRiskCount: 300,
    simBaselineRate: 27.3,
    simPackageRate: 18.0
  },

  employment: {
    labels: ['직고용', '위탁'],
    counts: [1739, 1261],
    rates: [20.3, 37.5],
    ratioText: '약 1.8배',
    chiSquare: 107.7,
    pValue: '<0.001',
    cramerV: 0.19
  },

  regions: {
    pValue: 0.26,
    note: '지역별 이탈률 차이는 통계적으로 유의하지 않음 (p=0.26)',
    items: [
      { name: '호남', n: 236, rate: 34.3 },
      { name: '강원·제주', n: 158, rate: 28.5 },
      { name: '서울', n: 704, rate: 27.6 },
      { name: '경기·인천', n: 1080, rate: 26.9 },
      { name: '충청', n: 354, rate: 26.3 },
      { name: '영남', n: 468, rate: 26.1 }
    ]
  },

  workEnvByEmp: [
    { key: '1on1', label: '6개월 1:1 면담 평균', unit: '회', direct: 3.0, consigned: 1.1 },
    { key: 'deliveries', label: '일 배송량', unit: '건', direct: 219, consigned: 270 },
    { key: 'workHours', label: '일 근무시간', unit: '시간', direct: 9.7, consigned: 10.2 },
    { key: 'satisfaction', label: '직무 만족도 (5점)', unit: '점', direct: 3.68, consigned: 3.33 },
    { key: 'incentive', label: '성과급 비중', unit: '비중', direct: 0.15, consigned: 0.45 }
  ],

  groupComparison: [
    { label: '직무 만족도 (5점)', attrited: 3.13, retained: 3.69, d: -0.76, unit: '점', direction: '이탈자가 낮음' },
    { label: '1:1 면담 횟수 (6개월)', attrited: 1.66, retained: 2.37, d: -0.41, unit: '회', direction: '이탈자가 적음' },
    { label: '일 근무시간 (시간)', attrited: 10.14, retained: 9.79, d: 0.38, unit: '시간', direction: '이탈자가 긺' },
    { label: '주당 휴무일 (일)', attrited: 1.77, retained: 2.00, d: -0.34, unit: '일', direction: '이탈자가 적음' },
    { label: '경로 난이도 (10점)', attrited: 6.21, retained: 5.22, d: 0.39, unit: '점', direction: '이탈자가 높음' },
    { label: '성과급 비중', attrited: 0.32, retained: 0.26, d: 0.39, unit: '비중', direction: '이탈자가 높음' },
    { label: '근속 개월', attrited: 13.7, retained: 17.1, d: -0.27, unit: '개월', direction: '이탈자가 짧음' },
    { label: '월 소득 (만원)', attrited: 358, retained: 362, d: -0.06, unit: '만원', direction: '차이 작음 (p=0.14)' }
  ],

  cohenDAll: [
    { label: '직무 만족도', d: -0.76 },
    { label: '최근 12개월 부상', d: 0.42 },
    { label: '1:1 면담 횟수', d: -0.41 },
    { label: '성과급 비중', d: 0.39 },
    { label: '경로 난이도', d: 0.39 },
    { label: '일 근무시간', d: 0.38 },
    { label: '주당 휴무일', d: -0.34 },
    { label: '근속 개월', d: -0.27 },
    { label: '출퇴근 시간', d: 0.22 },
    { label: '일 배송량', d: 0.21 },
    { label: '야간 근무 비율', d: 0.14 },
    { label: '나이', d: -0.10 },
    { label: '월 소득', d: -0.06 }
  ],

  models: [
    { name: '로지스틱 회귀', accuracy: 78.3, precision: 68.0, recall: 40.0, auc: 0.783, note: '표준화 적용, 가중치 없음' },
    { name: '의사결정나무(깊이 5)', accuracy: 74.2, precision: 56.0, recall: 28.5, auc: 0.706, note: '최대 깊이 5, 잎 최소 10명' },
    { name: 'XGBoost', accuracy: 77.8, precision: 68.2, recall: 36.4, auc: 0.780, note: '변수 영향·시뮬레이션 활용 모델' }
  ],

  shapTop8: [
    { rank: 1, label: '직무 만족도', value: 0.386 },
    { rank: 2, label: '근속 개월', value: 0.278 },
    { rank: 3, label: '성과급 비중', value: 0.236 },
    { rank: 4, label: '경로 난이도', value: 0.223 },
    { rank: 5, label: '일 근무시간', value: 0.215 },
    { rank: 6, label: '1:1 면담 횟수', value: 0.195 },
    { rank: 7, label: '주당 휴무일', value: 0.193 },
    { rank: 8, label: '출퇴근 시간', value: 0.193 }
  ],

  simulation: [
    { id: 'base', label: '현재 (기준)', rate: 27.3, diffText: '-', avoided: 0, desc: '현재 조건 기준 전체 3,000명의 모델 평균 예상 이탈 확률입니다.' },
    { id: 'off', label: '휴무일 +1일', rate: 21.9, diffText: '-5.4%p', avoided: 162, desc: '주당 휴무일을 1일 추가(상한 3일)할 때 예상 이탈 확률이 21.9%로 낮아집니다. (이미 주 3일인 595명은 미적용)' },
    { id: 'hours', label: '근무시간 -1시간', rate: 22.7, diffText: '-4.6%p', avoided: 139, desc: '일 근무시간을 1시간 줄일 때(하한 6시간) 예상 이탈 확률이 22.7%로 낮아집니다. (8시간 미만 48명은 외삽 주의)' },
    { id: 'package', label: '휴무 +1일 및 근무 -1시간', rate: 18.0, diffText: '-9.3%p', avoided: 280, desc: '핵심 복합 패키지 적용 시 예상 이탈 확률이 18.0%까지 낮아지며 약 280명의 이탈 감소가 예측됩니다.' }
  ],

  highRisk: {
    count: 300,
    threshold: 0.59,
    meanRiskBefore: 70.5,
    meanRiskAfter: 51.1,
    avoided: 58,
    consignedCount: 235,
    consignedPct: 78,
    capturePct: 31,
    comparison: [
      { label: '직무 만족도 (5점)', top10: 2.6, rest: 3.6 },
      { label: '1:1 면담 횟수 (6개월)', top10: 1.0, rest: 2.3 },
      { label: '근속 개월', top10: 11.2, rest: 16.7 },
      { label: '일 근무시간 (시간)', top10: 10.4, rest: 9.8 },
      { label: '주당 휴무일 (일)', top10: 1.6, rest: 2.0 },
      { label: '경로 난이도 (10점)', top10: 7.0, rest: 5.3 }
    ]
  },

  roi: {
    assumptions: {
      exitCostPerDriverManwon: 400,
      supportCostPerDriverManwon: 60,
      breakEvenTop10Manwon: 77.6
    },
    targets: [
      { label: '전체 기사', n: 3000, cost: '18.0억원', saving: '11.2억원', roi: -38, breakEven: '37.3만원/인' },
      { label: '위탁 기사 전체', n: 1261, cost: '7.6억원', saving: '6.3억원', roi: -16, breakEven: '50.2만원/인' },
      { label: '위험 상위 10%', n: 300, cost: '1.8억원', saving: '2.3억원', roi: 29, breakEven: '77.6만원/인' }
    ],
    sensitivity: [
      { costLabel: '30만원/인', roi: 159 },
      { costLabel: '60만원/인 (가정)', roi: 29 },
      { costLabel: '100만원/인', roi: -22 },
      { costLabel: '150만원/인', roi: -48 }
    ]
  },

  roadmap: [
    { step: '1단계', period: '1~2개월', task: '위탁 기사 근무 환경 점검, 위험 상위 10%(300명) 명단 확정', metric: '점검 건수, 직무 만족도' },
    { step: '2단계', period: '3~4개월', task: '시범 그룹에 휴무 +1일·근무 -1시간 적용, 비교 그룹과 비교', metric: '이탈률 차이, 배송 지연 여부' },
    { step: '3단계', period: '5~6개월', task: '효과와 실제 비용 검증 후 확대 여부 결정', metric: '실제 ROI, 이탈률' }
  ]
};
