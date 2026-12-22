// Local Chrome checks for 10-1; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/mobile-about');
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
    const source = baseline && rel === 'css/mobile.css' ? path.join(output, 'before-mobile.css') : baseline && rel === 'js/main.js' ? path.join(output, 'before-main.js') : file;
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
  await send('Page.navigate', { url: 'http://127.0.0.1:8133/' + (baseline ? 'baseline/' : '') });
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
  await new Promise(r => server.listen(8133, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abyssion-mobile-common-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9233', '--remote-allow-origins=*', '--no-first-run', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i=0;i<100;i++) { try { pages=await (await fetch('http://127.0.0.1:9233/json')).json();break; } catch { await pause(100); } }
  assert.ok(pages);
  ws = new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('CSS.enable');
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});


 const state=`(()=>{const q=s=>document.querySelector(s),box=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height];},track=q('.about-story-track'),scene=q('.about-story'),c=getComputedStyle(track);return {viewport:[innerWidth,innerHeight],scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth,about:box(q('#about')),intro:box(q('.about-intro')),heading:box(q('.about-heading')),description:box(q('.about-description')),track:box(track),scene:box(scene),distance:parseFloat(c.getPropertyValue('--about-scroll-distance')),top:parseFloat(getComputedStyle(scene).top),dimension:scene.classList.contains('is-dimension'),imageOpacity:getComputedStyle(q('.about-story-image--dimension')).opacity,contents:[...document.querySelectorAll('.about-story-content')].map(e=>({box:box(e),opacity:getComputedStyle(e).opacity,inert:e.inert,hidden:e.getAttribute('aria-hidden'),text:e.innerText})),gapBefore:q('#about').getBoundingClientRect().top-q('#main-visual').getBoundingClientRect().bottom,gapAfter:q('#exhibition').getBoundingClientRect().top-q('#about').getBoundingClientRect().bottom};})()`;
 const snapshotAbout=`(()=>{const selectors=['.site-header','.main-visual','.main-visual-title','.about','.about-intro','.about-heading','.about-description','.about-story-track','.about-story','.about-story-content','.about-story-image','.exhibition','.exhibition-cards','.site-footer'];return selectors.map(s=>[s,[...document.querySelectorAll(s)].map(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {box:[b.x,b.y,b.width,b.height],styles:[...c].filter(k=>!k.startsWith('--')).map(k=>[k,c.getPropertyValue(k)])};})]);})()`;
 const scroll=async y=>{await evaluate('scrollTo(0,'+y+')');await pause(80);};
 const bounds=g=>{for(const content of g.contents){const [x,y,w,h]=content.box;assert.ok(x>=29.9&&x+w<=g.viewport[0]-29.9,JSON.stringify(content));assert.ok(y>=g.scene[1]-.1&&y+h<=g.scene[1]+g.scene[3]+.1,'vertical fit '+JSON.stringify(g));}};
 for(const width of [320,360,390,400,430,600]){
  await size(width,912);await nav();let g=await evaluate(state);assert.equal(g.overflow,0);assert.equal(g.gapBefore,150);assert.equal(g.gapAfter,150);assert.equal(g.distance,Math.min(720,Math.max(360,g.scene[3])));
  assert.ok(Math.abs(g.track[1]-g.description[1]-g.description[3]-80)<.1);
  const start=g.track[1]+g.scroll-g.top;
  await scroll(start);await pause(450);const first=await evaluate(state);assert.equal(first.dimension,false);bounds(first);await shot('origin-'+width);
  await scroll(start+g.distance*.51);await pause(70);const middle=await evaluate(state);await pause(450);const second=await evaluate(state);assert.equal(second.dimension,true);assert.equal(second.imageOpacity,'1');assert.ok(second.contents[0].inert&&!second.contents[1].inert);bounds(second);await shot('dimension-'+width);
  await scroll(start+g.distance*.49);await pause(450);assert.equal((await evaluate(state)).dimension,true);
  await scroll(start+g.distance*.47);await pause(450);const reverse=await evaluate(state);assert.equal(reverse.dimension,false);assert.equal(reverse.imageOpacity,'0');
  await scroll(start+g.distance+80);await pause(450);const release=await evaluate(state);assert.equal(release.dimension,true);assert.ok(release.scene[1]<release.top-70);assert.equal(release.gapAfter,150);
  report.mobile.push({width,first,middle,second,reverse,release});
 }
 await size(400,1231);await nav();let g=await evaluate(state);const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:g.about[1]-100,width:400,height:1235,scale:1}});fs.writeFileSync(path.join(output,'comparison-400.png'),Buffer.from(r.data,'base64'));
 report.heights=[];
 for(const height of [768,640,500,320,912]){
  await size(400,height);await nav();g=await evaluate(state);const start=g.track[1]+g.scroll-g.top;
  for(const p of [0,.6]){await scroll(start+g.distance*p);await pause(450);const a=await evaluate(state);bounds(a);assert.ok(a.contents.every(c=>c.box[1]>=50-.1&&c.box[1]+c.box[3]<=height+.1),'viewport fit '+JSON.stringify(a));report.heights.push(a);}
  await shot('height-'+height);
 }
 async function drag(from,to){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:200,y:from}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:200,y:from+(to-from)*i/16}]});await pause(35);}await pause(100);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 // Actual emulated touch scroll; no scripted scroll event for this check.
 await size(400,912);await nav();g=await evaluate(state);await scroll(g.track[1]-g.top);await drag(700,250);await pause(600);report.touch=await evaluate(state);assert.equal(report.touch.dimension,true);await drag(250,550);await pause(600);report.touchReverse=await evaluate(state);assert.equal(report.touchReverse.dimension,false);
 // Rapid reversal settles at the latest position after the running transition.
 g=await evaluate(state);const start=g.track[1]+g.scroll-g.top;await scroll(start+g.distance*.7);await scroll(start+g.distance*.2);await pause(1000);assert.equal((await evaluate(state)).dimension,false);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await scroll(start+g.distance*.8);report.reduced=await evaluate(state);assert.equal(report.reduced.imageOpacity,'1');await scroll(start);assert.equal((await evaluate(state)).imageOpacity,'0');await send('Emulation.setEmulatedMedia',{features:[]});
 await size(600,912);await nav();await size(601,912);await pause(450);assert.equal((await evaluate(state)).distance,1200);await size(400,912);await pause(450);assert.equal((await evaluate(state)).distance,720);report.breakpointRestoration=true;
 for(const width of [601,768,1024,1025,1920]){
  await size(width,1080);await nav(true);await pause(100);const before=await evaluate(snapshotAbout);await nav();await pause(100);const after=await evaluate(snapshotAbout);assert.deepEqual(after,before,'regression '+width);report.regression.push(width);
 }
 assert.equal(report.errors.length,0);console.log(JSON.stringify({mobile:report.mobile.map(x=>x.width),regression:report.regression,errors:report.errors.length}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});

