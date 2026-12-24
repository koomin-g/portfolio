# PROGRESS.md

최종 업데이트: 2026-12-24

## 11-1-3-4. QUICK LINKS 높이부터 푸터 팝 허용 (2026-12-24)

- 생성 직후 즉시 팝과 해당 타이밍·스타일 분기를 제거했다. 모든 물방울은 기존 최하단에서 출발하며, 팝 높이는 각 레이아웃의 QUICK LINKS 제목 윗선부터 상승 경로 상단까지 분산한다. 두 높이 구간의 시작 지연과 반복 주기를 엇갈리게 유지했다.
- Chrome에서 PC 1440px·태블릿 768px·모바일 400px의 실제 푸터를 확인했다. 기존 물방울 75/51/87개 중 팝 대상은 45/31/52개다. 가장 낮은 팝 중심도 제목 윗선보다 각각 약 10/11/11px 높았으며, 첫 팝과 반복 팝 위치가 일치했다. 상승 속도·크기와 파동·입자 수치를 유지했다.

## 11-1-3-4. 푸터 물방울 유형별 상승 거리 분리 (2026-12-24)

- 모든 유형은 최하단에서 출발한다. A는 약 15%로 생성 직후 하단에서 팝, B는 약 25%로 실제 상승 거리 30~60%에서 팝, C는 약 20%로 60~90%에서 팝, D는 약 40%로 끝까지 상승한다. TOP 라인에 배정한 상승 중 물방울에도 같은 거리 조건을 적용해 기존의 별도 하단 팝 조건을 제거했다.
- 유형별 생성 지연과 반복 주기를 분리했다. B·C는 각 구간에 가장 빨리 도달할 수 있는 물방울부터 시작 순서를 잡아 추가 대기를 줄였다. 기존 75/51/87개와 상승 속도·크기·팝 디자인은 유지했다.
- Chrome 헤드리스 PC 1440×900의 실제 페이지를 약 20초간 재생하며 높이별로 스크롤해 확인했다. A는 하단, B는 실제 상승 거리 약 38%, C는 약 61% 위치에서 본체와 파동이 같은 위치에 나타났다. C 팝 이후 하단 A 팝이 다시 이어지는 것도 확인했다.

## 11-1-3-4. 푸터 물방울 최하단 생성·연속 상승 (2026-12-24)

- 음수 지연, 뷰포트에 따라 바뀌던 즉시 팝 생성 위치, 이전 팝 분포용 타이머를 제거했다. 모든 유형이 푸터 최하단에서 필요한 잘림 방지 여백을 둔 공통 출발점에서 시작하며, 첫 생성과 재생성에 같은 규칙을 적용한다.
- 즉시 팝과 상승 중 팝은 본체가 실제로 도달한 위치에서 시작한다. 본체와 같은 SVG 그룹에서 파동과 입자가 표시되며, 다음 반복은 최하단으로 돌아와 시작한다. 세 디바이스의 물방울 수, 기본 크기, 상승 속도, 팝 비율과 파동·입자 수치를 유지했다.
- Chrome의 실제 페이지에서 PC 1440px·태블릿 768px·모바일 400px 분기만 검사했다. 양의 시작 지연, 시작 전 숨김, 모든 유형의 최초·반복 출발 위치, 상승 속도, 본체 소멸과 파동 시작의 위치 일치 및 400ms 지속을 확인했다. 출발점은 푸터 하단에서 각각 약 40·32·33px 안쪽이었다.

## 11-1-3-4. 푸터 인접 물방울 상승 보정 (2026-12-24)

- 초기 배치와 반복 주기를 계산할 때 가까운 X좌표에서 비슷한 속도로 거의 동시에 생성되는 조합을 확인한다. 기존 팝 대상 한 개를 하단 경계에 잘리지 않는 이른 시점으로 앞당기고, 짝을 이룬 다른 물방울의 상승은 유지한다. 팝 없는 유형끼리는 생성 위상을 엇갈리게 한다.
- 같은 기준을 좌우에 적용했다. 물방울 수·속도·전체 팝 비율, TOP 라인 배정과 파동·입자 디자인을 유지했다.
- 실제 PC 페이지의 푸터에서 타이밍을 확인했다. 전체 75개 중 팝 대상 45개를 유지했고, 인접 조합의 상승 초반 팝이 우측 4개·좌측 2개에 적용된 것을 확인했다. 전체 검수는 생략했다.

## 11-1-3-4. 푸터 팝 위치 최종 보정 (2026-12-24)

- TOP 버튼의 중심 X에 가까운 기존 우측 물방울에 즉시 팝 2개와 상승 중 팝 2개를 명시적으로 배정했다. 기존 중·상단 경로만으로는 구분선부터 TOP 버튼 높이까지의 띠가 충분히 채워지지 않아, 이 구간에 별도 상승 중 팝 위치를 지정했다. 즉시 팝은 SVG 경계 안쪽 여유를 확보해 생성한다.
- 하단 즉시 팝을 생성하기 전에 중·상단 팝의 파동이 겹칠 시간을 확인한다. 겹칠 경우 X좌표를 최소 36px 벌리고, 같은 시간에 여유가 없으면 다음 생성 시점으로 미룬다. 최근 팝 좌표와의 간격도 함께 고려한다.
- 실제 `index.html`을 Chrome 헤드리스 PC 1440×900의 푸터에서 약 15초 재생했다. TOP 라인 팝 7회와 하단·상승 중 동시 팝 5쌍을 관찰했다. 관찰된 동시 팝의 최소 가로 간격은 51px이었다. TOP 라인 캡처와 경계 계측에서 관찰한 팝의 SVG 잘림을 발견하지 못했다. 전체 재검수는 생략했다.

## 11-1-3-4. 푸터 높이별 팝 타이밍 최종 조정 (2026-12-24)

- 하단 즉시 팝은 독립 타이머로 계속 생성한다. 중단·상단은 서로 다른 반복 주기와 시작 지연을 사용하고, 각 구간 내 물방울도 시차를 두어 두 구간의 팝이 후속 주기에도 교차하도록 했다.
- 대기 시간은 팝이 끝난 뒤에 배치했다. 기존 물방울 위치·개수·상승 속도·팝 비율과 모션 수치를 유지했다.
- 세 분기의 시작·반복 주기 계산과 이동 속도, JS 구문 및 변경분을 확인했다. 전체 재검수는 생략했다.

## 11-1-3-4. 푸터 팝 위치·시간 분포 조정 (2026-12-24)

- 기존 좌우 영역을 각각 가로 위치순으로 나눠 팝 대상을 배정했다. 좌우 전체 팝 대상 수는 PC 23/22개, 태블릿 16/15개, 모바일 26/26개다. PC 1440px 기준 TOP 버튼과 겹치는 가로 구간에도 오른쪽 가장자리에서 약 65·81·86·89px 떨어진 팝 대상이 포함된다.
- 하단 즉시 팝은 좌우와 안쪽·바깥쪽을 번갈아 사용한다. 단발 팝 사이에 가끔 두세 개가 이어지도록 했고, 묶음 사이 생성 대기는 520~980ms로 분산했다. 상승 중 팝 높이는 경로의 38~85%에 배치하고 첫 주기의 팝 시간은 좌우 교대로 엇갈리게 했다.
- 물방울 수·속도·크기, 팝 비율과 팝 모션 디자인, TOP 버튼을 유지했다. 소스 기준 세 분기의 좌우 배정과 TOP 버튼 가로 구간을 점검했으며 전체 재검수는 생략했다.

## 11-1-3-4. 푸터 팝 발생 패턴 최종 조정 (2026-12-24)

- 즉시 팝·상승 중 팝·팝 없는 상승 비율을 15%·45%·40%로 조정했다. 유형별 개수는 PC 11/34/30, 태블릿 8/23/20, 모바일 13/39/35이며 상승 중 팝은 양쪽 경로의 40~85% 구간에 분산했다.
- 하단 즉시 팝은 생성 순서를 섞고 두세 개씩 이어지도록 했다. 묶음 안에서는 155~300ms, 묶음 사이는 750~1550ms로 간격을 달리했다. 최근 팝과 가까운 위치를 피하고 상승 각도를 좌우 5~16°로 분산했다.
- 물방울 수, 상승 속력, 크기, 전체 팝 비율과 팝·파동·입자 수치를 유지했다. JS 구문, 변경분, 디바이스별 유형 배정 및 상승 속력 계산을 확인했다.

## 11-1-3-4. 푸터 왼쪽 즉시 팝 위치·간격 미세 조정 (2026-12-24)

- 왼쪽 A 유형은 원본 X 위치를 우선 사용하고, 최근 두 번의 생성 위치와 가까우면 주변 위치로 분산한다. 왼쪽 생성이 이어질 때는 다음 생성까지의 간격을 245~350ms로 엇갈리게 적용했다.
- 개별 물방울의 즉시 팝 시간, 전체 물방울 수·상승 속도·팝 비율과 파동·입자 수치를 유지했다.

## 11-1-3-4. 푸터 물방울 생성·상승·팝 분리 (2026-12-24)

- 기존 즉시 팝은 긴 상승 루프의 시작 위치와 음수 지연을 공유해, 푸터 하단을 보는 시점과 생성 타이밍이 어긋났다. A 유형은 실제 보이는 푸터 하단에서 생성한 뒤 독립적으로 140~280ms 후 터지도록 변경했다. B는 기존 경로를 따라 상승 중 터지고, C는 기존 상승 모션을 반복한다.
- 기존 SVG를 균등 간격으로 복제해 PC 75개(A/B/C 23/22/30), 태블릿 51개(15/16/20), 모바일 87개(26/26/35)로 늘렸다. 상승 속도는 직전 대비 1.3배로 높였다. 기존 물방울 크기와 팝·파동·입자 수치를 유지했다.
- Chrome 헤드리스 1440×900에서 실제 `index.html`의 페이지 하단까지 스크롤해 A 유형 6개가 약 150~300ms 안에 연달아 터지는 모습을 계측했다. 렌더링 캡처에서 구분선 위의 본체와 파동·입자 노출을 직접 확인했다. 전체 페이지 및 실기기 검수는 생략했다.

## 11-1-3-4. 푸터 물방울별 팝 시점 분산 (2026-12-24)

- 팝 시점을 각 물방울의 상승 주기 시작으로 변경했다. 일부는 0.2~0.3초, 일부는 0.95~1.05초, 나머지는 기존 상승 경로 20~85%에서 반복적으로 터진다. 대상 수는 PC 30/50개, 태블릿 20/34개, 모바일 35/58개다.
- 빠른 팝은 상승 속도를 유지하면서 하단 구분선 안쪽에서 상승을 시작한다. 가장자리 여유가 부족한 물방울은 기존 경로 구간에서 터지도록 했다.
- 1.35배 팽창, 입자 6개·18~28px 이동, 1px 원형 파동의 두 배 확장 및 400ms ease-out을 적용했다. Chrome 헤드리스 푸터 단독 계측에서 세 디바이스 분기의 팝 시점, 하단 노출 위치, 상승 속도, 입자·파동 동시 시작 및 다음 주기 반복을 확인했다.

## 11-1-3-4. 푸터 물방울 팝 효과 추가 수정 (2026-12-24)

- 푸터 진입 시 화면 안의 기존 물방울 두 개를 선택해 0.25초와 1초 팝을 예약한다. 후속 팝은 PC 30/50개, 태블릿 20/34개, 모바일 35/58개의 기존 상승 주기에 분산한다.
- 본체가 1.35배로 팽창한 뒤 즉시 사라진다. 크기 1.4배의 입자 6개가 18~28px 퍼지는 동시에, 1px 원형 파동이 터지기 직전의 물방울 크기에서 두 배로 확장된다. 입자와 파동은 400ms 동안 ease-out으로 사라진다. 파동 불투명도는 0.8에서 0으로 전환된다.
- 물방울 기본 크기와 상승 속도, 기존 SVG와 푸터 레이아웃을 유지했다. Chrome 헤드리스 푸터 단독 계측으로 세 분기의 대상 수, 팝 타이밍, 화면 안의 시작 위치와 파동·입자 동시 시작을 확인했다. 전체 페이지 및 실기기 검수는 생략했다.

## 11-1-3-4. 푸터 물방울 팝 효과 수정 (2026-12-24)

- 푸터 물방울의 상승 주기와 시작 지연을 2/3로 줄여 시작 분포를 유지하면서 1.5배로 가속했다. PC 20/50개, 태블릿 14/34개, 모바일 23/58개가 양쪽 흐름의 20~85% 구간에 분산되어 터진다.
- 팝 직전 1.2배로 팽창한 뒤 본체가 즉시 사라진다. 기존 물방울 하이라이트 색상의 입자 5개가 시작 순간 밝아지고, ease-out으로 12~20px 퍼지며 350ms 동안 페이드 아웃된다.
- 푸터 진입 시 화면 안에서 발생할 팝의 위상을 확인해 첫 팝을 0.5~1.5초에 맞춘다. 동작 줄이기의 정적 표시는 유지한다.
- Chrome 헤드리스 푸터 단독 계측에서 세 분기의 적용 개수, 상승 주기, 팽창·파열 순서, 입자 이동과 지속 시간을 확인했다. 진입 조건을 재현한 계측에서는 첫 팝이 각각 약 500ms, 1000ms, 983ms에 배치됐다.

## 11-1-3-4. 푸터 물방울 팝 효과 (2026-12-24)

- `css/common.css`와 `js/common.js`에서 PC 10/50개, 태블릿 7/34개, 모바일 12/58개에 팝을 적용했다. 기존 상승 경로의 60~85%에서 물방울이 사라지고 기존 하이라이트 계열의 입자 4개가 6~12px 퍼지면서 500ms 동안 ease-out으로 페이드 아웃된다.
- 기존 SVG, 상승 속도와 화면 이탈·탭 숨김 시 일시정지, 동작 줄이기의 정적 표시를 유지했다.
- Chrome 헤드리스 푸터 단독 검수에서 세 디바이스 분기의 대상 수, 팝 전·중·후 표시, 지속 시간·이징·이동 거리와 태블릿 분기의 동작 줄이기를 확인했다. 전체 페이지 검수는 생략했다.

## 11-1-3-2. 텍스트 등장 초기 노출 수정 및 하향 반복 재생 (2026-12-24)

- AGENTS.md·최신 PROGRESS·실제 코드를 확인했다. 직전 최초 1회 재생 정책은 이번 하향 재진입 반복 정책으로 대체한다. 사이트 수정 파일은 css/main.css와 js/main.js의 텍스트 효과 블록뿐이다. HTML/공통 CSS·JS/반응형 CSS/에셋과 기존 섹션 JS·CSS 뒷부분은 동일하다.
- **실제 원인:** 이전에는 IO 콜백이 animate()를 생성하기 전까지 원래 opacity:1/translate:none이 노출됐다. fill:backwards는 생성 이후만 보호했다. 세 너비에서 IO 콜백을 180ms 늦춘 계측으로 재현했다. 직전 검증의 생성 직후 초기값 확인은 콜백 이전 선노출을 포착하지 못했으며, 기존 transform 또는 Easing 문제가 아니다.
- **수정:** 기존 장면 초기화 직후 microtask에서 화면 밖/비활성 대상에 armed 상태와 방향별 opacity:0/40px 준비 CSS를 먼저 적용한다. 효과는 fill:both로 대기·완료 프레임을 유지하고 묶음 완료 시 shown 적용 후 제거한다. 세대 번호로 취소된 효과의 완료 콜백을 무시한다. 초기화 시 이미 보이는 활성 텍스트와 중간 위치 새로고침은 숨겼다 재생하지 않고 정상 표시를 유지한다.
- **반복 조건:** 기존 threshold:0 진입 시점 유지. 대상 전체가 뷰포트 하단 밖으로 나간 뒤 추가 40px 완충 범위까지 벗어났을 때만 재준비한다. 상향 진입은 즉시 정상 표시, 다음 하향 진입은 다시 재생한다. 경계 미세 왕복과 같은 주기의 About/전시 전환만으로는 중복 재생하지 않는다. About/전시의 원래 활성 시점·부모 Fade 지연을 유지한다.
- **성능/접근성:** 진입/완전 이탈 IO 각 1개와 활성 상태 MO 1개. passive scroll 1개는 scrollY 방향 비교만 하며 레이아웃 측정이나 지속 rAF를 추가하지 않는다. 중복 초기화 방지, Reduced Motion 즉시 표시, JS 미실행 및 부분 실패 복구, 실패 후 늦은 콜백에 의한 재숨김 방지를 적용했다.
- **설정 유지:** ease-in-out/1200ms/40px/200ms 순차 간격·11묶음 37요소·섹션별 등장 방향 동일. 개별 translate로 기존 transform을 보존한다.
- **실제 브라우저 검증:** Windows Chrome159 헤드리스·로컬 HTTP /Abyssion/·DPR1, PC1920×1080/Tablet768×1024/Mobile400×854에서 최초 준비 및 순차 대기 중 숨김, 하향 재진입, 상향 정상 표시, 화면 경계 왕복, 빠른 스크롤, 중간 위치 새로고침을 통과했다. About소개 최초 3개→다음 하향 주기 누적 6개, 상향/경계 왕복 추가 0개. About01/02도 다음 주기에서 다시 재생했다. Reduced Motion 전환/중복 초기화/두 번째 효과 생성 실패 및 늦은 콜백/실제 JS 비활성화 복구를 세 너비에서 통과했다. 실기기·다른 브라우저 검증과 구분한다.
- 기존 About전환/영상, Exhibition관련 슬라이드·PC Hover영상/모달, VR소개영상, Archive패널/복원, 예약웨이브·반전커서, Floor B1선택, Footer기존버블을 관련 회귀로 확인했다. 완료 후 대상 텍스트 배치/타이포그래피/섹션박스가 기존 기준과 동일하고 가로 넘침이 없었다. Runtime/console/HTTP/네트워크오류0건. 정상/안전동작 검증 소스 해시가 동일하다.
- [상세 보고서](reports/text-reveal-repeat/REVIEW.md), [수정 전 재현](reports/text-reveal-repeat/before/checks.json), [3개 환경 검증](reports/text-reveal-repeat/after/checks.json), [접근성/실패/중복 가드](reports/text-reveal-repeat/guard/checks.json), [변경 범위](reports/text-reveal-repeat/scope-check.json). 진단도구 tools/check-text-reveal-repeat.cjs와 캡처/사본은 웹에 연결하지 않는다.
- 소개글 배경 효과·Footer 물방울 팝·다른 디자인/인터랙션 변경, 전체통합검수·Git Commit·Push·배포 없이 다음 사용자 지시 대기.

## 11-1-3. 스크롤 텍스트 Easing 변경 (2026-12-23)

- css/main.css의 `--text-reveal-easing` 한 줄만 `cubic-bezier(0.22, 1, 0.36, 1)`에서 `ease-in-out`으로 변경했다. 직전CSS와 비교해 이 변수 외의 내용이 완전히 동일하다. 1.2초/40px/0.2초간격·섹션별방향·실행시점·최초1회 정책은 유지했다. js/main.js·공통CSS/JS·Tablet/Mobile CSS·HTML·영상/이미지/SVG/폰트 해시가 같으며, Archive생물패널 등의 기존 cubic-bezier와 커스텀커서는 변경하지 않았다.
- 실제 로컬Chrome 헤드리스에서 PC1920×1080/Tablet768×1024/Mobile400×854를 검증했다. 각37개,총111개 텍스트 효과의 실제keyframes/getTiming이 ease-in-out/1200ms/기존±40px방향/200ms순차간격으로 일치했고 재진입·About복귀·슬라이드이동 후 추가재생 없이37개를 유지했다.
- 모든효과의 생성직후 opacity0/정확한±40px 시작값, 시작·종료시 기존transform 보존 및 종료후 translate:none을 확인했다. 실제초반표본은 약16.6ms에 opacity0.00037/잔여이동39.99px,약216.7ms에 opacity0.066/잔여이동37.35px로 완만하게 시작했고 이후opacity가 역행하지 않았다. 종료후 기존텍스트·부모배치가 초기값과 같아 초기위치 점프나 transform덮어쓰기를 발견하지 못했다. 실행시점과 부모전환 처리JS는 수정하지 않았다.
- Runtime예외·console error/warning·HTTP/네트워크오류0건, 도구구문·git diff --check 통과. 첫진단의 특정중간시간대 프레임표본 필수조건은 헤드리스의 표본간격에 맞춰 보정했고 사이트코드는 추가변경하지 않았다. [최종검증](reports/text-reveal-easing/checks.json), [변경범위/초반표본 요약](reports/text-reveal-easing/scope-check.json). tools/check-text-reveal-easing.cjs는 비연결 진단도구다.
- 아래최초구현 기록의 Easing은 당시값이며 현재는 이번 ease-in-out이 우선한다. 다른애니메이션/인터랙션 수정·전체통합검수·Git Commit·Push·배포 없이 다음 사용자 지시 대기.

## 11-1-3. 스크롤 텍스트 등장 애니메이션 추가 (2026-12-23)

- AGENTS.md·최신 기록·실제 텍스트 구조와 About/Exhibition 전환 코드를 확인했다. 사이트 수정은 css/main.css와 js/main.js 두 곳이다. HTML/문구/DOM구조·공통CSS/JS·커스텀커서·Tablet/Mobile CSS·이미지/영상/SVG/로고/폰트는 변경하지 않았다. 기존 About부터 Floor까지의 JS 전체와 기존 섹션CSS도 직전 사본과 동일하며 전용 설정/초기화 블록만 추가했다.
- **대상/방향:** About소개 FadeUp,01/02 내부 FadeRight 각각 최초 활성화; Exhibition소개 FadeUp·카드3종 내부 FadeDown; VR소개 FadeUp; DeepArchive소개 FadeRight; Reservation소개 FadeDown; FloorGuide소개만 FadeDown. 총11묶음/37요소다. MainVisual/Header/Footer·층별캡션/사진/탭·버튼·미디어·생물패널 자체는 새 효과에서 제외했다.
- **공통 수치:** main.css의 .text-reveal-group에서1200ms/이동40px/opacity0→1/step200ms/`cubic-bezier(0.22, 1, 0.36, 1)`을 관리한다. 영문0→한글200→설명400ms이며 번호는 영문과 함께 시작한다. Floor는 기존영문/한글2요소만, Archive 두문단은 기존설명 묶음을 유지한다. 바운스/블러/scale은 없다.
- **방식:** threshold0 IntersectionObserver로 화면 가장자리 진입부터 실행하고 Web Animations API로 기존 자식 텍스트의 opacity/개별translate만 재생한다. 기존 부모article/caption/copy의 opacity/transform은 유지하므로 래퍼나 레이아웃 변경이 없다. About aria-hidden/inert와 전시카드 inert를 MutationObserver로 읽고, 방금 활성화된 경우 기존부모Fade의 지연125ms/About·150/300ms/전시에 맞춰 시작한다. 원래장면교체/슬라이드/영상 타이머는 수정하지 않았다.
- 묶음별seen 상태로 페이지 내 최초1회만 재생하며 About2장면·전시3카드가 각각 독립적으로 기억된다. 화면이탈·비활성화·문서숨김 시 진행중효과를 취소하고 원래스타일로 복구한다. 기본CSS에 텍스트숨김을 두지 않아 JS미실행/API미지원/초기화실패 때 새효과가 추가로 숨김을 남기지 않는다. ReducedMotion은 즉시표시, 재생도중 설정변경도 취소한다. 기존 비활성장면/슬라이드의 부모숨김 정책은 그대로다.
- **실제8개 너비 검증:** Windows Chrome159 헤드리스·로컬HTTP `/Abyssion/`,DPR1에서1920×1080/1440×900/1025×768/1024×1024/768×1024/600×854/400×854/320×854를 확인했다. 총296개 효과(37×8)의 실제keyframes/getTiming으로 방향/거리/opacity/시간/easing/200ms간격을 확인했다. 소개글은 화면하단20px 진입에서 시작해 중앙까지 기다리지 않았다. 재진입·상향·About복귀·슬라이드순환 후 각요소1회 유지, 종료후 대상텍스트의 위치/폰트/크기/줄바꿈 관련 치수/여백 및 모든섹션박스가 수정전과 동일했다. 문서가로넘침0px다.
- 기존 About50%/48%전환·02영상, PC전시Hover영상/모달·비PC수동전환/설정6000ms의 실제자동순환/일시정지, VR소개영상 재생/종료, Archive상세모달/스크롤복원, 예약웨이브·PC화살표반전커서, Floor B1선택을 관련회귀로 확인했다. 전체통합검수나 모든기존기능의 재검수를 진행한 것은 아니다. 전시의 일부원시기본캡처는 기존Fade중간이므로 captures/에 전환완료후 화면도 별도 보관했다.
- **안전동작:** 전8개너비 ReducedMotion초기표시 통과. 추가1920/400px에서 실행중설정변경(효과3개취소)/빠른스크롤·재진입/Reservation해시진입·새로고침/첫효과실행후 다음효과에 실제초기화오류를 넣은 부분실패 복구/브라우저JS실행비활성화를 확인했다. 추가opacity/translate가 남지 않았다. Runtime예외·console error/warning·HTTP/네트워크실패0건, JS/도구구문·git diff --check 통과. 실기기·다른브라우저 검수와 구분한다.
- [구현/검증 보고서](reports/text-reveal/REVIEW.md), [8개너비 결과](reports/text-reveal/after/checks.json), [안전동작](reports/text-reveal/fallback/checks.json), [배치/변경범위 비교](reports/text-reveal/scope-check.json), [320px전시 정착화면](reports/text-reveal/captures/320-exhibition-settled.png), [JS비활성 화면](reports/text-reveal/fallback/400-javascript-disabled.png). 도구tools/check-text-reveal.cjs와 사본/캡처는 사이트에서 연결하지 않는다. 최초계측의 중복등록·동치translate직렬화·전환/모달복원/미디어설정 전달 대기는 도구에서 보정했으며 최초전체검사와 최종검사 사이 사이트소스해시는 동일하다.
- 기존미커밋변경 보존. 다른디자인/커스텀커서/원본에셋 변경·파일삭제·전체통합검수·Git Commit·Push·배포 없음. 다음 사용자 지시 대기.

## Custom Cursor — Reservation 화살표 전용 반전 (2026-12-23)

- 사용자 요청에 따라 VR/BAR 예약의 `.reservation-choice-arrow`에 실제 포인터가 올라온 동안에만 `is-reservation-arrow` 상태를 적용했다. 내부SVG/path도 같은 화살표 영역으로 판별한다. 이 영역은 시각적 커서만36px/1.5px Hover 상태를 사용하며, 기존예약의 aria-disabled/클릭 무동작/목적지 보류 상태는 바꾸지 않았다.
- 링·중앙 점은 기존 `--color-background: #061321`, 링36×36px/테두리1.5px·점4px로 적용한다. 해당 상태의 box-shadow는none으로 블루 글로우와 어두운 외곽 그림자를 모두 해제한다. 기존 색상/크기/그림자0.25s ease 전환은 유지해 화살표 이탈 시 기존 스타일로 자연스럽게 복귀한다.
- 예약 텍스트 영역의 기존 커서 판별·색상과 다른모든영역의 실버/블루글로우/어두운그림자는 유지했다. 수정은 css/common.css의 전용 커서 스타일과 js/common.js의 포인터 영역 판별뿐이다. css/main.css·HTML·다른CSS/JS·에셋 해시는 직전 검증과 동일해 예약 버튼 배경/기존Hover효과·레이아웃·클릭·추적·반응형/접근성 조건은 그대로다.
- 실제 로컬 Chrome 헤드리스1920×1080/1025×768,네이티브 배율2에서 VR/BAR 양쪽 화살표를 확인했다. 버튼 배경RGB217/223/229(#D9DFE5), 커서 링/점RGB6/19/33(#061321), 실측36px/1.5px·점4px·shadow:none 및 SVG위 hit 확인. 텍스트→화살표→텍스트 이동에서 기존 실버 상태 복귀, 버튼클릭 후URL불변, 티켓/예약버튼 좌표불변, 일반Header Hover의 기존실버/두그림자 유지도 확인했다. 스크린샷을 직접 열어 실버화살표 배경 위의 가독성을 확인했다.
- Runtime예외·console error/warning·HTTP/네트워크 실패0건, JS/도구 구문·git diff --check 통과. 최초 진단은 전환이 끝나기 전 고정 대기 측정이었으므로 완료조건 대기로 수정한 뒤 재검증했다. 사이트 코드는 그 사이 변경하지 않았다. [VR 화살표](reports/cursor-reservation-arrow/1025-vr-arrow.png), [BAR 화살표](reports/cursor-reservation-arrow/1025-bar-arrow.png), [텍스트 복귀](reports/cursor-reservation-arrow/1025-vr-text-restored.png), [검증 결과](reports/cursor-reservation-arrow/checks.json), [수정 범위](reports/cursor-reservation-arrow/scope-check.json). tools/check-reservation-arrow-cursor.cjs는 비연결 진단도구다.
- 다른 작업·전체 통합 검수·Git Commit·Push·배포 없이 다음 사용자 지시 대기.

## Custom Cursor — 가독성 개선 (2026-12-23)

- AGENTS.md·최신 기록·현재 커서 CSS/JS와 모달 구조를 확인했다. 기본26×26px/1px/실버#D9DFE5/점4px를 유지하고 Hover36×36px의 링 테두리를1.5px로, 링·점 색상을기존 --color-silver/#D9DFE5로 적용했다. 블루 글로우는 --color-primary/#6C9FBE 기반23% alpha/blur22px/spread6px를 유지한다.
- 밝은 이미지에서 경계를 보완하도록 앞쪽에 `0 0 2px 1px color-mix(in srgb, var(--color-background) 60%, transparent)`만 추가했다. 기존Background#061321의 작은 blur2px/spread1px 그림자로 과도한 두께·범위를 추가하지 않았다. 기존0.25s ease를 유지하고 border-width도 같은 시간으로 전환한다. 크기·추적 JS·Hover 판별·반응형·접근성 조건은 변경하지 않았다.
- 실제 로컬 Chrome 헤드리스1920×1080/1025×768(DPR1) 수정 전후 및1025×768의 네이티브 배율2에서 Reservation 티켓/버튼, Deep Archive 생물 카드/밝은 해파리 이미지/상세 조작부, Exhibition 카드/실제Hover영상, VR 선택/실제영상 모달을 확인하고 스크린샷을 비교했다. 실버 링·점과 얇은 어두운 경계로 밝고 어두운 배경의 구분을 보완했다. 기본/확대 크기·점4px·중심좌표·실버 복귀와 클릭/재생·종료·순환 유지 확인.
- **레이어 수정 없음:** 수정 전후 Popover top layer/host(BODY 또는 해당dialog)/z-index2147483647/pointer-events:none과 실제 hit 대상이 동일했다. Reservation/Archive 위에서 요소에 가려지는 현상은 없었으며 기존 모달/오버레이/콘텐츠 구조를 유지했다. 예약 버튼은 현재aria-disabled=true로 기존처럼 기본26px/1px 상태이며 이번에 활성화하거나 커서 확대 판별을 바꾸지 않았다.
- CSS 선언은1.5px다. DPR1 Chrome의 물리 픽셀 스냅으로 computed값이1px인 점을 확인해 검사 조건을 보정했고, 네이티브 배율2에서는 실측1.5px를 확인했다. 크기를 바꾸거나 테두리를2px로 올리지 않았다. Runtime예외·console error/warning·HTTP/네트워크 실패·가로 넘침0건, 도구 구문·git diff --check 통과.
- 사이트 변경은 css/common.css의 커서 관련 선언뿐이며 JS/HTML/다른CSS·이미지/SVG/폰트/로고는 검사 전후 해시가 동일하다. [결과 보고서](reports/custom-cursor-readability/REVIEW.md), [수정 전후 비교](reports/custom-cursor-readability/comparison.png), [Archive 고밀도 화면](reports/custom-cursor-readability/after-dpr2/1025-archive-bright-card.png), [범위/레이어 비교](reports/custom-cursor-readability/scope-check.json). tools/check-cursor-readability.cjs는 비연결 검증 도구다.
- 아래 직전 ‘Hover 브랜드 컬러 통일’의 블루 링/점은 당시 이력이고 현재 링/점은 실버, 글로우만 브랜드 블루다. 스크롤 등장 애니메이션·다른 섹션 수정·전체 통합 검수·Git Commit·Push·배포 없이 다음 지시 대기.

## Custom Cursor — Hover 브랜드 컬러 통일 (2026-12-23)

- 기존 Header 메뉴 및 예약 버튼 텍스트 Hover에 쓰는 `--color-primary: #6C9FBE`를 확인하고 커서 Hover 링 테두리와 중앙 점에 동일하게 적용했다. 기본 상태는 기존 `--color-silver: #D9DFE5`를 유지한다. 새 컬러 변수나 별도 HEX는 추가하지 않았다.
- 글로우는 `0 0 22px 6px color-mix(in srgb, var(--color-primary) 23%, transparent)`로 변경했다. 브랜드 Primary 기반이며 기존 blur22px/spread6px/alpha0.23을 유지한다. 링 border-color와 점 background-color에0.25s ease를 적용해 Hover 해제 시 실버로 자연스럽게 복귀한다. 기존 크기26/36px·점4px·형태·위치 추적·크기/그림자 전환 속도는 유지했다.
- 실제 로컬 Chrome 헤드리스1920×1080/1025×768에서 기본 실버/글로우 없음→Hover 링/점 RGB108/159/190(#6C9FBE),26→36px·점4px 고정 및 글로우 alpha0.23/22px/6px를 확인했다. Hover 해제 중간색과 최종 RGB217/223/229(#D9DFE5) 복귀, 각 색상 전환0.25s도 확인하고 스크린샷을 남겼다. Runtime예외·console error/warning·HTTP/네트워크 오류0건, 도구 구문·git diff --check 통과.
- 사이트 변경은 css/common.css의 커서 색상 관련 선언뿐이다. 직전 구현 결과의 전체 사이트 해시와 비교해 js/common.js·HTML·다른 CSS/JS·이미지/SVG/폰트/로고는 동일했다. [1025px Hover](reports/custom-cursor-color/1025-hover.png), [기본 상태](reports/custom-cursor-color/1920-base.png), [검증 결과](reports/custom-cursor-color/checks.json). tools/check-custom-cursor-color.cjs는 이번 색상만 검증하는 비연결 도구다.
- 아래11-1-2의 실버 Hover 링/점과 옛 글로우 색상은 당시 구현 이력이며 현재는 이번 브랜드 컬러가 우선한다. 기존 인터랙션/디자인·기본 실버·반응형 조건은 유지했다. 전체 통합 검수·Commit·Push·배포 없이 다음 지시 대기.

## 11-1-2. Custom Cursor 구현 및 검증 (2026-12-23)

- AGENTS.md·최신 PROGRESS.md·기존 공통 코드/클릭 대상/native dialog를 확인했다. css/common.css와 js/common.js 뒤에 커서 전용 블록만 추가했다. 원래 두 파일의 기존 코드가 prefix로 그대로 남고, index.html·다른 CSS/JS·Tablet/Mobile CSS·이미지/SVG/로고/폰트가 직전 작업 이후 동일함을 해시로 확인했다. 별도 웹 에셋은 생성하지 않았다.
- 기본 링26×26px/1px Silver(--color-silver, #D9DFE5)/투명·점4×4px, 기본 글로우 없음. 실제 클릭 대상에서만 링36px/점4px 유지, box-shadow:0 0 22px 6px rgba(168,187,255,.23), width/height/shadow0.25s ease로 전환한다. 커서 문구/아이콘/추가scale·위치 보간/잔상은 없다.
- 최신 pointer 좌표를 단일 requestAnimationFrame으로 반영하고 링/점을 같은 중심에 배치한다. aria-hidden·pointer-events:none의 div/span2개이며 기존 이벤트의 preventDefault/stopPropagation·포커스 조작은 추가하지 않았다. 수동 Popover top layer를 사용하고 열린 dialog/fullscreenElement에 호스트를 맞춰 모달에 가리지 않게 했다. 미지원 환경은 해당 호스트의 fixed 레이어를 사용한다.
- 활성 조건은 Desktop1025px 이상 + hover:hover + pointer:fine + reduced-motion:no-preference다. 조건 해제 시 커서DOM/활성 클래스를 제거한다. 마우스 외 포인터, 콘텐츠 영역 이탈·blur·문서 숨김에서도 숨긴다. 활성화된 실제 영역에서만 시스템 cursor:none을 적용한다.
- 실제 링크/활성 버튼/role=button·link/summary를 확대 대상으로 판별하며 disabled/aria-disabled/inert는 제외한다. 기존 ARCHIVE/미연결 예약·정보·정책 버튼은 커서 확대를 하지 않고 기존 요소의 호버 디자인은 유지한다. Archive의 실제 닫힘 동작이 있는 바깥 배경은 확대 대상이다. 입력·편집·일반 글자 선택/드래그·선택 범위 유지, native 미디어 컨트롤·문서/내부 스크롤바·iframe 등에서는 기존 시스템 커서를 사용한다.
- **실제 검증:** Windows Chrome159 헤드리스·로컬HTTP `/Abyssion/`,DPR1에서1920×1080/1440×900/1280×800/1025×768의 기본26/확대36/점4px·색상/테두리/그림자·중심오차0.1px 미만을 확인했다. 시스템 cursor:none·커서가 hit target을 가로채지 않음·이탈 숨김·모달 위 표시와 가로 넘침0px도 확인했다.
- 각PC 너비에서 Header ESC→ArrowDown/focus-visible, Exhibition 실제 영상 모달/닫기, VR3종 선택hover·소개 영상 재생/정지·고래 휠 확대·종료/스크롤 복원, Archive3종hover·상세/순환/배경 종료, 예약 비활성 상태·Floor B1 클릭·Footer링크/정책·TOP 이동을 확인했다. 1024×1024/768×1024/400×854에서는 커서DOM/활성 클래스가 없고 기존 메뉴 열기/ESC가 동작했다. 1025→1024→1025 전환도 확인했다.
- 각PC 너비 Reduced Motion에서 시스템 커서·DOM제거,1920px coarse/no-hover/실제 터치 이벤트 에뮬레이션에서 비활성화를 확인했다. 원래 폼이 없는 페이지에는 브라우저 세션 안에서만 임시 진단DOM을 생성/제거해 input실제입력·textarea/select/contenteditable·controls video·텍스트 드래그 선택·내부 양방향 스크롤바/휠을 확인했다. HTML 소스에는 추가하지 않았다. 커스텀 active=false 및 원래 text/default/auto 복원 확인.
- 커서 표시 전후/관련 조작 종료 후 기존 섹션·Header·예약·Footer의 측정 좌표가 같았다. Runtime예외·console error/warning·HTTP오류·취소되지 않은 네트워크 실패0건. JS/도구 구문·git diff --check 통과. OS네이티브 포인터는 헤드리스 캡처 대상이 아니므로 브라우저 계산스타일/상태로 숨김·복원을 검증했다. 실제 다른PC브라우저/물리포인터·OS테마·Fullscreen API·Popover 미지원 fallback은 별도 환경 검증과 구분한다.
- [구현/검증 보고서](reports/custom-cursor/REVIEW.md), [기본 커서](reports/custom-cursor/1920-base.png), [1025px Hover](reports/custom-cursor/1025-hover.png), [VR 모달](reports/custom-cursor/1920-vr-modal.png), [Archive 상세](reports/custom-cursor/1025-archive-modal.png), [최종 원시 결과](reports/custom-cursor/checks.json), [범위/조건 요약](reports/custom-cursor/scope-check.json). tools/check-custom-cursor.cjs 및 진단자료는 사이트에서 연결하지 않는다. 최초 도구의 전환 대기/Archive DOM순서 가정 오류는 도구만 고쳐 재검증했고 최초/최종 사이트 해시는 동일하다.
- 기존 미커밋 변경을 보존했다. 스크롤 등장 애니메이션·다른 섹션/원본 에셋 변경·에셋 삭제·전체 통합 검수·Git Commit·Push·배포 없음. 다음 사용자 지시 대기.

## 11-1-1. PC 최종 검수 필수 오류 3건 수정 (2026-12-23)

- AGENTS.md·최신 PROGRESS.md·직전 PC 최종 검수 보고서 및 현재 코드를 확인했다. 직전 검수의 필수3건만 해결했으며 사이트 변경 파일은 css/common.css, css/main.css 두 곳이다. index.html·모든 JS·Tablet/Mobile CSS·이미지/SVG/폰트/로고는 검사 전후 해시가 동일하다. 기존 미커밋 변경은 보존했다.
- **Header 원인/해결:** 기존 visibility300ms 전환은 열리는 첫 순간에 숨김 상태라 같은 ArrowDown 이벤트 안의 첫 하위 링크 focus()가 누락될 수 있었다. 1025px 이상에서 visibility 전환은0ms, 닫을 때만 기존 --header-transition만큼 지연하며 열린 상태의 지연은0ms로 처리했다. opacity/배경의300ms Fade, hover·열 배치·ESC·inert·focus-visible과 reduced-motion 변수는 유지했다. JS/포커스 타이머를 추가하지 않았다. 수정 전 추가 검사에서는 EXPLORE 외 두 그룹과1920px 일부 그룹에서도 누락됐으며 수정 후 모두 해결했다.
- **Reservation 원인/해결:** 비례 축소되는 티켓 안에40px 제목/12px 간격이 고정돼1025px 텍스트와 화살표 공간이 부족했다. PC1025–1279px에만 제목 clamp(30px, calc(3.921569vw - 10.196078px),40px), 텍스트 내부 간격 clamp(6px, calc(2.352941vw - 18.117647px),12px), 텍스트/화살표 최소 flex gap16px를 적용했다. 1025px는30px/6px,1280px의 기존40px/12px로 연속적으로 이어진다. 라벨18px·서체·굵기·색상·티켓SVG 비율·로고·모션·호버는 유지했다. 1025px 두 텍스트 블록 간격은−9.58→11.42px, VR텍스트/화살표 간격0→21.77px, 화살표의 버튼 밖 돌출19.97→0px다.
- **Footer 원인/해결:** 1025px 브랜드 열236.23px보다 고정 로고286px가 커서 다음 제목과 겹쳤다. PC1025–1279px에만 로고 width:min(286px,calc(100% - 12px)), 심볼/워드마크26.573427%/73.426573%(원래76:210 비율)를 적용했다. 1025px 로고224.23px, 다음 제목과의 간격−49.77→12px로 해결했다. 4열 구성/열 위치·기존 이미지 비율·서체 및 버블 영역/동작 코드는 유지했다.
- **실제 검증:** Windows Chrome159 헤드리스·로컬 HTTP `/Abyssion/`,DPR1에서 수정 전후1920×1080/1600×900/1440×900/1280×800/1025×768/1024×1024/400×854를 실행하고 스크린샷을 비교했다. 각PC 너비에서 EXPLORE/RESERVATION/INFORMATION의 ESC→ArrowDown을 각3회,총45회 모두 첫 About/VR Booking/Notice로 한 번에 이동하고 focus-visible 유지. 전체 드롭다운 위치/그룹 배치/열림 완료opacity는 수정 전과 동일하며 hover·빈 배경/ARCHIVE 유지·영역 이탈/ESC 닫기를 확인했다.
- **정상 디자인 유지:** 1920/1600/1440/1280px 및1024/400px의 측정한 정적 레이아웃·서체·색상·간격·정렬 스타일이 수정 전과 동일했다. 전 너비의 각 섹션 박스·버블 레이어 범위와 예약호버 색상/화살표 배경도 동일했다. 1024/400px는 햄버거/아코디언/ESC, 예약호버/비활성 클릭과 Footer 버블을 확인했으며 기존 반응형 분기를 바꾸지 않았다. 태블릿·모바일 전 섹션 통합 검수는 하지 않았다.
- 전7개 너비에서 예약웨이브 경로/버블 프레임 변화와 가로 넘침0px를 확인했다. Runtime 예외·console error/warning·HTTP오류·취소되지 않은 네트워크 실패0건. JS·도구 구문 및 git diff --check 통과. 움직이는 영상/애니메이션의 캡처 시점까지 픽셀 동일하다고 주장하지 않으며 실제 창·다른 브라우저/실기기 검증과 구분한다.
- [수정·검증 보고서](reports/pc-required-fixes/REVIEW.md), [1025px 전후 비교](reports/pc-required-fixes/comparison-1025.png), [1920/1440px 전후 비교](reports/pc-required-fixes/comparison-large-pc.png), [1024/400px 전후 비교](reports/pc-required-fixes/comparison-compact.png), [수치/범위 비교](reports/pc-required-fixes/comparison.json). 원본 크기 캡처/직전 소스/전체 검증 결과는 같은 폴더에 보관했다. tools/check-pc-required-fixes.cjs와 tools/summarize-pc-required-fixes.cjs는 사이트에서 연결하지 않는다.
- 이번 사용자 제외 항목인 Exhibition 줄바꿈·Archive수치/에셋정리·VR안내는 수정하지 않았다. HTML/JS 구조 변경, 에셋 삭제, Git Commit·Push·배포 없음. 다음 사용자 지시 대기. 아래11-1의 필수3건은 당시 발견 기록이며 현재 해결 상태는 이번 항목이 우선한다.

## 11-1. PC 최종 검수 (2026-12-23, 검증만)

- AGENTS.md·최신 PROGRESS.md·현재 HTML/CSS/JS와 PC 시안 JPG 24개를 확인했다. Windows 실제 Chrome 헤드리스·로컬 HTTP `/Abyssion/`에서 1920×1080/1600×900/1440×900/1280×800/1025×768, DPR 1로 전 섹션과 Header/모달/TOP/폰트를 검수했다. 실제 디코딩·포인터·클릭·키 입력·자연 영상 반복 및 스크린샷으로 확인했으며 물리적인 브라우저 창/실기기 검수와 구분한다.
- **필수 수정 3건:** ① 1600/1440/1280/1025px에서 EXPLORE의 열린 패널을 ESC로 닫은 뒤 ArrowDown을 누르면 첫 About으로 포커스가 이동하지 않고 EXPLORE에 남는다(패널은 열림, 한 번 더 누르면 이동). 별도 각 3회 재현, 1920px는 정상. ② 1025px Reservation에서 텍스트 블록 높이99px 대비 버튼 높이63.11px로 VR/BAR 텍스트 박스가 세로9.58px 중첩하고 VR 화살표 여백0px/버튼 밖19.97px 돌출. ③ 1025px Footer의286px 로고가236.23px 브랜드 열을 넘어 다음 VISIT & CONTACT 제목과49.77px 중첩하며 실제 화면에서도 겹친다. 코드·디자인을 수정하지 않았다.
- **개선 권장:** 좁은 PC Exhibition 본문의 짧은 어절 고립(1440px 두 번째 카드 마지막 ‘요.’ 등), Archive 중복 PNG와 삭제 완료 기록 정리.
- **추가 확인 필요:** 고래·해파리 PC 안내의 ‘마우스로 시선을 움직여…/시점 둘러보기’는 실제 시점 이동이 제거된 상태와 다르다. 다만 과거 ‘VR 시점 고정 및 Space 재생 제어’에서 안내 유지도 명시했으므로 구현 회귀로 단정하지 않고 최종 유지/변경 결정 항목으로 기록한다. Archive 이미지에 인쇄된 Profile과 상세 데이터의 수심/크기 차이도 기준 확인이 필요하다(예: 아귀200–4,000m 대100–4,500m). 실제 데스크톱 Fullscreen API·작은 탭 파비콘의 테마별 표시·다른 PC 브라우저/OS 배율은 이번 헤드리스에서 미확인이다. Fullscreen API는 이번 환경에서 지원 불가 안내 경로로 처리됐다.
- **정상 또는 의도된 디자인:** 기존1025px 헤더 메뉴 잘림은 재현되지 않았다(마지막 메뉴 오른쪽974.75px, 로고→첫 메뉴26.58px). 1920/1440px 메뉴 간격100px 유지, 전체 드롭다운의3그룹 정렬/빈 공간·ARCHIVE 유지/앵커 정상. 전 너비 문서 가로 넘침0px, 섹션 간격250px·Footer 앞180px. 다만 가로 스크롤이 없어도 위 내부 중첩은 존재한다.
- Main 영상은 각 너비에서 약10.04초 자연 반복1회·이탈 시 paused/시간 유지·재진입 재생 확인. About 02와 VR3종은 각 너비에서 자연 반복1회씩 및 장면 복귀/종료/재진입을 확인했다. About/VR 원본 시작·끝 차이는 앞선 사용자 승인대로 유지 대상이다. VR 소개 경계의 순간 waiting은 영상 hidden=false로 유지되고 정상 재개됐다. 이전300ms 지연/오류 주입 실험은 이번에 반복하지 않았다.
- Exhibition은 PC3분할·각 카드 호버 영상·3개 모달 자동재생/loop·X/ESC/스크롤 복원을 확인했다. 초기 검사 마지막 정지 assertion은 좌표(5,100)가 첫 카드 안이라 정상 재생을 다시 시작한 **도구 좌표 오류**였다. (5,40) 카드 밖과 섹션 밖으로 고쳐 전 너비 정지를 재확인했고 모두 통과했다. 원시 로그는 보존하고 제품 오류에 포함하지 않았다. PC에는 비PC용6초 자동 슬라이드가 없는 것이 정상이며 Tablet/Mobile은 이번에 검사하지 않았다.
- Archive3종 상세/이전·다음/방향키·스크롤/포커스 복원, 필수 대표 종 문구1회, Reservation 호버·웨이브·aria-disabled 유지, Floor 초기Overview/수동4층 선택, Footer 버블·앵커·TOP 최상단 및 Floor 하단+100px 정지를 확인했다. 파비콘 두 선언은 동일 상대 PNG/180×180, 실제 Cormorant/Pretendard custom font 렌더링 확인. Runtime 예외·console error/warning·HTTP 오류·취소되지 않은 네트워크 실패·실패 이미지·favicon404는 전체/추가 검사 모두0건이다.
- **기록 차이:** 초기AGENTS의 미구현/반응형 보류/폰트 fallback/스크러빙 설명보다 현재 구현과 최근 확정을 우선한다. Floor 수동Overview·TOP+100px·좁은PC 헤더·PNG 파비콘이 현재 상태다. PROGRESS의 ‘PC Archive PNG4개 삭제’와 달리 archive_bk.png 및 archive_p_01~03.png가 실제 존재하며 WebP4개와 함께 남아 있다. 실행 코드는 WebP를 사용한다. 삭제는 하지 않았다. 공유 이미지 절대URL은 미배포로 계속 보류한다.
- 상세 분류/화면별 수치/재현 절차: [PC 최종 검수 보고서](reports/pc-final-review/REVIEW.md). [전체 원시 결과](reports/pc-final-review/checks.json), [Exhibition 재확인](reports/pc-final-review/exhibition-exit-checks.json), [메인 영상·키보드 재확인](reports/pc-final-review/targeted-checks.json). [1025px 예약](reports/pc-final-review/1025-reservation.png), [1025px 푸터](reports/pc-final-review/1025-footer.png), [1025px 키보드 포커스](reports/pc-final-review/1025-header-arrowdown-focus.png). 5개 너비 비교/시안 묶음과 원본 크기 캡처는 같은 보고서 폴더에 보관했다.
- 추가/수정은 PROGRESS.md와 reports/pc-final-review/ 및 tools/check-pc-final-review.cjs뿐이다. 사이트HTML/CSS/JS/이미지/SVG/로고/폰트 전체 해시가 검사 전후 동일하다. 기존 미커밋 변경 보존. 사이트 코드·디자인 수정, 에셋 삭제, Tablet/Mobile 검수, Git Commit·Push·배포 없음. 다음 사용자 지시 대기.

## 최종 검수 전 수정 06 — 공유 이미지 제작 및 메타데이터 준비 (2026-12-23)

- 사용자 확정: 아직 Abyssion은 GitHub Pages 배포 전이다. 이번 범위는 공유 이미지와 배포 주소가 필요하지 않은 메타데이터까지이며, 임의 URL 설정/배포는 하지 않는다. Git 원격 저장소 주소가 공개 페이지의 실제 배포 주소를 보장하는 것으로 취급하지 않는다.
- logo/og-image.png를 1200×630px PNG로 제작했다(88,288B). css/common.css의 --color-background/#061321을 정확히 사용한 불투명 배경 위에 기존 logo/Abyssion_metallic_glow_logo.svg만 직접 렌더링했다. SVG 원본 480×130 비율을 유지해 이미지 배치 박스는 600×162.5px, 위치는 x=300/y=233.75이며 가로·세로 중앙은 600/315다. 원본 viewBox와 투명 여백/색상/내장 그라데이션·글로우를 그대로 유지했고 별도 심볼·문구·사진·새 효과는 추가하지 않았다. 기존 PNG를 확대하지 않고 SVG에서 내보냈다.
- index.html head에 og:type=website, og:site_name=Abyssion, og:locale=ko_KR, og:title, og:description, twitter:card=summary_large_image, twitter:title, twitter:description의 8개 항목을 설정했다. 제목은 기존 문서 제목 ‘Abyssion | 어비션’, 설명은 기존 About 02 문구를 이어 쓴 ‘빛과 물결이 공간을 채우고, 심해와 우주가 공존하는 어비션만의 세계가 탄생합니다.’를 사용했다. 이미지 자체에는 설명 문구를 넣지 않았다.
- **배포 주소 확정 후 남은 작업:** 실제 공개 페이지의 HTTPS 절대 URL을 확인한 뒤 og:url, og:image, twitter:image를 연결한다. 공유 이미지의 공개 위치가 확정되면 og:image의 width=1200/height=630/type=image/png 및 이미지 대체 설명도 함께 연결하고 공개 URL의 200 응답/소셜 크롤러 접근/미리보기를 확인한다. 현재는 URL 필드를 생략하고 HTML 주석으로 보류 사유만 표시했다. 상대 URL·예상 GitHub Pages URL·예시 도메인을 실제 공유 URL로 넣지 않았다. 공개 공유 미리보기까지 완료된 상태는 아니다.
- 로컬 Chrome 헤드리스에서 원본 SVG 480×130과 위 배치 수치, PNG 1200×630 디코딩 및 네 모서리 RGBA 6/19/33/255를 확인했다. 내보낸 이미지를 직접 열어 구성/중앙 배치를 확인했다. 로컬 루트와 /Abyssion/ 경로 모두 공유 이미지 HTTP 200 및 메타데이터 8개 일치/절대 URL 항목 미선언을 확인했다. 기존 워드마크 SVG·심볼 SVG·favicon.png·CSS·JS 해시가 동일하며, HTML 차이도 해당 메타데이터와 보류 주석뿐이다. 런타임 예외 0건, 도구 구문·git diff --check 통과.
- 수정/추가: logo/og-image.png, index.html, PROGRESS.md. tools/build-check-og-image.cjs 및 reports/og-image/의 직전 HTML/검증 결과는 사이트에서 연결하지 않는다. [공유 이미지](logo/og-image.png), [검증 결과](reports/og-image/checks.json). 다른 섹션 수정·전체 통합 검수·GitHub 배포·Commit·Push 없음. 기존 미커밋 변경은 보존했다.

## Favicon 단일 PNG 통합 (2026-12-23)

- 사용자 요청으로 파비콘 디자인은 유지하고 운영 파일을 logo/favicon.png 하나로 통합했다. 기존 favicon.svg를 180×180으로 렌더링한 결과와 브랜드 원본 SVG로 재구성한 벡터의 180×180 직접 렌더링을 비교해 RGBA 채널 차이 0을 확인했다. 512px PNG를 축소한 것이 아니라 SVG에서 직접 내보냈다. 색상 --color-background/#061321, 실버 그라데이션·심볼·전후 웨이브·비율·중앙 정렬·여백을 유지했다. 심볼의 긴 변은 147.6px(82%), 배경 라운드는 21.6px(12%)이며 모서리의 투명도를 유지한다. PNG 실제 크기는 180×180, 파일 크기는 9,839B다.
- index.html head의 일반 icon과 apple-touch-icon 모두 `./logo/favicon.png`, sizes=180x180을 참조한다. 일반 icon의 MIME은 image/png다. 작업 전 HTML과 비교해 파비콘 link 선언 이외의 내용은 동일하다.
- 로컬 Chrome 헤드리스·캐시 비활성 환경에서 루트 및 /Abyssion/ 하위 경로 각각 두 선언이 동일한 PNG URL로 해석되고 실제 이미지가 180×180으로 디코딩됨을 확인했다. PNG 요청은 모두 HTTP 200, 배경 픽셀은 RGBA 6/19/33/255(#061321), 모서리는 투명했다. 먼저 연결/디코딩/HTTP 검증을 통과한 뒤 이번에 만든 logo/favicon.svg와 프로젝트 최상위 favicon.ico만 제거했다. 제거 후 두 경로를 다시 로드해 PNG 200과 favicon 관련 404 0건, 이전 SVG/ICO 자동 요청 0건을 확인했다. 삭제된 옛 URL의 직접 접근을 지원하는 구성은 아니며 정상 문서 로드의 요청을 검사했다.
- 기존 브랜드 logo/Abyssion_symbol.svg는 보존했다. 원본 심볼과 CSS/JS 해시가 검사 전후 동일하며 다른 섹션은 변경하지 않았다. 기존 SVG/ICO 제작 및 실제 탭 캡처 대기 기록은 당시 이력이고 현재 운영 구성은 이번 PNG 단일 참조가 우선한다. Apple Touch Icon은 선언/URL/PNG를 확인했으며 실제 iOS 홈 화면 등록과 GitHub Pages 실배포는 검증하지 않았다. 사용자 Chrome 조작 없이 이번 변환/연결 검증을 완료했다.
- 수정/정리: logo/favicon.png 생성, index.html 및 PROGRESS.md 갱신, logo/favicon.svg·favicon.ico 제거. tools/build-check-favicon.cjs도 원본 브랜드 SVG에서 PNG 하나만 생성하도록 바꿔 SVG/ICO를 다시 만들지 않는다. 이전 도구 사본과 렌더링 PNG는 reports/favicon/의 비연결 검증 이력이며 운영 파비콘 파일로 사용하지 않는다. [PNG](logo/favicon.png), [변환/제거 전후 검증](reports/favicon/png-checks.json). 런타임 예외 0건, 도구 구문·git diff --check 통과. 전체 통합 검수·다른 섹션 수정·Commit·Push 없음.

## 최종 검수 전 수정 05 — Favicon 제작 및 적용 (2026-12-23, 실제 탭 캡처 대기)

- css/common.css의 Background는 `--color-background: #061321`임을 직접 확인하고 파비콘 배경에 HEX 그대로 적용했다. logo/Abyssion_symbol.svg의 원본 defs/paths/실버 그라데이션/전후 웨이브 궤도를 수정 없이 재사용했다. 워드마크는 포함하지 않는다. logo/favicon.svg는 512×512/viewBox 0 0 512 512, 배경 rect rx=61.44(12%)이다. 실제 심볼 경로 외곽 getBBox(약 x17.4749/y23/w481.0207/h288)를 기준으로 가장 긴 변을 419.84(82%)로 등비 확대/축소하고 중앙 256/256에 맞췄다. 외부 이미지/폰트/스타일 의존성은 없다.
- 프로젝트 최상위 favicon.ico에 16×16/32×32/48×48의 32비트 BGRA DIB 및 AND mask 3개를 담았다. Chrome에서 SVG를 각 크기로 직접 래스터화했으며 외부 라이브러리를 추가하지 않았다. Windows System.Drawing.Icon의 16/32/48 개별 선택·디코딩과 Chrome의 ICO 48px 디코딩을 확인했다. 배경 표본은 FF061321, 라운드 바깥은 투명/앤티앨리어싱으로 유지된다.
- index.html head에 `./favicon.ico`(image/x-icon, 16x16 32x32 48x48) 및 `./logo/favicon.svg`(image/svg+xml, any)를 연결했다. 작업 전 HTML과 비교해 icon link 2줄 외의 차이는 없다. 로컬 HTTP 루트와 /Abyssion/ 하위 경로에서 SVG/ICO 요청 4개 모두 200이며 검증 단계의 404는 0건이다. 하위 경로에서 두 icon URL 모두 /Abyssion/ 아래로 해석된다. GitHub Pages 실배포 검증은 하지 않았다.
- 16/32/48px 원래 크기와 확대 아이콘을 밝은/어두운 배경에서 직접 확인했다. 심볼 형태와 비율은 유지되며 작은 크기에서는 원본의 가는 궤도가 픽셀 단위로 축소된다. [크기/배경 미리보기](reports/favicon/size-theme-preview.png), [512px 미리보기](reports/favicon/favicon-512.png). 이 이미지는 크기·배경 검증 자료이며 실제 브라우저 탭 화면으로 표기하지 않는다.
- **미완료: 실제 브라우저 탭 표시 및 밝은/어두운 브라우저 테마의 적용 스크린샷.** Computer Use가 사용자 Chrome 창에 대한 입력을 두 차례 `user input was detected in this window; call get_window_state before continuing`으로 중단했다. 상태를 다시 읽어도 같은 결과였으며 입력을 강행하지 않았다. 브라우저 연결 도구에도 Chrome 연결이 없었다. 사용자에게 약 1분간 Chrome 입력을 멈출 수 있는지 비동기 질문을 전달했고 답변 대기 중이다. 탭 표시가 정상이라고 완료 처리하지 않는다.
- 제작/수정: logo/favicon.svg, favicon.ico, index.html 및 PROGRESS.md. tools/build-check-favicon.cjs와 reports/favicon/에는 재현 도구·직전 HTML·ICO 디코딩 PNG·검증 결과를 보관하며 사이트에서는 연결하지 않는다. [HTTP/구조 검증](reports/favicon/checks.json). 원본 심볼과 CSS/JS 해시 일치, 헤더/Main Visual 초기 좌표 일치, 런타임 예외 0건, 도구 구문·git diff --check 통과. 기존 로고·에셋·CSS/JS·다른 섹션 변경, 공유 이미지 제작·전체 통합 검수·Commit·Push 없음.

## 최종 검수 전 수정 04-1 — VR 소개 영상 로딩 처리 보정 (2026-12-23)

- 사용자 확정: 고래/해파리/소개 MP4 원본과 1배속 native loop 재생 방식을 모두 유지한다. 원본 시작/끝 동작 차이는 이번 수정 대상이 아니다. 아래 확인 04의 소개 영상 순간 대체 표시 경로만 보정했다.
- js/main.js의 startIntro에 진입별 hasPlayed 상태와 300ms 로딩 타이머를 추가했다. 최초 재생 전에는 기존 대체 PNG/로딩 문구를 즉시 유지하고, 실제 playing 이후의 waiting에서는 영상 레이어를 유지한다. 300ms 후에도 재생 요청 상태이며 readyState가 HAVE_FUTURE_DATA 미만일 때만 기존 대체 이미지/로딩 문구를 표시한다. 같은 대기 중 반복 waiting은 타이머를 다시 만들지 않는다. playing·pause·실제 error·자동재생 거절·종료 시작·native close에서 타이머를 해제한다. hasPlayed/타이머는 재진입마다 새로 생성된다. 기존 UI·크롭·영상 크기·native loop·컨트롤·공통 모달 수명주기는 유지했다.
- 실제 Windows Chrome 헤드리스·로컬 HTTP에서 PC 1920×1080, Tablet 768×1024, Mobile 400×854를 확인했다. 소개 영상을 처음부터 가속/끝부분 탐색 없이 화면별 자연 반복 3회(총 9회) 관찰했다. 각 waiting의 300ms 타이머가 playing에서 모두 취소됐고, 자연 반복 구간의 video.hidden=true 또는 로딩 문구 노출은 DOM 변경 기록/rAF 표본 모두 0건이었다.

| 화면 | 자연 반복 경계 | 불필요한 대체/로딩 표시 | 실제 버퍼 고갈 후 로딩 타이머 실행 |
|---|---|---|---|
| PC 1920px | 3회 | 0건 | 약 307.5ms |
| Tablet 768px | 3회 | 0건 | 약 305.7ms |
| Mobile 400px | 3회 | 0건 | 약 300.9ms |

- 최초 로딩 검사는 영상 응답을 실제로 800ms 지연시켜 time=0/readyState=0에서 기존 대체 이미지와 ‘영상을 불러오는 중입니다.’ 표시를 확인했다. 지속 지연 검사는 MP4 앞 4MiB만 전송하고 나머지 응답을 보류했다. 약 1.18초 지점에서 실제 버퍼가 고갈돼 readyState=2/waiting이 발생했으며, 직후에는 영상 레이어를 유지하고 로딩 문구를 숨기며 위 표의 약 300ms 후에만 기존 로딩 상태를 표시했다. 전송을 재개하자 playing/readyState=4로 영상이 다시 표시되고 로딩 문구가 숨겨졌으며 활성 타이머가 0개였다. 시간 가속이나 가짜 waiting/error 이벤트를 사용하지 않았다. 정상 경계 대기는 약 수 ms로 끝나고 실제 지속 대기는 300ms에서 표시돼 이번 환경에서는 300ms 기준이 적절했다.
- 대기가 시작돼 타이머가 살아 있는 상태에서 실제 ESC 종료를 요청했다. 세 화면에서 타이머가 약 25~40ms 안에 취소되고 300ms 이후에도 실행되지 않았다. 닫힌 뒤 3개 영상 모두 paused=true/src=null/currentTime=0, 소개 재진입 시 초반부터 재생·영상 표시·활성 타이머 0개를 확인했다. 실제 HTTP 404 응답에서는 video.error.code=4, 기존 대체 이미지/‘영상을 재생할 수 없습니다.’ 및 재생/음소거 비활성 상태를 유지했다. 오류 화면은 기존 400ms 모달 진입 Fade 완료 후에도 별도로 확인했다.
- 고래·해파리는 세 화면에서 각각 실제 MP4 재생·시간 증가·loop=true·playbackRate=1·종료 정리를 확인했다. 작업 직전 main.js와 대조해 startIntro 바깥의 소스가 완전히 같았다. HTML/CSS/다른 JS 및 VR MP4 3개는 검사 전후 해시가 같아 기존 UI/디자인/크롭/다른 섹션과 원본 에셋이 유지됐다. 고래/해파리의 전체 3회 자연 루프는 앞선 확인 04 결과를 유지하며 이번에는 재생·종료 회귀 확인만 수행했다.
- 웹사이트 변경 파일은 js/main.js 한 곳이며 PROGRESS.md를 업데이트했다. tools/check-vr-intro-loading.cjs와 reports/vr-intro-loading/에 직전 JS·실제 HTTP 지연/부분 전송/404 재현 도구·타이머/표시 기록·캡처를 보관하고 사이트에서는 연결하지 않는다. [검증 결과](reports/vr-intro-loading/checks.json), [진입 Fade 완료 후 오류 확인](reports/vr-intro-loading/error-checks.json), [400px 정상 반복](reports/vr-intro-loading/loop-400.png). Runtime 예외 0건, JS 구문·git diff --check 통과. 기존 미커밋 변경 보존. 실기기/다른 브라우저·전체 통합 검수·Commit·Push 미실시.

## 최종 검수 전 확인 04 — VR 3종 반복 경계 (2026-12-23, 검증만)

- About 02 유지에 대한 사용자 확정은 바로 아래 별도 기록에 반영했다. 이번 검증에서도 영상/HTML/CSS/JS/기존 UI는 변경하지 않았다. 로컬 HTTP·Windows Chrome 헤드리스의 PC 1920×1080, Tablet 768×1024, Mobile 400×854에서 고래/해파리/소개 각 3회 자연 반복 경계를 관찰했다(9개 조합, 총 27회). 모달은 실제 SVG 트리거의 키보드 Enter로 열고 ESC 또는 기존 종료 버튼으로 닫았다. 원래 1배속·무음·native loop를 유지하고 관찰 중 시간 탐색/가속/강제 재생 재시작은 하지 않았다. 실기기 터치·다른 브라우저·전체 통합 검수와 구분한다.
- Video Understanding과 자연 경계의 원본 프레임을 대조했다. 세 파일 모두 1916×1080/24fps이며 고래는 약 5.0417초, 해파리/소개는 약 10.0417초다. 고래는 마지막 왼쪽 사선 자세에서 첫 오른쪽 사선 자세로 크게 돌아온다. 해파리는 큰 갓/촉수/주변 개체/기포의 위치·모양이 다르고, 소개는 암반 구도가 대체로 유지되지만 수면 빛·기포·해초 흐름이 처음 상태로 복귀한다. 이 시각 차이는 원본에도 있으며 CSS 이동이나 코드의 영상 반전/탐색으로 발생한 것이 아니다. 원본의 완벽하지 않은 연결만으로 수정하지 않는다.

| 화면 / 영상 | 자연 경계 | 경계 waiting(초기 로딩 제외) | waiting→playing 이벤트 간격 | 프레임 콜백 간격 |
|---|---|---|---|---|
| 1920 / 고래 | 3회 | 3회 | 3.1~4.0ms | 49.9 / 66.6 / 99.9ms |
| 1920 / 해파리 | 3회 | 3회 | 2.6~95.4ms | 66.6 / 83.3 / 50.1ms |
| 1920 / 소개 | 3회 | 3회 | 5.3~8.4ms | 100 / 117.1 / 66.6ms |
| 768 / 고래 | 3회 | 3회 | 4.0~103.0ms | 66.7 / 83.3 / 116.6ms |
| 768 / 해파리 | 3회 | 3회 | 3.8~5.8ms | 117 / 99.9 / 100ms |
| 768 / 소개 | 3회 | 3회 | 4.1~7.3ms | 66.6 / 133.3 / 50ms |
| 400 / 고래 | 3회 | 3회 | 4.0~78.4ms | 83.3 / 100.1 / 50ms |
| 400 / 해파리 | 3회 | 3회 | 4.3~5.0ms | 83.1 / 66.6 / 133.4ms |
| 400 / 소개 | 3회 | 3회 | 6.1~6.6ms | 83.4 / 83.3 / 83.3ms |

- 모든 조합에서 stalled/미디어 error/런타임 예외 0건이다. 자연 경계마다 seeking/waiting/seeked/playing으로 복귀했으며 src 변경은 최초 진입 연결 1회뿐이고 반복 중 src 재설정·loadeddata 재발생은 없었다. 4510개 영상 프레임 표본에서 검은 프레임은 없었다(파일별 최소 평균 RGB 고래 약 54.22, 해파리 84.34, 소개 66.78/255). 캡처에서 지속적인 검은 화면이나 재생 중단은 관찰하지 못했다. 모든 디코딩 프레임/합성 화면을 빠짐없이 기록한 검사는 아니므로 순간 깜빡임이 절대 없다고 단정하지 않는다. 콜백 간격과 이벤트 간격은 다른 지표이며 픽셀 읽기·캡처·메인 스레드 스케줄링 영향도 포함해 실제 보이는 정지 시간과 동일시하지 않는다.
- 사이트 JS/CSS 없는 별도 빈 HTML에서도 같은 세 파일을 각각 1회 자연 반복시켜 대조했다(위 27회 외 추가 검사). 고래/해파리/소개 모두 seeking/waiting이 재현됐고 경계 콜백 간격은 약 33.3/83.2/66.6ms, waiting→playing은 약 4.6/31.9/30.0ms였다. 따라서 짧은 경계 처리와 waiting 자체를 사이트 코드의 재생 실패로 보지 않는다. 일부 본 페이지의 78~103ms 이벤트 지연은 계측/부하 영향을 분리하지 못했으며, 인코딩/브라우저 디코더 중 하나로 세부 원인을 확정하지 않았다. 장기 정지·지속 버퍼링은 없었다.
- **소개 영상 표시 로직의 별도 검토 후보:** js/main.js의 startIntro는 모든 waiting에서 video.hidden=true와 대체 PNG/로딩 문구를 적용하고 playing에서 복귀한다. 세 화면 각각 3회 경계에서 hidden 설정/해제 3쌍이 기록됐고, 각 화면의 rAF 표본 1개에서 실제 hidden=true/display:none 상태가 잡혔다. 원본 동작 차이와 별개의 짧은 대체 표시 경로이며 고래/해파리는 이런 표시 전환이 없었다. 검은 화면은 아니고, 지속적인 체감 깜빡임을 합성 화면 녹화로 확정한 것은 아니다. 수정 필요성은 추가 시각 확인 후 결정할 항목이다. 필요하면 최초 로딩/장기 버퍼링과 정상 루프의 순간 waiting을 구분해 마지막 프레임을 유지하는 방식을 검토할 수 있으나 이번에는 변경하지 않았다.
- 9개 조합 모두 종료 요청 약 60ms 후 VR 영상 3개 전부 paused=true, 모달 닫힘 후 src=null/currentTime=0/잠금 해제를 확인했다. 같은 영상 재진입은 초반부터 자동 재생했고 시간이 증가했다. 화면별로 고래→해파리→소개를 기존 닫기/열기 UI로 차례로 선택했을 때 재생 중인 VR 영상은 항상 1개이며 이전 영상은 정지·소스 해제 상태였다. 모달 안에서 다른 생물을 직접 선택하는 신규 동작을 추가/가정하지 않았다.
- 해결 필요성: 원본 경계 차이는 사용자 지침대로 유지 가능하며 자동 교체/편집하지 않는다. 짧은 native loop 이벤트는 현재 기능 장애가 확인되지 않아 즉시 수정 사유로 보지 않는다. 소개의 순간 대체 표시는 별도 검토 후보로 보고하고 사용자 확인을 기다린다. 현재 자동 반복·종료/재진입·영상별 자원 정리에는 수정이 필요한 재생 실패를 발견하지 못했다.
- PROGRESS.md 및 tools/check-vr-loops.cjs, reports/vr-loops/의 원본 메타데이터·프레임/스크린샷·계측 결과만 추가/갱신했다. [원본 경계 비교](reports/vr-loops/boundary-comparison.png), [전체 계측](reports/vr-loops/checks.json), [요약](reports/vr-loops/summary.json). index.html·css/·js/ 및 VR MP4 3개의 실행 전후 SHA-256 일치를 확인했다. 도구 구문·git diff --check 통과. 기존 미커밋 변경 보존, 다른 섹션 수정·영상 편집·에셋 교체·전체 통합 검수·Commit·Push 없음.

## About 02 유지 결정 (2026-12-23, 사용자 확정)

- 최종 확인 03 결과를 바탕으로 사용자가 About 02의 기존 영상과 구현을 유지하기로 결정했다. 원본 시작/끝 동작 차이는 수용하며, 현재 관찰 범위에서 수정이 필요한 재생/코드 문제는 발견되지 않았다. 짧은 native loop 경계 이벤트·프레임 콜백 간격과 실기기/다른 브라우저 미검증 범위는 아래 계측 기록대로 남긴다. 앞선 seamless loop 제작 등의 제안은 참고 이력이며 실행하지 않는다. 영상 편집·에셋 교체·CSS 효과·재생 방식 변경 없이 현 상태를 유지한다.

## 최종 검수 전 확인 03 — About 02 영상 반복 경계 (2026-12-23, 검증만)

- 기존 images/about_02.mp4와 HTML/CSS/JS를 유지하고 로컬 HTTP·Windows Chrome 헤드리스에서 PC 1920×1080, Tablet 768×1024, Mobile 400×854를 확인했다. 각 화면에서 처음부터 원래 1배속으로 3회 자연 반복 경계(총 9회)를 관찰했다. 자연 관찰 중 currentTime 변경·끝부분 탐색·재생 방식 변경은 하지 않았다. requestVideoFrameCallback의 시간·작은 캔버스의 영상 픽셀·실제 페이지 스크린샷·미디어 이벤트·속성 변경을 기록했다. 실기기/다른 브라우저 및 전체 통합 검수는 아니다.
- Video Understanding으로 원본 메타데이터와 0초/끝부분을 별도 확인했다. 원본은 1860×1112, 24fps, 약 10.0417초다. 10.000초 마지막 프레임과 0초 첫 프레임에서 고래 머리는 비슷한 위치지만 꼬리/지느러미와 몸통 자세가 다르고, 빛의 리본·바닥 반사/수면 움직임이 처음 상태로 바뀐다. 기둥과 복도 구도 자체의 큰 이동은 없다. 원본에도 있는 불연속이며 웹 레이아웃 이동으로 생긴 현상이 아니다. 실제 세 화면의 끝부분/재시작 캡처에서도 동일한 구도 변화가 확인됐다.

| 화면 | 자연 반복 경계 | 경계 waiting(초기 로딩 제외) | stalled | 경계 프레임 콜백 간격 |
|---|---|---|---|---|
| PC 1920px | 3회 | 3회, 약 3.7/4.3/4.7ms 후 playing | 0회 | 100 / 83.3 / 66.6ms |
| Tablet 768px | 3회 | 3회, 약 3.4/4.5/3.0ms 후 playing | 0회 | 83.2 / 116.6 / 66.6ms |
| Mobile 400px | 3회 | 3회, 약 3.5/2.8/2.7ms 후 playing | 0회 | 83.3 / 116.5 / 66.7ms |

- 초기 로딩 waiting은 위 표와 별도로 화면마다 1회 있었다. 자연 루프에서는 seeking→waiting→seeked→playing으로 복귀했으며 src는 최초 연결 1회뿐이고 재연결/loadeddata 반복/opacity 해제가 없었다. 관찰 표본 564/599/580개에서 검은 영상 프레임은 없었고 평균 RGB는 약 86.11~87.55/255였다. 영상 opacity 저하 표본도 0건이다. 원본 밝기가 검게 꺼지는 현상과는 다르다. 모든 디코딩 프레임을 빠짐없이 저장한 검사는 아니며, 콜백 간격에는 픽셀 읽기/캡처/스케줄링 영향이 포함된다. 이 숫자를 그대로 사용자에게 보이는 정지 시간으로 해석하지 않는다.
- 대조 검증은 같은 로컬 HTTP의 별도 빈 HTML에 동일 파일을 native muted/autoplay/loop로 연결하고 사이트 JS/CSS 없이 진행했다. 추가 3회 자연 반복에서도 경계 콜백 간격 약 83.2/83.3/83.3ms, seeking/waiting 및 약 4.2~5.6ms 뒤 playing이 재현됐고 stalled는 없었다. 전체 영상 요청은 최초 bytes=0- 1회였다. 따라서 페이지의 반복 소스 교체가 원인이라는 증거는 없으며, 파일/Chrome 네이티브 루프 조합의 짧은 경계 처리도 존재한다. 컨테이너 타임스탬프·오디오 패딩·키프레임 등의 세부 인코딩 원인까지 확정한 것은 아니다.
- 세 화면 모두 About 01에서 정지, 하향 임계점 통과 후 02 자동 재생, 상향 01 복귀 시 정지, 다시 02에서 시간 진행, 장면을 완전히 벗어나면 정지, 재진입하면 재생을 확인했다. 기존 Sticky 및 접근성 전환 코드 변경 없음. 런타임 예외 0건이다.
- 권장 후속 방법은 원본 제작 단계에서 고래 자세와 빛/수면의 시작·끝 위상을 맞춘 seamless loop 출력이다. 시작/끝 편집·영상 내부 짧은 겹침/보간도 검토할 수 있으나 고래 이중상/왜곡을 확인해야 한다. 원본 보정 후에도 지연이 남으면 인코딩/타임스탬프/오디오 트랙과 실브라우저 재생을 별도 비교한다. 이번에는 영상 편집·CSS 효과·재생 로직·에셋 교체를 실행하지 않았다. 사용자 확인 후 후속 수정한다.
- PROGRESS.md와 tools/check-about-loop.cjs, reports/about-loop/의 계측 JSON·경계 프레임·캡처만 추가/갱신했다. [마지막/첫 프레임 비교](reports/about-loop/boundary-comparison.png), [세 화면 검증](reports/about-loop/checks.json), [사이트 코드 없는 대조 검증](reports/about-loop/native-checks.json). 두 검증에서 index.html·css/·js/ 및 about_02.mp4의 실행 전후 SHA-256 일치를 확인했다. 도구 구문·git diff --check 통과. 기존 미커밋 변경 보존, 다른 섹션 수정·전체 통합 검수·Commit·Push 없음.

## 최종 검수 전 수정 02 — Exhibition 자동 순환 6초 (2026-12-23)

- js/main.js의 Tablet/Mobile 공통 `scheduleSlide()`에서 자동 순환 지연을 3000→6000ms로 변경했다. 영상의 ended 이벤트와 연결하지 않고 전환/조작 종료 시점부터 6초 후 다음 슬라이드로 이동한다. 작업 직전 main.js와 비교해 타이머 숫자 한 곳만 바뀐 것을 확인했다. 기존 600ms 전환 CSS, 영상 재생·정지 조건, 화살표·스와이프·수동 정지 상태, 화면 이탈·탭 숨김·입력 중 타이머 중단 조건 및 PC 호버/영상 모달 코드는 그대로다.
- 로컬 HTTP의 실제 Windows Chrome 헤드리스에서 Tablet 768×950, Mobile 400×950 및 터치 에뮬레이션으로 검증했다. 각 화면에서 실제 MP4 디코딩·활성 영상 재생과 비활성 영상 정지, 3초대에는 전환하지 않는 것, 01→02→03→01 순환을 확인했다. 연속 자동 전환 시작 간격은 Tablet 약 6006/6004ms, Mobile 약 6017/6009ms였다. 영상 길이는 약 10.04초이며 전체 재생 완료를 기다리지 않는다. 실제 타이머를 사용했고 시간을 가속하거나 미디어 재생을 모의하지 않았다.
- 두 화면에서 화살표 조작 후 3.4초까지 해당 슬라이드를 유지하고 조작 후 약 6초에 자동 전환했다. native touch 스와이프의 다음 슬라이드 이동과 타이머 재시작도 확인했다. 터치를 6.5초 유지하는 동안 자동 전환이 없고 해제 후 약 6초에 재개했다. 수동 정지 후 화살표를 조작해도 6.5초 이상 정지를 유지했으며 재생 버튼을 누른 뒤 약 6초에 재개했다. 화면 밖 6.5초 동안 타이머/모든 전시 영상이 정지하고 재진입 후 약 6초에 순환했다. 전환 스타일은 두 화면 모두 0.6s였다.
- 사이트 변경 파일은 js/main.js 한 곳이며 PROGRESS.md를 업데이트했다. tools/check-exhibition-timing.cjs 및 reports/exhibition-timing/에 작업 직전 JS, 실제 시간 측정 결과와 재생 화면을 보관하며 사이트에서는 연결하지 않는다. [검증 결과](reports/exhibition-timing/checks.json), [스와이프 확인](reports/exhibition-timing/swipe-checks.json). Runtime 예외 0건, JS 구문 및 git diff --check 통과. 탭 숨김 조건은 기존 코드 보존으로 확인했으며 별도의 탭 전환 실측은 하지 않았다. 실기기/다른 브라우저·전체 통합 검수·Commit·Push 미실시. PC 및 다른 섹션의 디자인/레이아웃/영상 에셋 변경 없음. 기존 미커밋 변경은 보존했다.

## 최종 검수 전 수정 01 — PC Header 반응형 보정 (2026-12-23)

- 최신 코드와 최근 기록을 우선해 PC Header만 보정했다. 로컬 Chrome 헤드리스/HTTP에서 웹폰트 로딩 후 수정 전 값을 먼저 측정했다. 로고 299px(심볼 76 + 간격 3 + 워드마크 220), 대메뉴 네 글자 박스 합계 505.171875px, 고정 간격 100px × 3이었다. 1025px에서 좌우 여백 42.7083/69.401px까지 합하면 약 1216.28px가 필요하지만 스크롤바를 제외한 헤더 가용 폭은 1010px였다. Flex 최소 콘텐츠 너비 때문에 메뉴가 로고에 붙고 INFORMATION 우측이 x1146.875px로 화면 밖으로 나갔으며, 오른쪽 정렬된 드롭다운과 대메뉴 중심도 약 206.27px 어긋났다.
- css/common.css에 1025~1439px 전용 규칙만 추가했다. 메뉴 간격은 `clamp(40px, calc(15vw - 116px), 100px)`, 왼쪽 여백은 `clamp(24px, calc(10vw - 84px), 60px)`, 오른쪽 여백은 `clamp(32px, calc(15vw - 118.5px), 97.5px)`다. 본체와 드롭다운이 기존 변수를 공유하므로 같은 폭/간격으로 정렬된다. 로고·메뉴 폰트·높이·콘텐츠·상태/이벤트 JS와 기존 PC/Tablet/Mobile 분기 기준은 유지했다.

| 뷰포트 폭 | 메뉴 간격 | 좌/우 여백 | 마지막 PC 메뉴 우측 | 확인 결과 |
|---|---|---|---|---|
| 1920px | 100px | 80 / 130px | 1775px | 수정 전 닫힘/열림 측정값 일치 |
| 1440px | 100px | 60 / 97.5px | 1327.5px | 수정 전 닫힘/열림 측정값 일치 |
| 1280px | 76px | 44 / 73.5px | 1191.5px | 잘림/겹침 없음 |
| 1200px | 64px | 36 / 61.5px | 1123.5px | 잘림/겹침 없음 |
| 1100px | 49px | 26 / 46.5px | 1038.5px | 잘림/겹침 없음 |
| 1025px | 40px | 24 / 35.25px | 974.75px | 로고→첫 메뉴 약 26.58px, 잘림/겹침 없음 |
| 1024px | 기존 Tablet | 기존 값 | 해당 없음 | 닫힌 헤더/열린 메뉴 측정값 일치 |
| 601px | 기존 Tablet | 기존 값 | 해당 없음 | 닫힌 헤더/열린 메뉴 측정값 일치 |
| 600px | 기존 Mobile | 기존 값 | 해당 없음 | 닫힌 헤더/열린 메뉴 측정값 일치 |
| 400px | 기존 Mobile | 기존 값 | 해당 없음 | 닫힌 헤더/열린 메뉴 측정값 일치 |

- 위 열 너비 모두 높이 900px, DPR 1에서 실제 Chrome 렌더링·웹폰트·포인터 입력으로 측정했다. PC 여섯 폭에서 로고/대메뉴와 하위 링크가 화면 안에 있고 대메뉴/각 하위 링크의 중심 오차가 0.1px 미만이며 문서 가로 넘침이 없었다. 메뉴 서체·22px/600·nowrap과 로고 이미지 비율은 유지됐다. 각 폭의 메인 7개 섹션 및 Footer 박스도 작업 전 값과 일치했다. 이 비교는 Header 변경의 영향 확인이며 전체 통합 검수는 아니다.
- 1025px에서 실제 포인터로 열기·패널 빈 배경 유지·ARCHIVE 이동 유지·영역 이탈 후 닫기, 키보드 포커스 열기·ArrowDown→About·ESC 닫기와 대메뉴 포커스 복귀를 확인했다. 기존 JS는 수정하지 않았으며 정확한 150ms 경계의 재진입 타이밍은 이번 자동 검사에서 별도로 판정하지 않았다.
- 수정 전/후 캡처와 측정 JSON은 reports/pc-header/에 보관한다. 1920/1440px 수정 전후와 PC 여섯 폭 비교 이미지, 1025px 원본, Tablet 1024/601px 및 Mobile 600/400px 열린 메뉴 캡처를 직접 열어 메뉴 배치·가독성을 확인했다. 영상/blur/페이드의 프레임 차이가 있어 전체 이미지 픽셀 동일성을 주장하지 않는다. [PC 여섯 폭 비교](reports/pc-header/desktop-overview.png), [1025px 수정 전](reports/pc-header/before-1025.png), [1025px 수정 후](reports/pc-header/after-1025.png), [검증 결과](reports/pc-header/after.json).
- 웹사이트 변경 파일은 css/common.css 하나이며 PROGRESS.md를 갱신했다. tools/check-pc-header.cjs와 reports/pc-header/에 재현 도구·작업 전 CSS·측정 결과·캡처를 추가하고 웹사이트에는 연결하지 않는다. Runtime 예외 0건, 도구/기존 common.js 구문 및 git diff --check 확인. 기존 미커밋 변경을 보존했다. 다른 섹션·Tablet/Mobile 디자인·에셋 변경, 전체 통합 검수 및 Commit·Push 없음. 실기기/다른 브라우저 검증은 이번 범위에 포함하지 않았다.

## Mobile Deep Archive 독립 패널 및 최초 등장 (2026-12-23)

- 600px 이하에서 사용자 제공 images/archive_bk_mobile.png와 기존 archive_p_01.webp, archive_p_02.webp, archive_p_03.webp를 연결했다. 시안/모바일/05-1_아카이브.jpg의 상단 중앙 오징어·하단 왼쪽 아귀·하단 오른쪽 해파리 구도를 참고했다. PC 패널 원본의 비율과 원근을 그대로 유지하며 이미지와 선택 polygon을 동일 배율로 배치했다. SVG는 02→01→03 순으로 그려 아귀·해파리가 오징어 앞에서 보이고 겹친 영역에서도 앞 패널을 선택한다. 에셋 생성·복제·변환·삭제·덮어쓰기 없음.
- 기존 0 236 860 1360 viewport, 장면 비율 860:1360, 제목·본문·하단 안내·대표 종 문구·섹션 높이와 여백을 유지했다. 새 배경은 해당 viewport 안에 원본 비율로 맞추고 기존 상하단 마스크를 유지한다. 패널을 합성했던 이전 archive_mobile.png는 보존하고 모바일 런타임 참조만 새 배경으로 바꿨다.
- 모바일 최초 진입을 PC/Tablet과 별도로 기록한다. 배경과 세 패널 준비 및 장면 교차 후 02 위(-48 SVG 단위)/0ms, 01 왼쪽(-64)/300ms, 03 오른쪽(+64)/600ms에서 각 850ms, cubic-bezier(0.22, 1, 0.36, 1), opacity 0→1로 등장한다. 기존 archive-enter keyframes를 재사용하며 대기 중인 패널은 터치를 가로채지 않는다. 재진입 시 반복하지 않고 키보드 우선 진입·동작 줄이기에서는 즉시 표시한다.
- 기존 생물별 상세 정보·닫기·ESC·배경 잠금·위치와 포커스 복원 코드를 유지했다. 모바일에는 이미지 호버 발광을 추가하지 않아 터치 후 발광이 남지 않는다. 로컬 Chrome 터치 에뮬레이션 320/360/390/400/430/600px에서 세 패널의 터치 진입·내용 일치·닫기/ESC, 앞 패널 겹침 선택, 패널 가로 경계와 가로 넘침 없음, 재진입 시 반복 없음 및 동작 줄이기를 확인했다. 400px에서 등장 중 오징어 터치도 상세 정보를 정상 표시했다.
- 400px의 100/400/700ms 진행 시점을 지정한 화면과 최종 배치, 상세 정보를 캡처했다. 400px 최종 배치 및 400ms 중간 화면을 직접 확인했다. 시안의 모바일 전용 합성 패널과 현재 재사용하는 PC WebP의 형태·문구·비율은 달라 픽셀 동일성을 주장하지 않는다.
- 작업 직전 파일을 대조본으로 사용해 601/768/1024/1025/1920px의 배경·패널 이미지 속성·선택 경로·그룹 순서·텍스트 및 주요 영역 위치/크기 일치를 확인했다. 모바일 6개 폭에서도 텍스트와 헤더·7개 섹션·푸터 및 Archive 장면/안내의 위치·크기가 같았다. 런타임 예외 0건, JS 구문 및 git diff --check 통과. 실기기와 전체 반응형 검수는 미실시다.
- 이번 수정 파일: css/mobile.css, js/main.js, PROGRESS.md. tools/check-mobile-archive-entry.cjs 및 reports/mobile-archive-entry/에 재현 도구·작업 직전 코드·검증 결과를 보관하며 사이트에서는 연결하지 않는다. index.html, PC/Tablet CSS 및 Archive 외 로직은 변경하지 않았다. Commit·Push 없음.

## Tablet Deep Archive 독립 패널 및 최초 등장 (2026-12-23)

- 사용자 제공 images/archive_bk_pad.png를 601~1024px 배경으로 연결하고 PC의 archive_p_01.webp, archive_p_02.webp, archive_p_03.webp를 그대로 재사용했다. 이미지 생성·복제·변환·삭제 없음. 기존 1086×1449 좌표계와 텍스트·섹션 높이·여백은 유지했다. 패널 이미지는 기존 원근과 종횡비를 보존해 태블릿 시안의 좌/상/우 배치에 맞췄고 선택 polygon도 동일한 비율로 이동했다.
- SVG 그리기 순서를 02→01→03으로 설정해 아귀가 오징어보다 앞에서 보이고 겹친 곳에서도 먼저 선택되게 했다. 태블릿 장면 최초 진입 및 이미지 준비 후 02 위(-80px)/0ms, 01 왼쪽(-120px)/300ms, 03 오른쪽(+120px)/600ms에서 등장한다. PC와 같은 850ms, cubic-bezier(0.22, 1, 0.36, 1), opacity 0→1 및 archive-enter keyframes를 사용한다. PC와 태블릿의 최초 진입 상태는 따로 관리하고, 키보드 우선 진입과 동작 줄이기는 즉시 표시한다.
- 실제 mouse pointerenter/leave로 이미지 밝기 118%와 청색 6px·보라색 14px 외곽 발광을 적용한다. 터치·pointercancel·범위 변경 시 해당 발광 상태를 해제해 터치 :hover 고착을 피했다. 기존 상세 정보·이전/다음·닫기·ESC·스크롤/포커스 복원 로직은 유지했다.
- 로컬 Chrome 헤드리스에서 601/768/820/1024px의 배경 연결·패널 순서·850ms 및 0/300/600ms 설정, 패널 이미지 가로 경계, 가로 넘침 없음, 실제 마우스 발광·터치 후 해제, 세 상세 정보 터치 진입·닫기/ESC, 겹침 지점의 아귀 선택, 재진입 시 등장 반복 없음과 동작 줄이기를 확인했다. 768/1024px 캡처를 직접 확인했다. 에뮬레이션이며 실기기는 미검증이다.
- Git HEAD 대조에서 320/400/600/1025/1440/1920px의 PC/Mobile 배경·패널 이미지 속성·선택 경로·그룹 순서와 주요 영역 위치/크기가 같았다. 태블릿 4개 폭에서도 헤더·메인 7개 섹션·푸터 및 Archive 텍스트/장면/안내의 위치·크기가 같았다. 런타임 예외 0건, JS 구문 및 git diff --check 통과. 전체 반응형 검수·Commit·Push 미실시.
- 수정 파일: css/tablet.css, js/main.js, PROGRESS.md. 재현 도구 tools/check-tablet-archive.cjs와 reports/tablet-archive/ 결과를 추가했으며 웹페이지에서 연결하지 않는다. index.html, PC/Mobile CSS 및 기존 에셋은 수정하지 않았다.

## PC Deep Archive 중복 PNG 정리 (2026-12-22)

- 이전 작업에서 PNG 원본을 보존하며 무손실 WebP를 생성했다. 이번 요청에 따라 코드 참조가 없고 해상도·알파·보이는 픽셀이 동일한 images/archive_bk.png와 archive_p_01.png, archive_p_02.png, archive_p_03.png만 삭제했다(7,110,586B). 다른 이미지 및 HTML·CSS·JS 변경 없음.
- 삭제 후 로컬 Chrome 1440px에서 PC WebP 4개와 상세 정보 PNG 4개 HTTP 200, 02→01→03 등장, 각 이미지 밝기 필터 및 클릭 후 해당 상세 정보 표시를 확인했다. 768/400px에서 archive_pad.png와 archive_mobile.png HTTP 200 확인. WebP 4개는 현재 Git 미추적 상태다. Commit·Push 없음.

## PC Deep Archive 패널 호버 발광 복구 (2026-12-22)

- 수정 전 1440px에서 호버 필터가 투명 polygon의 1.2px 선에만 적용돼 실제 이미지 밝기는 변하지 않았고 전후 화면의 차이가 미미했다. css/main.css의 1025px 이상에서 같은 그룹의 polygon 호버를 감지해 WebP 이미지에 밝기 118%, 청색 6px·보라색 14px drop-shadow를 적용했다. 알파 외곽을 따르며 진입·이탈 300ms ease, 동작 줄이기는 즉시 전환한다.
- 그룹의 등장 transform·opacity·backwards와 이미지 필터를 분리했다. 선택 영역·pointer 커서·레이어 순서와 키보드 포커스 표시를 유지했다. ESC 후 복귀한 포커스에는 이미지 밝기 효과를 적용하지 않는다.
- 로컬 Chrome 1920/1440/1025px에서 세 패널 단독 발광, 겹침 지점 우선 선택, 투명 여백 이탈 후 복원, 상세 정보 연결·ESC, 02→01→03 최초 1회 등장을 확인했다. 1440px에서 등장 중 호버가 종료 후에도 포인터 위치에 맞게 유지됐다. 1024/400px에서 기존 세로 이미지 및 이미지 필터 미적용을 확인했다. reports/archive-pc/hover-before.png와 hover-01.png~hover-03.png는 좌측 기본 상태, 우측 호버 화면이다. 전체 검수·Commit·Push 미실시.

## PC Deep Archive 패널 겹침 및 등장 순서 변경 (2026-12-22)

- js/main.js에서 PC SVG 그룹을 뒤에서 앞 순으로 02 대왕오징어 → 01 심해아귀 → 03 발광해파리로 그린다. 이미지와 선택 영역을 함께 옮겨 겹친 곳에서 앞 패널을 선택한다. 크기·좌표·각도·이미지 번호·배경·텍스트·섹션 여백은 유지했다.
- css/main.css의 PC 등장 효과는 02 Y -80px(0ms), 01 X -120px(300ms), 03 X +120px(600ms) 순이다. 각 850ms, 총 1450ms로 기존 easing, opacity 0→1, 최초 1회 및 동작 줄이기 설정을 유지했다. 대기 중인 투명 패널은 포인터를 가로채지 않는다.
- Chrome 1920×1080, 1440×900, 1025×768에서 실제 시작 순서, 애니메이션 설정, 호버, 두 겹침 지점의 앞 카드 선택, 세 상세 정보 열기·ESC 닫기, 재진입 시 반복 없음을 확인했다. 768→400→1440px 변경 시 기존 Tablet/Mobile 이미지와 그룹 순서 및 PC 복귀를 확인했다. 최종 배치 캡처는 reports/archive-pc/layer-order.png에 보관한다. 이전 entry.png는 변경 전 기록이다. 전체 검수·Commit·Push 미실시.

## PC Deep Archive 대표 패널 분리 및 최초 등장 (2026-12-22)

- 요청한 WebP가 없어 images/archive_bk.png와 archive_p_01~03.png를 동명의 무손실 WebP로 변환했다. 원본은 보존했다. 디코딩한 알파와 투명도가 0이 아닌 픽셀의 RGB 차이는 4개 모두 0이었다.
- index.html, css/main.css, js/main.js에서 PC 배경과 독립 패널 3개를 기존 SVG 좌표계에 배치했다. 시안/05-1_아카이브.jpg와 분리본의 패널 외곽 비율이 달라 원본 비율·글로우를 살리고 투명 여백을 제외한 중심과 겹침을 맞췄다. 아귀→오징어→해파리 순으로 앞에 그리며 이미지와 선택 polygon이 함께 이동한다. 좁은 PC에서 오른쪽이 잘리지 않도록 배경과 패널의 표시 범위를 함께 조정했다. 텍스트·섹션 높이와 기존 상세 정보는 유지했다.
- PC 최초 교차 시 IntersectionObserver와 이미지 디코딩 후 01 X -120px, 02 Y -80px, 03 X +120px에서 원위치로 이동하며 opacity 0→1. 지연 0/200/400ms, 각 650ms, cubic-bezier(0.22, 1, 0.36, 1). 동작 줄이기 및 키보드 포커스 우선 진입은 즉시 표시한다.
- 로컬 Chrome 1920/1440/1025px에서 세 패널 호버·상세 열기·ESC·재진입 시 반복 없음 확인. 기존 섹션·텍스트 위치와 문서 폭 유지. 직접 파일 실행 1440px에서 애니메이션 시점을 100/300/500/1050ms로 지정한 캡처를 reports/archive-pc/entry.png에 보관했다. 겹친 두 지점의 앞 카드 판정, 동작 줄이기, Enter 진입을 확인했다. 1024/768/601/600/400/320px에서 기존 세로 PNG와 좌표를 유지했고 수정 전후 Archive 장면 캡처가 일치했다. 전체 검수·Commit·Push 미실시.

## 공통 수정 03 후속 — Floor Guide 상단까지 버블 상승 범위 확장 (2026-12-22)

- index.html에서 버블을 Footer 배경의 잘림 영역 밖으로 분리했다. css/common.css에서 버블은 배경 위·콘텐츠 뒤에 두고 Floor Guide 사진과 선택부를 앞에 유지한다. js/common.js에서 Floor Guide 상단부터 Footer 하단 구분선까지 실측한다. 이 레이어가 보일 때만 재생하며 기존 900px 사전 준비, 동작 줄이기 정지 표시, SVG와 페이드 곡선을 유지한다.
- 기존 12~20초 미만의 개별 주기와 음수 지연에 새 높이/종전 높이를 곱했다. 1920px에서 305→1562.67px(5.124배), 768px에서 446.75→1491.34px(3.338배), 400px에서 620.95→1512.11px(2.435배)로 기존 초당 이동량을 유지한다. 버블 추가 없음.
- 로컬 Chrome HTTP 1920/1440/1025/1024/768/601/600/430/400/360/320px에서 수정 전후 문서 높이 및 Reservation·Floor Guide·Footer 주요 콘텐츠 위치와 크기가 같았다. 두 경계 오차와 가로 넘침은 0px였다. Footer가 보이지 않는 Floor Guide 단독 진입 시 재생, 위로 이탈 시 정지 확인.
- 1920/768/400px에서 HTTP와 직접 파일 실행 모두 Floor Guide와 페이지 하단을 각각 시간차 촬영했다. HTTP 양쪽 가장자리 비교본에서 위로 이동하는 버블과 상단 감쇠를 확인했다. reports/bubble-rise/의 http-너비-edges.png는 좌우 한 쌍씩 Floor Guide 전후, 페이지 하단 전후 순이다. 대표 3개 폭에서 B1 선택, 관람·예약 링크 실제 해시 이동 및 동작 줄이기 정지를 확인했다. 실기기·전체 검수·Commit·Push 미실시.

## 공통 수정 03 후속 — Footer 버블 미표시 재현 및 시간차 화면 검증 (2026-12-22)

- 기존 검증은 로컬 HTTP에 한정됐다. Chrome에서 index.html을 file://로 직접 열어 1440px Footer를 촬영하니 버블이 보이지 않았다. 동작 줄이기가 꺼지고 is-running이 붙어도 로컬 SVG fetch가 CORS로 차단돼 렌더링할 그룹이 없었다. 같은 경로를 HTTP로 열면 200 응답과 좌우 버블이 확인됐다. 사용자 환경의 실행 방식은 미확인이다.
- js/common.js에서 직접 열 때만 js/footer-bubbles-data.js의 원본 SVG 문자열을 읽는다. HTTP에서는 기존 상대 경로를 유지한다. 세 원본과 줄바꿈 정규화 후 일치를 확인했다. SVG 교체 시 node tools/build-footer-bubbles.cjs로 로컬용 데이터를 갱신한다. 진입 900px 전부터 정지 화면을 준비하고 실제 교차·탭 표시 시에만 재생한다. 기존 음수 지연과 수직 이동을 유지했다.
- css/common.css에서 배경 내부 버블을 상단 그라데이션 위로 올렸다. 배경 전체는 z-index -1로 콘텐츠 뒤에 유지한다. 주기 6%에 원본 불투명도, 55%에 원본의 80%, 끝에서 0으로 조정했다. 동작 줄이기는 기존 숨김을 정지 표시로 변경했다.
- 로컬 Chrome file:// 및 HTTP 각각 1920/1440/1025/1024/768/601/600/430/400/360/320px에서 Footer까지 스크롤해 시간차 캡처를 비교했다. 양쪽 모두 픽셀 변화가 있고 중앙은 변화가 없었다. 상단·구분선 오차와 가로 넘침은 0px이었다. 1024px에서 캡처 시작점을 정수로 내린 차이를 반영해 구분선 아래를 재측정했고 두 환경 모두 변한 픽셀이 없었다.
- 1920/768/400px에서 각 환경별 세 장을 약 1.4~1.7초 간격으로 촬영했다. 첫 화면의 좌우 버블과 이후 같은 버블의 상승을 육안으로 확인했다. 동작 줄이기에서는 시간차 캡처가 동일했다. reports/footer-bubbles/에 수정 전 비교본 및 수정 후 원본 캡처와 양쪽 가장자리 비교본을 보관한다. PC는 위에서 아래로, Tablet/Mobile은 두 칸씩 왼쪽에서 오른쪽으로 시간순이다. 실기기 검증·전체 검수·Commit·Push 미실시.

## 공통 수정 03 — Footer Bubble Animation (2026-12-22)

- index.html의 기존 장식 배경 안에 버블 레이어를 추가했다. css/common.css, js/common.js에서 1025px 이상 svg/abyssion_bubble_stream_pc.svg(25+25), 601~1024px svg/abyssion_bubble_stream_tablet.svg(17+17), 600px 이하 svg/abyssion_bubble_stream_mobile.svg(29+29)를 사용한다. 최초 화면 진입 시 해당 SVG를 읽는다. 원본 파일 변경·버블 생성 없이 원본 그룹의 가로 좌표·회전·그라데이션·크기 비율을 유지하고 표시할 세로 범위만 조절한다.
- Footer 상단부터 .footer-bottom 상단 구분선까지 실측해 잘라낸다. 배경 내부 z-index -1, pointer-events none. 원본 Y 비율로 시작 시점을 분산하고 X에 따라 12초 이상 20초 미만 주기로 수직 상승한다. 시작과 끝은 투명하며 12% 지점에서 원래 불투명도에 도달한 뒤 서서히 사라진다. 화면 이탈·탭 숨김 시 일시 정지, 재진입 시 이어 재생한다. 동작 줄이기에서는 버블을 숨긴다.
- 로컬 Chrome 1920/1440/1025, 1024/768/601, 600/430/400/360/320px에서 각각 50/34/58개 및 상승 동작, 화면 이탈·재진입, 동작 줄이기, 링크 클릭 가능 여부와 TOP 이동을 확인했다. 표시 높이는 각각 305/446.75/620.95px, 상단과 구분선 오차 0px, 양 끝에서 최대 약 17.6/14.9/21.4% 안에 버블이 위치했다. 수정 전후 Footer·내부 요소 위치와 크기, 문서 높이 동일. 가로 넘침 0px.
- 1920/768/400px에서 캡처 및 관람·예약 링크 실제 해시 이동 확인. 반복 경계 표본의 불투명도 0, 구분선에서 다시 시작했다. 첫 측정에서 1920px의 13프레임 간격 합계가 850ms로 길었으나 별도 재측정 시 진입 900ms 후 세 폭 모두 45프레임 간격 기준 약 60fps였다. 실기기 성능은 미확인. 기존 favicon.ico 404 외 콘솔 오류 미관찰. JS 문법과 git diff --check 통과. 전체 검수 및 Commit·Push 미실시.

## 공통 수정 02 후속 — PC Exhibition 뷰포트 전체 영상 (2026-12-22)

- css/main.css에서 전시 dialog를 100vw × 100vh, z-index 110으로 변경했다. 기존 showModal 최상위 레이어를 유지하고 스크롤바 예약 공간을 제거했다. 영상과 대체 사진은 100% × 100% cover로 표시한다. 01·02는 중앙, 03은 좁은 PC에서 오른쪽 구체와 관람객이 함께 보이도록 90% center로 조정했다. 화면 비율에 따라 가장자리가 잘린다.
- 로컬 Chrome 1920×1080, 1440×900, 1025×768에서 세 전시의 크롭, 뷰포트와 영상 크기 일치, 모서리까지 배경 차단, 기본 사진·호버 재생, 무음 자동 재생과 loop 설정, 닫기 버튼 단독 표시, 400ms 페이드 설정, 휠 스크롤 잠금, ESC·닫기 버튼 사용 후 스크롤 및 포커스 복귀를 확인했다. 브라우저 전체화면 진입 없음. 모달 외부 여백은 없어졌다.
- HTML·JS·VR 모달·Tablet/Mobile 슬라이드 변경 없음. 전체 검수·Commit·Push 미실시.

## 공통 수정 02 후속 — PC Exhibition 영상 모달 UI 간소화 (2026-12-22)

- index.html, css/main.css, js/main.js에서 전시 모달 하단 재생·음소거·전체화면 버튼, 컨트롤 영역과 그라데이션, 관련 이벤트를 제거했다. 우측 상단 닫기 버튼만 남겼다. 기본 무음 자동 반복 재생을 유지하며 동작 줄이기 환경에서는 기존 사진만 표시한다. 앞선 기록의 모달 수동 재생은 더 이상 제공하지 않는다.
- 로컬 Chrome 1920×1080, 1440×900, 1025×768에서 수정 전후 모달·영상·닫기 버튼 위치 및 크기, contain, 배경 딤 88%, 페이드 400ms가 같았다. 기본 사진과 호버 재생, 전시 3종 모달의 무음 재생 및 loop 설정, 하단 조작부 제거, 닫기 버튼·ESC·외부 클릭 후 스크롤 위치와 포커스 복귀를 확인했다.
- 수정 직전 파일과 비교해 VR 모달 및 Tablet/Mobile 슬라이드 로직 변경 없음을 확인했다. 전체 반응형 검수·Commit·Push 미실시.

## 공통 수정 02 — Exhibition 영상 전환 및 인터랙션 (2026-12-22)

- index.html, css/main.css, js/main.js의 Exhibition만 수정했다. 기존 PNG와 0/4/9초 프레임을 대조해 Into the Abyss → images/exhibition_01.mp4, Flow of Light → images/exhibition_02.mp4, Beyond the Dimension → images/exhibition_03.mp4로 연결했다. 세 영상 모두 1916×1080, 약 10.042초다. 기존 사진의 cover 위치를 공유한다. 01은 PC/Mobile 중앙·Tablet 63%, 02는 68%, 03은 중앙이다.
- PC 기본 사진에 네이비 30% 오버레이를 적용하고 재생 시작 시 300ms로 영상 전환·오버레이 해제한다. 이탈 시 정지·사진 복귀한다. 종전 인라인 사진 확대를 독립 dialog로 교체했다. VR과 동일한 400ms 페이드 및 브라우저 전체화면 방식을 사용하고 VR 코드는 유지했다. 같은 video를 모달로 이동해 현재 시점부터 무음 반복 재생한다. contain, 재생/정지, 음소거 전환, 전체화면, 닫기/ESC/바깥 클릭, 스크롤 잠금 및 위치·포커스 복귀를 적용했다.
- 1024px 이하에서는 기존 슬라이드와 연동해 보이는 활성 영상만 재생한다. 재생 시작 후 다음 영상만 metadata로 준비한다. 기존 자동 전환 3000ms 및 전환 효과 600ms를 유지한다. 3000ms는 원본 약 30%에 해당한다. 한 번에 한 편을 감상하려면 세 편 모두 11000ms를 권장한다(미적용). 동작 줄이기에서는 사진을 표시하며 PC 모달은 직접 재생할 수 있다.
- 로컬 Chrome 1920×1080, 1440×900, 1025×768, 1024×768, 768×1024, 601×900, 600×900, 430×932, 400×854, 360×800, 320×640에서 수정 전후 헤더·7개 섹션·푸터·갤러리·카드·사진·캡션·슬라이드 조작부의 초기 위치 및 크기가 일치했다. 전시 진입 전 MP4 미요청, 동작 줄이기 전환, 01 MP4 의도적 404 시 사진 유지 확인. 정상 경로에서 기존 favicon.ico 404 외 콘솔·HTTP 오류는 관찰되지 않았다.
- PC 3개 폭에서 연속 호버, 단독 재생, 사진 복귀, 세 모달 연결, 재생·음소거·전체화면 전환, 세 닫기 방식과 포커스·스크롤 복원을 확인했다. 1440px에서 동작 줄이기 수동 재생, 세 영상 끝부분 탐색 후 루프, 모달 중 768px 전환을 확인했다. Tablet/Mobile 8개 폭에서 세 영상 크롭 캡처, 활성 영상·페이지, 화살표·터치 스와이프, 600ms 전환을 확인했다.
- 768/400px에서 메인과 About 02 재생까지 전시 영상 요청 없음, 01 재생 시 02 약 2.25초 버퍼·03 미요청, 포인터 누름 중 자동 전환 정지·해제 후 약 3014/3012ms 재개, 화면 이탈 시 영상·타이머 정지를 확인했다. 버퍼량은 환경별로 달라질 수 있다. 1440/768/400px에서 VR 소개 모달 열기·재생·닫기를 확인했다. 실기기·다른 브라우저 및 실배포 환경 미검증. 10-9 전체 검수 미착수. Commit·Push 없음.

## 공통 수정 01 — About 02 영상 교체 (2026-12-22)

- index.html, css/main.css, js/main.js에서 두 번째 장면에 images/about_02.mp4(1860×1112, 약 10.04초)를 연결했다. 기존 about_02.png를 poster와 하단 대체 이미지로 유지한다. 02 활성화·화면 진입 시에만 소스를 최초 지정하고 무음 자동 반복 인라인 재생한다. 장면 복귀·화면 이탈·탭 숨김 시 정지하고 재진입 시 이어 재생한다. 재생 실패·동작 줄이기에서는 PNG를 표시한다.
- 기존 장면 전환과 오버레이를 유지하고 cover 및 PC·Tablet center top, Mobile 53% top을 공유한다. 11개 화면 캡처에서 고래 머리와 눈을 확인했다. 세로 화면에서 몸통 오른쪽 일부는 잘린다. 모바일 비율로 0/2.5/5/7.5/10초 프레임도 비교했다.
- 로컬 Chrome 뷰포트 1920×1080, 1440×900, 1025×768, 1024×768, 768×1024, 601×900, 600×900, 430×932, 400×854, 360×800, 320×640에서 수정 전후 헤더·메인 7개 섹션·푸터 및 About 트랙·장면·02 영역·02 텍스트의 초기 위치와 크기가 같았다. 01에서 MP4 요청 없음, 02 자동 재생, 끝부분 탐색 후 반복, 이탈·재진입, 01 복귀, 동작 줄이기 전환, 의도적 MP4 404 시 PNG 표시를 확인했다.
- 1440px에서 play() 거부도 모의 확인했다. 자연 반복 경계의 마지막/첫 프레임 평균 RGB는 87.47/86.70으로 검은 프레임은 없었다. 원본 고래 위치 차이가 있고 한 주기 중 waiting 이벤트 1회가 기록돼 완전히 매끄러운 연결은 보장하지 않는다. 원본은 유지했다. 정상 경로에서 기존 favicon.ico 404 외 콘솔 오류나 HTTP 오류는 관찰되지 않았다. JS 문법 및 git diff --check 통과.
- 실기기 및 다른 브라우저는 미검증이다. 10-9 전체 검수 미착수. Commit·Push 없음.

## 웹폰트 자체 호스팅 및 관련 검증 (2026-12-22)

- index.html에서 reset.css와 common.css 사이에 css/fonts.css를 연결했다. 기존 CSS 변수, 개별 굵기·서체·행간·자간, JS, 로고, 이미지, SVG는 건드리지 않았다. 모든 src는 CSS 기준 상대 경로이고 font-display는 swap이다. local(), 폰트 preload, 외부 런타임 CDN, Italic, Limelight, Noto는 추가하지 않았다. 10-9 전체 검수는 미착수다.
- Pretendard 공식 npm pretendard@1.3.9 패키지 무결성 확인 후 dist/web/variable의 동적 서브셋 WOFF2 92개와 dist/LICENSE.txt를 fonts/pretendard/에 저장했다. 공식 unicode-range를 유지하고 기존 Pretendard 이름으로 200~700을 선언했다. 사용 굵기는 200/300/400/500/600/700이다. 로컬 Regular OTF와 배포본 내부 버전은 1.309로 같았다.
- Pretendard 여섯 굵기의 정적 전체 4,612,728B, 정적 일반 서브셋 1,606,008B, 정적 동적 서브셋 6,999,992B, 가변 전체 2,057,688B, 가변 동적 서브셋 2,957,724B를 비교했다. 가변 동적 서브셋은 초기 요청 수가 늘지만 굵기 간 파일을 공유하고 첫 화면에서 338,864B만 필요했다. 문구 변경과 모달에 대비해 공식 분할본 전체를 보관한다.
- Cormorant Garamond Google Fonts CSS2 normal wght 400..700의 Latin 가변 WOFF2(v21, 내부 4.001, 설치본과 동일) 및 google/fonts의 ofl/cormorantgaramond/OFL.txt를 fonts/cormorant-garamond/에 보관한다. 정적 400/600/700 합계 68,612B 대비 가변 37,640B 한 파일로 같은 세 굵기를 사용한다. 배포 원본 co3bmX5slCNuHLi8bLeY9MK7whWMhyjYqXtK.woff2를 CormorantGaramond-latin.woff2로 저장했다.
- WOFF2 93개 총 2,995,364B, 라이선스 포함 fonts/ 3,004,170B, 별도 fonts.css 55,623B. Chrome 로컬 HTTP /Abyssion/ 하위 경로에서 캐시 비활성 첫 로드 시 아홉 너비 모두 14개(13+1), 응답 본문 376,504B, Resource Timing transferSize 380,704B였다. CSS 본문 포함 432,127B(서버 압축 없음). 아귀 상세를 열어도 동일했다. 전체 93개 참조 경로와 WOFF2 시그니처 확인, 요청된 폰트 모두 HTTP 200. 자동 요청 /favicon.ico만 404였고 런타임 예외는 없었다.
- 1920/1440/1025/1024/768/601/600/400/320px에서 현재 HTML의 폰트 링크만 제외한 대조본과 비교했다. Chrome CSS.getPlatformFontsForNode로 로컬에서 웹폰트(isCustomFont=true)로 바뀐 것을 확인했다. 1920/768/400px에서는 로컬 소스 비활성화 및 응답 메모리에서만 미설치 별칭을 적용해 재검증했다. 최초 별칭 실험은 파일명까지 치환해 폐기했고 URL을 유지해 재실행했다. Tablet VR 200과 PC·Mobile 상세 3종도 확인했다.
- 로딩 후 텍스트 굵기와 줄 수, 예약 티켓 및 아귀 패널 주요 박스에 측정 차이가 없었다. PC 메뉴 폭 반올림 97/99/150/159px 유지. 1920·1440px 메뉴 중심 오차 0, 1025px은 적용 전후 모두 206.27px 어긋나고 끝 메뉴 오른쪽이 x1146.875px로 잘린다. 1920px 초기 레이아웃 이동 점수는 0→약 0.002(헤더/메인 콘텐츠), 다른 8개 폭은 0→0이었다. 디자인과 기존 문제는 변경하지 않았다.
- 로컬 단일 비교에서 웨이브 준비 클래스 전 52~117ms/후 54~101ms, 메인 영상 프레임 클래스 전 399~711ms/후 440~531ms. 모두 재생을 확인했다. 실서비스 속도나 개선 폭으로 일반화하지 않는다. 실기기·GitHub Pages 실배포는 미검증이다. Commit·Push 없음.

## 10-8. Responsive — Mobile Floor Guide 구현 및 검증 (2026-12-22)

- 모바일 07_스토어.jpg(400×854)를 직접 열고 PC 좌우 배치·Tablet 16:9 사진과 비교했다. css/mobile.css 끝에 Floor Guide 스타일만 추가하고 js/main.js의 층 선택 순서 조건만 1024px 이하로 확장했다. HTML·콘텐츠·SVG·원본 이미지·Footer·TOP·이전 섹션은 유지했다. 10-9 전체 검수는 시작하지 않았다.
- 600px 이하에서 좌우 30px, Reservation 및 Footer와 각각 150px 간격이다. 별도 소개 문단이 없어 한글 제목 하단에서 사진까지 80px을 여백 20px, 탭 44px, 간격 16px으로 구성했다. 내부 상하 패딩 60/130px, 배경 store_bk.png 위치 56% center. 영문 라벨 18px, 제목 22px, 탭 14~16px, 선택선 2px. 사진 아래 24px 후 영문 16px·한글 20px·설명 16px이다.
- [400px 화면](reports/mobile-floor/400.png)을 시안과 직접 비교했다. 사진은 340×250px, 모서리 5px, cover 적용. 외관은 34% center로 건물 로고 위치를 맞췄다. 나머지 층은 별도 모바일 시안이 없어 중앙 기준으로 크롭했다. 고정 헤더와 폰트 렌더링, 배경 및 제목 위치에는 시안과 차이가 있다.
- Chrome 헤드리스 로컬 HTTP 터치 에뮬레이션에서 320/360/390/400/430/600px의 사진 너비 260/300/330/340/370/540px, 비율 34:25, 가로 넘침 0, 최소 탭 약 45×44px, 각 탭 scrollWidth와 clientWidth 일치를 확인했다. 여섯 폭 모두 [B1](reports/mobile-floor/B1.png)→[1F](reports/mobile-floor/1F.png)→[2F](reports/mobile-floor/2F.png)→[3F](reports/mobile-floor/3F.png)→OVERVIEW 순으로 터치해 aria-pressed와 표시 장면의 ID 일치, 이미지 로드와 전환 완료를 확인했다.
- 400px에서 각 사진과 문구를 직접 확인하고 350ms 전환 도중 opacity 약 0.17~0.23, 완료 시 1을 측정했다. B1에서 Tab으로 1F focus-visible, Enter 후 5.3초 추가 대기 중 선택 유지를 확인했다. 기존 클릭과 이미지 decode 로직을 유지하며 자동 전환·스와이프·화살표는 없다.
- 각 폭에서 페이지 끝 TOP 하단과 Footer 상단 차이는 58px이다. 기존 fixed TOP은 스크롤 중 콘텐츠 위를 지날 수 있다. 601/768/1024/1025/1920px에서 Git HEAD와 층 버튼 순서·선택 영역·사진·소제목의 가로 위치와 크기가 일치했다. 런타임 예외 0건, node --check js/main.js 및 git diff --check 통과. 실기기 미검증. reports/mobile-floor/에 검증 캡처를 보관한다(40.png, 70.png는 배경 위치 비교용).

## 10-7. Responsive — Mobile Reservation 구현 및 검증 (2026-12-22)

- 모바일 06_예약.jpg(400×1060)를 직접 열고 [400px 화면](reports/mobile-reservation/400.png)과 비교했다. index.html, css/mobile.css, js/main.js의 예약 영역만 변경했다. 다음 작업은 10-8. Mobile Floor Guide이며 미착수다.
- svg/abyssion_mobile_ticket.svg에서 viewBox 400×550, scale(0.625), 외곽 경로를 인라인으로 적용했다. 원본 세로형 장식은 Tablet과 동일한 640×880 좌표여서 기존 SVG 정의와 절취선·바코드·모션 레이어를 use로 공유한다. 모바일 화살표 중심은 (510,557), (510,687)이다. Editable_Labels 대신 기존 HTML 문구·로고·버튼을 한 번만 표시한다. 원본 에셋은 변경하지 않았다.
- 600px 이하 좌우 30px, 이전 섹션 간격 150px, 콘텐츠 상하 패딩 60/80px, 소개글→티켓 80px. 라벨/제목/소개글 20/24/16px, 제목·소개글 위 30/27px. 배경은 reservation_bk.png를 cover로 유지하고 가로 위치를 조정했다. 400px에서 심볼 폭 약 64px, 워드마크 박스 214px, 티켓 보조 글자 14px·예약명 18px, 버튼 약 228×69px이다.
- Windows Chrome 헤드리스 로컬 HTTP에서 320/360/390/400/430/600px 티켓 크기는 각각 260×357.5, 300×412.5, 330×453.75, 340×467.5, 370×508.75, 540×742.5px이다. 여섯 폭에서 간격·비율과 가로 넘침 0을 확인했다. 320/360px 소개글은 두 줄이며 최소 버튼 높이는 약 53px이다. 기존 fixed TOP은 스크롤 위치에 따라 티켓 가장자리 위를 지나간다. 공통 UI와 웹폰트는 변경하지 않았고 배경 광선 위치와 글꼴 렌더링에는 시안과 차이가 있다.
- 기존 외곽 10초 순환과 파동·빛점·버블의 속도와 색상을 유지했다. 400px 약 16.5초 동안 외곽 첫 세그먼트가 시작점을 두 번 통과했고 대표 웨이브 경로의 연속 표본 간 최대 좌표 변화는 0.84 SVG 단위, 첫 빛점 opacity 범위는 0~0.999였다. 관찰 구간에서 급격한 경로 초기화는 없었다. 기존 PC/Tablet의 바코드·심볼은 정적으로 구현돼 있어 신규 모션을 만들지 않았다.
- 마우스 강조 및 터치 후 해제, [BAR 강조 화면](reports/mobile-reservation/hover.png), Tab focus-visible, Enter, 동작 줄이기 시 전환 0초를 확인했다. 제목과 화살표 전환은 300ms다. VR/BAR는 기존 aria-disabled 상태로 실제 목적지가 없어 이동하지 않는다. 실기기는 미검증이다.
- 601/768/1024/1025/1920px에서 Git HEAD와 현재 티켓·브랜드·두 버튼·첫 예약명 크기가 같았다. 런타임 예외 0건, node --check js/main.js 및 git diff --check 통과. reports/mobile-reservation/에 검증용 캡처 7개를 보관하며 웹페이지에서는 연결하지 않는다.

## 10-6. Responsive — Mobile Deep Archive 구현 및 검증 (2026-12-22)

- AGENTS.md·최신 PROGRESS.md와 현재 Archive 코드를 확인하고 모바일 `05-1_아카이브.jpg`·`05-2_아카이브.jpg`를 각각 직접 열었다. `archive_mobile.png` 및 기존 상세 생물 이미지도 확인했다. 과거 PC 구현 기록보다 현재 Tablet의500ms 방향별 모달 전환을 기준으로 모바일 작업을 진행했다.
- **Mobile Deep Archive까지만 완료**했다. 다음 작업 지시를 기다리며 Reservation·Floor Guide 및 완료된 앞 섹션은 변경하지 않는다. CSS는mobile.css 끝의 Archive 전용 블록, JS는Archive 블록에만 추가했다. HTML은Archive dialog 내부 스크롤 래퍼만 추가했으며 기존 버튼·문구·데이터·인라인 SVG는 유지했다. 기존 PC/Tablet 선택 좌표와 생물 데이터가 작업 전과 동일함을 비교했다. 원본 이미지/SVG·다른 CSS/JS·에셋 이름은 변경하지 않았다. 신규 웹 이미지·라이브러리·Commit·Push 없이 기존 미커밋/미추적 파일을 보존했다.
- 기본 화면은`archive_mobile.png`와 별도mobilePoints 데이터를 하나의 SVG 좌표계에 연결한다. 원본 비트맵860×1828은 그대로 표시하고 빈 상하 여백만viewport에서 크롭한다. 기존 PC/Tablet 좌표 배열은 수정하지 않으며600/601px·1024/1025px 경계에서 해당 이미지/viewBox/좌표를 다시 적용한다. 모바일에서는 Tablet과 같은 일반 스크롤, 추가 Sticky 트랙 없음, 포인터 호버 강조 없음으로 구성했다.
- 상세 패널은 PC580×840 전체를 축소하지 않는다. 모바일에서는 글자16px을 유지하는 grid로 이미지·이름·학명·정보4행·페이지·이전/다음을 다시 배치한다. 스크롤 래퍼는 모바일에서만 grid/overflow:auto를 사용하며 PC/Tablet의 기존 absolute 배치에는 영향을 주지 않는다. 닫기는 같은 래퍼의 전체 행에 걸친sticky 요소로 항상 상단에 남고, 기존 닫기→이전→다음 순서와 이벤트를 유지한다.

### 적용 수치

| 항목 | 적용값 |
|---|---|
| 범위·공통 간격 | 기존600px 이하 연결. 이전 VR→Archive150px, Archive→예약150px. 소개문 좌우30px, 소개글 하단→이미지80px. |
| 소개문 | 라벨20px·선20px·간격10px. 제목24px/36px·400·위54px. 설명16px/27.2px·300·위40px, 기존 br를 모바일에서만 숨겨 가로 문장으로 표시. |
| 기본 이미지 | SVG viewBox `0 236 860 1360`, image는원본860×1828 그대로. 가로배율 하나로 이미지와 선택 영역을 함께 표시하며 왜곡하지 않는다. 400px에서그래픽 영역높이약632.56px. 원본 하단 웨이브를 유지하고 기존 PC 중복 웨이브/오버레이는 모바일에서 숨긴다. |
| 선택 좌표 | 모바일 원본 좌표의 아귀/오징어/해파리 다각형을 별도로 정의했다. 앞 카드에 가려지는 경계를 반영한다. viewBox 크롭에도 이미지와 좌표의공통 CTM이 유지된다. 포인터 fill/stroke/filter 강조는 없고 focus-visible은 기존 규칙 유지. |
| 기본 안내 | 선택 문구16px/24px·300, 원본의같은 위치를 따라margin-top:-30.930233vw. 필수 대표 종/이미지 재해석 문구는 웨이브 아래14px/21px로 정확히 한 번 유지한다. ARCHIVE 서브페이지는 제작/연결하지 않는다. |
| 상세 패널 | 너비min(400px,100%), 높이min(720px,100dvh - 32px), vh fallback 포함. 화면 가로·세로 중앙이며 최소 상하16px 확보. 모바일scale 없음. |
| 패널 내부 | 좌우24px, 생물 이미지 높이284px·상단16px. 이름28px/42px·600·위16px, 학명20px/30px. 정보 영역 위8px·본문16px/22px·300, 항목 열96px, 행 최소54px·마지막64px. 특징값은 최대180px와 단어 단위 줄바꿈으로 시안처럼 두 줄 이상 자연스럽게 표시한다. |
| 배경·프레임 | 기존archive_panel.png 및 원래의Silver 아이콘·#75C8FF→#7064C9 프레임 색상을 재사용한다. 모바일 재배치와 맞지 않는 기존 고정 SVG 장식은 모바일에서만 숨기고 같은 테두리/구분선/아이콘을 CSS로 배치한다. 본문 뒤 그라데이션은 기존 Navy 계열55~65%로 조정해 배경 사진을 남긴다. 패널 자체에 배경 dim 필터를 추가하지 않았다. |
| 닫기·순환 | 기존44×44px 버튼 유지. 닫기는 상단/우측 약12px, 실제 테두리 포함 상단13px. 하단 페이지16px/24px, 44px이전+80px번호+44px다음의 중앙 배치, footer 행84px. |
| 내부 스크롤 | 패널 높이가 부족하면 본문과 순환 버튼을 함께 내부 스크롤. scrollbar-width:none 및webkit scrollbar 숨김, 스크롤 기능·키보드 포커스 유지. 닫기는 스크롤 중 같은 상단 위치에 남는다. 생물 전환 시 내부 위치는 처음으로 복귀한다. |
| 방향·시간 | 아귀-40px X→중앙, 오징어-40px Y→중앙, 해파리+40px X→중앙. 각 등장/퇴장500ms ease-in-out, opacity와 이동 동시. 닫기는 각 출발점 방향으로 퇴장한다. 순환은 기존 Tablet처럼500ms Out 후500ms In. reduced motion은0ms. |
| 전체 배경 | native dialog의backdrop만rgb(3 10 19 / 65%)로500ms 전환. 생물 순환 중에는 dim을 유지하고 닫기 시 부드럽게 복원한다. 패널/위치 래퍼의 활성 opacity는1이다. |

### 검증 결과와 한계

- Windows Chrome 헤드리스·로컬 HTTP·모바일 viewport/터치 에뮬레이션에서320·360·390·400·430·600px(높이912px)을 확인했다. 각 폭에서 모바일 이미지/viewBox·일반 스크롤·추가 트랙 없음, 앞뒤 간격150px·소개글→이미지80px, 필수 안내1개·문서 가로 넘침0을 확인했다.
- 각 폭의 카드/겹침 부분5개 지점과 장식/빈 영역3개 지점을 실제elementFromPoint로 확인했다. 아귀·오징어·해파리 카드의 native touch 진입과 기존 생물명/이미지/학명/정보/페이지 동기화를 확인했다. 카드 전체 프레임과 같은 좌표계이며 원본 작은 장식 카드는 선택하지 않는다.
- 400px 기본 화면과 아귀 상세 캡처를 두 JPG와 직접 비교했고, 320/400/600px 상세 이미지와 낮은 화면도 직접 열어 보았다. 마지막으로 닫기 상단 위치를 보정한 후6개 폭에서 이미지/이름/정보영역 좌표가 그대로이고 닫기만 상단13px임을 다시 확인했다. 관련 최종값은checks.json의layoutAudit에 기록했다. JPG와 폰트 래스터화까지 픽셀 동일하다고 판단하지 않는다.
- 여섯 폭×세 생물에서 이미지/opacity 중간값과 방향별matrix 부호, 완료 시opacity1/transform:none,500ms·ease-in-out, 닫힐 때 반대 이동 방향 및0.65 배경alpha를 확인했다. 순환 중에는 배경alpha를 유지하며01→02→03→01, ArrowLeft, 외부 탭·X·ESC 종료를 확인했다. 각 종료에서 원래 문서scrollY와 선택 대상 포커스 복원·잠금 해제를 확인했다.
- 높이768·640·400·320px에서 패널이 중앙/상하16px 안에 남고 내부 스크롤로 하단 조작부에 도달하며 외부 문서 위치는 유지됨을 확인했다. 실제wheel로 내부scrollTop이 증가하고 스크롤바 점유 폭은0이었다. 400×320에서 내용 끝까지 이동한 후에도 닫기 상단 좌표가 같고 실제 터치로 종료됨을 재확인했다.
- Tab→오징어focus-visible→Enter 진입, 닫기에서Tab→기존 이전 버튼, 스크롤 영역 포커스 후ArrowDown 내부 스크롤, ESC 종료/복원을 확인했다. reduced motion의0초도 확인했다. CSS의 투명 탭 하이라이트와 포인터 강조 해제로 터치 후 선택색을 남기지 않는다.
- 601·768·1024·1025·1920px에서 작업 전HTML/mobile.css/main.js와 비교해 앞 섹션·Archive·예약·층 안내·Footer 주요 좌표/계산 스타일과 기존SVG 좌표가 동일했다. 601·1025px에서는 열린 아귀 패널의 좌표·전체 계산 스타일도 동일하며 닫기 버튼 모서리3곳의 클릭 대상도 유지됐다.
- Runtime 예외0, node --check(js/main.js·검증 도구)·git diff --check 통과. 실제iOS Safari/Android의 내부 터치 관성·스크린리더·주소창은 미검증이며 Chrome 에뮬레이션과 구분한다.
- 변경 파일:index.html, css/mobile.css, js/main.js, PROGRESS.md. 검증 도구tools/check-mobile-archive.cjs와reports/mobile-archive/의 사본·화면·결과는 웹사이트에서 연결하지 않는다. [400px 기본 화면](reports/mobile-archive/selection-400.png), [400px 최종 아귀 패널](reports/mobile-archive/panel-0-400.png), [검증 결과](reports/mobile-archive/checks.json), [범위 확인](reports/mobile-archive/scope-check.json).

## 10-5. Responsive — Mobile VR Experience 구현 및 검증 (2026-12-22)

- AGENTS.md·최신 PROGRESS.md 및 현재 선택/영상 코드를 확인하고 모바일 `04-1_vr.jpg`·`04-2_vr.jpg`를 각각 직접 열었다. 과거 이미지 고래·스크러빙 기록보다 현재 영상 모달 구현을 우선했다. `vr_01_pad.png`와 기존 Tablet 영상 구도 비교 자료도 직접 열어 확인했다.
- **Mobile VR Experience까지만 완료**했다. 다음 작업 지시를 기다리며 Deep Archive 및 이후 영역은 수정하지 않는다. 완료된 Common/Main Visual/About/Exhibition CSS와 JS, VR 이후 JS가 작업 전 사본과 동일함을 확인했다. HTML 변경은 모바일 picture source 한 줄뿐이다. 기존 PC/Tablet SVG 경로·CSS·원본 이미지/영상/로고는 수정하지 않았다. 신규 웹 에셋·라이브러리·드래그/탐색/핀치 확대 기능·Commit·Push는 없다. 기존 미커밋/미추적 파일은 보존했다.
- index.html에600px 이하의 `vr_01_pad.png` source를 추가하고 기존 Tablet source는 그대로 유지했다. js/main.js의 VR 선택 및 영상 블록만1024px 이하에서 기존 Tablet 동작을 공유하도록 확장했다. 선택 경로는 원본1086×1448 좌표계의 기존 template을 재사용하며, 1025px 이상에서 저장한 PC 경로/viewBox를 복원한다. 새 모바일 경로가 필요하지 않아 기존 SVG 데이터를 수정하거나 복제하지 않았다.
- 선택 화면의 Soft Glow·Enter/Space·focus-visible을 유지하고 모바일 touch pointerenter에서는 hover를 남기지 않는다. 모바일 선택 직후에도 포인터 강조를 해제하며, 키보드 종료 복원 시에는 기존 focus-visible 규칙을 따른다. 물고기/배경은 선택 대상이 아니다.

### 적용 수치

| 항목 | 적용값 |
|---|---|
| 범위·간격 | 기존600px 이하 stylesheet 연결. 이전 전시→VR150px, 다음 섹션과150px 유지. 소개글 하단→이미지80px, 소개문 좌우30px. |
| 소개문 | 라벨20px·양옆 선20px·간격10px. 제목24px/36px·400·위60px. 설명16px/27.2px·300·자간0·위40px. 기존 문구/br 유지. |
| 선택 이미지 | 높이min(220vw,1100px). 400px에서880px, 320px에서704px, 600px에서1100px. 일반 스크롤이며 track 높이=stage 높이, Sticky·추가 감상 거리 없음. |
| 이미지/SVG | 동일한 전체 영역에서 PNG cover/center와 SVG xMidYMid slice를 사용한다. viewBox1086×1448. 기존 사람·고래·해파리 경로를 같은 scale/offset으로 크롭하며 상하200px 그라데이션을 유지한다. |
| 모달 | 기존 전체 viewport native dialog, 높이100dvh(기존100vh fallback),400ms Fade 및 종료 수명주기 유지. 시안의 소개문 아래 영상 영역을 모달 전체 영역의 배치 기준으로 대응했다. |
| 상단 로고 | 기존 메탈릭 SVG, 폭min(40vw,160px). 400px에서는160px, 320px에서는128px. 원본 내부 투명 여백4%를 보정해 보이는 좌측을30px에 맞춘다. |
| 체험명 | 로고 아래 grid 두 번째 행. 구분선24px·선과 제목 사이12px, 글자16px/24px·300. 400px에서 제목 박스x약75.59/y65.33px. 360px 이하에서는 행 간격을2→10px로 늘려 상단 버튼과 겹치지 않게 한다. |
| 상단 버튼 | 우측20px·상단20px, safe-area 값이 더 크면 해당 inset 사용. 조작 영역44×44px·간격0, SVG28px. 400px에서 중심270/314/358px. 기존 가는 X 마스크를 재사용하고 색상은Silver 유지. |
| 하단 UI | 기존 재생/정지 버튼에 Tablet의 손가락·화살표 마스크68×50px을 그대로 재사용한다. 접근성 이름/pressed 상태/재생 동작 유지. 안내16px/24px·300, 중앙 정렬. 기본 하단40px 또는safe-area-bottom+16px 중 큰 값. 버튼 하단은 안내 하단+48px이므로 아이콘과 안내 박스 사이24px. |
| 하단 문구 | 고래·해파리는 기존 확정 문구 “화면을 좌우로 밀어 주변을 둘러보세요.” 유지. 인물은 현재 HTML의 기존 안내 문구 유지. 안내는 시각적으로 남기되 실제 드래그/시점 변경 기능은 추가하지 않았다. 최종 유지/삭제는 전체 검수 때 결정한다. |
| 영상 | 고래vr_02.mp4·해파리vr_03.mp4·인물vr_04.mp4. cover, 고래54% center·해파리85% center·인물center. 모바일 transform/휠 확대 없음. 상단min(200px,25dvh)·하단min(240px,28dvh) 그라데이션으로 UI 가독성을 유지한다. |

### 검증 결과와 한계

- Windows Chrome 헤드리스·로컬 HTTP·모바일 viewport/터치 에뮬레이션에서320·360·390·400·430·600px(높이912px)을 확인했다. 모든 폭에서 이미지/SVG 박스가 동일하고 pad 이미지·viewBox가 일치하며, 일반 스크롤·추가 트랙 없음·문서 가로 넘침0·섹션 간격150px·소개글→이미지80px을 확인했다.
- 각 폭에서 원본 좌표의 사람/고래 몸통·지느러미/해파리 갓 등5개 선택 지점과 물고기/빈 배경3개 지점을 실제 elementFromPoint 판정으로 확인했다. 세 대상의 native touch 진입을 모두 확인했다. 기존 경로는 잔머리·가는 촉수의 모든 반투명 픽셀을 정밀 분할한 마스크는 아니며 이번에 해당 윤곽을 변경하지 않았다.
- 여섯 폭×세 영상에서 지연 로딩 전src 없음, 선택한 영상의 실제 MP4 디코딩·자동 재생·loop·기본 음소거·1배속, 손가락 버튼의 정지/시간 유지/재개, 음소거 왕복, wheel 입력 후transform 없음, X 종료 후 정지·0초·src 해제·저장 스크롤 및 선택 대상 포커스 복원을 확인했다. 전체 viewport 비디오 박스와cover를 측정했고 상단/하단 UI 이탈·버튼/제목 겹침이 없었다.
- 400px 선택 화면을04-1과, 모달 UI를04-2의 영상 영역과 직접 비교했다. 320/400/600px의 재생 캡처와 세 영상의6개 시점 원본/모바일 cover 비교도 직접 열어 보았다. 고래는 약5초 동안 오른쪽→정면→왼쪽으로 이동하므로 고정 세로 cover에서 양 끝 시점의 머리·몸통·지느러미 크롭이 남는다. 해파리는 오른쪽 큰 갓을 우선하며 일부 갓 가장자리·촉수/주변 개체가 잘린다. 자동 패닝이나 탐색으로 보정하지 않았다. JPG와 다른 영상 프레임/폰트 렌더링까지 픽셀 동일하다고 판단하지 않는다.
- 세 영상 모두 실제 끝 직전 seek 완료 후 반복 경계에서0초대로 돌아와 재생됨을 확인했다. 자동 재생 거절은play()의NotAllowedError를 모의하고 버튼 재시도로 실제 재생을 확인했다. 고래의 실제 로딩 실패에서는 기존 모달 자동 종료, 인물 실패에서는 기존vr_04.png·오류 안내·버튼 비활성 처리를 확인했다. 기존 실패 수명주기는 변경하지 않았다.
- Tab으로 고래 포커스 이동→Soft Glow/focus-visible→Enter 진입→ESC 종료 및 스크롤 복원을 확인했다. 세 영상 재생 중400×768↔600×400↔400×912 전환에서도 재생과 UI 배치를 유지했다. 일시정지 상태의 영상 위 터치 드래그는시간·transform을 변경하지 않았다.
- Chrome safe-area override로top44/left20/right34/bottom34px을 적용했을 때 상단 버튼이inset 안에 남고 하단 안내/아이콘도 잘리지 않음을 측정·캡처했다. 실제 모바일 주소창·회전·노치의 실기기 동작 검증과 구분한다.
- 601·768·1024·1025·1920px에서 작업 전 HTML/mobile.css/main.js 비교 페이지와 현재 페이지의 주요 영역 좌표·계산 스타일 및 PC/Tablet SVG 경로가 동일했다. 601px에서는 세 영상의 실제 재생 중 UI/영상 상태도 작업 전과 동일했다. 체험을 연 채400→601→1025→600→400px 이동 시 재생 유지, PC에서 휠 확대, 모바일 복귀 시transform 해제와 종료 복원을 확인했다.
- **전체화면 성공은 미검증**이다. 세 영상의 native touch 전체화면 요청이 테스트 Chrome에서 거절됐으며 기존 안내 제목·일반 모달·재생 유지 경로를 확인했다. 전체화면 API는 수정하지 않았다. 허용되는 실기기/브라우저에서 진입·해제·브라우저 이탈 확인이 남아 있다. 실제 iOS Safari/Android 자동 재생 정책·음원 청취·주소창 동작도 미검증이다.
- Runtime 예외0, node --check(js/main.js·검증 도구)·git diff --check 통과. 변경 파일은 index.html, css/mobile.css, js/main.js, PROGRESS.md다. 검증 도구tools/check-mobile-vr.cjs 및reports/mobile-vr/의 사본·결과·캡처는 웹사이트에서 연결하지 않는다. [400px 선택 화면](reports/mobile-vr/selection-400.png), [400px 고래 UI](reports/mobile-vr/whale-400.png), [안전 영역 확인](reports/mobile-vr/safe-area-400.png), [검증 결과](reports/mobile-vr/checks.json), [범위 확인](reports/mobile-vr/scope-check.json).

## 10-4. Responsive — Mobile Exhibition 구현 및 검증 (2026-12-22)

- AGENTS.md·최신 PROGRESS.md와 PC/Tablet 전시 HTML·CSS·슬라이드 코드를 확인하고, 모바일 `03_전시.jpg`(400×1316)와 첫 전시 원본 PNG를 직접 열어 비교했다. 기존 이미지·전시 순서·제목·본문·조작부를 그대로 사용하며 모바일에서는 한 장씩 표시한다. 신규 웹 에셋은 생성하지 않았다.
- css/mobile.css 끝에 Exhibition 전용 규칙을 추가했다. js/main.js의 Exhibition 블록에서만 기존 Tablet 슬라이드 조건을1024px 이하로 확장했다. Tablet stylesheet의601~1024px 조건 및 다른 섹션의 JS 조건은 유지한다. 가시 영역 판정의 상단 제외 높이는 Mobile50px/Tablet80px로 구분하며600/601px 전환 때 observer를 다시 연결한다.
- 기존3000ms 단일 자동 타이머·무한 순환·600ms 전환·화살표·스와이프·수동 재생/정지를 재사용했다. 모바일에서 세로 pan-y가 pointercancel을 발생시켜도 손가락을 뗄 때까지 정지하도록 passive touchstart/end/cancel 상태만 추가했다. 조작 종료 후3초부터 다시 진행하며 수동 정지는 재생 버튼을 누를 때까지 유지한다. preventDefault·스크롤 잠금·새 인터랙션은 추가하지 않았다.
- **Mobile Exhibition까지만 완료**했다. 다음 작업 지시를 기다리며 VR Experience 및 이후 영역은 변경하지 않는다. 완료된 Mobile Common/Main Visual/About CSS, About JS, VR 이후 JS, index.html 전체가 작업 전 사본과 동일함을 비교했다. PC/Tablet CSS·공통 JS·기존 에셋도 수정하지 않았다. 사용자 기존 미커밋/미추적 파일을 보존했으며 Commit·Push는 실행하지 않았다.

### 적용 수치와 재생 버튼 배치

| 항목 | 적용값 |
|---|---|
| 범위·섹션 간격 | 기존600px 이하 stylesheet 연결. 이전 About→Exhibition150px, 다음 섹션과150px은 공통 gap 그대로. 소개글 하단→이미지80px. |
| 소개문 | 좌우30px·중앙 정렬. 라벨20px, 양옆 선20px·간격10px. 제목24px/36px·400·위60px. 설명16px/27.2px·300·자간0·위40px. 기존 문구/br 유지. |
| 이미지/Sticky 영역 | 높이min(880px,100svh - 50px), vh fallback 포함. 기존 Sticky top50px와 추가 감상 거리300px 유지. 이미지 카드 높이는 영역보다40px 작게 하여 시안의 관람객·벽·바닥 비율을 맞췄다. |
| 400×912 높이 | Sticky 영역862px, 사진 카드822px, 트랙1162px. 높은 비교 화면에서는 영역880px·사진840px. 원본 비율을 유지하는 cover. |
| 이미지 크롭·그라데이션 | 첫 전시50% center, 두 번째는 기존68% center, 세 번째는center. 기존 상단44%/하단32% 그라데이션으로 텍스트 및 배경 연결을 유지한다. |
| 전시 설명 | 카드 상단20px·좌우30px, 좌측 정렬. 번호18px/27px·선98px·간격20px. 영문명32px/38.4px·700·위20px, 한글명22px/33px·600·위28px, 본문16px/27.2px·300·위24px. |
| 전환 | 이미지600ms. 텍스트300ms Out 후300ms In. reduced motion에서는0ms. 비활성 카드는inert로 조작/접근성 트리에서 제외한다. |
| 하단 조작부 | 너비min(304px,100% - 60px), 가로 중앙. 44px 버튼 +22px 간격 +막대/번호 +22px 간격 +44px 버튼. 400px에서좌측x48px, 화살표 중심x70/330px. |
| 막대·번호 | 400px에서막대48×3px·간격14px. 좁은 화면에서는 가용 폭 안에서막대 폭을 줄인다. 번호14px/20px, 막대 아래8px, 번호/막대 영역 상단20px. |
| 하단 위치 | 기본40px. 이미지가 viewport 하단까지 차면84px로 올려 기존 fixed TOP 버튼과 겹치지 않게 한다. 실제 식은max(40px, 영역높이 + 헤더높이 + 84px - 100svh), vh fallback 포함. |
| 재생·정지 버튼 | 기존 아이콘과44×44px 조작 영역 유지. 다음 화살표와 가로 중심을 맞춰 약57px 위에 둔다. 400×912 Sticky 상태의 버튼 박스는x308/y720px, 화살표는x308/y777px다. 시안에는 이 버튼이 없지만 기능 유지 지시에 따라 별도 장식을 추가하지 않고 배치했다. |
| 낮은 화면 | 높이500px 이하에서는 최소 이미지 영역420px·간결한 설명 여백·28px 영문명/20px 한글명을 사용한다. 배경 상단 그라데이션을 강화해 밝은 사진 위 가독성을 확보한다. 조작부는 재생 버튼까지 한 행, 하단84px. 화면보다 긴 경우 일반 스크롤로 Sticky가 해제된 뒤 하단 조작부에 도달한다. |

### 검증 결과와 한계

- Windows Chrome 헤드리스·로컬 HTTP·모바일 viewport/터치 에뮬레이션에서320·360·390·400·430·600px(높이912px)을 확인했다. 각 폭에서01→02→03→01 및 이전 화살표의01→03 이동, 활성 카드/원본 이미지/전시 번호/막대/페이지 동기화,600ms 계산 스타일과 실제 opacity 중간값을 확인했다.
- 400px 전체 구성 캡처를 모바일 JPG와 직접 비교했고, 여섯 폭의 첫 전시 및400px의 나머지 두 전시 캡처도 직접 열어 확인했다. 첫 사진을 가로 중앙에 두고 사진 높이를 조정해 관람객과 곡면 벽의 위치를 맞췄다. 글꼴 렌더링까지 픽셀 동일하다고 판단하지 않는다.
- 여섯 폭 모두 문서 가로 넘침0, 조작부 좌우30px 이상 확보, 설명과 조작부 비겹침, 앞뒤 간격150px·소개글→이미지80px을 확인했다. 기존 TOP과 다음 화살표가 겹쳐 터치가 TOP으로 전달되던 문제를 조작부 하단 여유만으로 해결했다. 완료된 TOP CSS/JS는 변경하지 않았다.
- 400px에서 실제 touchStart/Move/End 입력으로 좌/우 스와이프를 확인했다. 세로 드래그는315px 페이지 스크롤을 발생시키고 수동 정지 중 전시 인덱스를 바꾸지 않았다. 기존48px 최소 수평 이동·가로/세로1.3배 판정을 그대로 사용한다. pan-y pinch-zoom과 passive touch 상태 처리로 세로 스크롤/확대를 막지 않는다.
- 실제 시간으로 자동02→03→01 순환을 확인했다. 연속 전환 시작 간격은 약3015/3009ms였다. 터치를3.25초 유지하는 동안 정지, 종료2.2초 시점까지 유지 후3초대에 재개, 세로 pan으로 pointercancel이 발생한 상태에서3.25초 터치 유지/종료 후 재개도 확인했다.
- 수동 정지 후 화살표로 이동하고3.25초 이상 기다려도 정지 상태가 유지됐다. 재생 버튼을 누른 후 재개, 화면 밖3.25초 동안 정지와 재진입2초까지 유지 후3초대 재개도 확인했다. 재생/정지 버튼을 삭제하거나 자동으로 정지 상태를 해제하지 않는다.
- 키보드 Tab으로 이전→다음→재생/정지 이동, Enter/Space 동작과 focus-visible/기본 outline 유지를 확인했다. 버튼 배경transparent·투명 tap highlight를 적용하고 별도 hover 스타일을 추가하지 않았다. reduced motion에서는 전환0초·즉시 새 카드 표시를 확인했다.
- 높이768·640·500·320px에서는 세 전시의 설명/조작부 비겹침과 버튼 터치를 추가 검증했다. 낮은 화면의 조작부를 일반 스크롤로 노출시킨 뒤 실제 터치로 정지/이동하고 TOP과 버튼 박스가 겹치지 않음을 확인했다. 320px 높이에서 설명과 하단 조작부를 한 화면에 강제로 축소하지 않았다.
- 601·768·1024·1025·1920px에서 작업 전mobile.css/main.js 비교 페이지와 현재 페이지의 Header/Main Visual/About/Exhibition/VR/Footer 주요 좌표·계산 스타일이 같았다. 비교는600ms 전환 종료 후 수행했다. 601px Tablet 화살표,601→600px의 인덱스 유지,1025px 복귀 시 조작부 숨김/3열/모든 카드 inert 해제와 PC 확대·ESC 복귀도 확인했다.
- Runtime 예외0, node --check(js/main.js·검증 도구)·git diff --check 통과. 실제 iOS Safari/Android 기기의 터치 판정·주소창·기본 탭 하이라이트는 미검증이며 에뮬레이션과 구분한다.
- 변경 파일: css/mobile.css, js/main.js, PROGRESS.md. 검증 도구: tools/check-mobile-exhibition.cjs. 사본·캡처·결과는 reports/mobile-exhibition/에 보관하며 웹사이트에서 연결하지 않는다. [400px 시안 비교용 전체 화면](reports/mobile-exhibition/comparison-400.png), [400px 조작부 배치](reports/mobile-exhibition/slide-01-400.png), [검증 결과](reports/mobile-exhibition/checks.json), [범위 확인](reports/mobile-exhibition/scope-check.json).

## 10-3. Responsive — Mobile About 구현 및 검증 (2026-12-22)

- AGENTS.md·최신 PROGRESS.md와 기존 PC/Tablet About HTML·CSS·JS를 확인하고, 모바일 `02_어바웃.jpg`(400×1231)와 기존 이미지2개를 직접 열어 비교했다. 요청의3단계와 실제 구현의2단계가 달라 확인했으며, 사용자가 **현재 구현된2단계 콘텐츠 유지**를 선택했다. The Origin / 공간의 기원 → The New Dimension / 새로운 차원의 탄생 순서·문구·이미지를 그대로 유지한다. The Past·The Reconstruction은 추가하지 않는다.
- css/mobile.css 끝에 About 전용 규칙을 추가했다. js/main.js에서는 About 초기화 안에만600px 이하 조건을 추가해 실제 장면 높이에 맞는 감상 거리(px)를 전달한다. 601px 이상에서는 모바일 inline 거리값을 제거하여 기존 CSS의1200px로 복귀한다. 이미지400ms ease-in-out·텍스트125ms Out+125ms In·전환 중400ms 역전 방지와 완료 후 재판정·50%/48% 왕복 경계는 기존 코드 그대로다.
- **Mobile About까지만 완료**했다. 다음 작업 지시를 기다리며 Exhibition 및 이후 영역에는 착수하지 않는다. 완료된 Mobile Common/Main Visual CSS가 작업 전 사본과 동일하고, index.html 전체 및 js/main.js의Exhibition 이후 코드도 동일함을 비교했다. PC/Tablet CSS·공통 JS·웨이브 JS·이미지/SVG/영상 원본을 수정하지 않았고 신규 웹 에셋·라이브러리·Commit·Push도 없다. 기존 미커밋 작업은 보존했다.

### 적용 수치

| 항목 | 적용값 |
|---|---|
| 범위·간격 | 기존600px 이하 stylesheet 연결 재사용. 이전 Main Visual→About150px, About→다음 섹션150px은 기존 site-main gap 유지. 소개글 박스 하단→이미지80px. |
| 소개문 좌우 | 30px. 400px에서 내부340px. 시안에 맞춰 중앙 정렬하며 좁은 화면에서는 기존 문구가 자연스럽게 줄바꿈된다. |
| 라벨 | 20px, 기존 display 폰트. 양쪽 선20px, 선과 글자 사이10px. |
| 소개 제목·본문 | 제목24px/36px·700, 라벨 다음60px. 본문16px/27.2px·300·자간0, 제목 다음40px. 기존 br와 문구 유지. |
| 이미지/Sticky 높이 | min(840px, 100svh - 50px), vh fallback 포함. 400×912에서840px. 폭에 비례해 높이를 줄이지 않아 좁고 긴 화면의 하단 빈 공간을 줄인다. Sticky top50px. |
| 감상 거리 | 실제 장면 높이를360~720px 범위로 제한. 높이912px에서는720px, 768px에서는718px, 640px에서는590px, 320px에서는360px. 전체 트랙=장면 높이+감상 거리이며 별도 빈 트랙을 추가하지 않는다. |
| 전환 위치 | 감상 거리50%에서 두 번째 장면, 역방향48% 미만에서 첫 번째 장면. 400×912 기준 하향360px/상향345.6px, 완충14.4px. |
| 크롭 | 같은 전체 영역에서object-fit:cover, 복도56.5% top·고래53% top. 복도 소실점을 중앙에, 고래 머리와 상단 몸통을 화면 안에 둔다. 원본 비율 유지. |
| 그라데이션 | 기존 상하·좌측 그라데이션 구조 유지. 상단100px·하단200px, 좌측Background65%에서 가로85% 지점까지 투명해지는 레이어로 모바일 가독성을 조정했다. 원본 필터·색상 변경 없음. |
| 스토리 설명 | 이미지 하단 좌측30px. 하단min(70px,8svh), vh fallback 포함. 400×912에서는70px. 두 장면 모두 같은 위치·272.56px 높이를 사용한다. |
| 스토리 글자·여백 | 번호20px/30px, 영문명20px/24px·위18px, 선60px·위24px. 한글명32px/48px·위26px, 본문16px/27.2px·300·위20px. |
| 낮은 화면 | 높이500px 이하에서 하단16px, 번호18px, 장면 제목28px, 본문 행간24px. 영문명/선/제목/본문의 위 간격을10/12/14/12px로 줄여 기존 콘텐츠를50px 헤더 아래에 유지한다. 다른 영역의 규칙은 변경하지 않았다. |

### 검증 결과와 한계

- Windows Chrome 헤드리스·로컬 HTTP·모바일 viewport/터치 에뮬레이션에서320·360·390·400·430·600px(높이912px)을 검증했다. 각 폭의 첫 장면 캡처와400px 두 번째 장면·낮은 화면 캡처를 직접 열어 보았고, 400px 전체 구성 캡처를 모바일 시안과 직접 비교했다. 복도 크롭은 초기59%에서56.5%로 조정해 소실점을 중앙에 맞췄다. JPG와 브라우저의 글꼴 렌더링까지 픽셀 동일하다고 판단하지 않는다.
- 여섯 폭 모두 문서 가로 넘침0, 스토리 콘텐츠 좌우30px 확보·이미지 안에서 세로 이탈 없음, 앞뒤 간격150px·소개글→이미지80px을 확인했다. 두 장면이 같은 프레임과 설명 위치를 사용한다. 전체 About 높이는 소개문·이미지·720px 감상 거리의 합계이며 화면 전체 높이로 강제하지 않는다.
- 각 폭에서 하향 전환 중 이미지opacity0~1 중간값과 텍스트Fade를 확인하고, 완료 시 두 번째 이미지opacity1/활성 텍스트opacity1·비활성inert/aria-hidden을 확인했다. 49% 위치에서 두 번째 장면 유지, 47%에서 첫 번째로 복귀, 감상 거리+80px 이동 시 Sticky top이50px보다 위로 해제됨과 다음 섹션 간격150px 유지를 확인했다.
- 400px에서 실제 CDP touchStart/Move/End 드래그로 scrollY1306→1741px 하향 이동 및 두 번째 장면, 역방향1456px 이동 및 첫 번째 장면 복귀를 확인했다. 스크롤은 브라우저 기본 동작을 유지하며 터치/휠을 차단하지 않는다. 전환 중 빠른 역방향 이동 후 최종 위치에 맞는 첫 번째 장면 정착과 reduced motion의 즉시 왕복도 확인했다.
- 400px의 높이768·640·500·320·912px에서 두 장면의 설명이50px 헤더 아래와 뷰포트 안에 들어옴을 확인했다. 안정적인svh 높이를 사용하며, 실제 모바일 주소창 출입/회전과 iOS Safari·Android 실기기 동작은 아직 검증하지 않았다.
- 600→601→400px resize에서 감상 거리720→1200→720px 복귀를 확인했다. 601·768·1024·1025·1920px에서는 작업 전mobile.css/main.js를 제공하는 비교 페이지와 현재 페이지의 Header/Main Visual/About/Exhibition/Footer 주요 요소 좌표·크기·계산 스타일이 동일했다. 기존 PC/Tablet 기능을 유지하며 새 모바일 조건은 About만 담당한다.
- Runtime 예외0, node --check(js/main.js·검증 도구)·git diff --check 통과. 자동 검사 및 에뮬레이션과 실기기 검증을 구분한다.
- 웹사이트 변경 파일: css/mobile.css, js/main.js, PROGRESS.md. 검증 도구: tools/check-mobile-about.cjs. 작업 전 사본·화면·결과는 reports/mobile-about/에 보관하며 웹사이트에서 연결하지 않는다. [400px 시안 비교용 전체 화면](reports/mobile-about/comparison-400.png), [400px 고래 장면](reports/mobile-about/dimension-400.png), [검증 결과](reports/mobile-about/checks.json), [범위 확인](reports/mobile-about/scope-check.json).

## 10-2. Responsive — Mobile Main Visual 구현 및 검증 (2026-12-22)

- AGENTS.md와 최신 PROGRESS.md를 확인하고 모바일 01-1(400×912)·01-2(400×768) JPG를 직접 열어 보았다. 01-1의 세로 배경, 링/워드마크, 위·아래 영문 문구를 기준으로 구현했다. 01-2의 완료된 Mobile Common은 유지한다. 이번 작업은 **Mobile Main Visual까지만 완료**했으며 다음 작업 지시를 기다린다.
- 웹사이트 변경은 css/mobile.css 끝에 추가한 Main Visual 전용 규칙뿐이다. 기존 index.html의600px 이하 stylesheet 연결을 재사용한다. 기존 Mobile Common CSS가 변경 전 사본과 동일함을 확인했다. HTML·JavaScript·PC/Tablet CSS·About 및 이후 섹션·이미지/SVG/영상 원본은 수정하지 않았으며 신규 웹 에셋·라이브러리·Commit·Push도 없다. 시작 시 존재한 미커밋 작업은 보존했다.

### 적용 수치

| 항목 | 적용값 |
|---|---|
| 높이 | 100vh fallback → 100svh. 주소창 출입 중 작은 viewport 높이를 기준으로 구도를 유지한다. 헤더 높이를 차감하거나 상단 패딩을 추가하지 않는다. |
| 배경 영상·대체 이미지 | 같은 전체 영역, object-fit:cover, object-position:20% center. 360px 이하에서는24% center로 조정해 영상에서 유영하는 가오리 몸통을 확보한다. 원본 비율과 기존 상하200px 그라데이션 유지. |
| 링/브랜드 중앙 | 섹션 높이36.5%, 가로 중앙. 400×912에서 중심y약333px. |
| 링 레이어 폭 | min(85vw, 42svh, 50svh - 60px), vh fallback 포함. 400×912에서340px, 원본1998:787 비율 유지. 높이320px 같은 짧은 화면에서는 별도 높이 한계로 문구와 겹침을 방지한다. |
| 메인 워드마크 | 링 폭의88.2353%, 400×912에서300px. 원본 비율 유지, translateX(-2%)로6px 왼쪽 정렬 보정. 실제 이미지 박스x44px/y약292.24px/높이81.25px이며 원본 투명 여백을 포함한다. |
| 영문 문구 | font-size:min(4vw,16px), line-height:1.5, 자간/들여쓰기0.3em, 한 줄 유지. 400px에서16px/24px·자간4.8px, 320px에서는12.8px. |
| 위·아래 문구 중앙 | 각각 높이21.9%/46.5%. 400×912에서y약199.72px/424.08px. 텍스트 박스 폭은약272.53px/382px이며 가로 중앙 정렬. |

- 기존 영상 autoplay/muted/loop/playsinline/preload, 실제 프레임 확인 뒤300ms 전환, 실패 시main.png, 링의 PNG 질감/후경→로고→전경 합성·8초 흐름·30fps·ResizeObserver를 그대로 재사용한다. 모바일을 위한 JS 변경은 필요하지 않았다. reduced motion의 정적 링과 즉시 영상 전환도 유지했다.
- 400px 영상 재생/대체 이미지 캡처를 직접 열어01-1과 비교했다. 1차27% 크롭에서 왼쪽으로 치우친 가오리를20%로 보정했으며 링 폭과 로고 정렬을 조정했다. 원본 영상은 피사체가 움직이므로 JPG와 모든 프레임의 위치·밝기가 동일하다고 판단하지 않는다. 320·360px은 더 좁은 cover 영역에 맞춰24% 크롭을 사용한다.

### 검증 결과와 한계

- Windows Chrome 헤드리스·로컬 HTTP·모바일 viewport/터치 에뮬레이션에서320·360·390·400·430·600px(높이912px)을 확인했다. 여섯 폭의 실제 캡처를 직접 열어 배경 크롭·수면 빛·가오리·바위와 링/로고/문구를 확인했다. 문서 가로 넘침0, 주요 콘텐츠 박스의 화면 이탈0, 위 문구→링→아래 문구 비겹침, Main Visual 상단y0/헤더 뒤 배경 연결을 측정했다. 링/로고의 의도한 전후 겹침은 유지된다.
- 모든 모바일 폭에서 실제 영상 재생과 has-video-frame/대체 이미지opacity0, 시간차 캔버스 픽셀 변화로 웨이브 애니메이션을 확인했다. 400px에서 영상 끝 직전으로 이동한 뒤0초대로 반복 재생됨을 확인했다. 일시정지 및 존재하지 않는 영상 경로의 실제 로딩 실패에서 대체 이미지opacity1/has-video-frame 해제를 확인했다. reduced motion에서는 링 PNG 표시·두 캔버스 숨김·전환0초를 확인했다.
- 400px에서 높이768·640·320·912px 전환을 추가 검증했다. 각 높이에서 Main 높이 일치·주요 요소 화면 이탈 없음·링/문구 박스 비겹침을 확인했다. 영상/대체 이미지의 영역과 크롭도 동일하다. 주소창 대응은CSS의svh와 viewport 높이 변경으로 확인했으며, 실제 주소창 열림/닫힘 동작을 실기기로 검증한 것은 아니다.
- 601·768·1024·1025·1920px에서 변경 전mobile.css를 제공하는 비교 페이지와 최종 페이지의 Main Visual 주요12개 요소 좌표·크기·글자/크롭/transform 값이 동일했다. 기존 PC/Tablet 레이아웃과 관련 JS는 유지했다. Runtime 예외0, node --check(검증 도구)·git diff --check 통과. iOS Safari/Android 실기기의 자동재생 정책·주소창 동작은 후속 검증 항목이다.
- 변경 파일: css/mobile.css, PROGRESS.md. 추가 검증 도구: tools/check-mobile-main-visual.cjs. 변경 전 사본·화면·결과는 reports/mobile-main-visual/에 보관하며 웹사이트에서 연결하지 않는다. [400px 재생 화면](reports/mobile-main-visual/main-400.png), [400px 대체 이미지](reports/mobile-main-visual/fallback-400.png), [검증 결과](reports/mobile-main-visual/checks.json).

## 10-1. 모바일 아코디언 하단 여백·스크롤바 조정 (2026-12-22)

- css/mobile.css의 공통 하위 목록 마지막 항목 margin-bottom을38→8px로 줄였다. EXPLORE·RESERVATION·INFORMATION 모두 열린 상태에서 마지막 하위 메뉴와 구분선 사이의 여백이30px 감소한다. 기존 translateY(-26px)를 포함한 마지막 링크 박스 하단→구분선의 실제 간격은64→34px이다. 닫힌 대메뉴 행·배치·대메뉴와 첫 하위 메뉴 간격·하위 항목 간격·0.35s ease-in-out은 변경하지 않았다.
- 메뉴 내부 overflow-y:auto를 유지하면서 scrollbar-width:none 및 ::-webkit-scrollbar의 display:none/크기0으로 기본 스크롤바만 시각적으로 숨겼다. 스크롤바용 여유 폭을 추가하지 않아 닫힘/펼침·스크롤 발생 여부에 관계없이 메뉴 폭과 가로 위치를 유지한다. 기존600px 이하 연결 조건도 그대로다.
- 실제 Chrome400px에서 변경 전/후 닫힌 대메뉴의 좌표·크기가 동일하고, 세 아코디언의 첫/중간/마지막 링크 좌표·크기가 유지되며 하단 간격만30px 줄었음을 측정했다. 400×912의 세 그룹과400×320의 넘치는 메뉴 모두 내부 폭340px·좌측30px을 유지했고 스크롤바 점유 폭은0이었다. 펼친 화면 캡처를 직접 열어 확인했다.
- 400×320에서 실제 터치 드래그로 내부 scrollTop165px, 마우스 휠로100px 이동을 확인했다. 닫힌/열린 상태와 낮은 화면에서 메뉴 폭이 같았으며 기존0.35s ease-in-out도 유지됐다.601·1025px에서 변경 전/후 메뉴 측정값이 동일했다. Runtime 예외0. 실기기 검증은 미실시다.
- 웹사이트 변경 파일은 css/mobile.css와 PROGRESS.md만이다. HTML·JS·PC/Tablet CSS·다른 영역은 수정하지 않았다. 검증 사본과 결과는 reports/mobile-accordion-spacing/에 보관한다. [400px 펼친 메뉴](reports/mobile-accordion-spacing/expanded-400.png), [검증 결과](reports/mobile-accordion-spacing/checks.json). Commit·Push 없음.

## 10-1. 모바일 햄버거 메뉴 세로 여백 조정 (2026-12-22)

- css/mobile.css의 메뉴 세로 여백만 변경했다. 메뉴 상단 padding을10→40px로 늘려 헤더와 첫 대메뉴 사이에30px을 추가했다. 대메뉴 padding은 `0 16px 10px 6px`→`10px 16px 20px 6px`로 변경하여 위·아래 각각10px을 추가했다.
- 고정된 대메뉴 행도 각각20px씩 늘려 첫 행100→120px, ARCHIVE/INFORMATION91→111px, RESERVATION111→131px로 조정했다. 위에서부터 순서대로 배치하며 수직 중앙 정렬·space-between은 추가하지 않았다. 글자 크기·좌우 여백·구분선 스타일·배경·아이콘·0.35s ease-in-out·하위 목록 스타일은 그대로다.
- 실제 Chrome의400px 모바일 viewport에서 첫 대메뉴 버튼의 상단y90px이 접힘·열림 진행 중·열림 완료·닫힘 진행 중 모두 동일함을 확인했다. 400×768 캡처를 직접 열어 배치를 확인했고,400×320에서는 기존 메뉴 내부 스크롤·휠 입력에 따른 scrollTop 증가·배경 잠금과 종료 후 위치 복원을 확인했다. 검사 Runtime 예외0, 공백 검사 통과. 실기기 검증은 미실시다.
- 변경 전 CSS와 대조해 위5개 선언 이외의 차이가 없음을 확인했다. mobile.css의 기존600px 이하 media 조건을 유지하므로 PC/Tablet에는 적용되지 않는다. HTML·JavaScript·다른 CSS·Footer·TOP·메인 섹션은 수정하지 않았다. Commit·Push 없음.
- 웹사이트 변경 파일은 css/mobile.css와 PROGRESS.md다. 검증 사본·결과는 reports/mobile-menu-spacing/에 보관하며 웹사이트에서 연결하지 않는다. [400px 열린 메뉴](reports/mobile-menu-spacing/menu-400.png), [검증 결과](reports/mobile-menu-spacing/checks.json).

## 10-1. Responsive — Mobile Common 구현 및 검증 (2026-12-22)

- AGENTS.md·10-0 분석과 모바일 01-1/01-2/08 JPG를 다시 직접 열어 확인한 뒤 Header·Footer·TOP 및 공통 토큰만 구현했다. 다음 단계는 **10-2. Main Visual**이며 사용자 지시를 기다린다. 아래 10-0의 mobile.css 미생성·구현 대기 표기는 당시 상태다.
- index.html에서 기존 CSS 뒤에 css/mobile.css를 `media="(max-width: 600px)"`로 연결했다. Tablet의601~1024px 조건은 유지했다. HTML 변경은 이 link1개뿐이며 Header/Footer/TOP 마크업·문구·링크·아이콘·모든 메인 섹션은 그대로다.
- js/common.js의 헤더 분기만1024px 이하의 공통 메뉴로 확장했다. 기존 Tablet 아코디언·그룹 DOM 재배치·inert·햄버거/X·앵커·ESC를 재사용한다. 모바일에서 열 때 스크롤 X/Y를 저장하고 root 클래스+fixed body로 배경 스크롤을 잠근다. 닫기·ESC·앵커 이동·범위 이탈 때 잠금 해제와 즉시 위치 복원을 수행하며 잠금 중에도 기존 스크롤 헤더 상태를 유지한다. 600/601px 경계에서는 열린 메뉴를 닫고 잠금을 해제한다. Tablet에는 배경 잠금을 추가하지 않았다.
- 모바일 메뉴는 viewport 전체 배경과 헤더 아래 내부 스크롤을 사용한다. 100vh fallback 뒤100dvh를 적용하고 하단 안전영역을 고려했다. 아코디언은 열림·닫힘 모두0.35s ease-in-out, reduced motion에서는0ms다. 탭 하이라이트와 터치 후 남는 hover 색/배경을 공통 조작 요소에 한정해 정리하고 기본 focus-visible을 유지했다.
- Footer는 브랜드→연락처→운영시간→QUICK LINKS→정책→저작권 단일 열이다. 기존 실제 문구와 링크·aria-disabled를 그대로 유지하고 모바일 시안의 임시 연락처를 넣지 않았다. 정책은 CSS order로 저작권 위에 배치한다. 기존 배경·원본 SVG 로고를 재사용하며 로고 색상/그라데이션을 수정하지 않았다.
- TOP의 원형·기존24px 화살표·Main 경계 표시·smooth 상단 이동·Floor 끝 정지 로직을 재사용했다. TOP JavaScript는 수정 전과 동일하다. 모바일 CSS의 정지 보정8px을 이용해 버튼 하단이 Floor 끝+92px에서 멈추며, Footer 앞150px 중58px을 비워 둔다. 일반 고정 하단은36px과 safe-area 중 큰 값이다.

### 실제 적용 수치

| 항목 | 적용값 |
|---|---|
| 모바일 범위 | 600px 이하, 기준400px |
| 공통 좌우 여백 토큰 | --mobile-inset: min(7.5vw, 30px). 320px에서24px, 400~600px에서30px. Header/Footer/TOP에 적용하며 본문 모든 섹션에 강제하지 않는다. |
| 기본 섹션 간격 / Footer 앞 | 각각150px |
| 소개글→이미지 기본 간격 | --intro-image-gap:80px 정의. 실제 각 섹션 적용은 후속 섹션 작업에서 진행한다. 이번에 개별 섹션의 기존 margin을 변경하지 않았다. |
| 헤더 | 높이50px. 400px에서 로고 그룹 박스x52px·너비244px, 버튼을 제외한 영역의 중앙 정렬 |
| 헤더 로고 | 심볼54px·워드마크190px, 원본 비율 유지. 320px에서는 가용 폭 안에서 비례 축소 |
| 햄버거/X | SVG24px, 조작 영역44×44px. 400px에서 버튼x332px, 보이는 아이콘은 약x342px |
| 메뉴 | 좌우30px(400px 기준), 상단10px. 대메뉴28px/400·자간0.05em, 하위22px/300·행간44px·자간0.05em |
| 메뉴 행 | 첫 행100px, ARCHIVE/INFORMATION91px, RESERVATION111px(각 구분선1px 별도). EXPLORE 하위 목록 아래38px. 400×768에서 시안 구분선y약375/467/579/671px에 대응 |
| 열린 메뉴 배경 | 기존 Secondary80%·blur20px. 전체 viewport 높이, 헤더 아래는 내부 스크롤 |
| Footer | 좌우30px·상단80px. 그룹 간격30px, 운영시간 다음은18px. 심볼48px·워드마크166px |
| Footer 글자 | 제목16px/24px·300, 본문14px/26px·300, 브랜드 문구14px/21px·300. 정책/저작권14px/22px·300 |
| Footer 하단 | 상단 구분선, 패딩20px 0 28px, 정책/저작권 사이18px. 실제 기존 텍스트를 유지하므로 시안의 임시 문구와 글자 폭은 다르다. |
| TOP | 34×34px, 아이콘24px, 우측30px(400px 기준),300ms Fade·기존 smooth 이동 유지 |

- 400px의 헤더·열린 메뉴·Footer를 실제 Chrome 캡처로 열어 시안과 시각 비교했다. 메뉴 구분선과 Footer 로고·브랜드 문구·그룹 제목·구분선의 위치를 조정했다. 로고 자체의 발광은 기존 에셋 그대로이며 JPG와 브라우저 글꼴 렌더링·동영상 프레임까지 픽셀 동일하다고 판단하지 않는다. 설치된 Pretendard의 Light(300)를 모바일 공통 본문에 사용하고 영문 대메뉴는 기존 display 폰트 계열을 유지했다.
- html/body의 overflow-x:clip으로 장식/미대응 본문이 모바일 layout viewport를 가로로 확장해 화면 전체를 축소시키는 현상을 방지했다. clip은 새 스크롤 컨테이너를 만들지 않는다. Main Visual과 나머지 본문은 아직 PC 구조이므로 그 내부의 글자/이미지 잘림과 모바일 재배치는 각 후속 단계에서 해결한다. 이번에 전체 모바일 콘텐츠 검수를 완료한 것으로 기록하지 않는다.

### 검증 결과와 범위

- Windows Chrome 헤드리스·로컬 HTTP·모바일 viewport/터치 에뮬레이션에서320·360·390·400·430·600px(기본 높이912px)을 확인했다. 모든 폭에서 document 가로 넘침0, Footer 요소의 화면 폭 이탈0, 로고/메뉴 버튼 비겹침을 확인했다. 메뉴 내부도 가로 넘침이 없었다.
- 각 폭에서 터치 메뉴 열기/닫기·EXPLORE 열림/닫힘 전환 중간값과 완료 상태·ESC·400px 스크롤 위치 복원을 확인했다. 400px에서는 RESERVATION→INFORMATION 선택과 이전 그룹 접힘도 확인했다. 높이320px에서는 내부 스크롤 가능·휠 입력으로 실제 내부 scrollTop 증가·배경 fixed와 저장 offset 유지·종료 후 원위치 복원을 확인했다. 열린 상태의 높이 변경과400→601px 및601→1025px 전환도 확인했다.
- 400px에서 키보드 Enter로 메뉴 열기→Tab으로 대메뉴→Enter로 펼치기→Tab으로 About 링크→Enter 이동 및50px 헤더 보정을 확인했다. focus-visible 유지, ESC 종료, 투명 탭 하이라이트와 reduced motion0ms를 확인했다. 숨긴 하위 목록의 inert 설정은 코드에서도 확인했다. Footer의 #exhibition/#reservation 링크 보존과 예약 안내의 실제 해시 이동을 확인했다.
- 각 모바일 폭에서 Main 영역 이후 TOP 표시, 터치 클릭 후 smooth 최상단 이동 및 숨김, 문서 끝에서 버튼 하단이 Footer 시작보다 위에 남음을 확인했다. 기존 표시 판정·접근성 상태·Floor 정지 계산 코드는 그대로 재사용한다.
- 601·768·1024·1025·1920px에서 이번 작업 시작 시점의 index.html/common.js를 사용하는 비교 페이지와 현재 페이지를 대조했다. 공통 영역과 메인 각 섹션의 주요 요소 좌표·계산 스타일 및 열린 메뉴 최종 상태가 동일했다. 비교 시 헤더 전환을 완료시켜 중간 프레임을 제외했으며, Chromium이 동일 위치의 container 티켓 auto 좌우 margin을0으로 직렬화하는 차이4개 항목은 제외했다. 실제 티켓 x/y/너비/높이와 다른 스타일은 동일했다. 기존1025px PC 헤더 잘림은 수정하지 않았다.
- 최종 자동 검사: 모바일6개 폭·회귀5개 폭 통과, Runtime 예외0. node --check(js/common.js·검증 도구), git diff --check 통과. 실기기 iOS Safari/Android 및 브라우저 주소창 실제 동작은 미검증이며 에뮬레이션과 구분한다.
- 범위 보존: 작업 전후 SHA-256으로 기존 reset.css·common.css·main.css·tablet.css, js/main.js·main-visual.js·기타JS, 이미지·SVG·로고·시안이 동일함을 확인했다. 다른 섹션의 JS media 조건도 그대로다. 사용자 기존 미커밋 변경과 미추적 파일을 보존했다. Commit·Push 없음.
- 변경/추가 파일: index.html, css/mobile.css(신규), js/common.js, PROGRESS.md. 검증용 tools/check-mobile-common.cjs와 reports/mobile-common/은 웹사이트에서 연결하지 않는다. 결과는 [checks.json](reports/mobile-common/checks.json), [범위 확인](reports/mobile-common/scope-check.json), [400px 헤더](reports/mobile-common/header-400.png), [400px 메뉴](reports/mobile-common/menu-400.png), [400px Footer](reports/mobile-common/footer-400.png)에 보관한다. 헤더 캡처의 Main은 아직 모바일 미구현 상태이며 평가 범위는 헤더다.

## 10-0. Responsive — Mobile 준비 및 시안 분석 (2026-12-22)

### 범위와 현재 상태

- AGENTS.md와 PROGRESS.md의 최신 태블릿 기록, index.html, css/common.css·main.css·tablet.css, js/common.js·main.js·main-visual.js 관련 구조, 에셋 목록과 Floor Guide README를 확인했다. PC·Tablet 각 섹션 구현 상태를 기준으로 분석하며 과거의 미구현·이미지 VR·스크러빙 기록을 현재 구현으로 해석하지 않는다.
- 이번 작업은 분석만 완료했다. PROGRESS.md만 갱신하며 HTML·CSS·JS·원본 이미지·SVG·영상은 수정하지 않는다. mobile.css 및 신규 에셋 생성, 실제 모바일 구현, Commit·Push는 진행하지 않는다. 시작 시 존재한 미커밋 변경과 미추적 시안·에셋·검증 파일을 보존한다.
- 확정 구간: Desktop 1025px 이상 / Tablet 601~1024px / Mobile 600px 이하. 모바일 시안 기준은 400px이다. 향후 reset.css → common.css → main.css → tablet.css 구조를 유지하고 마지막에 모바일 전용 mobile.css를 600px 이하 조건으로 연결할 예정이다.
- 현재 600px 이하에는 태블릿 CSS와 관련 JS 분기가 적용되지 않아 PC 구조가 남는다. 모바일 CSS만 추가해도 햄버거 메뉴·전시 슬라이드·VR 대상 좌표·아카이브·티켓·층 탭은 자동으로 재사용되지 않는다. JS가 tablet.css 링크의 media 문자열을 직접 참조하기 때문이다. 향후 태블릿 CSS의 적용 범위를 늘리지 않고 기능별 모바일 조건을 명시하여 필요한 동작을 공유해야 한다. 각 경계 전환 때 원래 PC/Tablet 상태 복원도 확인한다.
- 태블릿 최종 통합 검수와 1025px PC 헤더 잘림은 별도 검수 범위로 남긴다. 과거 검증 기록을 모바일 검증으로 대체하지 않는다.

### 모바일 시안 목록 — 11개 모두 직접 열어 확인

폴더: `시안/모바일/`. 모두 JPG이며 폭은 400px이다. 파일 크기만 확인한 것이 아니라 아래 11개를 각각 이미지 뷰어로 열어 시각적으로 확인했다. 긴 JPG의 전체 높이를 곧바로 실제 모바일 viewport 높이 또는 섹션 고정 높이로 사용하지 않는다.

| 파일명 | 해상도 | 확인한 화면 |
|---|---|---|
| 01-1_헤더_메인.jpg | 400×912 | 중앙 로고·우측 햄버거, 세로 메인 영상 구도와 링·문구 |
| 01-2_헤더_메인.jpg | 400×768 | X 닫기와 EXPLORE가 열린 세로 메뉴 |
| 02_어바웃.jpg | 400×1231 | 소개문·복도 이미지·하단 좌측 The Origin 설명 |
| 03_전시.jpg | 400×1316 | 한 장 전시, 상단 좌측 설명과 하단 화살표·막대·번호 |
| 04-1_vr.jpg | 400×1272 | 세로 VR 선택 이미지, 고래·사람·해파리와 하단 안내 |
| 04-2_vr.jpg | 400×1287 | 고래 체험, 로고 아래 체험명·우측 3개 아이콘·하단 손가락 안내 |
| 05-1_아카이브.jpg | 400×1072 | 중앙 소개문, 세로 생물 카드와 하단 웨이브·선택 안내 |
| 05-2_아카이브.jpg | 400×1191 | 아귀 상세 패널·정보 행·X·이전/다음·번호 |
| 06_예약.jpg | 400×1060 | 세로 티켓, 상단 브랜드·하단 예약 2행·바코드 |
| 07_스토어.jpg | 400×854 | 가로 5개 층 탭·외관 사진·하단 설명 |
| 08_탑버튼_푸터.jpg | 400×869 | 우측 TOP, 세로 단일 열 푸터·정책·저작권 |

### 크기·여백 판독 기준

- 아래 수치는 400px JPG의 시각적 추정/좌표 판독이며 피그마 원본의 정확한 CSS font-size·font-weight·line-height 확정값은 아니다. 원본 텍스트 스타일 정보가 없으므로 정밀 수치를 확정한 것으로 기록하지 않는다.
- 일반 소개 제목은 약24px, 영문 섹션 라벨은 약20px, 소개/본문은 약16px 수준으로 보인다. 기존 PC 36px 제목·22px 설명과 Tablet 28~36px 제목·18~22px 설명보다 작다. About 장면 한글 제목·전시 영문명은 약32px, 전시 한글명은 약22px, 푸터 본문/보조 문구는 약14px 수준이다. 기존 공통 본문18px 하한과의 모바일 예외는 구현 지시에서 확인한다.
- 많은 텍스트·티켓·층 안내는 좌우 약30px(내부 폭340px)을 사용하지만 VR/Archive 이미지와 Archive 상세는 화면 폭을 활용한다. 헤더 로고도 별도 배치다. 모든 섹션에 동일한 패딩이나 max-width를 강제하지 않는다.
- 소개문 이후 이미지까지의 여백, 섹션 상단 여백은 서로 다르다. About 라벨 시작 약100px, 제목 약180px, 본문 약260px, 이미지가 드러나는 지점 약380~400px이다. 전시 라벨 약155px·제목 약240px·본문 약315px·카드 설명 시작 약470px, VR 선택 이미지 시작 약405px, Archive 카드 배경 약420px부터다. 배경 페이드 때문에 이미지 시작 경계는 근사값이다.
- JPG가 각기 잘린 독립 화면이므로 섹션 사이 간격을 정확히 역산할 수 없다. PC --section-gap:250px·Footer 앞180px을 모바일에도 그대로 확정하지 않으며, 모바일 전체 연결 기준은 후속 확인한다.

### 에셋 목록과 대응

images 폴더의 래스터 이미지 25개와 MP4 4개를 확인했다. PNG 해상도는 파일에서 읽었고 MP4는 컨테이너의 영상 트랙 크기·재생 길이를 읽었다. 이번에는 영상 전체를 새로 재생·청취 검증하지 않았으며 기존 재생 검증은 위 09-5 기록을 참조한다.

| 구분 | 파일 | 해상도 / 용도 |
|---|---|---|
| 모바일 전용 | images/archive_mobile.png | 860×1828. 모바일 05-1의 아귀 좌하·오징어 중앙상·해파리 우측 카드와 하단 웨이브에 대응. 직접 열어 시안과 비교했다. 상하 여백을 포함하므로 전체를 무조건 비례 축소하는 배치는 재검토한다. |
| 모바일 전용 | svg/abyssion_mobile_ticket.svg | 선언 크기340×467.5, viewBox 0 0 400 550. 내부 원본 티켓 그룹은 scale(0.625), 내장 이미지13개 및 실제 텍스트가 있다. 06 시안의 약340×467px 티켓 비율과 대응한다. 구조·문자열을 확인했으며 SVG 자체의 브라우저 렌더링 대조는 미실시. |
| 태블릿 전용·모바일 재사용 후보 | images/vr_01_pad.png | 1086×1448. 직접 열어 04-1의 고래·사람·해파리 구도와 대응 확인. 모바일은 더 긴 세로 영역이므로 크롭과 SVG 판정을 함께 조정해야 한다. 별도 vr 모바일 이미지 없음. |
| 태블릿 전용 | images/archive_pad.png | 1086×1449. 모바일에서는 archive_mobile.png와 카드 배치가 달라 그대로 사용하지 않는다. |
| 태블릿 전용 | svg/abyssion_tablet_ticket.svg | 640×880. 모바일 티켓과 같은 세로 비율이지만 텍스트·좌표·장식 적용을 동일하다고 단정하지 않는다. |
| 공통 Main | images/main.png / main.mp4 | 각1916×1080. 영상 약10.042초. PNG를 직접 열어 수면 빛·가오리·바위가 01-1에 대응함을 확인. 세로 cover의 수평 기준 조정 필요. |
| 공통 Main 링 | images/Abyssion_silver_wave.png / svg/Abyssion_silver_wave.svg | PNG1998×787. 기존 캔버스 질감·마스크 및 reduced motion 정적 링을 유지하는 필수 에셋. |
| 공통 About | images/about_01.png / about_02.png | 각각1620×971. 두 이미지를 직접 확인. 모바일 시안은 복도 첫 장면만 제공되며 두 번째 고래 장면의 모바일 별도 시안 없음. |
| 공통 Exhibition | images/exhibition_01.png / exhibition_02.png / exhibition_03.png | 1672×941 / 1670×941 / 1672×941. 01을 직접 열어 03 시안의 물고기 영상 벽·관람객과 비교. 02/03의 모바일 개별 시안 없음. |
| 공통 VR PC 선택 | images/vr_01.png | 1670×941. PC 선택 이미지와 원본 SVG 좌표를 보존한다. |
| 공통 VR 영상 | images/vr_02.mp4 / vr_03.mp4 / vr_04.mp4 | 모두1916×1080. 각각 약5.042초 / 10.042초 / 10.042초. 고래·해파리·소개 영상으로 계속 사용. |
| 공통 VR 대체 | images/vr_04.png | 1672×941. 소개 영상 실패 시 대체 이미지 유지. |
| 공통 Archive PC | images/archive.png | 1671×941. 기존 PC 전용 가로 배치 보존. |
| 공통 Archive 상세 | images/archive_panel.png | 1199×1312. 직접 열어 05-2 배경의 빛·기포와 대응 확인. |
| 공통 Archive 생물 | images/archive_panel_01.png / archive_panel_02.png / archive_panel_03.png | 모두1536×1024. 01 아귀를 직접 열어 05-2의 피사체와 비교. 오징어·해파리 상세의 모바일 별도 시안 없음. |
| 공통 Reservation | images/reservation_bk.png | 1671×941. 기존 예약 배경과 웨이브·빛 장식 재사용 후보. |
| 공통 Floor Guide | images/store_01.png | 1672×941. 직접 열어 07 시안의 외관과 대응 확인. |
| 공통 Floor 각 층 | images/store_02_bar.png / store_03_cafe.png / store_04_vr.png / store_05_ex.png | 각각1774×887. 기존 B1·1F·2F·3F 사진 재사용. 모바일 시안은 OVERVIEW만 제공. |
| 공통 Floor 배경 | images/store_bk.png | 1672×941. 기존 배경을 세로 영역에 크롭하는 방향 검토. |
| 공통 Footer | images/footer_bk.png | 1672×941. 직접 열어 08 시안 하단 원근 격자·푸른 배경과 대응 확인. |

- 공통 로고: logo/Abyssion_symbol.svg(viewBox520×340), logo/Abyssion_metallic_glow_logo.svg(480×130), 기존 PNG 대안 logo/Abyssion_metallic_glow.png. 원본 비율·그라데이션 유지. 헤더·메인·푸터의 최종 조합은 기존 SVG를 재배치하는 방향이다.
- 공통 UI: svg/vr_ui.svg(1920×1080), svg/archive_panel_ui.svg(580×840), svg/reservation_ticket_motion.svg 및 reservation_ticket_motion_assets, svg/store_floorguid.svg(1520×900)와 분리 에셋. 실제 페이지의 인라인 UI·HTML 버튼을 우선 재사용한다. Floor SVG README는 최초 Overview·수동 선택과 텍스트의 HTML 재입력을 설명한다.
- 누락 판정: 제공된 모바일 시안의 주요 사진/그래픽에 대응하는 에셋 부재는 현재 확인되지 않았다. 별도 모바일 Main/About/Exhibition/VR 영상은 없으며 공통 에셋의 크롭으로 검토한다. 손가락 안내의 독립 원본 SVG는 없지만 기존 태블릿 CSS 마스크가 있다. 새로운 에셋은 만들지 않는다. 사진의 색감·크롭·동영상 특정 프레임까지 JPG와 완전히 일치하는지는 구현 시 비교가 필요하다.

### 10-1. Common — Header / Footer / TOP

- 차이/디자인: PC 가로 GNB·전체 드롭다운 대신 Tablet처럼 중앙 로고+우측 햄버거·X와 세로 아코디언이다. 400px 시안 헤더의 보이는 로고는 x약60~285px, 메뉴 아이콘은 x약343~365px이며 본체는 약50px 높이로 보인다. 메뉴는 좌우30px, 대메뉴 약28px·하위 약22px, 구분선과 우측 방향 표시가 있다. 열린 배경은 화면 아래까지 어둡고 흐리게 이어진다. Tablet의 80px 헤더·100px 메뉴 행을 그대로 확정하지 않는다.
- Footer는 PC4열/Tablet 브랜드+3열에서 브랜드→연락처→운영시간→링크→정책→저작권의 단일 열로 바뀐다. x약30px 정렬, 브랜드 표시 폭약205px, 약14px 본문, 제목약16px. 시안 연락처는 ‘주소 입력/대표 전화 입력/이메일 입력’이지만 현재 사이트의 확정 문구와 다르므로 임의로 대체하지 않는다.
- TOP은 08 시안에서 x약336px·y약49px의 약34px 원형으로 푸터 위에 보인다. 기존40px 버튼의 시각 크기와 터치 영역을 구분해 검토한다. 위치를 JPG 절대 좌표로 고정하지 않고 기존 Main 하단 표시·Floor 끝 정지 로직을 재사용한다.
- 에셋/재사용: 기존 로고2종·footer_bk.png·햄버거/X 및 TOP 인라인 SVG. 기존 메뉴 DOM·아코디언·해시·inert·스크롤 상태·TOP 이동 재사용 가능하나 모바일 분기 필요.
- 터치: 탭으로 메뉴/그룹 열기·닫기, 닫기 후 포커스 복원, 짧은 화면의 메뉴 스크롤, 앵커의 헤더 높이 보정. 터치 하이라이트·고정 hover 배경을 영역별 제거하고 키보드 focus-visible은 유지한다.
- 예상 수정: css/mobile.css, index.html(연결), js/common.js. css/common.css·tablet.css는 유지 우선.
- 확인 필요: 실제 모바일 헤더 높이, 열린 메뉴 전체 화면 처리/배경 스크롤 잠금, Footer 문구와 TOP 시각 크기·정지 여백. 기존 미제작 링크는 그대로 보류한다.

### 10-2. Main Visual

- 차이/디자인: Desktop 가로 구도, Tablet 세로 구도보다 좁고 긴400×912 화면이다. 수면 빛·가오리·바위가 중심에 남는다. 링/워드마크는 x약50~345px·y약285~380px, 상단 영문 문구 y약195px, 하단 문구 y약420px이며 두 문구는 한 줄이다. 이는 이 시안 높이에서의 배치 참고값이다.
- 에셋: main.mp4·main.png·메탈릭 워드마크·링 PNG/사전 계산 데이터 그대로 사용. 모바일 영상은 없다. Tablet의 object-position:27%를 출발점으로 비교할 수 있지만 모바일 최종값으로 확정하지 않는다.
- 재사용/터치: 영상의 autoplay/muted/loop/playsinline·실패 시 PNG·독립 링 애니메이션 재사용. 터치 인터랙션 추가 없음. 모바일 주소창/회전 때 viewport 높이와 캔버스 크기 변경 확인.
- 예상 수정: css/mobile.css. 필요성이 확인된 경우에만 js/main-visual.js의 크기 대응 검토.
- 확인 필요: 100vh와 동적 viewport 사용 기준, 한 줄 영문 자간·최소 크기, 400px 외 폭과 짧은 가로 화면에서 링·문구 간격. 기존 영상·그라데이션을 임의 교체하지 않는다.

### 10-3. About

- 차이/디자인: 중앙 소개문 아래 세로로 크롭한 복도, 하단 좌측30px에 번호→영문명→짧은 선→한글명→본문을 배치한다. PC 세로 중앙 텍스트보다 아래에 있고 Tablet의 하단 배치와 유사하다. 시안 이미지 영역은 대략400×850px이며 원본1620:971을 변형하지 않고 cover/크롭한다. 본문은 약16px, 장면 제목약32px다.
- 에셋: about_01.png·about_02.png. 02 고래 장면의 모바일 구도는 별도 시안이 없어 구현 시 같은 프레임에서 피사체 잘림을 확인한다.
- 재사용/터치: 기존2장면 sticky·1200px 감상 거리·50/48% 판정·이미지400ms/텍스트250ms 시간 기반 전환은 재사용 가능하다. 정적 시안만으로 모바일 sticky 해제나 감상 거리 변경을 확정할 수 없으므로 임의 변경하지 않는다. 자연스러운 세로 터치 스크롤 유지.
- 예상 수정: css/mobile.css. sticky 거리/viewport 처리 변경이 승인될 때만 js/main.js 해당 영역 검토.
- 확인 필요: 모바일 sticky 유지·감상 거리, 화면 높이보다 긴 시안의 하단 설명을 실제 짧은 화면에 배치하는 기준, 본문16px 예외와 두 번째 장면 크롭.

### 10-4. Exhibition

- 차이/디자인: PC3분할·확대 UI 대신 Tablet과 같은 단일 전시 슬라이드다. 전체 폭 이미지 위 좌측30px 설명, 하단에 좌우 화살표·3개 막대·01/03. 모바일은 전시명과 설명이 이미지 상단에 충분히 남으며, 사진이 그 아래부터 두드러진다. 카드가 드러나는 영역은 대략400×900px이고 viewport 고정값으로 단정하지 않는다.
- 에셋: exhibition_01~03.png와 기존 HTML 설명·조작부. 첫 사진의 시안 관람객/벽 위치에 맞춰 cover 기준점을 조정한다.
- 재사용/터치: 기존 Tablet3초 자동 순환·600ms 전환·화살표·스와이프·막대/번호·일시정지 상태·비가시/조작 중 타이머 중단을 모바일에서도 유지하는 방향이다. 현재 코드의 Tablet 전용 조건 확장 검토가 필요하다. 세로 스크롤과 가로 스와이프를 구분한다.
- 예상 수정: css/mobile.css, js/main.js. 기존 조작부 재사용으로 HTML 변경은 최소화.
- 확인 필요: 모바일 JPG에는 재생/정지 버튼이 보이지 않지만 자동 슬라이드는 유지 지시가 있다. 현재 정지 버튼의 모바일 표시 위치/형태를 후속 결정하며 임의 삭제·추가하지 않는다. Sticky 감상 거리와2/3번째 슬라이드 구도도 확인한다.

### 10-5. VR Experience

- 차이/디자인: 04-1은 중앙 소개문 아래 약400×866px의 긴 세로 선택 장면이다. vr_01_pad.png의3:4 전체 표시보다 더 좁게 크롭되어 고래 오른쪽 머리 일부가 잘리고 사람은 좌측, 해파리는 하단/우측에 남는다. 이미지와 SVG를 같은 cover 좌표계로 맞춰 세 대상만 선택 가능하게 한다. 물고기는 계속 비활성이다.
- 04-2는 제목/소개문을 남긴 채 그 아래 고래 체험을 보여주는 JPG다. 현재 구현은 전체 viewport의 dialog이므로 이 JPG만으로 인라인 체험 전환을 확정하지 않는다. 체험 상단 로고는 좌측, 체험명은 로고 아래, 전체화면·음향·X는 우측이다. 현재 Tablet의 로고 옆 체험명 배치와 다르다.
- 에셋: 선택 장면 vr_01_pad.png 후보, 체험 vr_02.mp4·vr_03.mp4·vr_04.mp4, 소개 대체 vr_04.png와 기존 UI. 공통 영상 기반·기본 음소거/1배속 반복·선택 시 로드·종료 정리·400ms Fade를 유지한다. 과거 PNG 각도 전환·스크러빙·새 드래그 시점 이동으로 되돌리지 않는다.
- 재사용/터치: 기존 공통 dialog·재생/정지·음소거·종료·스크롤/포커스 복원 재사용. 태블릿의 휠 차단·터치 대상·재생 재시도는 모바일 조건으로 공유 검토. 세로 영상 cover는 Tablet보다 좌우 손실이 커지므로 영상별 피사체 기준점과 전체 시간대 크롭을 확인한다.
- 예상 수정: css/mobile.css, js/main.js, index.html(이미지 source 조건·기존 SVG/안내의 모바일 대응이 필요할 경우).
- 확인 필요: 전체 viewport 모달 유지와 시안의 섹션 내 표현 관계, 세로 cover 구도 허용 범위, 상단 안전영역·짧은 화면/회전·전체화면 지원. **하단 손가락/안내 UI의 유지·삭제는 미정**으로 남기며 이번에 결정하지 않는다. 현재 손가락 영역은 재생/정지 버튼이므로 모바일 디자인 결정 시 의미와 접근성 이름도 함께 확인한다.

### 10-6. Deep Archive

- 차이/디자인: PC 좌측 카피+우측 가로 그래픽에서 중앙 카피+모바일 전용 세로 그래픽으로 바뀐다. Tablet도 세로이지만 카드 좌표와 세로 길이가 다르므로 archive_mobile.png의860×1828 좌표계에 맞춰3개 선택 다각형을 새로 정해야 한다. 하단 웨이브는 에셋 안에 있다.
- 상세05-2는 폭약400px·높이약720px의 패널이며 테두리·우상단X·상단 아귀·중하단 정보4행·하단 이전/다음/번호가 있다. 현재580×840 패널을400px로 단순 축소하면 높이는약579px이고18px 정보가약12.4px가 되어 시안과 다르다. 모바일에서 정보·그림·닫기/이동 버튼을 재배치하고 작은 화면의 내용 스크롤을 검토해야 한다. 현재 JS layout()의 scale·left·top 계산이 CSS를 덮어쓰는 점도 고려한다.
- 에셋: archive_mobile.png, archive_panel.png, archive_panel_01~03.png, 기존 투명 인라인 패널 UI/HTML 정보. 이미지와 정보는 실제 요소로 유지한다.
- 재사용/터치: 생물 데이터·3종 순환·X/외부 닫기·네이티브 dialog·잠금과 복원·전환 수명주기 재사용 가능. 탭 대상은 카드의 보이는 면과 일치시킨다. Tablet의 눌린 뒤 hover 제거 방식을 검토한다.
- 예상 수정: css/mobile.css, js/main.js, index.html(모바일 좌표/패널 재배치에 필요한 최소 구조).
- 확인 필요: 패널을 viewport 중앙에 띄우는지 시안처럼 섹션 위치와 맞추는지, 좁은 폭/짧은 높이에서 스크롤과 터치 영역, Tablet 방향별500ms 진입의 모바일 재사용 여부. 정적 JPG에는 전환 정보가 없다. 대표 종 고지 문구는 시안에 보이지 않아도 메인 하단에 정확히1회 유지하며 ARCHIVE 서브페이지는 연결하지 않는다.

### 10-7. Reservation

- 차이/디자인: PC 가로 티켓 대신 Tablet처럼 세로 티켓이나, 모바일은 좌우30px·폭340px·높이약467px이다. 시안에서 티켓 시작은 y약516px. 상단 심볼/워드마크/YOUR JOURNEY·중간 웨이브와 절취선·하단 VR/BAR 두 행·원형 화살표·바코드로 구성한다. 티켓 전체를 UI 이미지로 삽입하지 않는다.
- 에셋: abyssion_mobile_ticket.svg와 기존 로고·reservation_bk.png·웨이브/빛점·순환 조명. 모바일 SVG의 텍스트와 실제 HTML 버튼 텍스트를 중복 표시하지 않도록 검토한다. 내장 PNG를 임의 삭제하지 않는다.
- 재사용/터치: 기존 티켓 모션과 VR/BAR 버튼 재사용 가능하나 경로 길이·외곽선/웨이브 기준좌표·빛점 좌표의 모바일 대응 필요. :hover 고착을 막는 실제 마우스 상태와 focus-visible 처리도 재사용 검토. 목적지 미확정 aria-disabled는 유지한다.
- 예상 수정: css/mobile.css, index.html(필요한 모바일 SVG 적용 구조), js/main.js(티켓 경로/조명·버튼 대응).
- 확인 필요: SVG 내부 텍스트/정적 웨이브와 기존 HTML/동적 웨이브를 합성하는 기준, 작은 폭의 라벨 가독성, 400px 이외에서 티켓 비율·행 클릭 영역. 새로운 장식·영상·에셋 생성은 하지 않는다.

### 10-8. Floor Guide

- 차이/디자인: PC 사진+층 스택의 좌우 구조 대신 Tablet처럼 OVERVIEW→B1→1F→2F→3F 가로 탭, 사진, 설명 순서다. 좌우30px·폭340px, 탭 약16px과 활성 밑줄, 외관 사진은 x30/y약319px부터 약340×250px로 보여 Tablet16:9보다 세로가 길다. 원본을 늘이지 않고 cover로 좌우 크롭한다. 사진 모서리는 둥글고 아래 설명은 좌측 정렬이다.
- 에셋: store_01.png·store_02_bar.png·store_03_cafe.png·store_04_vr.png·store_05_ex.png, store_bk.png와 기존 텍스트. Overview 외 모바일 층별 사진 시안은 없다.
- 재사용/터치: 기존5개 버튼·이미지 decode·350ms 수동 전환·aria-pressed/aria-hidden을 재사용한다. **자동 전환·스와이프·추가 화살표는 넣지 않는다.** 현재 Overview 표시/DOM 순서가 Tablet 분기에 있어 모바일 분기 적용 검토가 필요하다. 좁은 폭에서도5개 탭의 글자가 겹치지 않게 한다.
- 예상 수정: css/mobile.css, js/main.js(층 순서/Overview 조건). 기존 HTML 최대한 재사용.
- 확인 필요: 사진의 최종 표시 비율과 층별 피사체 기준점, OVERVIEW의 긴 글자에 맞춘 탭 너비, 하단 설명과 TOP 겹침 및 Footer 앞 간격. 초기 Overview 뒤 자동 B1 전환은 하지 않는다.

### 10-9. 전체 모바일 반응형 검수 계획 — 아직 미실시

- 400px 시안 정밀 비교 후320·360·375·390·414·480·600px 중간 폭과600/601·1024/1025px 경계에서 확인한다. 최소 지원 폭의 확정은 별도다. Tablet 주요 폭과 Desktop1920px의 기존 스타일/동작도 변경 전 상태와 대조한다. 1025px 헤더 기존 잘림의 수정은 별도다.
- 문서/내부 요소 가로 넘침·글자 잘림·중첩·이미지 왜곡·터치 영역·터치 하이라이트·hover 고착·focus-visible·확대 글자·키보드·inert/aria 상태를 확인한다. 미제작 링크 상태와 상대 경로도 유지한다.
- 짧은 화면·가로 회전·주소창 표시/숨김·safe-area에서 헤더/메뉴·영상·모달·닫기 버튼·TOP을 확인한다. About/Exhibition sticky와 일반 세로 스크롤, 모달 종료 후 위치 복원도 확인한다.
- 전시 자동 순환/정지/스와이프, VR3종 자동재생 거절 후 재시도·loop·음소거·종료 정리, Archive3종·정보 행/이동, 티켓 모션·버튼, Floor 수동 선택을 검증한다. reduced motion을 포함한다.
- Chrome 터치 에뮬레이션과 실제 iOS Safari/Android의 검증을 구분한다. 특히 전체화면 성공 경로·브라우저 미디어 정책·실제 음원은 기존 미검증 제한을 승계한다. 분석만 진행한 이번 단계에서는 정상 동작을 단정하지 않는다.

### 후속 확인 사항과 다음 작업

- 우선 확인할 항목: Common의 헤더 높이/메뉴 배경 범위/푸터 문구, 본문 약16px 사용 예외, 모바일 섹션 간격·sticky 거리, 전시 재생/정지 버튼 표시, VR 모달 표시 범위·영상 크롭·하단 안내, Archive 상세 재배치와 표시 위치다. 각 섹션 작업 지시에서 순차 확정하며 이번에는 임의 구현하지 않는다.
- 다음 작업은 **10-1. Common (Header, Footer, TOP)**에 대한 사용자 지시를 기다린다. css/mobile.css는 아직 생성하지 않았다.
- 마무리 확인: 이번 기록 전후 index.html·AGENTS.md·css/·js/·images/·svg/·logo/·시안/ 전체 파일의 SHA-256이 동일했다. PROGRESS.md 공백 검사도 통과했다. 실제 브라우저 모바일 구현/동작 검증은 실행하지 않았다.

## 09-5. Tablet VR 고래·해파리 안내 문구 변경 (2026-12-22)

- 태블릿 고래·해파리 체험의 하단 안내만 “화면을 좌우로 밀어 주변을 둘러보세요.”로 변경한다. 공통 안내 노드의 텍스트를 체험 진입 시 구분해 지정하며 소개 영상은 기존 “화면을 드래그하여 주변을 둘러보세요.”를 유지한다. PC 안내·아이콘·CSS·폰트·크기·색상·위치·영상/입력 동작은 변경하지 않는다. 기존 문구 검증의 기대값도 두 체험에 한해 갱신했다.
- Chrome --bottom 재검증에서 두 체험의 새 문구와 소개 영상의 기존 문구, 기존 UI 및 재생/정지·음소거·종료를 확인했다(10개 기록·오류0). JS 구문·git diff --check 통과.

## 09-5. Tablet VR 하단 UI 원시안 복원 (2026-12-22)

- 최신 사용자 지시에 따라 하단은 현재 기능과의 일치 여부보다 패드04-2_vr.jpg의 손가락·좌우 화살표와 원문 안내를 우선한다. 이 UI의 유지/삭제는 추후 결정하며 기능을 이유로 아이콘이나 문구를 다시 대체하지 않는다. 상단 UI·PC·영상 구도/재생 코드·VR 메인·다른 섹션·모바일은 이번 수정 대상이 아니다.
- 원본 JPG와 하단/아이콘 확대본을 직접 확인했다. 별도 손가락 원본 벡터 에셋은 없어 실제 윤곽을 좌표로 옮긴68×50px SVG 마스크를 태블릿 하단 버튼에 적용했다. 선 두께1.5px, Silver(#D9DFE5), 중앙 기준 왼쪽2px의 시안 광학 정렬을 사용한다. 기존 재생·정지 버튼의 아이콘 표시만 손가락으로 바꾸므로 동일 영역의 클릭/터치·키보드 조작과 접근성 이름/재생 상태는 유지된다. 드래그 기능은 추가하지 않았다.
- 안내 문구는 정확히 “화면을 드래그하여 주변을 둘러보세요.”다. 앞선18px 안내는 시안보다 작아20px로 보정했다. 설치된 Pretendard의200/300/400 굵기를 실제 캡처로 대조해 시안 획 두께에 가장 가까운200을 적용했다. 색상은 Silver, 행간30px·자간0·중앙 정렬이다. 1024px 기준 안내 line box 하단89px, 아이콘 버튼 하단137px이며 아이콘과 글자 사이의 보이는 간격은 약27px이다. inline 버튼의 baseline 아래7px 여유는 재생 바를 flex로 표시해 제거했다.
- 기존 하단240px의 배경색→투명 그라데이션을 시안과 대조해 유지했다. CSS에서는 하단 안내 여백 변수와 재생 바/버튼/하단 문구에 해당하는 규칙만 수정했으며 index.html은 하단 안내 문자열만 바꿨다. js/main.js는 이번 작업 시작 시점과 완전히 동일하다. 상단 UI·영상별 object-position·상단 그라데이션 및 다른 태블릿 CSS도 변경되지 않았음을 정적으로 비교했다.
- Chrome 헤드리스1024×1393의 실제 세 영상 재생 화면과 패드 시안 하단을 같은 크기로 나란히 캡처해 비교했다. 문구의 밝은 픽셀 경계는 시안x366~659px, 적용x365~658px 수준으로 폭이 약294px이며 수직 위치도 약1px 내로 대응한다. 손가락·화살표의 위치/크기, 문구·색상·간격·하단 배경 연결을 시각 대조했다. 원본 영상 프레임과 JPG/브라우저 글꼴 래스터화 차이까지 포함한 전체 픽셀 동일성은 주장하지 않는다.
- 세 영상의 손가락 영역 클릭/터치 재생·정지, 음소거, X 종료와 스크롤·포커스 복원 및 cover·loop·400ms Fade를 확인했다. 820·768·601px 및1024×768에서도 하단 UI의 화면 내 표시와 기존 조작을 확인했다. 이전 CSS와 대조해 상단 로고·제목·버튼의 위치/스타일이 세 영상 모두 동일했다. 600/601/768/820/1024/1025/1920px에서 VR 메인 및 다른 섹션의 기존 스타일·치수·SVG 경로도 동일했다. 전체화면 코드와 기존 검증 제한은 그대로다.
- 검증 도구는 tools/check-tablet-vr.cjs --bottom이며 reports/tablet-vr-bottom/checks.json(10개 기록·브라우저 오류0), scope-check.json과 캡처를 보관한다. [시안/실제 하단 나란히 비교](reports/tablet-vr-bottom/side-by-side.png), [1024px 전체 화면](reports/tablet-vr-bottom/whale-1024.png), [굵기 비교](reports/tablet-vr-bottom/font-comparison.png). 수정 파일은 index.html, css/tablet.css, PROGRESS.md 및 검증 도구/결과다. 원본 에셋 수정·Commit·Push 없음.

## 09-5. Tablet VR 체험 UI 시안 재대조 (2026-12-22)

- 재확인: 현재 시안 기준 UI가 소스에 반영된 상태에서 --ui 검증을 다시 실행했다. 1024px의 세 영상 재생·정지·음소거·X 종료·스크롤/포커스 복원과 시안 대응 좌표를 재확인했고 10개 기록·브라우저 오류0이었다. UI 소스는 추가 변경하지 않고 검증 결과와 비교 캡처를 갱신했다. PC·VR 메인·다른 섹션의 기존 대조도 통과했다.
- 시안/패드/04-2_vr.jpg를 다시 열고 이미지 영역(상단 약630px 이후)의 UI를 전체 뷰포트 모달 좌표에 대응시켰다. 1024px에서 시안 상단·하단을 실제 재생 화면과 나란히 비교했다. 아래 이전 기록의 축소·제목 줄바꿈 배치는 이번 UI로 대체한다.
- css/tablet.css의 체험 모달 UI 블록만 조정했다. 로고 에셋은 보존하고 표시 박스를160px로 맞춘 뒤 SVG 내부 투명 여백을 배치에서 보정했다. 보이는 로고 시작은 시안의 약80px, 제목 시작은295.6px이다. 제목은20px/400·자간0.05em, 구분선24px과 시안의 수직 정렬을 적용했다. 601px에서도 제목을 로고 옆에 유지한다.
- 상단 버튼은44×44px 조작 영역과12px 간격으로 구성해 1024px에서 중심817/873/929px을 맞췄다. 전체화면·음소거 SVG는28px이며, PC의 나가기 SVG는 그대로 두고 태블릿 CSS 마스크로 시안의 가는 X를 표시한다. 접근성 이름과 기존 클릭 이벤트는 유지한다.
- 시안의 하단 드래그 아이콘 위치에 기존 재생·정지 SVG 버튼을 배치했다. 조작 영역48px·아이콘40px이며 글자 라벨은 접근성 트리에 유지하고 시각적으로 숨겼다. 1024px 기준 버튼 하단140px, 하단 안내는18px/400·행간27px·하단88px의 중앙 정렬이다. 안내는 “재생 버튼으로 영상을 조작해 보세요.”이며 드래그·시점 이동 안내는 표시하지 않는다. index.html에는 이 태블릿 안내 한 문단만 추가했고 js/main.js에는 미디어 조건에 따라 hidden을 전환하는 UI 코드4줄만 추가했다.
- 영상 위/UI 아래에 상단200px·하단240px의 공통 배경색→투명 그라데이션을 적용해 시안의 어두운 가장자리와 가독성을 맞췄다. 짧은 화면에서는 viewport 높이에 맞춰 범위를 제한한다. MP4·cover·고래54%/해파리85%/소개중앙의 object-position, 반복 재생과 재생 조작, 전체화면 API, 400ms Fade 및 종료·스크롤·포커스 복원 코드는 변경하지 않았다.
- 실제 Chrome 헤드리스1024×1393에서 세 영상의 재생 화면을 캡처해 시안과 비교하고 로고·제목·구분선·버튼 좌표/크기 및 하단 안내 위치를 측정했다. 터치 에뮬레이션의 재생/정지·음소거·X 종료와 스크롤·포커스 복원을 확인했다. 820×1180·768×1024·601×950·1024×768에서도 제목/버튼 비겹침과 화면 내 표시, cover·영상 재생 유지를 확인했다. 전체화면 성공 경로와 실기기 검증은 이전 제한대로 남아 있으며 이번 UI 수정에서 성공으로 판정하지 않았다.
- 이번 작업 시작 시점의 소스를 별도 보관해 비교했다. VR 메인 선택 화면 및 다른 섹션은600·601·768·820·1024·1025·1920px에서 스타일·치수·SVG 경로가 동일했다. 600·1025·1920px에서는 새 안내가 숨겨진다. 태블릿 CSS의 체험 UI 바깥 부분, main.css·common.css·common.js는 변경되지 않았고 HTML/JS 변경도 안내 문단·표시 코드에 한정됨을 정적 대조했다. JS 구문·git diff --check 통과. 다른 영역 구현, 전체 태블릿 검수, 모바일 작업 및 Commit·Push 없음.
- 검증 도구: tools/check-tablet-vr.cjs --ui. 결과는 reports/tablet-vr-ui/checks.json(10개 기록·브라우저 오류0), scope-check.json에 보관한다. [시안/적용 UI 비교](reports/tablet-vr-ui/ui-comparison.png)는 시안 상단→적용 상단→시안 하단→적용 하단 순이다. [1024px 고래](reports/tablet-vr-ui/whale-1024.png), [해파리](reports/tablet-vr-ui/jellyfish-1024.png), [소개](reports/tablet-vr-ui/intro-1024.png), [601px](reports/tablet-vr-ui/whale-601.png), [가로 화면](reports/tablet-vr-ui/whale-landscape.png) 캡처도 보관한다. 영상 프레임과 기존 fallback 서체의 차이를 포함한 전체 픽셀 동일 비교는 하지 않았다.

## 09-5. Tablet VR Experience 구현 및 검증 (2026-12-22)

- index.html, css/tablet.css, js/main.js의 VR 영역만 수정했다. 아래 기록의 09-5 미완료·보류 표기는 당시 상태다. 기존 PC SVG 경로·main.css·common.css·common.js와 완료된 다른 태블릿 섹션 및 원본 에셋은 변경하지 않았다. 모바일 구현, 전체 태블릿 검수, Commit·Push는 진행하지 않았다.
- 601~1024px에서 picture의 vr_01_pad.png(1086×1448)를 사용한다. 이미지 비율을 유지하며 Sticky와 추가 300px 트랙을 해제하고 일반 스크롤로 표시한다. 패드 04-1_vr.gif를 참고해 제목·소개문·이미지 간격과 하단 안내를 조정하고 기존 상하단 200px 그라데이션을 유지했다.
- 태블릿용 SVG 경로는 HTML template에 보관하고 기존 사람·고래·해파리 g 버튼의 자식 경로만 교체한다. viewBox는 0 0 1086 1448이며 범위 이탈 시 저장한 PC 경로와 viewBox를 복원한다. 물고기는 제외한다. Soft Glow·Enter/Space·focus-visible은 기존 이벤트를 재사용하고 태블릿 탭 하이라이트를 투명하게 처리했다. 주요 실루엣과 촉수를 수작업으로 추적했으며 잔머리·가는 촉수의 모든 반투명 픽셀을 정밀 분할한 마스크는 아니다.
- 공통 dialog와 vr_02.mp4 / vr_03.mp4 / vr_04.mp4를 재사용한다. 선택 시에만 로드, 처음부터 기본 음소거·1배속 자동 반복, 400ms Fade, 스크롤 잠금과 종료 후 스크롤·포커스 복원, 소스 해제를 유지했다. 기존 소개 영상과 같은 재생·일시정지 버튼을 고래·해파리에도 태블릿에서만 표시하며 자동재생 거절 후 재시도할 수 있다. 태블릿에서는 휠 확대를 중단하고 지원하지 않는 시점 이동·휠·ESC 안내 패널을 숨긴다. PC Space·휠·전체화면·종료 구조는 유지했다. 태블릿 소개 영상 재진입 시 기본 음소거를 복원한다.
- 패드 04-2는 상단 배치 참고로만 사용했다. 로고·기존 아이콘과 최소 44px 조작 영역을 유지하고 좁은 폭에서는 체험명을 로고 아래로 배치한다. 체험 중 PC→Tablet 전환 검사에서 기존 180ms 확대 전환의 잔여 값을 발견해 태블릿 영상의 transform 전환을 제거하고 확대값을 초기화했다.
- 구도 결정: 실제 세로 cover와 contain 비교를 제시한 뒤 사용자가 세로도 cover 유지와 몰입감 우선으로 확정했다. 영상은 모두 원본 1916×1080이며 왜곡·상하 여백 없이 표시한다. 처음~끝 6개 시점의 원본/여러 cover 기준점을 비교해 고래 54% center, 해파리 85% center, 소개 center를 적용했다. 고래는 약 5.04초 동안 머리가 오른쪽→정면→왼쪽으로 이동하므로 고정 object-position으로 모든 머리 위치를 보존할 수 없다. 세로 화면의 양 끝 시점에는 머리가 화면 밖으로 나가는 구간과 몸통·지느러미 크롭이 남는다. 해파리는 약 10.04초 동안 큰 갓이 있는 오른쪽을 우선하며 일부 촉수·주변 개체는 잘린다. 자동 패닝·드래그·스크러빙·핀치 확대는 추가하지 않았다. 대안은 전체 영상 표시(contain) 또는 별도 태블릿 영상 제작이며, 이번에는 선택하지 않았다.

### 실제 Chrome 검증 범위

- Windows Chrome의 실제 MP4 디코딩을 사용하는 헤드리스 브라우저, 로컬 HTTP에서 확인했다. 기능 검증 결과는 reports/tablet-vr/checks.json, 최종 구도·상단 배치 검증은 visuals.json, 체험 중 경계 전환·동작 줄이기 검증은 boundaries.json에 저장했다. 재현 도구는 tools/check-tablet-vr.cjs이며 웹사이트에서는 연결하지 않는다.
- 1024×1418, 820×1180, 768×1024, 601×950: 세로 이미지 경로·비율, 이미지/SVG 치수 일치, 일반 스크롤, 문서 가로 넘침 없음, 세 대상 마우스·터치 에뮬레이션 진입 및 영상 연결, Soft Glow 호버, 키보드 focus-visible·Enter·ESC, 대상별 판정 지점 10곳과 물고기/배경 비활성을 확인했다.
- 네 폭 모두 세 영상의 자동 재생·loop·기본 음소거·1배속, 터치 재생/정지와 시간 유지·재개, 음소거 전환, Space, 휠 입력 시 확대 없음, 종료 후 정지·0초·src 해제와 저장 스크롤·트리거 포커스 복원을 확인했다. 1024px에서 세 영상 모두 실제 반복 경계의 시간 되감김을 확인했다. 자동재생 거절은 브라우저 play()의 NotAllowedError 모의로 세 영상 각각 재시도 버튼의 실제 재생을 확인했다.
- 체험을 연 채 각 폭에서 가로 배치로 전환하고 복귀했을 때 재생을 유지했다. 최종 구도는 1024×1418·820×1180·768×1024·601×950·1024×768에서 다시 확인했다. 상단 제목·버튼의 화면 내 배치와 비겹침, 영상 cover·재생 유지, 여백·왜곡 없음과 앞서 설명한 크롭 한계를 확인했다.
- 600·601·768·820·1024·1025·1920px에서 변경 전 HEAD와 다른 섹션의 주요 스타일·치수를 비교해 동일함을 확인했다. 600·1025·1920px에서 PC VR 이미지·SVG 경로·Sticky와 태블릿 재생 버튼 숨김이 기존과 같았다. 체험 중 1025→820→600→1024px 전환에서 태블릿 재생 버튼과 휠 동작을 확인했다. reduced motion의 Fade·Glow 전환 0초와 소개 영상 재진입 시 음소거 복원을 확인했다.
- **전체화면 성공 경로는 미검증**: 세 영상·네 폭에서 터치 및 마우스 요청이 이 테스트 Chrome에서 거절됐다. 브라우저 사용자 제스처를 지정한 추가 요청도 거절됐으며, 기존 안내 제목과 일반 모달·재생 유지가 확인됐다. 기존 전체화면 API 코드는 변경하지 않았다. 허용되는 실기기/브라우저에서 전체화면 진입·해제·브라우저 ESC 이탈의 추가 확인이 필요하다.
- 실기기 iPad/Safari·Android 터치, 실제 음원 청취·음질, 다른 브라우저의 자동재생 정책은 검증하지 않았다. 터치는 에뮬레이션이며 전체 태블릿 검수를 완료한 것으로 간주하지 않는다. JS 구문과 git diff --check 검사를 통과했다.

- 대표 결과: [메인 1024px](reports/tablet-vr/selection-1024.png), [메인 601px](reports/tablet-vr/selection-601.png), [태블릿 SVG 경로 대조](reports/tablet-vr/selection-paths-1024.png), [고래 세로](reports/tablet-vr/portrait-whale-1024.png), [해파리 세로](reports/tablet-vr/portrait-jellyfish-1024.png), [고래 가로](reports/tablet-vr/landscape-whale-1024.png), [고래 전체 구간 비교](reports/tablet-vr/timeline-whale.png), [해파리 전체 구간 비교](reports/tablet-vr/timeline-jellyfish.png).

- 다음 작업은 사용자 지시를 기다린다. 전체 태블릿 검수 및 모바일 반응형에는 착수하지 않았다.

## 09-8. Floor Guide 수동 선택 유지 (2026-12-21)

- 층 선택 버튼을 직접 조작할 때만 이미지·설명·활성 상태를 변경하며 다음 선택까지 유지한다. 자동 전환, 슬라이드 화살표, 스와이프는 추가하지 않는다. 기존 코드에서 버튼 선택 이벤트와 350ms 전환을 확인했으며 PC·태블릿 구현은 변경하지 않았다.

## 09-8. Tablet Floor Guide (2026-12-21)

- index.html, css/tablet.css, js/main.js의 Floor Guide만 변경했다. 패드 07_스토어.gif 기준으로 OVERVIEW(초기) → B1 → 1F → 2F → 3F 가로 탭과 활성 밑줄, 16:9 이미지와 하단 설명을 배치했다. 기존 네 버튼과 이미지·설명, 350ms 전환을 재사용하고 PC로 복귀하면 기존 버튼 순서를 복원한다. 601px에서 TOP과 긴 설명의 겹침을 발견해 설명 오른쪽에 56px을 확보한 뒤 다시 확인했다.
- Chrome 1024×1277에서 시안과 비교했다. 820×1180·768×1024·601×950 포함 다섯 탭의 터치 에뮬레이션, 이미지 로드·활성 상태·전환 중간값, 연속 선택, 탭 및 문서 가로 넘침 없음을 확인했다. 601px 마우스 호버·클릭 및 활성 밑줄 확인. 기존 Floor Guide에는 별도 링크나 화살표가 없다. Footer 간격 180px, TOP 정지 시 Footer와 104px 유지. 1025·1920px 기존 선택 구조와 3F 표시, 600px 태블릿 탭 미적용을 확인했다.
- 09-5 Tablet VR Experience는 미완료·보류 유지. 실기기 및 전체 반응형 검수는 별도 진행한다.

## 09-7. 태블릿 Reservation 호버 동기화 (2026-12-21)

- css/tablet.css와 js/main.js에서 마우스 진입 시 예약 제목과 SVG 화살표를 PC와 같은 색상으로 300ms 동안 함께 전환한다. 원형 채움은 투명색에서 시작하며 키보드 포커스 표시를 유지한다. PC에는 화살표 이동 효과가 없다.
- Chrome 601·1024px에서 VR·BAR 각각 텍스트 및 화살표 호버, 이탈과 터치 에뮬레이션 후 기본색 복원을 확인했다. 실기기 터치는 미검증이다.

## 09-7. Tablet Reservation (2026-12-21)

- index.html, css/tablet.css, js/main.js의 예약 영역만 수정했다. svg/abyssion_tablet_ticket.svg(640×880)의 프레임·절취선·구분선·화살표·바코드를 인라인으로 가져왔다. 원본 파일은 수정하지 않았다. 세로 SVG의 정적 웨이브가 첫 예약 행까지 내려와 패드 06_예약.gif에 맞춰 기존 벡터 웨이브와 광점을 상단에 배치했다. 기존 시간 함수와 세로 외곽선을 사용해 테두리 조명이 10초마다 순환한다.
- Chrome 1024×1528 시안 대조 및 두 프레임의 웨이브·테두리 변화 확인. 1024×768, 820×1180, 768×1024, 601×950 포함 비율, 버튼 내부 텍스트 치수, 문서 가로 넘침 없음, 터치 에뮬레이션으로 두 버튼 이벤트와 투명한 탭 강조를 확인했다. 1025·1920·600px 가로 티켓 복귀와 1920px 버튼 이벤트를 확인했다.
- 기존 VR·BAR 버튼은 목적지 미확정으로 aria-disabled 상태를 유지한다. 실제 예약 이동과 실기기는 미검증이다. 09-5 Tablet VR Experience는 미완료·보류 유지. Floor Guide 미수정.

## 09-6. 태블릿 Deep Archive 상세 패널 방향 전환 (2026-12-21)

- css/tablet.css와 js/main.js에서 태블릿 상세 패널을 중앙 기준 40px 거리에서 아귀는 왼쪽, 오징어는 위, 해파리는 오른쪽에서 진입하도록 변경했다. 이동과 불투명도에 500ms ease-in-out을 적용하고 닫을 때는 역방향으로 이동한다. 생물 변경은 기존 패널 퇴장 500ms 후 새 패널 진입 500ms 순서이며 배경은 계속 어둡게 유지한다. 동작 줄이기 설정은 0ms다.
- Chrome 1024px에서 세 방향의 변환값·불투명도, 중앙 복귀, 이전·다음 연속 입력 후 상세 정보와 페이지 번호를 확인했다. 1025px에서는 기존 400ms 확대 전환을 확인했다. 실기기 터치는 미검증이다.

## 09-6. 태블릿 Deep Archive 모달 배경 조정 (2026-12-21)

- 패드 05-1·05-2의 카드 영역 픽셀을 비교해 css/tablet.css에서 기존 ::backdrop 색상만 짙은 남색 65%로 조정했다. Chrome 1024px에서 400ms 열기·닫기 중간값과 배경 복원, 열린 패널 불투명도 1 및 선택 영역 투명 채움을 확인했다. 601px에 태블릿 색상 적용, 600·1025px에서 기존 검정 60% 유지를 확인했다.

## 09-6. 태블릿 Deep Archive 클릭 강조 제거 (2026-12-21)

- css/tablet.css에서 생물 선택 영역의 탭 하이라이트와 포인터 호버·누름 시 테두리 및 발광을 제거했다. Chrome 1024px에서 투명 채움·선, 필터 없음, 키보드 포커스 표시, 상세 열기·전환·닫기 및 배경 60% 어두워짐을 확인했다. 탭 하이라이트 계산값은 601·1024px에서 투명, 600·1025px에서 기존값이다. 실기기 터치는 미검증이다.

## 09-6. Tablet Deep Archive (2026-12-21)

- **09-5. Tablet VR Experience는 미완료·보류 상태**이며 별도 작업 예정이다. 이번에는 Deep Archive만 수정했다.
- index.html, css/tablet.css, js/main.js에서 태블릿 소개문을 중앙에 배치하고 1086×1449 archive_pad.png와 세 카드의 보이는 윤곽을 하나의 SVG 좌표계로 전환했다. 기존 PC 좌표와 이미지는 범위 이탈 시 복원한다. 패널은 580×840 기준 화면 중앙에 배치하고 작은 화면에서는 사방 16px 이상 확보하도록 축소한다. 기존 정보·그라데이션·전환과 하단 고지를 유지했다.
- Chrome 1024×1418에서 패드 05-1·05-2와 비교했다. 820×1180·768×1024·601×950·1024×768 포함 이미지 경로, 세 생물 위치별 클릭 대상과 가로 넘침 없음을 확인했다. 1024px 터치 에뮬레이션에서 세 상세 정보와 번호, 이전·다음, 닫기, 배경 탭 시 다른 생물 선택 없이 닫힘을 확인했다. 패널을 연 채 601×740으로 리사이즈해 중앙 정렬과 화면 내 표시를 확인했다. 1025·600px 기존 이미지 복원과 1920px PC 상세 열기를 확인했다. 실기기는 미검증이다.

## 09-4. Tablet Exhibition 자동 재생 추가 (2026-12-21)

- index.html, css/tablet.css, js/main.js의 태블릿 전시 슬라이드에 3초 간격 순환과 600ms 전환을 적용했다. 동작 줄이기에서는 전환 시간 0ms를 유지한다. 다음 화살표 오른쪽에 일시 정지·재생 버튼을 추가했다.
- 이미지 영역 이탈, 문서 숨김, 포인터 조작 중에는 타이머를 취소한다. 재진입 또는 조작 완료 후 3초부터 다시 넘긴다. 직접 일시 정지한 경우 재생 버튼을 누를 때까지 유지한다.
- Chrome 1024px에서 01→02→03→01, 정지 중 수동 이동, 화살표 조작 후 지연, 화면 이탈·재진입, 3초 이상 터치 유지 및 스와이프 후 재개를 확인했다. 601·768·820·1024px에서 전환 시간과 연속 조작 후 번호·활성 전시 일치, 820px에서 양방향 스와이프와 세로 스크롤을 확인했다. 600·1025·1920px에서 조작부 숨김과 3열, 1025px에서 PC 확대 확인. 터치는 에뮬레이션으로 검증했다.

## 09-4. Tablet Exhibition (2026-12-21)

- index.html, css/tablet.css, js/main.js의 Exhibition만 변경했다. 패드 03_전시.gif(1024×1776)를 기준으로 기존 카드와 이미지 순서를 유지하고 601~1024px에서 한 장씩 표시한다. 화살표와 좌우 스와이프는 양 끝에서 순환하며 번호와 막대를 동기화한다. 자동 재생 없음. 기존 300ms 전환 변수와 동작 줄이기 설정을 사용한다.
- Chrome에서 1024×1418 시안 대조, 820×1180·768×1024·601×950·1024×768 포함 카드 너비, 설명과 조작부 간격, 가로 넘침 없음, 버튼 이동 및 10회 연속 입력 후 페이지와 활성 카드 일치를 확인했다. 820px 터치 에뮬레이션에서 좌우 연속 이동과 세로 스크롤을 확인했다. 실기기는 미검증이다.
- 1025·1920px과 600px에서 3열 및 조작부 숨김, 1025px 확대 후 820px에서 기존 슬라이드 복귀 확인. VR Experience 이후 미수정.

## 09-3. Tablet About (2026-12-21)

- css/tablet.css에서 About만 조정했다. 패드 02_어바웃.gif(1024×1769) 기준으로 상단 간격 150px, 이미지 시작 약 599px, 높이 최대 1170px(1024px 기준), 설명 왼쪽 80px·하단 150px을 적용했다. 세로 크롭과 그라데이션을 시안에 맞추고 짧은 화면에서는 헤더 아래 가용 높이로 제한했다.
- AGENTS.md와 실제 HTML·JS·이미지는 The Origin → The New Dimension 두 장면이다. 패드 시안도 The Origin 한 프레임이다. 요청에 언급된 3단계는 대응하는 소스가 없어 추가·검증하지 않았다.
- Chrome 1024×1418에서 시안 대조, 820×1180·768×1024·601×950·1024×768 포함 설명 좌표와 가로 넘침, sticky 및 두 장면 전환 중간·종료 상태 확인. 820px 터치 에뮬레이션으로 장면 이동 확인. 실기기 미검증. 600·1025px 기존 배치 유지. Exhibition 이후 미수정.

## 09-2. Tablet Main Visual (2026-12-21)

- css/tablet.css의 기존 601~1024px 범위에서만 적용했다. 패드 01-1(1024×1418)과 Chrome 화면을 비교해 영상·대체 이미지의 수평 기준을 27%로 맞추고 웨이브·로고와 두 문구를 배치했다. 100vh와 기존 그라데이션, 재생·애니메이션 코드는 유지했다.
- 헤드리스 Chrome 1024×1418, 820×1180, 768×1024, 601×950, 1024×768에서 요소 좌표와 한 줄 문구, 문서 가로 넘침 없음, 헤더 80px과 메뉴 토글, 대체 이미지 투명도 0, 영상 시간 진행·loop 설정 및 캔버스 프레임 변화를 확인했다. 600·1025·1920px에서 기존 배치를 확인했다.
- 실기기 터치 및 영상 전체 반복 경계는 미검증이다. About 이후는 화면 승인 대기.

## 09-1. 태블릿 메뉴 터치 하이라이트 제거 (2026-12-21)

- css/tablet.css에서 대메뉴와 하위 메뉴 항목의 브라우저 기본 탭 하이라이트만 투명하게 지정했다. Chrome 계산 스타일로 601·1024px에서 투명, 600·1025px에서 기본값 유지 및 태블릿 키보드 포커스 윤곽선·0.35초 전환·배경 알파 80% 유지를 확인했다. 실기기 터치는 미검증이다.

## 09-1. 태블릿 아코디언 전환 수정 (2026-12-21)

- css/tablet.css에서 601~1024px 헤더 하위 목록의 즉시 숨김을 제거하고 그리드 행 높이와 opacity를 열림·닫힘 모두 0.35s ease-in-out으로 전환한다. 100px 대메뉴 행과 기존 텍스트 위치·여백을 유지한다. 동작 줄이기 설정에서는 즉시 전환한다.
- js/common.js에서 태블릿 선택 상태와 inert를 함께 갱신한다. 접히는 목록은 즉시 조작 대상에서 제외하고 연속 입력 시 CSS가 진행 중인 값에서 전환을 이어간다. PC 복귀 시 목록별 inert를 해제한다.
- Chrome 1024px·601px에서 중간 높이·투명도, 그룹 교체, 닫는 중 다시 열기, 60~80ms 간격 연속 선택과 최종 접힘을 확인했다. 1025px 전환 후 PC 드롭다운 열림과 하위 목록 활성화를 확인했다.

## 09-1. Responsive — Tablet Common (2026-12-21)

- index.html에서 main.css 다음에 css/tablet.css를 연결했다. 601~1024px에서만 적용하며 js/common.js도 같은 media 조건을 참조한다. reset.css·common.css·main.css와 메인 섹션 및 에셋은 변경하지 않았다.
- 80px 헤더에 중앙 로고와 우측 메뉴 버튼을 배치했다. 기존 목록을 재사용해 한 그룹씩 여는 아코디언으로 전환하고 짧은 화면에서는 목록 내부를 스크롤한다. 범위 이탈 시 PC 전체 드롭다운 구조를 복원한다. 푸터는 기존 문구와 링크를 유지하고 브랜드 아래 안내 3열로 배치했다. TOP은 40px 원형을 유지하고 우측 7.8125vw, Floor Guide 끝 +76px에서 멈춘다.
- Windows 헤드리스 Chrome에서 1024·820·768·601px(높이 950px)로 로고 중앙, 메뉴 열기·그룹 전환·ESC, 헤더 스크롤 상태, TOP 표시·클릭 후 최상단 복귀와 숨김을 확인했다. 문서 가로 넘침과 푸터 열 내부 너비 초과가 없고 버튼 하단과 푸터 사이 104px을 확보했다. 1024×768에서 포인터로 메뉴 버튼·EXPLORE·About 이동과 닫기를 확인했다.
- 1025·1440px PC 드롭다운 열기·ESC 및 1920px 호버·이탈을 확인했다. 1025px에서는 기존 PC 메뉴 오른쪽 끝이 약 1147px로 잘린다. 변경 전 HEAD에서도 동일해 PC 스타일을 유지했다. 600·390px에서는 태블릿 CSS 및 버튼이 비활성이다. 390px의 가로 넘침 등 모바일 레이아웃은 후속 범위다. 실기기 터치 및 정밀 시안 대조는 미검증이다.
- VR 정정 사항은 아래 사전 검토에 반영했다. 화면 확인과 승인 전까지 다음 섹션은 진행하지 않는다.

## 09. Responsive — Tablet 사전 검토 (2026-12-21)

- 시안/패드 11개(폭 1024px, 단일 프레임 GIF 7개와 JPG 4개)와 PC 코드를 대조했다. 구현 시 main.css 뒤에 css/tablet.css를 연결하고 601~1024px에서만 적용한다. 1025px 이상 PC와 600px 이하 모바일은 변경하지 않는다.
- 01~03은 중앙 로고와 우측 메뉴 버튼, 세로 아코디언, 메인 링과 문구 배치, About 좌측 하단 설명, Exhibition 한 장씩 표시 및 화살표·진행 표시를 기준으로 한다.
- 04~05는 images/vr_01_pad.png(1086×1448)와 images/archive_pad.png(1086×1449)를 사용한다. 고래·사람·해파리와 생물 카드 3개의 SVG 좌표를 각각 세로 구도에 맞춘다. Archive 상세는 중앙에 표시하고 기존 고지 문구는 한 번 유지한다. 나머지 이미지와 영상은 PC 원본을 공유한다.
- 09-1 정정. 태블릿 VR은 현재 PC와 동일한 영상 재생·반복·음향·전체화면·닫기 방식을 유지한다. 04-2의 좌우 드래그 안내와 드래그 인터랙션은 제외하며 이미지 기반 애니메이션으로 되돌리지 않는다.
- 06~08은 세로 티켓(상단 브랜드, 하단 예약 항목과 바코드), 가로 층 선택 탭 아래 사진과 설명, 우측 TOP과 브랜드 아래 3열 푸터를 기준으로 한다.
- 이번 단계는 문서만 갱신했다. 태블릿 구현과 브라우저 검증은 미진행이다. 구현 후 600/601/768/1024/1025px 경계와 중간 폭, 화면 회전, 터치·키보드 조작, 영상 재생 및 PC 회귀를 확인한다.

## 웨이브 최적화 테스트 파일 이동 (2026-12-19)

- 루트의 .main-wave-baseline.html, .main-wave-baseline.js, .wave-opt-server.cjs, .wave-opt-probe.js, .wave-opt-pilot.json, .wave-opt-finalize.cjs, .wave-opt-docs.cjs를 tools/wave-optimization/으로 이동했다. 아래 과거 기록의 루트 경로는 당시 위치다. 삭제한 파일은 없다.
- 비교 HTML은 새 위치에서 프로젝트 에셋과 같은 폴더의 비교 JS를 참조한다. 서버와 집계 도구는 HTML을 읽을 때 원래 루트 기준 URL로 복원한다. 복원한 HTML이 이동 전과 일치함을 확인했다. 세 CJS는 실행 디렉터리에 관계없이 프로젝트 루트의 소스·문서·보고서를 참조한다.
- 루트에서 node tools/wave-optimization/.wave-opt-server.cjs 또는 도구 폴더에서 node .wave-opt-server.cjs로 실행한다. 두 위치에서 before/after, 계측 및 검증 스크립트, 검증 HTML, CSS, 경로 데이터, 링 PNG 등 10개 GET 응답을 각각 확인했다. PNG 응답은 원본과 바이트 단위로 일치했다. JS·CJS 구문 검사 통과.
- 현재 index.html의 상대 경로 53건이 모두 존재한다. 비교 HTML의 45건 중 이전에 외부 백업한 vr_02_1.png~vr_02_4.png만 기존과 같이 부재한다. 과거 계측 저장·집계 코드는 배열을 기대하지만 현재 reports/main-visual-optimization-runs.json은 집계 객체다. 기존 결과를 보존하기 위해 POST 및 보고서 재생성은 실행하지 않았다.
- images/Abyssion_silver_wave.png는 현재 preload 및 img로 로드한다. 사전 계산한 SVG 경로를 따라 PNG를 캔버스에 그리며 질감·마스크 및 정지 표시에 사용한다. 미사용 파일이 아니므로 외부 백업·삭제 없이 유지했다. 웹 코드·에셋·보고서·전처리 도구는 변경하지 않았다.

## 메인 비주얼 대체 이미지 파일명 변경

- 색상 보정된 대체 이미지의 현재 경로는 images/main.png다. 아래 정리 기록에서 삭제한 동명의 원본은 외부 백업에 보존되어 있다. 파일명과 HTML 참조 경로만 변경했고 변경 전후 SHA-256이 일치한다.

## 미사용 PNG 외부 백업 및 정리 (2026-12-19)

- 저장소 외부 사용자 홈의 Abyssion-backups/20261219-213544에 PNG 13개와 .main-wave-baseline.html을 복사했다. SHA-256 일치를 확인하고 manifest.csv를 백업 폴더에 저장했다.
- images/main.png, vr_02.png, vr_02_1.png~vr_02_8.png, vr_03.png, vr_03_1.png, vr_03_2.png를 삭제했다. 작업 폴더에서 총 20,292,161바이트를 줄였다. main.png 원본은 외부 백업에 보존했다.
- .wave-opt-server.cjs와 .wave-opt-finalize.cjs가 .main-wave-baseline.html을 직접 읽으므로 HTML은 저장소에 유지했다. 과거 화면 재현 시 vr_02_1.png~vr_02_4.png를 백업에서 복원해야 한다.
- 당시 대체 이미지(현재 main.png), vr_01.png, vr_04.png 및 MP4 4개를 유지했다. 현재 사이트 실행 코드는 변경하지 않았다.

## TOP 버튼 정지 위치 조정

- js/common.js에서 버튼 하단의 정지 기준을 Floor Guide 하단보다 100px 아래로 옮겼다. 기존 180px 여백 중 푸터 위에 80px이 남는다. 일반 스크롤 시 우측 60px·하단 36px 고정과 기존 디자인은 유지했다.

## 05. VR 소개 영상 상단 UI 통일

- index.html·css/main.css에서 소개 영상 전용 X 아이콘과 종료 버튼 크기·표시 예외를 제거했다. js/main.js에서 소개 전용 접근성 이름만 제거하여 공통 나가기 아이콘과 ‘VR 종료’ 문구를 사용한다. ‘VR 소개 영상’ 타이틀과 기존 재생·키보드·하단 UI 동작을 유지했다.
- Chrome에서 세 화면의 로고·구분선·상단 버튼 3개와 아이콘의 위치와 크기, 버튼 글자 크기를 실측해 동일함을 확인했다.

## 05. VR 시점 고정 및 Space 재생 제어

- js/main.js에서 고래·해파리의 마우스 이동에 따른 화면 이동을 제거했다. 휠 확대·축소, 기존 상하단 UI와 안내 문구, 반복 재생과 원본 영상은 유지했다. 소개 영상은 기존 고정 위치를 유지한다.
- 세 체험 모두 Space로 일시정지하거나 같은 위치에서 재개한다. 페이지 스크롤과 포커스된 버튼의 기본 클릭을 막고 길게 누를 때 반복 입력을 무시한다. 소개 영상은 기존 재생 버튼과 동작을 공유하며 종료 시 키 이벤트를 해제한다.
- Chrome에서 고래·소개 영상은 일반 화면, 해파리는 전체 화면으로 확인했다. 세 영상에서 포인터 이동 전후 transform 동일, Space 반복 입력 중 정지 시간 유지, 재개 후 시간 증가, 스크롤 6126px 유지와 ESC 종료를 확인했다.

## 05. VR 영상 3종과 공통 UI 최종 수정

- index.html, css/main.css, js/main.js에서 고래 vr_02.mp4, 해파리 vr_03.mp4, 소개 vr_04.mp4의 파일 존재를 확인하고 선택 시에만 해당 소스를 연결하도록 구성했다. 음소거 상태에서 1배속 자동 반복 재생하며 원본 비율과 cover, 기존 그라데이션과 페이드를 유지한다. 역재생·스크러빙·원본 편집은 적용하지 않았다.
- 상단 디자인을 유지하고 svg/vr_ui.svg 기준으로 중앙 안내와 우측 232×174px 패널을 상시 표시한다. 고래·해파리는 영상만 좌우·상하 최대 1.2% 이동하고 휠로 1.03~1.16배 확대·축소한다. 동작 줄이기에서는 포인터 이동을 생략한다. 소개는 변환 없이 기존 재생 버튼과 재생/일시정지·음소거·ESC 안내를 표시한다.
- VR 내부 뷰포트에 전체 화면을 요청한다. 버튼으로 전체 화면만 해제하면 체험을 유지하고 브라우저의 전체 화면 이탈·ESC·닫기는 공통 종료 처리로 연결한다. 종료 시 입력과 예약 프레임을 정리하고 영상 정지·초기화, 스크롤 잠금 해제와 위치 복원을 수행한다.
- Chrome 헤드리스 일반 화면(콘텐츠 1422×804)과 전체 화면(1920×1080)에서 세 대상 진입, 자동 재생 및 loop 설정, 1배속, 입력 시 탐색 0회, 조작 패널과 영상 영역, ESC 종료 후 정지·0초·잠금 해제·스크롤 6126px 복원을 확인했다. 800×600에서는 기존 상단과 하단 안내 일부가 겹친다. 반응형 및 다른 브라우저 검증은 진행하지 않았다.

## 05. 고래 체험 최종 확정 — 영상 자동 반복 재생

- 고래 체험은 진입 시 images/vr_02.mp4를 처음부터 음소거 상태로 자동 재생한다. 원본 1배속과 중앙 cover를 유지하고 브라우저의 loop로 반복한다. 아래 스크러빙·하이브리드 기록은 종료된 테스트 이력이다.
- index.html, css/main.css, js/main.js에서 모드 선택, 마우스 탐색, 자동 왕복, 수중 빛·기포와 관련 이벤트를 제거했다. 고래 화면에서만 조작 안내를 숨겼다. 기존 로고·제목·그라데이션·버튼·페이드와 스크롤 복원은 유지했다.
- 첫 playing 이벤트에서 영상을 표시하고 반복 경계에서 레이어나 소스를 교체하지 않는다. 종료 시 즉시 일시정지하고 페이드가 끝나면 소스 해제와 load()로 위치를 0초로 초기화한다.
- Chrome 헤드리스에서 자동 재생·1배속·cover, 마우스 이동 시 탐색 없음, 음소거 해제, ESC 및 닫기 종료 후 0초, 스크롤·포커스 복원과 재진입을 확인했다. 반복 경계 1회를 포함한 131개 영상 프레임 표본에서 검은 화면이나 레이어 숨김이 감지되지 않았다. 실제 전체 화면 전환은 이번에 재검증하지 않았다.

## 05. 고래 하이브리드 인터랙션 테스트 (2026-12-19)

- index.html의 .vr-whale-scene에서 data-mode="hybrid"를 사용한다. "scrub"으로 바꾸면 기존 정지형 스크러빙, "autoplay"로 바꾸면 정면부터 일반 반복 재생한다. 수중 효과는 hybrid에서만 표시한다.
- js/main.js에서 53번 정면 프레임으로 진입한다. 편도 약 11초의 코사인 곡선으로 왕복하고 포인터 조작 시 현재 프레임과 속도를 이어받아 기존 X좌표 역매핑을 적용한다. 직전 유효 X좌표에서 4px 미만의 이동은 무시한다. 1초간 입력이 없거나 포인터가 이탈하면 현재 위치와 방향에서 자동 유영을 재개한다.
- 한 번에 하나의 seek만 허용하고 조작 시 갱신 폭을 최대 8프레임으로 제한한다. 디코딩이 느리면 실제 왕복 시간이 길어질 수 있다. 종료 시 타이머·이벤트·rAF와 영상 소스를 정리한다. 동작 줄이기 설정에서는 자동 왕복과 수중 효과를 끈다.
- css/main.css에서 상단의 빛과 가장자리 기포를 transform·opacity로 따로 움직인다. 공통 UI와 다른 체험은 유지했다.
- Chrome 헤드리스에서 자동 감속·반전, 좌·중·우 120·53·0번 매핑, 정지·이탈 후 복귀, ESC 종료·스크롤 복원·재진입을 점검했다. 마지막 조정 후 좌우 이동 최대 8프레임, CSS 애니메이션 2개 실행, scrub 정지 유지, autoplay 반복도 확인했다. 실제 기기에서의 체감 속도 및 GPU 부하 비교는 미확인이다.

## 05. 고래 Video Scrubbing (2026-12-19)

- index.html, css/main.css, js/main.js에서 고래 PNG 레이어와 메시 스크립트 연결, 회전·이동·줌 처리를 제거했다. 원본 파일은 보존했다. 고래 선택 시에만 vr_02.mp4를 로드하고 cover로 표시한다. 고래 전용 음영은 소개 화면과 같은 상단 160px·하단 180px 기준이며 도움말에서 사용하지 않는 확대/축소 항목만 숨겼다.
- 1916×1080, 24fps, 121프레임 영상 전체 표본과 정면 부근 연속 16프레임을 비교했다. 0부터 센 53번을 정면으로 선정하고 왼쪽·중앙·오른쪽을 각각 120·53·0번 프레임 내부에 역매핑했다. 영상 교체 시 fps와 정면을 재확인한다.
- rAF 시간 보간과 seeked 대기로 중복 탐색을 제한한다. 정지 시 추가 요청 없이 유지하고 종료 시 이벤트·rAF를 해제한 뒤 닫힘 애니메이션 후 소스를 해제한다. 음소거 버튼은 muted 상태를 전환하며 정지 영상에서 소리는 재생되지 않는다.
- Chrome 헤드리스에서 진입·재진입 2.229초, 좌 5.021초, 우 0.021초, 중앙 2.229초, 이탈 후 4.646초 유지, 음소거 전환, ESC·닫기, 스크롤 6126px 복원, 종료 후 src 제거와 readyState 0을 확인했다. 기존 전체화면 버튼의 요청은 테스트 브라우저에서 거부되어 실제 전체화면 전환은 미확인이다.

## 05. VR Experience 메인 영역 수정 (2026-12-19)

- index.html에서 교체된 vr_01.png(1670×941)에 맞춰 사람, 고래의 몸통·머리·꼬리·양쪽 지느러미, 해파리 4마리와 주요 촉수의 SVG 경로를 다시 작성했다. 기존 1670:942 표시 영역을 유지하고 이미지의 중앙 cover에 SVG 중앙 slice를 맞췄다.
- 물고기 도형과 키보드 진입 그룹, css/main.css의 use 선택자, js/main.js의 ecosystem 요청을 제거했다. 세 대상의 기존 요청과 Soft Glow, Sticky, 그라데이션, 개별 체험 및 소개 영상은 유지했다.
- JS 구문 검사 통과. SVG 세 그룹의 쌍별 교차 영역 없음. Chrome에서 VR 장면만 분리해 너비 1366·1440·1920px마다 사람 1곳, 고래 4곳, 해파리 4곳의 포인터 판정과 물고기 3곳의 비활성 상태를 확인했다. 잔머리와 미세 촉수는 수작업 근사이며 전체 페이지에서 영상·체험 진입과 재생은 재검증하지 않았다.

## 푸터 상단 배경 연결 (2026-12-19)

- css/common.css의 .footer-background::after에 공통 배경색에서 아래로 투명해지는 그라데이션을 적용했다. 08-1·08-2 시안의 우측 푸른 영역과 원본 이미지 중앙 크롭의 청색 채널을 비교한 결과, 80~130px 중 90px이 두 시안 모두에서 가장 가까워 초기 기준 120px을 조정했다.
- 배경 레이어 안에서만 이미지 위에 겹친다. 기존 배경 이미지, 푸터 높이와 콘텐츠 배치, Floor Guide 이후 180px 여백은 변경하지 않았다.

## 08. Floor Guide 클릭 활성 상태 수정 (2026-12-19)

- index.html과 css/main.css의 선택 표시만 변경했다. 07-2~07-5를 대조해 기존 selected.svg의 공통 판 경로와 #6493AB → #406C84 그라데이션을 인라인 SVG로 공유하고, 발광 그룹 4겹은 제외했다. 윗면 선은 2.6에서 2로 줄이고 측면은 시안 표본 #355F77과 기존 2px 선을 적용했다.
- 선택된 동안 호버 그림자와 빛의 중첩을 차단했다. 비활성 호버 애니메이션, 층 간격 및 크기, 이미지·텍스트 전환, JS와 원본 에셋은 유지했다.
- Headless Chrome 1920×1080에서 [B1](reports/selected-B1.png) → [1F](reports/selected-1F.png) → [2F](reports/selected-2F.png) → [3F](reports/selected-3F.png) 순으로 검증했다. 네 층 모두 클릭 직후 포인터가 위에 있을 때와 이탈 후의 스택 PNG가 동일했다. 단일 선택 유지, 이전 층 비활성 복귀, 선택 번호 Text Main·비활성 Text Sub, 520×586 스택·130px 간격을 확인했다.

## 08. Floor Guide 구현 및 PC 검증 (2026-12-19)

- index.html, css/main.css, js/main.js의 Floor Guide 영역에 구현했다. 이전 3:7·880px 검토안보다 이번 07-1~07-5 시안 및 사용자 지시를 우선했다. Reservation 다음 일반 스크롤 섹션으로, 외관 Overview에서 모두 미선택 상태로 시작한다. B1 자동 선택은 없다.
- store_bk.png 전체 배경과 상하단 200px 그라데이션을 유지한다. 1920px에서 왼쪽 시작 232px, 이미지 856×481.5px(16:9), 테두리 1px·반경 12px, 선택 SVG 시작 1142px, 520×586px 스택과 130px 층 간격을 적용했다. 공통 폰트 변수를 사용하며 설치 서체에 따라 시안과 글자 폭이 달라질 수 있다.
- 02_Individual_Floors 기본 및 선택 SVG의 판·측면·발광을 사용하고 번호는 별도 텍스트로 표시했다. 마름모와 측면 및 번호에만 포인터가 반응한다. 상층이 겹친 부분을 우선한다. 호버는 이동 없이 표면 clipPath 안에서 800ms 1회 빛이 지나가고, 클릭 시 그림과 설명을 350ms 페이드한다. 이미지 5개를 미리 로드하고 디코딩 완료 시 마지막 선택만 적용한다.
- Headless Chrome 1920×1080에서 [Overview](reports/floor-overview.jpg), [B1](reports/floor-B1.jpg), [1F](reports/floor-1F.jpg), [2F](reports/floor-2F.jpg), [3F](reports/floor-3F.jpg), [호버](reports/floor-hover.jpg)를 캡처해 시안과 대조했다. 각 상태에서 높이 약 1078px 및 제목 위치 동일. 배경 빛·궤도·암초, 활성 그라데이션, 텍스트와 배치를 시각 검토했다. 시안별 상하 캡처 범위가 달라 전체 픽셀 일치 검사는 하지 않았다.
- EXPLORE 링크로 #floor-guide 진입 시 상단 약 80px, 앞 섹션 간격 250px, Footer 간격 180px, 페이지 끝 TOP 하단과 섹션 하단 차이 0px. 마름모·번호 클릭, 겹침 및 빈 영역, 호버 시 콘텐츠 유지, Tab·Enter·Space, 재선택, 연속 선택, reduced motion 전환 0ms를 확인했다. 1280×720 크기 변경 시 가로 넘침 없이 선택 유지. 공통 코드, 다른 섹션과 원본 에셋은 이번 작업에서 수정하지 않았다. 반응형·VR 후속 구현 및 Commit·Push 없음.

## TOP 버튼 하단 정지 (2026-12-19)

- css/common.css와 js/common.js의 TOP 버튼만 변경했다. 기존 fixed와 우측 60px을 유지하고 Floor Guide 하단 실측값에 따라 하단 여백을 최소 36px로 계산한다. 위치에 별도 전환 효과를 적용하지 않고 기존 스크롤 처리와 ResizeObserver를 사용한다.
- Headless Chrome 1920×1080 및 1280×720에서 정지 경계 전후를 1px씩 왕복했을 때 불투명도 1을 유지했다. 현재 빈 Floor Guide와 브라우저에서만 높이를 880px로 변경한 경우 모두 최하단 버튼과 섹션의 하단 차이 0px, 푸터까지 180px이었다. 높이 증가 직후 하단 36px 복귀와 클릭 후 scrollY 0·버튼 숨김도 확인했다.

## PC 헤더 여백 및 서브메뉴 가운데 정렬 (2026-12-19)

- css/common.css에서 1920px 기준 좌우 80px·130px을 뷰포트 너비에 비례해 적용했다. 기존 열 너비 공유 방식을 유지하고 각 서브메뉴와 텍스트를 대메뉴 중심축에 맞췄다. ARCHIVE 열은 비워 두었다. 아래 좌측 정렬 기록은 이전 기준이다.
- Headless Chrome에서 1920·1440·1280·1537px로 창 너비를 바꿔 확인했다. 1920px에서 스크롤바를 제외한 헤더 양끝 여백은 80px·130px이었다. 모든 너비에서 서브메뉴 9개의 중심 차이는 최대 0.0078125px였으며 각 링크 양끝 안쪽 1px에서 포인터 대상이 일치했다. 메뉴 간격 100px, 폰트 22px·18px, 본체 80px, 패널 240px을 확인했다.

## PC 헤더 메뉴 조정 (2026-12-19)

- css/common.css에서 대메뉴 22px, 서브메뉴 18px로 변경했다. 기존 비율 열 대신 우측 정렬과 버튼 간격 100px을 적용했다. js/common.js에서 ARCHIVE 포함 네 버튼의 너비를 드롭다운에 공유한다. 이전 열 비율과 메뉴 좌표 기록은 과거 기준이다.
- Headless Chrome에서 1920·1440·1280px 너비로 확인했다. 본체 80px, 펼침 320px, 메뉴 사이 세 간격 모두 100px, 서브메뉴 9개의 좌측 오차 0px이었다. 버튼과 링크 총 13개의 네 모서리 안쪽 1px에서 포인터 대상이 일치했다. EXPLORE 호버 열림, 첫 서브메뉴 호버 색상, 패널 빈 공간 유지와 외부 이탈 후 닫힘을 확인했다.

## Main Visual — 배경 대체 이미지 재적용 (2026-12-19)

- 이번 요청이 과거 PNG 제거 지침에 우선한다. main.png와 main.mp4 원본을 보존하고 브라우저 색상 행렬로 보정한 대체 이미지(현재 images/main.png, 1916×1080, 2,326,829바이트)를 별도 저장했다. index.html에서 영상 다음 저우선순위·비동기 디코딩으로 연결했다. css/main.css에서 두 레이어의 cover/center 및 상하단 200px 그라데이션을 공유한다.
- js/main-visual.js의 기존 8초 웨이브 뒤에 독립적인 배경 전환 처리를 추가했다. playing 및 영상 프레임 콜백 이후 300ms 동안 PNG를 숨긴다. 콜백 미지원 시 playing 후 두 번의 rAF로 대체한다. 일시정지·버퍼링·오류 시 이미지 복귀. 로고와 웨이브 코드는 유지했다.
- [원본](reports/background-original.png) · [보정](reports/background-corrected.png) · [영상 첫 프레임](reports/background-video.png). 960×540 center cover 분석에서 평균 밝기 58.51→58.06(영상 57.99), 명암 표준편차 50.22→49.46(49.76), HSV 채도 89.99→90.44%(90.61%). 블루·퍼플 성분 지표와 [전후 측정 원자료](reports/main-visual-fallback.json)를 별도 보존했다.
- Headless Chrome 1920×1080 DPR 1 로컬 HTTP no-store, 기존 커밋과 적용본 각 6회 교차 측정. 중앙값 loadeddata 695.05→705.85ms, 첫 예상 표시 683.55→702.25ms, 웨이브 초기화 3.0→2.9ms. PNG 전환 시작 791.9ms, 완료 1108.55ms. 표시 예상 시각은 PNG가 완전히 사라진 시각과 구분한다. 일반 적용본 6회 각 1.55초 드롭 0. 이전 전경 측정과 조건이 다르며 네트워크에서 추가 전송 비용은 남는다.
- [2.2초 지연](reports/background-delay.png) 시 영상 readyState 0에서도 PNG 및 웨이브 표시, 이후 [재생](reports/background-playing.png) 전환 확인. 지연 실험 1회에서 3.65초 시점 누적 드롭 2개. [404](reports/background-error.png), 자동재생 비활성 모의, 재생 후 일시정지에서 PNG 유지 또는 복귀 확인. reduced motion 전환 0초 확인. 기존 보고서 및 임시 파일 보존.

## 최신 결정 사항 (2026-12-19)

아래 기준이 이전 단계의 범위와 구현 지침보다 우선한다. 이전 기록은 당시 구현 이력으로 보존한다.

### VR Experience

- 고래 체험, 해파리 체험, 사람 클릭 소개 영상만 유지한다. 물고기 떼 및 심해 생태계 개별 체험은 최종 제외하며 후속 VR 작업에서 관련 호버·클릭·키보드 진입 영역을 제거한다.
- 고래 이미지 기반 방식은 보류한다. 후속 단계에서 vr_02.mp4로 Video Scrubbing을 테스트한다. 영상은 오른쪽 사선 → 정면 → 왼쪽 사선 순이다. 마우스 X 좌표를 currentTime에 역매핑해 왼쪽은 영상 끝, 중앙은 실제 정면 프레임, 오른쪽은 영상 시작에 대응시킨다. 부드럽게 보간하고 포인터가 멈추면 해당 프레임을 유지한다.
- vr_03.mp4는 해파리 체험 후보로, 실제 영상 확인 후 연결 여부를 결정한다.
- 사람 클릭 소개 영상 vr_04.mp4의 전체 화면, 상하단 그라데이션, 자동 반복을 유지한다. 루프 경계의 끊김은 추후 영상 자체를 보정해 교체한다.

### Floor Guide

- Overview 다음에는 B1을 우선 노출하는 방향으로 진행한다. 기존 시안과 SVG 에셋을 기준으로 PC 좌우 3:7, 높이 약 880px를 우선 검토한다. 수치는 아직 확정하지 않았다.

### Deep Archive

- ARCHIVE 서브페이지 제작 및 연결은 보류한다. 최종 사이트에 다음 문구를 반드시 한 번 포함한다. 서브페이지 제작 시 그 페이지에만, 미제작 시 메인 Deep Archive 하단에 표기한다.
- “생물 정보는 대표 종을 기준으로 하며, 이미지는 전시 콘셉트에 맞춰 재해석되었습니다.”

이번에는 결정 사항만 기록했다. VR 기존 구현과 Floor Guide 빈 섹션은 유지한다.

## Main Visual — 성능 승인 및 시각 비교 (2026-12-19)

- 기존 최적화 구조·디자인·8초 순환 유지 승인. 추가 성능 최적화는 진행하지 않는다. [집 PC 전경 측정과 Headless 재현 캡처](reports/main-visual-home-2026-12-19.md), [전경 3회 원자료](reports/main-visual-home-2026-12-19.json)를 학원 PC 자료와 분리했다.
- 일반 재생에서 좌하단 미세 선과 우상단의 약한 결을 확인했다. 좌하단 선은 원본 PNG에 없고 경로 시작점의 전후경 경계와 위치가 일치한다. 강한 전체 빗살은 반복 픽셀 읽기 조건에서만 두 번 재현됐다. 원인 확정 및 웹 코드 변경은 하지 않았다.
- 루트의 .main-wave-baseline 2개와 .wave-opt- 계열 5개는 서비스 코드에서 참조하지 않는다. 과거 비교 환경 재실행에 쓰이는 파일이므로 정리 여부는 사용자 확인 대기. 삭제·Commit·Push 및 VR·Floor Guide 구현 없음.

## Main Visual — 집 PC 최종 검증 (2026-12-19, 성능 승인 완료)

- 집 PC Windows Chrome 159 전경 창 996×1048, DPR 1.25, 로컬 HTTP Range/no-store, 인위적 제한 없이 각 7초. 창이 가려진 예비 측정은 제외했다. 첫 회는 새로고침, 이후 같은 페이지를 회차별 URL로 다시 로드했다. 기존 계측기를 메모리에서 확장했으며 reports 파일은 학원 PC 기록으로 보존했다.

| 항목 | 1회 | 2회 | 3회 | 중앙값 |
|---|---:|---:|---:|---:|
| loadeddata (ms) | 385.6 | 330.3 | 343.5 | 343.5 |
| 첫 프레임 합성 제출 및 예상 표시 (ms) | 385.2 | 329.9 | 342.5 | 342.5 |
| 첫 프레임 콜백 (ms) | 386.2 | 330.4 | 342.5 | 342.5 |
| playing (ms) | 449.1 | 383.3 | 396.9 | 396.9 |
| 웨이브 모듈 초기화 (ms) | 2.9 | 15.2 | 10.5 | 10.5 |
| 경로 준비 (ms) | 0.3 | 0.5 | 0.6 | 0.5 |
| paint 평균 (ms) | 3.84 | 3.67 | 3.69 | 3.69 |
| paint P95 (ms) | 5.5 | 5.7 | 5.3 | 5.5 |
| 영상 드롭/전체 프레임 | 0/162 | 0/163 | 0/163 | 0/163 |

- 첫 프레임은 requestVideoFrameCallback의 presentedFrames가 모두 1이었다. presentationTime과 expectedDisplayTime은 각 회 동일했다. 물리 화면 발광 시각은 측정하지 않았다. loadeddata 이벤트 전달 시점과 표시 예상 시각은 독립적이다. 학원 PC 조건(1920×1080 DPR 1, rAF 지연)과 직접 속도 비교하지 않는다.
- 전경 3회 계측 중 포착한 오류·경고 0건, 최대 대기 웨이브 rAF 1개. Chrome 내부 프레임 1920×1080 → 1440×900 → 1920×1080에서 두 캔버스 위치와 크기 일치, 정적 링 opacity 0, 영상 진행. 각 섹션과 Footer 스크롤, 가로 넘침 없음, 상단 복귀 후 텍스처 준비 확인. 세부 인터랙션 전수 검사는 제외했다.
- 별도 내장 브라우저 1920×1080에서 경계 8414→16414ms, 간격 8000ms. 후경→로고→전경 순서 확인. 2048개 좌표 오차 0, 전경 판정 동일. 위상 0, .001, .125, .375, .75, .999, 1에서 전후 RGBA 차이 0. 최초 읽기는 기존 코드 자체 반복에서도 최대 255 차이가 났다. 6회 준비 후 시작과 끝 픽셀은 양쪽 레이어에서 2회 일치했다.
- 재생 표본에서 뚜렷한 잔상·정지 링 중복은 관찰되지 않았다. 좌하단에 가는 선이 보이는 표본이 있고 반복 픽셀 읽기 후 고정 위상에서 밝은 부분에 빗살무늬가 보였다. 전후 동일하므로 최적화 회귀로 단정하지 않는다. 후속 확인 시 동일 위상을 픽셀 읽기 없이 캡처해 원본 질감 및 삼각형 클리핑 경계와 대조한다. 보조 화면 639px 헤더 겹침은 Responsive 단계에서 검토한다. 코드 수정·임시 파일 삭제 없이 사용자 확인을 기다린다.

## Main Visual — 사전 계산 경로 데이터 최적화 (학원 PC)

- 생성: js/main-wave-data.js, tools/build-main-wave-data.cjs. 수정: index.html, js/main-visual.js, AGENTS.md, PROGRESS.md, reports/main-visual-performance.md. reports/main-visual-optimization-runs.json/ main-visual-geometry-verification.json에 검증값을 기록했다. CSS·다른 섹션JS·원본에셋·영상은 수정하지 않았다.
- SVG API로 한 번 계산한2048개 중심/법선 및256개 전경 판정을196689byte JS 데이터로 저장했다. 반올림/Float32 변환없이 기존 JS Number 정밀도 유지. 런타임getTotalLength/getPointAtLength 제거,6400회→0회. resize도 기존scale 변환으로 같은 표본 재사용. 일반상대경로defer스크립트이며fetch없음.
- 기존8초 위상/좌표 보간/곡면 매핑/질감/마스크/전경·후경/로고 및 영상설정 유지. 원래 렌더링·애니메이션 루프 문자열 동일/CSS 및다른섹션JS 해시 동일확인. 배경PNG Fallback 추가없음.
- 정밀도: 최대좌표오차0/전경판정동일. 캔버스 읽기상태를 맞춘5개고정위상(0/.125/.375/.75/.999)에서전후RGBA채널차이0. 첫읽기는동일한원래코드끼리도최대1/255차이가있어준비단계로분리했다. 전체8초전수픽셀검사는아니다.
- 1920×1080/DPR1/Range/no-store/7초 계측을전후각3회수행. 초기화중앙값2202.5→4.5ms,경로/정점준비2199.2→0.7ms,첫영상프레임콜백4.081→1.934초,loadeddata3.139→0.973초. paint평균의실행별중앙값3.08→3.26ms/p95 4.8→4.8ms. 초기화약99.8%감소/첫콜백약52.6%단축.
- 브라우저rAF가간헐적으로약1초간격으로제한되는환경이었다. 영상드롭은전0/22/21·후0/21/21로관측됐다. 무드롭이나실제표시1.00초달성을주장하지않는다. 영상데이터준비는목표수준이나표시시점은일반전경브라우저에서추가실측필요. 기존분석3.361/1.004초와현재조건의절대값을섞지않는다. 원자료에예비계측/추가포커스계측을diagnosticRuns로별도구분했다.
- 1440×900 resize에서도링·전경크기/위치일치,가로overflow없음/영상재생/정적링opacity0/poster없음/콘솔error·warn없음. JS구문/데이터경로hash/표본수/유한값검사통과. file://직접실행은별도검증하지않았다. Commit·Push없음.

## Main Visual — 초기 로딩 성능 분석 (구현 변경 없음)

- 사용자 요청에 따라 개선은 적용하지 않고 분석만 진행했다. 보고서 reports/main-visual-performance.md, 요약 계측자료 reports/main-visual-performance.json 추가. HTML/CSS/JS/영상/PNG는 수정하지 않았다.
- 로컬 HTTP/Range/no-store,1920×1080/DPR1에서웨이브활성/비활성각3회·탐색시작후7초측정. 비활성은진단서버응답에서웨이브JS만제거하고동일이미지·영상·다른스크립트를유지했다. 다른viewport예비측정은제외했다.
- 첫영상프레임중앙값활성3.361초/비활성1.004초(차2.357초). 주요원인은초기6400회SVG getPointAtLength동기계산. 해당구간2.198~2.423초,중앙값2.296초로모듈초기화시간99%이상. Long Task로확인했다. window.load/영상이벤트종속/PNG Fallback/rAF중복이주원인은아니다.
- 반복paint JS평균2.50~2.92ms/p95 4.1~5.0ms. 한paint514회drawImage,Canvas2층/마스크2회,임시객체·배열할당은존재하나초기블록이더명확하다. 웨이브대기rAF최대1개,영상드롭3회모두0. GPU하드웨어부하는직접측정하지못했으므로GPU포화로단정하지않았다.
- main.mp4약23.94MB/1916×1080/H.264/24fps/10.04초/AAC트랙,moov앞배치. 디코더processingDuration은양쪽범위가겹쳐초기지연의주원인으로특정할근거없음. 실서비스회선다운로드실측은아니다.
- 제안1순위는동일경로표본/법선을미리계산한데이터로재사용하여매방문2.3초동기계산을없애는것이다. 디자인/속도/표본수변경없이가능한방향. 아직제품코드에적용하지않았으며후속개선후재측정필요. 비활성에서도남는약0.66~0.75초초기작업의정확한함수는이번에귀속하지않았다.
- 진단파일/서버/탭정리,제품코드미변경. Commit·Push없음.

## Main Visual — 배경 PNG Fallback 완전 제거(2026-12-18)

- 수정 파일: index.html, css/main.css, js/main-visual.js, AGENTS.md, PROGRESS.md. images/main.png 원본은삭제/수정하지않고웹코드연결만제거했다. 다른에셋/섹션변경없음.
- 배경PNG img/video poster/PNG 표시및visibility전환CSS/영상opacity Fade/playing·timeupdate·source error·video error·실제프레임대기·play Promise Fallback과is-video-playing/is-video-failed클래스를모두제거했다. main-visual.js에는기존웨이브초기화만남긴다. 영상로딩이벤트에웨이브를연결하지않는다.
- main.mp4는HTML autoplay/muted/loop/playsinline/preload=auto로즉시로딩·자동재생하며controls없음/cover/center유지. 미디어레이어와video 배경은공통Secondary변수#0A1B2E로지정했다. 별도의로딩UI나재생실패처리를추가하지않았다. 기존영상의색감/필터설정(추가CSS색상필터없음)은그대로두었다.
- 상하단200px그라데이션/영상z-index/100vh/콘텐츠/로고/8초웨이브/스크롤은유지한다. 웨이브모듈은작업전과바이트동일,main.js및콘텐츠이후CSS도동일함을비교확인했다.
- 실제로컬HTTP브라우저1280×720에서main.mp4응답을보류해readyState0 상태를만들었다. poster null/배경img0개/main.png참조0개/배경rgb(10,27,46)/transition0s/링is-texture-ready를확인했고실제화면에단색배경과로고·웨이브만표시됐다.
- 응답재개후영상readyState4/currentTime5.78초/paused=false/muted=true/loop=true/autoplay=true/playsinline=true/controls=false/cover/50%50%/opacity1을확인했다. media클래스는main-visual-media뿐이며로딩클래스없음. 로고rect기존[382.5,294.28125,500,135.40625]유지,콘솔error/warn없음.
- JS구문검사및Fallback코드참조제거검사통과. main.png 원본존재확인. file://직접실행은이번에별도검증하지않았다. Commit·Push없음.

## Main Visual — 영상 로딩과 콘텐츠 초기화 분리(2026-12-18)

- 생성: js/main-visual.js. 수정: index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md. 영상·PNG·로고·링원본에셋은수정하지않았다.
- 원인확인: main.png를직접열어순수배경이며로고/링이없는것을확인했다. 기존웨이브는영상이벤트/window.load에직접종속되지않았고부모로딩클래스opacity/animation-play-state종속도없었다. 다만common.js→vr-whale-mesh.js→main.js의defer순서에서마지막공유main.js에Main Visual초기화가묶여있어앞선다른섹션스크립트응답이늦으면콘텐츠초기화도늦어질수있었다. 영상요청과함께링이미지/JS를경쟁로딩하던우선순위도보완했다. 특정실환경의영상다운로드만이원인이었다고단정하지않는다.
- Main Visual두모듈만전용파일로이동하고defer/high 우선순위로다른스크립트앞에연결했다. 링초기화를먼저등록하며영상모듈은별도클로저에서배경상태만관리한다. 링PNG는preload/image/eager/high/async decode로빠르게준비한다. 로고는기존고정이미지로즉시표시하고임의의로고애니메이션은추가하지않았다.
- 웨이브의곡면매핑/8초위상/경과시간/반투명합성/전경·후경코드는이동전과바이트동일하게유지했다. About이후main.js도그대로다. 영상playing/실패/Fade이벤트에서는링재초기화/경과시간리셋/부모opacity변경을하지않는다.
- 배경PNG는영상Fade500ms동안유지하고이후visibility hidden으로완전히숨긴다. 실패하면지연없이visible로복원한다. 처음부터autoplay가시작된경우도놓치지않도록play()성공후실제프레임확인함수를호출한다. 기존requestVideoFrameCallback/영상500ms Fade/상하단200px그라데이션/전체레이어/스크롤기준유지.
- 실제로컬HTTP브라우저1280×720에서main.mp4와vr-whale-mesh.js응답을수동보류했다. 문서interactive(아직load완료전),영상readyState0/currentTime0인데도링은is-texture-ready이며PNG배경위의시간차화면에서계속움직였다. 이후응답을재개하니document complete/영상재생시간4.18초/영상opacity1/배경PNG hidden,링상태유지를확인했다. 정상페이지콘솔error/warn없음.
- MP4만404인별도테스트에서is-video-failed/배경PNG visible/링is-texture-ready 및시간차물결이동을확인했다. 로고rect[382.5,294.28125,500,135.40625]유지. 의도한404외의실패를숨기는코드는추가하지않았다. 초기로드완료를보류한검증이라브라우저자동탐색대기는타임아웃됐지만열린페이지에다시연결해위상태를직접확인했다.
- 두JS파일구문검사통과/링코드동일/다른섹션JS동일검사통과. file://직접실행/실서비스네트워크속도별실측은이번에별도진행하지않았다. 상대경로/로컬fetch없음유지. Commit·Push없음.

## Main Visual — 물결 빗살 줄무늬 원인 수정(2026-12-18)

- 수정 파일: js/main.js, PROGRESS.md. HTML/CSS/로고/PNG/SVG/배경영상/다른섹션은수정하지않았다. 기존8초위상/30fps/일정경로속도/전경·후경분리/마스크/정적PNG opacity0/레이아웃유지.
- 원인: 원본PNG를256개의좁은clip조각으로4096×200 atlas에다시그린뒤각조각을독립회전시켜출력했다. 출력폭에는0.8px겹침이있었고곡선에서는직사각형조각의모서리가반복중첩됐다. clip/재샘플링의경계및source-over의반투명알파누적이질감의가장자리에촘촘한밝고어두운줄을만들었다. PNG원본에새로추가된줄무늬나정적레이어재등장이아니다.
- 조각atlas/조각회전출력/반복텍스처copy를제거했다. 원본PNG를연속된접선·법선좌표에서직접샘플링하고공유꼭짓점을가진삼각면에매핑한다. 이웃면이동일한경계를사용하고출력경계를확장하지않으므로직사각형팬모양중첩이사라진다. 경계clip마다copy로지우는방식도사용하지않는다. 2048개곡선표본을초기화때캐시하고이동좌표는선형보간한다.
- Canvas이미지보간을high로명시하되blur/filter/색상필터/추가백색선/발광은전혀추가하지않았다. 매프레임clear후원본알파로제한하며질감의명암과실버블루색은원본PNG에서가져온다. 투명경계에일정한밝기를덧칠하는대신중첩구조를제거했다. file://호환성을위해픽셀읽기/fetch/WebGL텍스처로딩은도입하지않았다.
- 실제로컬HTTP브라우저1280×720에서수정중간안과최종안의시간차화면을비교했다. 최종공유경계/겹침0 매핑에서기존촘촘한빗살형반복줄이제거되고상단·하단곡선의명암이더부드럽게이어지는것을확인했다. 원본의섬세한물결결은유지한다. 전체블러로숨긴결과가아니다.
- 정적PNG opacity0,링rect[282.5,232,660,259.96875],로고rect[382.5,294.28125,500,135.40625],영상재생중,가로overflow없음,콘솔error/warn없음. 기존8초위상계산유지확인. JS구문및작업전스냅샷과비교한웨이브모듈외JS/HTML/CSS동일검사통과. 전8초주기녹화/file://직접실행은이번에별도진행하지않았다. Commit·Push없음.

## Main Visual — 정지 웨이브링 중복 표시 수정(2026-12-18)

- 수정 파일: css/main.css, PROGRESS.md. 실제 원인은 .main-visual-wave-frame.is-texture-ready .main-visual-wave의opacity0.65였다. 전경/후경canvas가움직이는동안정적PNG도65%로계속그려져잔상처럼겹쳤다. 이전단계에서정적실루엣기반으로남겨둔구조였으며캐시문제가아니다.
- 애니메이션준비상태에서만정적PNG opacity를0으로바꿨다. 이미지요소는질감/알파원본과기존레이아웃계산에필요하므로삭제하지않고직접표시만해제했다. canvas의destination-in은색을추가하지않고알파만제한한다. 기존8초순환/UV질감/전경·후경합성코드와속도는전혀바꾸지않았다.
- 확인항목:HTML에링원본img1개만존재하며배경이미지/가상요소중복없음. SVG는display none/경로fill·stroke none이며SVG image요소없음. 로고PNG를직접열어링없이워드마크만포함된것을확인했다. Main Visual미디어가상요소는기존상하단그라데이션만표시한다.
- 실제로컬HTTP브라우저1280×720에서is-texture-ready/원본PNG opacity0/링프레임background-image none/::before·::after content none/SVG display none을확인했다. 시간차화면에서정적PNG없이canvas질감만움직였다. 로고rect[382.5,294.28125,500,135.40625]유지,main.mp4재생중,콘솔error·warn없음.
- 초기화전/JS미작동/기존reduced-motion정적대체정책은유지한다. 로고·영상·HTML·JS·에셋·다른섹션변경없음. 새로운효과추가없음. Commit·Push없음.

## Main Visual — PNG 물결 질감 8초 순환(2026-12-18)

- 수정 파일: index.html, css/main.css, js/main.js, PROGRESS.md. 원본PNG/SVG/영상은 수정하지 않았다. 기존24초타원빛효과를제거하고실제PNG질감을곡선방향으로이동시키는Canvas2D구조로변경했다. 외부라이브러리추가없음.
- SVG폐곡선은화면에서숨기고256개등간격아크/접선좌표로측정한다. 원본PNG를4096×200 질감띠로한번펼친뒤8초에한번UV좌표를순환시키며고정곡선에다시매핑한다. 시간에따라투명도를진동시키거나작은빛점만움직이는방식이아니다. PNG전체360도회전/흰색stroke/점선/추가네온/Glow없음.
- 새전경/후경canvas에곡선구간을분리하고양쪽을원본PNG알파로destination-in마스킹한다. 뒤쪽곡선→고정로고(z1)→돌아오는앞쪽곡선(z2)순서로합성한다. 원본PNG는정적실루엣기반으로유지하고질감이준비된동안만opacity0.65로균형을맞춘다(고정값이며pulse없음). PNG원본의실버블루질감/기울기/위치는그대로다.
- elapsed/8000으로등속순환하고동일한폐곡선질감띠를감싸시작·끝을연결한다. 약30fps,실제표시너비×최대DPR2로렌더한다. 화면밖/비활성탭에서는rAF를멈추고복귀시이어서재생한다. reduced-motion에서는추가canvas를숨기고PNG opacity1로표시한다. 초기화실패/JS미작동시에도원본PNG가남는다. 픽셀getImageData/fetch없음.
- 실제1280×720 브라우저시간차화면에서링내부물결띠의명암과질감이좌상단→우상단→하단경로방향으로이동하는것을확인했다. 단일발광점대신띠전체가매핑되며링외곽/로고는고정이다.8초는JS의실제순환계산값으로확인했고전주기를별도영상으로녹화하지는않았다.
- 전경canvas의비트맵반올림이Grid높이에약0.03px영향을주는것을발견해명시적1998/787 aspect-ratio로보정했다. 최종링/전경rect모두[282.5,232,660,259.96875],로고rect기존[382.5,294.28125,500,135.40625]유지. 영상재생중/가로overflow없음/콘솔error·warn없음. 배경main.mp4/PNG대체/그라데이션/스크롤기능변경없음.
- JS구문/인라인SVG XML검사통과. 스냅샷비교로브랜드영역외HTML·고정로고HTML·About이후CSS·웨이브모듈외JS동일,PNG원본바이트동일확인. file://직접실행및OS reduced-motion변경은이번에별도검증하지않았다. Commit·Push없음.

## Main Visual — 원본 PNG 및 알파 마스크 빛 순환(2026-12-18)

- 수정 파일: index.html, css/main.css, PROGRESS.md. 사용자가 요청한 기존 images/Abyssion_silver_wave.png를 HEAD의 원본 바이너리 그대로 복원했다(바이트 일치 검사 통과). 새 SVG 에셋은 수정하지 않고 경로 좌표만 인라인 defs에 재사용했다.
- 시각적 링은 원본 PNG만 표시한다. SVG의 흰색stroke/점선/고휘도발광점/blur 레이어는 더 이상 연결하지 않는다. 인라인 main-wave-orbit은defs 내부 fill=none/stroke=none이며 움직임 경로만 제공한다.
- PNG와 동일한1998×787 좌표계의 alpha mask에 원본PNG를 사용한다. 그 안에서만 넓은380×160 반경의 타원형 radial gradient가24초/무한/일정 경로 속도로 순환한다. 그라데이션은실버블루/중심opacity0.3→중간0.16→외곽0이며 별도의 흰색중심점/외곽선/점선/네온/blur를 추가하지 않았다. 빛의화면합성은screen을사용하며 PNG의투명한영역밖에는표시되지않는다.
- 링의660px너비/원본비율/translateX(-20px)/정렬/로고와의레이어관계는유지한다. 전체링회전없음. reduced-motion에서는추가빛레이어만숨기고원본PNG를유지한다. 배경영상/PNG대체/그라데이션/스크롤/다른섹션/JS변경없음.
- 실제1280×720 브라우저에서PNG로딩1998×787,링과마스크레이어rect동일[282.5,232,660,259.96875],mask-type alpha,경로stroke/fill none,24s속성을확인했다. 시간차측정에서빛레이어의타원위치가[678.05,296.08]→[415.01,325.21]로변하고링rect는동일했다. 중앙로고rect[382.5,294.28125,500,135.40625]유지,영상재생중,가로overflow없음,콘솔error/warn없음. 전체24초반복경계를별도로녹화하지는않았다.
- 인라인SVG XML 검사 및원본PNG바이트동일/웨이브관련외HTML·CSS범위/JS미변경검사통과. file://직접실행은이번에별도검증하지않았으며fetch는사용하지않는다. Commit·Push없음.

## Main Visual — 내장 에너지 궤도 SVG 적용(2026-12-18)

- 수정 파일: index.html, css/main.css, PROGRESS.md. 실제 경로 images/Abyssion_silver_wave.svg(1998×787)를 확인하고 기존 PNG 참조를 교체했다. SVG 원본은 수정하지 않았다. 작업 시작 시 기존 PNG는 이미 삭제 상태였으며 복원/삭제 작업은 하지 않았다.
- SVG에는 폐곡선 orbit/실버 블루 gradient/blur/두 개의 dashoffset animate/두 개의 animateMotion 발광점이 포함되어 있다. 모두24초 무한 반복이며 두 발광점은12초 위상차를 사용한다. 브라우저가 img에서도 내장 애니메이션을 재생하므로 inline/fetch/추가JS나 중복 발광을 도입하지 않았다.
- 이전30초 전체회전 keyframes/animation/관련CSS reduced-motion 회전 중지 규칙을 제거했다. 링 전체의 형태·기울기는 고정되고 빛만 원본 곡선을 따라 순환한다. 기존 wrapper의 translateX(-20px)/660px 표시 너비/원본 비율/레이어 관계를 유지했다. 중앙 로고/배경 main.mp4와PNG 대체/그라데이션/다른 섹션·JS 변경 없음.
- 실제1280×720 브라우저에서 SVG 로딩(원본1998×787),고정rect[282.5,232,660,259.96875],transform none/외부animation none을 확인했다. 시간차 화면에서 두 발광 포인트가 궤도를 따라 이동하고 중앙 로고 rect[382.5,294.28125,500,135.40625]가 유지됐다. 배경 영상 재생 및 콘솔error/warn없음. SVG XML 검사 통과.24초 주기/indefinite는 원본 속성으로 확인했으며 전체 반복 경계를 영상으로 녹화 검증하지는 않았다.
- 내장SMIL 모션은 원본 그대로 사용한다. 외부img 안의 SMIL은 페이지CSS로 중지할 수 없으므로 OS reduced-motion에 따른 별도 정적 버전 제공은 현재 추가하지 않았다. Commit·Push 없음.

## Main Visual — 웨이브링 회전(2026-12-18)

- 수정 파일: index.html, css/main.css, PROGRESS.md. 중앙 워드마크는 그대로 두고 기존 Abyssion_silver_wave.png만 시계 방향360도/30초/linear/infinite로 회전하도록 추가했다. 원본 이미지와 영상·JS·다른 섹션은 수정하지 않았다.
- main-visual-wave-frame 래퍼가 기존 Grid 배치/너비100%/translateX(-20px)를 담당하고, 내부 이미지는 center center를 축으로 rotate만 적용한다. 기존 이미지 크기660×약260px 및opacity1을 유지하며 정렬 transform과 애니메이션 transform이 충돌하지 않는다. reduced motion 환경에서는 회전을 생략한다.
- 실제1280×720 브라우저에서 시간차 회전 행렬 변화와 중심[612.5,361.984]의 동일함(소수점 렌더 오차약0.00003px)을 확인했다. 로고 rect/transform none 유지,30s/linear/infinite,배경 영상 재생(paused=false),가로overflow없음,콘솔error/warn없음. Commit·Push 없음.

## Main Visual — MP4 배경 및 PNG 대체 표시(2026-12-18)

- 수정 파일: index.html, css/main.css, js/main.js, PROGRESS.md. images/main.mp4를 상대 경로로 연결했다. 원본 main.png/main.mp4 및 다른 에셋은 변경하지 않았다.
- 기존 PNG를 고우선순위 이미지로 항상 아래에 유지하고, 영상은 opacity0으로 백그라운드 로딩한다. playing 이후 requestVideoFrameCallback으로 실제 프레임을 확인한 뒤500ms ease-in-out으로 영상만 표시한다. 미지원 브라우저는 실제 currentTime 진행과 두 번의 requestAnimationFrame 후 표시한다. 영상/소스 오류와 play() 거부 시 영상 표시를 해제하고 PNG를 유지한다. JS가 없어도 PNG가 표시된다.
- autoplay/muted/loop/playsinline/preload=auto/poster=./images/main.png, controls없음, cover/center 적용. video는 absolute로 같은 배경 영역을 채우므로 기존100vh/텍스트·로고·헤더/z-index 구조에 관여하지 않는다.
- 기존 코드에는 별도 Main Visual 상하단 그라데이션 선언이 없어 이번 요청의200px 기준을 이미지·영상 공통 가상 요소로 추가했다. 콘텐츠 아래/배경 위에 배치했다. 기존 스크롤 및 컷 전환 코드는 변경하지 않았으며 새로운 snap/스크롤 제어도 추가하지 않았다. 반응형 수정 없음.
- 실제 로컬 HTTP 브라우저1280×720에서 자동재생(paused=false/currentTime진행), 원본 영상1916×1080, readyState4, opacity1, transition0.5s, controls=false/muted=true/loop=true/cover 및100vh 영역을 확인했다. 정상 페이지 콘솔error/warn없음. 별도 테스트 응답에서 MP4만404로 만들어 is-video-failed/opacity0/PNG 로딩 및 실제 배경 표시를 확인했다. file:// 및 자동재생 차단 정책의 실제 브라우저 설정 변경 검증은 별도로 진행하지 않았다.
- JS 구문 검사 통과. 작업 전 스냅샷과 비교해 Main Visual 미디어 외 HTML, About 이후 CSS/JS가 동일함을 확인했다. 기존 섹션/Reservation 웨이브·발광·공통 기능 변경 없음. Commit·Push 없음.

## Reservation — 외곽선 순환 발광 가시성 수정(2026-12-18)

- 수정 파일: index.html, css/main.css, js/main.js, PROGRESS.md. 외곽 발광만 수정했다. 웨이브의 형태·모션, 로고·심볼·물방울·바코드·예약 영역·호버·크기·배치·배경 및 다른 섹션은 유지했다. 원본 SVG/이미지 변경과 Commit·Push 없음.
- 수정 전 브라우저에서 대시 위치 값이 계속 변하는 것을 확인했다. 애니메이션 정지가 아니라 낮은 가시성이 문제였다. 기존 중심선1.1px/부모opacity0.75에 내부 clip까지 적용되어 발광 중심선의 바깥 절반과 주변 Glow가 잘렸다. 중심선2.8px/부모opacity1로 보강하고 발광 그룹에만 내부 clip을 해제했다. 웨이브와 물방울의 티켓 clip은 그대로 유지했다.
- 발광 전용 path는 원본 외곽선과 동일한 d를 사용하며 기존 기본 테두리1.5px/색상/형태는 변경하지 않았다. use와 pathLength 정규화/CSS 변수 계산 대신 발광 path의 dasharray와 dashoffset을 실제 SVG 사용자 단위로 통일했다. 외곽 경로만 참조하므로 중앙 절취선에는 적용되지 않는다.
- 한 바퀴36초→10초, 시계 방향으로 연속 순환한다. 각 빛은112px 아크 길이/32조각이며 앞뒤가 cosine 가중치로 부드럽게 사라진다. 중심선은 필터 없이 선명하게, 주변은4px stroke/최대opacity0.55/blur0.35px로 좁게 처리한다. 필터는 이동하는 빛 주변만 처리하며 곡률에 따라 stroke 두께를 바꾸지 않는다. 폐곡선 길이로 offset을 감싸 반복 경계를 연결한다.
- 실제1280×720 viewport의 로컬 HTTP 브라우저에서 수정 전/후 티켓을 비교했다. 시간차 화면에서 상하단 직선의 밝은 포인트가 좌우 반원 홈으로 이동하는 모습과 굴곡의 일정한 좁은 폭을 확인했다. 콘솔error/warn0, 가로overflow없음. file:// 직접 실행은 이번에 별도로 검증하지 않았으며 fetch/새 외부 리소스는 추가하지 않았다.
- JS 구문 검사와 인라인SVG XML 검사 통과. 작업 전 스냅샷과 비교하여 HTML은 발광 그룹 외 동일, JS는 edge 초기화/렌더 블록 외 동일, CSS는 발광 opacity 외 동일함을 확인했다. 현재 웨이브 코드/모션에는 변경이 없다.

## Reservation — 우측 곡선 완만화 및 밀착형 외곽 발광(2026-12-18)

- 수정 파일: index.html, css/main.css, js/main.js, PROGRESS.md. Reservation의 우측 웨이브/외곽 발광만 조정했다. 로고/심볼/YOUR JOURNEY/물방울/바코드/예약 HTML·호버/티켓 크기·배치/배경·그라데이션과 다른 섹션·원본 에셋은 유지했다. Commit·Push 없음.
- 기존 우측 꼬리는x848부근y227에서x1080/y430으로 짧게 떨어져 경사가 컸다. 원래 좌측M/C/S 경로는 그대로 두고, 중앙 이후 연결 목표를x1308/y394부근으로 늘려 기존 우측 하단 웨이브의 접선에 합류시켰다. 단순 수직 이동이 아니라Bezier 제어점/전환 폭을 변경했다. 가파른 원형 접선을 가진 보조 가닥은 이어지는 첫 제어점 길이를 접선 경사에 따라 줄여 작은 상승 반등을 제한했다.
- 시간 주기와 빛/입자 흐름 방식은 유지했다. x730이전의 파동 함수는 기존과동일하며 이후 부드럽게 공간 파장을약1.54배 늘리고x1050이후 변위 배율0.55(45% 감소)를 적용했다. 주/보조가 합류하는 변형장은 같이 조정해 끝에서 따로 흔들리지 않게 했다. 흐름 가이드도 같은 새곡선으로 변경했다.
- 예약 영역의 웨이브 마스크 농도는x900부근50%→40%,x1080부근32%→24%,끝18%→14%로 소폭 낮췄다. 기존색상 stop/선 두께/필터는 유지하고 밝기만 줄였으며, 흐르는 빛·입자도 우측에서 함께 감쇠한다. 티켓 모양 clip은 유지한다.
- 외곽 번짐 원인은200×60px의 평평한 발광 PNG를 접선 방향으로 회전시켜, 작은 반원 홈과 모서리에서 넓은 면이 겹치는 구조였다. 적용본의 해당 PNG3개를 실제 외곽 path를 재사용하는 가는SVG stroke 조각으로 교체했다. 원본 PNG/SVG는 보존했다. 경로 자체가 굽으므로 더 이상 직선 이미지를 회전시켜 굴곡에 맞추지 않는다.
- 각 발광은72px 아크 길이를32개 조각으로 나누고중앙이밝고앞뒤가0으로줄어드는cosine 가중치를 사용한다. 중심1.1px/은은한halo2.6px/blur표준편차0.35px를 고정하여 곡률에 따라 폭/농도가 커지지 않게 했다. 밝기 pulse도제거하고 각부모opacity0.75로 고정했다. 기본 외곽 stroke1.5px/색상/형태는 그대로 두고 그 위에 하이라이트만 합성한다.
- pathLength1000에 맞춘 dashoffset으로36초주기/동일 아크 길이 속도로 이동한다. 시작/끝은 같은 폐곡선 주기로 감싸며 중앙 절취선은 참조하지 않는다. 필터는 각 빛 주변72px 경로와3px여유의 작은영역만 처리한다(직선에서약78×6px). use의전체티켓bbox를필터처리하지않아 불필요한큰렌더링영역도줄였다. 화면밖/비활성탭/reduced motion처리는유지한다.

### 검증

- 실제1366×900 전체 티켓과1920×1080에서 우측 곡선/예약영역/고정로고·바코드·물방울을 비교했다. VR/Bar의 기본/호버색이 유지되고 우측곡선이긴전환으로완만하게연결됐다. 티켓 rect는1920기준기존[198.4375,463.71875,1508.125,456.40625],섹션간격250px,가로overflow없음.
- 기존/새 파동함수를 수치 비교했다. x≤730 좌측 최대차0. x1050/1250/1308/1450의9009개시점 RMS진폭비가모두0.5500이었다. 대표 기본 연결곡선의최대기울기는약1.68→0.52로줄었다.113개경로/96개위상점검에서보조가닥의짧은반등가능성을찾아접선핸들을제한했고이후화면을다시확인했다. 유한개위상표본점검이며모든시간의시각결과를전수검사한것은아니다.
- 발광이미지0개,중심stroke1.1px/부모opacity0.75/blur0.35,움직이는dashoffset을확인했다. 곡선구간에서도작은필터영역(예59.84×36px)이경로의굽음을따라바뀔뿐stroke폭은유지된다. 시간차측정에서웨이브d와발광위치가변하며,화면밖에서는둘다정지했다. 콘솔error/warn없음.
- 적용SVG XML/JS구문검사통과,중복ID0/누락참조0. 웨이브/외곽발광을제외한HTML이동일하며CSS는발광pulse→고정opacity수정외동일하고이전섹션JS도동일함을확인했다. 원본SVG/PNG/로고및영상에셋은수정하지않았다. file:// 직접실행/OS reduced motion설정변경은기존검증제한으로진행하지않았다.

## Reservation — 웨이브 연결 유지 및 외곽 순환 발광 복구(2026-12-18)

- 수정 파일: js/main.js, PROGRESS.md. 이번 최신 요청에 따라 이전의 고정 발광 전용 기준을 변경하고 실제 외곽선을 따라 이동하는 순환 발광을 복구했다. index.html·css/main.css 및 다른 섹션/원본 에셋은 수정하지 않았다. Commit·Push 없음.
- 내부 웨이브는 이미 적용된113개 경로와 빛/입자 가이드의x1552 연장, 중앙 접선 연결 보정, 우측 높이/밝기 감쇠 및 기존 하단 웨이브와의 위상 혼합을 확인하여 유지했다. 이번 작업에서 다시 경로를 덧붙이거나 중복 웨이브를 만들지 않았다. 같은 Ticket_Clip 내부에서 전구간 곡선/빛점 모션이 동작하는 것을 재검증했다.
- README의 테두리 경로 이동/모서리·홈 접선 회전 지침을 적용했다. 중심이 밝고 양끝이 부드러운 기존 Ticket_Edge_Glow.png(200×60 적용 크기)3개를 재사용한다. 각각 기존 위치에 가장 가까운 테두리 지점에서 시작해36초 주기로 한 바퀴 순환하며 기존7/9/11초의 은은한 opacity 변화도 유지한다. 발광 에셋/색상/중심부 그라데이션은 바꾸지 않았다.
- 실제 프레임과 동일한 #reservation-Ticket_Outline의 getTotalLength/getPointAtLength로 위치를 구한다. 앞뒤0.75px 지점의 접선 방향으로 발광을 회전하므로 라운드 모서리와 반원형 절취 부분도 같은 연속 경로를 따른다. 경로 길이에 대한 modulo를 사용해 폐곡선 시작/끝 좌표 및 접선이 이어지고, 별도 초기화/Fade가 반복 경계에서 발생하지 않는다. 중앙 세로 절취선은 이동 경로로 참조하지 않는다.
- 외곽 gradient stroke/두께1.5px/형태, 티켓 면/섹션 배경, 로고/심볼/YOUR JOURNEY/간격, 물방울/바코드/예약 항목·호버는 그대로다. 발광은 기존 Ticket_Clip 안에서 합성한다. 화면 밖/탭 비활성에서는 웨이브와 같은 rAF를 정지하며 reduced motion에서는 이동 transform을 제거해 기존 정적 위치로 복귀한다.

### 검증

- 실제1366×900 브라우저에서 발광이 상단·측면·하단으로 이동하고 회전하는 것을 확인했다. 예: 우측(1518,343.493)/90도, 모서리(2.323,40.611)/-84.769도, 이후 상단(1064.842,2)/0도 등 서로 다른 외곽 위치/접선으로 변했다. 모서리에서 발광 중심과 부드러운 퍼짐을 시각 확인했다. 반원형 홈도 동일 폐곡선의A30 명령을 따라가도록 구조를 확인했으며 별도 직선 지름길은 없다.
- 1920×1080 티켓 rect[198.4375,463.71875,1508.125,456.40625]와 Deep Archive→Reservation250px 간격 유지. VR호버 Primary제목/Silver원,Bar기본상태 유지. 가로 overflow 없음. 원래 연장된 웨이브의 path d가 시간에 따라 달라져 모션이 유지됨을 확인했다.
- 화면 밖active=false에서 두시점의발광transform/웨이브d가각각동일하여정지됨을확인했다. 콘솔error/warn없음. JS구문검사통과.
- 작업 전후 비교에서 HTML/CSS 전체가 동일하고, 새 외곽 이동/정적 복원/렌더 호출만 제외한 JS도 동일했다. 기존 물방울·예약·다른 섹션 코드를 변경하지 않았다. file:// 직접 실행 및 OS reduced motion 변경 검증은 기존 브라우저 정책/검증 범위 제한으로 이번에도 진행하지 않았다.

## Reservation — 좌측 웨이브 우측 끝 연결(2026-12-18)

- 이어하기 최종 점검: 현재 파일에서 메인113개경로와빛/입자가이드의오른쪽끝연장,기존Ticket_Clip유지를재확인했다. 잘못된좌표(NaN/Infinity)0,중복ID0,누락SVG참조0이며적용SVG XML/JS구문검사를다시통과했다. 이번점검에서는브라우저를재실행하지않았고기존구현코드를추가변경하지않았다. 새로발견된영상에셋등다른작업파일은건드리지않았다.
- 수정 파일: index.html, js/main.js, PROGRESS.md. CSS 전체와 웨이브 외HTML은 작업 전과 동일하다. 로고/심볼/여백/바코드/물방울/프레임/절취선/예약 버튼 및 다른 섹션/원본 에셋은 유지했다. Commit·Push 없음.
- 기존 메인 웨이브는 원본 끝점약x820~880에서 종료되고, 주 파동 envelope도x930에서 끝나 중앙 이후 흐름이 끊겼다. 적용 인라인SVG의111개 선+2개 반투명 면 경로를x1552(티켓 오른쪽 바깥의 클립 여유)까지 연장했다. 기존 마지막 제어점의 접선 방향으로 이어진 뒤x1080부근y430~443으로 낮아지고 우측기존웨이브의y351~359로 합류한다. 원본SVG 파일은 수정하지 않았다.
- 왼쪽 원형 경로/선 두께/색상 stop/글로우 필터는 유지했다. 원래 objectBoundingBox 그라데이션이 연장된 전체 폭으로 늘어나 왼쪽 색 배치까지 바꾸지 않도록 기존 영역기준 userSpaceOnUse(-35~850)로 고정하고, 끝의 푸른색을 약하게 연장했다. 별도 opacity 마스크로x730전까지100%,x900부근50%,x1080부근32%,오른쪽끝18%로 점차 낮춰 예약 텍스트·화살표·바코드 위에 밝은 선이 두드러지지 않게 했다. 띠의 끝점 간격도 기존보다 좁아진다.
- 메인 파동은x730이전의 기존 모션을 유지하고 이후 진폭을 줄인다. x1030~1250에서 우측 보조 파동의 위상/변위와 부드럽게 혼합하고 그 이후는같은 변형장을 사용해 합류부에서 따로 움직이는 느낌을 줄였다. 원래 접선이 일치하는 Bézier 연결점은 변형 후에도 같은 방향이 되도록 제어점을 함께 보정한다. 레이어 전체 이동은 없고 곡선 자체를 변형한다.
- 숨긴 메인 흐름 가이드도 같은 오른쪽 경로로 연장하여 기존 빛점/입자가 중앙에서 끝나지 않고 전체 폭을 지나가게 했다. 우측으로 이동할수록 빛/입자 밝기도 함께 낮아진다. 기존 Ticket_Clip 안에서만 렌더링하며 프레임 밖으로 드러나지 않는다. 보조 웨이브의 원본 경로/색/모션은 유지했다.

### 검증

- 실제1366×900에서 티켓 전체를 시각 확인했다. 좌측 웨이브가 절취선을 넘어 아래로 완만하게 이어지고 우측 하단 기존 웨이브와 겹쳐 연결되며 예약 텍스트/원형 화살표/바코드가 읽히는 것을 확인했다.1920×1080에서도 기존 레이아웃과 파동을 비교했다.
- 메인111개 선에x1552가 포함되고2개면도같은꼬리구간을감싼다. 시간차 측정에서경로d와빛점transform이변하며 메인그룹transform:none이다. 애니메이션된 연결점x1080에서 앞/뒤제어점 기울기가각약0.0549로일치하는것을확인했다. 원래 마지막끝점연결도접선방향을유지했다.
- 티켓 rect[198.4375,463.71875,1508.125,456.40625]/섹션간격250px은기존과동일했다. Bar호버에서Primary제목/Silver원,VR기본색/투명원이유지됐다. 가로overflow없음,콘솔error/warn없음.
- JS 구문 검사/적용SVG XML파싱 통과, 중복ID0/누락SVG참조0. 메인웨이브와숨긴메인가이드만제외한HTML,전체CSS,이전섹션JS는작업전과동일했다. 원본이미지/SVG/로고/공통파일은SHA-256비교로변경없음을확인했다.

## 07. Reservation — 티켓 벡터 파동·심볼·바코드 수정(2026-12-18)

- 수정 파일: index.html, css/main.css, js/main.js, PROGRESS.md. Reservation 내부의 지정 디자인/모션만 수정했다. 티켓 위치/크기/외곽 stroke/절취선/우측 예약 HTML·호버/섹션 배경·그라데이션/섹션 간격250px은 유지했다. 다른 섹션과 원본 에셋은 수정하지 않았다. Commit·Push 없음.
- 외곽을 도는 edge-trace SVG use와36초 dashoffset 애니메이션을 삭제했다. 기존3개 발광 PNG의 좌표는 고정하고7/9/11초 opacity0.55~0.95에0/-3/-7초 위상차를 적용했다. 기존 프레임 gradient/형태/1.5px stroke는 그대로다.
- 기존 PNG 웨이브 전체 translate/scale 애니메이션을 제거했다. 분리 원본 Ticket_Wave_Main.svg/Sub.svg의 실제 벡터(각113/46개path,610/240개circle)를 적용 인라인 SVG에 재사용하고 색상/gradient/filter/opacity/원본 좌표를 유지했다. 원본 파일은 보존하고 SVG ID만 적용본에서 구분했다. 외부 SVG fetch는 없다.
- JS에서 각path의 원본 좌표를 저장한 뒤x는 고정하고y에 위치별 위상이 다른 두 사인 파동을 적용한다. 주 웨이브는7/11초·진폭상한14px, 보조는9/13초·진폭상한11px이며 양끝은 envelope로 제한한다. 곡선별 작은 위상차도 적용한다. 레이어 전체의 단순 이동이 아니라 제어점/곡선 자체가 유기적으로 변형된다. 경로는30fps, 원본 작은 입자는15fps로 같은 변형장을 따른다.
- 원본 Ticket_Motion_Paths의 주/보조 경로를 화면에 그리지 않는 흐름 가이드로 재사용했다. 기존3개 빛점은12/14/16초 주기로 주 곡선을 따라 이동하고,20개 작은 흐름 입자는 주9~12.9초/보조12~15.9초로 위상차를 두었다. 위치는 현재 파동에 맞게 보정하고 경로 끝에서는 opacity0으로 사라진 뒤 다시 시작하므로 반복 위치 점프가 드러나지 않는다. 모든 움직임은 기존Ticket_Clip 안에 한정된다.
- 물방울은각9.5/12/10.5/14초, 시작지연0/-3/-5/-8초로 수정했다. X±3~5px/Y±7~11px의 방향과 부호를 다르게 설정하고4분면을 부드럽게 순환하며 opacity0.86~1의 미세한 밝기 차이를 적용했다. 크기/원본 투명 텍스처는 유지했다. 동시 동일 방향 반복을 없앴고 로고/예약 텍스트는 움직이지 않는다.
- 균일한2px 간격 pattern 바코드를 제거하고 얇음/중간/두꺼움과1~3모듈 간격을 비주기적으로 섞은64개 가로 막대로 바꿨다. 기존x1390/y80/width60/height300와Silver를 유지하고 모션은 없다. 실제 발권 데이터를 인코딩하는 기능은 추가하지 않았다.
- 좌측은 .reservation-brand로 심볼→워드마크→YOUR JOURNEY를 묶었다. 원본 Abyssion_symbol.svg의100px 너비/원본비율, 심볼→워드마크20px, 워드마크→문구24px을 적용했다. 워드마크 폭은 기존과 동일한 티켓 전체29.605263%(좌측 그룹의59.210526%)다. 그룹 전체를 좌측 절반의동일중심축/높이47%에 배치해 심볼만 기존 위치에 얹지 않고 상하 여백과 하단 웨이브를 함께 고려했다. 로고/심볼에 새로운 발광/움직임은 없다.
- 화면 밖/비활성 탭에서는 새rAF와CSS 장식을 정지하고 복귀 시 경과시간을 이어간다. reduced motion에서는rAF를 중단하고 원본 정적path/입자/빛점 위치로 복원한다. CSS 물방울/발광 반복도 시작/끝이 같은 값이며 곡선 파동은 경과시간 기반 사인 함수로 끊김 없이 이어진다.

### 검증

- 실제1920×1080 HTTP 브라우저에서 시안과 수정 상태를 비교했다. 티켓 rect는이전과동일[198.4375,463.71875,1508.125,456.40625]이며 시간차 측정에서도 동일했다. 메인 웨이브 그룹 computed transform:none, path의x변화0/지점별y변화가-8.63~+5.56px로 서로 달랐고 빛점 transform은 변했다. 단순 레이어 상하 이동이 아닌 곡선 변형을 확인했다.
- edge-trace0개, 고정발광transform없음/opacity서로다르게변화, 물방울4개 transform/방향이서로다름을 확인했다. 바코드64개, 원본좌표상단80/하단380, animation-name:none. 막대두께1.304/2.609/3.913px와 불규칙 간격을 확인했다.
- 1920px 실측 심볼100×65.375px, 워드마크446.484×120.922px(스크롤바 제외 콘텐츠 폭 기준), 간격20/24px. 1366×768에서도 심볼100px/간격20·24px, 세요소중심x408.11px로 일치하며 로고 그룹과 전체 티켓/예약 항목이 정상 표시됐다. 추가 반응형 규칙은 만들지 않았다.
- VR/Bar각각호버 시 현재항목만Primary제목/Silver원배경이 적용되고 다른항목은기본상태를유지했다. Deep Archive→Reservation250px 유지, 가로 overflow 없음. 화면 밖에서active=false/animation-play-state:paused 및 두시점의path d동일을 확인했다. 콘솔error/warn 없음.
- JS 구문 검사/적용SVG XML 파싱 통과, 중복ID0/누락SVG ID참조0. 작업 전후 비교에서 다른섹션HTML·CSS·JS, 우측예약버튼HTML/레이아웃CSS, 티켓/배경 레이아웃CSS는 동일했다. 원본SVG/PNG/로고 및공통파일은SHA-256 비교로변경없음.
- OS reduced motion/실제 탭 비활성화 분기는 코드 확인이며 OS 설정 변경 실측은 하지 않았다. file:// 직접 실행은 검증 브라우저 정책 제한으로 미확인 상태를 유지한다. 실제 예약 연결/반응형/Floor Guide는 이번에 진행하지 않았다.

## 07. Reservation — 일반 스크롤 예약 티켓(2026-12-18)

- 수정 파일: index.html, css/main.css, js/main.js, PROGRESS.md. 기존 공통 파일/다른 섹션/원본 이미지·로고·SVG·분리 에셋은 유지했다. Sticky/scroll-snap/외부 라이브러리/예약 폼·팝업·외부 링크를 추가하지 않았다. Commit·Push 없음. 다음 메인 섹션 작업은08. Floor Guide이며 이번에는 빈 섹션을 유지했다. 기존 VR 미완료 항목은 별도 기록을 유지한다.
- 시안06-1(1920×1350)/06-2(1920×1310), reservation_bk.png(1671×941), reservation_ticket_motion.svg(1520×460), 분리7종 SVG/6종PNG 및 README를 확인했다. Preview.jpg는 참고용이며 웹 화면에 삽입하지 않았다. PNG는 웨이브/입자3040×920, 물방울192×192, 빛점144×144, 테두리 발광640×192다.
- 제공된 ticket_motion.svg는 장식 overlay로, 실제로는 클리핑/웨이브·입자·물방울·빛점·테두리 발광만 포함한다. 티켓 면·프레임 stroke·워드마크·문구·버튼·절취선·바코드는 포함돼 있지 않았다. 원본 Ticket_Clip 경로를 프레임/반투명 네이비 면/모션 마스크에 그대로 재사용하고 빠진 정적 요소만 시안 위치에 HTML/SVG로 구성했다. 배경이 투명한 원본을 보존했으며 clipPath rect/장식 fill/gradient는 일괄 삭제하지 않았다.
- 원본 SVG의 장식 그룹/좌표는 인라인 적용본에 유지하고 내장 PNG 데이터만 같은 분리 PNG의 상대 경로로 연결했다. 모든 SVG ID를 reservation-*로 분리했다. 별도 SVG fetch/DOMParser 없이 HTML 인라인 SVG와 img/image를 사용하므로 Deep Archive의 file:// SVG fetch 실패 경로는 없다. 티켓 장식이나 완성 UI를 이미지로 중복 합성하지 않았다.
- 예약 배경은 Full Width cover/원본 비율로 콘텐츠 뒤에 분리했다. 상하단160px만 Background #061321↔투명 그라데이션이며 별도 전체 화면 어두운 필터는 없다. 제목/티켓을 그라데이션 위에 배치해 궤도·별빛과 UI가 유지된다.
- 영문 라벨24px/Cormorant 및 양옆30px 라인, 한글 제목36px/700, 설명22px/400을 적용했다. 섹션 상단100px, 라벨→제목60px, 제목→설명24px, 설명→티켓80px, 티켓 아래260px을 시안 기준으로 구성했다. 섹션 높이는 콘텐츠로 결정하며100vh를 강제하지 않는다. 이전 Deep Archive와의 간격은 공통250px이다.
- 티켓 너비79.166667%(1920px 콘텐츠 폭 기준1520px), 비율1520:460을 유지한다. 좌측은 기존 메탈릭 워드마크 SVG/고정 YOUR JOURNEY, 중앙은 원본30px 상하 절취 경로/고정 점선, 우측은 예약2종/구분선/원형 화살표/바코드다. SVG에 없는 바코드는 시안의60×300px 가로 라인 장식으로 구성했으며 실제 발권 정보를 인코딩하지 않는다.
- VR/Bar 항목은 제목·층 라벨·원형 버튼을 하나의 native button으로 묶고 data-reservation="vr"/"bar"로 분리했다. 현재 aria-disabled=true로 실제 목적지 미연결을 표시한다. 마우스/Enter 입력에 임의 예약 동작을 만들지 않으며 추후 각 항목별로 연결할 수 있다. 공통 헤더의 미제작 예약 메뉴는 변경하지 않았다.
- 기본은 Text Main 제목/Silver 테두리·화살표/투명 원이다. 항목 hover·focus-visible에서 그 항목만 Primary 제목/Silver 원 배경/Secondary 화살표로300ms 전환한다. 버튼 크기/배치는 고정이고 키보드 포커스 테두리를 유지한다.
- 모션은 README 권장 범위로 장식에만 적용했다. 메인 웨이브16초/Y±4px/scale1~1.012, 보조20초/X±5·Y±3px, 물방울각8~12초/Y±5px, 입자·빛점·고정 발광6~20초의은은한 opacity 변화, 원본 테두리 경로를 따르는36초 선형 발광을 적용했다. 각 반복의 시작/끝 값이 동일하다. 티켓 외부로 장식이 벗어나지 않게 원본 절취 경로로 마스킹하며 로고/예약 문구/바코드/점선은 모션 그룹 밖에 둔다.
- JS는 Reservation만 초기화한다. IntersectionObserver와 visibilitychange로 화면 밖/비활성 탭에서 CSS 모션을 정지하고 다시 표시될 때 이어 재생한다. prefers-reduced-motion에서는 애니메이션을 없애고 호버 전환0ms를 적용한다. JS 미작동 시 고정된 티켓과 정적 장식/HTML 항목이 남는다.

### 검증 결과

- 실제1920×1080 HTTP 하위 경로 /portfolio/Abyssion/index.html#reservation에서 시안과 레이아웃/이미지/그라데이션/기본 상태를 비교했다. 콘텐츠 실폭1905px(스크롤바 제외) 기준 티켓은1508.125×456.406/x198.44, 섹션 높이1100.59px이었다. 티켓 상단은 섹션 기준383.72px로 시안의약382px에 대응한다. Deep Archive→Reservation 간격250px을 실측했다.
- 모션 전후 티켓 rect가 [198.4375,463.71875,1508.125,456.40625]로 동일하고, 웨이브/물방울 transform 및 테두리 dashoffset만 변하는 것을 확인했다. 티켓 전체는 이동/확대되지 않는다.1366×768에서도 전체 티켓 너비·좌우 절취/바코드/예약 항목을 확인했고 가로 overflow가 없었다. 낮은 높이에서는 일반 세로 스크롤로 하단을 확인하며 화면에 맞추려고 강제로 축소하지 않았다.
- VR hover에서 제목rgb(108,159,190)/원 배경rgb(217,223,229)/화살표rgb(10,27,46), Bar 기본 Text Main/투명 원/Silver 유지 확인. Bar 빈 공간의 hit가Bar 버튼이며 반대 호버에서도VR 기본 상태가 유지됐다. 키보드 Shift+Tab으로VR 버튼에 포커스/solid outline이 생기는 것을 확인했다. 마우스 클릭/Enter 후 해시 #reservation 유지 및 열린dialog0개 확인.
- 화면 밖으로 스크롤 시 Reservation active=false/animation-play-state=paused, 재진입 후active=true를 확인했다. JS 구문 검사 및 적용 SVG XML 파싱 통과, 중복ID0개, 예약 상대 리소스15개 모두 존재, 검증 브라우저 콘솔error/warn 없음. reduced motion/탭 비활성 분기는 코드로 확인했으며 OS 설정을 변경하여 직접 검증하지는 않았다.
- 작업 시작 시점과 비교하여 기존 CSS/JS의Reservation 추가 이전 코드 및 Reservation을 제외한 HTML이 동일함을 확인했다. 원본SVG/이미지/로고와 공통 파일은 SHA-256 비교로 변경 없음. 기존 Deep Archive의40px 배경 위치/하단 안내/Sticky/패널 및 Floor Guide/푸터를 수정하지 않았다.

### 미완료 및 확인할 사항

- 실제 예약 서브페이지/URL이 제공되지 않아 연결은 보류했다. 화면에 임의 준비 문구나 팝업은 추가하지 않았다.
- 웹폰트는 기존 미연결 상태라 Cormorant/Pretendard의 최종 글자 폭/행간은 실제 폰트 연결 후 재비교가 필요하다. 기존1366px 헤더 메뉴 겹침도 이번 범위에서 유지했다.
- 티켓 워드마크는 프로젝트의 원본 메탈릭 SVG를 사용했다. 시안의 단색 Silver 표현과 광택/글로우 차이가 있으며 원본 로고 색상은 임의로 바꾸지 않았다. 정확한 단색 로고 적용이 필요하면 별도 에셋/적용 기준 확인이 필요하다.
- 모션 에셋 README에도 분리 그래픽은 시안을 참고해 새로 그린 에셋이라고 명시돼 있다. 원본 웨이브/발광을 그대로 활용했으므로 JPG와 세부 선/광점이 완전히 같지는 않다. CSS 그라데이션 stop/티켓 면 농도는 JPG 비교값이며 피그마 원본 수치 확인은 남아 있다.
- file:// 직접 실행은 검증 브라우저 URL 정책상 차단돼 실제 로컬 화면을 확인하지 못했다. 외부 SVG fetch 없이 상대경로 이미지/인라인SVG만 사용하는 구조와 리소스 존재를 확인했으며 GitHub Pages와 같은 하위 HTTP 경로에서 검증했다. GitHub Pages에 배포하거나실제 운영 URL을 검증한 것은 아니다. 로컬 파일 더블클릭 최종 확인은 남아 있다.

## Deep Archive — 안내 그룹30px 하향 및 웨이브 미세 감광(2026-12-18)

- 수정 파일: css/main.css, PROGRESS.md. 안내 그룹 전체에 translateY(30px)를 적용했다. 선택 안내20px/Silver/400에 opacity0.8만 추가하고 대표 종 안내16px/Text Sub/400/opacity1, gap12px, 중앙 정렬은 유지했다. HTML/JS/원본 에셋/카드/상세 패널 코드는 변경하지 않았다. Commit·Push 없음.
- 웨이브 보완 레이어에 Background8% 농도의 투명 그라데이션을 합성해 밝기만 살짝 낮췄다. 배경 image 및 SVG의 기존-40px 위치/크기, 웨이브120px/40px 위치/원본 비율과 마스크는 유지했다.
- 기존 안내의 하단 여유12px에서30px 내리면18px이 이미지 영역 밖으로 나온다. 안내가 stage에서 잘리지 않도록 overflow를 visible로 바꾸고, 섹션에 그18px만 padding-bottom으로 포함했다. 배경/SVG 상단의 기존 잘림 범위는 SVG clip-path:inset(40px 0 0)으로 유지해 헤더 방향으로 이미지/선택 영역이 새로 노출되지 않도록 했다. Sticky 이미지 높이/300px 감상 거리는 변경하지 않았다.
- 실제1366×768 HTTP 브라우저에서 안내 transform matrix(1,0,0,1,0,30), 첫 문구20px/400/rgb(217,223,229)/opacity0.8, 둘째16px/400/rgb(155,175,194)/opacity1, gap12px을 확인했다. 배경 transform은 기존matrix(1,0,0,1,0,-40), 가로 overflow 없음, 콘솔error/warn 없음.
- Sticky 고정 중 두 문구의 범위는각720~750px/762~786px이다. 요청한30px을 정확히 적용했으므로 마지막18px은768px viewport 아래에 위치한다. 고정 해제 후에는 문구가 잘림 없이 모두 표시된다. 고정 해제 상태에서 마지막 문구 하단과 섹션 하단이각665.53px로 일치하고, 그곳부터 Reservation까지의 시각적 간격250px을 실측했다. 추가18px은 문구가 차지하는 실제 영역이며 섹션 간격에 중복 적용하지 않았다.

## Deep Archive — 배경40px 상향 및 하단 안내 재조정(2026-12-18)

- 수정 파일: css/main.css, PROGRESS.md. 기존 선택 안내는22px/400/Text Main임을 확인했고20px/400/Silver(#D9DFE5)로 변경했다. 대표 종 안내는16px/400/Text Sub(#9BAFC2)를 유지했다. 중앙 정렬/문구 원문은 유지하며 간격을20px→12px로 변경했다. Commit·Push 없음.
- --archive-scene-lift:40px을 추가하고 archive-scene 전체를translateY(-40px)로 올렸다. 같은 SVG의 image·polygon·clipPath가 함께 이동하므로 이미지와 호버/클릭 좌표가 어긋나지 않는다. 별도 수치 보정이나 이미지 확대/비율 변경은 없다. 웨이브 보완 레이어도같은40px 위로 옮기고 마스크 하단을 투명하게 연결했다.
- 통합 안내 bottom28px→12px로 내려 웨이브의 밝은 부분 아래에 표시했다. 서체/간격 변경을 합쳐 선택 안내는 이전보다27px, 대표 종 안내는16px 아래로 내려간다. 그라데이션은 하단40px까지 Background100%를 유지하고100px 위에서 투명하게 연결하여,40px 이미지 이동 후 남는 하단 경계와 안내 배경을 자연스럽게 정리했다. 웨이브/그라데이션/안내 레이어 순서는 유지했다.

### 검증

- 실제1920×1080/1920×900/1440×800/1366×768에서 Sticky top80px, 두 문구 간격12px, 대표 종 안내 하단 여유12px, 가로 overflow 없음을 확인했다. 가장 높은 주요 카드(오징어)의 화면상단은각186.02/96.02/135.21/132.96px로 고정 헤더80px 아래에 노출됐다. 가장 가까운1920×900에서도 약16px 여유가 있다.
- 1920×900에서 source 좌표(800,500)/(1100,300)/(1500,450)를 새 SVG 화면 좌표로 변환한 위치의 hit가 각각 아귀/오징어/해파리인 것을 확인했다. transform은matrix(1,0,0,1,0,-40)이다. 안내 computed20px/400/rgb(217,223,229),16px/rgb(155,175,194), Reservation 섹션 경계 간격250px을 확인했다.
- 1366×768 최종 화면에서 위로 이동한 웨이브, 밝은 웨이브 아래 안내 문구, 끊김 없는 하단 배경 연결을 시각 확인했다. 아귀 상세 진입→오징어02/03 전환→ESC 종료 정상, 콘솔error/warn 없음. HTML/JS/원본 이미지·SVG 및 다른 섹션은 수정하지 않았다.
- 헤더 노출 검증은 선택 가능한 주요3카드 기준이다. 작은 상단 장식 카드에는 기존 cover 크롭과 화면 비율에 따른 일부 잘림이 남을 수 있다. Reservation 상세 콘텐츠는 아직 미구현이므로250px은 섹션 경계 기준이다.

## Deep Archive — 하단 웨이브 및 통합 안내 영역(2026-12-18)

- 수정 파일: index.html, css/main.css, PROGRESS.md. 시안05-1과 구현 화면을 비교했다. 카드 polygon/좌표/스케일/호버와 상세 패널/JS, 원본 이미지는 변경하지 않았다. Commit·Push 없음.
- 기존 하단160px 그라데이션이 웨이브를 과하게 덮고, 낮은 viewport에서는 중앙 cover 크롭으로 원본 하단이 더 잘리는 것을 확인했다. 1920×900에서 원본 하단 약110.86px이 잘리는 구조였다. 카드 배치와 이미지/SVG의 좌표 일치를 유지하기 위해 전체 이미지의 중앙 cover 크롭은 바꾸지 않았다.
- 대신 기존 archive.png의 원본 하단만120px 장식 띠로 합성했다. 가로100%/자동 높이로 원본 비율을 유지하고 bottom 정렬, 상단40% 투명 마스크 연결로 웨이브를 이어준다. 별도 이미지 파일/색상 필터/카드 확대·이동은 없다. 장식은 pointer-events:none이다. 실제 화면 높이가 낮아도 하단 웨이브가 노출되도록 했으며 주요3카드는 기존 위치를 유지한다.
- 하단 그라데이션을160px→72px로 줄였다. 끝에서는 공통 Background #061321의100% 농도로 연결하고72px 위부터 투명하게 두어 푸른 빛을 충분히 남긴다. 상단200px 그라데이션은 유지한다.
- 안내2개를 .archive-guidance로 묶어 Sticky 이미지 영역 안에 배치했다. 하단28px, 중앙 정렬, gap20px이다. 선택 안내22px/400/Text Main, 대표 종 안내16px/400/Text Sub이며 각 line-height1.5다. 기존 대표 종 안내의 섹션 밖 margin-top24px/별도 높이를 제거하여 하단 여백이 중복되지 않게 했다.
- 레이어는 기본 이미지/카드→웨이브 보완(z1)→상하단 그라데이션(z2)→좌측 카피/통합 안내(z3) 순이다. 안내 텍스트가 그라데이션에 어두워지지 않게 했고 좌측 카피의 배치/서체는 유지했다. 두 안내 문구는 원문 그대로 유지했다.

### 검증

- 실제1920×1080에서 Sticky top80px, 안내 간격20px, 다음 Reservation까지250px, 선택 문구22px/400/rgb(232,240,247), 대표 종 문구16px/400/rgb(155,175,194)을 확인했다. 그라데이션72px과 하단 배경 연결도 확인했다.
- 1920×900에서 웨이브 보완 후 하단 푸른 흐름이 중앙 안내 영역까지 노출되는 것을 시각 확인했다. 1366×768에서도 두 문구가 Sticky 화면 안에 표시되고 마지막 문구 bottom740px(화면 하단28px), 간격20px, Reservation 간격250px, 트랙높이988px(688+300), 가로 overflow 없음을 확인했다.
- 카드 Enter 진입, 아귀 상세→오징어02/03 전환 및 ESC 종료를 확인했다. 콘솔error/warn 없음. 기존 패널 전환/종료 코드는 수정하지 않았다. 원본SVG/이미지를 수정하거나 삭제하지 않았다.
- Reservation은 아직 빈 섹션이므로250px은 섹션 경계 기준 실측이다. 실제 예약 콘텐츠 구현 시 시각적 간격을 다시 비교한다. JPG만 제공돼 하단 그라데이션의 피그마 원본 stop 수치는 알 수 없으며 현재72px/120px은 비교 후 적용한 값이다.

## 피그마 그라데이션·오버레이 공통 기준 정리(2026-12-18)

- 수정 파일: AGENTS.md, PROGRESS.md. AGENTS.md 20항에 시안 비교, 에셋에 없는 CSS 레이어, 영역별 방향/색상/농도/범위, 콘텐츠 아래 합성 및 향후 검수 기준을 추가했다. Reservation·Floor Guide 구현과 최종 검수에 적용한다. 기존 다른 섹션 및 원본 에셋은 변경하지 않았으며 Commit·Push 없음.
- Deep Archive는 이미 적용된 .archive-panel-shade를 확인하여 유지했다. 시안05-2와 현재 코드의 합성 순서를 비교했고, 원본 배경 위/투명 SVG·생물·정보·버튼 아래에 그라데이션이 하나만 배치됨을 확인했다. Secondary 네이비가 제목 영역부터 하단으로 짙어지고 상단은 투명하게 유지되며 pointer-events:none이다. 기존 그라데이션 위에 레이어를 중복 추가하지 않았다.
- 이번 검증은 시안 이미지 및 HTML/CSS 정적 확인이다. 아래 기존 기록의 실제 브라우저 검증은 이전 작업 결과이며 이번에 재실행한 것으로 간주하지 않는다. 피그마 원본의 정확한 stop/alpha 수치는 제공되지 않아 현재 값은 JPG 비교에 따른 구현값이다.
- 추후 확인: Reservation 티켓·Floor Guide의 부분 그라데이션, 최종 검수 시 기존 섹션 상하단 연결·이미지/영상 위 UI 가독성·상세 패널 밝기 차이를 각각 비교한다. 이미 구현된 다른 섹션의 오버레이 누락 여부는 이번에 검증 완료로 처리하지 않았다.

## Deep Archive — 정보 영역 배경 그라데이션(2026-12-18)

- 수정 파일: index.html, css/main.css, PROGRESS.md. 시안05-2~05-4를 확인하고 archive_panel.png는 그대로 유지한 채, 정보 가독성을 위한 별도 .archive-panel-shade 레이어만 추가했다. JS/원본SVG/생물 이미지/레이아웃/기존 전환·종료는 변경하지 않았다. Commit·Push 없음.
- 합성 순서: 배경 이미지→그라데이션→투명 SVG 테두리/아이콘→생물/텍스트→조작 버튼. 오버레이는 pointer-events:none·패널 모서리 상속이며 테두리 stroke 및 기존 drop-shadow 글로우 위를 덮지 않는다. 전체 면 SVG fill을 다시 불투명하게 만들지 않았다.
- 색상은 공통 --color-secondary(#0A1B2E)를 사용한다. 패널 높이40%(336px)까지0%,48%에서55%,60%에서80%,82%에서94%,92%부터 하단까지98%로 연결한다. 제목 top396px보다 위에서 시작하고 상단의 원본 빛/물결은 유지한다. 정보 영역에서는 배경이 은은하게 남고 페이지 영역에서는 거의 단색으로 보이도록 했다. 모든 지점은 공통 패널 축소와 함께 같은 비율로 적용된다.
- 실제1366×768 HTTP 브라우저에서 상단 원본 빛·생물 이미지·아래로 어두워지는 배경·정보 가독성·테두리/글로우를 시안과 비교했다. computed gradient가 위 농도로 적용되고 pointer-events:none/투명 UI fill이 유지됨을 확인했다. 오징어02/03으로 전환 후에도 그라데이션1개/동일 패널452.95×656/y96 유지, X 종료 정상, 콘솔error/warn 없음.
- 이번 그라데이션은 사용자 요청에 따른 배경 가독성 레이어이며 SVG 미리보기용 전체 배경 제거 기준은 유지한다.

## SVG UI — 실제 배경 이미지와 투명 UI 분리(2026-12-18)

- 수정 파일: index.html, AGENTS.md, PROGRESS.md. SVG 원본41개와 분리 PNG/시안은 보존했다. css/main.css·js/main.js 및 기존 인터랙션은 수정하지 않았다. Commit·Push 없음.
- 지정 SVG와 분리 SVG 총41개의 viewBox/도형/전체 면 rect/배경 그룹/클리핑 구조 및 관련 README를 확인했다. 화면을 덮는 배경과 부분 디자인 fill/clip/filter/gradient를 구분하고 일괄 fill 삭제는 하지 않았다.
- Deep Archive의 실제 적용 인라인 SVG rect가 url(#archive-ui-bg)의85~96% 배경 면으로 archive_panel.png를 덮고 있었다. rect의 fill만 none으로 바꾸고 사용하지 않는 배경 전용 gradient를 제외했다. 같은 rect의578×838/모서리16/gradient stroke1.5와 아이콘·구분선7개 path는 유지했다. 원본 svg/archive_panel_ui.svg는 변경하지 않았다.
- 레이어는 archive_panel.png→투명 UI→생물/텍스트→HTML 버튼 순이다. CSS의 패널/위치/UI/content background-color는 모두투명이며 추가 불투명 배경이나 가상 오버레이가 없다. 기존 물결/기포 배경을 가리는 추가 필터/색상은 넣지 않았다.
- reservation_ticket_motion.svg는 Transparent_Frame(fill-opacity0), Frame_Clip의 clip용 rect와 내장 투명PNG로 구성돼 불투명 전체 배경 제거 대상이 없었다. 분리7종 SVG도 전체 배경 없이 웨이브/물방울/입자/빛점/테두리/경로 가이드로 구성돼 그대로 유지했다.
- store_floorguid.svg 및 전체 배치5종/Panel_Background 분리본의1520×900 #0A1B2E 전체 면을 확인했다. 별도 배경 이미지를 사용하는 추후 적용 버전에서는 해당 레이어를 제외하고 Image_Placeholder도 실제 이미지로 교체한다. 개별 층/selector의 면·두께·선택 상태/gradient는 유지 대상으로 기록했다. 아직 미구현이므로 이번에 섹션/파생 파일을 새로 생성하거나 연결하지 않았다.
- vr_ui.svg에는1920×1080 전체 배경이 없다. 우측 도움말232×174px/65% 부분 배경은 가독성을 위한 디자인이므로 현재 CSS 재사용 버전과 함께 유지했다. 현재 VR 동작은 수정하지 않았다.
- AGENTS.md19항에 원본 보존·실제 적용 버전에서만 배경 제외·보존 대상·레이어 순서·에셋별 적용 기준을 추가하고18항의 Archive SVG 적용 설명을 현재 인라인/투명 방식으로 정리했다.

### 검증 결과

- 실제1366×768 HTTP 브라우저에서 심해아귀 패널의 물결/기포 배경, 기존 테두리/글로우/정보/화살표를 시각 확인했다. UI rect computed fill:none, gradient stroke 유지, 배경 PNG 로딩 완료, 배경/UI/content의 투명 CSS를 확인했다.
- 오징어02/03→해파리03/03 전환 후에도fill:none과 생물 이미지 표시가 유지됐다. X 종료 정상, 콘솔error/warn 없음. 기존150ms Fade Out→250ms Fade In 로직은 변경하지 않았다.
- 원본SVG41개 및 CSS/JS의 작업 전후 SHA-256을 비교해 동일함을 확인했다. 미구현 예약/Floor Guide의 실제 합성 결과는 각 섹션 구현 시 검증한다. file:// 직접 실행은 검증 브라우저의 기존 프로토콜 제한으로 확인하지 않았으며 외부 SVG fetch를 추가하지 않았다.

## Deep Archive — 상세 패널 위치 간 Fade 교체(2026-12-18)

- 수정 파일: css/main.css, js/main.js, PROGRESS.md. 이전/다음 및 같은 전환 함수를 사용하는 좌우 방향키의 전환 효과만 변경했다. 카드/패널 레이아웃, 정보, 호버 클리핑, 인라인 SVG, 최초 등장/기존 종료 효과와 다른 섹션은 유지했다. Commit·Push 없음.
- 패널 위치 레이어의 left transition을 제거했다. 패널 전체(프레임·이미지·텍스트·화살표/페이지)를150ms Fade Out한 뒤, 보이지 않는 상태에서 위치/이미지/정보/페이지를 함께 교체하고 새 위치에서250ms Fade In한다. 좌우로 화면을 가로지르는 이동은 없다. CSS 변수 --archive-fade-out/--archive-fade-in으로 관리한다.
- 전환 중 dialog의 is-visible 및 backdrop60%를 계속 유지한다. 기존 최초 등장/종료의400ms 확대·Fade는 내부 패널에 유지하고, 생물 간 교체는 바깥 위치 레이어의 opacity만 사용한다. reduced motion은 두 Fade 모두0ms다.
- 현재 표시된 생물(displayed)과 입력으로 요청된 생물(desired)을 구분했다. Fade Out 중에는 기존 위치/정보를 유지하고 최신 목적지로 교체하며, Fade In 중 추가 입력은 현재 Fade가 끝난 뒤 다음 교체로 처리한다. 최초 등장 중 입력도 등장 완료 후 처리한다. 닫기 시 전환 타이머를 취소하고 다음 진입 전에 전환 클래스를 정리한다.
- 실제1920×1080 HTTP 브라우저에서 아귀→오징어→해파리/이전 전환을 확인했다. Fade Out 시작 시 기존 아귀/left479.61px 유지, opacity 전환150ms와 left가 없는 transition-property 확인. 완료 후 오징어/02/03/left845.38px, 연속4회 다음 입력 후 해파리/03/03/해파리PNG/left1218.75px으로 일치했다. Fade In250ms와 전환 전후 backdrop rgba(0,0,0,0.6) 유지도 확인했다.
- 전환 도중 ESC 종료, 타이머/전환 클래스 정리, 재진입 후01/03·내부/외부 opacity1, X 종료 및 scrollY8514 복원을 확인했다. 콘솔error/warn 없음. JS 구문 검사 통과. file:// 직접 실행은 기존 브라우저 정책 제한으로 이번에도 확인하지 않았으며 로컬 파일 로딩 코드는 변경하지 않았다.
- 아래 과거 기록 및 AGENTS.md의 슬라이딩/정보 단독 Fade 수치보다 이번 사용자 요청의 전체 패널150ms→250ms Fade 교체 규칙을 우선한다.

## Deep Archive — 가림 영역 호버 및 로컬 패널 로딩 수정(2026-12-18)

- 수정 파일: index.html, js/main.js, PROGRESS.md. Archive 레이아웃/CSS·Sticky·패널 위치/크기/전환 효과, 다른 섹션과 원본 에셋은 유지했다. Commit·Push 없음.
- 원본 archive.png를 다시 확인하여 실제 앞뒤 순서를 심해아귀→대왕오징어→발광해파리로 정정했다. 이전 구현의 아귀/오징어 순서가 잘못됐으며 완전한 카드 polygon의 테두리/필터가 가려진 영역에도 그려지는 것이 발광 침범 원인이었다.
- 원본 좌표계의 SVG clipPath 두 개(전체 영역에서 앞쪽 오징어/해파리 면 제외)를 적용했다. 아귀는 두 앞 카드, 오징어는 해파리를 제외하며 맨 앞 해파리는 전체가 노출된다. 필터가 적용된 polygon의 바깥 그룹에 클리핑하여 발광 번짐까지 앞 카드 면에서 제거하고 포인터 hit 영역도 같은 범위로 제한한다. 기존 발광 색상·300ms 전환·카드 크기/위치는 유지했다. 키보드 순서도01→02→03이 된다.
- 패널 오류 경로는 prepare()의 SVG fetch 실패→Promise.all 거절→공통 로딩 오류 표시였다. SVG/이미지 실제 상대 경로와 파일 존재를 확인했다. file://의 로컬 SVG fetch는 브라우저의 로컬 파일 보안 제한 대상이므로, 이 환경에서 전체 패널을 막는 fetch/DOMParser 의존성을 제거했다.
- archive_panel_ui.svg의 장식(배경/프레임/구분선/X/화살표)을 index.html에 인라인으로 재사용하고 예시 text는 제외했다. gradient ID를 archive-ui-*로 분리했으며 원본 SVG는 수정하지 않았다. 생물 정보는 기존 HTML/JS 데이터 구조를 유지한다. 기존 오류 안내는 실제 이미지 로딩 실패에 대비해 그대로 남겼다.

### 이번 수정 검증 및 한계

- 1920×1080 실제 HTTP 브라우저에서 노출된 카드3종 각각 직접 클릭하여 패널을 열었다. 심해아귀/오징어 겹침 좌표(원본950,420)는 오징어, 오징어/해파리 겹침 좌표(1350,450)는 해파리로 hit되는 것을 확인했다. 아귀 호버 화면에서 가려진 상단/오른쪽 테두리가 오징어 면을 가로질러 발광하지 않았다.
- 패널3종의 이미지 로딩, 이름/대표 종 정보/01~03 페이지, 다음→다음→이전 전환과 좌/중/우 위치(479.61/845.38/1218.75px), X/ESC/외부 오버레이 종료를 확인했다. 종료 후scrollY8544 유지, 오류 안내 숨김, 가로 overflow 없음, 콘솔error/warn 없음.
- 패널 장식에 text0개이며 외부 SVG 요청 없이 초기 HTML에 존재한다. js/main.js 구문 검사와 상대 리소스 존재/ID 중복 검사 및 기존 영역 파일 비교를 수행했다. CSS/공통 코드/VR/원본SVG는 이번 수정 전과 동일하다.
- 검증 브라우저의 URL 보안 정책이 file:// 프로토콜을 차단하여 로컬 실행 화면/로컬 콘솔은 직접 검증하지 못했다. 로컬 SVG fetch를 제거하고 이미지 로딩만 상대 경로의 Image.decode()로 유지하는 구조를 확인했으며, GitHub Pages와 같은 하위 HTTP 경로에서 기능 검증을 완료했다. 실제 파일 더블클릭 환경의 최종 확인은 남아 있다.
- 아래 최초 구현 기록의 런타임 SVG fetch/복제 방식과 앞뒤 순서는 과거 이력이며 이번 수정 내용을 우선한다.

## 06. Deep Archive — 메인 및 생물 상세 패널(2026-12-18)

- 수정 파일: index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md. 기존 Common/Main Visual/About/Exhibition/VR 코드와 원본 에셋은 유지했다. ARCHIVE 서브페이지·헤더 연결·Reservation·Floor Guide는 구현하지 않았다. Commit·Push 없음.
- 시안05-1~05-4와 실제 에셋을 확인했다. archive.png는1671×941, archive_panel.png는1199×1312, 생물PNG3종은각1536×1024(투명), archive_panel_ui.svg는580×840이다. 시안은각1920×1350/1305/1313/1307이다.
- 전체 너비 비대칭 구도에 좌측 영문 라벨/라인·한글 제목·설명, 하단 중앙 선택 안내와 별도 Text Sub 보조 안내를 HTML로 구성했다. 배경과 SVG polygon3개는1671×941의 동일 좌표계와 동일 비율 스케일/크롭을 공유한다. 작은 홀로그램은 장식으로 유지한다. 상단200px/하단160px 그라데이션만 적용했으며 좌우 추가 배경·필터·비율 왜곡은 없다.
- 헤더 변수80px 아래에서 이미지 높이 --immersive-height, 추가 거리 --archive-scroll-distance:300px의 CSS Sticky를 적용했다. VR과의 시각적 간격250px을 유지한다. 기존 다른 섹션의 Sticky와 휠 동작은 변경하지 않았다.
- 카드 원근에 맞춘 polygon과 앞뒤 순서(뒤쪽 대왕오징어→심해아귀→발광해파리), pointer 커서, 약300ms 테두리 발광 강화 및 키보드 Enter/Space 진입을 구현했다.
- 상세 패널은 하나의 native dialog 안에서 JS 생물 데이터로 이미지·영문/한글명·4개 정보·페이지를 교체한다. SVG에 실제로는 예시 문구가 포함돼 있어 런타임 복제본에서 text만 제거하고 원본 배경/프레임/구분선/X/화살표를 재사용한다. SVG 원본 파일은 수정하지 않았다. 버튼 hit 영역과 생물별 정보는 HTML이다.
- 패널 기본 크기580×840, 가로 중심은 시안 기준 약40.4%/59.6%/79.2%이며 세로 위치/크기는 동일하다. 부족한 높이에서는 패널 전체를 같은 비율로 축소하고 헤더 아래/화면 하단 최소16px을 확보한다. 배경 오버레이60%, 카드에서 확대되는 등장/종료와 위치 이동400ms, 내부 정보200ms Fade Out+200ms Fade In을 적용했다. reduced motion에서는 즉시 전환한다.
- 이전/다음 및 좌우 방향키는 순환한다. 빠른 연속 입력은 최신 선택으로 정착하도록 타이머를 갱신한다. X/ESC/외부 오버레이로 종료하고 내부 클릭은 유지한다. 모달 동안 배경 스크롤/조작을 잠그며 종료 후 저장 스크롤과 트리거 포커스를 복원한다. 마우스 포커스 사각형은 제거하고 키보드 포커스는 유지한다.

### 실제 검증

- GitHub Pages와 같은 하위 경로 /portfolio/Abyssion/에서 상대 경로 로딩을 확인했다. JS 구문 검사 통과, 검증 브라우저의 콘솔 error/warn 없음. 4개 PC viewport에서 가로 overflow 없음.
- 1920×1080 패널580×840/y160,1920×900 패널544.10×788/y96,1440×800 패널475.05×688/y96,1366×768 패널452.95×656/y96을 확인했다. 축소는 전체 패널에만 적용하며 이미지 비율은 유지한다.
- 카드3종 직접 진입, 호버 발광/pointer, 상세3종의 이미지/정보/페이지, 이전·다음 순환, 빠른4회 연속 다음, 좌우 방향키, Enter 진입, 내부 클릭 유지, X/ESC/오버레이 종료를 확인했다. 1920×1080에서 생물별 패널 가로 위치가 달라지고 y160/580×840은 동일했다.
- 모달에서 휠을 내려도 scrollY8524 유지, ESC 종료 후8524 복원 및 트리거 포커스 복귀를 확인했다. 1366×768에서 X/외부 클릭 종료 후에도scrollY7296이 유지됐다.
- Sticky 진입 후 약120px 진행에서 stage top80px,약320px 진행에서 top60.53px로 자연스럽게 해제됐고100px 역스크롤 시80px로 복귀했다. VR→Deep Archive 간격250px 실측.
- 기존 CSS/JS의 Archive 추가 이전 부분, common.css/common.js/vr-whale-mesh.js/SVG 원본 및 Archive를 제외한 HTML을 작업 시작 시점과 비교하여 동일함을 확인했다.

### 확인이 필요한 사항 및 후속 작업

- 웹폰트 미연결 상태가 유지돼 Cormorant Garamond/Pretendard 최종 글자 폭·행간은 실제 폰트 연결 후 재비교가 필요하다. 1366px의 기존 헤더 메뉴 겹침은 이번 작업에서 수정하지 않았다.
- 1920px 기준 구도 및 패널 위치를 비교했고1366×768에서 전체 패널을 시각 확인했다. 내장 브라우저 캡처가 넓은 viewport 우측을 일부 잘라 표시하므로1920px 우측 패널의 화면 내 노출은 DOM 경계 측정으로 함께 검증했다.
- 낮은 PC viewport에서는 전체 패널 축소에 따라 정보 글자도 작아진다(1366×768에서78.1% 배율). 기본 CSS 본문18px을 임의로 줄이지 않았다. 최종 배율/텍스트 체감 크기는 디자인 확인 대상이다.
- 원본 배경 카드에 인쇄된 생물 정보는 에셋 그대로 유지하며 상세 패널은 사용자 제공 대표 종 정보로 표시한다. 필수 보조 안내를 섹션 하단에 추가했으며 추후 ARCHIVE 서브페이지 제작 시 이동한다.
- ARCHIVE 서브페이지/헤더 메뉴 연결은 계속 보류한다. VR 후속 미완료 항목은 기존 기록을 유지하며 Reservation/Floor Guide 및 태블릿·모바일 대응은 별도 작업이다.

## 05. VR Experience — 고래 각도별 이미지 전환(2026-12-17)

- 수정 파일: index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md. 이번 수정은 고래 체험에만 적용했다. 기존 배경PNG/다른 원본 에셋·VR 메인·해파리·소개 영상·공통 UI/진입/종료 코드는 유지했다. Commit·Push 없음.
- 실제 파일은 모두.png/32bit ARGB(투명 알파)다. vr_02_2.png1908×824는측면,vr_02_3.png1908×824는중간,vr_02_4.png1909×824는정면에 가까운 이미지였다. 최초 파일 설명/순서와 실제 내용의 차이를 사용자에게 확인했고, **실제 각도 순서02_2→02_3→02_4**로 최종 승인받아 적용했다. 파일명 변경/에셋 수정 없음.
- 기존 측면 anchor(left10.15%/top16.8%/width82.25%)와 배경 cover프레임을 유지했다. 세 이미지를같은 anchor에 absolute로 놓고 width/height비율을 유지한다. 중간 이미지left2%/top1%/width100%,정면left13.7%/top8.8%/width90%로몸통/지느러미뿌리를 정렬해 크기/위치의 갑작스러운 변화는 줄이고 정면의큰 머리 원근감은 보존했다. anchor는1908:824 비율로 공간을 유지한다.
- 모든이미지는HTML에미리 로드되며 기존 공통진입의Promise.all(image.decode())가 배경과3개각도 로딩을완료한뒤모달을연다. 마우스가로위치로왼쪽측면/가운데중간/오른쪽정면을선택한다. 경계1/3·2/3에왕복2.5%완충을두어미세떨림을방지한다. 세로위치는배경시점에만반영하며고래각도에는영향없다. 정지시선택이미지를유지한다.
- 인접각도당180ms 투명도전환을rAF/경과시간으로처리한다. 측면→정면을빠르게이동해도중간을통과하며최대360ms다. 전환중인인접2개만표시하고정착시불투명1개/나머지0이다. 이로써지속적인이중고래잔상을피한다. 원본포즈가다르므로180ms중실루엣의짧은중첩까지제거하는모핑은아니다. 영역이탈은중간각도를거쳐측면으로부드럽게복귀한다.
- 기존메시/평행이동/전체회전런타임을각도전환으로대체했다. js/vr-whale-mesh.js파일은삭제/수정하지않고보존하며현재체험에서는메시를생성하지않는다(canvas0개). 고래전체가로이동0/회전0,기본유영±5px/5.5초를anchor에적용한다. 배경반대방향±12px/8px·60fps lerp0.10·overscan18px,휠확대1~1.08배/시정수0.9초는유지했다.

### 검증 결과

- 실제1280×720브라우저에서3개이미지complete=true/실제크기확인,기본[1,0,0]→가운데[0,1,0]→오른쪽[0,0,1]투명도를확인했다. 중간/정면실제캡처에서이미지비율과큰머리의원근감이유지되고피사체가화면안에표시됐다. 정면에서마우스Y350→600이동후에도[0,0,1]유지,정지후같은각도유지,왼쪽이동시[1,0,0]복귀를확인했다. anchor transform은X0/상하부유약4.47~4.98px이며이미지전체회전없음.
- 1920×1080·1920×900·1440×800·1366×768에서정면이미지rect의좌우/상하가viewport내부이며가로스크롤없음을확인했다. 예:1920×900정면rect(x411.22,y약155.10,right1832.48,bottom768.57),1366×768(x292.56,y약175.21,right1303.73,bottom611.66). 배경은각viewport를덮었다.1920px전체프레임의정밀시각비교/모든확대상태윤곽검사는미실시다.
- 첫마우스이동후도움말opacity0,재진입시opacity1/기본각도[1,0,0]확인. X종료후scrollY5744정확복원/anchor및3개이미지인라인style=null,반복진입및ESC종료확인. console error/warn없음. 임시viewport복원. 음소거는기존고래음원미연결상태를유지하며전체화면공통코드도변경하지않았다(허용브라우저성공경로제한유지).
- 실제startWhale함수를Node모의DOM/rAF로검증했다.3각도선택·세로각도불변·정지유지·pointerleave기본복귀·빠른양끝이동에서인접이미지만표시·종료rAF0/리스너해제·재진입초기화·reduced motion에서rAF0/즉시각도선택통과. 영역이탈과OS reduced motion실제브라우저조작은별도재현하지않았다.
- 소개영상및공통수명주기JS,고래이전메인섹션JS,소개영상CSS가이번시작시점과동일함을비교했다. JS문법/차이공백검사통과. 다음개별체험단계05-3.해파리의군무는영상에셋준비이후이며이번에진행하지않았다. 아래고래동결/메시동작은이전작업당시기록이고현재동작은본항목을우선한다.

## VR 소개 영상 반복 재생 적용(2026-12-17)

- 수정 파일: index.html, js/main.js, AGENTS.md, PROGRESS.md. 소개 영상 vr_04.mp4의 HTML loop 속성과 진입 시 video.loop=true를 적용했다. 이전 비반복 지침은 폐기하며 사용자가 X/ESC로 종료할 때까지 반복한다.
- 종료 후 다시 재생 문구·ended 상태 분기/리스너를 제거했다. 버튼은 재생/일시정지만 표시한다. 반복은 브라우저 네이티브 미디어 루프를 사용하며 경계마다 src/load/play 재호출·모달 Fade·음소거 초기화를 수행하지 않는다. 기존 cover·상하단 그라데이션·로딩/오류 대체 이미지·UI 배치는 유지한다.
- 실제 브라우저에서 길이4.011초 영상의 currentTime3.131→2.439초 되돌아감과 paused=false/ended=false/loop=true를 확인했다. 반복 이후 muted=true, video hidden=false, 모달 opacity1과 일시정지 버튼이 유지됐다. 확인 화면에서 검은 화면/추가 Fade는 관측되지 않았다. 모든 반복 경계의 프레임 단위 무중단/인코딩 이음새까지 보장하는 검사는 아니다.
- 일시정지 버튼 후paused=true/재생 문구, 재생 재개를 확인했다. X 종료 후dialog닫힘/paused=true/currentTime0/src=null, 재진입0.162초/paused=false/loop=true, ESC 종료 후paused=true/currentTime0을 확인했다. console error/warn 없음.
- 종료 시 즉시 pause/위치0초 초기화 및 Fade 후src해제는 기존 구조를 유지했다. 고래/해파리·VR 메인·원본 에셋·CSS 수정 없음. JS 문법·차이 공백 검사 통과. AGENTS.md의 반복 기준을 정정했다. 아래 비반복/다시 재생 기록은 당시 검증 이력이다. Commit·Push 없음.

## VR 소개 영상 전체 화면 배치 및 UI 가독성 수정(2026-12-17)

- 수정 파일: css/main.css, AGENTS.md, PROGRESS.md. 소개 화면 전용 스타일만 수정했다. HTML/JS·영상 재생 수명주기·버튼 위치/크기/간격·VR 메인 및 개별 체험·원본 에셋은 유지했다. Commit·Push 없음.
- 영상과 vr_04.png 대체 이미지를 width/height100%·object-fit:cover·object-position:center로 통일했다. 비율을 변형하지 않고 viewport를 채우며 화면 비율 차이에 따른 크롭을 허용한다. 좌우 빈 공간·블러 배경·복제 이미지·좌우 페이드를 추가하지 않았다. 이전 contain 지침은 이번 cover 기준으로 대체한다.
- .vr-intro-scene의 before/after로 상단160px·하단180px 그라데이션을 추가했다. 공통 var(--color-background) #061321의65% 알파를 color-mix로 사용한다. 상단은65%→투명, 하단은투명→65%다. 높이와 색상은 전용 CSS 변수로 조절한다. z-index1/pointer-events:none이며 소개 화면 제목·상단 컨트롤·하단 재생/상태 UI는z-index2다. 영상 전체 오버레이는 없고 중앙부는 원본을 유지한다. 영상/대체 이미지 상태에 같은 그라데이션이 적용된다.
- 실제 브라우저에서1920×1080·1920×900·1440×800·1366×768의 영상/대체 이미지 rect가 각각viewport 전체와 동일하고 cover/중앙 정렬·가로 스크롤 없음을 확인했다. computed style에서 그라데이션160/180px·알파0.65·pointer-events:none과 UI 위계2를 확인했다.1440×800 실제 캡처에서 좌우 여백 없이 심해 장면이 표시되며 상단 로고/컨트롤·하단 다시 재생 가독성이 개선되고 중앙부 밝기가 유지됐다.
- 원본1920×1080 영상은1920×900에서 원본 세로총180px(위/아래90px,16.7%)이 크롭된다.1440×800은원본세로총약13.3px(1.2%),1366×768은약0.5px,1920×1080은크롭없음이다. 중심의 수중 공간은 유지되며 가장자리의 수면/산호 일부가 잘리는 cover 특성은 허용 범위로 적용했다. 모든 프레임의 가장자리 정보를 보존하는 방식은 아니다. 대체 이미지1672×941도동일 cover 계산을 따른다.
- 전체화면 버튼 클릭은 검증 브라우저에서 요청이 거절됐다. fullscreenElement=false·기존 지원 불가 안내를 확인했으며 실제 전체화면 성공 후 시각 검증은 미완료다. 별도 fullscreen 전용 크기나 스타일 분기 없이 동일viewport/cover 규칙을 사용한다.
- 영상 진입 및 자연 종료 후 다시 재생 UI, X 종료 후paused=true/currentTime0/src=null을 확인했다. console error/warn 없음. viewport override복원, 차이 공백 검사 통과. 실제 오류 대체 동작은 직전 단계 검증을 유지하며 이번에는 대체 이미지와 영상의 동일rect/cover 및 공통 그라데이션 적용을 확인했다.

## VR 소개 영상 vr_04 에셋 연결 및 오류 대체 이미지(2026-12-17)

- **에셋 용도 정정:** images/vr_04.mp4는 사람 클릭으로 재생하는 VR 소개 영상이며, images/vr_04.png는 poster와 대체 이미지다. 과거 기록의 심해 생태계용 분류와 소개 영상 에셋 없음은 이번 사용자 확정으로 정정한다. 심해 생태계 영상 에셋은 별도 확정이 필요하다.
- 수정 파일: index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md. 고래/해파리·VR 메인·다른 섹션·공통 파일·기존 원본 에셋을 수정하지 않았다. 외부 라이브러리 및 별도 페이지 추가 없음. Commit·Push 없음.
- #vr-intro-video의 data-src="./images/vr_04.mp4", poster="./images/vr_04.png", preload="none"을 설정했다. 실제 src는 사람 클릭 후 공통 모달 진입 때만 연결한다. 최초 로딩과 VR 메인에서는 영상 src가 없고 재생하지 않는다. 진입 시0초부터 자동 재생하고 자동재생 거절 시 재생 버튼으로 재시도한다. loop=false를 유지했다.
- 별도 .vr-intro-fallback 이미지를 영상 아래에 두고 두 요소 모두 absolute inset0/100% 크기/object-fit:contain/object-position:center로 표시한다. 로딩/버퍼링·자동재생 제한·파일/형식/재생 오류 시 video를 숨겨 poster와 같은 원본 이미지가 확실히 보인다. playing 이후에만 video를 표시한다. 준비 중 문구는 제거했으며 복구 불가 오류에서는 재생/음소거를 비활성화한다. 전체화면과 X는 계속 사용할 수 있다.
- X/ESC 종료 시작에 이벤트를 해제하고 pause()/currentTime=0을 적용한다. Fade 동안 대체 이미지를 유지하고 닫힌 뒤 src 제거/load()로 미디어를 해제한다. 기존 스크롤/포커스 복원·400ms Fade·로고/제목·전체화면·재생/음소거 UI를 유지한다.
- 실제 브라우저 검증: 진입 전 src=null/currentSrc빈값/paused=true/currentTime0 확인. 사람 클릭 후 실제 vr_04.mp4 영상1920×1080/길이4.011초가 재생되고 자연 종료 후 다시 재생 버튼으로0.177초/paused=false 관측, 일시정지 및 음소거 켜기/끄기 확인. 무한 반복 없음.
- X 종료 후 dialog닫힘/paused=true/currentTime0/src=null/scrollY5980정확 복원/outline:none 확인. 반복 진입 후0.117초부터 재생됐고 ESC 종료 후 다시 paused=true/currentTime0/src=null 확인. 정상 경로 console error/warn 없음. 청취를 통한 실제 음원 유무/음질 검증과 브라우저 자동재생 정책별 차이, 전체화면 성공 경로 검증은 별도다.
- 실제 오류 검증: data-src를 임시 존재하지 않는 파일로 바꿔 로딩 실패를 유도했다. vr_04.png naturalWidth1672/complete=true,1280×720 contain 영역 및 실제 스크린샷에서 대체 이미지·오류 안내를 확인했다. video hidden=true, 재생/음소거 aria-disabled=true였다. 검증 후 실제 경로로 복원했다. 형식 미지원/디코딩 오류 및 느린 네트워크 버퍼링은 동일 오류/대기 처리 구조를 사용하며 각각의 환경을 별도로 재현하지 않았다.
- Node JS 문법/차이 공백 검사 통과. 후속 개별 체험은 여전히 영상 에셋 준비 이후 진행하며 현재 고래 구현은 동결한다. 아래 과거 기록은 구현 이력이며 최신 에셋 용도와 재생 상태는 이 항목을 우선한다.

## VR 작업 방향 변경 및 소개 영상 재생 구조(2026-12-17)

- 이번 수정 파일: index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md. 기존 고래 모션/메시 모듈·에셋·초기 구도·UI를 보존했다. VR 메인 및 다른 섹션 디자인, 공통 파일, 기존 이미지/SVG/시안은 수정하지 않았다. 외부 라이브러리·별도 HTML·임의 영상 추가 및 Commit·Push 없음.
- 당시 프로젝트 영상은 images/vr_04.mp4만 확인했으며 연결을 보류했다. 이후 사용자 확정으로 **소개 영상**으로 정정·연결했다(상단 최신 기록). 별도 소개 영상 재생 시안은 없어 기존 체험 UI를 재사용했다.
- 사람 클릭의 vr:intro-request를 공통 experiences.intro에 연결했다. 전체 viewport 네이티브 dialog·400ms Fade(reduced motion0ms)·배경 비활성화/스크롤 잠금·저장 위치 복원·사람 포커스 복귀를 고래와 공유한다. 소개 영상은 별도 개별 체험으로 세지 않는다.
- 연결 방법: index.html의 **video#vr-intro-video**에 있는 **data-src=""**에 제공받은 실제 상대 경로를 입력한다. 소스가 있으면 진입 시 load/play하며, 종료 후 재진입은0초부터 시작한다. 미지정 상태에서는 준비 안내와 비활성 재생/음소거를 표시하고 src를 만들지 않아 미디어 요청/404가 없다.
- video는 object-fit:contain·loop=false·playsinline을 사용한다. 원본 비율/전체 내용을 보존하며 비율 차이의 여백은 허용한다. 확대·크롭·블러·마우스 시점 이동을 적용하지 않았다. 일반 헤더/TOP은 최상위 모달 아래에 가린다.
- 기존 SVG 전체화면/음소거 UI와 로고·제목 배치를 재사용하고 소개 화면에 우측 상단 X와 하단 재생/일시정지/다시 재생을 추가했다. 자동재생이 거절되면 재생 버튼으로 재시도하도록 안내한다. 미디어 로딩/재생 실패도 화면 상태로 표시한다. 기존 고래 종료 아이콘·문구·도움말은 유지한다.
- X/ESC 종료 시작에 video.pause()와 AbortController로 음성/재생·체험 이벤트를 중단한다. 종료 Fade 후 native close에서 src 제거/load()로 미디어를 해제하고 음소거 UI를 고래의 미연결 상태로 돌린다. 재진입 시 이전 미디어/이벤트가 중첩되지 않는다.

### 검증 결과 및 제한

- 실제 브라우저에서 사람 클릭·키보드 진입, X/ESC 종료, 반복 진입, 준비 안내와 비활성 재생/음소거를 확인했다. 클릭 진입 전후 scrollY5980이 정확히 복원됐고 루트 overflow hidden→visible, 사람 outline:none/box-shadow:none을 확인했다. 키보드 진입에서 발생하는 트리거 자체의 기본 스크롤과 모달 종료 복원을 구분했다.
- 1920×1080·1920×900·1440×800·1366×768에서 dialog rect가 각각 viewport 전체와 일치하고 X가 화면 내부에 있으며 가로 스크롤이 없었다. 1366×768 실제 화면에서 일반 헤더/TOP 미노출·안내/버튼 배치를 확인했다. video src=null/currentSrc빈값/paused=true/loop=false/contain을 확인했다. console error/warn 없음. 임시 viewport는 복원했다.
- 소개 화면 종료 후 기존 고래 체험 진입을 확인했다. canvas1개 및 is-mesh-active, 고래 체험명/VR 종료/기존 안내, 음소거 title=음원 에셋 미연결, 소개 장면 hidden을 확인했다. 고래 모션 수치/엔진은 변경하지 않았다.
- 실제 startIntro 함수를 Node VM 미디어 모의 객체로 검사했다. 에셋 없음, 경로 지정 시 자동재생 요청, 재생/일시정지, 음소거 전환, 종료 후 다시 재생0초, 종료 시 일시정지·이벤트 해제·src해제, 재진입0초, 자동재생 거절 후 재시도 및 미디어 오류 상태를 통과했다. 이는 실제 영상/음성 재생 검증이 아니다.
- 소개 영상 에셋이 없어 실제 화질/비율별 여백·오디오·미디어 종료/다시 재생은 브라우저에서 미검증이다. 전체화면은 기존 API를 재사용하며 허용 환경의 성공 경로 검증이 남아 있다. JS 문법·차이 공백 검사 및 고래/공통 코드 보존 검사를 통과했다.
- 개별 VR 체험은 영상 기반으로 변경할 예정이며 현재 PNG/WebGL 고래 구현은 동결한다. 고래 영상 전환 및05-3. 해파리의 군무는 영상 에셋 준비 후 진행한다. vr_04.mp4는 소개 영상으로 확정됐으며 심해 생태계에 연결하지 않는다. 아래 기록의 즉시05-3 진행/소개 영상 UI 미구현은 당시 이력이다.

## 05-2. 기존 PNG의 WebGL 부분 메시 변형 적용(2026-12-17)

- 수정/추가 파일: index.html, css/main.css, js/main.js, **js/vr-whale-mesh.js(신규)**, AGENTS.md, PROGRESS.md. 이번 단계도05-2이며 다른 체험/소개 영상은 구현하지 않았다. 기존PNG·SVG·시안은 수정하지 않았다. 외부 라이브러리/3D 모델/영상/새 이미지 에셋·별도 페이지·Commit·Push 없음.
- 적용 가능성을 먼저 검토했다. vr_02_2.png1908×824의 투명한 배경과 충분한 머리/몸통 해상도로, 기존 텍스처를 연속 격자에 표시하는 제한적인2D 부분 변형은 가능하다. 원래 사진에서 보이지 않는 머리 옆면·새로운 표정·명암을 만드는 실제3D 머리 회전은 불가능하다. 이번 결과는 해당 한계 안에서 목/앞몸통을 조금 굽혀 머리를 돌리는 듯한 효과다.
- Canvas2D의 삼각형별 재그리기 대신, 정점과UV를 공유하는 **WebGL1** 텍스처 메시를 직접 구현했다.64×28격자(1885정점·3584삼각형)를한drawElements로 표시한다. 초기에PNG를decode한뒤 텍스처를 올리며, 투명알파/premultiplied alpha·LINEAR 샘플링을 사용한다. 이미지 색상을 바꾸는 필터/조명은 추가하지 않았다. 캔버스는 고래anchor에만 겹쳐 놓으며 원본img는 레이아웃/접근성/fallback용으로 유지한다.
- control영역은 꼬리→뒤몸통→중앙→앞몸통→머리다. 몸통 중심축(원본비율0.10,0.52→0.95,0.12)에 투영한 진행률0.06/0.26/0.48/0.68/0.86에서 반응 강도0.01/0.05/0.16/0.45/1을 설정하고smoothstep으로 연속 연결한다. 하나의 연속PNG/메시를 사용해 머리와 몸통을 별도 이미지로 잘라 붙이지 않는다.
- 머리 설정은whaleMotion.mesh에 모았다. 좌우 입력: 국소 회전±2.5도·원본가로±1.4%(약26.71px) 이동 성분, 상하 입력:±1도·원본세로±0.6%(약4.94px) 성분이다. neck기준은원본72%/36%다. 각 정점에 영역 강도를 반영해 머리 반응이 크고 꼬리로 갈수록 감소한다.60fps lerp0.12를1-(1-a)^(delta×60)으로 보정한다. 시간에 따른 자동 머리 흔들림은 없고 중앙 포인터에서변형0으로 수렴한다.
- 최초 시도한3도/1.5도·2%/1.2% 설정은 수치 검사에서 격자의 국소 신축이 약16~17%까지 커져, 최종값을2.5도/1도·1.4%/0.6%로 낮췄다. 최종9개 극단/중립 입력에서 두 삼각형 모두 뒤집힘 없이, 최소 면적비약0.884·국소 길이배율약0.880~1.121을 확인했다. 이는 수치상 접힘/과도한 신축을 점검한 결과이며 사람의 자연스러움 판단을 완전히 보장하는 지표는 아니다.
- 대표 원본점의 오른쪽 입력 변위는머리(1820,80)약40.79px,앞몸통(1370,300)13.30px,중앙(950,470)4.06px,뒤몸통(600,490)1.85px,꼬리(200,390)0.56px였다.1366px 화면의 고래배율에서 머리 부분 변위는 약24px에 해당한다. 숫자는 각 지점의 회전+이동 합성값이며 영역별 강도비와 픽셀 변위비가 동일한 것은 아니다.
- 전체고래의 기존±5도 회전은 제거했다. 전체 평행 이동도viewport X/Y각±0.3%(1366×768에서약4.10/2.30px)로 줄였다. 기본 유영±5px/5.5초와 배경 반대 방향±12/8px은 유지했다. GPU와 같은deformPoint식을 실제 윤곽47점에 적용해 기존12px 화면 여백/유영 폭을 검사하고, 필요하면 부분 변형 강도를 줄인다. 큰 전체 회전/이동으로 잘림을 보정하지 않는다.
- 캔버스는 원본이미지 바깥96px/72px의 투명 여유를 포함해 변형된머리가 캔버스경계에 잘리지 않게 했다. 크기변경 시 렌더버퍼를 갱신하며DPR은최대2로 제한한다. 기존 UI는 움직이는 프레임 밖에 그대로 유지한다.
- WebGL 불가/셰이더 초기화 실패/컨텍스트 손실 시 원본PNG를 표시하고 작은 기본 유영/시점 이동을 유지한다. 별도 팝업/대체 에셋은 추가하지 않는다. 기존400ms 진입/종료를 유지하고, 종료 시작에rAF/체험 이벤트를 중단한다. native dialog의close 시점에 텍스처·버퍼·프로그램·컨텍스트 및canvas를 해제해 종료Fade 중 영상이 갑자기 사라지지 않게 했다.

### 실제 브라우저 및 수치 검증

- 실제1366×768 브라우저에서is-mesh-active=true,원본img opacity0,캔버스1개로WebGL 렌더링 성공을 확인했다. 중립/좌/우 실제캡처를 비교해 기존 초기 구도와 색감이 유지되고, 머리·앞몸통이 반응하는 동안 뒤몸통/꼬리는 상대적으로 제자리를 유지하는 것을 확인했다. 연결부의 벌어짐·명확한 메시 접힘·큰 고무 같은 늘어남은 관측되지 않았다. 엄밀한 픽셀 색상 동등성/미세 신축의 모든 지점은 시각 측정하지 않았다.
- 포인터가 오른쪽에 있을 때 전체이미지/캔버스의CSS transform은회전 없는translate matrix(X약3.82px 등)였으므로, 화면의 머리 변화는 이미지 전체 회전이 아닌 실제 정점 변형이다. UI rect는 기존x914.91/y45.5/width377.11/height41px로 유지됐다. 포인터 중앙 복귀 시 변형은0으로 돌아가며 기본 유영만 남는다.
- 1920×1080·1920×900·1440×800·1366×768에서WebGL 활성과전체viewport 모달을 유지했다. 렌더버퍼는각약1738×801/1738×801/1303×601/1237×570px(DPR1)로 갱신됐고 배경rect는화면을 덮었다.1920px 우측 전체의 정밀 시각 비교는 호스트 캡처 폭 제한이 남으며1366px 전체 캡처와 수치 검사로 보완했다.
- 실제 함수의 수치 검사:64×28격자의 두 삼각형과9개 입력에서면적비>0으로 뒤집힘 없음, 중립점이원본좌표와1e-9 이내 동일, WebGL 미지원 시null fallback 통과. 실제startWhale와부분변형식을 함께 실행해4개viewport의1배/1.08배·5방향 입력에서 윤곽12px 경계/전체 이동±0.3%를 검사했다.30/60/120fps의1초 응답차0.001미만, reduced motion에서변형0 및rAF중단, 종료시모션즉시중단/close 이후1회해제 검사를 통과했다.
- 마우스 종료 후canvas0개/is-mesh-active=false/원본img opacity1/인라인style정리/scrollY6065복원 확인. 재진입 시canvas1개와활성WebGL,ESC 종료 후다시canvas0개 및고래포커스/outline:none/scrollY6065를 확인했다. console error/warn 없음. 임시viewport 복원. 실제GPU 컨텍스트 강제 손실·OS reduced motion 전환·장시간 프레임 성능은 미검증이다.
- 이전 전체회전 방식보다몸통/꼬리의 동반 이동을 줄이고 머리 쪽을 선택적으로 움직인다. 단일PNG의2D 근사라는 제한은 유지되므로, 실제로 반대편 얼굴이 드러나는3D 방향 전환으로 해석하지 않는다. 다음 작업은 기존대로05-3. 해파리의 군무다.

## 05-2. 회전 중심 유영으로 움직임 방식 개선(2026-12-17)

- 수정 파일: js/main.js, css/main.css, AGENTS.md, PROGRESS.md. 기존 PNG·초기 크기/구도·HTML·체험 UI·진입/종료/스크롤 복원·VR 메인 포커스 수정을 유지했다. 큰 평행 이동 방식은 폐기하고 뒤쪽 몸통을 축으로 하는 회전+작은 대각선 이동으로 변경했다. 메시/3D/영상/새 에셋·라이브러리를 추가하지 않았다. Commit·Push 없음.
- 원본vr_02_2.png1908×824의 투명 영역과 실제 몸통 위치를 다시 확인했다. 회전축은 **32% 60%**, 원본 약610.56×494.4px의 뒤쪽 몸통이다.1366×768 렌더링에서 계산transform-origin은359.53×291.12px로 확인했다. 중립 상태의크기/위치는 바꾸지 않았으며 머리는 회전축에서 멀리, 뒤쪽 몸통은 가까이 있어 머리의 원호 이동이 상대적으로 크게 나타난다.
- 최대 회전은 **±5도**다. 목표각은clamp(마우스Y-마우스X×0.45,-1,1)×5로 상하 입력을 중심으로 좌우 입력을 혼합한다. 오른쪽 위에서 머리가 올라가고 왼쪽 아래에서 내려오도록 했다. 회전은 마우스 입력만 따라가며 시간 기반 자동 왕복 회전은 추가하지 않았다.
- 평행 이동은viewport X±2%/Y±2%로 줄였다. 회전/이동의60fps lerp는각0.12이며1-(1-a)^(delta×60)으로 프레임 시간을 보정한다. 기본 유영은별도sin 기반상하±5px/5.5초 주기로 줄였고, 회전·마우스 이동·기본 유영을 독립 변수로 유지한다. 대각선 반전에도 관성을 유지하면서 이전처럼 이미지 전체가 크게 미끄러지는 이동을 줄였다.
- 배경은 마우스 반대 방향X±12px/Y±8px·60fps lerp0.10으로 줄였다. 이동 여유도36px→18px(최대이동12px+안전여유6px)로 줄여 불필요한 확대를 낮췄다. 원본 배경과 분리된 고래 레이어를 계속 사용하며 UI는 움직이는 프레임 밖에 고정했다.
- 회전 시 투명한 이미지 사각형을 피사체 잘림으로 오인하지 않도록, 기존PNG를 읽어alpha>=32의 실제 윤곽을 둘러싸는47개 점을 계산했다. 이 점들은 경계 검사에만 사용하고 이미지를 다시 그리거나 변형하지 않는다. 확대/회전 후 윤곽에12px 여백과 기본 유영±5px을 확보하며 평행 이동은계속±2% 안에 제한한다. 이 범위로 보호할 수 없는 낮은 화면/확대 상태에서는10회 이분 탐색으로 회전각을 안전 범위까지 줄인다. 크게 위치를 보정하거나 고래 크기를 줄이는 방식은 사용하지 않는다.

### 검증 결과

- 실제1366×768 브라우저에서 첫 진입 중립transform의회전0도와 작은 기본 유영을 확인했다. 오른쪽위 포인터에서matrix의sin값-0.0871557/cos값0.996195(약-5도), 평행 이동X+23.08px/Y약-15.46px을 확인했다. 왼쪽아래에서는약+5도/X-23.08px/Y약+10.94px이었다. Y에는기본 유영이 합산된 관측값이다. 두 상태의 실제 캡처에서 머리가 대각선으로 오르내리고 뒤쪽 몸통은 상대적으로 작게 움직이는 것을 확인했다.
- 같은 입력에서 배경은X약-10.14/Y+5.5px 및X+10.14/Y-5.5px로 고래의 작은 이동과 반대로 움직였다. 배경rect가 항상viewport를 덮었으며 UI rect는x914.91/y45.5/width377.11/height41px로 동일했다. 포인터를 중앙에 멈추면 회전/평행 이동은0으로 수렴하고 Y기본 유영만약-3.24px 등으로 남는 것을 확인했다. 자동 반복 회전은 없다.
- 실제1920×900에서 상단 포인터 회전과 기존 휠 확대를 함께 확인했다. 확대 중 회전이 약-4.21도로 제한되는 관측값이 있었고 배경 빈 공간은 없었다.1920px의 화면 우측 전체 정밀 시각 비교는 호스트 캡처 폭 제한이 남으며,1366px 전체 캡처와 수치/윤곽 경계 모의 검사로 보완했다.
- 실제startWhale 함수/설정을 Node VM에서 실행해1920×1080·1920×900·1440×800·1366×768의기본/1.08배 확대 상태에서6방향 입력을 각각120프레임 검사했다. 실제 윤곽점의12px 경계·회전±5도·평행 이동X/Y각±2%(Y는기본 유영5px 별도)를 모두 통과했다. reduced motion에서rAF취소, 종료 후rAF0개도 확인했다.30/60/120fps의1초 응답 차이는0.001 미만이었다.1366px 모의1초 결과X약27.31px/회전약-4.998도였다. 실제 프레임률별 성능/지연을 계측한 것은 아니다.
- ESC 종료 후scrollY6065/stageTop80px 및 고래 포커스로 정확히 복귀했다. frame/whale style이null로 정리됐고 사각outline은none을 유지했다. 콘솔error/warn 없음. 임시viewport 복원. 기존 음원 미연결·전체화면 API 검증 제한은 이전 기록과 같다.
- 다음 작업은 기존대로05-3. 해파리의 군무이며 이번에는 진행하지 않았다.

## 05-2. 고래 움직임 강화 및 VR 사각 포커스 수정(2026-12-17)

- 수정 파일: js/main.js, css/main.css, AGENTS.md, PROGRESS.md. 고래 모션과 VR 대상 포커스에만 적용했다. HTML·이미지/SVG 원본·고래 초기 크기/위치·체험 UI·기존 진입/종료 및 복원 구조는 유지했다. Commit·Push 없음. 아래 최초05-2 기록의 작은 반대 방향 고래 이동과12초 유영은 이번 값으로 대체한다.
- 고래는 마우스와 **같은 방향**으로 이동한다. 목표 범위는 viewport 너비±10%·높이±8%이며 60fps lerp0.15를1-(1-0.15)^(delta×60)으로 보정한다. 이전 X±18/Y±12px·시정수1.2초보다 이동과 반전 반응을 강화했다. 기본 유영은sin 기반상하±12px·5초 주기로 변경했다. 마우스 목표 이동과 기본 유영은 분리해 합산하며 정지한 포인터에서도 유영을 유지한다.
- 배경은 마우스/고래의 목표와 반대로 X±30px/Y±20px,60fps lerp0.10으로 움직인다. 배경의 기존14px 여유를36px(최대이동30px+안전여유6px)로 바꿔 빈 공간을 막았다. 고래 원본 비율/회전/반전/초기 구도는 변경하지 않았으며 UI는 움직이는 프레임 밖에 고정했다. 배경에는 이동 여유를 위한 최소 확대만 적용한다.
- whaleMotion 객체에 viewportRangeX/Y, whaleLerp, backgroundRangeX/Y, backgroundLerp, backgroundPadding, bobAmplitude/Period, edgeMargin을 모았다. viewport 변경 시 이동 전 고래anchor의 기준 좌표를 다시 측정하며, 부모 확대 배율을 제거/재적용해 휠 확대 중에도 같은 화면 기준으로 보호한다. resize 리스너도 기존AbortController로 해제한다.
- 목표±10%/±8%보다 피사체 보호를 우선하는 가장자리 제한이 있다. 고래가 이미 화면 오른쪽에 치우친 초기 구도이므로 오른쪽으로 전체10%를 이동하면 머리가 잘릴 수 있다. 실제 이동은 고래 이미지 사각 영역이 화면 안쪽12px을 유지하도록 제한하며, Y는 기본 유영±12px 여유도 미리 확보한다. 따라서1366×768의 초기1배 상태에서는 X가 대략-126.6~+91.8px로 제한될 수 있다. 고래를 줄이거나 초기 위치를 바꾸지 않았다. 제한점 사이에서는 관성 보간으로 이동하며 기본 유영을 경계에서 잘라 끊지 않는다.
- 사각 테두리 원인: 수정 전 실제 사람 클릭에서 :focus=true/:focus-visible=false 상태에도 브라우저 UA의 **outline:5px auto rgb(16,16,16)**가 적용됐다. border는0px none,box-shadow는none이므로 원인은 SVG의 기본 :focus outline이었다. 기존 CSS는 :focus-visible만 제거해 포인터 포커스의outline을 막지 못했다.
- .vr-targets .vr-creature:focus에만 outline:none/border:0/box-shadow:none을 적용하고 :focus:not(:focus-visible)을 명시했다. 키보드용 is-highlighted:focus-visible의Soft Glow opacity0.75는 유지했다. 다른 섹션/버튼/전역 포커스 스타일은 변경하지 않았다. 실제 클릭 후 계산outline은3px none(그려지지 않음),border0px none,shadow none이었다. outline-width의 기본 계산값3px만 남아도 outline-style:none이므로 테두리는 표시되지 않는다.

### 검증 결과

- 실제1366×768 브라우저에서 왼쪽 이동 시 고래X약-101.04px/배경X+19.07px, 오른쪽 반전 직후 고래X+67.12px/배경X-12.16px를 확인했다. 빠른 좌우 왕복4회와 상하 대각선4방향에서도 점진적으로 반응하며 배경rect가 화면 전체를 덮었다. 휠 확대 중에도 고래right1354px로 화면우측12px을 보호하는 관측값을 확인했다. 최댓값/주기는 설정값이며 반전 지연을 밀리초 단위로 계측하지는 않았다.
- 여러 방향에서 상단UI rect가 동일하게x914.91/y45.5/width377.11/height41px로 유지돼 UI가 따라 움직이지 않았다. 체험 중scrollY6281 유지, 마우스 종료 후에도6281 및 고래 포커스 복원·frame style정리 확인. 재진입→ESC 종료 후에도6281과 동일한 정리 상태를 확인했다. 콘솔error/warn 없음.
- 사람/해파리/물고기의 실제 클릭과 고래 체험 복귀 후 포커스에서 사각outline이 없음을 확인했다. Tab/Shift+Tab으로 사람→고래→해파리→물고기 모두 :focus-visible=true 및Soft Glow 활성 상태를 확인했다. 마우스로 종료해 복귀한 고래는 :focus-visible=false,ESC로 복귀한 고래는true였으며 두 경우 모두 사각outline은none이었다.
- 실제startWhale 함수와 설정을 Node VM에서 실행해30/60/120fps의1초 응답을 비교했다. 위치 차이0.001px 미만으로 통과했으며1366px에서1초 후X약91.81px/유영Y11.41px이었다.1920×1080·1920×900·1440×800·1366×768의4개 초기 배치에서 대각선4방향의 이동 부호/12px 경계, reduced motion 취소 및 stop 후rAF0개를 모의 검사했다. 이번 실제 브라우저 시각/동작 검증은1366×768이며 다른 크기에서 강화된 모션 전체를 재촬영하지는 않았다. 실제OS reduced motion 설정 전환 및 실시간프레임률별 성능 계측은 미실시다.
- 기존 UI/진입/종료·VR 메인 실루엣/호버는 유지했다. 다음 작업은 기존대로05-3. 해파리의 군무이며 이번에는 진행하지 않았다.

## 05-2. 고래와의 유영 구현 및 검증(2026-12-17)

- 수정 파일: index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md. 기존05-1 VR 메인과 다른 섹션은 초기화하지 않고 유지했다. 기존 HTML 전체 뒤에 체험dialog를 추가하고 CSS/JS에05-2 전용 블록을 추가했다. 시작 시 보관한 소스와 비교해 기존 HTML·CSS·JS 전체가 동일한 것을 확인했다. common.css/common.js/reset.css·원본 이미지/SVG·시안 변경, 외부 라이브러리·별도 페이지 생성, Commit·Push 없음.
- 시안04-2와 vr_ui.svg를 실제 확인했다. vr_02.png1671×941(RGB)는 구도·색감 참고용으로만 사용했다. 실제 화면은 vr_02_1.png1670×941(RGB 배경)와 vr_02_2.png1908×824(RGBA 고래)를 분리했다. 고래 이미지의 모서리alpha0·몸체 표본alpha253을 확인했다. 기존 누끼의 가장자리/투명도를 수정하지 않았다.
- VR 공통 진입/종료: vr:request의whale을 experiences 등록 항목으로 연결한다. loading/opening/active/closing/idle 상태와 요청 세대로 중복 진입 및 로딩 중ESC 취소를 관리한다. 해파리/생태계는 등록하지 않아 아직 체험을 열지 않는다. 사람 소개 영상도 기존 요청 이벤트만 유지한다.
- 네이티브 dialog.showModal()을 사용해 일반 페이지 위의 모달 최상위 레이어에 표시한다. 전체 viewport100vw×100vh를 사용하며 헤더80px을 차감하지 않는다. 배경 페이지 접근성/포커스는 네이티브 모달로 제한한다. 기본400ms ease-in-out Fade In/Out이며, 진입 전 이미지decode를 기다려 빈 화면을 방지한다. 종료 Fade 동안 마지막 프레임을 유지하고 모션을 즉시 중단한다. 초기 구현에서 종료 시 크기 스타일을 너무 빨리 지우던 부분을 점검해 닫힌 후 초기화하도록 수정했다.
- 진입 직전scrollX/Y와 고래 트리거를 저장한다. 루트overflow:hidden으로 배경을 잠그고 스크롤바 폭15px은 배경body padding에만 보정한다. 초기scrollbar-gutter 방식이 모달 폭까지15px 줄이는 문제를 재현해 제거했다. 종료 후 루트 상태·여백을 해제하고 저장 위치 및 preventScroll 포커스를 복원한다. 크기 변경 시 기존 섹션의 예약된rAF 갱신/스크롤 앵커링으로 복원 위치가 달라지지 않도록 체험/복원 중overflow-anchor:none 및2프레임 후 최종 위치 복원을 적용했다.
- 배경/고래는 원본1670:941 기준의 하나의CSS cover 프레임을 공유한다. JavaScript resize에 의존하던 초기 방식을 제거하고 width:max(100vw,100vh×1670/941)·aspect-ratio로 즉시 크기를 맞춘다. 배경은14px overscan만 적용하며 이동 범위에서 이미지 바깥이 노출되지 않는다. 고래는left10.15%/top16.8%/width82.25%로 참고 이미지의 위치를 맞추고1908:824 비율을 유지한다. 추가 상하단 그라데이션·블러·색상 필터·이미지 반전/회전 없음. viewport 비율에 따른 배경의cover 크롭은 남는다.
- 모션은 단일requestAnimationFrame에서 경과 시간으로 계산한다. 배경의 카메라 이동은X±8/Y±6px·시정수0.7초, 고래는X±18/Y±12px·시정수1.2초다. 마우스를 즉시 따라가지 않고 지수 보간하며, 고래는 정지한 마우스에서도sin 기반12초 주기·상하±8px 유영을 유지한다. delta는최대64ms로 제한해 긴 정지 후 점프를 막는다. 탭 비활성에서는rAF를 취소하고 복귀 시 시간을 다시 잡는다.
- 시안 도움말의 확대/축소에 맞춰 휠 확대를1~1.08배로 제한했다. deltaY당0.0004를 목표 배율에 반영하고 시정수0.9초로 보간한다. 체험viewport 안의휠만 처리하며 배경 페이지는 이동하지 않는다. 모션감소 설정에서는 확대·유영·시점 이동을 정지하고 페이드는0ms다.
- UI: 메탈릭 로고150px·체험명20px, 상단우측26px 전체화면/종료 아이콘 및32px 음소거 아이콘, 하단중앙 마우스 안내20px, 우측하단232×174px 도움말을 적용했다. vr_ui.svg의 경로를 버튼/안내용 인라인SVG로 옮겨 사용했으며 원본파일은 유지했다. 도움말/중앙 안내는 첫 실제 마우스 이동 또는휠 조작 뒤400ms Fade로 숨기고 매번 재진입 시 다시 표시한다. 음원이 없어 음소거는aria-disabled 및 ‘음원 에셋 미연결’ 설명을 사용한다. 음원 추가/실제 음소거 연결은 미완성이다.
- 전체화면 버튼은requestFullscreen/exitFullscreen·aria-pressed·현재 상태 문구를 연결했다. 체험이 소유한 전체화면은 종료 시 해제하며, 브라우저ESC로 전체화면이 해제되면 체험도 종료하는 구조다. 검증 브라우저는 실제requestFullscreen 요청을 거절해 이 성공 경로/전체화면ESC의 실제 검증은 미완료다. 거절 시 팝업 없이 모달 전체viewport를 유지하고 버튼title로 불가 상태를 설명한다.

### 실제 브라우저 검증 결과

- 실제 고래 좌표 클릭으로 진입했다. 모달 접근성 트리에 일반 헤더/TOP/다른 섹션이 제외되고, 체험 화면에서도 노출되지 않음을1366×768 캡처로 확인했다. 첫 진입에서opacity0 상태와 이후opacity1을 확인했다.400ms 전환과 타이머는 코드/계산스타일 기준이며 정확한 시간 경계를 프레임 단위로 계측하지는 않았다.
- 1920×1080,1920×900,1440×800,1366×768에서 dialog 크기가 각각 실제viewport와 같았다. 네 크기 모두 배경rect가 viewport 네 변을 덮고 상단제어UI가 화면 안에 들어왔다. 최종CSS 프레임은 크기를 연속 변경해도 빈 공간이 없었다. 고래 이미지rect는1920×900에서 약x195~1774/y97~779,1366×768에서x139~1262/y134~619로 주요 피사체가 화면 안에 있었다. 최초 전체 구도는1366px 캡처로 시각 확인했으며1920px 우측 전체의 정밀 시각 비교는 호스트 캡처 폭 제한이 남는다.
- 마우스 이동 직후와 이후 배경/고래transform이 점진적으로 달라지고, 별도 마우스 입력 없이 고래Y transform이 바뀌는 것을 확인했다. 안내opacity1→0 확인. 휠 입력 후 배율이 약1.054로 보간되는 것과 배경scrollY가 유지되는 것을 확인했다. 이동 최대값/12초 주기는 코드 수치이며 전체 주기의 프레임별 파형을 계측하지 않았다.
- 최종 검증에서 진입 전scrollY5990/stageTop80px/메인폭1351px이었다. 체험 중 네 viewport로 변경한 뒤 종료 버튼으로 닫아도scrollY5990/stageTop80px/메인폭1351px로 복원됐다. 바로 재진입→ESC 종료 후에도scrollY5990으로 동일했다. 이전 단계의 실제 클릭/ESC 복귀에서도scrollY6065가 유지됐다. 종료 후 루트 잠금/복원class와 프레임·배경·고래의인라인style이 모두 정리된 것을 확인했다.
- 체험 이벤트는AbortController로 일괄 해제하고rAF를 취소한다. 닫힌 후 스타일이 다시 생성되지 않는 것을 실제 브라우저에서 확인했다. 공통 이벤트는 한 번만 등록한다. 실제OS reduced motion 전환·탭 비활성화의 장시간 복귀·오디오 재생·허용된 브라우저의전체화면 성공 경로는 미검증이다. 검증 중콘솔error/warn 없음. 임시viewport는 복원했다.
- 다음 작업: **05-3. 해파리의 군무**. 고래 외 체험과 사람 소개 영상은 이번 작업에서 구현하지 않았다.

## 05-1. VR 메인 이미지 풀 너비 복원(2026-12-17)

- 수정 파일: index.html, css/main.css, AGENTS.md, PROGRESS.md. 중앙 축소 배치·좌우 흐린 배경을 제거하고 **전체 너비100% 우선**으로 수정했다. 이전 기록의 전체 구도 우선/좌우 블러 연결/24px 마스크는 폐기된 구현이다. AGENTS.md14번도 최신 지침으로 정정했다. Commit·Push 없음.
- .vr-ambience HTML/CSS를 삭제했다. 별도 배경 이미지·blur32px·복제 레이어가 없으며, 이미지와SVG의 좌우 mask-image도 제거했다. 기존 Soft Glow용 Gaussian Blur10은 인터랙션 효과이므로 유지했다.
- .vr-scene은 left0/width100%/aspect-ratio1670:942다. min() 너비 제한·중앙 가로 이동을 제거했다. 배경과SVG는 같은 부모의100% 크기 및 원본viewBox를 공유하므로 원본 비율을 변형하지 않고 좌표도 함께 확대·이동한다. SVG path를 개별 오프셋으로 보정하지 않았다.
- --vr-image-align:30%를 top과 translateY에 공유해 초과 높이의30%를 위쪽,70%를 아래쪽에서 자른다. 고래 머리가 헤더 아래에 남고, 사람의 얼굴/VR 기기·해파리 몸체·물고기 떼가 표시되도록 조정했다. 전체 너비와 원본 비율을 우선하므로 낮은viewport에서는 원본 전체 높이 표시가 불가능하다. 특히1920×900에서는 추가 크롭이 위 약76.36px/아래178.18px이다. 인물 어깨 아래 및 긴 촉수 일부는 잘리며, 원본 자체의 가장자리 잘림도 남는다. 이를 블러 배경·축소·비율 변형으로 대체하지 않았다.
- 상하단200px 그라데이션, Background 변수, pointer-events:none, 안내문 하단105px, 헤더80px·viewport 이미지 영역·Sticky 추가300px·앞뒤gap250px을 유지했다. 사람/고래/해파리/물고기의 실루엣·Glow·클릭 이벤트와 소개 영상/3개 체험 분기도 그대로다. 소개 영상 및 개별 체험은 이전과 같이 이벤트 준비 상태다.

| 실제 viewport | 이미지/SVG 너비×높이 | stage / 트랙 높이 | 추가 상단 / 하단 크롭 |
|---|---:|---:|---:|
| 1920×1080 | 1905×1074.55px | 1000 / 1300px | 약22.36 / 52.18px |
| 1920×900 | 1905×1074.55px | 820 / 1120px | 약76.36 / 178.18px |
| 1440×800 | 1425×803.80px | 720 / 1020px | 약25.14 / 58.66px |
| 1366×768 | 1351×762.05px | 688 / 988px | 약22.22 / 51.82px |

- 실제 브라우저 네 크기에서 이미지/SVG left0·right=스크롤바 제외 전체 콘텐츠 폭, 동일 bounding box, Sticky top80px 및 가로scrollWidth=clientWidth를 확인했다. 안내문 bottom은975/795/695/663px로 유지했다. 각viewport에서 사람/고래/해파리/물고기 기준점(원본450,550/1100,300/784,690/324,217)에 실제 포인터를 옮겨 활성 대상이 각각 하나씩 일치하는 것을 확인했다.
- 1366×768 전체 화면에서 풀 너비 구도와 좌우 블러/페이드가 없음을 시각 확인했다. Sticky 중4개 대상의 실제 클릭 전후scrollY6065·URL이 동일했다.1920px 화면의 우측 전체 정밀 시각 비교는 호스트 캡처 폭 제한으로 미완료이며 해당 크기는 좌표·크롭 수치·호버 동작으로 확인했다. 모든 미세 실루엣을 픽셀 단위로 재비교한 것은 아니다.
- 상하단 그라데이션과 안내문 CSS, main.js 전체, 공통 CSS/JS·reset.css 및 VR 이외 HTML/CSS가 작업 시작 시 보관한 소스와 동일함을 확인했다. 개별 이벤트를 다시 구현하지 않았다. 콘솔error/warn 없음. 임시viewport 복원. JS 문법·git diff --check 확인. 기존 다른 섹션·공통 기능·원본 에셋은 유지했다.
- 이번 작업은05-1 배치 수정이며 개별 체험은 시작하지 않았다. 다음 구현은05-2. 고래와의 유영이다.

## 05-1. VR 메인 화면 수정 — 구도·그라데이션·Soft Glow(2026-12-17)

- 이번 작업은 **05-1 수정 단계**다. 수정 파일은 index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md다. 개별 체험·실제 영상 재생 UI는 구현하지 않았다. Commit·Push 없음. 아래 최초05-1 기록의 cover 크롭·선명한 외곽선/점선·3개 대상 규칙은 이번 수정으로 대체한다.
- 원본 images/vr_01.png(1670×942)와04-1 시안을 다시 비교했다. 기존 .vr-scene의 max(전체 너비, 이미지 높이에 필요한 너비) 방식은 cover와 같아 세로 초과분을 잘랐다. 특히1920×900의 콘텐츠 폭1905px에서는 원본 비율 이미지 높이가1074.55px로 이미지 영역820px보다254.55px 커졌으며, 상단25% 정렬로 하단 약190.91px이 추가로 잘리는 것이 원인이었다.
- 본 이미지/선택 SVG의 공통 레이어를 min(전체 너비, 이미지 높이×1670/942)·원본aspect-ratio·중앙 정렬로 바꿨다. 크롭 없이 원본 구도를 표시하며 이미지와 SVG의viewBox0 0 1670 942·좌표 배율/이동은 동일하다. viewport 높이·원본 비율·본 이미지의 전체 너비 채우기는 동시에 충족할 수 없어 **본 이미지 전체 구도를 우선**했다. 전체 너비의stage는 유지하고, 생기는 좌우 여유에는 같은vr_01.png의cover 배경을blur32px·opacity0.55·inset-40px로 연결했다. 본 이미지/SVG의 좌우24px만 투명→불투명 마스크로 연결해 선명한 세로 경계를 줄였다. 이는 단순한 빈 띠나 이미지 비율 변형이 아니며, 시안과 달리 낮은viewport에서 좌우에 흐린 배경 연결 영역이 생기는 절충이다.
- 본 이미지는 색상/밝기 필터와 호버 확대/이동이 없다. 본 이미지의 네 모서리는 같은 비율 레이어 안에 들어오며, 원본 자체의 우측 해파리·하단 인물/촉수 잘림은 복원하지 않는다. 좌우24px 연결부와 상하단 그라데이션에는 의도적인 페이드가 있다.
- .vr-stage::after에 var(--color-background)→transparent 상단200px, transparent→var(--color-background) 하단200px 그라데이션을 추가했다. 두 그라데이션이 겹치지 않는 중앙부에는 추가 오버레이가 없다. 그라데이션·흐린 배경·이미지는pointer-events:none이고 안내문은 그 위 레이어다. 원본 화면과 페이지 배경의 상하단 경계가 자연스럽게 이어지는 것을1366/1440px 캡처에서 확인했다.
- 사람의 머리·VR 기기·얼굴·목·어깨를 따른 닫힌path를 추가했다. 총4개 대상은 소개 영상/고래/해파리/물고기이며 모두SVG 실루엣 내부만pointer-events:fill로 선택된다. 대상만pointer, 일반 배경은default다. 고래 하단·지느러미의 꺾인 외곽 경로도 부드러운 곡선으로 보정했다. 인물과 생물의 실제 배치는 이동하지 않았다. 사진의 미세 머리카락·모든 촉수까지 픽셀 단위로 추출한 마스크는 아니며 수작업 실루엣이다.
- 기존 직접 보이는stroke·점선·drop-shadow를 제거했다. 실루엣path의투명fill/12px stroke를 **feGaussianBlur stdDeviation10 결과만**으로 렌더링하며SourceGraphic을 다시 합성하지 않는다. 선명한stroke는 화면에 출력되지 않는다. 필터영역-20%/140%, sRGB, 호버opacity0→0.5·키보드포커스0.75, 전환300ms, reduced motion0ms다. 기본색은Primary이며 해파리만 원본 보랏빛을 참고한#A9A1E5를 사용한다. 기본상태는opacity0으로 원본만 표시한다. 대상 하나만 활성화하며 이전대상의300ms Fade Out은 정상적으로 끝난다. 외곽선 효과가 두껍게 보였던 초기16px/blur6/opacity0.7은 시각 점검 후 폐기했다.
- 사람 클릭/Enter/Space는 **vr:intro-request**, detail.content="intro-video"로 구분했다. 기존 생물은vr:request의detail.experience="whale"/"jellyfish"/"ecosystem"을 유지한다. 이미지 폴더의 영상은 심해 생태계용vr_04.mp4뿐이며 소개 영상으로 사용하지 않았다. 소개 영상 에셋과 수신/재생 로직이 없어 **영상 연결은 이벤트 준비 상태**다. 세 개별 체험 진입도 계속미완성이며 임의 영상·팝업·URL을 만들지 않았다.
- AGENTS.md의14번에 선 형태 지침 폐기와Soft Glow,4개 대상/소개 영상 분리, 구도 보존 및 가장자리 연결·상하단200px 기준을 기록했다.

### 실제 브라우저 검증

| 실제 viewport | stage 높이 / 트랙 높이 | 본 이미지·SVG 크기 | 좌우 배경 연결 폭(각각) | Sticky top / 안내문 bottom |
|---|---:|---:|---:|---:|
| 1920×1080 | 1000 / 1300px | 약1772.81×999.98px | 약66.09px | 80 / 975px |
| 1920×900 | 820 / 1120px | 약1453.70×819.98px | 약225.65px | 80 / 795px |
| 1440×800 | 720 / 1020px | 약1276.42×719.98px | 약74.29px | 80 / 695px |
| 1366×768 | 688 / 988px | 약1219.69×687.98px | 약65.66px | 80 / 663px |

- 네 실제viewport에서 배경/선택SVG의 크기와 위치 일치, 본 이미지 비율 유지 및 추가 크롭 없음,4개 대상의 실제 포인터 호버 분기, 가로scrollWidth=clientWidth를 확인했다.1920px은1905px,1440px은1425px,1366px은1351px의 스크롤바 제외 콘텐츠 폭을 기준으로 측정했다. 상하단200px·Background변수·pointer-events:none의 계산스타일도 확인했다. 안내문은하단105px을 유지하며 화면 안에 들어간다.
- 1366×768 Sticky 중 사람/고래/해파리/물고기 실제 좌표 클릭 전후scrollY6140·stageTop80px·URL이 동일했다. 포인터가 빈 물 영역으로 나가면 활성대상이없고 기본cursor가default인 것을 확인했다. 네 크기의 호버는 원본기준(450,550)/(1100,300)/(1284,610)/(324,217)을 각 레이어 배율과 이동에 맞춰 실제 포인터 좌표로 변환해 확인했다.
- 1366/1440px 화면에서 전체 구도와 Soft Glow를 시각 확인했다.1920px 캡처는 호스트 표시 폭에 잘려 오른쪽 전체의 정밀 시각 비교가 제한된다. 해당 크기는 이미지/SVG bounding box·원본 비율·선택 동작으로 보완했으며 모든 세부 윤곽의 픽셀 단위 정확성을 검증한 것으로 단정하지 않는다. 원본 중앙 무필터/그라데이션 투명구간은 CSS로 확인했으며 색상계를 이용한 픽셀 밝기 측정은 하지 않았다.
- 1440×800에서 소개 영상 Enter→Space 입력과 Tab으로 고래→해파리→물고기 순서를 실제 확인했다. 소개 영상 입력 전후 scrollY6271 유지, 이미지 내부 scrollTop0 확인. 일반 하향 스크롤 후 stageBottom=trackBottom61.53125px로 함께 이탈했고, 상향 복귀 후 top80px/bottom800px/트랙1020px을 유지했다. 앞뒤 gap250px·헤더80px·기존 Sticky 추가300px 유지. 수치는 해당 검증 위치의 관측값이며 전이 시간/경계를 프레임 단위로 측정하지 않았다.
- Node VM에서4개 대상 각각 클릭/Enter/Space의12개 요청, 소개 영상 전용 이벤트와3개 체험 분리, 키 반복 방지, 호버/포커스 단일 활성·포인터 입력 후 포커스 잔류 정리, reduced motion0ms를 검사해 통과했다. JS 문법·고유ID·상대경로 에셋·이전 선 효과 제거·git diff --check 통과. 실제 OS reduced motion 설정 전환/스크린리더 음성은 미검증이다. 콘솔error/warn 없음. 임시 viewport는 복원했다.
- 회귀 비교: 작업 시작 시 메모리에 보관한 소스와 비교해 common.css/common.js/reset.css 및 VR 이외 모든HTML·CSS·JS가 동일했다. 기존 Main Visual·About·Exhibition·Header·Footer·TOP 코드는 유지했다. 기존1366px 헤더 글자 겹침은 이번 범위에서 변경하지 않았다.
- 남은 작업: 소개 영상 에셋 제공·실제 재생 연결, 개별3개 체험, 최종 웹폰트/정밀 시안 및 미세 실루엣 확인. 이번 단계는05-1 수정이며 다음 구현은 기존대로05-2. 고래와의 유영이다.

## 05-1. VR 메인 화면 구현 및 검증(2026-12-17)

- 이번 수정 파일: index.html, css/main.css, js/main.js, PROGRESS.md. 기존 Main Page의 #vr-experience 빈 섹션을 채웠으며 별도 페이지·라이브러리·개별 체험 화면은 만들지 않았다. 기존 사용자 변경은 유지했다. common.css/common.js/reset.css, Main Visual·About·Exhibition 구현, Header·Footer·TOP 및 원본 이미지/SVG/시안은 변경하지 않았다. AGENTS.md에는 기존 규칙을 반복 추가하지 않았다. Commit·Push 없음.
- 시안04-1(1920×1900)을 메인 선택 화면, 04-2(1920×1962)·04-3(1920×1900)·04-4(1920×1995)를 개별 체험 화면으로 구분해 확인했다. 메인에는 좌측 체험명·로고·전체화면/음소거/종료/도움말 UI가 없어 추가하지 않았다. 문구는 ‘심연 속으로, 현실을 넘어’, ‘눈앞에 펼쳐지는 신비로운 심해의 세계. / 새로운 시선으로 심연을 탐험해 보세요.’, ‘이미지 속 대상을 선택하여 VR 체험을 시작해 보세요.’로 판독했다. 판독 불가 문구 없음.
- 실제 사용 에셋은 images/vr_01.png(1670×942, RGB·투명 배경 없음) 한 개다. 별도 누끼 합성·필터·오버레이·추가 그라데이션을 적용하지 않았다. vr_02.png1671×941, vr_02_1.png1670×941, vr_02_2.png1908×824, vr_03.png1672×941, vr_03_1.png1671×941, vr_03_2.png1671×941, vr_04.png1672×941 크기를 확인했다. _02_2/_03_2는 RGBA 채널을 가진 개별 체험용 에셋이며 나머지 PNG는 RGB다. vr_04.mp4의 영상 트랙은1920×1080이다. 이 개별 체험 에셋들은 이번 메인에 연결하지 않았다.
- svg/vr_ui.svg는 viewBox0 0 1920 1080, logo/experience-title/top-controls(fullscreen/mute/vr-exit)/bottom-guide/help-panel 그룹으로 구성된 개별 체험용 UI다. 생물 윤곽은 포함하지 않아 그대로 삽입하지 않았다. 메인 안내 문구는 HTML로 작성했다.
- 영문 라벨48px·700·공통 display 서체를 요청대로 적용했다. 시안의 작은 라벨보다 커지는 차이는 요청한48px을 우선한 결과다. 장식선30px·좌우간격20px, 한글 제목36px, 설명22px, 라벨→제목80px·제목→설명54px·소개문→이미지320px을 적용했다. 웹폰트는 기존과 같이 미연결 fallback이며 정밀 서체 비교는 후속 확인 대상이다.
- .vr-track 높이는 var(--immersive-height)+var(--vr-scroll-distance), 추가 거리는300px이다. 소개문은 일반 흐름, .vr-stage만 sticky/top: var(--header-height)(80px)이며 이미지 높이는100vh-80px다. 기존 site-main gap으로 Exhibition→VR 및 VR→Deep Archive 모두250px을 유지했다. 휠 차단·scroll-snap·자동 스크롤 제어 없음.
- 배경과 SVG를 .vr-scene 하나에 넣고 원본1670:942 비율로 cover 크기를 공유한다. viewBox0 0 1670 942, 원본 대비 배율·이동·크롭이 항상 동일하다. 세로 초과분의25%를 위에서 자르는 배치로1920×900에서도 고래 머리·해파리 몸체를 보호했다. 원본 가장자리의 생물 잘림과 viewport 비율에 따른 주변/긴 촉수 크롭은 남는다. 이미지 확대 애니메이션·비율 변형 없음.
- 생물 영역은 인라인 SVG로 작성했다. 고래는 몸통·지느러미 외곽 path, 해파리는4개 몸체와 주요 촉수 곡선, 물고기는 개체별 위치·크기·각도의31개 벡터 윤곽이다. 물고기 사이 빈 물 영역과 생물 그룹 외접 사각형은 클릭되지 않는다. 수작업 근사 윤곽이며 사진의 모든 미세 촉수/개체를 픽셀 단위로 추출한 마스크는 아니다. 후속 시각 검토 시 세부 윤곽을 조정할 수 있다.
- 평상시 윤곽/발광은 투명하다. 포인터 또는 키보드 포커스 대상 하나에 Primary 윤곽과4px의 은은한 drop-shadow를300ms로 표시한다. 생물만 pointer, 일반 배경은 default다. 키보드 포커스는 굵은 점선 윤곽으로 구분하며 Tab 순서 고래→해파리→생태계, Enter·Space를 지원한다. reduced motion은0ms다. 키보드 포커스가 유지된 경우 포인터가 배경으로 나가도 해당 포커스 표시는 유지한다.
- 브라우저에서 SVG 포커스가 overflow:hidden 이미지 컨테이너의 내부 scrollTop을 바꾸는 문제를 재현했다. overflow:clip으로 수정해 이미지·안내문이 내부 스크롤되지 않고 scrollTop0을 유지하는 것을 확인했다.
- 클릭은 섹션에서 vr:request CustomEvent를 발생시키며 detail.experience의 whale/jellyfish/ecosystem으로 기능을 구분한다. 아직 이벤트를 수신해 실제 체험을 여는 구현은 없다. URL·레이아웃·스크롤·포커스를 임의 변경하거나 임시 팝업을 표시하지 않는다. 개별 VR 체험 진입은 **미완성**이며05-2~05-4에서 연결한다.

### 실제 브라우저 확인 범위

| 실제 viewport | 이미지 높이 | 트랙 높이 | Sticky top | 고정 상태 안내문 bottom |
|---|---:|---:|---:|---:|
| 1920×1080 | 1000px | 1300px | 80px | 975px |
| 1920×900 | 820px | 1120px | 80px | 795px |
| 1440×800 | 720px | 1020px | 80px | 695px |
| 1366×768 | 688px | 988px | 80px | 663px |

- 네 viewport에서 앞뒤 gap250px, 가로scrollWidth=clientWidth(1905/1905/1425/1351px), 안내문 하단105px, 내부scrollTop0을 확인했다. 이미지와 SVG의 bounding box가 동일함을 확인했다. 1366×768 화면 전체와1920px 화면의 노출 가능한 캡처에서 생물 배치를 시각 확인했다. 브라우저 캡처가 호스트 표시 폭으로 잘리는1920px 화면의 우측 전체 정밀 비교는 제한되며, 해당 크기는 DOM 좌표·원본 비율 및 선택 동작으로 보완했다.
- 1366×768 Sticky 중 실제 좌표로 고래(900,320)·해파리(1215,620)·물고기(262,237)를 호버해 현재 대상 하나만 활성화되는 것을 확인했다. 각 좌표 클릭 전후scrollY6166·이미지top80px·URL이 동일했다. 네 크기의 공유 레이어 좌표와 각 크기 고정top80px을 확인했으며 모든 윤곽 전체를 네 크기에서 각각 픽셀 단위 비교한 것은 아니다.
- 실제 일반 스크롤로 고정 구간을 지나 이탈했을 때 이미지bottom=trackBottom71.53125px, top-616.46875px로 트랙 끝과 함께 움직였다. 역방향 스크롤 후top80px·scrollY6166으로 다시 고정됐다. 추가300px은 빈 패딩으로 표시되지 않는다. 해제 중top17.53125px·이미지bottom=trackBottom705.53125px도 확인했다. 정확한1px 진입/해제 경계를 연속 프레임으로 측정하지는 않았다.
- Tab·Enter·Space 실제 입력에서 화면 이동 없이 선택 입력을 처리했다. 후속 이벤트9개(각 생물 클릭/Enter/Space), 반복 키 무시, 단일 호버·포커스 우선순위 및 reduced motion0ms는 Node VM 모의 검사로 별도 통과했다. OS reduced motion의 실제 설정 전환과 스크린리더 음성 출력은 검증하지 않았다.
- 회귀 확인: About 첫 장면opacity1→하향 스크롤 후두 번째 장면opacity1, Exhibition 확대→ESC 복귀(scrollY4663 유지), 헤더 호버 시3개 그룹 동시 표시→ESC 닫힘 확인. 이번 검증 중 콘솔error/warn 없음. JS 문법, 고유ID, 상대경로 에셋 참조 검사 통과. 기존1366px 헤더 글자 겹침은 선행 기록대로 유지하며 이번 VR 범위에서 수정하지 않았다. 임시 viewport는 복원했다.
- 남은 확인: 최종 웹폰트/정밀 시안 비교, 사진 기반 윤곽의 미세 조정, 개별 체험 및VR 공통 UI·레이어·애니메이션, 실제 reduced motion/보조기술 검증. Deep Archive 및 이후 콘텐츠는 미구현 상태를 유지했다.
- 다음 작업: **05-2. 고래와의 유영**. 기존 전체 단계 번호는 유지한다.

## Exhibition 선택적 Sticky 적용(2026-12-17)

- 수정 파일: index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md. Main Visual·About·공통 헤더/드롭다운·Footer·TOP 코드와 기존 에셋은 변경하지 않았다. VR Experience 및 이후 콘텐츠는 생성하지 않았다.
- Exhibition의 기존 이미지 갤러리를 .exhibition-track으로 감쌌다. 트랙 높이는 var(--immersive-height)+var(--exhibition-scroll-distance), 추가 거리는300px이다. 기존 이미지 위200px 여백을 트랙으로 옮겨 중복하지 않았다. 갤러리만position: sticky/top: var(--header-height)(80px)를 적용하고 제목/소개문은 일반 흐름으로 유지했다.
- 기본 카드/확대 레이어는 기존 이미지 높이를 그대로 공유한다. 이전 확대 시 scrollIntoView 자동 정렬을 제거해 고정 중 사용자 감상 위치를 유지한다. 닫기 preventScroll 포커스 복귀·호버·400/250ms About 전환·300ms Exhibition 전환 등 기존 동작은 유지했다.
- 1920×1080 실제 브라우저 일반 스크롤 입력: 진입 전top120.15625px, 진입 후top80px, 추가120px 이동 후에도top80px 유지. trackHeight1300px/galleryHeight1000px로 추가300px 확인.
- 고정 중 실제 좌표 클릭: 카드 확대→X 복귀→플러스 확대 모두scrollY4823·galleryTop80px·height1000px·trackHeight1300px로 동일했다. 호버한 카드의 오버레이/플러스 표시도 확인했다.
- 해제 경계: scrollY4982에서top80px, 2px 추가한4984에서top79.15625px로 이어져 큰 위치 점프가 없었다. scrollY5023에서이미지bottom=trackBottom1040.15625px로 추가 빈 공간 없이 함께 이동했다. 위로100px 이동한4923에서는top80px로 다시 고정됐다.
- 빠른 연속 스크롤 입력3회 후scrollY5243/top-179.84375px로 자연스럽게 이탈하고, 역방향3회 후4984/top79.15625px로 돌아왔다. 일반 마우스 스크롤에 해당하는 브라우저 입력으로 검사했으며 별도 실제 하드웨어 휠 관성의 시간 측정은 하지 않았다. CSS 네이티브 Sticky이며 휠 리스너/스크롤 차단/scroll-snap은 없다.
- 추가 PC viewport 확인: 1920×900은gallery820px/track1120px, 1440×800은720px/1020px, 1366×768은688px/988px이며 모두고정top80px·galleryBottom=viewportHeight였다.
- 1366×768 고정 중 플러스 확대와X 복귀도scrollY4210/top80px/gallery688px/track988px로 동일했다. 앞뒤 섹션gap250px·헤더80px 유지, 가로scrollWidth=clientWidth1351px, 콘솔error/warn 없음. 임시 viewport는 복원했다.
- 정적 회귀 비교: common.css/common.js, Main Visual/About CSS/JS 및 Exhibition 외 모든HTML이 시작 전 내용과 동일했다. JS 문법·git diff --check 통과. 전시 이미지/텍스트/버튼 디자인 수치는 변경하지 않았다.
- AGENTS.md에 Main Visual 일반/기존About Sticky/Exhibition300px/추후VR300px/나머지 일반 스크롤 범위를 기록했다. 과거 기록의 Exhibition 자동 정렬은 폐기된 동작이다. 다음 작업05. VR Experience 유지. Commit·Push 없음.

## 공통 헤더80px 및 PC viewport 높이 대응(2026-12-17)

- 수정 파일: css/common.css, css/main.css, js/main.js, AGENTS.md, PROGRESS.md. index.html·common.js·기존 에셋은 변경하지 않았다. 이전 로그의 헤더100px·About 원본 비율 영역 높이·Exhibition1920:1080 영역 고정은 과거 결과이며 이번 기준이 우선한다.
- 공통 --header-height를80px로 변경하고 --immersive-height: calc(100vh - var(--header-height)) 추가. 로고 크기·메뉴 서체·수평 컬럼·좌우 간격은 유지했다. 헤더/드롭다운/앵커/About/Exhibition 정렬이 같은 변수를 참조한다. 로고·대메뉴의 수직 중심은40px이다.
- Main Visual100vh·이미지/콘텐츠 분리·영상 교체 구조는 유지. About 두 이미지와 Exhibition 기본/확대 영역을 --immersive-height로 변경했다. 소개문은 이미지 높이와 별개로 유지하며 모든 섹션에 높이를 강제하지 않았다.
- About은top80px, 동일 이미지 영역 높이, cover·center top으로 고래를 보호한다. 원본 이미지 비율은 유지하고 영역과 맞지 않는 하단을 크롭한다. 스크롤 트랙의 실제 높이 재계산·1200px 감상 거리·50/48% 임계점·400/250ms 전환은 유지했다.
- Exhibition 카드 텍스트는 기존 크기 그대로이며 상하 패딩clamp(24px,5vh,54px), 플러스 하단clamp(24px,5.555556vh,60px)로 높이에 대응한다. 확대 텍스트는 세로 중앙·X는영역 상단32px, 기존 좌우 배치와 버튼 크기는 유지한다. 기본/확대 높이 동일. cover로 비율을 유지하며 영역 비율 차이에 따른 크롭은 발생한다.
- 확대 시 갤러리 top이 헤더 위 또는 bottom이 viewport 아래인 경우에만 scrollIntoView한다. 이미 맞춰졌으면 이동하지 않으며1px 오차를 허용한다. 닫기는 기존 preventScroll 포커스 복귀 유지.
- 실제 웹페이지 viewport1920×1080/1920×900/1440×800/1366×768을 각각 적용해 확인했다(브라우저 창 외곽 크기 기준이 아님). 헤더80px·드롭다운top80px, 세 그룹의 대메뉴/첫 서브메뉴 left가 모두 일치했다. 전환 종료 후 배경Secondary80%·blur20px 확인. 기존 헤더상태/정렬 JS와 ARCHIVE 로직은 변경하지 않았다.

| 실제 viewport | About/Exhibition 이미지 높이 | 메인 하단 카피 bottom | 카드 본문 최대 bottom | 플러스 bottom | 확대 상세 버튼 bottom |
|---|---:|---:|---:|---:|---:|
| 1920×1080 | 1000px | 623.97px | 454.53px | 1020.16px | 798.94px |
| 1920×900 | 820px | 573.97px | 436.53px | 850.16px | 708.94px |
| 1440×800 | 720px | 546.19px | 484.13px | 755.72px | 658.94px |
| 1366×768 | 688px | 537.30px | 518.30px | 725.50px | 642.94px |

- 네 크기 모두 Main Visual 높이가viewport와 동일하고 카피/로고가 화면 안에 들어갔다. About 두 번째 장면top80px·opacity1 확인, 작은 PC에서도 고래 머리·몸통 노출을 시각 확인했다. 상향 스크롤 후 첫 장면opacity0 복귀도 확인했다. 텍스트/피사체 비율을 강제 축소하지 않았다.
- 네 크기에서 카드 텍스트와 플러스가 겹치지 않고 화면 안에 노출됐다. 확대 텍스트·상세 버튼·X도 추가 스크롤 없이 확인. 가장 긴 Beyond the Dimension도1366×768 확대에서caption top204.36px/detail bottom641.94px로 들어갔다. X top약112px·bottom176px로 헤더와 겹치지 않는다. 좁은 PC의 기본 카드 제목/본문 줄바꿈은 허용하며 글자 크기는 유지했다.
- 실제 좌표 클릭으로 확대/복귀 스크롤 유지 확인: 1920×1080 scrollY4683→4683→4683, 1920×900 4323→4323→4323, 1440×800 4124→4124→4124, 1366×768 4059→4059→4059. locator 클릭 도구가 클릭 대상을 화면 중앙으로 이동시키는 영향은 이 결과에서 제외했다.
- 네 크기 모두 가로scrollWidth=clientWidth(1905/1905/1425/1351px), 앞뒤 모든 구현 섹션 gap250px·Footer margin180px, 콘솔error/warn 없음. 검사 후 임시 viewport를 복원했다. Main/이미지 배경·오버레이 색감·공통 상태 기능은 유지했다.
- 확인 필요: 1366px에서 기존 RESERVATION/INFORMATION 글자 영역이8px 겹친다. 이는 기존 수평 배치와 서체 크기를 유지한 조건에서 확인한 문제이며 이번 높이 수정으로 재배치하지 않았다. 별도 PC 가로 배치 조정 또는 웹폰트 적용 후 재확인이 필요하다. 카드 본문은 좁은 PC에서 줄바꿈이 늘며 밝은 이미지와 겹치는 부분의 대비도 최종 폰트/시안 비교 대상이다.
- AGENTS.md의 헤더100px 규칙을80px로 정리하고 섹션별 높이·추후VR/Archive/Reservation/Floor Guide 기준을 기록했다. 미구현 섹션·모바일/태블릿은 구현하지 않았다. Commit·Push 없음. 다음 작업05. VR Experience 유지.

## 04. Exhibition 구현 및 검증(2026-12-17)

- 최신 상태: Exhibition 기본3분할·호버·클릭 확대·복귀 구현 및1920×1080 실제 검증 완료. 아래 기록의 다음04. Exhibition은 당시 이력이다. 다음 작업은 **05. VR Experience**다.
- 작업 전 AGENTS.md·PROGRESS.md 및 현재 HTML/CSS/JS를 확인했다. 기존 사용자 변경과 최신 헤더 전체 드롭다운·대/서브메뉴 좌측 정렬, About top100px·50/48% 임계점·400/250ms 전환을 유지했다.
- 수정 파일: index.html, css/main.css, js/main.js, PROGRESS.md. AGENTS.md·common.css/common.js·기존 에셋은 이번 작업에서 변경하지 않았다.
- 시안03-1은1920×1850, 03-2는1920×1737, 03-3은1920×1729. 에셋01/03은1672×941, 02는1670×941이다. 세 에셋과 세 시안을 실제 이미지로 확인했다. 시안의 전시명·소개·번호·본문 및 ‘전시 상세보기’를 판독해 그대로 HTML로 작성했다. 판독 불가 문구는 없었다.
- 기본 시안에도 모든 전시명·본문이 표시되어 이를 유지했다. 카드3개는 전체 너비를 동일하게 분할하며 간격0이다. 카드 높이는 전체 갤러리1920:1080 비율로 관리한다. 원본 이미지 비율을 유지하며 세로 카드에서 cover로 좌우를 크롭한다. 01/03은중앙, 02는관람객 두 명이 보이도록68% center를 적용했다. 호버 확대·필터·이미지 변형은 없다.
- 기본 그라데이션은 상단 Background→44%에서 투명, 하단200px으로 구성했다. 호버한 카드만 Background30% 알파 오버레이와80px 원형 플러스가300ms로 나타난다. 카드 전체의 네이티브 버튼이 텍스트·아이콘·빈 공간을 포함해 클릭/포인터 영역을 유지한다. 다른 카드는 변하지 않는다. 시안03-2의 비활성 카드 전체 감광보다 사용자 지침 ‘다른 카드 기본 상태 유지’를 우선했다.
- 소개 라벨24px/장식선30px, 한글 제목36px, 설명22px. 라벨→제목80px·제목→설명54px·설명→카드200px. 카드 내부 좌우9.375%(640px에서60px)·상단54px, 번호18px/선98px, 영문 전시명48px·한글26px·본문22px. 확대 시 전시명64px, 텍스트 좌측7.8125%(1920px에서150px), 상세 버튼220×56px, 닫기64px/상단100px/우측5.729167%다.
- 03-3은 소개문 아래 카드 영역을 전체 너비 이미지로 바꾸는 섹션 내부 확대이며 우측 상단X로 복귀하는 시안이다. 별도 모달·카드 너비 확장 대신 동일 높이의 확대 레이어를 사용했다. 선택된 이미지 decode 후300ms Fade로 표시하며 카드 레이어도 함께 숨겨 글자가 겹쳐 남지 않게 했다. 닫을 때 동일 영역에서 기본3분할로 복귀한다. 높이·다음 섹션 배치는 바뀌지 않는다.
- 확대 클릭 시 갤러리만 헤더 아래로 네이티브 smooth scrollIntoView한다. 카드 하단 플러스에서 열어도 제목·X가 화면 밖에 남지 않게 하기 위한 사용자 클릭에 따른 이동이다. 스크롤 리스너/잠금/강제 풀페이지 제어는 추가하지 않았다. reduced motion은 Fade0ms·즉시 이동이며 실제 OS 설정 변경 검증은 미실시다.
- 접근성: 버튼의 Enter/Space, 확대 패널 aria-hidden/inert, 기본 카드 영역 aria-hidden/inert, 선택 버튼 aria-expanded 관리. 확대 시X 포커스, X 또는ESC로 닫고 원래 카드에 preventScroll 포커스 복귀. 포커스는 모달처럼 가두지 않는다. 상세보기는 목적지 미확정으로 aria-disabled 버튼만 표시하며 실제 링크를 생성하지 않았다.
- 실제 검증 중 visibility Fade 초기의X 포커스 실패를 발견해 visibility를 열 때 즉시 적용·닫을 때Fade 후 숨김으로 수정했다. 이후X 포커스 및ESC 복귀 재검증을 통과했다. 마우스 클릭 후 포커스가 남아 호버가 유지되지 않도록 키보드 강조는 focus-visible로 분리했다.
- 1920×1080 실제 측정: 콘텐츠1905px, 카드각635×1071.5625px·간격0, 갤러리1071.5625px로 기본/확대 동일. 기본 전시명3개 모두 한 줄57.59375px 높이, 마지막 전시명도 카드 내부에 들어갔다. 확대 후 갤러리 top99.96875px·X top199.96875px/64×64px·텍스트 left148.828125px 확인. 앞뒤 섹션 gap250px씩 유지, scrollWidth=clientWidth1905px.
- 실제 입력: 중앙 카드의 텍스트/빈 공간 이동 시 호버 유지·다른 카드shade0, 플러스shade1/opacity1, 영역 이탈 후shade모두0 확인. 세 전시 모두 올바른 이미지/문구로 확대. 카드 클릭·플러스 클릭·첫 카드Enter·세 번째Space·X·ESC 복귀 및 원래 카드 포커스 확인. 확대/복귀 시 섹션 높이 유지.
- About 회귀: 헤더 About 앵커 이동 후 첫 장면 top100px 및 두 번째 장면 top100px·이미지opacity1 확인. 스크롤 헤더 Secondary80%·blur20px 유지, 전체 드롭다운의3그룹 표시도 확인했다. 기존 코드를 변경하지 않았다.
- 로컬 /portfolio/Abyssion/ 경로에서 전시PNG3개·main.css/main.js HTTP200 및 이미지 natural size/complete 정상, 콘솔error/warn 없음. JS 문법·git diff --check 통과. 시작 전 파일과 비교해 Exhibition을 제외한 index 전체, 기존 main.css/main.js 전체, common.css/common.js·AGENTS.md가 동일함을 확인했다.
- 확인 필요: 라벨24px·카드높이1080px·중앙 카드68% 크롭·오버레이30%·그라데이션 범위·확대 전시명64px 등은 시안 판독에 따른 추정값이다. 웹폰트 미연결로 실제 글자 폭·굵기와 정밀 일치는 보류하며 폰트 적용 후 재비교한다. 전시 상세보기 목적지 확인이 필요하다. 실제 배포·여러 브라우저·반응형은 미검증이다.
- VR Experience 및 이후 상세 콘텐츠·반응형·라이브러리 추가·기존 에셋 수정·Commit·Push는 실행하지 않았다. 임시 로컬 검증 파일은 제거했다.

## About Sticky 헤더 오프셋 수정(2026-12-17)

- 상단 고래가 헤더에 가려지는 문제를 수정했다. css/main.css의 .is-enhanced > .about-story에서 중앙 고정 계산을 제거하고 top: var(--header-height)를 사용한다. 현재 공통 변수는100px이며 두 장면에 동일하게 적용된다. AGENTS.md의 유효 기준도 갱신했다.
- 변경 파일은 css/main.css, AGENTS.md, PROGRESS.md다. 공통 헤더/CSS/JS, 드롭다운, About HTML/JS, 이미지 크기·비율·전체 구도, 텍스트의 이미지 내 배치, 오버레이·그라데이션·타이포그래피·400/250ms 전환은 변경하지 않았다.
- 1920×1080 실제 브라우저에서 첫 장면과 두 번째 장면 모두 scene top100px·헤더 본체 bottom100px 확인. 두 이미지 rect가 동일한1905×1141.8125px/top100px로 원본1620:971 비율을 유지했다. 두 번째 장면 이미지 opacity1에서 고래 머리·몸통이 헤더 아래에 드러나는 것을 시각 확인했다.
- 이미지 높이를 뷰포트-헤더로 강제 축소하지 않았다. 비율 유지와 추가 크롭 방지를 우선했으며, 고정 중 이미지 하단은1241.8125px로1080px 뷰포트 아래에 일부 놓인다. 상단 피사체 노출을 위해 기존 이미지 자체나 텍스트 위치를 바꾸지 않았다.
- 앞뒤 섹션 gap250px 유지, scrollWidth=clientWidth1905px로 가로 스크롤 없음. 콘솔error/warn 없음. CSS 변경은 sticky top 및 설명 주석에 한정했다. Commit·Push 없음. 다음 작업04. Exhibition 유지.
- 아래 과거 기록의 음수 sticky top·중앙 고정 설명은 당시 결과이며 현재 유효 위치는100px이다.

## 헤더 대메뉴·서브메뉴 수평 정렬 수정(2026-12-17)

- 이번 범위는 수평 정렬뿐이다. EXPLORE↔About, RESERVATION↔VR Booking, INFORMATION↔Notice의 왼쪽 시작점을 일치시키고 각 그룹 전체를 같은 기준으로 좌측 정렬했다. ARCHIVE 아래는 빈 열로 유지한다.
- common.css: 기존 바깥4열 너비·간격은 유지하고 대메뉴 항목과 서브메뉴에 동일한 내부 Grid 트랙을 적용했다. 중앙 트랙은 대메뉴의 실제 글자 너비이며 INFORMATION은 기존 우측 정렬 기준을 공유한다. 서브메뉴의 독립 좌우16px 패딩을 제거하고 공통 트랙에서 시작하도록 변경했다. 개별 margin·transform·고정 x 좌표 보정은 없다.
- common.js: 대메뉴의 콘텐츠 너비만 읽어 해당 대메뉴/서브메뉴 쌍의 --header-label-width를 공유한다. ResizeObserver·resize·document.fonts.ready로 실제 너비 변화를 반영하며 값이 같은 경우 스타일을 다시 쓰지 않는다. 기존 열림/닫힘·ARCHIVE·150ms 지연·ESC·앵커·TOP 로직은 변경하지 않았다.
- 수정 전후 실제 브라우저 비교: 1920·1600·1440·1280px PC 너비에서 4개 대메뉴 모두 위치 변화0px, 모든 서브메뉴의 해당 대메뉴 대비 왼쪽 차이0px, 각 항목 세로 위치 변화0px를 확인했다. 로고 위치·크기도 동일했다. 검사 중 페이지를 재생성하지 않고 너비를 바꾸며 정렬을 확인했다.
- 1920px 왼쪽 시작점: EXPLORE/About862.71875px, RESERVATION/VR Booking1321.421875px, INFORMATION/Notice1623.125px(세로 스크롤바15px를 제외한 콘텐츠 너비1905px 기준). 세 그룹의 나머지 항목도 같은 왼쪽 위치다. 서브메뉴 상단/하단 패딩28/30px, 항목 사이7px 및 글자 높이39.6px는 유지했다.
- 긴 문구가 대메뉴보다 넓더라도 전체 텍스트가 기존처럼 클릭 영역에 포함되도록 항목은 max-content 크기를 사용한다. VR Experience·News & Events 등 긴 문구의 요소 너비와 scrollWidth가 반올림 오차 범위에서 일치함을 실제 브라우저에서 확인했다.
- 회귀 확인: 1920px에서 전체9개 항목 동시 표시, ARCHIVE 호버 유지, 다른 대메뉴 이동 시 유지, RESERVATION ArrowDown 진입·ESC 닫힘/포커스 복귀 확인. 콘솔 error/warn 없음. 검사 후 임시 뷰포트 복원.
- 정적 검사: 기존 공통 JS에서 새 너비 동기화 블록을 제외한 나머지와 비헤더 공통 CSS가 변경되지 않았음을 확인했다. JS 문법·git diff --check 통과. index.html·reset.css·main.js 해시는 시작 시점과 동일했다. 검사 중 main.css의 별도 변경과 .exhibition-baseline.json 생성이 감지되어 해당 파일은 건드리거나 되돌리지 않았다. 따라서 공유 작업 전체의 파일 동일성을 주장하지 않는다.
- 변경 파일은 css/common.css, js/common.js, AGENTS.md, PROGRESS.md다. index.html·reset.css·main.css·main.js·Main Visual/About/Footer/TOP 디자인·기존 에셋은 수정하지 않았다. 반응형 미디어쿼리·외부 라이브러리·Commit·Push 없음. 실제 웹폰트 제공 후 최종 글리프 배치 재검증은 기존 후속 항목으로 유지한다. 다음 작업은 **04. Exhibition**을 유지한다.

## About 시간 기반 전환 수정(2026-12-17)

- 최신 규칙: 진행률 비례 이미지/텍스트 Fade는 폐기했다. 아래 최초 About 구현의180/840/180px 및35~65% 비례 Fade 기록은 과거 이력이다. 현재 유효 규칙은 이 항목과 AGENTS.md 11항을 따른다.
- 수정 파일: css/main.css, js/main.js, AGENTS.md, PROGRESS.md. index.html·공통 CSS/JS·기존 Main Visual·About 디자인/타이포그래피/배경 효과/이미지 배치/트랙1200px/Sticky top·섹션 간격은 변경하지 않았다.
- 하향 진행률50%(600px)에서 장면 클래스만 전환한다. CSS opacity transition으로 이미지400ms ease-in-out, 텍스트는 기존 내용125ms Fade Out→새 내용125ms Fade In(총250ms)으로 재생한다. 스크롤 정지 후에도 완료하며 지속적인 진행률 opacity 계산은 제거했다.
- 전환점 깜빡임 방지: 상향48%(576px) 미만에서 복귀하며48~50%의24px 완충 범위에서는 현재 장면을 유지한다. 전환 중400ms 동안 역전을 잠그고 완료 시 최신 위치를 재판정한다. 애니메이션 중 반대 방향으로 이동한 뒤 멈춰도 완료 후 필요한 역전이 자동 실행된다.
- 두 번째 장면 전환 이후 남은600px 감상 거리를 유지하고 트랙 끝에서 일반 스크롤로 해제한다. 강제 스크롤/휠 가로채기/scroll-snap은 없다. 매우 빠른 휠·스크롤바 점프로 트랙 끝을400ms 이내에 통과하면 화면 밖에서도 전환은 끝까지 완료하지만, 화면 고정을 강제로 연장하지 않는다.
- prefers-reduced-motion은 이미지/텍스트 지속 시간·지연·전환 잠금을0으로 처리하며, 실행 중 설정 변경 시 기존 잠금 타이머를 정리한다.
- 실제 브라우저1920×1080: scrollY2418(50% 직전)에서 첫 장면 이미지/텍스트 완전 표시. scrollY2461에서 두 번째 이미지 opacity0.428311로 전환 시작 후 스크롤을 추가하지 않아도 같은 위치에서 이미지1·텍스트0/1로 완료했다. 계산 스타일 이미지0.4s, 텍스트0.125s+지연0.125s 확인.
- scrollY2440(완충 범위)에서 두 번째 장면 opacity1 유지, scrollY2407로 상향 후 정지 시 첫 이미지/텍스트로 완전히 복귀했다. scrollY3163에서 두 번째 이미지1·sticky top -141.421875px로 자연스러운 해제 확인. 앞뒤 gap250px, scrollWidth=clientWidth1905px 유지, 콘솔error/warn 없음.
- 분리된 Node 모의 타이머 검사 통과: 50% 진입·399ms까지 역전 잠금·400ms 완료 후 최신 위치 재판정·48% 완충·역방향 복귀·ARIA/inert·축소 모션 변경 시 타이머 정리. 실제 OS 축소 모션 설정 전환은 미검증이다. 임시 검사 파일은 제거했다.
- JS 문법·git diff --check 통과. 기존 디자인 변경·에셋 수정·외부 라이브러리 추가·Commit·Push 없음. 다음 작업은04. Exhibition을 유지한다.

## 03. About 구현 및 Sticky 검증(2026-12-17)

- 최신 상태: 03. About 구현·검증 완료. 아래 Main Visual/Common 기록의 ‘다음 About’ 및 빈 섹션 표기는 당시 이력이다. 다음 작업은 **04. Exhibition**이다.
- 작업 전 AGENTS.md·PROGRESS.md·index.html·common.css/main.css·common.js/main.js를 확인했다. 시작 당시 기존 변경은 유지했다. 이번 수정 파일: index.html, css/main.css, js/main.js, AGENTS.md, PROGRESS.md.
- 참고 원본: 시안02-1은1920×1880, 02-2는1920×1897이며 about_01/about_02는 모두1620×971이다. 공통 소개문은 같고 이미지·번호·영문 소제목·한글 제목·본문이 바뀐다. 세 번째 장면이나 전환 버튼은 없다. 두 시안 전체 배치에는 약68px 수직 차이가 있으나 요소 사이 배치는 같다.
- 시안에 트리거가 없어 사용자에게 확인했고, 사용자가 sticky·일반 스크롤 진행률·역방향 복귀를 확정했다. AGENTS.md 11항에 해당 규칙을 기록했다. 시안의 판독 가능한 문구를 그대로 HTML로 작성했다.
- 시안 우선 타이포그래피: About 라벨/장면명24px, 소개 제목36px, 장면 제목48px, 설명22px·행간37.4px, 번호18px. 24/48px는 공통값을 일괄 강제하지 않고 시안 판독값을 적용했다. 소개문 중앙 정렬·장면 텍스트 좌측 정렬이다.
- About 전용 여백: 라벨→제목80px, 제목→설명54px, 설명→이미지200px, 장면 텍스트 좌측16.875%(1920px에서324px). 라벨 양옆 장식선30px, 장면명 아래60px. 배경과 텍스트는 별도 레이어다.
- Background50% 알파 오버레이, 상하단200px 그라데이션, 시안의 어두운 좌측을 위한 좌→우 그라데이션(65%에서 투명)을 적용했다. 원본 비율·색상 유지, 필터·이미지 변형·확대·패럴랙스 없음. 농도·그라데이션 범위는 원본 편집 수치가 없어 시안 대조에 따른 추정값이다.
- 트랙은 실제 이미지 높이+1200px이다. 0~180px 첫 장면 유지, 180~1020px 이미지 크로스페이드(840px), 1020~1200px 두 번째 장면 유지 후 해제한다. 텍스트는420~600px Fade Out, 600~780px Fade In한다. passive scroll+rAF로 진행률을 갱신하며 강제 스크롤을 사용하지 않는다.
- 원본 비율의 이미지가 뷰포트보다 높으면 중앙에 고정한다. 1920×1080 브라우저의 콘텐츠 폭1905px에서 이미지1905×1141.8125px·sticky top -30.90625px로 가장자리 일부는 화면 밖에 놓인다. 이미지 자체는 크롭·확대하지 않는다.
- 실제 검증 중 부모 padding-bottom만으로 트랙을 확보하면 sticky가 유지되지 않는 문제를 발견했다. 부모의 실제 높이를 이미지 높이+1200px로 수정하고 재검증했다.
- 실제 브라우저: scrollY2418/2850에서 이미지 top -30.90625px 고정 및 두 번째 이미지 opacity0.458947→0.973233, scrollY3012에서 opacity1, scrollY3336에서 top -314.421875px로 고정 해제 확인. 역방향 scrollY2634에서 opacity0.71609, scrollY1932에서 opacity0·첫 장면 접근성 복귀 확인.
- 두 이미지 rect는 동일했다. 두 텍스트는 동일 left321.46875px/top333.515625px/height412.96875px로 유지됐다. 문구 길이에 따른 너비 차이만 있고 전환에 따른 섹션 높이·텍스트 위치 이동은 없었다. aria-hidden/inert 전환도 확인했다.
- 앞뒤 섹션 간격250px을 실제 좌표로 확인했다. scrollWidth=clientWidth=1905px로 가로 스크롤 없음. About 높이2833.390625px는 소개문·이미지·감상 트랙의 합계이며100vh 고정이 아니다.
- About에서 헤더 Secondary80%·blur20px 및 TOP 표시 확인. TOP 클릭 후 scrollY0·헤더 투명·TOP 숨김·로고 포커스 복귀 확인. 기존 공통 코드와 Main Visual은 변경하지 않았다.
- 로컬 /portfolio/Abyssion/ 하위 경로에서 About 이미지2개·main.css/main.js HTTP200, 브라우저 이미지 natural size/complete 정상, 콘솔error/warn 없음. JS 문법·git diff --check 통과. 시작 전 SHA256과 비교해 About HTML을 제외한 index 전체·Main Visual CSS/JS 기존 부분·common.css/common.js가 동일함을 확인했다.
- reduced motion은 중간 지점 즉시 교체로 구현·코드 확인했으며 실제 OS 설정 전환은 미실시다. 웹폰트 미연결로 글자 폭·굵기 차이가 있으며 정밀 시안 비교, 오버레이 농도, 감상 거리1200px 체감은 후속 확인 사항이다. GitHub Pages 배포·다양한 뷰포트 검증은 미실시다.
- 기존 에셋 수정·삭제, 반응형·Exhibition 상세 콘텐츠·외부 라이브러리 추가, Commit·Push는 실행하지 않았다.

## 02. Main Visual 구현 및 검증(2026-12-17)

- 이번 최신 작업은 Main Visual 구현이다. 아래 01. Common 검증 및 미착수 표기는 당시 기록이며, 현재 상태는 이 항목과 하단 현재 작업/다음 작업을 기준으로 한다.
- 시작 시 AGENTS.md, PROGRESS.md, index.html, reset.css, common.css, common.js를 확인했다. AGENTS.md와 PROGRESS.md에는 시작 전부터 사용자 변경이 있었으며 이를 유지했다. AGENTS.md는 이번 작업에서 수정하지 않았다.
- 참고 원본: 01-1 시안 1920×1120, 01-2 시안 1920×341, main.png 1672×941, 메탈릭 로고 PNG 1440×390/SVG 480×130, 실버 웨이브 PNG 1998×787. 실제 이미지를 열어 문구·로고·구도·비율을 확인했다.
- 생성 파일: css/main.css, js/main.js. 수정 파일: index.html, PROGRESS.md. reset→common→main CSS 및 common→main defer JS 순서로 상대 경로 연결했다.
- Main Visual은 100% 너비·100vh이며 별도 헤더 상단 여백이 없다. 배경 레이어와 콘텐츠를 분리하고 main.png를 cover·중앙 정렬로 표시한다. 원본 색상·비율을 유지하며 필터·오버레이·그라데이션은 추가하지 않았다. 향후 동일 배경 레이어에 video와 poster/fallback을 구성할 수 있도록 이미지/영상의 채움 규칙만 준비했다. 존재하지 않는 영상은 연결하지 않았다.
- 기존 메탈릭 PNG 로고와 실버 웨이브를 별도 이미지로 조합했다. 카피는 시안의 IMMERSIVE EXHIBITION / DIVE INTO THE NEXT DIMENSION을 그대로 사용한다. 시안에서 별도 스크롤 안내가 보이지 않아 버튼·링크를 새로 만들지 않았다. main.js는 strict 및 역할 설명만 두고 미확정 이벤트·모션이나 공통 기능 초기화를 추가하지 않았다.
- 1920×1080 실제 브라우저 측정: 콘텐츠 폭1905px(세로 스크롤바 제외), scrollWidth1905px로 가로 스크롤 없음. 메인 top0/height1080, About top1330으로 간격250px 유지. 카피 상단300px, 로고 요소500×135.406px/top394.281px, 웨이브660×259.969px/top332px, 하단 카피 top599.969px. 콘텐츠는 중앙 정렬이며 높이1120px인 원본 시안과 다른 요청 뷰포트에 적용했다.
- 실제 시각 비교: 배경의 수면·가오리·우주 광선 구도 및 중앙 카피/로고/웨이브 구성을 대조했다. 원본 배경은 시안 상·하단보다 밝고 시안의 어두운 가장자리 처리는 재현하지 않았다. 특히 최상단 EXPLORE가 밝은 수면 위에 놓여 대비가 낮다. 사용자 지침에 따라 배경이나 기존 헤더를 임의 보정하지 않았다. 로고 PNG의 원본 윤곽·음영도 유지했다.
- 확인 필요한 추정 수치: 로고 요소500px, 웨이브660px/좌측20px 이동, 보조 카피16px·자간0.5em·행간24px 및 상단27.777778vh. 원본 편집 파일의 정확한 수치가 없어 시안 판독 기준으로 구현했다. 웹폰트는 계속 미연결이며 fallback으로 인한 카피·헤더의 폭/굵기 차이가 있다. 픽셀 단위 완전 일치는 주장하지 않는다.
- 공통 회귀 실제 확인: 최상단 헤더 투명, 스크롤 시 Secondary80%, 드롭다운 3개 그룹4/2/3항목 동시 표시·340px 전체 높이·blur20px·배경80%, 닫힌 ARCHIVE는 열리지 않음·열린 ARCHIVE와 패널 빈 배경은 유지·전체 영역 이탈 시 닫힘. 기존 공통 소스는 변경하지 않았다.
- 실제 스크롤 확인: scrollY648/메인 bottom432에서 TOP 숨김. 헤더 About 이동 후 hash #about·scrollY1230·About top100px로 고정 헤더 오프셋 확인 및 TOP 표시. TOP opacity1/호버 Primary·40×40px 확인, 클릭 후 scrollY0·숨김·헤더 로고 포커스 복귀 확인. Fade 설정0.3s 확인. 키보드 Enter 입력도 수행했으나 이 입력의 이동 완료 값은 별도로 측정하지 않았다. Space·연속 클릭·reduced motion 및 정확한 300ms 시간 경계는 이번 실제 브라우저 검증 범위에 포함하지 않는다.
- 현재 최하단(scrollY2063)에서 Footer top697/height383, TOP x1805~1845/y1004~1044이며 푸터 브랜드·각 열·하단 콘텐츠와 사각형 중첩 없음. 실제 콘텐츠·웹폰트·VR UI 이후 충돌과 레이어는 다시 확인한다.
- 리소스 확인: GitHub Pages 형태의 로컬 /portfolio/Abyssion/ 하위 경로에서 HTML·CSS3개·JS2개·Main 관련 PNG3개 모두 HTTP200. 브라우저의 모든 img complete/naturalWidth 정상, 콘솔 error/warn 없음. JS 문법 검사 및 git diff --check 통과. 실제 GitHub Pages 배포는 미실시.
- 회귀 정적 비교: Header HTML, About 이후 HTML 전체(Footer·TOP 포함), reset.css/common.css/common.js가 기존 HEAD 내용과 동일하다. 기존 에셋은 수정하지 않았다. 반응형·About 상세 콘텐츠·외부 라이브러리·Commit·Push 없음.
- 남은 작업: 메인 영상 제작 및 교체, 웹폰트 연결 후 정밀 비교, 위 추정 디자인 수치 확인. 다음 작업은 **03. About**이다.

## 최종 드롭다운 요청 재확인 및 재검증(2026-12-17)

- 작업 시작 시 AGENTS.md·이 문서·index.html·css/common.css·js/common.js를 확인했다. 작업 트리는 깨끗했으며 이미 최종 GNB Full Dropdown이 구현되어 있었다. 이번에는 HTML·CSS·JS를 변경하지 않고 AGENTS.md·PROGRESS.md만 갱신했다. 아래 과거 구현/수정 파일 목록은 당시 작업 기록이다.
- 로컬 HTTP 미리보기에서 실제 브라우저 뷰포트 1920×1080으로 재검증했다. 세로 스크롤바를 제외한 콘텐츠 폭은 1905px이며 가로 스크롤은 없었다. 검사 후 뷰포트 설정을 복원했다.
- 요청 1~3: EXPLORE·RESERVATION·INFORMATION 각각 닫힌 상태에서 호버하여 4/2/3개 항목이 한 패널에서 모두 나타나는 것을 확인했다.
- 요청 4~6: 닫힌 ARCHIVE 호버는 패널을 열지 않고, 열린 상태에서는 모든 그룹을 유지했다. ARCHIVE의 pointer 커서·Primary rgb(108,159,190)·중앙 확장 밑줄 matrix(1,0,0,1,0,0)을 확인했다.
- 요청 7~10: 대메뉴 전환·대메뉴 사이 빈 공간·메뉴와 목록 사이·항목 사이·패널 배경/여백·ARCHIVE 아래 빈 공간에서 열림을 유지했다. 그룹 좌표는 x=810.625/1269/1639.109375, y=100으로 유지되며 본체100px·패널240px·전체340px였다. 확인한 빈 공간의 커서는 default였다.
- 요청 11~13: 전체 영역을 벗어나면 닫혔다. 전환 종료 후 최상단은 투명·blur none으로 복귀하고, scrollY=983에서는 Secondary 알파0.8·blur(20px)를 유지했다. 배경 전환 시간은 0.3s였다. 숨긴 패널은 visibility hidden·pointer-events none·aria-hidden true이며 해당 위치의 실제 hit target은 MAIN이었다.
- 키보드 추가 재검증: RESERVATION ArrowDown→VR Booking, Tab→Bar Booking→Notice, ESC→INFORMATION 포커스 복귀 및 닫힘을 확인했다. 브라우저 콘솔 error 로그는 없었다.
- 전체 유지 영역·150ms 이탈 닫힘·재진입 취소는 기존 규칙을 유지한다. 이번 실제 입력에서는 정확한 149/150ms 경계 및 150ms 이내 재진입을 측정하지 않았다. 해당 시간 경계의 검증 근거는 아래 기존 모의 검사 기록이며 이번 실제 브라우저 재측정으로 간주하지 않는다.
- 정밀 웹폰트 비교·실제 콘텐츠 위 blur 시각 비교는 기존 후속 항목이다. Main Visual·Footer·TOP 버튼·다른 섹션·에셋·반응형은 변경하지 않았으며 Commit·Push도 실행하지 않았다.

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

- 05-2. 고래와의 유영 및 공통 모달 진입/종료 구현을 완료했다. 확인 범위와 제한은 상단 최신 기록을 참조한다.
- 소개 영상 vr_04.mp4 연결 및 vr_04.png 대체 이미지, 실제 재생/조작/종료/실패 검증을 완료했다(확인 범위는 상단 참조). 개별 체험은 영상 기반으로 전환할 예정이며 현재 고래 구현을 동결한다.05-3. 해파리의 군무는 영상 에셋 준비 이후 진행한다.
- 공통 파일·헤더·Footer·TOP 디자인은 유지했다. 웹폰트·영상 및 기존 임시값의 후속 확인은 남아 있다.

## 미완료 작업

- 소개 영상의 허용 브라우저 전체화면 성공 경로·자동재생 정책별 차이·음질/실제 음원 청취 검증
- 개별 VR 체험의 영상 에셋 준비와 영상 기반 전환(현재 고래 코드/에셋 보존)
- 05-3~05-5. 나머지 개별 VR 체험 및 공통 UI·전체 검증, 이후 섹션 구현
- 고래 체험의 실제 음원 연결과 허용 브라우저에서 전체화면 성공 경로·reduced motion 추가 검증
- 전시 상세보기 목적지 확정 및 웹폰트 적용 후 Exhibition 정밀 시안 비교
- Main Visual 영상 제작·교체 및 웹폰트 연결 후 정밀 시안 비교·추정 수치 확인
- TOP 버튼 Space·연속 클릭·reduced motion 실제 검증, 정확한 Fade 시간 경계 및 VR 레이어·하단 여백 임시값 확인(실제 표시·호버·클릭 상단 이동은 이번 검증 완료)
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
- css/reset.css는 변경 없이 유지한다. index.html, css/common.css, js/common.js 및 Main Visual용 css/main.css, js/main.js를 생성·연결했다.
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
| 헤더 대메뉴 | Cormorant Garamond | 22px | SemiBold 600 | 0.02em | 1.8 |
| 헤더 서브메뉴 | Pretendard | 18px | Medium 500 | 0.02em | 1.8 |

### 공통 레이아웃 및 여백 기준

- PC 디자인 기준 1920px, 전체 페이지 너비 100%. 페이지 너비를 1920px로 강제 고정하지 않는다.
- 공통 콘텐츠 최대 너비와 좌우 여백은 일괄 지정하지 않는다. 섹션별 시안에 따라 콘텐츠 너비·좌우 여백·정렬을 개별 지정하며 모든 섹션에 동일한 max-width와 좌우 여백을 강제로 적용하지 않는다.
- 공통 섹션 간격은 250px로 확정하며 common.css의 :root에서 --section-gap: 250px;로 관리한다. site-main의 flex gap 한 곳에서 적용한다.
- Floor Guide와 Footer 사이 간격은 --footer-gap: 180px;를 임시 기준으로 관리한다. 푸터 구현 시 최종 시안과 비교하여 확정한다.
- margin·padding 중복 적용으로 섹션 간격이 늘어나지 않도록 한다. 섹션 내부 제목·설명·이미지 간격과 섹션 높이는 콘텐츠 및 개별 시안에 따라 지정한다.
- Full Width 영역과 내부 콘텐츠 영역을 구분하며 배경 이미지 영역과 내부 콘텐츠 영역을 분리한다. 불필요한 가로 스크롤을 방지한다.
- 헤더 기본 높이는 80px이며 position: fixed를 사용한다. 메인 비주얼은 헤더 뒤까지 이어지고 높이는 100vh를 기준으로 구성한다. 헤더 메뉴로 섹션 이동 시 고정 헤더 높이를 고려한다.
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

- 후속 확인: **소개 영상의 브라우저 정책별 검증 및 개별 체험 영상 에셋 준비**
- 개별 체험 후속 단계 **05-3. 해파리의 군무**는 영상 에셋 준비 이후 진행한다. 고래의 영상 기반 전환도 에셋 준비 후 진행하며 현재 고래 코드/에셋·공통 진입/종료·VR 메인은 보존한다.
- Main Visual은 images/main.png를 유지하며 메인 영상 교체는 추후 작업으로 남긴다.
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
