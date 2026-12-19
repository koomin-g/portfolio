const paths = require('node:path');
process.chdir(paths.resolve(__dirname, '../..'));

const fs=require('fs'),crypto=require('crypto');const results=JSON.parse(fs.readFileSync('reports/main-visual-optimization-runs.json','utf8'));results.sourceSHA256=Object.fromEntries(['index.html','css/main.css','js/main-visual.js','js/main-wave-data.js','js/main.js'].map(f=>[f,crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')]));fs.writeFileSync('reports/main-visual-optimization-runs.json',JSON.stringify(results,null,2));
const report=`# Main Visual 성능 분석 및 경로 데이터 최적화

기존 디자인과 8초 순환을 유지하면서 **페이지 실행 시 SVG 경로를 조회하는 6,400회 동기 계산을 제거했다.** 동일한 브라우저 API로 미리 생성한 좌표를 상대 경로 JS 데이터로 읽는다. 배경 영상·CSS·다른 섹션은 수정하지 않았다.

## 적용 내용

- js/main-wave-data.js: 원래 2,048개 경로 표본의 중심/법선과 256개 전경·후경 판정을 저장한다. JS Number를 그대로 직렬화했으며 Float32 변환이나 소수점 반올림을 하지 않았다. 파일 크기196,689bytes. 경로 SHA-256도 기록했다.
- js/main-visual.js: getTotalLength/getPointAtLength와 초기 경로 계산 루프를 제거했다. 저장 데이터의 curve/front를 재사용한다. 좌표 보간·곡면 매핑·마스크·8초 위상·방향·텍스처·rAF 수명주기·로고 앞뒤 합성은 유지했다.
- index.html: main-wave-data.js를 웨이브 초기화 스크립트 바로 앞에 defer/high 우선순위로 연결했다. fetch나 모듈 import를 쓰지 않아 상대 경로 일반 스크립트로 로딩된다.
- 크기 변경은 기존 resize의 캔버스 크기/scale만 갱신하며 저장된 동일 좌표를 재사용한다. 페이지 새로고침도 브라우저의 SVG 좌표 계산을 다시 수행하지 않는다.
- tools/build-main-wave-data.cjs: 원본 SVG API로 한 번 계산해 데이터 파일을 만드는 전처리 도구. 런타임에는 연결하지 않는다. 경로를 변경할 때만 재생성한다.

## 같은 조건의 전후 측정

실제 viewport1920×1080/DPR1, 로컬 HTTP/Range/no-store, 7초 표본, 최적화 전후 각각3회. 같은 계측 스크립트/영상/PNG/다른 섹션을 유지했다. 최적화 전은 작업 시작 시 보관한 실제 HTML/JS 응답, 최적화 후는 현재 코드 응답이다. 최초 예비 측정과 추가 포커스 확인은 비교 대상에서 제외하고 원자료에 diagnosticRuns로 구분했다.

| 지표 | 최적화 전 | 최적화 후 |
|---|---:|---:|
| 첫 영상 프레임 콜백 중앙값 |4.081초|1.934초|
| 영상 loadeddata 중앙값 |3.139초|0.973초|
| 웨이브 모듈 초기화 중앙값 |2,202.5ms|4.5ms|
| 경로/정점 준비 구간 중앙값 |2,199.2ms|0.7ms|
| 실행 시 SVG 좌표 조회 |6,400회|0회|
| paint 평균의 실행별 중앙값 |3.08ms|3.26ms|
| paint p95의 실행별 중앙값 |4.8ms|4.8ms|
| 7초 내 Long Task 총시간 중앙값 |2,862ms|678ms|
| 웨이브 대기 rAF 최대 개수 |1개|1개|
| 영상 드롭 프레임(각 실행) |0 / 22 / 21|0 / 21 / 21|

초기화 시간은 약99.8% 감소했다. 첫 프레임 콜백은 약52.6% 단축됐다. 프레임당 매핑 코드는 바꾸지 않았고 p95는 동일했다. paint 표본은 전11/7/6개, 후28/9/9개로 적고 제한 환경이므로 평균의 작은 차이를 성능 회귀나 개선으로 일반화하지 않는다.

### 1.00초 목표와 측정 한계

**실제 표시 1.00초 달성은 이번 환경에서 확인하지 못했다.** 첫 프레임은 requestVideoFrameCallback 기준이며 중앙값1.934초였다. 영상 데이터 준비는0.973초로 기존 비활성 기록1.004초 수준에 접근했다. 이 두 지표는 서로 다르므로 loadeddata를 실제 표시 시간으로 바꿔 보고하지 않는다.

현재 내장 브라우저에서는 표시/비표시 상태와 포커스를 확인한 뒤에도 rAF 간격이 간헐적으로 약1,000ms까지 제한됐다. 초기 긴 작업을 없앤 뒤에도 loadeddata와 프레임 콜백 사이 약0.6~1초 간격이 남았다. 양쪽 조건에 프레임 드롭이 관측됐고 무드롭을 주장하지 않는다. 이 환경의 프레임 제한이 결과에 영향을 주며, GPU trace/하드웨어 카운터를 수집하지 않아 드롭의 단일 원인을 단정하지 않는다. 일반 전경 브라우저/실서비스에서 무드롭과1.00초 표시는 후속 실측이 필요하다. 이 제약을 해결하기 위해 제품에 강제 스크롤·추가 rAF·재생 효과를 넣지는 않았다.

이전 분석의 활성3.361초/비활성1.004초는 당시 계측 기록이다. 현재 측정과 프레임 스케줄링 상태가 달라 절대값을 직접 섞지 않는다. 이번 개선율은 현재 같은 프로토콜의 전후3회 비교에서 계산했다.

## 정밀도와 시각 검증

1. 기존 브라우저 SVG 표본과 저장된2,048개 중심/법선의 **최대 좌표 오차0**. 전경·후경 판정도 전부 동일하다.
2. 1920×1080에서 원래 렌더러와 새 데이터 렌더러를 위상0/0.125/0.375/0.75/0.999에 고정해 전경·후경 캔버스의 RGBA 바이트를 비교했다. 캔버스 읽기 상태를 맞춘 뒤 **5개 위상 모두 달라진 채널0개**였다.
3. 첫 캔버스 읽기에서 같은 최적화 전 코드끼리도 최대1/255 채널 차이가 관측됐다. 따라서 이 첫 읽기를 준비 단계로 분리했고, 좌표 정밀도를 낮추거나 이미지를 흐리게 조정하지 않았다. 전체8초를 매 픽셀 전수 검사한 것은 아니다.
4. 실제 영상 위에서 기존 링/로고 배치와 흐름을 확인했다.1440×900으로 변경해도 링과 전경canvas가 같은rect/너비660px/높이259.97px를 유지했고 가로overflow없음, 영상 재생중, poster없음, 정적 링opacity0, 콘솔error/warn없음을 확인했다.
5. 원래 렌더링/애니메이션 루프는 작업 전과 문자열 비교로 동일함을 확인했다. CSS와 다른 섹션JS도 기존 해시와 동일하다. PNG Fallback·흰색선·점선·새Glow를 추가하지 않았다.

## 남아 있는 비용

- 웨이브는256cell×2삼각형과 알파 마스크로 paint당514회 drawImage를 실행한다. 이 비용과 임시 배열 할당은 이번에 바꾸지 않아 질감·경계에 영향을 주지 않았다.
- 웨이브 SVG는 보이지 않는 전처리 원본으로만 남고, 런타임 SVG filter/mask/blur는 없다. Canvas destination-in 마스크2회만 유지한다. 정적 PNG는 소스이며 표시 opacity0이다.
- window.load나 영상 playing을 웨이브 시작 조건으로 사용하지 않는다. 영상 autoplay/muted/loop/playsinline/preload=auto/cover/center와 상하단200px 그라데이션은 유지한다.
- main.mp4는23,935,046bytes/1916×1080/H.264/24fps/10.0417초/AAC 트랙 포함이며 moov는offset32로 파일 앞에 있다. 영상은 재인코딩하지 않았다. 첫화면의 잔여 다른 초기작업과 네트워크·디코딩 비용은 별도 범위다.

## 데이터 재생성

프로젝트 루트에서 아래 명령을 실행한다.

\`\`\`powershell
node tools/build-main-wave-data.cjs
\`\`\`

표시되는 로컬 URL(http://127.0.0.1:8126/)을 브라우저로 열고 ‘좌표 데이터 생성’을 누른다. index.html의 main-wave-orbit 경로에서 기존과 같은 API/표본 수로 계산해 js/main-wave-data.js만 갱신한다. 완료 후Ctrl+C로 서버를 종료한다. 전처리 때만 약2초 계산하며 방문자의 페이지에서는 다시 계산하지 않는다. 원본 PNG/SVG는 도구가 수정하지 않는다.

기록: main-visual-optimization-runs.json(이번 전후 원자료), main-visual-geometry-verification.json(정밀도/픽셀 비교), main-visual-performance.json(이전 분석 원자료). file:// 직접 실행은 도구 제약으로 이번에 별도 검증하지 않았으나 런타임에 fetch/로컬 SVG 읽기는 추가하지 않았다. Commit·Push없음.
`;
fs.writeFileSync('reports/main-visual-performance.md',report);
let a=fs.readFileSync('AGENTS.md','utf8');const marker='- js/main-visual.js: Main Visual 웨이브 전용 초기화.';const line=a.split('\n').find(l=>l.startsWith(marker));a=a.replace(line,line+'\n- js/main-wave-data.js: main-visual.js 앞에 defer로 연결하는 사전 계산 좌표/법선/전경 판정 데이터. 2048개 표본과 기존 double 정밀도를 유지하며 페이지 실행·새로고침·resize에서 SVG 경로를 다시 계산하지 않는다. tools/build-main-wave-data.cjs는 경로 변경 시에만 실행하는 전처리 도구이며 웹 런타임에는 연결하지 않는다.');fs.writeFileSync('AGENTS.md',a);
let p=fs.readFileSync('PROGRESS.md','utf8');const entry=`## Main Visual — 사전 계산 경로 데이터 최적화

- 생성: js/main-wave-data.js, tools/build-main-wave-data.cjs. 수정: index.html, js/main-visual.js, AGENTS.md, PROGRESS.md, reports/main-visual-performance.md. reports/main-visual-optimization-runs.json/ main-visual-geometry-verification.json에 검증값을 기록했다. CSS·다른 섹션JS·원본에셋·영상은 수정하지 않았다.
- SVG API로 한 번 계산한2048개 중심/법선 및256개 전경 판정을196689byte JS 데이터로 저장했다. 반올림/Float32 변환없이 기존 JS Number 정밀도 유지. 런타임getTotalLength/getPointAtLength 제거,6400회→0회. resize도 기존scale 변환으로 같은 표본 재사용. 일반상대경로defer스크립트이며fetch없음.
- 기존8초 위상/좌표 보간/곡면 매핑/질감/마스크/전경·후경/로고 및 영상설정 유지. 원래 렌더링·애니메이션 루프 문자열 동일/CSS 및다른섹션JS 해시 동일확인. 배경PNG Fallback 추가없음.
- 정밀도: 최대좌표오차0/전경판정동일. 캔버스 읽기상태를 맞춘5개고정위상(0/.125/.375/.75/.999)에서전후RGBA채널차이0. 첫읽기는동일한원래코드끼리도최대1/255차이가있어준비단계로분리했다. 전체8초전수픽셀검사는아니다.
- 1920×1080/DPR1/Range/no-store/7초 계측을전후각3회수행. 초기화중앙값2202.5→4.5ms,경로/정점준비2199.2→0.7ms,첫영상프레임콜백4.081→1.934초,loadeddata3.139→0.973초. paint평균의실행별중앙값3.08→3.26ms/p95 4.8→4.8ms. 초기화약99.8%감소/첫콜백약52.6%단축.
- 브라우저rAF가간헐적으로약1초간격으로제한되는환경이었다. 영상드롭은전0/22/21·후0/21/21로관측됐다. 무드롭이나실제표시1.00초달성을주장하지않는다. 영상데이터준비는목표수준이나표시시점은일반전경브라우저에서추가실측필요. 기존분석3.361/1.004초와현재조건의절대값을섞지않는다. 원자료에예비계측/추가포커스계측을diagnosticRuns로별도구분했다.
- 1440×900 resize에서도링·전경크기/위치일치,가로overflow없음/영상재생/정적링opacity0/poster없음/콘솔error·warn없음. JS구문/데이터경로hash/표본수/유한값검사통과. file://직접실행은별도검증하지않았다. Commit·Push없음.

`;p=p.replace('## Main Visual — 초기 로딩 성능 분석 (구현 변경 없음)',entry+'## Main Visual — 초기 로딩 성능 분석 (구현 변경 없음)');fs.writeFileSync('PROGRESS.md',p);
console.log('Reports and rules updated.');
