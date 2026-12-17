# PROGRESS.md

최종 업데이트: 2026-12-17

## 프로젝트 개요

- 프로젝트명: Abyssion (어비션)
- 심해와 우주를 테마로 한 몰입형 복합문화공간 웹사이트
- 부산 영도의 폐산업시설을 재해석한 공간
- 작업 경로: C:\GitHub\portfolio\Abyssion
- 작업 규칙은 AGENTS.md를 기준으로 한다.

## 현재 작업 범위

- 메인페이지 전체 및 VR 체험 3종 제작. 메인페이지의 Deep Archive 섹션은 정상적으로 구현한다.
- ARCHIVE 서브페이지 제작 및 연결은 보류한다.
- 이번 대화의 01. Common 범위: index.html 기본 골격, css/common.css, js/common.js, 공통 디자인 시스템, 헤더 및 드롭다운 메뉴, 푸터, TOP 버튼.
- 현재 작업은 헤더를 최종 GNB Full Dropdown 구조로 변경하는 것이다. index.html·css/common.css·js/common.js의 헤더 관련 코드와 문서만 수정하며 기존 헤더 크기·폰트·로고·메뉴 좌표 및 다른 영역은 유지한다.
- Main Visual·다른 섹션의 상세 디자인은 제외하며 테스트용 더미 콘텐츠·섹션 높이를 추가하지 않는다. main.css와 main.js는 02. Main Visual 단계에서 생성한다.

## 01. Common 최종 상태

- 공통 구조·디자인 시스템·헤더/드롭다운·Footer·TOP 버튼 구현 및 현재 가능한 검증을 완료했다. 아래의 후속 검증 항목을 포함해 모든 UI가 최종 검증됐다는 의미는 아니다.
- 단계 누적 생성 파일: index.html, css/common.css, js/common.js. 기존 css/reset.css를 변경 없이 연결했다.
- 이번 최종 검증의 변경 파일: js/common.js, AGENTS.md, PROGRESS.md. index.html·reset.css·common.css의 디자인과 기존 에셋은 유지했다.
- 최종 해시 비교로 index.html·reset.css·common.css 및 기존 에셋 106개가 검증 시작 전과 동일함을 확인했다. 연결 경로의 실제 파일명 대소문자도 점검해 GitHub Pages의 대소문자 구분 환경을 고려했다.
- 다음 작업은 **02. Main Visual**이다. 이번 검증에서는 해당 구현, main.css·main.js 생성, Commit·Push를 실행하지 않았다.

| 검증 구분 | 결과 및 실제 확인 범위 |
|---|---|
| 파일·구조·경로 | HTML5/ko/UTF-8/viewport, Header→Main 7개 섹션→Footer→TOP, 고유 ID·클래스·ARIA 참조, reset→common CSS와 defer JS 순서 확인. 로컬 /portfolio/Abyssion/index.html에서 문서·CSS 2개·JS·SVG 2종·PNG 모두 HTTP 200 및 이미지 원본 크기 로딩 확인. 콘솔 error 없음. |
| 컬러·타이포그래피 | 최종 6개 색상만 선언, 폐기된 4개 색상·Surface 변수·95% 배경 없음. 6개 타이포그래피의 크기·굵기·자간·행간과 폰트 패밀리/fallback 확인. 웹폰트 연결은 미완료이며 실제 등록 FontFace는 0개. |
| PC 레이아웃 | 1920×1080 브라우저에서 실제 콘텐츠 폭 1905px(세로 스크롤바 15px 제외), scrollWidth=clientWidth로 가로 스크롤 없음. 섹션 간격 250px, 각 섹션 margin/padding 0, Footer 앞 180px, fixed 헤더 본체 100px, 공통 max-width 없음 확인. |
| 헤더·드롭다운 | 최종 전체 펼침형으로 변경했다. 3개 그룹 동시 표시·ARCHIVE 빈 열·대메뉴 이동 시 고정 배치·단일 패널 상태, 현재 호버 항목만 Primary/밑줄, 모든 메뉴 pointer 확인. 배경80%·Blur20px·300ms·전체 영역 유지·150ms 이탈 닫힘 및 키보드 접근 유지. 아래 13개 실제 브라우저 시나리오와 모의 타이머 검증 결과를 참조한다. |
| 앵커·활성 표시 | 실제 Exhibition 이동 시 scrollY 400·섹션 top 100px로 헤더 오프셋 확인. 푸터 관람/예약 연결, 해시 직접 진입·뒤로 이동·로고 최상단/해시 해제 검증. 아래의 활성 표시 오류 1건 수정 후 회귀 검증 완료. |
| Footer | 시안과 콘텐츠 구성·열 배치 수치 비교, 배경 cover·중앙 크롭 및 원본 비율·로고 요소 비율·열 정렬·높이383px·여백 확인. 실제 관람 안내 호버 색상이 Primary로 변경되고 예약 안내가 해당 앵커로 이동함을 확인. 정밀 시각 비교·배경 노출 범위는 웹폰트/전체 콘텐츠 이후 재확인. |
| TOP | 현재 Main Visual 높이0 상태의 숨김·접근성 제외·40px 크기·레이어(50<100)·현재 1920px 푸터 좌표 비중첩 확인. 실제 영역 경계·resize·Fade 설정·상단 이동·연속 클릭·reduced motion·포커스 복귀는 모의 검사/정적 검사로 확인. 실제 표시·호버·Fade·클릭은 Main Visual 구현 후 검증. |
| 코드·역할 분리 | JS 문법·공백 검사, CSS 변수 참조·선언 중복 검사 통과. scroll 리스너는 헤더와 TOP 각 1개로 기능이 다르며 중복 초기화 없음. 섹션 유틸리티와 로고 폰트 변수는 후속 구현용으로 유지. reset/common/main 역할 및 연결 순서를 AGENTS.md에 기록. |

### 발견 및 수정한 오류

- 헤더 Exhibition을 선택한 뒤 Footer 예약 안내로 이동해도 Exhibition에 aria-current="location"이 남는 오류를 실제 브라우저에서 재현했다. 초기 해시·hashchange·로고 최상단 이동 시 현재 목적지를 동기화하도록 js/common.js를 수정했다.
- 수정 후 관람 안내→예약 안내→뒤로 이동, #exhibition URL 새로고침, 로고 클릭 시 활성 해제 및 하위 경로 보존을 실제 브라우저에서 확인했다. 레이아웃·색상·폰트·애니메이션 수치는 변경하지 않았다.
- 이 외에 검증 범위 내에서 수정이 필요한 명확한 구조·리소스·CSS/JS 문법 오류는 발견하지 않았다. 폰트 미연결과 디자인 임시값은 아래처럼 후속 항목으로 구분했다.

### 남은 검증 및 사용자 확인 사항

- 폰트 제공·로딩 방식: Pretendard/Cormorant Garamond 실파일 또는 승인된 로딩 방식이 미확정이다. CSS 폰트 선언과 실제 글리프 적용은 구분하며, 현재 fallback에서 시안과 정확한 글자 폭·자간·정렬 일치를 단정하지 않는다.
- 임시 수치: Floor Guide→Footer 180px 및 TOP 하단 36px. 헤더 로고/메뉴 좌표·Footer 383px 높이·배경 중앙 크롭은 시안 추정에 따른 기존 구현을 유지했으며, 최종 시안과 웹폰트 적용 후 정밀 대조가 필요하다. 좁은 측면 패널에 맞추어 디자인을 축소하지 않았다.
- 현재 섹션은 비어 있으므로 실제 높이와 콘텐츠가 있을 때의 전체 섹션 이동·최하단 앵커 위치·TOP 표시/Fade/클릭·Footer 충돌, 전체 화면 VR UI 레이어는 후속 검증한다. 더미 높이나 강제 TOP 표시를 사용하지 않았다.
- 실제 마우스의 150ms 미만 재진입 경계는 도구 지연으로 미검증이며 분리된 모의 타이머로 확인했다. 기본 실제 포인터 동작은 검증했다.
- 최종 픽셀 단위 시각 비교는 기존 캡처 제한과 폰트 미연결로 미완료다. 이번 검증은 시안 이미지와 구성·기하 수치·계산 스타일을 대조한 범위이며 완전 일치를 주장하지 않는다.
- 연락처(‘대표전화 · 이메일’), 상세 주소 및 오시는 길·FAQ·정책/예약/정보 페이지 목적지는 미확정이다. 관람 안내의 #exhibition 연결도 추후 최종 목적지를 확인한다. 임의 URL·연락처를 만들지 않았다.
- 실제 GitHub Pages 배포·여러 브라우저·태블릿/모바일 검증은 미실시다. 하위 경로 HTTP 검증은 로컬 환경에서 수행했고 반응형 코드는 추가하지 않았다.

## 보유 에셋 및 폴더 구조

```text
Abyssion/
├─ AGENTS.md
├─ PROGRESS.md
├─ index.html                         시맨틱 기본 골격 및 7개 빈 섹션
├─ css/
│  ├─ reset.css                      브라우저 기본 스타일 초기화
│  └─ common.css                     공통 디자인 시스템 및 기본 레이아웃
├─ js/
│  └─ common.js                      헤더 상태·드롭다운·메뉴 이동·TOP 기능
├─ images/                           PNG 28개, MP4 1개
├─ logo/                             SVG 2개, PNG 1개
├─ 시안/                             JPG 24개
└─ svg/
   ├─ archive_panel_ui.svg
   ├─ reservation_ticket_motion.svg
   ├─ store_floorguid.svg
   ├─ vr_ui.svg
   ├─ reservation_ticket_motion_assets/
   │  └─ SVG 7개, PNG 6개, Preview.jpg, README.txt
   └─ store_floorguid/
      ├─ README_KR.txt
      ├─ 01_Full_Layouts/             SVG 5개
      ├─ 02_Individual_Floors/        SVG 12개
      ├─ 03_Selector_Stacks/          SVG 5개
      └─ 04_Layout_Parts/             SVG 8개
```

- 기존 자료: 총 106개 파일(PNG 35개, JPG 25개, SVG 43개, MP4 1개, TXT 2개). 개발 문서 및 CSS 파일은 제외한 수치다.
- 이미지: 메인, 어바웃, 전시, VR, 아카이브, 예약, 공간 안내, 푸터 및 실버 웨이브 이미지.
- 영상: images/vr_04.mp4.
- 로고: Abyssion_symbol.svg, Abyssion_metallic_glow_logo.svg, Abyssion_metallic_glow.png.
- UI: VR UI, 아카이브 패널, 예약 티켓 및 개별 모션 에셋, 층별 안내 및 상태별 개별 에셋.
- 시안: 가로 1920px 기준 JPG 24개. 헤더·메인 2개, 어바웃 2개, 전시 3개, VR 4개, 아카이브 4개, 예약 2개, 스토어 5개, 탑 버튼·푸터 2개.
- 층별 안내와 예약 티켓 에셋 폴더에 배치 및 인터랙션·모션 참고용 README가 있다.
- index.html, css/reset.css, css/common.css, js/common.js가 있다. main.css, main.js, package.json은 없다.
- 별도 폰트 파일 및 Figma·PSD·AI 원본 파일은 초기 분석에서 발견되지 않았다.

## 완료된 작업

- 프로젝트 폴더 구성
- 에셋 정리
- GitHub 연결(사용자 제공 현황 기준이며, 이번 작업에서 원격 연결을 별도로 검증하지 않음)
- 초기 파일 분석: 폴더 구조, 이미지·로고, SVG 및 개별 UI 에셋, 시안, 기존 코드 파일 유무 확인
- AGENTS.md 작성: 프로젝트 범위, 파일 관리, 개발 환경, 디자인 및 작업 진행 규칙 기록
- PROGRESS.md 작성: 초기 작업 현황 및 다음 작업 기록
- css/reset.css 작성: box-sizing, 기본 여백, 제목·문단·리스트, 링크·버튼·폼, 미디어 및 표 기본 스타일 초기화
- 접근성 기본 유지: 브라우저 포커스 표시와 네이티브 폼 동작을 유지하며 프로젝트 전용 스타일은 포함하지 않음
- 01. Common 준비: AGENTS.md, PROGRESS.md, css/reset.css 및 헤더·드롭다운·푸터·TOP 버튼 시안 확인
- 추가 작업 기준 문서 반영: PC 우선 구현, 메인 비주얼 임시 이미지, 시안 대응, Deep Archive 포함 범위 및 구현 파일 생성 대기
- 최종 공통 컬러 시스템 확정: 6개 컬러와 CSS 변수, 기존 컬러 제외·통합 기준 및 메탈릭 로고 적용 규칙을 문서에 반영. CSS 구현은 미진행.
- 공통 폰트 및 타이포그래피 기준 확정: 서체별 용도, 6개 유형의 크기·굵기·자간·행간, 폰트 로딩·fallback 및 시안 우선 적용 규칙을 문서에 반영. 실제 폰트 로딩 및 CSS 적용은 미진행.
- 공통 레이아웃 기준 기록: 페이지 너비 100%, 섹션별 너비·여백·정렬, 섹션 간격 250px 확정, 푸터 직전 180px 임시 기준, 고정 헤더·메인 비주얼·스크롤 및 CSS 관리 기준 반영. 구현은 미진행.
- 공통 기본 골격 구현: index.html의 Header → Main(7개 빈 섹션) → Footer → TOP Button 구조, 고유 ID·클래스·구분 주석, ko·UTF-8·viewport·title 및 상대 경로 연결 작성. TOP 버튼은 실제 구현 전까지 hidden으로 숨김.
- css/common.css 작성: 6개 컬러 변수, 폰트 패밀리·fallback, 6개 유형 타이포그래피, 기본 배경·텍스트·너비, 섹션 gap 250px·푸터 margin 180px, 고정 헤더 높이 100px 및 앵커 scroll-margin-top 적용. 개별 섹션 높이·이미지·애니메이션·반응형 스타일 없음.
- js/common.js 작성: strict 모드와 헤더·드롭다운·TOP 버튼 기능별 구분 주석만 작성. 이벤트 및 인터랙션 없음.

### 기본 골격 검증 결과

- 실제 검증: Node 정적 검사로 영역 순서, 고유 ID, 7개 빈 섹션, 문서 메타 정보, CSS·JS 상대 경로와 대상 파일 존재, GitHub Pages 형태의 하위 URL 경로 해석 확인.
- 실제 검증: 6개 컬러 값·중복 여부, CSS 변수 참조 정의, 간격·헤더 토큰, 이미지·인라인 스타일·미디어쿼리·애니메이션·이벤트 미추가 및 main.css·main.js 미생성 확인.
- 실제 검증: node --check js/common.js 및 git diff --check 통과. css/reset.css의 Git diff가 비어 있어 변경 없음 확인.
- 미검증: 실제 브라우저 렌더링·CSS 파서 검사·가로 스크롤·앵커 이동·접근성 동작, 실제 GitHub Pages 배포, 웹폰트 로딩. 콘텐츠·메뉴 및 버튼 기능은 아직 구현 전이므로 동작 검증 대상이 아님.

### 초기 헤더 및 드롭다운 구현 기록(개별 방식은 현재 폐기)

- index.html: 기존 워드마크·심볼 SVG를 사용한 로고, 4개 대메뉴와 3개 개별 드롭다운 작성. EXPLORE는 4개 섹션 앵커 연결. ARCHIVE 및 예약·정보 미제작 항목은 aria-disabled 버튼이며 임의 페이지·링크 없음.
- common.css: 100px fixed·z-index 100 헤더, 투명 초기 배경, 스크롤 및 드롭다운 시 헤더 본체·드롭다운 전체 Secondary 80%·20px blur, 300ms 색상·중앙 확장 라인·페이드 전환. 기존 95% 드롭다운 설정은 폐기했다. 서브메뉴 좌측 정렬. 기존 6개 공통 컬러 변수를 참조하며 중복 색상 선언 없음.
- common.js: 포인터·포커스 메뉴 열기, 메뉴 간 전환·영역 이탈 닫기, Tab·ArrowDown·ESC 및 포커스 복귀, 외부 클릭 닫기, aria-expanded·inert 상태 관리, 스크롤 상태, 앵커 활성화 표시와 로고 최상단 이동. prefers-reduced-motion 변경 시 0ms 전환으로 조정.
- 시안 참고 수치: 1920px 기준 헤더 좌우 80px(헤더 전용 4.166667%), 심볼 요소 너비 76px·워드마크 요소 너비 220px·사이 간격 3px. SVG 내부 여백 포함한 요소 크기이며 원본 비율은 유지한다. 메뉴 열 중심 약 932·1163·1428px, 마지막 메뉴는 우측 80px에 맞춤. 드롭다운 영역 높이 240px, 목록 상단 여백 28px, 항목 간격 7px로 구현했다.
- 초기에는 호버·포커스한 해당 메뉴만 표시했으나 최종 GNB Full Dropdown 지침에 따라 이 방식을 폐기했다. 현재는 아래의 공통 패널에서 3개 그룹을 동시에 표시하고 좌측 정렬한다.

### 헤더 검증 결과 및 남은 확인

- 실제 검증: Node DOM 모의 환경에서 스크롤 상태, 호버 열기·전환·영역 이탈 닫기, aria-expanded·inert, 포커스·ArrowDown·ESC 포커스 복귀·포커스 이탈, ARCHIVE 드롭다운 없음, 앵커 활성화, 외부 클릭, 로고 최상단·해시 정리, reduced motion 상태 전환 로직 통과.
- 실제 검증: 고유 ID, 앵커 대상 및 상대 경로 에셋 존재, 드롭다운 3개, 기존 7개 빈 섹션 유지, 공통 컬러 6개 유지, 반응형 CSS 미디어쿼리 없음, main.css·main.js 미생성 정적 검사 통과. JS 문법 및 git diff --check 통과.
- 최초 구현 시 브라우저 미검증: file:// 미리보기가 차단되어 당시에는 DOM 모의 검사만 진행했다. 이번 수정에서는 필요한 파일만 제공하는 로컬 HTTP 미리보기로 실제 포인터·스크롤·ESC 동작과 계산 스타일을 추가 확인했다(아래 참조). DOM 모의 검사와 실제 브라우저 검증을 구분한다.
- 확인 필요: 시안에서 추정한 로고 요소 크기·메뉴 열 배치·여백·서브메뉴 좌측 정렬 위치를 실제 브라우저에서 비교해야 한다. 웹폰트 파일·로딩 방식은 계속 미확정이며 fallback 환경에서는 메뉴 글자 폭과 시안이 달라질 수 있다. 실제 GitHub Pages 배포도 미검증이다.

### 이전 헤더 배경 및 호버 유지 수정 기록

- common.css: 배경을 단일 ::before 레이어로 통합하고 별도의 ::after 배경을 제거했다. 스크롤·드롭다운 모두 Secondary #0A1B2E 알파 80%·Blur 20px를 참조한다. 배경 중첩이 없으며 로고·텍스트·헤더 본체 opacity는 변경하지 않는다. 닫히면 현재 스크롤 상태에 따라 복귀하며 전환은 300ms를 유지한다.
- 헤더 본체는 100px를 유지하고 메뉴 활성화 시 상호작용 영역을 패널 전체 높이 340px(100+240px)로 확장한다. header-inner는 100px로 유지하여 로고·대메뉴 위치가 변하지 않는다. 드롭다운 높이는 --header-dropdown-height로 관리하며 배경과 상호작용 영역이 같은 수치를 사용한다.
- 당시 common.js는 개별 메뉴 pointerleave 닫힘을 제거하고 전체 헤더 pointerleave에서 150ms 타이머를 시작했다. 목록을 개별 전환하던 부분은 현재 폐기했으며, 최종 공통 패널의 모든 그룹이 함께 표시된다. 전체 영역 유지·닫힘 지연·재진입 취소와 빈 공간 default 커서 원칙은 유지한다.
- 당시 실제 브라우저 검증: 로컬 HTTP 미리보기를 1920×1080 뷰포트에서 열어 실제 move 입력으로 대메뉴→서브메뉴, 서브메뉴→패널 빈 배경 유지, 빈 배경 클릭 유지, EXPLORE→RESERVATION→INFORMATION 전환, 당시 규칙의 ARCHIVE 진입 시 닫힘, 전체 영역 이탈 후 닫힘을 확인했다. ARCHIVE 닫힘 규칙은 아래 후속 수정에서 폐기하고 유지 동작으로 재검증했다. 뷰포트 임시 설정은 검사 후 복원했다.
- 실제 브라우저 검증: scrollY 600에서 스크롤 배경, 드롭다운 활성화 및 닫힌 뒤 스크롤 배경 유지, 로고 클릭으로 scrollY 0 복귀 및 ESC 닫힘·대메뉴 포커스 복귀를 확인했다. 계산 스타일에서 배경 알파 0.8·blur(20px)·전환 0.3s, 헤더 opacity 1, 두 번째 배경 레이어 없음, 빈 배경 cursor default를 확인했다. 최상단 닫힘 상태는 transparent·blur none으로 복귀했다. 콘솔 error 로그는 없었다.
- 모의 타이머 검증: 149ms까지 유지·150ms 시점 닫힘, 100ms 후 재진입으로 닫힘 취소, 전환·ARCHIVE·ESC 시 타이머 정리, 내부 포커스·빈 배경 클릭 유지 및 키보드 회귀 검사 통과. 실제 포인터 도구의 두 번 이동에 약 1007ms가 걸려 150ms 미만 재진입의 실시간 경계 검증은 모의 타이머로 수행했다.
- 정적 검증: JS 문법·공백 검사, 기존 95%·별도 배경 레이어 제거, 공통 컬러 6개 유지, 반응형 CSS 미디어쿼리 없음 확인. 웹폰트·실제 콘텐츠 위 blur의 시각 효과·전체 시안의 정밀 비교 및 GitHub Pages 배포 검증은 남아 있다.

### Footer 구현 결과

- 작업 전 크기·비율 확인: 08-1 시안 1920×563px, 08-2 시안 1920×559px, footer_bk.png 1672×941px(약 1.7768:1). 워드마크 SVG 480×130px, 심볼 SVG 520×340px.
- index.html: 배경 이미지 영역과 내부 콘텐츠 영역 분리. 기존 심볼·메탈릭 워드마크 SVG 조합, 브랜드 문구, VISIT & CONTACT, OPENING HOURS, QUICK LINKS, 저작권·정책 문구를 실제 HTML로 구현했다.
- css/common.css: Footer 너비 100%·기존 --footer-gap 180px 적용, 푸터 전용 좌우 8.4375%+콘텐츠 24px 여백, 상단 100px 및 4열 그리드, 383px의 콘텐츠 기반 높이, 구분선 및 하단 저작권·정책 배치 작성. 배경은 cover·중앙 크롭으로 원본 비율을 유지하며 오버레이·그라데이션·필터 없음.
- SVG 요소 크기: 심볼 76×49.69px, 워드마크 210×56.875px. 기존 에셋의 비율·색상 유지. 푸터 제목·브랜드 문구 18px, 안내·정책·저작권 등 보조 UI 16px로 시안에 맞췄다. 클릭 가능한 링크는 Primary 호버·포커스 색상을 적용했다.
- 관람 안내는 #exhibition, 예약 안내는 #reservation으로 연결했다. 오시는 길·FAQ·개인정보처리방침·이용약관은 연결 대상이 없어 aria-disabled 버튼으로 표시하고 URL을 임의 생성하지 않았다. ‘부산광역시 영도구’, ‘대표전화 · 이메일’과 운영시간은 시안 그대로 기록했으며 상세 주소·연락처·SNS 정보를 생성하지 않았다.
- js/common.js 수정 없음. TOP 버튼은 기존 hidden 상태 유지. 기존 헤더·다른 섹션·reset.css 및 에셋 변경 없음.

### Footer 검증 및 확인 필요 사항

- 실제 브라우저 검증: 로컬 HTTP 미리보기·1920×1080 뷰포트에서 푸터 높이 383px, Floor Guide 하단과 Footer 상단 간격 180px를 DOM 좌표로 확인했다. 페이지 scrollWidth와 clientWidth가 모두 1905px(세로 스크롤바 15px 제외)이므로 해당 PC 환경에서 가로 스크롤 없음.
- 실제 브라우저 검증: 배경 이미지 로딩 원본 크기 1672×941px 및 object-fit cover, 로고 SVG 로딩과 요소 비율 확인. 4열의 상단 정렬·열 좌표 확인. 1920px 브라우저에서 실제 콘텐츠 너비가 1905px여서 시안 기준 x=186/648/1053/1461px 대비 열 x=184.73/643/1044.75/1449.45px로 너비에 비례해 배치된다.
- 정적 검증: 푸터 상대 경로 에셋·앵커 대상 존재, ID 중복 없음, 임의 URL 미추가, 7개 빈 메인 섹션·TOP hidden 유지, --footer-gap 사용, 푸터 애니메이션·필터·그라데이션 미추가 및 공통 컬러 6개 유지 확인. node --check js/common.js와 git diff --check 통과. reset.css·기존 에셋 Git diff 없음.
- 시안 비교: 08-1의 상단 여유 약 180px와 푸터 약 383px 조합을 기준으로 구현했다. 08-2 전체 높이는 4px 작다. 독립 시안에는 이전 Floor Guide 콘텐츠 끝이 나오지 않고 현재 Floor Guide도 빈 섹션이므로 최종 섹션 간격은 아직 확정하지 않고 --footer-gap 180px를 유지한다.
- 미검증: 브라우저 스크린샷이 DOM 측정과 다른 캡처를 반환했고 추가 네이티브 캡처는 응답 지연 뒤 세션 만료로 실패했다. 최종 시각 비교, 배경 크롭의 정확한 노출 범위, 링크 실제 클릭·호버 및 배포 환경은 미검증이다. 폰트 로딩 방식도 미확정으로 fallback이 적용될 수 있어 웹폰트 연결 후 글자 폭·줄바꿈·간격 재확인이 필요하다.
- 문구 확인 필요: 판독 불가 문구는 없으나 ‘대표전화 · 이메일’은 실제 연락처가 없는 시안 문구다. 오시는 길·FAQ·정책 페이지 URL과 관람 안내의 #exhibition 연결이 최종 의도에 맞는지 추후 확인이 필요하다. 운영시간·휴관일은 제공 시안만을 근거로 표시했다.

### TOP 버튼 구현 결과

- 시안·에셋 확인: 08-1·08-2의 텍스트 없는 원형 버튼·위쪽 화살표를 확인했다. SVG 목록 및 UI 에셋의 식별자를 확인했으며 전용 TOP 화살표 에셋은 없어 index.html에 장식용 인라인 SVG를 작성했다. 기존 이미지·로고·SVG·시안은 변경하지 않았다.
- index.html: 기존 버튼에 24×24px SVG 화살표, aria-label, 초기 aria-hidden·inert·tabindex -1·hidden 상태를 지정했다. JS 로딩 후 hidden을 해제하되 실제 표시 여부는 CSS 상태와 접근성 속성으로 관리한다. JS 미작동 시 hidden을 유지한다.
- common.css: 40×40px 원형·1px 테두리, fixed 우측 60px·하단 36px, z-index 50(헤더 100보다 아래), Primary 호버·활성화·포커스 색상, pointer 커서, 300ms opacity Fade와 지연 visibility 적용. 그림자·그라데이션·화면 크기 미디어쿼리 없음. 기존 CSS는 그대로 두고 TOP 전용 규칙만 추가했다.
- common.js: 별도 TOP 기능 블록 추가. 실제 Main Visual의 height > 0, scrollY > 0, bottom <= 0 조건으로 표시하며 임의 고정 스크롤 임계값 없음. 높이가 0인 현재는 항상 숨김. ResizeObserver 및 resize·load·pageshow 반영, passive scroll·requestAnimationFrame으로 중복 갱신 방지.
- 클릭은 네이티브 smooth scrollTo를 사용하므로 별도 애니메이션 루프·타이머를 누적하지 않는다. 기본 버튼의 키보드 활성화를 사용하며 숨김 시 포커스를 헤더 로고로 preventScroll 복귀한다. prefers-reduced-motion에서는 Fade 0ms 및 instant 상단 이동으로 전환한다.

### TOP 버튼 검증 및 후속 확인

- 실제 브라우저 검증: 로컬 HTTP 미리보기·1920×1080 환경에서 scrollY 983(푸터) 및 scrollY 0에서 Main Visual 높이 0으로 인해 버튼이 표시되지 않고 접근성 트리에도 노출되지 않는 상태 확인. tabindex -1, aria-hidden true, visibility hidden, opacity 0, pointer-events none 확인.
- 실제 브라우저 계산 스타일: 버튼 40×40px, fixed, 우측 60px·하단 36px, cursor pointer, Fade 0.3s, z-index 50·헤더 z-index 100 확인. 푸터 위치에서 버튼의 숨겨진 레이아웃 좌표는 x=1805~1845/y=1004~1044px이며 현재 푸터 브랜드·각 열·저작권·정책 영역과 겹치지 않는다. 이는 현재 1920px 배치의 좌표 비교이며 실제 표시 상태의 시각 검증은 아니다. 가로 스크롤 없음(scrollWidth=clientWidth=1905px), 콘솔 error 로그 없음. 검사 후 임시 뷰포트 복원.
- 모의 환경 검증: 높이 0·최상단·실제 영역 내부·하단 경계·영역 통과 및 높이 변화에 따른 표시/숨김, inert·aria-hidden·tabindex 전환, 숨김 시 포커스 복귀, 연속 클릭·숨김 활성화 차단, reduced motion·passive scroll·rAF 갱신 통합·load/pageshow 처리 통과. 이 검사는 실제 페이지에 더미 콘텐츠나 높이를 추가하지 않고 분리된 Node DOM 모의 환경에서 수행했다.
- 기존 기능 유지 검증: 수정 전후 해시 비교로 Header·Main·Footer HTML, 기존 헤더 JS 블록 및 기존 CSS 전체가 그대로 유지됨을 확인. JS 문법·공백 검사 통과.
- 디자인 확인 필요: 시안상 크기는 약 40px·우측 여백 약 60px로 구현했다. 시안은 푸터 부분을 잘라낸 이미지이며 버튼이 상단에 있어 고정 버튼의 화면 하단 여백을 확정할 수 없다. 하단 36px는 임시값이며 추후 확인이 필요하다.
- 추후 검증: Main Visual 실제 콘텐츠·높이가 구현된 뒤 실제 스크롤 표시/숨김 경계, 300ms Fade, 호버·활성화 디자인, Enter·Space 및 클릭 상단 이동·연속 클릭·reduced motion을 실제 브라우저에서 검증한다. 더미 높이·강제 표시를 추가하지 않았다. 실제 표시 상태의 Footer 충돌과 추후 전체 화면 VR UI의 레이어도 재확인한다. 충돌 시 임의 디자인 변경 없이 보고한다.

### 이전 ARCHIVE 호버 유지 변경 기록(개별 목록 방식은 현재 폐기)

- 기존 ‘ARCHIVE 호버 시 전체 드롭다운 닫힘’ 규칙을 폐기했다. ARCHIVE는 서브메뉴 없이 독립 메뉴로 유지하며, 이미 열린 패널과 기존 서브메뉴는 그대로 유지한다. ARCHIVE 아래 빈 공간과 다른 메뉴의 배치는 변경하지 않았다. 닫힌 상태에서 ARCHIVE를 호버하면 새 패널을 열지 않는다.
- openMenu에서 서브메뉴 존재 여부를 먼저 확인하고, 실제 대메뉴 전환 시에도 전체 패널의 열린 클래스를 제거하지 않도록 수정했다. 전체 영역 이탈 시 150ms 닫힘·재진입 취소, 배경80%·Blur20px·300ms 전환, ESC 및 기타 기존 기능은 유지했다.
- 실제 브라우저(1920×1080)에서 닫힌 상태 ARCHIVE, EXPLORE→ARCHIVE 유지, RESERVATION→ARCHIVE 유지, INFORMATION 전환, 빈 배경 유지, 전체 영역 이탈 닫힘 및 ESC를 확인했다. ARCHIVE 하위 목록 없음과 패널 높이340px·배경 알파0.8·Blur20px 유지, 콘솔 error 없음 확인. 임시 뷰포트는 복원했다.
- 모의 검사에서 ARCHIVE 및 다른 대메뉴 전환 중 패널 열린 클래스 제거가 발생하지 않는지 확인했고, 149/150ms 닫힘 경계·재진입 취소·키보드/ESC 회귀 검사를 통과했다. HTML·reset.css·common.css 해시가 수정 전과 동일함을 확인했으며 JS 문법·공백 검사도 통과했다.
- 이번 변경 파일: js/common.js, AGENTS.md, PROGRESS.md. 다른 디자인·기능·기존 에셋 변경 및 Commit·Push 없음. 다음 작업 02. Main Visual은 그대로 보류한다.

### 최종 GNB Full Dropdown 구조 및 규칙

- EXPLORE·RESERVATION·INFORMATION 중 하나에 호버·포커스하면 공통 #gnb-dropdown 한 개에서 EXPLORE 4개·RESERVATION 2개·INFORMATION 3개 항목을 동시에 표시한다. 대메뉴 아래 해당 열에 좌측 정렬하며 ARCHIVE의 두 번째 열은 비운다.
- 공통 패널의 isOpen 상태만 관리한다. 개별 activeItem·is-open·keepPanelOpen 및 그룹별 전환 CSS를 제거했다. 대메뉴 이동은 포커스 복귀 대상만 갱신하며 패널 구성·높이·좌표·등장 애니메이션을 바꾸거나 재실행하지 않는다.
- 대메뉴와 그룹은 동일한 헤더 전용 좌우 여백4.166667%·너비58.125%·열 비율230:232:298:263을 공유한다. 로고 크기76/220px, 100px 본체·240px 공통 패널, 기존 폰트·본문 간격·우측 그룹 정렬은 유지했다. 기존 대메뉴 좌표도 유지됨을 1920px에서 확인했다.
- ARCHIVE는 독립 메뉴로서 닫힌 패널을 열지 않고 열린 패널의 모든 그룹을 유지한다. 별도 서브메뉴·콘텐츠·페이지·링크를 생성하지 않는다. 이전 개별 목록 표시/전환 방식과 ‘ARCHIVE 호버 시 닫힘’ 규칙은 모두 폐기한다.
- 현재 호버한 메뉴만 Primary 색상·대메뉴 중앙 확장 밑줄을 표시한다. 열림을 나타내는 aria-expanded와 해시용 aria-current는 호버 스타일에 사용하지 않는다. 모든 대메뉴·서브메뉴는 pointer, 배경·사이 여백·클릭할 수 없는 공간은 default다. 기본 키보드 포커스 표시는 유지한다.
- 배경은 기존 단일 레이어를 유지한다. 최상단 투명, 스크롤/열림 시 Secondary80%·Blur20px, 300ms 전환, 로고/텍스트 opacity1. 95%는 사용하지 않는다.
- 모든 대메뉴·사이 공간·패널 배경·내부 여백·서브메뉴와 항목 사이·ARCHIVE 아래 빈 공간을 전체 유지 영역으로 처리한다. 전체 헤더를 벗어나면 150ms 후 닫고 재진입 시 취소한다. ESC·헤더 밖 포커스 이동·외부 클릭·앵커 이동 등 명시적 닫힘은 유지한다.
- 3개 트리거가 동일한 aria-controls를 참조하고 aria-expanded를 공통 상태에 맞춘다. 패널 전체를 inert·aria-hidden 및 CSS로 숨긴다. ArrowDown은 각 그룹 첫 항목, Tab은 그룹을 이어서 이동, ESC는 해당 그룹 대메뉴로 복귀한다.

### 최종 GNB 실제 브라우저 검증(1920×1080)

| 요청 시나리오 | 결과 |
|---|---|
| 1. EXPLORE 호버 | 4·2·3개 그룹 동시 표시 확인. |
| 2. RESERVATION 호버 | 닫힌 상태에서 진입 및 열린 상태 이동 모두 전체 표시 확인. |
| 3. INFORMATION 호버 | 닫힌 상태에서 진입 및 열린 상태 이동 모두 전체 표시 확인. |
| 4. 닫힌 상태 ARCHIVE | 헤더100px·패널 숨김 유지. |
| 5. 열린 상태 ARCHIVE | 모든 그룹과 전체340px 영역 유지. |
| 6. ARCHIVE 호버 스타일 | cursor pointer·Primary rgb(108,159,190)·밑줄 scaleX(1), 나머지 대메뉴 기본색·밑줄0 확인. |
| 7. 대메뉴 사이 이동 | 3개 그룹의 DOM 좌표 동일, 전체340px·공통 패널240px·opacity1 유지. |
| 8. 서브메뉴 항목 사이 | (924,171) 항목 사이 빈 공간으로 실제 포인터 이동 후 열림·default 커서 유지. |
| 9. 배경·내부 여백 | (100,320) 빈 패널 영역에서 열림·default 커서 유지. |
| 10. ARCHIVE 아래 빈 공간 | (1154,200) 두 번째 열의 실제 포인터 이동에서 열림·default 커서 유지. |
| 11. 전체 영역 이탈 | (100,450) 이동 후 닫힘. 닫힌 패널 위치의 hit target이 Main으로 확인되어 포인터를 가로채지 않음. |
| 12. 최상단 닫힘 배경 | scrollY0에서 transparent·패널 visibility hidden 복귀 확인. |
| 13. 스크롤 상태 닫힘 배경 | scrollY983에서 Secondary alpha0.8·blur(20px) 유지 확인. |

- 키보드 추가 검증: RESERVATION ArrowDown→VR Booking, Tab→Bar Booking→Notice, ESC→INFORMATION 대메뉴, Tab→Footer 로고 이동 확인. 숨긴 공통 패널은 접근성 트리에서 제외되고 Tab으로 진입하지 않았다. 콘솔 error 없음. 임시 뷰포트는 검사 후 복원했다.
- 모의 검사: 대메뉴/ARCHIVE 이동 중 공통 열린 클래스의 추가·제거가 재실행되지 않음, 149/150ms 닫힘 경계·100ms 재진입 취소, 세 그룹별 ArrowDown·ESC 포커스 복귀, reduced motion·해시 동기화 통과. 정확한 150ms 미만 재진입의 실제 마우스 시간 경계는 도구 지연으로 계속 모의 검사 범위다.
- 구조·회귀 검사: 공통 패널1개·동일 aria-controls3개·고유 ID/ARIA 참조 확인. 개별 상태 및 충돌 호버 CSS 제거 확인. Main/Footer/TOP HTML, 모든 비헤더 CSS, TOP JS, reset.css는 수정 전 해시와 동일하다. JS 문법·공백 검사 통과. 반응형·에셋 수정·추가 라이브러리·Commit·Push 없음.
- 이번 변경 파일: index.html, css/common.css, js/common.js, AGENTS.md, PROGRESS.md. 다음 작업은 기존과 같이 02. Main Visual이며 이번에는 시작하지 않았다.

## 현재 진행 중인 작업

- 진행 중인 구현 작업 없음.
- 01. Common 구현과 전체 검증 정리 완료. 실제 섹션·웹폰트·VR UI 구현 후 재확인할 항목은 상단 최종 상태에 구분했다. 다음 작업은 02. Main Visual이며 아직 착수하지 않았다.
- 공통 컬러·폰트·타이포그래피 및 공통 레이아웃·여백 지침을 문서에 반영했다. 푸터 직전 간격 180px는 임시 기준이다.
- 최신 지시에 따라 index.html, css/common.css, js/common.js를 생성했다. css/main.css와 js/main.js는 02. Main Visual 단계에서 생성한다.

## 미완료 작업

- 02. Main Visual 및 이후 섹션 구현(이번 대화에서는 착수하지 않음)
- Main Visual 구현 후 TOP 버튼의 실제 표시·Fade·호버·키보드·상단 이동 및 레이어 검증, 하단 여백 임시값 확인
- Footer의 최종 시각 비교, 웹폰트 적용 후 배치 확인 및 미제작 목적지 연결
- 헤더·드롭다운 정밀 시안 비교 및 실제 마우스의 150ms 미만 재진입 경계 검증(기본 실제 포인터 동작·계산 스타일·모의 타이머 검증 완료)
- 실제 웹폰트 파일·로딩 방식 확정 및 연결(현재 폰트 패밀리와 fallback만 선언)
- 메인페이지 각 영역의 마크업, 스타일 및 인터랙션 구현
- VR 체험 3종의 상세 정의 및 전용 파일 구성·구현
- 반응형 구현 및 접근성·브라우저 동작 검증
- ARCHIVE 서브페이지 제작 및 연결은 보류하며 착수하지 않는다. 메인페이지의 Deep Archive 섹션은 구현 대상이다.

## 확정된 디자인 및 기능

- HTML5, CSS3, Vanilla JavaScript를 사용하고 HTML·CSS·JS를 분리한다.
- 별도 요청 없이 프레임워크나 외부 라이브러리를 추가하지 않는다.
- css/reset.css는 변경 없이 유지한다. index.html, css/common.css, js/common.js를 생성했으며 css/main.css, js/main.js는 아직 생성하지 않았다.
- 시안의 1920px 디자인을 우선 기준으로 하며 레이아웃, 비율, 여백, 색상, 타이포그래피를 최대한 정확히 재현한다.
- PC 웹을 우선 구현하고 전체 페이지 너비를 1920px로 강제 고정하지 않는다.
- 태블릿·모바일 반응형 작업은 현재 진행하지 않으며, 반응형 미디어쿼리와 모바일 전용 UI는 09. Responsive 단계에서 구현한다.
- 메인 비주얼 영상은 미제작 상태다. 현재 images/main.png를 사용하고 추후 영상으로 교체할 수 있는 구조로 설계한다. 임의의 영상이나 대체 이미지는 추가하지 않는다.
- 시안 JPG는 디자인 참고용으로만 사용하고 완성된 UI 이미지를 웹페이지에 그대로 삽입하지 않는다. 기존 이미지·SVG를 적극 활용하며 파일명과 폴더 구조를 임의로 변경하지 않는다.
- 시안 대응: 01-1 ~ 01-2 헤더 및 메인, 02-1 ~ 02-2 About, 03-1 ~ 03-3 Exhibition, 04-1 ~ 04-4 VR Experience, 05-1 ~ 05-4 Deep Archive, 06-1 ~ 06-2 Reservation, 07-1 ~ 07-5 Floor Guide, 08-1 ~ 08-2 TOP 버튼 및 푸터.
- 섹션별 이미지 배치와 상태별 인터랙션은 해당 영역 작업 시 별도로 전달받는다.
- 최종 공통 컬러: Primary #6C9FBE(Muted Ocean Blue, 브랜드 메인색상·호버·활성화·주요 인터랙션), Secondary #0A1B2E(Deep Ocean Navy, 브랜드 서브색상·헤더·드롭다운·패널 배경), Silver #D9DFE5(Metallic Silver, 브랜드 서브색상·기본 단색 로고), Background #061321(전체 웹사이트 기본 배경), Text Main #E8F0F7(주요 제목·텍스트), Text Sub #9BAFC2(보조 설명·서브 텍스트).
- css/common.css의 :root에 --color-primary, --color-secondary, --color-silver, --color-background, --color-text-main, --color-text-sub를 각각 위 값으로 선언했다. 공통 컬러는 이 6개 변수로 관리하고 동일한 색상을 중복 선언하지 않는다.
- 기존 Surface는 Secondary로 통합한다. 기존 Primary #168BBF는 사용하지 않으며, 기존 Secondary #245A9C, Tertiary #52C7F0, Accent #898FFF는 공통 컬러 시스템에서 제외한다.
- 기존 시안·SVG의 개별 색상은 임의로 변경하지 않는다. 섹션별 테두리·그라데이션·발광·오버레이 컬러는 해당 영역 구현 시 별도 지정하며 공통 컬러를 모든 UI 요소에 강제로 적용하지 않는다.
- 헤더·메인 비주얼·푸터는 logo/Abyssion_metallic_glow_logo.svg 및 관련 메탈릭 그라데이션 로고 에셋을 사용한다. 로고의 그라데이션·색상·비율은 임의로 변경하지 않는다.
- Pretendard를 웹사이트 기본 서체로 지정하며 한글 제목·본문·설명·버튼·UI·섹션 라벨에 사용한다. Cormorant Garamond는 영문 강조 타이틀·영문 전시명 및 공간명·헤더 대메뉴에 사용한다. Limelight Regular는 브랜드 로고 전용이며 Gravitas One은 사용하지 않는다.
- 로고는 기존 SVG 또는 PNG 에셋을 사용하고 일반 텍스트로 임의 재현하지 않는다.
- 공통 타이포그래피 기본값은 아래 표와 같다. common.css에서 공통 폰트 패밀리를 CSS 변수로 선언하고 선택 적용할 타이포그래피 클래스를 작성했다. fallback은 본문 Malgun Gothic·Apple SD Gothic Neo·sans-serif, 영문 강조 Georgia·Times New Roman·serif, 로고 Georgia·serif로 지정했다. 웹폰트 로딩 방식은 미확정이며 후속 연결 시 필요한 굵기만 불러온다.
- 피그마 자간 5%는 CSS 0.05em으로 적용한다. 공통 기본값을 모든 섹션에 강제하지 않으며 개별 시안의 크기·굵기·자간·행간을 우선한다.
- 본문은 특별한 이유 없이 18px 미만으로 줄이지 않는다. 푸터 저작권·정책 문구 등 보조 UI는 별도 크기 적용이 가능하다. 현재 PC 기준으로만 설정하고 반응형 타이포그래피는 추후 구현한다.
- 헤더 메뉴: EXPLORE(ABOUT, EXHIBITION, VR EXPERIENCE, FLOOR GUIDE), ARCHIVE(하위 메뉴 없음·연결 보류), RESERVATION(VR BOOKING, BAR BOOKING), INFORMATION(NOTICE, NEWS & EVENTS, FAQ).
- 일반 세로 스크롤을 사용하며 강제 풀페이지 스크롤 및 scroll-snap은 적용하지 않는다.
- 자연스러운 섹션 연결과 잠수하는 듯한 몰입감을 지향하고, 확정된 효과만 구현한다. prefers-reduced-motion을 고려한다.
- 층별 구성: B1 BAR, 1F CAFE & LOBBY, 2F VR EXPERIENCE, 3F EXHIBITION.
- 모든 웹 에셋은 상대 경로로 연결한다.

### 공통 타이포그래피 기본값

| 구분 | 서체 | 크기 | 굵기 | letter-spacing | line-height |
|---|---|---|---|---|---|
| 섹션 영문 강조 타이틀 | Cormorant Garamond | 48px | Bold 700 | 0.05em | 1.2 |
| 섹션 한글 제목 | Pretendard | 36px | Bold 700 | 0.05em | 1.5 |
| 섹션 설명 | Pretendard | 22px | Regular 400 | 0.05em | 1.7 |
| 기본 본문 | Pretendard | 18px | Regular 400 | 0.05em | 1.5 |
| 헤더 대메뉴 | Cormorant Garamond | 28px | SemiBold 600 | 0.02em | 1.8 |
| 헤더 서브메뉴 | Pretendard | 22px | Medium 500 | 0.02em | 1.8 |

### 공통 레이아웃 및 여백 기준

- PC 디자인 기준 1920px, 전체 페이지 너비 100%. 페이지 너비를 1920px로 강제 고정하지 않는다.
- 공통 콘텐츠 최대 너비와 좌우 여백은 일괄 지정하지 않는다. 섹션별 시안에 따라 콘텐츠 너비·좌우 여백·정렬을 개별 지정하며 모든 섹션에 동일한 max-width와 좌우 여백을 강제로 적용하지 않는다.
- 공통 섹션 간격은 250px로 확정하며 common.css의 :root에서 --section-gap: 250px;로 관리한다. site-main의 flex gap 한 곳에서 적용한다.
- Floor Guide와 Footer 사이 간격은 --footer-gap: 180px;를 임시 기준으로 관리한다. 푸터 구현 시 최종 시안과 비교하여 확정한다.
- margin·padding 중복 적용으로 섹션 간격이 늘어나지 않도록 한다. 섹션 내부 제목·설명·이미지 간격과 섹션 높이는 콘텐츠 및 개별 시안에 따라 지정한다.
- Full Width 영역과 내부 콘텐츠 영역을 구분하며 배경 이미지 영역과 내부 콘텐츠 영역을 분리한다. 불필요한 가로 스크롤을 방지한다.
- 헤더 기본 높이는 100px이며 position: fixed를 사용한다. 메인 비주얼은 헤더 뒤까지 이어지고 높이는 100vh를 기준으로 구성한다. 헤더 메뉴로 섹션 이동 시 고정 헤더 높이를 고려한다.
- common.css는 공통 컬러·폰트·타이포그래피·섹션 간격·기본 레이아웃·재사용 스타일을, main.css는 섹션별 콘텐츠 너비·내부 여백·이미지 배치·개별 스타일·애니메이션을 관리한다. 반복 공통 수치는 CSS 변수로 관리한다.
- 기존 시안의 배치와 비율을 우선하고 절대 좌표에만 의존하는 레이아웃을 지양한다. PC 웹만 구현하며 태블릿·모바일 반응형은 09. Responsive 단계에서 진행한다.
- 최신 기본 골격 구현 지시에 따라 3개 파일을 생성했다. 빈 섹션에 임의 높이는 지정하지 않으며 메인 비주얼의 100vh 및 상세 스타일은 02. Main Visual 단계에서 적용한다.

| 영역 | 레이아웃 기준 |
|---|---|
| Main Visual | 화면 전체 너비를 사용하는 몰입형 구조 |
| About | 전체 너비 이미지 및 개별 텍스트 배치 |
| Exhibition | 전체 너비를 활용한 3분할 전시 카드 |
| VR Experience | 전체 너비를 사용하는 몰입형 체험 영역 |
| Deep Archive | 좌측 텍스트와 우측 그래픽의 비대칭 구조 |
| Reservation | 중앙 정렬된 예약 티켓 구조 |
| Floor Guide | 개별 시안에 따른 중앙 정렬 콘텐츠 구조 |
| Footer | 개별 시안에 따른 다단 콘텐츠 구조 |

## 추가 협의가 필요한 사항

- 09. Responsive 단계에서 협의할 반응형 기준 및 화면 크기별 레이아웃
- 폰트 제공·로딩 방식(기본 fallback 선언 완료)
- 푸터 직전 임시 간격 180px의 최종 확정(푸터 구현 시 시안 비교)
- 섹션별 테두리·그라데이션·발광·오버레이 컬러(해당 영역 구현 시 지정)
- 헤더 추정 배치 수치·푸터의 정밀 시안 비교, TOP 버튼 하단 36px 임시 여백 및 실제 표시 상태 디자인·동작 검증
- 각 섹션의 인터랙션과 애니메이션 지속 시간·이징·시작 위치
- VR 체험 3종의 상세 구성, 동작 및 전용 파일 구조
- 예약 및 INFORMATION 메뉴의 구체적인 동작·연결 방식

## 다음 작업

- 다음 작업: 02. Main Visual
- 후속 지침을 확인한 뒤 해당 영역만 구현한다. images/main.png를 사용하고 추후 영상으로 교체할 수 있는 구조를 유지한다. 이번 Common 검증에서는 시작하지 않는다.
- css/main.css와 js/main.js는 02. Main Visual 단계에서 생성한다.
- 후속 디자인 가이드와 코딩 규칙을 확인하고 지정된 영역부터 단계별로 진행한다.

## 작업 변경 이력

| 날짜 | 작업 | 결과 및 확인 범위 |
|---|---|---|
| 2026-12-17 | 초기 프로젝트 현황 확인 | Abyssion 내부 폴더와 에셋 목록, 이미지 크기, SVG 구조, README, 대표 시안 확인. 파일 변경 없음. |
| 2026-12-17 | 초기 개발 규칙 및 현황 문서 작성 | 최상위에 AGENTS.md와 PROGRESS.md만 생성. HTML·CSS·JS 생성 및 기존 에셋 변경 없음. Commit·Push 실행 없음. |
| 2026-12-17 | 기본 스타일 초기화 | css/reset.css 생성 및 PROGRESS.md 업데이트. 소스와 생성 파일 범위 확인. 브라우저 동작 검증은 미실시. 다른 HTML·CSS·JS 생성, 기존 에셋 변경, Commit·Push 실행 없음. 다음 작업: 01. Common. |
| 2026-12-17 | 01. Common 준비 및 추가 기준 반영 | AGENTS.md와 PROGRESS.md만 수정. PC 우선·09. Responsive 분리, images/main.png 사용 및 추후 영상 교체 구조, 시안·에셋 활용, 메인 Deep Archive 포함·ARCHIVE 서브페이지 보류, 공통 작업 범위와 구현 대기 상태 기록. 구현 파일 생성 및 기존 에셋 변경, Commit·Push 실행 없음. |
| 2026-12-17 | 최종 공통 컬러 시스템 확정 | AGENTS.md와 PROGRESS.md만 수정. 기본 배경색을 #061321로 정정하고 최종 6개 컬러·CSS 변수, Surface 통합·기존 컬러 제외, 시안·SVG 색상 보존 및 메탈릭 로고 적용 규칙 기록. common.css 등 구현 파일 생성, 다른 파일·에셋 변경, Commit·Push 실행 없음. |
| 2026-12-17 | 공통 폰트 및 타이포그래피 기준 확정 | AGENTS.md와 PROGRESS.md만 수정. Pretendard·Cormorant Garamond·Limelight의 용도, Gravitas One 미사용, 6개 유형의 타이포그래피 수치, CSS 변수·필요 굵기 로딩·fallback·시안 우선·PC 기준 규칙 기록. 공통 레이아웃·여백 지침 대기. common.css·common.js·index.html 생성, 다른 파일 변경, Commit·Push 실행 없음. |
| 2026-12-17 | 공통 레이아웃 및 여백 기준 기록 | AGENTS.md와 PROGRESS.md만 수정. 페이지 너비 100%·공통 max-width 및 좌우 여백 일괄 지정 금지, 섹션 간격 250px 확정·푸터 직전 180px 임시값과 CSS 변수, 섹션별 구조, 100px 고정 헤더·100vh 메인 비주얼, 스크롤 및 CSS 관리 기준 반영. 최신 지침 우선 및 구현 파일 5개 생성 대기 명시. 다른 파일 변경, Commit·Push 실행 없음. |
| 2026-12-17 | 공통 기본 골격 구현 | index.html, css/common.css, js/common.js 생성 및 AGENTS.md·PROGRESS.md 최신 상태 반영. HTML 구조·상대 경로·공통 토큰 정적 검사, JS 문법·공백 검사 통과. reset.css 변경 없음. 실제 브라우저·배포·웹폰트 검증 미실시. main.css·main.js 및 콘텐츠·이미지·상세 디자인·인터랙션 미구현. 다음 작업은 헤더 및 드롭다운 메뉴 구현. Commit·Push 실행 없음. |
| 2026-12-17 | 헤더 및 드롭다운 메뉴 구현 | index.html·css/common.css·js/common.js 수정 및 AGENTS.md·PROGRESS.md 갱신. 시안 참고 배치·기존 SVG 로고·3개 드롭다운·배경 상태·페이드·밑줄·앵커·키보드·reduced motion 구현. Node 모의 DOM 로직·정적 검사와 JS 문법·공백 검사 통과. 브라우저 로컬 미리보기는 보안 정책으로 차단되어 실제 UI 검증 미실시. 기존 에셋·reset.css 및 다른 섹션 변경 없음. 다음 작업 Footer. Commit·Push 실행 없음. |
| 2026-12-17 | 헤더 배경 및 전체 패널 호버 유지 수정 | common.css·common.js·AGENTS.md·PROGRESS.md 수정. 95% 폐기·80%/Blur20px 단일 배경 및 스크롤 상태 복귀, 전체 패널 유지 영역·150ms 닫힘 지연·재진입 취소 구현. 로컬 HTTP에서 실제 포인터·스크롤·ESC와 계산 스타일 확인. 정확한 지연 경계·재진입 취소는 모의 타이머 검사 통과. 기존 에셋·reset.css·다른 섹션 변경 및 Commit·Push 없음. 다음 작업 Footer 유지. |
| 2026-12-17 | Footer 구현 | index.html·css/common.css 수정, AGENTS.md·PROGRESS.md 갱신. 시안 문구·기존 배경 이미지·SVG 로고·4열 안내·저작권·정책 및 실제 섹션 앵커 구현. 1920px 브라우저에서 높이383px·간격180px·에셋 비율·열 정렬·가로 스크롤 없음 측정. 최종 시각 비교는 캡처 도구 지연·세션 만료로 미완료. js/common.js·기존 헤더·TOP 버튼·다른 섹션·에셋 변경 및 Commit·Push 없음. 다음 작업 TOP 버튼. |
| 2026-12-17 | TOP 버튼 구현 | index.html·css/common.css·js/common.js 수정 및 AGENTS.md·PROGRESS.md 갱신. 원형 화살표·실제 Main Visual 경계 감지·Fade·접근성·smooth 상단 이동·reduced motion 구현. 현재 높이0 상태의 숨김·PC 배치·레이어·푸터 좌표 비중첩은 실제 브라우저 확인, 표시/이동 로직은 모의 환경 검사 통과. 실제 표시·호버·상단 이동은 Main Visual 구현 후 검증. 기존 헤더·Footer·에셋 유지, Commit·Push 없음. 다음 작업 Common 전체 기능 및 코드 검증. |
| 2026-12-17 | 01. Common 전체 검증 및 문서 정리 | 1920px·로컬 하위 경로에서 구조·리소스·공통 시스템·레이아웃·헤더 포인터/키보드·Footer 링크·TOP 숨김 확인. 활성 메뉴의 오래된 aria-current 오류를 재현·수정하고 해시/뒤로 이동/직접 진입 회귀 검증 통과. JS 및 문서 2개만 변경, 기존 HTML·CSS·에셋 유지. 실제 표시가 필요한 TOP 기능·폰트·임시 여백·정밀 시각 비교·배포는 후속 항목으로 분리. 02. Main Visual은 미착수, Commit·Push 없음. |
| 2026-12-17 | 최종 GNB Full Dropdown 적용 | 헤더 HTML·CSS·JS 및 작업 문서2개 수정. 단일 공통 패널에서 3개 그룹 동시 표시, ARCHIVE 빈 열/유지, hover 전용 색상·밑줄·pointer 커서, 150ms 전체 영역 이탈 닫힘과 기존 배경 유지. 요청13개 시나리오와 키보드를 1920px 실제 브라우저에서 확인하고 정확한 타이머·상태 회귀 모의 검사 통과. Main·Footer·TOP·에셋 유지. Commit·Push 없음. |
