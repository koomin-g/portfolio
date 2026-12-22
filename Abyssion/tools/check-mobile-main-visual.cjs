// Local Chrome checks for 10-1; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/mobile-main-visual');
const previous = process.argv.includes('--regression') ? JSON.parse(fs.readFileSync(path.join(output, 'checks.json'))) : null;
const report = { mobile: previous?.mobile || [], regression: [], errors: [] };
const pause = ms => new Promise(r => setTimeout(r, ms));
const server = http.createServer((req, res) => {
  let rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\//, '');
  const baseline = rel.startsWith('baseline/');
  if (baseline) rel = rel.slice(9);
  if (!rel) rel = 'index.html';
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' }[path.extname(file)];
  try {
    const source = baseline && rel === 'css/mobile.css' ? path.join(output, 'before-mobile.css') : file;
    const data = fs.readFileSync(source);
    res.writeHead(200, { 'Content-Type': type || 'application/octet-stream', 'Content-Length': data.length, 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
let ws, send, evaluate, chrome;
async function until(expression) {
  for (let i = 0; i < 100; i++) { if (await evaluate(expression)) return; await pause(100); }
  throw Error('Timed out: ' + expression);
}
async function size(width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 600 });
  await evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  await pause(200);
}
async function nav(baseline = false) {
  await send('Page.navigate', { url: 'http://127.0.0.1:8132/' + (baseline ? 'baseline/' : '') });
  await until('document.readyState === "complete"');
  await pause(350);
}
async function click(selector, touch = true) {
  const point = await evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()`);
  if (touch) {
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
  }
}
async function key(key, code, windowsVirtualKeyCode) {
  const text = key === 'Enter' ? '\r' : key === ' ' ? ' ' : '';
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, text, unmodifiedText: text });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
}
async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(path.join(output, name + '.png'), Buffer.from(r.data, 'base64'));
}
const geometry = `(()=>{
  const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};};
  const header=document.querySelector('.site-header'),nav=document.querySelector('.header-nav'),top=document.querySelector('.top-button');
  return {viewport:[innerWidth,innerHeight],scroll:scrollY,header:rect(header),logo:rect(header.querySelector('.header-logo')),toggle:rect(header.querySelector('.header-toggle')),
    open:header.classList.contains('is-tablet-open'),locked:document.documentElement.classList.contains('is-mobile-menu-open'),bodyPosition:getComputedStyle(document.body).position,
    scrolled:header.classList.contains('is-scrolled'),nav:rect(nav),navScroll:nav.scrollTop,navHeight:nav.scrollHeight,top:rect(top),topVisible:top.classList.contains('is-visible'),
    footer:rect(document.querySelector('.site-footer')),overflow:document.documentElement.scrollWidth-innerWidth,
    footerOverflow:[...document.querySelectorAll('.site-footer *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&& (r.x<-.5||r.right>innerWidth+.5);}).map(e=>e.className),
    accordion:[...header.querySelectorAll('.header-menu-item')].map(e=>({box:rect(e),rows:getComputedStyle(e).gridTemplateRows,expanded:e.firstElementChild.getAttribute('aria-expanded')}))};
})()`;
const snapshot = `(()=>{
  const selectors=['.site-header','.header-inner','.header-logo','.header-nav','.header-menu-link','.header-submenu-link','.footer-inner','.footer-main','.footer-logo','.footer-heading','.footer-list','.footer-bottom','.top-button','.main-visual','.about-story','.exhibition-cards','.vr-stage','.archive-stage','.reservation-ticket','.floor-layout'];
  // Chromium may serialize this container's auto margins as zero despite identical boxes.
  return selectors.map(s=>[s,[...document.querySelectorAll(s)].map(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {box:[b.x,b.y,b.width,b.height],style:[...c].map(k=>[k,c.getPropertyValue(k)]).filter(([k])=>!k.startsWith('--')&&!(s==='.reservation-ticket'&&['margin-left','margin-right','margin-inline-start','margin-inline-end'].includes(k)))};})]);
})()`;
async function main() {
  await new Promise(r => server.listen(8132, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abyssion-mobile-common-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9232', '--remote-allow-origins=*', '--no-first-run', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i=0;i<100;i++) { try { pages=await (await fetch('http://127.0.0.1:9232/json')).json();break; } catch { await pause(100); } }
  assert.ok(pages);
  ws = new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('CSS.enable');
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});

  const layout = `(()=>{
    const selectors=['.main-visual','.main-visual-media','.main-visual-video','.main-visual-fallback','.main-visual-content','.main-visual-brand','.main-visual-title','.main-visual-wave-frame','.main-visual-wave-front','.main-visual-eyebrow','.main-visual-tagline'];
    return {viewport:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth-innerWidth,items:Object.fromEntries(selectors.map(s=>{const e=document.querySelector(s),b=e.getBoundingClientRect(),c=getComputedStyle(e);return [s,{box:[b.x,b.y,b.width,b.height],style:{font:c.fontSize,spacing:c.letterSpacing,position:c.objectPosition,fit:c.objectFit,transform:c.transform}}];}))};
  })()`;
  const video = `(()=>{const v=document.querySelector('.main-visual-video');return {time:v.currentTime,duration:v.duration,paused:v.paused,ready:v.readyState,autoplay:v.autoplay,muted:v.muted,loop:v.loop,inline:v.playsInline,frame:v.parentElement.classList.contains('has-video-frame'),fallback:getComputedStyle(document.querySelector('.main-visual-fallback')).opacity};})()`;
  for(const width of [320,360,390,400,430,600]){
    await size(width,912);await nav();
    await until('document.querySelector(".main-visual-media").classList.contains("has-video-frame")');await pause(400);
    const g=await evaluate(layout),v=await evaluate(video);assert.equal(g.overflow,0);assert.equal(g.items['.main-visual'].box[1],0);assert.equal(g.items['.main-visual'].box[3],912);
    for(const s of ['.main-visual-brand','.main-visual-title','.main-visual-eyebrow','.main-visual-tagline']){const [x,y,w,h]=g.items[s].box;assert.ok(x>=-.1&&x+w<=width+.1&&y>=50&&y+h<=912,s+JSON.stringify(g));}
    const upper=g.items['.main-visual-eyebrow'].box,brand=g.items['.main-visual-brand'].box,lower=g.items['.main-visual-tagline'].box;assert.ok(upper[1]+upper[3]<brand[1]&&brand[1]+brand[3]<lower[1],'non-overlap');
    assert.ok(v.autoplay&&v.loop&&v.muted&&v.inline&&!v.paused&&v.frame);assert.equal(v.fallback,'0');
    const hash=await evaluate('document.querySelector(".main-visual-wave-front").toDataURL()');await pause(160);
    assert.notEqual(await evaluate('document.querySelector(".main-visual-wave-front").toDataURL()'),hash,'wave animation');
    await shot('main-'+width);report.mobile.push({width,layout:g,video:v});
  }
  await size(400,912);await nav();await until('document.querySelector(".main-visual-media").classList.contains("has-video-frame")');
  await evaluate('document.querySelector(".main-visual-video").pause()');await pause(350);assert.equal((await evaluate(video)).fallback,'1');await shot('fallback-400');
  await evaluate('document.querySelector(".main-visual-video").play()');await until('document.querySelector(".main-visual-media").classList.contains("has-video-frame")');
  await evaluate('document.querySelector(".main-visual-video").currentTime=document.querySelector(".main-visual-video").duration-.2');await pause(850);report.loop=await evaluate(video);assert.ok(report.loop.time<2&&!report.loop.paused);
  report.heights=[];
  for(const height of [768,640,320,912]){await size(400,height);const g=await evaluate(layout);assert.equal(g.items['.main-visual'].box[3],height);for(const s of ['.main-visual-brand','.main-visual-eyebrow','.main-visual-tagline']){const [x,y,w,h]=g.items[s].box;assert.ok(x>=0&&x+w<=400+.1&&y>=50&&y+h<=height);}const upper=g.items['.main-visual-eyebrow'].box,brand=g.items['.main-visual-brand'].box,lower=g.items['.main-visual-tagline'].box;assert.ok(upper[1]+upper[3]<brand[1]&&brand[1]+brand[3]<lower[1],'short viewport non-overlap');report.heights.push(g);await shot('height-'+height);}
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await pause(100);
  report.reduced=await evaluate('(()=>{const q=s=>getComputedStyle(document.querySelector(s));return {png:q(".main-visual-wave").opacity,front:q(".main-visual-wave-front").display,back:q(".main-visual-wave-texture").display,transition:q(".main-visual-fallback").transitionDuration};})()');assert.equal(report.reduced.front,'none');assert.equal(report.reduced.png,'1');assert.equal(report.reduced.transition,'0s');
  await send('Emulation.setEmulatedMedia',{features:[]});
  await evaluate('document.querySelector(".main-visual-video source").src="./missing-main.mp4";document.querySelector(".main-visual-video").load()');await until('document.querySelector(".main-visual-fallback").complete');await pause(500);report.failureFallback=await evaluate(video);assert.equal(report.failureFallback.frame,false);assert.equal(report.failureFallback.fallback,'1');await shot('failure-400');
  for(const width of [601,768,1024,1025,1920]){
    await size(width,1080);await nav(true);const before=await evaluate(layout);await nav();const after=await evaluate(layout);assert.deepEqual(after,before);report.regression.push(width);
  }
  assert.equal(report.errors.length,0);console.log(JSON.stringify({mobile:report.mobile.map(x=>x.width),regression:report.regression,errors:report.errors.length}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{
 fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(report,null,2));
 if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();
});
