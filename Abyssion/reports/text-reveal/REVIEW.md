# 11-1-3. 스크롤 텍스트 등장 애니메이션

2026-12-23. 요청한 텍스트에만 최초 1회 등장 효과를 적용했다. 사이트 수정 파일은 css/main.css와 js/main.js다. HTML·공통 CSS/JS·커스텀 커서·이미지/영상/SVG/폰트는 변경하지 않았다.

## 적용 대상

| 대상 | 방향 | 적용 범위 |
|---|---|---|
| About 소개 | Fade Up | 영문 라벨·한글 제목·설명 |
| About 01 / 02 | Fade Right | 각 장면의 번호·영문 소제목·한글 제목·설명, 각각 최초 활성화 때 |
| Exhibition 소개 | Fade Up | 영문 라벨·한글 제목·설명 |
| Exhibition 카드 3종 | Fade Down | 번호·영문 제목·한글 소제목·설명, 비PC에서는 활성 슬라이드만 |
| VR Experience 소개 | Fade Up | 영문 라벨·한글 제목·설명 |
| Deep Archive 소개 | Fade Right | 영문 라벨·한글 제목·기존 두 문단 설명 |
| Reservation 소개 | Fade Down | 영문 라벨·한글 제목·설명 |
| Floor Guide 소개 | Fade Down | 기존 영문 라벨·한글 제목만. 층별 캡션/사진/탭 제외 |

총11개 묶음·37개 요소다. Main Visual/Header/Footer, 미디어, 버튼, SVG 및 생물 패널 자체에는 새 효과를 적용하지 않았다.

## 설정과 구현 방식

- css/main.css의 `.text-reveal-group`에 duration1200ms, step200ms, distance40px, easing `cubic-bezier(0.22, 1, 0.36, 1)`을 관리한다.
- js/main.js의 독립 초기화 블록에서 IntersectionObserver(threshold0)로 최초 화면 진입을 판별하고 Web Animations API로 opacity0→1과 개별 translate만 재생한다. Fade Up은 Y+40→0, Fade Down은 Y−40→0, Fade Right는 X−40→0이다.
- 영문0ms → 한글200ms → 설명400ms다. 번호는 해당 영문과 함께 시작한다. Floor에는 기존 설명이 없어 영문/한글만0/200ms로 적용한다. Archive의 기존 두 설명 문단은 하나의 설명 묶음으로 유지한다.
- About의 aria-hidden/inert, Exhibition 카드의 inert 활성 상태를 별도 MutationObserver로 읽는다. 장면/슬라이드가 방금 활성화된 경우 기존 부모 Fade의125ms/About 또는150/300ms/전시 지연에 맞춰 시작한다. 각 자식의 재생 시간은 동일하게1.2초이며 기존 콘텐츠 교체·이미지 전환의 시간이나 로직을 바꾸지 않았다.
- 부모 article/caption/Archive copy의 기존 opacity/transform은 그대로 두고 이미 존재하는 자식 텍스트 요소를 사용했다. 개별 translate를 사용해 부모의 위치 변환과 분리했으며 래퍼 추가·문구 변경·DOM 재배치는 없다.
- 묶음별 seen 상태를 한 번만 설정한다. About 두 장면과 전시 세 카드가 독립적으로 기억되며 위로 이동/재진입/슬라이드 순환으로 반복하지 않는다. 화면 이탈·비활성화·문서 숨김 시 진행 중인 효과는 취소하고 기본 스타일로 돌아가므로 중간 opacity가 남지 않는다.
- 기본 CSS에서 텍스트를 숨기지 않는다. 지원 API가 없으면 새 효과만 생략하며 초기화 실패 시 이미 시작된 효과도 취소한다. Reduced Motion에서는 재생하지 않고 바로 표시하며, 재생 도중 설정이 바뀌면 취소한다. JS 미실행 시에도 새 효과로 추가된 숨김은 없다. 기존 비활성 장면/슬라이드의 부모 숨김 정책은 유지한다.

## 실제 브라우저 검증

Windows Chrome159 헤드리스·로컬HTTP `/Abyssion/`·DPR1에서 확인했다. 물리적인 브라우저 창/실기기·다른 브라우저 검수와 구분한다.

| 화면 | 37개 요소 방향·1.2초·40px·200ms 간격 | 최초 1회/기존 동작 | 수정 전후 측정 배치 |
|---|---|---|---|
| 1920×1080 | 통과 | 통과 | 동일 |
| 1440×900 | 통과 | 통과 | 동일 |
| 1025×768 | 통과 | 통과 | 동일 |
| 1024×1024 | 통과 | 통과 | 동일 |
| 768×1024 | 통과 | 통과 | 동일 |
| 600×854 | 통과 | 통과 | 동일 |
| 400×854 | 통과 | 통과 | 동일 |
| 320×854 | 통과 | 통과 | 동일 |

- 실제 생성된296개 효과(37×8)의 keyframes/getTiming으로 방향·거리·opacity·easing·시간·순차 간격을 확인했다. 소개글이 화면 하단20px 안에 들어왔을 때 시작했으며 중앙 진입을 기다리지 않았다.
- About01/02 각각 최초 활성화, 상향 복귀와 재진입 후 재생 수 불변, 기존50%/48% 전환과02 영상 재생을 확인했다.
- PC 전시 Hover 영상/모달 종료, 비PC 수동 이동·기존6000ms 설정의 실제 자동 순환·일시정지와 슬라이드별 최초 활성화를 확인했다. 세 카드 모두 경험한 뒤 순환해도 효과 개수는 늘지 않았다.
- VR 소개 영상 모달의 실제 재생·종료, Archive 상세 모달·스크롤 복원, 예약 웨이브 변화·PC 화살표 반전 커서, Floor B1 선택을 관련 회귀로 확인했다. 전체 통합 검수나 모든 기존 기능의 재검수를 실시한 것은 아니다.
- 대상 텍스트의 문구·font/size/line-height/letter-spacing/margin/원래transform 및 종료 후 opacity/translate, 모든 섹션 박스가 수정 전과 동일했다. 전 너비 문서 가로 넘침은0px다. 새 효과는 크기/여백 등 레이아웃 속성을 변경하지 않는다.
- 모든 너비의 Reduced Motion 초기 표시를 확인했다. 추가1920/400px에서는 재생 중 Reduced Motion 전환(진행 효과3개 취소), 빠른 스크롤 후 정상 표시/재진입 수 불변, Reservation 해시 진입·새로고침, 첫 효과 실행 후 다음 효과 초기화에 실제 오류를 넣은 부분 실패 복구, 브라우저 JavaScript 실행 비활성화 상태의 표시를 확인했다.
- Runtime 예외·console error/warning·HTTP/취소되지 않은 네트워크 실패0건. main.js의 기존 About부터 마지막 Floor Guide까지의 코드는 직전 사본과 완전히 같으며 공통 커서 코드도 해시가 같다. JS·도구 구문 및 git diff --check 통과.

## 기록과 화면

- [최종8개 화면 결과](after/checks.json), [안전 동작 검증](fallback/checks.json), [수정 범위·요약](scope-check.json), [수정 전 배치](before/checks.json).
- [1920px About02](after/1920-about-02.png), [320px About02](after/320-about-02.png), [400px Reservation](after/400-reservation-intro.png), [JS 비활성 상태](fallback/400-javascript-disabled.png).
- 비PC 전시의 일부 기본 캡처는 기존 Fade 전환 순간을 포함하므로, captures 폴더에 전환/텍스트 등장 완료 후의 정착 화면도 별도 보관한다. [400px 전시 정착 화면](captures/400-exhibition-settled.png), [320px](captures/320-exhibition-settled.png).
- 최초 진단의 중복 계측 등록, 동치 translate 직렬화(`-40px 0px`/`-40px`), 커서 전환/모달 복원 완료 대기, 미디어 설정 변경 전달 시점은 도구에서 보정해 재검증했다. 최초 전체 검사와 최종 검사 사이 사이트 소스 해시는 동일하다. 초기 원시 기록은 initial-*.json에 보존한다.

도구는 tools/check-text-reveal.cjs이며 자료/직전 사본은 사이트에서 연결하지 않는다. 다른 디자인·커서·원본 에셋 수정·전체 통합 검수·Git Commit·Push·배포 없이 다음 사용자 지시를 기다린다.
