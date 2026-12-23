// Focused Chrome media checks. Delays/errors come from the local HTTP server.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/vr-intro-loading');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const old=fs.readFileSync(path.join(out,'before-main.js'),'utf8'),current=fs.readFileSync(path.join(root,'js/main.js'),'utf8');
const parts=s=>s.split('  const startIntro = (scene) => {');
assert.equal(parts(old)[0],parts(current)[0]);
assert.equal(parts(old)[1].split('  const experiences = {')[1],parts(current)[1].split('  const experiences = {')[1]);
const protectedFiles=['index.html',...fs.readdirSync(path.join(root,'css')).map(x=>'css/'+x),...fs.readdirSync(path.join(root,'js')).filter(x=>x!=='main.js').map(x=>'js/'+x),...['02','03','04'].map(x=>'images/vr_'+x+'.mp4')];
const hashes=()=>Object.fromEntries(protectedFiles.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
const before=hashes(),report={cases:[],errors:[],scope:'only startIntro changed'};
let mode='normal',pending=[];
const release=()=>{const batch=pending;pending=[];batch.forEach(x=>{if(!x.res.destroyed)x.res.end(x.data)});};
const server=http.createServer((req,res)=>{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)||'index.html',file=path.resolve(root,rel);
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 if(rel==='images/vr_04.mp4'&&mode==='error'){res.writeHead(404);return res.end();}
 try{const data=fs.readFileSync(file),type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.mp4':'video/mp4','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream';
 const range=/bytes=(\d+)-(\d*)/.exec(req.headers.range||''),start=range?Number(range[1]):0,end=range?.[2]?Math.min(Number(range[2]),data.length-1):data.length-1;
 const headers={'Content-Type':type,'Cache-Control':'no-store','Accept-Ranges':'bytes','Content-Length':end-start+1};if(range)headers['Content-Range']=`bytes ${start}-${end}/${data.length}`;
 const respond=()=>{if(res.destroyed)return;res.writeHead(range?206:200,headers);
  if(rel==='images/vr_04.mp4'&&mode==='buffer'){
   const split=Math.min(end+1,Math.max(start,4*1024*1024));
   if(split>start)res.write(data.subarray(start,split));
   if(split<=end)pending.push({res,data:data.subarray(split,end+1)});else res.end();
  }else res.end(data.subarray(start,end+1));};
 if(rel==='images/vr_04.mp4'&&mode==='initial')setTimeout(respond,800);else respond();
 }catch{res.writeHead(404);res.end();}
});
let chrome,ws,send,evaluate;
async function until(expression,timeout=15000){for(let i=0;i<timeout/25;i++){if(await evaluate(expression))return;await pause(25);}throw Error('Timed out: '+expression);}
async function key(key,code,windowsVirtualKeyCode){await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode});}
const selector=name=>name==='intro'?'.vr-creature[data-content="intro-video"]':`.vr-creature[data-experience="${name}"]`;
async function enter(name='intro'){await evaluate(`document.querySelector(${JSON.stringify(selector(name))}).focus({preventScroll:true})`);await key('Enter','Enter',13);await until('document.querySelector("#vr-player").open');}
async function playing(name='intro'){await until(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');return !v.paused&&v.currentTime>.15&&v.readyState>=3})()`);}
async function close(){await key('Escape','Escape',27);await until('!document.querySelector("#vr-player").open');await pause(150);assert.ok(await evaluate('[...document.querySelectorAll("#vr-player video")].every(v=>v.paused&&v.currentTime===0&&v.getAttribute("src")===null)'));}
const state=`(()=>{const v=document.querySelector('#vr-intro-video'),s=document.querySelector('.vr-intro-status');return{at:performance.now(),time:v.currentTime,paused:v.paused,ready:v.readyState,hidden:v.hidden,status:s.textContent,statusHidden:s.hidden,error:v.error?.code||null,playDisabled:document.querySelector('.vr-intro-scene .vr-intro-play').getAttribute('aria-disabled'),muteDisabled:document.querySelector('.vr-player-mute').getAttribute('aria-disabled'),activeTimers:window.loadingTimers.filter(t=>!t.cleared&&!t.fired)}})()`;
const instrumentation=`(()=>{
 window.loadingTimers=[];const nativeSet=window.setTimeout,nativeClear=window.clearTimeout;
 window.setTimeout=function(callback,delay,...args){if(delay===300&&String(callback).includes('HAVE_FUTURE_DATA')){const t={created:performance.now(),phase:window.introProbe?.phase||'startup'};const id=nativeSet(function(...xs){t.fired=performance.now();return callback(...xs)},delay,...args);t.id=id;window.loadingTimers.push(t);return id;}return nativeSet(callback,delay,...args)};
 window.clearTimeout=function(id){const t=window.loadingTimers.find(t=>t.id===id);if(t&&!t.fired)t.cleared=performance.now();return nativeClear(id)};
})()`;
const install=`(()=>{const v=document.querySelector('#vr-intro-video'),s=document.querySelector('.vr-intro-status'),p=window.introProbe={phase:'initial',events:[],states:[],boundaries:[],appearance:[],samples:0};
 const snap=()=>({at:performance.now(),phase:p.phase,media:v.currentTime,hidden:v.hidden,status:s.textContent,statusHidden:s.hidden});
 for(const n of ['waiting','playing','pause','error','seeking','seeked','stalled'])v.addEventListener(n,()=>p.events.push({...snap(),name:n,ready:v.readyState}));
 new MutationObserver(()=>p.states.push(snap())).observe(s,{attributes:true,childList:true,subtree:true});new MutationObserver(()=>p.states.push(snap())).observe(v,{attributes:true,attributeFilter:['hidden']});
 let previous=null;const frame=(at,m)=>{if(p.phase==='natural'){if(previous&&m.mediaTime<previous.media-1)p.boundaries.push({before:previous,after:{at,media:m.mediaTime},gap:at-previous.at});previous={at,media:m.mediaTime};}v.requestVideoFrameCallback(frame)};v.requestVideoFrameCallback(frame);
 const render=()=>{if(p.phase==='natural'){p.samples++;if(v.hidden||!s.hidden||s.textContent)p.appearance.push(snap());}requestAnimationFrame(render)};requestAnimationFrame(render);
})()`;
async function shot(name){const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));}
async function checkError(width){
 mode='error';await evaluate("window.introProbe.phase='error'");await enter();await until("document.querySelector('#vr-intro-video').error!==null");await pause(450);
 const error=await evaluate(state);assert.ok(error.hidden&&!error.statusHidden);assert.equal(error.status,'영상을 재생할 수 없습니다.');assert.equal(error.playDisabled,'true');assert.equal(error.muteDisabled,'true');assert.equal(error.activeTimers.length,0);
 await shot('error-'+width);await close();mode='normal';return error;
}
async function check(width,height){
 mode='normal';await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<=600});await send('Page.navigate',{url:'http://127.0.0.1:8145/'});await pause(300);await until('document.readyState==="complete"');await evaluate('document.fonts.ready.then(()=>true)');await evaluate(install);await evaluate("document.querySelector('.vr-stage').scrollIntoView({block:'center'})");
 const c={width,height};report.cases.push(c);
 if(process.argv.includes('--error-only')){c.error=await checkError(width);return;}
 mode='initial';await enter();await pause(100);c.initial=await evaluate(state);assert.equal(c.initial.hidden,true);assert.equal(c.initial.status,'영상을 불러오는 중입니다.');assert.equal(c.initial.statusHidden,false);await shot('initial-'+width);
 await playing();await pause(500);mode='normal';await evaluate("window.introProbe.phase='natural'");
 await until('window.introProbe.boundaries.length>=3',40000);await pause(200);
 c.natural=await evaluate('window.introProbe');c.naturalTimers=await evaluate("window.loadingTimers.filter(t=>t.phase==='natural')");
 assert.equal(c.natural.appearance.length,0);assert.ok(c.natural.states.filter(s=>s.phase==='natural').every(s=>!s.hidden&&s.statusHidden&&!s.status));assert.ok(c.naturalTimers.every(t=>t.cleared&&!t.fired));
 await shot('loop-'+width);console.log(width,'3 natural boundaries: no fallback/loading flash',c.naturalTimers.length,'timers cleared');
 await evaluate("window.introProbe.phase='lifecycle'");await close();
 mode='buffer';await evaluate("window.introProbe.phase='buffer'");await enter();await playing();
 await until("window.loadingTimers.some(t=>t.phase==='buffer'&&!t.cleared&&!t.fired)");
 c.bufferWaiting=await evaluate(state);assert.equal(c.bufferWaiting.hidden,false);assert.equal(c.bufferWaiting.statusHidden,true);
 await until("document.querySelector('#vr-intro-video').hidden&&!document.querySelector('.vr-intro-status').hidden");c.bufferLoading=await evaluate(state);
 const timer=await evaluate("window.loadingTimers.filter(t=>t.phase==='buffer').at(-1)");c.loadingDelay=timer.fired-timer.created;assert.ok(c.loadingDelay>=290&&c.loadingDelay<650);assert.equal(c.bufferLoading.status,'영상을 불러오는 중입니다.');await shot('buffer-'+width);
 mode='normal';release();await until("!document.querySelector('#vr-intro-video').hidden&&document.querySelector('.vr-intro-status').hidden&&document.querySelector('#vr-intro-video').readyState>=3");c.resumed=await evaluate(state);assert.equal(c.resumed.activeTimers.length,0);await close();console.log(width,'real buffer exhaustion and recovery:',c.loadingDelay,'ms');
 mode='buffer';await evaluate("window.introProbe.phase='close-pending'");await enter();await playing();await until("window.loadingTimers.some(t=>t.phase==='close-pending'&&!t.cleared&&!t.fired)");await close();await pause(400);
 c.closedTimers=await evaluate("window.loadingTimers.filter(t=>t.phase==='close-pending')");assert.ok(c.closedTimers.length&&c.closedTimers.every(t=>t.cleared&&!t.fired));mode='normal';release();
 await evaluate("window.introProbe.phase='reentry'");await enter();await playing();c.reentry=await evaluate(state);assert.ok(c.reentry.time<2&&c.reentry.activeTimers.length===0&&!c.reentry.hidden);await close();
 c.error=await checkError(width);
 // Real playback smoke checks; no changes to whale/jellyfish implementation.
 c.otherVideos=[];for(const name of ['whale','jellyfish']){await enter(name);await playing(name);const x=await evaluate(`(()=>{const v=document.querySelector('[data-vr-scene="${name}"] video');return {time:v.currentTime,loop:v.loop,rate:v.playbackRate,paused:v.paused}})()`);assert.ok(x.loop&&x.rate===1&&!x.paused);await pause(300);assert.ok(await evaluate(`document.querySelector('[data-vr-scene="${name}"] video').currentTime>${x.time}`));await close();c.otherVideos.push({name,...x});}
 c.allTimers=await evaluate('window.loadingTimers');c.events=await evaluate('window.introProbe.events');assert.ok(c.allTimers.every(t=>t.cleared||t.fired));console.log(width,'pending close/reentry, real 404, whale/jellyfish playback passed');
}
async function main(){
 await new Promise(r=>server.listen(8145,'127.0.0.1',r));const profile=fs.mkdtempSync(path.join(os.tmpdir(),'abyssion-vr-intro-loading-'));
 chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--remote-debugging-port=9245','--remote-allow-origins=*','--no-first-run','--disable-extensions',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let pages;for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9245/json')).json();break;}catch{await pause(100);}}assert.ok(pages);ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pendingCalls=new Map();
 ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pendingCalls.get(m.id);pendingCalls.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
 send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pendingCalls.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});await send('Page.addScriptToEvaluateOnNewDocument',{source:instrumentation});
 for(const [w,h]of [[1920,1080],[768,1024],[400,854]])await check(w,h);
 assert.equal(report.errors.length,0);assert.deepEqual(hashes(),before);report.protectedHashes=before;report.protectedFilesUnchanged=true;
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(out,process.argv.includes('--error-only')?'error-checks.json':'checks.json'),JSON.stringify(report,null,2));release();if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
