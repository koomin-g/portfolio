// Local Chrome checks for 10-4; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/mobile-exhibition');
const previous = process.argv.includes('--regression') ? JSON.parse(fs.readFileSync(path.join(output, 'checks.json'))) : null;
const report = process.argv.includes('--short') ? {...JSON.parse(fs.readFileSync(path.join(output, 'checks.json'))), errors: []} : { mobile: previous?.mobile || [], regression: [], errors: [] };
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
  await send('Page.navigate', { url: 'http://127.0.0.1:8134/' + (baseline ? 'baseline/' : '') });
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
  await new Promise(r => server.listen(8134, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abyssion-mobile-common-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9234', '--remote-allow-origins=*', '--no-first-run', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i=0;i<100;i++) { try { pages=await (await fetch('http://127.0.0.1:9234/json')).json();break; } catch { await pause(100); } }
  assert.ok(pages);
  ws = new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('CSS.enable');
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});



 const state=`(()=>{const q=s=>document.querySelector(s),b=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height];},gallery=q('.exhibition-gallery'),controls=q('.exhibition-controls');return {viewport:[innerWidth,innerHeight],scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth,section:b(q('#exhibition')),intro:b(q('.exhibition-intro')),description:b(q('.exhibition-description')),track:b(q('.exhibition-track')),gallery:b(gallery),controls:b(controls),hidden:controls.hidden,page:controls.querySelector('output').value,paused:q('.exhibition-playback').classList.contains('is-paused'),playback:b(q('.exhibition-playback')),transition:getComputedStyle(q('.exhibition-card')).transitionDuration,touchAction:getComputedStyle(q('.exhibition-cards')).touchAction,bars:[...q('.exhibition-bars').children].map(e=>e.classList.contains('is-current')),buttons:[...controls.querySelectorAll('button')].map(e=>b(e)),cards:[...q('.exhibition-cards').children].map(e=>({inert:e.inert,box:b(e),opacity:getComputedStyle(e).opacity,caption:b(e.querySelector('.exhibition-caption')),captionOpacity:getComputedStyle(e.querySelector('.exhibition-caption')).opacity,number:e.querySelector('.exhibition-number').textContent,name:e.querySelector('.exhibition-name').textContent,summary:e.querySelector('.exhibition-summary').textContent,image:e.querySelector('.exhibition-image').getAttribute('src'),crop:getComputedStyle(e.querySelector('.exhibition-image')).objectPosition})),gapBefore:q('#exhibition').getBoundingClientRect().top-q('#about').getBoundingClientRect().bottom,gapAfter:q('#vr-experience').getBoundingClientRect().top-q('#exhibition').getBoundingClientRect().bottom};})()`;
 const scroll=async y=>{await evaluate('scrollTo(0,'+y+')');await pause(100);};
 const settle=async()=>{await pause(650);return evaluate(state);};
 const page=()=>evaluate('document.querySelector(".exhibition-controls output").value');
 function sync(g){const i=g.cards.findIndex(c=>!c.inert);assert.equal(g.cards.filter(c=>!c.inert).length,1);assert.equal(g.page,String(i+1).padStart(2,'0')+' / 03');assert.deepEqual(g.bars,[0,1,2].map(n=>n===i));assert.equal(g.cards[i].number.trim(),String(i+1).padStart(2,'0'));assert.ok(g.cards[i].image.endsWith('exhibition_0'+(i+1)+'.png'));return i;}
 function bounds(g){for(const box of g.buttons){assert.ok(box[0]>=29.9&&box[0]+box[2]<=g.viewport[0]-29.9,'horizontal fit '+JSON.stringify(g));}for(const c of g.cards){assert.ok(c.caption[1]+c.caption[3]<=g.controls[1]+.1,'caption/control overlap '+JSON.stringify(g));}assert.equal(g.overflow,0);}
 async function drag(x1,y1,x2,y2){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y:y1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/16,y:y1+(y2-y1)*i/16}]});await pause(25);}await pause(100);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(50);}
 if(process.argv.includes('--short')){
   report.heights=[];
   for(const height of [768,640,500,320]){
     await size(400,height);await nav();let g=await evaluate(state);
     const base=g.gallery[1]-50;await scroll(base+(g.gallery[3]>height-50?300+g.gallery[3]-(height-50)+100:0));
     await click('.exhibition-playback');assert.equal((await evaluate(state)).paused,true);
     for(let i=0;i<3;i++){g=await settle();assert.equal(sync(g),i);bounds(g);const top=await evaluate('(()=>{const r=document.querySelector(".top-button").getBoundingClientRect();return [r.x,r.y,r.width,r.height];})()');
       for(const b of g.buttons){assert.ok(b[1]>=0&&b[1]+b[3]<=height);assert.ok(b[0]+b[2]<=top[0]||top[0]+top[2]<=b[0]||b[1]+b[3]<=top[1]||top[1]+top[3]<=b[1],'TOP overlap');}
       report.heights.push(g);await shot('height-'+height+'-slide-'+(i+1));await click('.exhibition-next');
     }
   }
   report.shortControlsReachable=true;console.log('Short viewport controls, native touches, and TOP separation passed');return;
 }
 for(const width of [320,360,390,400,430,600]){
  await size(width,912);await nav();let g=await evaluate(state);assert.equal(g.gapBefore,150);assert.equal(g.gapAfter,150);assert.ok(Math.abs(g.track[1]-g.description[1]-g.description[3]-80)<.1);await scroll(g.gallery[1]-50);await click('.exhibition-playback');g=await settle();assert.equal(g.paused,true);assert.equal(g.hidden,false);assert.equal(g.transition,'0.6s');assert.equal(g.touchAction,'pan-y pinch-zoom');sync(g);bounds(g);await shot('slide-01-'+width);
  const cases=[g];
  for(const n of [2,3,1]){await click('.exhibition-next');await pause(150);const mid=await evaluate(state);report.transitionSamples??=[];report.transitionSamples.push(mid);g=await settle();assert.equal(sync(g),n-1);bounds(g);cases.push(g);if(width===400)await shot('slide-0'+n+'-400');}
  await click('.exhibition-controls > button:first-child');g=await settle();assert.equal(sync(g),2);
  report.mobile.push({width,cases,previous:g});
 }
 await size(400,1316);await nav();let g=await evaluate(state);const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:g.section[1]-150,width:400,height:1330,scale:1}});fs.writeFileSync(path.join(output,'comparison-400.png'),Buffer.from(r.data,'base64'));
 // Native touch swipes and vertical page scrolling while manually paused.
 await size(400,912);await nav();g=await evaluate(state);await scroll(g.gallery[1]-50);await click('.exhibition-playback');await drag(310,650,90,650);g=await settle();assert.equal(sync(g),1);report.swipeLeft=g;await drag(90,650,310,650);g=await settle();assert.equal(sync(g),0);report.swipeRight=g;const oldScroll=g.scroll;await drag(180,700,215,370);g=await settle();assert.equal(sync(g),0);assert.ok(g.scroll>oldScroll+200);report.vertical=g;
 // Keyboard controls keep native focus-visible and manual pause.
 await scroll(g.track[1]+g.scroll-50);await evaluate('document.activeElement.blur()');await evaluate('document.querySelector(".exhibition-controls > button:first-child").focus({preventScroll:true})');await key('Tab','Tab',9);assert.equal(await evaluate('document.activeElement.className'),'exhibition-next');await key('Enter','Enter',13);g=await settle();assert.equal(sync(g),1);report.keyboardFocus=await evaluate('({visible:document.activeElement.matches(":focus-visible"),outline:getComputedStyle(document.activeElement).outlineStyle})');assert.equal(report.keyboardFocus.visible,true);assert.notEqual(report.keyboardFocus.outline,'none');await key('Tab','Tab',9);assert.equal(await evaluate('document.activeElement.className'),'exhibition-playback is-paused');await key(' ','Space',32);assert.equal((await evaluate(state)).paused,false);
 // Real-time auto loop: record output mutations and the 3-second intervals.
 await nav();g=await evaluate(state);await evaluate('window.slideTimes=[];new MutationObserver(()=>slideTimes.push({t:performance.now(),page:document.querySelector(".exhibition-controls output").value})).observe(document.querySelector(".exhibition-controls output"),{childList:true,subtree:true})');await scroll(g.gallery[1]-50);await until('slideTimes.length>=3');report.auto=await evaluate('slideTimes');assert.deepEqual(report.auto.slice(0,3).map(x=>x.page),['02 / 03','03 / 03','01 / 03']);for(let i=1;i<3;i++){const delta=report.auto[i].t-report.auto[i-1].t;assert.ok(delta>=2900&&delta<3300);}
 // Holding a touch cancels auto; release starts a fresh 3-second delay.
 await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:200,y:600}]});const held=await page();await pause(3250);assert.equal(await page(),held);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(2200);assert.equal(await page(),held);await until('document.querySelector(".exhibition-controls output").value!=='+JSON.stringify(held));report.holdAndResume=true;
 // A vertical pan cancels pointer events, but fingers held on screen still pause mobile auto.
 await nav();g=await evaluate(state);await scroll(g.gallery[1]-50);const verticalHeld=await page();await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:650}]});for(let i=1;i<=8;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:180,y:650-i*12}]});await pause(35);}await pause(3250);assert.equal(await page(),verticalHeld);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(2100);assert.equal(await page(),verticalHeld);await until('document.querySelector(".exhibition-controls output").value!=='+JSON.stringify(verticalHeld));report.verticalHoldAndResume=true;
 // Explicit pause persists through manual moves and more than one interval.
 await click('.exhibition-playback');await click('.exhibition-next');const pausedPage=await page();await pause(3250);assert.equal(await page(),pausedPage);assert.equal((await evaluate(state)).paused,true);await click('.exhibition-playback');await until('document.querySelector(".exhibition-controls output").value!=='+JSON.stringify(pausedPage));report.pauseAndResume=true;
 // Out of view stops the timer; reentry starts again.
 await scroll(0);const outside=await page();await pause(3250);assert.equal(await page(),outside);g=await evaluate(state);await scroll(g.gallery[1]+g.scroll-50);await pause(2000);assert.equal(await page(),outside);await until('document.querySelector(".exhibition-controls output").value!=='+JSON.stringify(outside));report.offscreenAndResume=true;
 report.heights=[];
 for(const height of [768,640,500,320]){await size(400,height);await nav();g=await evaluate(state);await scroll(g.gallery[1]-50);await click('.exhibition-playback');for(let i=0;i<3;i++){g=await settle();sync(g);bounds(g);report.heights.push(g);await click('.exhibition-next');}await shot('height-'+height);}
 await size(400,912);await nav();g=await evaluate(state);await scroll(g.gallery[1]-50);await click('.exhibition-playback');await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await click('.exhibition-next');g=await evaluate(state);assert.equal(g.transition,'0s');assert.equal(g.cards[1].opacity,'1');report.reduced=true;await send('Emulation.setEmulatedMedia',{features:[]});
 // Styles and geometry against the actual pre-change CSS/JS, above the mobile boundary.
 const snap=`(()=>{const selectors=['.site-header','.main-visual','.about','.about-story','.exhibition','.exhibition-track','.exhibition-cards','.exhibition-card','.exhibition-caption','.exhibition-controls','.exhibition-playback','.vr-stage','.site-footer'];return selectors.map(s=>[s,[...document.querySelectorAll(s)].map(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {box:[b.x,b.y,b.width,b.height],styles:[...c].filter(k=>!k.startsWith('--')).map(k=>[k,c.getPropertyValue(k)])};})]);})()`;
 for(const width of [601,768,1024,1025,1920]){await size(width,1080);await nav(true);await pause(400);const before=await evaluate(snap);await nav();await pause(400);const after=await evaluate(snap);assert.deepEqual(after,before,'regression '+width);report.regression.push(width);}
 await size(601,912);await nav();g=await evaluate(state);await scroll(g.gallery[1]-80);await click('.exhibition-playback',false);await click('.exhibition-next',false);g=await settle();assert.equal(sync(g),1);await size(600,912);await pause(650);assert.equal(sync(await evaluate(state)),1);await size(1025,912);await pause(650);g=await evaluate(state);assert.equal(g.hidden,true);assert.ok(g.cards.every(c=>!c.inert));await evaluate('document.querySelector(".exhibition-open").click()');await until('document.querySelector(".exhibition-gallery").classList.contains("is-expanded")');await key('Escape','Escape',27);assert.equal(await evaluate('document.querySelector(".exhibition-gallery").classList.contains("is-expanded")'),false);report.breakpointsAndPCExpand=true;
 assert.equal(report.errors.length,0);console.log(JSON.stringify({mobile:report.mobile.map(x=>x.width),regression:report.regression,auto:report.auto,errors:report.errors.length}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
