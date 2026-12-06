# GitHub 업로드 · Netlify 배포 가이드 및 최종 테스트 체크리스트

## 1. GitHub 업로드 안내

### 1.1 저장소 생성
1. GitHub에 로그인한 뒤 `New repository`를 선택합니다.
2. 저장소 이름을 `coupang-driver-attrition`으로 설정합니다.
3. 공개 여부(Public/Private)는 교수자 제출 요건과 자료 공개 가능성을 확인해 선택합니다.

### 1.2 업로드 대상 및 제외 대상
- **업로드 대상:** `coupang-driver-attrition/` 폴더 안의 모든 파일 (`index.html` 등 7개 HTML, `css/`, `js/`, `assets/`, `motion/`, `data/site-data.json`, `README.md`, `.gitignore`)
- **업로드 금지:** 원본 CSV(`P3_driver_attrition.csv`), 개인별 위험 점수 파일, API 키·인증 토큰, 공개 권한 없는 이미지·음원, 미사용 임시 파일

### 1.3 업로드 방법
```powershell
cd coupang-driver-attrition
git init
git add .
git commit -m "Build coupang driver attrition website (revised final plan)"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/coupang-driver-attrition.git
git push -u origin main
```
웹 UI로 올릴 경우 `Add file` → `Upload files`에서 `coupang-driver-attrition/` **내부 파일 전체**를 드래그하여 `index.html`이 저장소 루트에 위치하도록 업로드합니다.

---

## 2. Netlify 배포 안내

1. Netlify 로그인 후 `Add new site` → `Import an existing project` → `GitHub` 선택
2. `coupang-driver-attrition` 저장소 선택
3. 빌드 설정:
   - **Build command:** 비워 둠 (정적 HTML/CSS/JS 사이트)
   - **Publish directory:** `/` 또는 비워 둠 (`index.html`이 루트에 있는 상태)
4. `Deploy site` 실행 후 발급된 URL에서 7개 페이지와 PDF, Motion Effect, 배경음악이 모두 정상 작동하는지 확인합니다.

---

## 3. 웹사이트 최종 테스트 체크리스트

### 페이지 및 내비게이션
- [x] 7개 페이지(`index.html`, `analysis.html`, `policy.html`, `report.html`, `motion.html`, `conclusion.html`, `ai.html`)가 모두 존재한다.
- [x] 고정 상단 메뉴가 모든 페이지에 동일하게 표시된다.
- [x] 메뉴 링크 및 현재 페이지 활성 표시가 정상 작동한다.
- [x] 하단 이전/다음 페이지 링크가 정상 작동한다.

### 콘텐츠 및 데이터 정확성
- [x] 모든 숫자가 `data/site-data.json` 및 「부록 A. 확정 수치표」와 일치한다.
- [x] 금지된 구버전 수치(`18.9%`, `16.1%`, `22.4%`, `2.85배`, `+78.8%`, `Random Forest`, `면담 시나리오`, 고위험군 실제 이탈률)가 사이트 어디에도 없다.
- [x] 최종 제안 4가지가 모든 페이지에서 동일하며 1:1 면담은 정책·시나리오에서 제외되었다.
- [x] ROI에 `가정` 배지가 붙어 있으며, What-if 아래에 필수 주의 문구 5가지가 표시된다.
- [x] `ai.html`에 제공된 5단계 흐름과 검증 원칙이 있으며 프롬프트를 임의로 지어내지 않았다.
- [x] 결측치·중복 여부는 원본 CSV 미제공으로 임의 작성하지 않고 확인 필요로 표시했다.

### 디자인·반응형·기능
- [x] Minimal Modern 디자인(`#F7F8FA`, `#FFFFFF`, `#315E9E`)이 일관 적용되었다.
- [x] PC, 태블릿, 모바일에서 가로 스크롤 없이 레이아웃과 표·그래프가 정상 표시된다.
- [x] 로딩 애니메이션, 스크롤 진행 표시줄, 스크롤 등장, KPI 카운트업, 맨 위로 버튼이 정상 작동한다.
- [x] 우측 하단 배경음악 플레이어가 자동 재생 없이 사용자 클릭으로 재생·일시정지·음량·음소거를 지원한다.
- [x] `report.html`에서 PDF 내장 열람 및 다운로드가 작동한다.
- [x] `motion.html`에서 수정된 30초 Motion Effect가 정상 연결·재생된다.
