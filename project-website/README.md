# 쿠팡 배송기사 이탈 예측과 리텐션 정책

한림대학교 경영학과 **AI 스마트워크** 기말 과제 프로젝트 웹사이트입니다.  
네이비 블루(`#102747`)와 골드(`#D6AF43`) 컬러 시스템을 기반으로 최종 보고서(`P3_배송기사_이탈예측_최종보고서.pdf`)의 분석 결과, 머신러닝 모델 비교, What-if 시뮬레이션, 리텐션 정책 및 가정 기반 ROI를 10개 페이지로 구성했습니다.

- **작성자:** 왕린 (한림대학교 경영학과)
- **기술 스택:** HTML5, CSS3, Vanilla JavaScript (정적 웹사이트, 빌드 도구 없음)
- **배포 대상:** GitHub + Netlify

---

## 1. 페이지 구성 (10페이지)

1. `index.html` — 홈 (Hero, 핵심 지표 6종 카운트업, 주요 결과 미리보기)
2. `pages/about.html` — 프로젝트 소개 (문제 상황, 분석 목적, 3가지 질문, 데이터 개요)
3. `pages/data-analysis.html` — 데이터 분석 (고용형태·지역별 이탈률, 근무 환경 비교, 이탈자·잔류자 Welch t-검정 및 Cohen's d)
4. `pages/prediction-model.html` — AI 예측 모델 (로지스틱 회귀·의사결정나무·XGBoost 비교, SHAP 변수 중요도)
5. `pages/simulation.html` — 시뮬레이션 (시나리오 선택형 인터랙티브 차트, 한계 명시)
6. `pages/retention-policy.html` — 리텐션 정책 (정책 4축, 고위험군 300명 비교, 윤리 원칙)
7. `pages/roi-roadmap.html` — ROI 및 실행 계획 (가정 기반 ROI, 비용 민감도, 6개월 3단계 로드맵)
8. `pages/conclusion.html` — 최종 결론 (핵심 결론 5가지, 한계 7가지, 최종 제안 문구)
9. `pages/report.html` — 보고서 보기 (온라인 PDF 뷰어 및 다운로드)
10. `pages/project-log.html` — 프로젝트 기록 (AI 활용 5단계, 검증 원칙, Motion Effect 링크)

---

## 2. 배경음악 출처 및 라이선스 안내

우측 하단 음악 컨트롤러에서 아래 3곡을 선택해 재생·일시정지·음소거·볼륨 조절·전체 종료할 수 있습니다(첫 방문 시 자동 재생 금지).

- **Ambient Technology** (`assets/music/ambient-technology.mp3`): 프로젝트 내 `P3_Driver_Attrition_MotionEffect.html`에 포함된 자체 인코딩 앰비언트 음원 추출본
- **Soft Piano** (`assets/music/soft-piano.wav`): 본 프로젝트용으로 직접 합성 제작한 저작권 프리 피아노 루프 음원
- **Corporate Background** (`assets/music/corporate-background.wav`): 본 프로젝트용으로 직접 합성 제작한 저작권 프리 비즈니스 앰비언트 루프 음원

---

## 3. GitHub 및 Netlify 배포 방법

1. `project-website/` 폴더 안의 모든 파일(`index.html`이 루트에 위치하도록)을 GitHub 저장소에 업로드합니다. (`.gitignore` 설정에 의해 원본 CSV·개인별 위험 점수 파일은 제외됩니다.)
2. Netlify에서 해당 GitHub 저장소를 연결합니다.
3. **Build command**는 비워 두고, **Publish directory**를 저장소 루트(`/`)로 지정한 뒤 **Deploy site**를 실행합니다.

---

## 4. 개인정보 및 데이터 해석 안내

- 공개 페이지에는 이름·소속·과목 정보만 포함하며 학번, 연락처, 원본 CSV(`P3_driver_attrition.csv`), 개인별 위험 점수 데이터는 공개 저장소에 포함하지 않았습니다.
- 분석 데이터는 교육용 가상 데이터이며 실제 쿠팡의 공식 통계가 아닙니다.
