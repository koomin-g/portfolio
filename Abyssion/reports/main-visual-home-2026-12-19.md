# 집 PC 웨이브 검증 · 2026-12-19

## 성능 측정

Chrome 159 전경 창 996×1048, DPR 1.25, 로컬 HTTP Range/no-store, 인위적 제한 없이 7초씩 3회 측정했다. 첫 회는 새로고침, 이후 두 회는 회차별 URL로 재진입했다. 백그라운드 예비 측정은 제외했다. [집 PC 원자료](main-visual-home-2026-12-19.json)와 [학원 PC 보고서](main-visual-performance.md)는 측정 환경이 다르다.

| 항목 (ms) | 1회 | 2회 | 3회 | 중앙값 |
|---|---:|---:|---:|---:|
| loadeddata | 385.6 | 330.3 | 343.5 | 343.5 |
| 예상 표시 | 385.2 | 329.9 | 342.5 | 342.5 |
| 첫 프레임 콜백 | 386.2 | 330.4 | 342.5 | 342.5 |
| playing | 449.1 | 383.3 | 396.9 | 396.9 |
| 초기화 | 2.9 | 15.2 | 10.5 | 10.5 |
| 경로 준비 | 0.3 | 0.5 | 0.6 | 0.5 |
| paint 평균 | 3.84 | 3.67 | 3.69 | 3.69 |
| paint P95 | 5.5 | 5.7 | 5.3 | 5.5 |

영상 드롭은 0/162, 0/163, 0/163이었다. 예상 표시는 requestVideoFrameCallback의 expectedDisplayTime이며 모니터 발광 시각은 측정하지 않았다. 초기화 중 SVG 경로 조회와 수집된 오류·경고는 0건이었다. 기존 최적화와 8초 주기 유지 승인.

## 시각 비교

이전 검증의 전체 캡처가 남아 있지 않아 집 PC Headless Chrome 1920×1080 DPR 1에서 다시 촬영했다. 위 전경 성능 측정과 별개다. 좌하단 (639,505) 145×55, 우상단 (1070,355) 150×95 영역을 최근접 방식으로 4배 확대했다.

| 조건 | 전체 화면 | 1배 | 4배 | 4배 |
|---|---|---|---|---|
| 일반 재생 A | [전체](wave-live.png) | [링](wave-live-ring.png) | [좌하단](wave-live-left.png) | [우상단](wave-live-right.png) |
| 일반 재생 B | [전체](wave-live2.png) | [링](wave-live2-ring.png) | [좌하단](wave-live2-left.png) | [우상단](wave-live2-right.png) |
| 원본 PNG 단독 링 | [전체](wave-original.png) | [링](wave-original-ring.png) | [좌하단](wave-original-left.png) | [우상단](wave-original-right.png) |
| 고정 위상, 읽기 없음 | [전체](wave-normal.png) | [링](wave-normal-ring.png) | [좌하단](wave-normal-left.png) | [우상단](wave-normal-right.png) |
| 반복 그리기만 수행 | [전체](wave-control.png) | [링](wave-control-ring.png) | [좌하단](wave-control-left.png) | [우상단](wave-control-right.png) |
| 반복 픽셀 읽기 | [전체](wave-read.png) | [링](wave-read-ring.png) | [좌하단](wave-read-left.png) | [우상단](wave-read-right.png) |
| 별도 실행에서 반복 읽기 | [전체](wave-repeat.png) | [링](wave-repeat-ring.png) | [좌하단](wave-repeat-left.png) | [우상단](wave-repeat-right.png) |

일반 재생 A·B는 페이지를 그대로 실행했다. 대조군은 브라우저에서 배경 영상 1초, 웨이브 위상 0으로 고정했다. 원본 비교는 두 캔버스를 숨기고 [원본 PNG](../images/Abyssion_silver_wave.png)를 같은 위치와 크기로 표시했다. 파일은 변경하지 않았다.

- 일반 A에서 좌하단 가는 선이 보인다. 고정 위상에서도 보이고 원본에는 없다. 화면 약 (708,543)은 경로 시작점 (320,640)이자 마지막 전경 셀과 첫 후경 셀의 경계다. 클리핑 경계가 원인 후보이며 확정하지 않았다.
- 일반 B의 우상단에는 확대 시 약한 결이 보인다. 링 전체에 강한 빗살이 생기는 현상은 각 캔버스에서 getImageData를 10회씩 호출한 두 검사에서만 재현했다. 동일 위상을 11회 더 그리기만 한 경우 일반 고정 화면과 링 PNG 해시가 같았고, 반복 읽기 두 실행의 링 PNG 해시도 서로 같았다. 일반 웨이브 코드에는 이 읽기 호출이 없다. 다른 GPU·브라우저에 대한 일반화는 보류한다.
