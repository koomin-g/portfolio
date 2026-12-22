// Local Chrome checks for 10-6; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/mobile-archive');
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
    const source = baseline && ['index.html','css/mobile.css','js/main.js'].includes(rel) ? path.join(output, {'index.html':'before-index.html','css/mobile.css':'before-mobile.css','js/main.js':'before-main.js'}[rel]) : file;
    const data = fs.readFileSync(source);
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





 const coords=[[200,900],[470,650],[740,880]];
 const geometry=`(()=>{const q=s=>document.querySelector(s),r=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height];},s=q('.archive-scene'),im=s.querySelector('image');return {viewport:[innerWidth,innerHeight],scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth,section:r(q('#deep-archive')),scene:r(s),copy:r(q('.archive-copy')),description:r(q('.archive-description')),track:r(q('.archive-track')),stage:r(q('.archive-stage')),position:getComputedStyle(q('.archive-stage')).position,image:im.getAttribute('href'),viewBox:s.getAttribute('viewBox'),imageSize:[im.getAttribute('width'),im.getAttribute('height')],paths:[...q('#deep-archive').querySelectorAll('.archive-target')].map(e=>e.getAttribute('points')),before:q('#deep-archive').getBoundingClientRect().top-q('#vr-experience').getBoundingClientRect().bottom,after:q('#reservation').getBoundingClientRect().top-q('#deep-archive').getBoundingClientRect().bottom,notice:document.querySelectorAll('.archive-disclaimer').length};})()`;
 const panelState=`(()=>{const q=s=>document.querySelector(s),r=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height];},d=q('#archive-dialog'),p=q('.archive-panel'),sc=q('.archive-panel-scroll'),c=getComputedStyle(p);return {viewport:[innerWidth,innerHeight],open:d.open,visible:d.classList.contains('is-visible'),index:p.dataset.creature,scroll:scrollY,focus:document.activeElement.dataset.creature,locked:document.documentElement.classList.contains('is-archive-active'),position:r(q('.archive-panel-position')),panel:r(p),opacity:c.opacity,transform:c.transform,duration:c.transitionDuration,easing:c.transitionTimingFunction,filter:c.filter,backdrop:getComputedStyle(d,'::backdrop').backgroundColor,overlayDuration:getComputedStyle(d,'::backdrop').transitionDuration,scroller:r(sc),scrollTop:sc.scrollTop,scrollHeight:sc.scrollHeight,clientHeight:sc.clientHeight,scrollbar:sc.offsetWidth-sc.clientWidth,scrollbarStyle:getComputedStyle(sc).scrollbarWidth,columns:getComputedStyle(q('.archive-facts > div')).gridTemplateColumns,name:q('#archive-creature-name').textContent,english:q('.archive-creature-en').textContent,facts:[...q('.archive-facts').querySelectorAll('dd')].map(e=>e.textContent),font:getComputedStyle(q('.archive-facts')).fontSize,page:q('.archive-page').textContent,close:r(q('.archive-close')),prev:r(q('.archive-prev')),next:r(q('.archive-next')),pageBox:r(q('.archive-page')),image:r(q('.archive-creature-image')),nameBox:r(q('#archive-creature-name')),factsBox:r(q('.archive-facts'))};})()`;
 async function input(x,y){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 async function open(index){const [x,y]=coords[index];const p=await evaluate(`(()=>{const p=new DOMPoint(${x},${y}).matrixTransform(document.querySelector('.archive-scene').getScreenCTM());scrollBy(0,p.y-innerHeight/2);return {x:p.x,y:innerHeight/2};})()`);await pause(120);const saved=await evaluate('scrollY');await input(p.x,p.y);await until('document.querySelector("#archive-dialog").open');await pause(100);const mid=await evaluate(panelState);await until('getComputedStyle(document.querySelector(".archive-panel")).opacity==="1"&&getComputedStyle(document.querySelector(".archive-panel")).transform==="none"');return {saved,mid,active:await evaluate(panelState)};}
 async function close(index,saved,how='button'){if(how==='escape')await key('Escape','Escape',27);else if(how==='outside')await input(10,10);else await click('.archive-close');await pause(110);const mid=await evaluate(panelState);await until('!document.querySelector("#archive-dialog").open&&!document.documentElement.classList.contains("is-archive-restoring")');const after=await evaluate(panelState);assert.equal(after.scroll,saved);assert.equal(after.focus,String(index));assert.equal(after.locked,false);return {mid,after};}
 function ui(g){const [w,h]=g.viewport,b=g.position;assert.ok(b[0]>=-.1&&b[1]>=15.9&&b[0]+b[2]<=w+.1&&b[1]+b[3]<=h-15.9);assert.ok(Math.abs(b[0]+b[2]/2-w/2)<.1&&Math.abs(b[1]+b[3]/2-h/2)<.1);assert.equal(g.font,'16px');assert.equal(g.scrollbar,0);assert.equal(g.scrollbarStyle,'none');assert.equal(g.locked,true);assert.ok(g.duration.split(',').every(x=>x.trim()==='0.5s'));assert.ok(g.easing.split(',').every(x=>x.trim()==='ease-in-out'));for(const r of [g.close,g.nameBox,g.factsBox])assert.ok(r[0]>=b[0]&&r[0]+r[2]<=b[0]+b[2]+.1);}
 function direction(g,index){if(g.transform==='none')return;const a=g.transform.match(/-?[\d.]+/g).map(Number),x=a[4],y=a[5];if(index===0)assert.ok(x<0&&Math.abs(y)<.1);if(index===1)assert.ok(y<0&&Math.abs(x)<.1);if(index===2)assert.ok(x>0&&Math.abs(y)<.1);}
 async function scrollBottom(){const b=await evaluate('(()=>{const b=document.querySelector(".archive-panel-scroll").getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height*.7};})()');await send('Input.dispatchMouseEvent',{type:'mouseWheel',...b,deltaX:0,deltaY:900});await pause(180);}
 if(process.argv.includes('--layout')){
  report.layoutAudit=[];
  for(const width of [320,360,390,400,430,600]){await size(width,912);await nav();const r=await open(0),old=report.mobile.find(x=>x.width===width).panels[0].active;ui(r.active);for(const prop of ['image','nameBox','factsBox','position','font','page'])assert.deepEqual(r.active[prop],old[prop],'unchanged content geometry '+prop);const inset=r.active.close[1]-r.active.position[1];assert.ok(inset>=10&&inset<=16,'close inset '+inset);report.layoutAudit.push({width,inset,active:r.active});await shot('panel-0-'+width);await close(0,r.saved);}
  await size(400,320);await nav();const r=await open(0);await scrollBottom();const after=await evaluate(panelState);assert.ok(after.scrollTop>0);assert.ok(Math.abs(after.close[1]-r.active.close[1])<.1);await close(0,r.saved);report.fixedCloseWhileScrolling=true;console.log('Content geometry unchanged; close-button position and internal scrolling passed');return;
 }
 for(const width of [320,360,390,400,430,600]){
  await size(width,912);await nav();await pause(350);const g=await evaluate(geometry);assert.equal(g.image,'./images/archive_mobile.png');assert.equal(g.viewBox,'0 236 860 1360');assert.equal(g.position,'relative');assert.equal(g.track[3],g.stage[3]);assert.equal(g.overflow,0);assert.equal(g.before,150);assert.equal(g.after,150);assert.equal(g.notice,1);assert.ok(Math.abs(g.scene[1]-g.description[1]-g.description[3]-80)<.1);
  const points=[[0,200,900],[1,470,650],[2,740,880],[null,200,600],[null,500,950],[null,720,1150],[1,650,670],[2,700,740]];const hits=[];
  for(const [wanted,x,y] of points){const hit=await evaluate(`(()=>{const p=new DOMPoint(${x},${y}).matrixTransform(document.querySelector('.archive-scene').getScreenCTM());scrollBy(0,p.y-innerHeight/2);return document.elementFromPoint(p.x,innerHeight/2)?.closest('.archive-target')?.dataset.creature??null;})()`);assert.equal(hit,wanted===null?null:String(wanted),'hit '+[width,x,y]);hits.push({x,y,wanted,hit});}
  const row={width,geometry:g,hits,panels:[]};
  for(let i=0;i<3;i++){const r=await open(i);ui(r.active);assert.equal(r.active.index,String(i));assert.equal(r.active.page,'0'+(i+1)+' / 03');assert.equal(r.active.opacity,'1');assert.equal(r.active.transform,'none');assert.ok(r.active.backdrop.endsWith('0.65)'));direction(r.mid,i);const saved=r.saved;if(r.active.scrollHeight>r.active.clientHeight){await scrollBottom();const sc=await evaluate(panelState);assert.ok(sc.scrollTop>0);assert.equal(sc.scroll,saved);}if(width===400||width===320||width===600)await shot('panel-'+i+'-'+width);const end=await close(i,saved);direction(end.mid,i);row.panels.push({...r,end});}report.mobile.push(row);
 }
 await size(400,912);await nav();const g=await evaluate(geometry);const pic=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:g.section[1]-150,width:400,height:1140,scale:1}});fs.writeFileSync(path.join(output,'selection-400.png'),Buffer.from(pic.data,'base64'));
 // Cycle, queued inputs, off-panel close, keyboard, and dark backdrop during content changes.
 let r=await open(0);const saved=r.saved;await scrollBottom();await click('.archive-next');await pause(130);report.switchingMid=await evaluate(panelState);assert.ok(report.switchingMid.backdrop.endsWith('0.65)'));await pause(1050);assert.equal((await evaluate(panelState)).index,'1');await scrollBottom();await click('.archive-next');await pause(1100);assert.equal((await evaluate(panelState)).index,'2');await scrollBottom();await click('.archive-next');await pause(1100);assert.equal((await evaluate(panelState)).index,'0');await close(0,saved,'outside');
 r=await open(1);await key('ArrowLeft','ArrowLeft',37);await pause(1100);assert.equal((await evaluate(panelState)).index,'0');await close(1,r.saved,'escape');
 // Small heights scroll internally; wheel input does not move the underlying document.
 report.heights=[];
 for(const height of [768,640,400,320]){await size(400,height);await nav();r=await open(0);ui(r.active);await scrollBottom();let p=await evaluate(panelState);if(p.scrollHeight>p.clientHeight)assert.ok(p.scrollTop>0);assert.equal(p.scroll,r.saved);assert.ok(p.next[1]>=p.position[1]&&p.next[1]+p.next[3]<=p.position[1]+p.position[3]+.1);await click('.archive-next');await pause(1100);assert.equal((await evaluate(panelState)).index,'1');assert.equal((await evaluate(panelState)).scrollTop,0);report.heights.push({height,state:p});await shot('height-'+height);await close(0,r.saved);}
 // Breakpoint restoration and pre-change PC/Tablet layouts and SVG coordinates.
 const snap=`(()=>{const selectors=['.site-header','.main-visual','.about','.exhibition','.vr-stage','.deep-archive','.archive-stage','.archive-scene','.archive-copy','.archive-guidance','.reservation','.floor-layout','.site-footer'];return {paths:[...document.querySelectorAll('.archive-target')].map(e=>e.getAttribute('points')),image:document.querySelector('.archive-scene image').getAttribute('href'),boxes:selectors.map(s=>[s,[...document.querySelectorAll(s)].map(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {box:[b.x,b.y,b.width,b.height],styles:[...c].filter(k=>!k.startsWith('--')).map(k=>[k,c.getPropertyValue(k)])};})])};})()`;
 for(const width of [601,768,1024,1025,1920]){await size(width,1080);await nav(true);await pause(400);const before=await evaluate(snap);await nav();await pause(400);const after=await evaluate(snap);assert.deepEqual(after,before,'regression '+width);report.regression.push(width);}
 // Active Tablet/PC layouts and native close-button hit areas remain identical.
 const activeSnap=`(()=>{const selectors=['.archive-panel-position','.archive-panel','.archive-creature-image','#archive-creature-name','.archive-creature-en','.archive-facts','.archive-page','.archive-close','.archive-prev','.archive-next'];return selectors.map(s=>{const e=document.querySelector(s),b=e.getBoundingClientRect(),c=getComputedStyle(e);return [s,[b.x,b.y,b.width,b.height],[...c].filter(k=>!k.startsWith('--')).map(k=>[k,c.getPropertyValue(k)])];});})()`;
 report.activeRegression=[];
 for(const width of [601,1025]){const frames=[];for(const before of [true,false]){await size(width,1080);await nav(before);await evaluate(`document.querySelector('.archive-target[data-creature="0"]').dispatchEvent(new MouseEvent("click",{bubbles:true}))`);await until('document.querySelector("#archive-dialog").classList.contains("is-visible")');await pause(650);frames.push(await evaluate(activeSnap));const hit=await evaluate('(()=>{const b=document.querySelector(".archive-close").getBoundingClientRect();return [[4,4],[4,40],[40,40]].every(([x,y])=>document.elementFromPoint(b.x+x,b.y+y)?.closest(".archive-close"));})()');assert.equal(hit,true);await click('.archive-close',false);await until('!document.querySelector("#archive-dialog").open');}assert.deepEqual(frames[1],frames[0]);report.activeRegression.push(width);}
 // Keyboard opens a card, scrolls the mobile content area, and restores focus.
 await size(400,400);await nav();await evaluate(`document.querySelector('.archive-target[data-creature="0"]').focus({preventScroll:true})`);await key('Tab','Tab',9);report.keyboard=await evaluate('({index:document.activeElement.dataset.creature,visible:document.activeElement.matches(":focus-visible"),filter:getComputedStyle(document.activeElement).filter})');assert.equal(report.keyboard.index,'1');assert.equal(report.keyboard.visible,true);await key('Enter','Enter',13);await until('document.querySelector("#archive-dialog").classList.contains("is-visible")');await pause(650);const keyScroll=await evaluate('scrollY');await key('Tab','Tab',9);assert.equal(await evaluate('document.activeElement.className'),'archive-prev');await evaluate('document.querySelector(".archive-panel-scroll").focus({preventScroll:true})');await key('ArrowDown','ArrowDown',40);await pause(200);assert.ok((await evaluate(panelState)).scrollTop>0);await close(1,keyScroll,'escape');
 await size(400,912);await nav();await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});r=await open(2);assert.ok(r.active.duration.split(',').every(x=>x.trim()==='0s'));await close(2,r.saved);await send('Emulation.setEmulatedMedia',{features:[]});report.reduced=true;
 assert.equal(report.errors.length,0);console.log(JSON.stringify({mobile:report.mobile.map(x=>x.width),regression:report.regression,errors:report.errors.length}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
