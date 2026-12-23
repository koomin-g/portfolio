# 11-1-2. Custom Cursor 구현·검증

2026-12-23. 사이트 수정 파일은 css/common.css와 js/common.js다. 기존 코드 뒤에 커서 전용 블록을 추가했고 기존 블록의 내용은 유지했다. index.html·다른 CSS/JS·이미지·SVG·폰트·로고는 변경하지 않았다.

## 구현

- 기본 링 26×26px, 테두리 1px/공통 Silver #D9DFE5, 투명 배경, 중앙 점 4×4px/동일 Silver. 기본 글로우는 없다.
- 실제 클릭 대상의 Hover는 링 36×36px, 중앙 점 4px 유지, `0 0 22px 6px rgba(168,187,255,0.23)` 글로우다. width/height/box-shadow만 0.25s ease로 전환한다. 텍스트·아이콘·추가 scale 효과는 없다.
- 포인터 좌표를 한 번의 requestAnimationFrame에서 최신 좌표로 반영한다. 위치 보간·지연 추적·잔상·상시 애니메이션 루프를 추가하지 않았다. 링과 점은 같은 좌표를 중심으로 정렬한다.
- 링크·활성 버튼·role=button/link·summary를 판별하고 disabled/aria-disabled/inert는 확대 대상에서 제외한다. 기존 ARCHIVE/예약/정보 미제작 버튼은 실제 연결이 없으므로 커서 확대를 하지 않으며 기존 요소 자체의 hover 효과는 유지한다. Archive 상세의 다음/이전/닫기 및 실제 닫힘 동작이 있는 바깥 배경은 확대 대상이다.
- 동적으로 만든 장식용 div와 span 2개만 사용한다. aria-hidden과 pointer-events:none을 적용하며 이벤트의 preventDefault/stopPropagation, 클릭/포커스 조작은 추가하지 않았다.
- 수동 Popover로 브라우저 top layer에 표시해 Header·native dialog·오버레이에 가리지 않도록 한다. 열린 dialog 또는 fullscreenElement 아래로 호스트를 맞추며, Popover 미지원 환경은 해당 호스트의 fixed 레이어를 사용한다. 실제 Fullscreen API 진입은 이번 검증 범위에 포함하지 않았다.
- 커스텀 커서가 표시될 때만 시스템 커서를 none으로 전환한다. 입력/편집 영역, 선택 가능한 일반 글자와 드래그 선택/선택 범위 유지, native 미디어 컨트롤, iframe/object/embed, 문서·내부 스크롤바에서는 장식을 숨기고 원래 커서를 복원한다.
- 콘텐츠 영역 이탈·window blur·문서 숨김에서 숨긴다. `(min-width:1025px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`에서만 활성화하며, 조건이 바뀌면 커서 DOM과 활성 클래스를 제거한다. 터치 입력도 기존 시스템 동작을 유지한다.

## 실제 브라우저 확인

Windows Chrome 159 헤드리스·로컬 HTTP `/Abyssion/`·DPR 1에서 확인했다. 커서 동작 및 관련 회귀만 검사했으며 전체 통합 검수를 다시 시작하지 않았다.

| 화면 | 활성 조건 | 기본/확대 링·점 | 클릭/모달·키보드 | 결과 |
|---|---|---|---|---|
| 1920×1080 | 활성 | 26/36px · 4px | Header/Exhibition/VR/Archive/Floor/TOP | 통과 |
| 1440×900 | 활성 | 동일 | 동일 | 통과 |
| 1280×800 | 활성 | 동일 | 동일 | 통과 |
| 1025×768 | 활성 | 동일 | 동일, 1024px 왕복 전환 | 통과 |
| 1024×1024 | 비활성 | 커서 DOM/활성 클래스 없음 | 기존 메뉴 열기/ESC | 통과 |
| 768×1024 | 비활성 | 동일 | 동일 | 통과 |
| 400×854 | 비활성 | 동일 | 동일 | 통과 |

- 모든 PC 너비에서 링·점 중심과 실제 입력 좌표 오차 0.1px 미만, 기본/확대 크기·테두리·색상·투명도·그림자 수치를 확인했다. 여러 좌표로 연속 이동 시 최종 좌표를 그대로 반영했다.
- 활성 영역의 실제 hit 대상 computed cursor가 none이고, 장식은 elementFromPoint의 클릭 대상이 되지 않았다. 콘텐츠 밖과 문서 스크롤바에서는 활성 클래스가 제거됐다. Popover는 ancestor의 overflow/transform에 의해 잘리지 않고 모달 위에 표시됐다. 화면 끝에서 중심 좌표를 안쪽으로 이동시키는 보정은 하지 않는다.
- Header hover·ESC→ArrowDown→About·focus-visible 유지. Exhibition 카드 클릭/실제 영상 재생/X 종료, VR 3개 선택 대상 hover·소개 재생/정지·고래 영상 휠 확대·ESC/버튼 종료·문서 위치 복원, Archive 3개 카드 hover/상세·순환·바깥 배경 종료/스크롤 복원을 확인했다.
- 예약 비활성 버튼은 커서 기본 크기를 유지했다. Floor B1 실제 선택, Footer 활성 링크 확대/비활성 정책 버튼 기본 크기, TOP 클릭 최상단 이동도 확인했다.
- 입력폼이 없는 현재 페이지에서 예외를 검증하기 위해 1920px에 **브라우저 세션 안에서만** 임시 진단 DOM을 만들고 제거했다. input 실제 클릭·입력, textarea/select/contenteditable, controls video, 텍스트 드래그 선택, 내부 가로·세로 스크롤바 및 휠 스크롤을 확인했다. 원본 HTML에 이 UI를 추가하지 않았다. 각 영역에서는 custom active=false이며 원래 text/default/auto 커서가 복원됐다.
- 네 PC 너비에서 Reduced Motion을 실제 미디어 에뮬레이션으로 전환해 장식 DOM 제거/시스템 커서 복원을 확인했다. 1920px의 coarse/no-hover·실제 touch 이벤트 에뮬레이션에서도 비활성화됐고 mouse 조건 복귀 시 정상 재활성화됐다.
- 커서 표시 전후 및 모달/스크롤 종료 후의 기존 섹션·Header·예약·Footer 좌표가 같았다. 문서 가로 넘침 0px, Runtime 예외·console error/warning·HTTP 오류·취소되지 않은 네트워크 실패 0건이다.

## 자료·한계

- [기본 상태](1920-base.png), [1025px Hover](1025-hover.png), [VR 모달](1920-vr-modal.png), [Archive 상세](1025-archive-modal.png), [768px 비활성](768-inactive-menu.png), [400px 비활성](400-inactive-menu.png).
- [최종 원시 결과](checks.json), [수정 범위·조건별 요약](scope-check.json). source-before에 직전 공통 CSS/JS를 보관했다. 검증 도구는 tools/check-custom-cursor.cjs이며 사이트에서 연결하지 않는다.
- initial-checks.json은 최초 검사 도구의 중간 실패 기록이다. 전환 도중의 고정 대기시간을 완료 조건 대기로 고치고, Archive DOM 첫 항목을 creature=0으로 가정했던 좌표/선택 검사를 명시적 data-creature로 수정했다. 잘못 열린 모달에 따른 후속 검사 실패도 함께 해소됐다. 첫 검사와 최종 검사 사이 **사이트 소스 해시는 동일**하며 도구 수정 후 전 항목 통과했다.
- 헤드리스 스크린샷은 장식 커서 레이어를 보여주며 OS가 그리는 네이티브 포인터 자체를 촬영한 자료는 아니다. 시스템 커서 숨김/복원은 브라우저의 실제 상태·계산 스타일·hit test로 검증했다. 다른 브라우저/물리적인 마우스·OS 포인터 테마·실제 Fullscreen API와 Popover 미지원 브라우저 fallback은 별도 환경 검증이 남는다.

별도 커서 이미지/SVG·스크롤 등장 효과·다른 섹션 변경·에셋 삭제·전체 통합 검수·Commit·Push·배포 없이 종료한다.
