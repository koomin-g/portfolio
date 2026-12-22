// Local Chrome checks for 10-5; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/mobile-vr');
const previous = process.argv.includes('--regression') ? JSON.parse(fs.readFileSync(path.join(output, 'checks.json'))) : null;
const report=(process.argv.includes('--finish')||process.argv.includes('--boundaries'))?{...JSON.parse(fs.readFileSync(path.join(output,'checks.json'))),errors:[]}:{mobile:[],regression:[],errors:[],requests:[],fullscreen:[],timelines:[]};delete report.failure;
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
  await send('Page.navigate', { url: 'http://127.0.0.1:8135/' + (baseline ? 'baseline/' : '') });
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
  await new Promise(r => server.listen(8135, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abyssion-mobile-common-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9235', '--remote-allow-origins=*', '--no-first-run', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i=0;i<100;i++) { try { pages=await (await fetch('http://127.0.0.1:9235/json')).json();break; } catch { await pause(100); } }
  assert.ok(pages);
  ws = new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('CSS.enable');
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});




 await send('Network.enable');
 ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.method==='Network.requestWillBeSent'&&/vr_0[234]\.mp4/.test(m.params.request.url))report.requests.push(m.params.request.url);});
 const entryPoints={intro:[350,750],whale:[850,160],jellyfish:[790,960]};
 const geometry=`(()=>{const q=s=>document.querySelector(s),rect=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height];};return {viewport:[innerWidth,innerHeight],scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth,section:rect(q('#vr-experience')),description:rect(q('.vr-description')),stage:rect(q('.vr-stage')),track:rect(q('.vr-track')),image:rect(q('.vr-background')),svg:rect(q('.vr-targets')),imageSrc:q('.vr-background').currentSrc,viewBox:q('.vr-targets').getAttribute('viewBox'),position:getComputedStyle(q('.vr-stage')).position,paths:[...q('.vr-targets').querySelectorAll('g.vr-creature')].map(g=>[g.dataset.content||g.dataset.experience,[...g.children].map(p=>p.getAttribute('d'))]),before:q('#vr-experience').getBoundingClientRect().top-q('#exhibition').getBoundingClientRect().bottom,after:q('#deep-archive').getBoundingClientRect().top-q('#vr-experience').getBoundingClientRect().bottom};})()`;
 const movie=name=>`(()=>{const q=s=>document.querySelector(s),v=q('[data-vr-scene="${name}"] video'),r=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height];},p=q('#vr-player'),c=getComputedStyle(v);return {viewport:[innerWidth,innerHeight],open:p.open,scroll:scrollY,focus:document.activeElement.dataset.content||document.activeElement.dataset.experience,time:v.currentTime,duration:v.duration,paused:v.paused,muted:v.muted,loop:v.loop,rate:v.playbackRate,source:v.getAttribute('src'),media:[v.videoWidth,v.videoHeight],fit:c.objectFit,crop:c.objectPosition,transform:c.transform,video:r(v),player:r(p),fade:getComputedStyle(p).transitionDuration,heading:r(q('.vr-player-heading')),logo:r(q('.vr-player-logo')),title:r(q('#vr-player-title')),controls:r(q('.vr-player-controls')),buttons:[...q('.vr-player-controls').children].map(r),play:r(v.parentElement.querySelector('.vr-intro-play')),guide:r(q('.vr-tablet-guide')),guideHidden:q('.vr-tablet-guide').hidden,guideText:q('.vr-tablet-guide').textContent,locked:document.documentElement.classList.contains('is-vr-active')};})()`;
 async function input(x,y){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 async function open(name){const [x,y]=entryPoints[name];const p=await evaluate(`(()=>{const m=document.querySelector('.vr-targets').getScreenCTM(),p=new DOMPoint(${x},${y}).matrixTransform(m);scrollBy(0,p.y-innerHeight/2);return {x:p.x,y:innerHeight/2};})()`);await pause(130);const saved=await evaluate('scrollY');await input(p.x,p.y);await until('document.querySelector("#vr-player").open');await until(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');return !v.paused&&v.currentTime>.1&&v.readyState>=2})()`);await pause(430);return saved;}
 async function close(name,saved){await click('.vr-player-exit');await until('!document.querySelector("#vr-player").open&&!document.documentElement.classList.contains("is-vr-restoring")');const g=await evaluate(movie(name));assert.equal(g.scroll,saved);assert.equal(g.focus,name==='intro'?'intro-video':name);assert.equal(g.time,0);assert.equal(g.source,null);assert.equal(g.paused,true);assert.equal(g.locked,false);}
 function ui(g){const [w,h]=g.viewport;for(const b of [...g.buttons,g.heading,g.title,g.play,g.guide])assert.ok(b[0]>=-.1&&b[1]>=-.1&&b[0]+b[2]<=w+.1&&b[1]+b[3]<=h+.1,'UI fit '+JSON.stringify(g));assert.ok(g.logo[1]+g.logo[3]<=g.title[1]+.1);for(const b of g.buttons){const t=g.title;assert.ok(b[0]+b[2]<=t[0]||t[0]+t[2]<=b[0]||b[1]+b[3]<=t[1]||t[1]+t[3]<=b[1],'title and controls overlap '+JSON.stringify(g));}assert.ok(g.logo[0]+g.logo[2]<=g.controls[0]+.1);assert.ok(g.title[1]+g.title[3]<g.play[1]);assert.ok(g.play[1]+g.play[3]<g.guide[1]);assert.ok(g.buttons.every(b=>b[2]>=44&&b[3]>=44));}
 if(process.argv.includes('--boundaries')){
  report.activeTablet=[];
  for(const name of ['whale','jellyfish','intro']){const states=[];for(const old of [true,false]){await size(601,912);await nav(old);const saved=await open(name);const g=await evaluate(movie(name));const {time,scroll,focus,...stable}=g;states.push(stable);await close(name,saved);}assert.deepEqual(states[1],states[0]);report.activeTablet.push({name,identical:true});}
  await size(400,912);await nav();const saved=await open('whale');report.activeBoundaries=[];for(const width of [601,1025,600,400]){await size(width,912);await pause(250);const g=await evaluate(movie('whale'));assert.equal(g.paused,false);assert.equal(g.guideHidden,width>1024);assert.equal(g.play[2]>0,width<=1024);if(width<=1024)assert.equal(g.transform,'none');else{await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:200,y:300,deltaX:0,deltaY:-200});await pause(250);assert.notEqual((await evaluate(movie('whale'))).transform,'none');}report.activeBoundaries.push({width,state:g});}await close('whale',saved);assert.equal(report.errors.length,0);console.log('Active Tablet parity and Mobile/Tablet/PC restoration passed');return;
 }
 for(const width of (process.argv.includes('--finish')?[]:[320,360,390,400,430,600])){
  await size(width,912);await nav();await pause(400);let g=await evaluate(geometry);assert.ok(g.imageSrc.endsWith('vr_01_pad.png'));assert.equal(g.viewBox,'0 0 1086 1448');assert.deepEqual(g.image,g.svg);assert.equal(g.position,'relative');assert.equal(g.stage[3],g.track[3]);assert.equal(g.overflow,0);assert.equal(g.before,150);assert.equal(g.after,150);assert.ok(Math.abs(g.stage[1]-g.description[1]-g.description[3]-80)<.1);assert.equal(await evaluate('[...document.querySelectorAll("#vr-player video")].some(v=>v.hasAttribute("src"))'),false);
  const hitPoints=[['intro-video',350,750],['whale',850,160],['whale',650,320],['jellyfish',790,960],['jellyfish',525,1010],[null,600,600],[null,750,500],[null,700,770]];
  const hits=[];for(const [expected,x,y] of hitPoints){const hit=await evaluate(`(()=>{const s=document.querySelector('.vr-targets'),p=new DOMPoint(${x},${y}).matrixTransform(s.getScreenCTM());scrollBy(0,p.y-innerHeight/2);const e=document.elementFromPoint(p.x,innerHeight/2)?.closest('.vr-creature');return e?.dataset.content||e?.dataset.experience||null;})()`);assert.equal(hit,expected,'point '+[width,x,y]);hits.push({x,y,expected,hit});}
  const row={width,geometry:g,hits,videos:[]};
  for(const name of ['whale','jellyfish','intro']){const saved=await open(name);g=await evaluate(movie(name));ui(g);assert.ok(g.muted&&g.loop&&!g.paused&&g.rate===1);assert.equal(g.fit,'cover');assert.equal(g.transform,'none');assert.equal(g.fade,'0.4s');assert.equal(g.guideHidden,false);if(name!=='intro')assert.equal(g.guideText,'화면을 좌우로 밀어 주변을 둘러보세요.');const play='[data-vr-scene="'+name+'"] .vr-intro-play';await click(play);await pause(150);const p=await evaluate(movie(name));assert.equal(p.paused,true);await pause(180);assert.equal((await evaluate(movie(name))).time,p.time);await click(play);await pause(180);assert.equal((await evaluate(movie(name))).paused,false);await click('.vr-player-mute');assert.equal((await evaluate(movie(name))).muted,false);await click('.vr-player-mute');assert.equal((await evaluate(movie(name))).muted,true);
    await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:200,y:300,deltaX:0,deltaY:-500});await pause(180);assert.equal((await evaluate(movie(name))).transform,'none');row.videos.push({name,state:g});if(width===400||width===320||width===600)await shot(name+'-'+width);await close(name,saved);
  }report.mobile.push(row);
 }
 if(!process.argv.includes('--finish')){
 await size(400,912);await nav();let g=await evaluate(geometry);const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:g.section[1]-130,width:400,height:1300,scale:1}});fs.writeFileSync(path.join(output,'selection-400.png'),Buffer.from(r.data,'base64'));
 // Keyboard focus keeps Soft Glow and Enter/ESC; touch selection clears pointer highlight.
 await evaluate(`document.querySelector('.vr-creature[data-content="intro-video"]').focus({preventScroll:true})`);await key('Tab','Tab',9);await pause(350);report.keyboard=await evaluate('({target:document.activeElement.dataset.experience,visible:document.activeElement.matches(":focus-visible"),glow:document.activeElement.classList.contains("is-highlighted")})');assert.equal(report.keyboard.target,'whale');assert.ok(report.keyboard.visible&&report.keyboard.glow);const keyboardScroll=await evaluate('scrollY');await key('Enter','Enter',13);await until('document.querySelector("#vr-player").open');await pause(450);await key('Escape','Escape',27);await until('!document.querySelector("#vr-player").open');assert.equal(await evaluate('scrollY'),keyboardScroll);
 // Video frame samples at six actual timestamps, with the current portrait cover crop.
 for(const name of ['whale','jellyfish','intro']){const saved=await open(name);const data=await evaluate(`(async()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');v.pause();const c=document.createElement('canvas');c.width=720;c.height=6*256;const g=c.getContext('2d'),percent=parseFloat(getComputedStyle(v).objectPosition)/100;g.fillStyle='#061321';g.fillRect(0,0,c.width,c.height);const times=Array.from({length:6},(_,i)=>Math.max(.01,Math.min(v.duration-.1,i*v.duration/5)));for(let i=0;i<6;i++){await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=times[i];});g.drawImage(v,0,i*256+24,400,225);const visibleWidth=v.videoHeight*400/912,left=(v.videoWidth-visibleWidth)*percent;g.drawImage(v,left,0,visibleWidth,v.videoHeight,440,i*256+24,99,225);g.font='16px sans-serif';g.fillStyle='white';g.fillText(times[i].toFixed(2)+'s, '+getComputedStyle(v).objectPosition,0,i*256+18);}return {data:c.toDataURL(),times};})()`);fs.writeFileSync(path.join(output,'timeline-'+name+'.png'),Buffer.from(data.data.split(',')[1],'base64'));report.timelines.push({name,times:data.times});await evaluate(`document.querySelector('[data-vr-scene="${name}"] video').play()`);await close(name,saved);}
 }
 let g;await size(400,912);await nav();report.fullscreen=[];
 // Native fullscreen request, looping, keyboard, and height/orientation changes.
 report.heights=[];
 for(const name of ['whale','jellyfish','intro']){let saved=await open(name);await evaluate(`(async()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=v.duration-.2;});if(v.paused)await v.play();})()`);await until(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');return v.currentTime<2&&!v.paused;})()`);await key(' ','Space',32);assert.equal((await evaluate(movie(name))).paused,true);await key(' ','Space',32);assert.equal((await evaluate(movie(name))).paused,false);await click('.vr-player-fullscreen');await pause(250);const f=await evaluate('({active:!!document.fullscreenElement,title:document.querySelector(".vr-player-fullscreen").title})');report.fullscreen.push({name,...f});if(f.active){await click('.vr-player-fullscreen');await pause(200);}
  for(const [w,h] of [[400,768],[600,400],[400,912]]){await size(w,h);g=await evaluate(movie(name));ui(g);assert.equal(g.paused,false);report.heights.push({name,...g});}await close(name,saved);
 }
 // Autoplay rejection retry and existing error handling.
 for(const name of ['whale','jellyfish','intro']){
  await evaluate(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video'),play=v.play.bind(v);v.dataset.testAutoplay=String(v.autoplay);v.autoplay=false;v.play=()=>{v.play=play;return Promise.reject(new DOMException('test','NotAllowedError'));};document.querySelector('#vr-experience').dispatchEvent(new CustomEvent('${name==='intro'?'vr:intro-request':'vr:request'}',{detail:{experience:'${name}'}}));})()`);await until('document.querySelector("#vr-player").open');await pause(450);assert.equal((await evaluate(movie(name))).paused,true);await click('[data-vr-scene="'+name+'"] .vr-intro-play');await until(`!document.querySelector('[data-vr-scene="${name}"] video').paused`);const saved=await evaluate('scrollY');await close(name,saved);await evaluate(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');v.autoplay=v.dataset.testAutoplay==='true';delete v.dataset.testAutoplay;})()`);
 }
 for(const name of ['whale','intro']){const saved=await open(name);await evaluate(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');v.src='./missing-vr.mp4';v.load();})()`);if(name==='whale'){await until('!document.querySelector("#vr-player").open');assert.equal(await evaluate('scrollY'),saved);}else{await until('document.querySelector(".vr-intro-video").error && document.querySelector(".vr-intro-status").textContent.includes("재생할 수")');assert.equal(await evaluate('document.querySelector(".vr-intro-video").hidden'),true);await shot('intro-failure');await close(name,saved);}}
 // Safe area emulation and passive gestures do not seek or scale the video.
 {const saved=await open('whale');const protocol=await(await fetch('http://127.0.0.1:9235/json/protocol')).json();const supported=protocol.domains.find(d=>d.domain==='Emulation').commands.some(c=>c.name==='setSafeAreaInsetsOverride');report.safeArea={supported};if(supported){await send('Emulation.setSafeAreaInsetsOverride',{insets:{top:44,left:20,right:34,bottom:34}});await pause(150);g=await evaluate(movie('whale'));ui(g);assert.ok(g.heading[1]>=44&&g.buttons.every(b=>b[1]>=44&&b[0]+b[2]<=366.1));report.safeArea.state=g;await shot('safe-area-400');await send('Emulation.setSafeAreaInsetsOverride',{insets:{}});}
 await evaluate('document.querySelector("#vr-whale-video").pause()');const before=await evaluate(movie('whale'));await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:160,y:400}]});await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:280,y:480}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const after=await evaluate(movie('whale'));assert.equal(after.time,before.time);assert.equal(after.transform,'none');report.noGestureSeek=true;await close('whale',saved);}
 // Compare settled layout and SVG paths against the exact pre-task implementation.
 const snap=`(()=>{const selectors=['.site-header','.main-visual','.about','.exhibition','.vr-experience','.vr-stage','.vr-background','.vr-targets','.deep-archive','.site-footer','.vr-player-heading','.vr-player-controls','.vr-tablet-guide'];return {paths:[...document.querySelectorAll('.vr-targets .vr-creature path')].map(e=>e.getAttribute('d')),boxes:selectors.map(s=>[s,[...document.querySelectorAll(s)].map(e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return {box:[b.x,b.y,b.width,b.height],style:[...c].filter(k=>!k.startsWith('--')).map(k=>[k,c.getPropertyValue(k)])};})])};})()`;
 for(const width of [601,768,1024,1025,1920]){await size(width,1080);await nav(true);await pause(450);const before=await evaluate(snap);await nav();await pause(450);const after=await evaluate(snap);assert.deepEqual(after,before,'regression '+width);report.regression.push(width);}
 assert.equal(report.errors.length,0);console.log(JSON.stringify({mobile:report.mobile.map(x=>x.width),regression:report.regression,fullscreen:report.fullscreen,errors:report.errors.length}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
