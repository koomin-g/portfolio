// Local Chrome checks for 10-6; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/mobile-archive-entry');
fs.mkdirSync(output,{recursive:true});
const previous = process.argv.includes('--regression') ? JSON.parse(fs.readFileSync(path.join(output, 'checks.json'))) : null;
const report=process.argv.includes('--layout')?{...JSON.parse(fs.readFileSync(path.join(output,'checks.json'))),errors:[]}:{mobile:[],regression:[],errors:[],extra:[]};delete report.failure;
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
    const data = baseline && ['css/mobile.css','js/main.js'].includes(rel) ? fs.readFileSync(path.join(output, rel.endsWith('.css') ? 'before-mobile.css' : 'before-main.js')) : fs.readFileSync(file);
    const range=/bytes=(\d+)-(\d*)/.exec(req.headers.range||'');
    if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),data.length-1):data.length-1;res.writeHead(206,{'Content-Type':type,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-store'});res.end(data.subarray(start,end+1));}
    else {res.writeHead(200,{'Content-Type':type||'application/octet-stream','Content-Length':data.length,'Accept-Ranges':'bytes','Cache-Control':'no-store'});res.end(data);}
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
  await send('Page.navigate', { url: 'http://127.0.0.1:8136/' + (baseline ? 'baseline/' : '') });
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
  await new Promise(r => server.listen(8136, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abyssion-mobile-common-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9236', '--remote-allow-origins=*', '--no-first-run', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i=0;i<100;i++) { try { pages=await (await fetch('http://127.0.0.1:9236/json')).json();break; } catch { await pause(100); } }
  assert.ok(pages);
  ws = new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('CSS.enable');
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});







 const snap="(()=>{const r=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(n=>Math.round(n*100)/100)};return {boxes:['.site-header','.main-visual','.about','.exhibition','.vr-stage','.deep-archive','.archive-stage','.archive-scene','.archive-copy','.archive-guidance','.reservation','.floor-layout','.site-footer'].map(s=>[s,r(document.querySelector(s))]),paths:[...document.querySelectorAll('.archive-target')].map(e=>e.getAttribute('points')),images:[...document.querySelectorAll('.archive-scene image')].map(e=>['href','x','y','width','height'].map(k=>e.getAttribute(k))),order:[...document.querySelectorAll('.archive-card')].map(e=>e.querySelector('polygon').dataset.creature),text:document.querySelector('.archive-copy').textContent+document.querySelector('.archive-guidance').textContent}})()";
 const tap=async(x,y)=>{const p=await evaluate('(()=>{let p=new DOMPoint('+x+','+y+').matrixTransform(document.querySelector(".archive-scene").getScreenCTM());scrollBy(0,p.y-innerHeight/2);p=new DOMPoint('+x+','+y+').matrixTransform(document.querySelector(".archive-scene").getScreenCTM());return {x:p.x,y:p.y,hit:document.elementFromPoint(p.x,p.y)?.dataset.creature}})()');await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});return p.hit;};
 const closePanel=async(escape=false)=>{if(escape)await key('Escape','Escape',27);else await click('.archive-close');await until('!document.querySelector("#archive-dialog").open');await pause(150);};
 report.mobile=[];report.regression=[];
 for(const width of [320,360,390,400,430,600,601,768,1024,1025,1920]){
  await size(width,854);await nav(true);await evaluate('document.fonts.ready.then(()=>true)');await pause(200);const before=await evaluate(snap);
  await nav();await evaluate('document.fonts.ready.then(()=>true)');await pause(200);const after=await evaluate(snap);
  assert.deepEqual(after.boxes,before.boxes,'unchanged boxes '+width);assert.equal(after.text,before.text);
  if(width>600){assert.deepEqual(after,before,'unchanged PC/Tablet '+width);report.regression.push(width);console.log('regression',width);continue;}
  assert.equal(after.images[0][0],'./images/archive_bk_mobile.png');assert.deepEqual(after.order,['1','0','2']);
  await evaluate('document.querySelector(".archive-scene").scrollIntoView({block:"start"})');
  await until('document.querySelector(".archive-scene").classList.contains("is-entering")');
  const animations=await evaluate('[...document.querySelectorAll(".archive-card")].map(e=>{const c=getComputedStyle(e);const a=e.getAnimations()[0];a.pause();a.currentTime=100;return {id:e.querySelector("polygon").dataset.creature,duration:c.animationDuration,delay:c.animationDelay,easing:c.animationTimingFunction,from:a.effect.getKeyframes()[0].transform}})');
  for(const a of animations){assert.equal(a.duration,'0.85s');assert.equal(a.delay,{'0':'0.3s','1':'0s','2':'0.6s'}[a.id]);assert.equal(a.easing,'cubic-bezier(0.22, 1, 0.36, 1)');assert.equal(a.from,{'0':'translateX(-64px)','1':'translateY(-48px)','2':'translateX(64px)'}[a.id]);}
  await pause(100);
  assert.equal(await evaluate('getComputedStyle([...document.querySelectorAll(".archive-card")].find(e=>e.querySelector("polygon").dataset.creature==="2")).visibility'),'hidden');
  const sampled=[];
  if(width===400){for(const time of [100,400,700]){await evaluate('[...document.querySelectorAll(".archive-card")].forEach(e=>e.getAnimations()[0].currentTime='+time+')');await pause(60);sampled.push(await evaluate('[...document.querySelectorAll(".archive-card")].map(e=>({id:e.querySelector("polygon").dataset.creature,opacity:getComputedStyle(e).opacity,transform:getComputedStyle(e).transform,visibility:getComputedStyle(e).visibility}))'));await shot('entry-'+time+'-400');}}
  await evaluate('[...document.querySelectorAll(".archive-card")].forEach(e=>e.getAnimations().forEach(a=>a.play()))');
  if(width===400){assert.equal(await tap(500,650),'1');await until('document.querySelector("#archive-dialog").classList.contains("is-visible")');await pause(600);await closePanel();}
  await pause(1700);
  assert.equal(await evaluate('Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)'),0);
  const bounds=await evaluate('[...document.querySelectorAll(".archive-card image")].map(e=>{const r=e.getBoundingClientRect();return [r.x,r.right]})');for(const [l,r]of bounds)assert.ok(l>=-.1&&r<=width+.1);
  if([320,400,600].includes(width))await shot('panels-'+width);
  for(const [i,x,y]of [[0,220,940],[1,500,650],[2,720,910]]){
   assert.equal(await tap(x,y),String(i));await until('document.querySelector("#archive-dialog").classList.contains("is-visible")');await pause(650);
   assert.equal(await evaluate('document.querySelector(".archive-panel").dataset.creature'),String(i));assert.equal(await evaluate('document.querySelectorAll(".archive-card.is-mouse-hover").length'),0);
   assert.ok(await evaluate('[...document.querySelectorAll(".archive-card image")].every(e=>getComputedStyle(e).filter==="none")'));
   if(width===400)await shot('detail-'+i+'-400');await closePanel(i===1);
  }
  const overlap=[];for(const [x,y]of [[350,780],[650,790]]){const hit=await evaluate('(()=>{let p=new DOMPoint('+x+','+y+').matrixTransform(document.querySelector(".archive-scene").getScreenCTM());scrollBy(0,p.y-innerHeight/2);p=new DOMPoint('+x+','+y+').matrixTransform(document.querySelector(".archive-scene").getScreenCTM());return document.elementFromPoint(p.x,p.y)?.dataset.creature})()');overlap.push(hit);}assert.deepEqual(overlap,['0','2']);
  await evaluate('scrollTo(0,0)');await pause(150);await evaluate('document.querySelector(".archive-scene").scrollIntoView()');await pause(200);assert.equal(await evaluate('document.querySelector(".archive-scene").classList.contains("is-entering")'),false);
  report.mobile.push({width,animations,bounds,sampled,overlap});console.log('mobile',width);
 }
 await size(400,854);await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await nav();await evaluate('document.querySelector(".archive-scene").scrollIntoView()');await pause(600);assert.ok(await evaluate('[...document.querySelectorAll(".archive-card")].every(e=>getComputedStyle(e).opacity==="1"&&getComputedStyle(e).animationName==="none")'));assert.equal(await tap(220,940),'0');await until('document.querySelector("#archive-dialog").classList.contains("is-visible")');await closePanel();report.reduced=true;
 assert.equal(report.errors.length,0);console.log(JSON.stringify({mobile:report.mobile.map(r=>r.width),regression:report.regression,reduced:report.reduced,errors:report.errors.length}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
