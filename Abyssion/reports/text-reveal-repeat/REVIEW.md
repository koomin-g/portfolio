# 11-1-3-2 텍스트 등장 오류 수정 및 하향 반복 재생

검증일: 2026-12-24. 실제 Windows Chrome 159 헤드리스, 로컬 HTTP /Abyssion/, DPR 1. 실기기와 다른 브라우저 검증은 포함하지 않았다.

## 원인과 이전 기록의 차이

이전 효과는 IntersectionObserver 콜백에서 animate()를 만들기 전까지 원래 opacity:1 / translate:none 상태였다. fill:backwards는 효과 생성 이후의 지연만 보호하므로 콜백 이전 노출을 막지 못했다. 콜백을 180ms 지연시키는 계측으로 세 너비에서 선노출을 재현했다. 직전 Easing 검증은 효과 생성 직후의 초기값을 확인했으며 콜백 이전 구간을 확인하지 못했다. 기존 transform 충돌이나 ease-in-out 자체의 문제는 아니었다.

## 변경

- css/main.css: 런타임 armed/running 상태의 텍스트 자식만 opacity:0 및 방향별 40px 준비 위치로 고정한다. CSS 기본값은 표시 상태이며 HTML 구조는 변경하지 않았다.
- js/main.js: 기존 장면 초기화 직후 microtask에서 준비 상태를 먼저 설정한 뒤 관찰한다. fill:both로 순차 대기와 먼저 끝난 자식의 마지막 프레임을 유지하며, 묶음 완료 시 shown을 먼저 적용하고 효과를 제거한다. 취소된 이전 Promise는 세대 번호로 무시한다.
- 상태는 armed → running → shown이다. 원래 threshold:0 진입 시점을 유지한다. 화면 아래로 완전히 벗어나고 추가 40px 여유까지 확보한 경우에만 다시 armed로 만든다. 이 40px는 경계 미세 왕복의 재실행을 막는 화면 밖 완충 범위다.
- 상향 진입은 shown으로 즉시 표시한다. 하향 재진입에서만 armed 묶음을 실행한다. 빠르게 화면을 건너뛴 뒤 상향 복귀하는 경우를 위해 passive scroll 리스너 하나가 scrollY 방향만 기록하며, 스크롤 이벤트에서 레이아웃 측정이나 반복 루프는 수행하지 않는다.
- 진입/초기화 시 이미 보이는 활성 텍스트는 숨겼다가 재생하지 않고 유지한다. 중간 위치 새로고침에도 동일하다. About 두 장면과 Exhibition 카드는 원래 inert/aria-hidden 및 부모 Fade 지연에 맞추며 한 진입 주기 내 전환만으로 중복 재생하지 않는다.
- IntersectionObserver 2개(진입/하단 완전 이탈), 기존 활성 상태 관찰 MutationObserver 1개를 사용한다. 중복 초기화 가드, Reduced Motion 즉시 표시, 부분 초기화 실패 복구와 늦게 도착한 콜백 무력화를 검증했다. JS 미실행 시 런타임 숨김 선택자가 적용되지 않는다.
- 1200ms, ease-in-out, 40px, 200ms 순차 간격, 기존 섹션별 방향은 유지했다.

## 실제 브라우저 결과

| 환경 | 최초 준비/순차 대기 | 하향 재진입/상향 유지/경계 왕복 | 빠른 스크롤/새로고침/접근성/실패 복구 |
|---|---|---|---|
| PC 1920×1080 | 통과 | 통과 | 통과 |
| Tablet 768×1024 | 통과 | 통과 | 통과 |
| Mobile 400×854 | 통과 | 통과 | 통과 |

- About 소개 첫 실행은 자식 3개, 완전 이탈 후 하향 재진입은 누적 6개, 상향 복귀와 경계 미세 왕복은 추가 실행 0개였다. 콜백 이전과 stagger 대기 중 opacity:0/초기 translate를 확인했다.
- About 01/02 활성화와 다음 진입 주기, 전시 내부 텍스트/수동 슬라이드, PC 전시 Hover 영상/모달, VR 소개영상 종료, Archive 상세패널/스크롤 복원, 예약 웨이브와 PC 화살표 반전 커서, Floor B1 선택, Footer 기존 버블 이동을 관련 회귀로 확인했다. 전체 통합 검수는 하지 않았다.
- 완료 후 37개 텍스트의 배치·폰트·크기·줄바꿈 관련 치수와 섹션 박스가 기존 기준과 일치했다. 문서 가로 넘침 없이 기존 transform을 보존했다.
- 부분 실패를 실제 두 번째 animate()에 주입했을 때 모든 대상이 shown으로 복구됐다. 이후 늦은 reset 콜백에도 숨김이 재적용되지 않았다. 초기화 재실행 전후 관찰 대상 등록 22회/Observer 2개로 동일했다.
- Runtime/console/HTTP/네트워크 오류 0건. 정상 검증과 가드 검증의 사이트 소스 해시가 같으며, 비교 대상 사이트 파일 중 main.css/main.js만 변경됐다. 두 파일의 기존 섹션 구현 뒷부분은 수정 전과 동일하다.

결과: [정상 시나리오](after/checks.json), [중복/접근성/복구](guard/checks.json), [수정 전 재현](before/checks.json), [변경 범위](scope-check.json). 캡처는 before/after 폴더에 보관했다. first-running/second-completed는 화면 하단 가장자리에서 실행한 장면이므로 전체 소개글이 화면에 들어온 캡처는 아니다.

진단 도구 tools/check-text-reveal-repeat.cjs 및 보고서는 사이트에 연결하지 않는다. 소개글 배경·Footer 팝·커서·미디어·기존 인터랙션은 수정하지 않았으며 Commit/Push/배포는 진행하지 않았다.
