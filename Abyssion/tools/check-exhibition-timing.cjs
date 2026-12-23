// Focused real-time Chrome check; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/exhibition-timing');
const pause = ms => new Promise(r => setTimeout(r, ms));
const report = { widths: [], errors: [] };
const oldSource = fs.readFileSync(path.join(output, 'before-main.js'), 'utf8');
assert.equal(fs.readFileSync(path.join(root, 'js/main.js'), 'utf8'), oldSource.replace('setTimeout(() => showSlide(1), 3000)', 'setTimeout(() => showSlide(1), 6000)'), 'only timer literal changed');
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'index.html';
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  try {
    const data = fs.readFileSync(file);
    const type = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.mp4':'video/mp4', '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.woff2':'font/woff2' }[path.extname(file)] || 'application/octet-stream';
    const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    if (range) {
      const start=Number(range[1]), end=range[2] ? Math.min(Number(range[2]),data.length-1) : data.length-1;
      res.writeHead(206,{'Content-Type':type,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Accept-Ranges':'bytes','Content-Length':end-start+1});
      res.end(data.subarray(start,end+1));
    } else { res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}); res.end(data); }
  } catch { res.writeHead(404); res.end(); }
});
let chrome, ws, send, evaluate;
async function until(expression, timeout=10000) {
  for(let i=0;i<timeout/100;i++){if(await evaluate(expression))return;await pause(100);}
  throw Error('Timed out: '+expression);
}
async function click(selector) {
  const p=await evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
const state = `(()=>{const cards=[...document.querySelectorAll('.exhibition-card')];return {time:performance.now(),page:document.querySelector('.exhibition-controls output').value,paused:document.querySelector('.exhibition-playback').classList.contains('is-paused'),transition:getComputedStyle(cards[0]).transitionDuration,videos:cards.map(c=>{const v=c.querySelector('video');return {active:!c.inert,paused:v.paused,time:v.currentTime,duration:v.duration,playing:c.classList.contains('is-playing')}})}})()`;
async function waitChange(previous, since) {
  await until(`document.querySelector('.exhibition-controls output').value!==${JSON.stringify(previous)}`,9000);
  const next=await evaluate(state);
  const changes=await evaluate('window.exhibitionChanges');
  const elapsed=changes.at(-1).time-since;
  assert.ok(elapsed>=5900 && elapsed<7500,'6-second interval: '+elapsed);
  return {elapsed,page:next.page};
}
async function checkWidth(width) {
  await send('Emulation.setDeviceMetricsOverride',{width,height:950,deviceScaleFactor:1,mobile:width<=600});
  await send('Page.navigate',{url:'http://127.0.0.1:8142/'});await pause(300);
  await until('document.readyState==="complete"');await evaluate('document.fonts.ready.then(()=>true)');
  await evaluate(`window.exhibitionChanges=[];new MutationObserver(()=>window.exhibitionChanges.push({time:performance.now(),page:document.querySelector('.exhibition-controls output').value})).observe(document.querySelector('.exhibition-controls output'),{childList:true,subtree:true});document.querySelector('.exhibition-gallery').scrollIntoView({block:'center'});`);
  await until("document.querySelector('.exhibition-card:not([inert]) video').currentTime>0.2");
  const result={width,initial:await evaluate(state)};
  report.widths.push(result);
  assert.equal(result.initial.transition,'0.6s');
  let page, since, s;
  if (!process.argv.includes('--swipe-only')) {
  await pause(3300);assert.equal((await evaluate(state)).page,result.initial.page,'no 3s advance');
  await until('window.exhibitionChanges.length>=1',7000);
  let log=await evaluate('window.exhibitionChanges');
  const first=log.at(-1);result.firstChange=first;
  result.auto=[];
  page=first.page; since=first.time;
  for(let i=0;i<2;i++){const next=await waitChange(page,since);result.auto.push(next);page=next.page;since=(await evaluate('window.exhibitionChanges')).at(-1).time;}
  assert.equal(page,'01 / 03');
  console.log(width,'automatic 01→02→03→01',JSON.stringify(result.auto));

  await pause(3200);await click('.exhibition-next');
  s=await evaluate(state);since=s.time;page=s.page;
  await pause(3400);assert.equal((await evaluate(state)).page,page,'arrow resets timer');
  result.arrow=await waitChange(page,since);
  console.log(width,'arrow reset',result.arrow.elapsed);
  }

  const p=await evaluate("(()=>{const r=document.querySelector('.exhibition-cards').getBoundingClientRect();return {x:r.x+r.width*.75,y:Math.max(120,r.y+r.height*.35),end:r.x+r.width*.25}})()");
  await pause(2000);
  const swipePrevious=(await evaluate(state)).page;
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y}]});
  for(let i=1;i<=8;i++)await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p.x+(p.end-p.x)*i/8,y:p.y}]});
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  s=await evaluate(state);assert.equal(Number(s.page.slice(0,2)),Number(swipePrevious.slice(0,2))%3+1,'native swipe advances one slide');
  since=s.time;page=s.page;await pause(3400);assert.equal((await evaluate(state)).page,page,'swipe resets timer');
  result.swipe=await waitChange(page,since);console.log(width,'swipe reset',result.swipe.elapsed);
  result.swipe.before=swipePrevious;result.swipe.after=s.page;
  if (process.argv.includes('--swipe-only')) return;

  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y}]});
  page=(await evaluate(state)).page;await pause(6500);assert.equal((await evaluate(state)).page,page,'hold pauses timer');
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});since=(await evaluate(state)).time;
  result.hold=await waitChange(page,since);console.log(width,'hold/release',result.hold.elapsed);

  await click('.exhibition-playback');assert.equal((await evaluate(state)).paused,true);
  await click('.exhibition-next');page=(await evaluate(state)).page;await pause(6500);assert.equal((await evaluate(state)).page,page,'manual pause survives arrow');
  await click('.exhibition-playback');since=(await evaluate(state)).time;
  result.resume=await waitChange(page,since);console.log(width,'manual pause/resume',result.resume.elapsed);

  await evaluate('scrollTo(0,0)');await pause(300);page=(await evaluate(state)).page;
  await pause(6500);s=await evaluate(state);assert.equal(s.page,page);assert.ok(s.videos.every(v=>v.paused),'offscreen videos paused');
  await evaluate("document.querySelector('.exhibition-gallery').scrollIntoView({block:'center'})");since=(await evaluate(state)).time;
  result.reentry=await waitChange(page,since);
  await until("document.querySelector('.exhibition-card:not([inert]) video').currentTime>0.2");
  result.final=await evaluate(state);assert.ok(result.final.videos.some(v=>v.active&&!v.paused&&v.playing));assert.ok(result.final.videos.every(v=>v.active||v.paused));
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,`playing-${width}.png`),Buffer.from(shot.data,'base64'));
  console.log(width,'offscreen/reentry',result.reentry.elapsed,'video playback passed');
}
async function main() {
  await new Promise(r=>server.listen(8142,'127.0.0.1',r));
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'abyssion-exhibition-timing-'));
  chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--remote-debugging-port=9242','--remote-allow-origins=*','--no-first-run','--disable-extensions',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
  let pages;for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9242/json')).json();break;}catch{await pause(100);}}
  assert.ok(pages);
  ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Runtime.enable');await send('Page.enable');await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  for(const width of [768,400])await checkWidth(width);
  assert.equal(report.errors.length,0);
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(output,process.argv.includes('--swipe-only')?'swipe-checks.json':'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
