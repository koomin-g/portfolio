// Local Chrome/CDP checks; no runtime dependency or website connection.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn, execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/tablet-vr');
fs.mkdirSync(output, { recursive: true });
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const prefix = execFileSync('git', ['rev-parse', '--show-prefix'], { cwd: root, encoding: 'utf8' }).trim();
const baseline = name => execFileSync('git', ['show', `HEAD:${prefix}${name}`], { cwd: root });
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let rel = decodeURIComponent(url.pathname).replace(/^\//, '') || 'index.html';
  const old = rel.startsWith('baseline/');
  if (old) rel = rel.slice(9) || 'index.html';
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  const type = ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' })[path.extname(file)] || 'application/octet-stream';
  try {
    const data = old && ['index.html', 'css/tablet.css', 'js/main.js'].includes(rel) ? baseline(rel) : fs.readFileSync(file);
    const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    if (range) {
      const start = Number(range[1]), end = range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${data.length}`, 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
      res.end(data.subarray(start, end + 1));
    } else {
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': data.length, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' }); res.end(data);
    }
  } catch { res.writeHead(404); res.end(); }
});
let chrome, ws, send, evaluate;
const report = { checks: [], errors: [], videos: [], crops: [] };
async function until(expression, timeout = 15000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) { if (await evaluate(expression)) return; await pause(100); }
  throw Error(`Timeout: ${expression}`);
}
async function size(width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await pause(150);
}
async function navigate(prefix = '') {
  await send('Page.navigate', { url: `http://127.0.0.1:8127/${prefix}` });
  await until('document.readyState === "complete"');
}
async function shot(name, clip) {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: Boolean(clip), ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
  fs.writeFileSync(path.join(output, `${name}.png`), Buffer.from(result.data, 'base64'));
}
async function click(selector, touch = false) {
  const point = await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()`);
  await input(point, touch);
}
async function input({ x, y }, touch = false) {
  if (touch) {
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }
}
const keys = { whale: [850, 160], jellyfish: [900, 930], intro: [350, 750] };
async function open(name, touch = false) {
  const [x, y] = keys[name];
  const point = await evaluate(`(()=>{const s=document.querySelector('.vr-targets'),m=s.getScreenCTM();const p=new DOMPoint(${x},${y}).matrixTransform(m);window.scrollBy(0,p.y-innerHeight/2);return {x:p.x,y:innerHeight/2};})()`);
  await pause(120);
  const saved = await evaluate('({x:scrollX,y:scrollY})');
  await input(point, touch);
  await until(`document.querySelector('#vr-player').open && !document.querySelector('[data-vr-scene="${name}"]').hidden`);
  await until(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');return !v.paused && v.currentTime>0.1 && v.readyState>=2;})()`);
  await pause(450);
  return saved;
}
async function close(name, saved) {
  await click('.vr-player-exit');
  await until('!document.querySelector("#vr-player").open && !document.documentElement.classList.contains("is-vr-restoring")');
  const result = await evaluate(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');return {x:scrollX,y:scrollY,focus:document.activeElement.dataset.content||document.activeElement.dataset.experience,paused:v.paused,time:v.currentTime,src:v.getAttribute('src'),locked:document.documentElement.classList.contains('is-vr-active')};})()`);
  assert.equal(result.y, saved.y); assert.equal(result.x, saved.x);
  assert.equal(result.focus, name === 'intro' ? 'intro-video' : name);
  assert.equal(result.src, null); assert.equal(result.time, 0); assert.equal(result.paused, true); assert.equal(result.locked, false);
}
async function sampleFrames(name) {
  const data = await evaluate(`(async()=>{
    const v=document.querySelector('[data-vr-scene="${name}"] video');v.pause();
    const times=Array.from({length:6},(_,i)=>Math.min(v.duration-0.08,i*v.duration/5));
    const c=document.createElement('canvas');c.width=1000;c.height=6*224;
    const g=c.getContext('2d');g.fillStyle='#061321';g.fillRect(0,0,c.width,c.height);
    for(let i=0;i<times.length;i++){
      await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=Math.max(0.01,times[i]);});
      g.drawImage(v,0,i*224+24,320,180);g.font='16px sans-serif';g.fillStyle='white';g.fillText(times[i].toFixed(2)+'s',0,i*224+18);
      [0.5,0.65,0.8,0.95].forEach((p,j)=>{
        const w=v.videoHeight*1024/1418,x=(v.videoWidth-w)*p;
        g.drawImage(v,x,0,w,v.videoHeight,328+j*166,i*224+24,144,199);
        g.fillText(Math.round(p*100)+'%',328+j*166,i*224+18);
      });
    }
    v.currentTime=0;await v.play();return c.toDataURL('image/png');
  })()`);
  fs.writeFileSync(path.join(output, `timeline-${name}.png`), Buffer.from(data.split(',')[1], 'base64'));
}
const controlState = name => `(()=>{
  const v=document.querySelector('[data-vr-scene="${name}"] video');
  const scene=v.parentElement,button=scene.querySelector('.vr-intro-play');
  const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};};
  return {time:v.currentTime,paused:v.paused,muted:v.muted,loop:v.loop,rate:v.playbackRate,media:[v.videoWidth,v.videoHeight,v.duration],
    transform:getComputedStyle(v).transform,fit:getComputedStyle(v).objectFit,position:getComputedStyle(v).objectPosition,
    playVisible:!!button && button.getClientRects().length>0,pressed:button?.getAttribute('aria-pressed'),
    heading:rect(document.querySelector('.vr-player-heading')),controls:rect(document.querySelector('.vr-player-controls')),
    buttons:[...document.querySelectorAll('.vr-player-controls button')].map(rect),viewport:[innerWidth,innerHeight],
    fade:getComputedStyle(document.querySelector('#vr-player')).transitionDuration};
})()`;
async function space() {
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
}
async function verify() {
  for (const [width,height] of [[1024,1418],[820,1180],[768,1024],[601,950]]) {
    await size(width,height);
    const geometry=await evaluate(`(()=>{const a=document.querySelector('.vr-background'),s=document.querySelector('.vr-targets'),stage=document.querySelector('.vr-stage'),b=a.getBoundingClientRect(),r=s.getBoundingClientRect();return {image:a.currentSrc,viewBox:s.getAttribute('viewBox'),imageBox:[b.x,b.width,b.height],svgBox:[r.x,r.width,r.height],sticky:getComputedStyle(stage).position,track:getComputedStyle(stage.parentElement).height,stage:getComputedStyle(stage).height,overflow:document.documentElement.scrollWidth>innerWidth};})()`);
    assert.ok(geometry.image.endsWith('/vr_01_pad.png'));
    assert.equal(geometry.viewBox,'0 0 1086 1448');assert.deepEqual(geometry.imageBox,geometry.svgBox);
    assert.ok(Math.abs(geometry.imageBox[2]/geometry.imageBox[1]-4/3)<0.001);
    assert.equal(geometry.sticky,'relative');assert.equal(geometry.track,geometry.stage);assert.equal(geometry.overflow,false);
    report.checks.push({width,height,geometry});
    await evaluate('window.scrollTo(0,0)');
    const selectionClip=await evaluate(`(()=>{const b=document.querySelector('.vr-experience').getBoundingClientRect();return {x:0,y:b.y+scrollY,width:${width},height:b.height};})()`);
    await shot(`selection-${width}`,selectionClip);
    for (const name of Object.keys(keys)) {
      const saved=await open(name,true);
      const state=await evaluate(controlState(name));
      if(width===1024){report.videos.push({name,...state});await shot(`portrait-${name}-1024`);}
      if(width===601)await shot(`portrait-${name}-601`);
      assert.equal(state.muted,true);assert.equal(state.loop,true);assert.equal(state.rate,1);
      assert.equal(state.playVisible,true);assert.equal(state.pressed,'true');assert.equal(state.fit,'cover');assert.equal(state.fade,'0.4s');
      assert.ok(state.heading.x+state.heading.w<=state.controls.x,'Heading/controls separate');
      for(const box of [...state.buttons,state.heading,state.controls]) {
        assert.ok(box.x>=0 && box.y>=0 && box.x+box.w<=width+0.1 && box.y+box.h<=height+0.1,'UI inside viewport');
      }
      assert.ok(state.buttons.every(b=>b.w>=44 && b.h>=44));
      const play=`[data-vr-scene="${name}"] .vr-intro-play`;
      await click(play,true);await pause(300);
      const stopped=await evaluate(controlState(name));assert.equal(stopped.paused,true);assert.equal(stopped.pressed,'false');
      await pause(250);assert.equal((await evaluate(controlState(name))).time,stopped.time);
      await click(play,true);await pause(350);assert.ok((await evaluate(controlState(name))).time>stopped.time);
      await click('.vr-player-mute',true);assert.equal((await evaluate(controlState(name))).muted,false);
      await click('.vr-player-mute',true);assert.equal((await evaluate(controlState(name))).muted,true);
      await space();assert.equal((await evaluate(controlState(name))).paused,true);
      await space();await pause(200);assert.equal((await evaluate(controlState(name))).paused,false);
      const before=(await evaluate(controlState(name))).transform;
      await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:width/2,y:height/2,deltaY:-200,deltaX:0});await pause(220);
      assert.equal((await evaluate(controlState(name))).transform,before,'Tablet wheel does not zoom');
      if(width===1024) {
        const loop=await evaluate(`new Promise(resolve=>{const v=document.querySelector('[data-vr-scene="${name}"] video');let last=v.currentTime;const start=performance.now();const t=setInterval(()=>{const now=v.currentTime;if(now+0.4<last){clearInterval(t);resolve({wrapped:true,from:last,to:now,elapsed:performance.now()-start});}else if(performance.now()-start>(v.duration+2)*1000){clearInterval(t);resolve({wrapped:false});}last=now;},80);})`);
        assert.equal(loop.wrapped,true);report.checks.push({name,width,nativeLoop:loop});
      }
      await click('.vr-player-fullscreen',true);await pause(350);
      if(!await evaluate('!!document.fullscreenElement')) {await click('.vr-player-fullscreen');await pause(350);}
      const fullscreen=await evaluate('!!document.fullscreenElement');
      const fullscreenDetails=await evaluate(`({enabled:document.fullscreenEnabled,title:document.querySelector('.vr-player-fullscreen').title,focused:document.hasFocus(),activation:navigator.userActivation.isActive})`);
      if(fullscreen){await click('.vr-player-fullscreen',true);await pause(350);assert.equal(await evaluate('document.querySelector("#vr-player").open'),true);}
      report.checks.push({width,name,fullscreen,fullscreenDetails,state});
      // Rotate with the dialog open, then return without reloading or resetting playback.
      await size(Math.max(width,height>1024?1024:height),Math.min(width,768));
      const rotated=await evaluate(controlState(name));
      assert.equal(rotated.fit,'cover');assert.equal(rotated.paused,false);assert.ok(rotated.heading.x+rotated.heading.w<=rotated.controls.x);
      if(width===1024)await shot(`landscape-${name}-1024`);
      await size(width,height);
      await close(name,saved);
      const mouseSaved=await open(name);await close(name,mouseSaved);
    }
    // Real mouse hover and keyboard-visible focus on the original selectable nodes.
    const hover=await evaluate(`(()=>{const s=document.querySelector('.vr-targets'),p=new DOMPoint(850,160).matrixTransform(s.getScreenCTM());scrollBy(0,p.y-innerHeight/2);return {x:p.x,y:innerHeight/2};})()`);
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',...hover});await pause(350);
    assert.equal(await evaluate(`document.querySelector('.vr-creature[data-experience="whale"]').classList.contains('is-highlighted')`),true);
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:2,y:height-2});
    await evaluate(`document.querySelector('.vr-creature[data-experience="jellyfish"]').focus({preventScroll:true})`);await pause(350);
    assert.equal(await evaluate(`document.activeElement.matches(':focus-visible') && document.activeElement.classList.contains('is-highlighted')`),true);
    const keyboardScroll=await evaluate('scrollY');
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    await until('document.querySelector("#vr-player").open');await pause(450);
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await until('!document.querySelector("#vr-player").open && !document.documentElement.classList.contains("is-vr-restoring")');
    assert.equal(await evaluate('scrollY'),keyboardScroll);
    assert.equal(await evaluate('document.activeElement.dataset.experience'),'jellyfish');
    const points={whale:[[250,185],[900,120],[600,320]],'intro-video':[[350,750],[510,645],[470,850]],jellyfish:[[900,930],[520,1015],[230,1080],[380,1260]]};
    for(const [key,list] of Object.entries(points))for(const [x,y] of list){
      const hit=await evaluate(`(()=>{const p=new DOMPoint(${x},${y}).matrixTransform(document.querySelector('.vr-targets').getScreenCTM());scrollBy(0,p.y-innerHeight/2);const e=document.elementFromPoint(p.x,innerHeight/2)?.closest('.vr-creature');return e?.dataset.content||e?.dataset.experience;})()`);
      assert.equal(hit,key,`Silhouette ${key} at ${x},${y}, width ${width}`);
    }
    for(const [x,y] of [[650,650],[100,350],[700,700]]){
      const fish=await evaluate(`(()=>{const p=new DOMPoint(${x},${y}).matrixTransform(document.querySelector('.vr-targets').getScreenCTM());scrollBy(0,p.y-innerHeight/2);return !!document.elementFromPoint(p.x,innerHeight/2)?.closest('.vr-creature');})()`);
      assert.equal(fish,false,'Fish/background are not selectable');
    }
    report.checks.push({width,mouseAndTouch:true,keyboardEnterEscape:true,silhouetteSamples:10,fishExcluded:true});
  }
  // Compare unchanged section geometry/styles and PC VR paths against HEAD.
  const snapshot=`(()=>{const props=['display','position','width','height','fontSize','fontWeight','lineHeight','gap','padding','marginTop','backgroundColor'];const selectors=['.site-header','.header-inner','.about','.about-heading','.about-story','.exhibition','.exhibition-cards','.deep-archive','.archive-stage','.reservation','.reservation-ticket','.floor-guide','.floor-layout','.footer-inner'];return Object.fromEntries(selectors.map(q=>{const s=getComputedStyle(document.querySelector(q));return[q,Object.fromEntries(props.map(p=>[p,s[p]]))];}));})()`;
  const vrSnapshot=`(()=>{const a=document.querySelector('.vr-background'),s=document.querySelector('.vr-targets');return {image:a.currentSrc.split('/').pop(),viewBox:s.getAttribute('viewBox'),paths:[...s.querySelectorAll('.vr-creature path')].map(p=>p.getAttribute('d')),stage:getComputedStyle(document.querySelector('.vr-stage')).position};})()`;
  for(const [width,height] of [[600,950],[601,950],[768,1024],[820,1180],[1024,1418],[1025,950],[1920,1080]]) {
    await size(width,height);await navigate('baseline/');const old=await evaluate(snapshot);const oldVR=await evaluate(vrSnapshot);
    await navigate();const current=await evaluate(snapshot);assert.deepEqual(current,old,`Other section styles unchanged at ${width}`);
    if(width<=600||width>=1025) {assert.deepEqual(await evaluate(vrSnapshot),oldVR);assert.equal(await evaluate(`getComputedStyle(document.querySelector('.vr-tablet-playbar')).display`),'none');}
    report.checks.push({width,baselineOtherSections:true,desktopVRPaths:width<=600||width>=1025});
  }
  // Test browser-policy rejection without changing media source files or PC behavior.
  await size(820,1180);
  for(const name of Object.keys(keys)) {
    await evaluate(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');v.autoplay=false;window.originalPlay=HTMLMediaElement.prototype.play;window.rejectNext=true;HTMLMediaElement.prototype.play=function(){if(this===v && window.rejectNext){window.rejectNext=false;return Promise.reject(new DOMException('Test policy rejection','NotAllowedError'));}return window.originalPlay.call(this);};})()`);
    await evaluate(`document.querySelector('#vr-experience').dispatchEvent(new CustomEvent('${name==='intro'?'vr:intro-request':'vr:request'}',{detail:{experience:'${name}'}}))`);
    await until('document.querySelector("#vr-player").open');await pause(500);
    assert.equal((await evaluate(controlState(name))).paused,true);
    await click(`[data-vr-scene="${name}"] .vr-intro-play`,true);
    await until(`!document.querySelector('[data-vr-scene="${name}"] video').paused`);
    await click('.vr-player-exit');await until('!document.querySelector("#vr-player").open');await pause(120);
    await evaluate('HTMLMediaElement.prototype.play=window.originalPlay');report.checks.push({name,autoplayRetry:true});
  }
}
async function main() {
  await new Promise(resolve => server.listen(8127, '127.0.0.1', resolve));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abyssion-tablet-vr-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9224', '--remote-allow-origins=*', `--user-data-dir=${profile}`, '--no-first-run', '--disable-extensions', 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i = 0; i < 100; i++) { try { pages = await (await fetch('http://127.0.0.1:9224/json')).json(); break; } catch { await pause(100); } }
  assert.ok(pages, 'Chrome started');
  ws = new WebSocket(pages.find(page => page.type === 'page').webSocketDebuggerUrl);
  await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
  let id = 0; const pending = new Map();
  ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id) { const item = pending.get(message.id); pending.delete(message.id); message.error ? item.reject(Error(JSON.stringify(message.error))) : item.resolve(message.result); }
    else if (message.method === 'Runtime.exceptionThrown') report.errors.push(message.params.exceptionDetails);
  });
  send = (method, params = {}) => new Promise((resolve, reject) => { const next = ++id; pending.set(next, { resolve, reject }); ws.send(JSON.stringify({ id: next, method, params })); });
  evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await size(1024, 1418); await navigate();
  if(process.argv.includes('--ui') || process.argv.includes('--bottom')) {
    const uiFolder=process.argv.includes('--bottom')?'tablet-vr-bottom':'tablet-vr-ui';
    const uiOutput=path.join(root,'reports',uiFolder);
    const uiShot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(uiOutput,name+'.png'),Buffer.from(r.data,'base64'));};
    const uiState=`(()=>{const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};};const p=document.querySelector('#vr-player');return {logo:rect(p.querySelector('.vr-player-logo')),title:rect(p.querySelector('h2')),titleFont:getComputedStyle(p.querySelector('h2')).fontSize,titleWeight:getComputedStyle(p.querySelector('h2')).fontWeight,divider:rect(p.querySelector('.vr-player-divider')),controls:[...p.querySelectorAll('.vr-player-controls button')].map(rect),icons:[...p.querySelectorAll('.vr-player-controls button svg')].map(e=>({rect:rect(e),display:getComputedStyle(e).display})),exitMask:getComputedStyle(p.querySelector('.vr-player-exit'),'::before').maskImage,guide:rect(p.querySelector('.vr-tablet-guide')),guideFont:getComputedStyle(p.querySelector('.vr-tablet-guide')).fontSize,guideText:p.querySelector('.vr-tablet-guide').textContent,guideHidden:p.querySelector('.vr-tablet-guide').hidden};})()`;
    const pageSnapshot=`(()=>{const selectors=['.site-header','.about','.exhibition','.deep-archive','.reservation','.floor-guide','.footer-inner','.vr-intro','.vr-track','.vr-stage','.vr-scene','.vr-background','.vr-targets','.vr-guide'];const props=['display','position','width','height','fontSize','fontWeight','marginTop','padding','transform','background'];return {styles:Object.fromEntries(selectors.map(q=>{const s=getComputedStyle(document.querySelector(q));return [q,Object.fromEntries(props.map(p=>[p,s[p]]))];})),paths:[...document.querySelectorAll('.vr-creature path')].map(e=>e.getAttribute('d'))};})()`;
    const installBefore=async()=>evaluate(`(async()=>{const link=document.querySelector('link[href="./css/tablet.css"]');const s=document.createElement('style');s.id='ui-comparison-before';s.media=link.media;s.textContent=await (await fetch('/reports/${uiFolder}/before-tablet.css')).text();link.disabled=true;document.head.append(s);})()`);
    const restore=async()=>evaluate(`document.querySelector('#ui-comparison-before').remove();document.querySelector('link[href="./css/tablet.css"]').disabled=false`);
    for(const width of [600,601,768,820,1024,1025,1920]) {
      await size(width,950);const current=await evaluate(pageSnapshot);
      await installBefore();assert.deepEqual(await evaluate(pageSnapshot),current,'VR selection and other sections unchanged');await restore();
      if(width===600||width>=1025)assert.equal((await evaluate(uiState)).guideHidden,true);
      report.checks.push({width,selectionAndOtherSectionsUnchanged:true,tabletGuideHidden:width===600||width>=1025});
    }
    await size(1024,1393);
    for(const name of Object.keys(keys)) {
      const saved=await open(name,true);const state=await evaluate(uiState);const video=await evaluate(controlState(name));
      assert.equal(state.logo.w,160);assert.equal(state.titleFont,'20px');assert.equal(state.titleWeight,'400');
      assert.ok(Math.abs(state.title.x-295.6)<0.1);assert.equal(state.divider.w,24);
      assert.deepEqual(state.controls.map(b=>b.x+b.w/2),[817,873,929]);
      assert.ok(state.controls.every(b=>b.w===44&&b.h===44));assert.equal(state.icons[2].display,'none');assert.ok(state.exitMask.includes('svg'));
      assert.equal(state.guideFont,'20px');assert.equal(state.guideHidden,false);assert.ok(Math.abs(1393-state.guide.y-state.guide.h-89)<0.1);
      assert.equal(state.guideText,name==='intro'?'화면을 드래그하여 주변을 둘러보세요.':'화면을 좌우로 밀어 주변을 둘러보세요.');assert.equal(video.fit,'cover');assert.equal(video.loop,true);assert.equal(video.fade,'0.4s');
      const bottom=await evaluate(`(()=>{const p=document.querySelector('[data-vr-scene="${name}"] .vr-intro-play'),r=p.getBoundingClientRect(),s=getComputedStyle(p,'::before'),g=document.querySelector('.vr-tablet-guide');return {button:{x:r.x,y:r.y,w:r.width,h:r.height},mask:s.maskImage,icon:[s.width,s.height,s.backgroundColor],guideColor:getComputedStyle(g).color,guideWeight:getComputedStyle(g).fontWeight};})()`);
      await send('DOM.enable');await send('CSS.enable');
      const dom=await send('DOM.getDocument');const guideNode=await send('DOM.querySelector',{nodeId:dom.root.nodeId,selector:'.vr-tablet-guide'});
      bottom.fonts=(await send('CSS.getPlatformFontsForNode',{nodeId:guideNode.nodeId})).fonts;
      bottom.fontStyle=await evaluate(`(()=>{const s=getComputedStyle(document.querySelector('.vr-tablet-guide'));return {family:s.fontFamily,size:s.fontSize,weight:s.fontWeight,spacing:s.letterSpacing};})()`);
      if(process.argv.includes('--compare-font') && name==='whale') {
        for(const weight of [200,300,400]) {
          await evaluate(`document.querySelector('.vr-tablet-guide').style.fontWeight='${weight}'`);
          await uiShot(`font-${weight}`);
        }
        await evaluate(`document.querySelector('.vr-tablet-guide').style.removeProperty('font-weight')`);
        await close(name,saved);console.log('Font weight comparison captured');return;
      }
      assert.deepEqual(bottom.icon,['68px','50px','rgb(217, 223, 229)']);assert.equal(bottom.button.w,68);assert.equal(bottom.button.h,50);assert.ok(bottom.mask.includes('M1%2010')||bottom.mask.includes('M1 10'));
      assert.equal(bottom.guideWeight,'200');assert.equal(bottom.guideColor,'rgb(217, 223, 229)');
      // The lower-only task also protects the already approved upper UI.
      if(process.argv.includes('--bottom')) {
        await installBefore();const beforeUpper=await evaluate(uiState);await restore();
        for(const key of ['logo','title','titleFont','titleWeight','divider','controls','icons','exitMask'])assert.deepEqual(state[key],beforeUpper[key],`Upper UI unchanged: ${key}`);
        await pause(200); // Wait for the temporarily disabled stylesheet to reapply before input.
      }
      const play=`[data-vr-scene="${name}"] .vr-intro-play`;
      await click(play,true);assert.equal((await evaluate(controlState(name))).paused,true);
      await uiShot(`${name}-1024-paused`);
      await click(play,true);await pause(200);assert.equal((await evaluate(controlState(name))).paused,false);
      await click('.vr-player-mute',true);assert.equal((await evaluate(controlState(name))).muted,false);await click('.vr-player-mute',true);
      await uiShot(`${name}-1024`);
      report.checks.push({name,width:1024,ui:state,bottom,video,upperUIUnchanged:true});
      for(const [w,h] of [[820,1180],[768,1024],[601,950],[1024,768]]) {
        await size(w,h);const ui=await evaluate(uiState),v=await evaluate(controlState(name));
        assert.ok(ui.title.x+ui.title.w<=ui.controls[0].x,'Title and controls do not overlap');
        for(const b of [ui.logo,ui.title,ui.guide,...ui.controls])assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=w+0.1&&b.y+b.h<=h+0.1);
        assert.equal(v.fit,'cover');assert.equal(v.paused,false);
        if(w===601&&name==='whale')await uiShot('whale-601');
        if(w===1024&&h===768&&name==='whale')await uiShot('whale-landscape');
      }
      await size(1024,1393);await close(name,saved);
    }
    assert.equal(report.errors.length,0);console.log(JSON.stringify({uiChecks:report.checks.length,errors:report.errors.length}));return;
  }
  if(process.argv.includes('--boundaries')) {
    const saved=await open('whale');
    for(const width of [1025,820,600,1024]) {
      await size(width,950);const state=await evaluate(controlState('whale'));
      const pad=width>=601&&width<=1024;assert.equal(state.playVisible,pad);
      if(pad)assert.equal(state.transform,'none');
      await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:width/2,y:450,deltaY:-180,deltaX:0});await pause(250);
      const after=await evaluate(controlState('whale'));
      if(pad)assert.equal(after.transform,state.transform);else assert.notEqual(after.transform,state.transform);
      report.checks.push({width,tabletControls:pad,wheelZoom:!pad,state:after});
    }
    await size(1024,1418);
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await pause(100);
    assert.equal((await evaluate(controlState('whale'))).fade,'0s');
    await close('whale',saved);
    assert.equal(await evaluate(`getComputedStyle(document.querySelector('.vr-creature')).transitionDuration`),'0s');
    const first=await open('intro');await click('.vr-player-mute');assert.equal((await evaluate(controlState('intro'))).muted,false);await close('intro',first);
    const second=await open('intro');assert.equal((await evaluate(controlState('intro'))).muted,true);await close('intro',second);
    report.checks.push({reducedMotion:true,introDefaultMuteOnReentry:true});
    console.log(JSON.stringify({boundaryChecks:report.checks.length}));return;
  }
  if(process.argv.includes('--visuals')) {
    for(const name of Object.keys(keys)) {
      const saved=await open(name,true);
      for(const [width,height,label] of [[1024,1418,'portrait'],[820,1180,'portrait'],[768,1024,'portrait'],[601,950,'portrait'],[1024,768,'landscape']]) {
        await size(width,height);await pause(150);
        const state=await evaluate(controlState(name));
        assert.equal(state.fit,'cover');assert.equal(state.paused,false);
        assert.ok(state.heading.x+state.heading.w<=state.controls.x);
        for(const b of [...state.buttons,state.heading,state.controls])assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=width+0.1&&b.y+b.h<=height+0.1);
        if(name==='jellyfish')assert.equal(state.position,'85% 50%');
        if(width===1024||width===601)await shot(`${label}-${name}-${width}`);
        report.checks.push({name,width,height,state});
      }
      await size(1024,1418);await close(name,saved);
    }
    // Separate browser-generated user gesture from CDP touch/mouse limitations.
    const saved=await open('whale');
    await send('Runtime.evaluate',{expression:'document.querySelector(".vr-player-fullscreen").click()',userGesture:true,awaitPromise:true});
    await pause(350);
    const success=await evaluate('!!document.fullscreenElement');
    report.checks.push({fullscreenWithBrowserGesture:success});
    if(success){await send('Runtime.evaluate',{expression:'document.querySelector(".vr-player-fullscreen").click()',userGesture:true});await pause(350);}
    await close('whale',saved);
    console.log(JSON.stringify({visualChecks:report.checks.length,fullscreen:success}));return;
  }
  if(!process.argv.includes('--preview')) {await verify();assert.equal(report.errors.length,0);console.log(JSON.stringify({checks:report.checks.length,errors:report.errors.length}));return;}
  const geometry = await evaluate(`(()=>{const s=document.querySelector('.vr-experience'),b=s.getBoundingClientRect();return {x:0,y:b.y+scrollY,width:1024,height:b.height};})()`);
  await shot('selection-1024', geometry);
  await evaluate(`document.querySelectorAll('.vr-creature').forEach(e=>{e.style.filter='none';e.style.opacity='1';e.style.strokeWidth='2';e.style.stroke='#ffdf50';})`);
  await shot('selection-paths-1024', geometry);
  await evaluate(`document.querySelectorAll('.vr-creature').forEach(e=>e.removeAttribute('style'))`);
  for (const name of Object.keys(keys)) {
    await open(name);
    const metadata = await evaluate(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');return {name:'${name}',width:v.videoWidth,height:v.videoHeight,duration:v.duration,muted:v.muted,loop:v.loop,rate:v.playbackRate};})()`);
    report.videos.push(metadata);
    if (name !== 'intro') await sampleFrames(name);
    await shot(`portrait-${name}-1024`);
    await evaluate(`document.querySelector('[data-vr-scene="${name}"] video').style.objectFit='contain'`);
    await shot(`portrait-${name}-contain-option`);
    await evaluate(`document.querySelector('[data-vr-scene="${name}"] video').style.removeProperty('object-fit')`);
    await evaluate(`document.querySelector('[data-vr-scene="${name}"] video').style.objectPosition='85% center'`);
    await shot(`portrait-${name}-position-option`);
    await evaluate(`document.querySelector('[data-vr-scene="${name}"] video').style.removeProperty('object-position')`);
    await size(1024, 768); await shot(`landscape-${name}-1024`);
    await size(1024, 1418);
    // Short-lived preview process ends here; full checks run after visual review.
    await click('.vr-player-exit'); await until('!document.querySelector("#vr-player").open'); await pause(150);
  }
  console.log(JSON.stringify(report));
}
main().catch(error => { report.errors.push(error.stack); console.error(error); process.exitCode = 1; }).finally(async () => {
  const reportName=process.argv.includes('--preview')?'preview.json':process.argv.includes('--visuals')?'visuals.json':process.argv.includes('--boundaries')?'boundaries.json':'checks.json';
  fs.writeFileSync(process.argv.includes('--bottom')?path.join(root,'reports/tablet-vr-bottom',process.argv.includes('--compare-font')?'font-candidates.json':'checks.json'):process.argv.includes('--ui')?path.join(root,'reports/tablet-vr-ui/checks.json'):path.join(output, reportName), JSON.stringify(report, null, 2));
  if (ws?.readyState === WebSocket.OPEN) { send('Browser.close').catch(() => {}); ws.close(); }
  chrome?.kill(); server.closeAllConnections(); server.close();
});
