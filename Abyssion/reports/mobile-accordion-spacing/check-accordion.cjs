// Local Chrome checks for 10-1; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = process.cwd();
const output = path.join(root, 'reports/mobile-accordion-spacing');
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
    const source = baseline && rel === 'index.html' ? path.join(output, 'before-index.html')
      : baseline && rel === 'js/common.js' ? path.join(output, 'before-common.js') : file;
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
  await send('Page.navigate', { url: 'http://127.0.0.1:8131/' + (baseline ? 'baseline/' : '') });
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
  await new Promise(r => server.listen(8131, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abyssion-mobile-common-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9231', '--remote-allow-origins=*', '--no-first-run', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i=0;i<100;i++) { try { pages=await (await fetch('http://127.0.0.1:9231/json')).json();break; } catch { await pause(100); } }
  assert.ok(pages);
  ws = new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('CSS.enable');
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});

  await size(400,912);await nav();await click('.header-toggle');await pause(100);
  const oldCSS=fs.readFileSync(path.join(output,'before-mobile.css'),'utf8');
  const useOld=async enabled=>{await evaluate(`(()=>{document.querySelector('link[href="./css/mobile.css"]').disabled=${enabled};document.querySelector('#old-css')?.remove();${enabled ? 'const s=document.createElement("style");s.id="old-css";s.media="(max-width:600px)";s.textContent='+JSON.stringify(oldCSS)+';document.head.append(s);' : ''}})()`);await pause(400);};
  const sample=()=>evaluate('(()=>{const nav=document.querySelector(".header-nav");const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y+nav.scrollTop,r.width,r.height]};return {nav:rect(nav),client:nav.clientWidth,offset:nav.offsetWidth,scrollbar:getComputedStyle(nav).scrollbarWidth,items:[...document.querySelectorAll(".header-menu-item")].map(e=>{const a=e.querySelector(".header-menu-link"),g=e.querySelector(".header-submenu"),links=g?[...g.querySelectorAll("a,button")]:[];return {button:rect(a),sub:links.map(rect),gap:links.length?e.getBoundingClientRect().bottom-1-links.at(-1).getBoundingClientRect().bottom:null,transition:getComputedStyle(e).transitionDuration,easing:getComputedStyle(e).transitionTimingFunction};})};})()');
  await useOld(true);const closedBefore=await sample();await useOld(false);const closedAfter=await sample();assert.deepEqual(closedAfter.items,closedBefore.items);report.closedUnchanged=true;report.groups=[];
  for(const [id,index] of [['explore-trigger',0],['reservation-trigger',2],['information-trigger',3]]){
    await useOld(true);await evaluate('document.querySelector("#'+id+'").click()');await pause(450);const before=await sample();await useOld(false);const after=await sample();
    assert.equal(Math.round(before.items[index].gap-after.items[index].gap),30);
    assert.deepEqual(after.items[index].button,before.items[index].button);
    assert.deepEqual(after.items[index].sub,before.items[index].sub);
    assert.equal(after.client,after.offset);assert.equal(after.scrollbar,'none');
    assert.equal(after.items[index].transition,'0.35s');assert.equal(after.items[index].easing,'ease-in-out');
    report.groups.push({id,beforeGap:before.items[index].gap,afterGap:after.items[index].gap,width:after.client});
    if(index===0)await shot('expanded-400');
    await evaluate('document.querySelector("#'+id+'").click()');await pause(400);
  }
  await size(400,320);await evaluate('document.querySelector("#explore-trigger").click();document.querySelector(".header-nav").scrollTop=0');await pause(450);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:200,y:270}]});
  for(let y=250;y>=90;y-=20){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200,y}]});await pause(40);}
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(500);
  report.touchScroll=await evaluate('document.querySelector(".header-nav").scrollTop');assert.ok(report.touchScroll>0);
  await evaluate('document.querySelector(".header-nav").scrollTop=0');await pause(150);
  await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:200,y:150,deltaX:0,deltaY:100});await pause(250);
  report.wheelScroll=await evaluate('document.querySelector(".header-nav").scrollTop');assert.ok(report.wheelScroll>0);
  const short=await sample();assert.equal(short.client,short.offset);assert.equal(short.client,closedAfter.client);report.widthStable=true;
  for(const width of [601,1025]){await size(width,912);await nav();await useOld(true);const before=await sample();await useOld(false);assert.deepEqual(await sample(),before);}
  report.nonMobileUnchanged=true;assert.equal(report.errors.length,0);console.log(JSON.stringify({groups:report.groups,touch:report.touchScroll,wheel:report.wheelScroll,nonMobileUnchanged:true,errors:0}));
}

main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(async()=>{
  fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(report,null,2));
  if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}
  chrome?.kill();server.close();
});
