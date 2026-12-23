# Custom Cursor 가독성 개선 — 2026-12-23

- 사이트 변경: css/common.css의 커서 Hover 선언과 border-width 전환만 수정했다. JS·HTML·다른 CSS·이미지/SVG·폰트·로고는 변경하지 않았다.
- 기본 상태: 26×26px, 1px 실버 테두리, 실버 점4px, 투명 배경·글로우 없음 유지.
- Hover: 36×36px, **1.5px 테두리와 점 모두 --color-silver/#D9DFE5**. 점 크기는4px 유지했다.
- 블루 글로우는 기존 **--color-primary/#6C9FBE**의23% alpha, offset0/blur22px/spread6px로 유지했다.
- 앞쪽에 `0 0 2px 1px color-mix(in srgb, var(--color-background) 60%, transparent)` 그림자만 추가했다. **--color-background/#061321** 기반의 좁고 부드러운 외곽 대비이며, 새 컬러 변수·큰 암부 효과를 추가하지 않았다.
- 기존0.25s ease 전환을 유지하고 테두리 두께도 같은 시간으로 전환한다. 크기·위치 추적·반응형·접근성·Hover 판별은 유지했다.

## 확인 결과

실제 로컬 Chrome 헤드리스에서1920×1080/1025×768(DPR1) 수정 전후,1025×768의 네이티브 배율2 환경을 추가 확인했다. 전체 통합 검수를 다시 수행하지 않았다.

- Reservation 티켓/예약 버튼, Archive 생물 카드/밝은 해파리 이미지/상세 조작부, Exhibition 카드와 실제 Hover 영상, VR 선택 이미지/실제 영상 모달에서 확인하고 스크린샷을 직접 비교했다. 실버 링·점이 블루 링·점보다 배경에서 명확히 분리되며 좁은 어두운 외곽 그림자는 밝은 이미지 경계의 대비를 보완한다.
- **가려짐/stacking context 문제는 없었다.** 수정 전후 모두 수동 Popover top layer, 같은 host(BODY 또는 해당 dialog), 같은 z-index2147483647, pointer-events:none이었다. 위치·링/점 크기·실제 native hit 대상도 같았다. 레이어/모달/오버레이 구조는 수정하지 않았다.
- 현재 예약 버튼은 `aria-disabled=true`로 연결 보류 상태이므로 기존처럼 기본26px/1px 커서다. 이번 작업에서 실제 클릭 가능 여부 판별을 바꾸거나 예약 버튼을 활성화하지 않았다. 비교 이미지의 마지막 행이 이 유지 상태다.
- 기본26px/점4px, Hover36px/점4px, 실버RGB217/223/229, 기존 블루23% 글로우와 새 배경색60% 작은 그림자,0.25s 전환 및 기본 상태 복귀를 확인했다. 클릭/영상 재생·모달 종료·Archive 순환도 커서가 가로채지 않았다.
- 테두리는 CSS상1.5px다. DPR1 Chrome은 물리 픽셀 단위로 반올림/스냅해 computed border가1px로 표시되므로 처음 검사에서1.5px 실측만 요구하던 조건을 보정했다. 네이티브 배율2에서는 실제 computed border1.5px를 확인했다. 두께를2px로 과도하게 올리거나 커서 크기를 바꾸지 않았다. 최초 검사 기록은 dpr1-initial-checks.json에 보존한다.
- 가로 넘침·Runtime 예외·console error/warning·HTTP/취소되지 않은 네트워크 실패0건. CSS 외 사이트 파일 해시 동일, 도구 구문·git diff --check 통과. 실제 OS 포인터 촬영·다른 브라우저/실기기 확인과 구분한다.

## 자료

- [같은 위치의 수정 전후 비교](comparison.png)
- [1025px Archive 카드](after/1025-archive-bright-card.png), [Archive 모달](after/1025-archive-modal-control.png), [고밀도 화면](after-dpr2/1025-archive-bright-card.png)
- [수정 전](before/checks.json), [수정 후](after/checks.json), [배율2](after-dpr2/checks.json), [변경 범위·레이어 비교](scope-check.json)

진단 도구 tools/check-cursor-readability.cjs와 캡처는 사이트에서 연결하지 않는다. 스크롤 등장 애니메이션·다른 섹션 수정·Commit·Push·배포 없이 다음 사용자 지시를 기다린다.
