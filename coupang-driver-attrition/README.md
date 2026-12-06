# 쿠팡 배송기사 이탈 예측과 리텐션 정책

한림대학교 경영학과 **AI 스마트워크** 기말 과제 프로젝트 웹사이트입니다.  
교육용 가상 데이터(`P3_driver_attrition.csv`, 3,000명 × 17열)를 기반으로 배송기사의 6개월 내 이탈 요인을 분석하고, 예측 모델(로지스틱 회귀, 의사결정나무, XGBoost) 비교와 What-if 시뮬레이션, 가정 기반 ROI 분석을 통해 실행 가능한 리텐션 정책을 제안합니다.

- **발표자:** 왕린 (한림대학교 경영학과, 학번 20238003)
- **담당교수:** 황현석
- **언어:** 한국어 단일 언어
- **디자인:** Minimal Modern (Soft White `#F7F8FA` / Deep Blue `#315E9E`)

---

## 1. 웹사이트 목적

교수자와 방문자가 본 프로젝트의 **문제 정의 → 데이터 분석 → 머신러닝 예측 → 리텐션 정책(시뮬레이션·가정 기반 ROI) → 최종 보고서·Motion Effect → 결론 및 AI 활용 흐름**을 한눈에 이해할 수 있도록 구성된 7페이지 정적 웹사이트입니다.

---

## 2. 페이지 구성 (7페이지)

| 순서 | 페이지명 | 파일명 | 주요 내용 |
|---|---|---|---|
| 1 | 프로젝트 소개 | `index.html` | 해결할 문제, 핵심 메시지, 확정 지표 카드 6종(카운트업), 제안 4가지 미리보기 |
| 2 | 데이터 분석 | `analysis.html` | 데이터 개요, 변수 16개 설명, Welch t-검정·카이제곱 검정, 3개 모델 비교, SHAP 변수 중요도, 고위험군(상위 10%) 분석 |
| 3 | 리텐션 정책 | `policy.html` | 최종 제안 4가지, What-if 시뮬레이션, 상위 10% 선제 관리, 가정 기반 ROI 및 민감도, 6개월 실행 계획 |
| 4 | 최종 보고서 | `report.html` | 19쪽 최종 보고서 목차(1~10장), 내장 PDF 뷰어(e-book 열람), PDF 다운로드 및 새 창 열기 |
| 5 | Motion Effect | `motion.html` | 30초 5장면 Motion Effect HTML 재생 페이지(브라우저 한국어 TTS 내레이션·자막·배경음악 포함) |
| 6 | 최종 결론 | `conclusion.html` | 핵심 결론 4가지, 기대 효과, 분석의 한계 7가지 및 대응 방안 |
| 7 | AI 활용 | `ai.html` | ChatGPT·Antigravity·Claude·GitHub·Netlify 5단계 작업 흐름 및 검증 원칙 |

---

## 3. 사용 기술

- **Frontend:** HTML5, CSS3 (Custom Properties, Grid/Flexbox, Responsive Media Queries), Vanilla JavaScript (ES5/ES6, SVG 차트 렌더링, IntersectionObserver 애니메이션, Web Audio/HTMLAudioElement 플로팅 플레이어)
- **Font:** Pretendard CDN (미연결 시 Noto Sans KR / 맑은 고딕 시스템 폰트 폴백)
- **Build Tool:** 없음 (GitHub + Netlify 정적 배포 최적화)

---

## 4. 폴더 구조

```text
coupang-driver-attrition/
├── index.html
├── analysis.html
├── policy.html
├── report.html
├── motion.html
├── conclusion.html
├── ai.html
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── motion.css
├── js/
│   ├── main.js
│   ├── charts.js
│   ├── animations.js
│   └── audio-player.js
├── assets/
│   ├── charts/
│   │   ├── f4.png            # 모델별 ROC 곡선 (보고서 그림 4)
│   │   └── ai-flow.png       # AI 활용 5단계 흐름도 (보고서 그림 10)
│   ├── docs/
│   │   └── final-report.pdf  # 최종 재작성 보고서 PDF (19쪽)
│   └── audio/
│       └── background-ambient.mp3
├── motion/
│   └── index.html            # 수정된 30초 Motion Effect 원본 (단일 파일)
├── data/
│   └── site-data.json        # 확정 수치 JSON
├── DEPLOYMENT_AND_CHECKLIST.md
├── .gitignore
└── README.md
```

---

## 5. 로컬 실행 방법

1. 브라우저에서 `index.html`을 직접 열어 확인할 수 있습니다(`data/site-data.json` 폴백 데이터 내장).
2. PDF 내장 뷰어, 오디오 연속 재생 등 모든 기능을 실제 배포 환경과 동일하게 테스트하려면 간단한 로컬 HTTP 서버로 실행하는 것을 권장합니다.

```powershell
# Python 3 내장 서버 실행 예시
cd coupang-driver-attrition
python -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

---

## 6. 분석 데이터 및 시각화 출처

- **확정 수치 데이터:** `data/site-data.json` (원본 가상 데이터 `P3_driver_attrition.csv` 3,000행 × 17열 기준, 학습 80% / 검증 20%, `random_state=42`, 클래스 가중치 없음)
- **인터랙티브 SVG 차트:** `js/charts.js`에서 `data/site-data.json` 수치를 기반으로 직접 렌더링
- **보고서 PNG 시각화:** `assets/charts/f4.png` (ROC 곡선), `assets/charts/ai-flow.png` (AI 흐름도)

---

## 7. 최종 보고서 PDF 위치

- 파일 경로: `assets/docs/final-report.pdf` (19쪽 재작성 최종본)
- 열람 페이지: `report.html` 내장 PDF 뷰어 및 다운로드 버튼

---

## 8. Motion Effect 구성 및 실행 방법

- 파일 경로: `motion/index.html` (기존 `P3_Driver_Attrition_MotionEffect.html` 수정본을 내용·디자인·길이 변경 없이 그대로 연결)
- 구성: 30초, 5장면 (Scene 1 문제 제기 → Scene 2 위험 요인 → Scene 3 이탈 예측 → Scene 4 해결방안 → Scene 5 기대 방향)
- 실행: `motion.html` 접속 후 화면 중앙 재생 버튼 클릭 (Chrome 또는 Edge 브라우저 권장, 한국어 TTS 미지원 시 자막 및 설명 패널로 진행)

---

## 9. 배경음악 출처 및 라이선스 안내

- 파일 경로: `assets/audio/background-ambient.mp3`
- 출처: 프로젝트에 포함된 `P3_Driver_Attrition_MotionEffect.html` 내부의 임베디드 앰비언트 음원(`Lavf60.16.100` 인코딩 MP3, 약 288KB)을 추출하여 배치했습니다.
- 사용 안내: 외부 공개 배포 전 원 음원의 저작권/CC0 라이선스 문서를 별도로 보관하거나, 필요 시 확인된 로열티 프리(예: Pixabay / FreePD CC0) MP3 파일로 교체한 뒤 본 항목에 제작자·라이선스·원본 URL을 추가하세요.
- 재생 정책: 자동 재생을 금지하며 사용자가 우측 하단 플로팅 플레이어의 재생 버튼을 눌러야 시작합니다.

---

## 10. GitHub 저장소 및 Netlify 배포 안내

상세한 업로드 절차, 제외 파일 주의사항, 배포 설정 및 최종 검수 체크리스트는 [DEPLOYMENT_AND_CHECKLIST.md](DEPLOYMENT_AND_CHECKLIST.md)를 참고하세요.

- **권장 GitHub 저장소명:** `coupang-driver-attrition` (URL 작성란: 배포 후 기입)
- **Netlify Publish directory:** 저장소 루트 (`index.html` 위치), Build command 비움
- **Netlify 배포 주소:** 배포 후 기입

---

## 11. 데이터 해석상의 한계

1. 본 데이터(`P3_driver_attrition.csv`)는 **교육용 가상 데이터**이며 실제 쿠팡의 공식 통계가 아닙니다.
2. 통계적 차이와 SHAP 변수 중요도는 예측 기여도일 뿐 **인과관계를 입증하지 않습니다.**
3. What-if 시뮬레이션(27.3% → 약 18.0%)은 모델 기반 예측치이며 실제 정책 효과는 시범 운영으로 검증해야 합니다.
4. ROI 수치(이탈 1건 400만원, 지원 1인당 60만원)는 **명시적 가정**에 기반한 추정치입니다.
5. 위탁 기사 대상 정책은 근로자성 이슈 예방을 위해 노무·법무 검토 후 지원·권고 형태로 설계해야 합니다.

---

## 12. 저작권 및 개인정보 보호 안내

- 개인 식별 정보, 원본 CSV(`P3_driver_attrition.csv`), 개인별 위험 점수 파일은 공개 웹 저장소에 포함하지 않았습니다.
- 사이트에는 집계 및 익명화된 통계 수치와 최종 보고서·시각화 자료만 게시합니다.
