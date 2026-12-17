# PROGRESS.md

최종 업데이트: 2026-12-17

## 프로젝트 개요

- 프로젝트명: Abyssion (어비션)
- 심해와 우주를 테마로 한 몰입형 복합문화공간 웹사이트
- 부산 영도의 폐산업시설을 재해석한 공간
- 작업 경로: C:\GitHub\portfolio\Abyssion
- 작업 규칙은 AGENTS.md를 기준으로 한다.

## 현재 작업 범위

- 메인페이지 및 VR 체험 3종 제작
- ARCHIVE 서브페이지 제작 및 연결은 제외한다.
- 이번 작업은 css/reset.css 생성과 PROGRESS.md 업데이트에 한정한다.
- 브라우저 기본 스타일 초기화만 작성했다. 실제 페이지 및 섹션 구현은 시작하지 않았다.

## 보유 에셋 및 폴더 구조

```text
Abyssion/
├─ AGENTS.md
├─ PROGRESS.md
├─ css/
│  └─ reset.css                      브라우저 기본 스타일 초기화
├─ js/                               비어 있음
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
- CSS 파일은 css/reset.css만 있다. HTML, JS, package.json은 없다.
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

## 현재 진행 중인 작업

- 진행 중인 구현 작업 없음.
- 기본 스타일 초기화를 완료하고 01. Common 단계 지시를 기다리는 상태.

## 미완료 작업

- 나머지 공통 개발 환경 설정 및 공통 파일 생성
- 공통 디자인 시스템 및 폰트 적용
- 메인페이지 각 영역의 마크업, 스타일 및 인터랙션 구현
- VR 체험 3종의 상세 정의 및 전용 파일 구성·구현
- 반응형 구현 및 접근성·브라우저 동작 검증
- ARCHIVE 서브페이지 제작 및 연결은 현재 범위에서 제외하며 착수하지 않는다.

## 확정된 디자인 및 기능

- HTML5, CSS3, Vanilla JavaScript를 사용하고 HTML·CSS·JS를 분리한다.
- 별도 요청 없이 프레임워크나 외부 라이브러리를 추가하지 않는다.
- 공통 파일 중 css/reset.css만 생성했다. index.html, css/common.css, css/main.css, js/common.js, js/main.js는 아직 생성하지 않았다.
- 시안의 1920px 디자인을 우선 기준으로 하며 레이아웃, 비율, 여백, 색상, 타이포그래피를 최대한 정확히 재현한다.
- 기본 배경색 #0A1B2E, 로고 컬러 #D9DFE5, 딥블루·오션블루 중심, 보라 계열 포인트.
- 한글 기본 서체 Pretendard, 로고 서체 Limelight Regular.
- 섹션 영문 타이틀 48px, 한글 제목 36px, 설명 22px, 기본 본문 18px.
- 헤더 메뉴: EXPLORE(ABOUT, EXHIBITION, VR EXPERIENCE, FLOOR GUIDE), ARCHIVE(하위 메뉴 없음·연결 보류), RESERVATION(VR BOOKING, BAR BOOKING), INFORMATION(NOTICE, NEWS & EVENTS, FAQ).
- 일반 스크롤을 사용하며 강제 풀페이지 스크롤은 적용하지 않는다.
- 자연스러운 섹션 연결과 잠수하는 듯한 몰입감을 지향하고, 확정된 효과만 구현한다. prefers-reduced-motion을 고려한다.
- 층별 구성: B1 BAR, 1F CAFE & LOBBY, 2F VR EXPERIENCE, 3F EXHIBITION.
- 모든 웹 에셋은 상대 경로로 연결한다.

## 추가 협의가 필요한 사항

- 반응형 기준 및 화면 크기별 레이아웃
- 세부 컬러, 서체 굵기, 자간, 여백과 폰트 제공·적용 방식
- 헤더의 세부 디자인 및 메뉴 동작
- 각 섹션의 인터랙션과 애니메이션 지속 시간·이징·시작 위치
- VR 체험 3종의 상세 구성, 동작 및 전용 파일 구조
- 예약 및 INFORMATION 메뉴의 구체적인 동작·연결 방식

## 다음 작업

- 다음 작업 단계: 01. Common
- 사용자 지시에 따라 공통 컬러, 폰트, 레이아웃 및 공통 UI 등의 상세 범위를 확정한다.
- 나머지 공통 파일은 해당 작업 지시를 받은 뒤 생성한다.
- 후속 디자인 가이드와 코딩 규칙을 확인하고 지정된 영역부터 단계별로 진행한다.

## 작업 변경 이력

| 날짜 | 작업 | 결과 및 확인 범위 |
|---|---|---|
| 2026-12-17 | 초기 프로젝트 현황 확인 | Abyssion 내부 폴더와 에셋 목록, 이미지 크기, SVG 구조, README, 대표 시안 확인. 파일 변경 없음. |
| 2026-12-17 | 초기 개발 규칙 및 현황 문서 작성 | 최상위에 AGENTS.md와 PROGRESS.md만 생성. HTML·CSS·JS 생성 및 기존 에셋 변경 없음. Commit·Push 실행 없음. |
| 2026-12-17 | 기본 스타일 초기화 | css/reset.css 생성 및 PROGRESS.md 업데이트. 소스와 생성 파일 범위 확인. 브라우저 동작 검증은 미실시. 다른 HTML·CSS·JS 생성, 기존 에셋 변경, Commit·Push 실행 없음. 다음 작업: 01. Common. |
