// Read-only natural-loop and VR modal lifecycle checks. Not loaded by the website.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/vr-loops');fs.mkdirSync(out,{recursive:true});
const names=['whale','jellyfish','intro'],sources=['vr_02.mp4','vr_03.mp4','vr_04.mp4'];
const files=['index.html',...fs.readdirSync(path.join(root,'css')).map(x=>'css/'+x),...fs.readdirSync(path.join(root,'js')).map(x=>'js/'+x),...sources.map(x=>'images/'+x)];
const hashes=()=>Object.fromEntries(files.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
const before=hashes(),report={cases:[],references:[],errors:[],requests:[]};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)||'index.html';
 if(rel==='native-reference.html'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<!doctype html><title>Native VR video reference</title><body>');}
 const file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 try{const data=fs.readFileSync(file),type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.mp4':'video/mp4','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream';
 if(sources.some(x=>rel==='images/'+x))report.requests.push({file:rel,at:Date.now(),range:req.headers.range||null});
 const range=/bytes=(\d+)-(\d*)/.exec(req.headers.range||'');if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),data.length-1):data.length-1;res.writeHead(206,{'Content-Type':type,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1,'Accept-Ranges':'bytes'});res.end(data.subarray(start,end+1));}else{res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(data);}
 }catch{res.writeHead(404);res.end();}
});
let chrome,ws,send,evaluate;
async function until(expression,timeout=15000){for(let i=0;i<timeout/100;i++){if(await evaluate(expression))return;await pause(100);}throw Error('Timed out: '+expression);}
async function key(key,code,windowsVirtualKeyCode){await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode});}
async function click(selector){const p=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});}
const trigger=name=>name==='intro'?'.vr-creature[data-content="intro-video"]':`.vr-creature[data-experience="${name}"]`;
const video=name=>`[data-vr-scene="${name}"] video`;
const state=`(()=>({open:document.querySelector('#vr-player').open,locked:document.documentElement.classList.contains('is-vr-active'),scroll:scrollY,focus:document.activeElement.getAttribute('aria-label'),videos:[...document.querySelectorAll('#vr-player video')].map(v=>({id:v.id,src:v.getAttribute('src'),time:v.currentTime,paused:v.paused,hidden:v.hidden,sceneHidden:v.parentElement.hidden,ready:v.readyState,opacity:getComputedStyle(v).opacity}))}))()`;
const install=`(()=>{
 window.vrProbes={};
 for(const name of ['whale','jellyfish','intro']){
  const v=document.querySelector('[data-vr-scene="'+name+'"] video'),small=document.createElement('canvas'),full=document.createElement('canvas');small.width=96;small.height=54;full.width=958;full.height=540;
  const ctx=small.getContext('2d',{willReadFrequently:true}),fc=full.getContext('2d');
  const p=window.vrProbes[name]={phase:'idle',frames:[],events:[],boundaries:[],attributes:[],appearance:[],images:[],renderSamples:0};let previous=null,pixelsBefore=null,lastImage=null;
  const image=()=>{fc.drawImage(v,0,0,958,540);return full.toDataURL('image/jpeg',.9)};
  for(const n of ['loadstart','loadedmetadata','loadeddata','canplay','playing','play','pause','waiting','stalled','seeking','seeked','ended','error','emptied','suspend'])v.addEventListener(n,()=>p.events.push({name:n,at:performance.now(),media:v.currentTime,ready:v.readyState,phase:p.phase,hidden:v.hidden,display:getComputedStyle(v).display}));
  new MutationObserver(rs=>rs.forEach(r=>p.attributes.push({name:r.attributeName,value:v.getAttribute(r.attributeName),at:performance.now(),media:v.currentTime,phase:p.phase}))).observe(v,{attributes:true});
  const frame=(at,m)=>{if(p.phase==='natural'){
   ctx.drawImage(v,0,0,96,54);const pixels=ctx.getImageData(0,0,96,54).data;let sum=0,black=0,diff=0;
   for(let i=0;i<pixels.length;i+=4){const mean=(pixels[i]+pixels[i+1]+pixels[i+2])/3;sum+=mean;if(mean<3)black++;if(pixelsBefore)diff+=Math.abs(pixels[i]-pixelsBefore[i])+Math.abs(pixels[i+1]-pixelsBefore[i+1])+Math.abs(pixels[i+2]-pixelsBefore[i+2]);}
   const s={at,media:m.mediaTime,display:m.expectedDisplayTime,mean:sum/(pixels.length/4),blackFraction:black/(pixels.length/4),difference:pixelsBefore?diff/(pixels.length/4*3):null,presented:m.presentedFrames};
   if(m.mediaTime>v.duration-.14)lastImage=image();
   if(previous&&m.mediaTime<previous.media-1){p.boundaries.push({before:previous,after:s,gap:at-previous.at,displayGap:m.expectedDisplayTime-previous.display});p.images.push({before:lastImage,after:image()});}
   p.frames.push(s);previous=s;pixelsBefore=new Uint8ClampedArray(pixels);
  }v.requestVideoFrameCallback(frame)};v.requestVideoFrameCallback(frame);
  const render=()=>{if(p.phase==='natural'){p.renderSamples++;const c=getComputedStyle(v);if(v.hidden||c.display==='none'||Number(c.opacity)<.99||v.parentElement.hidden)p.appearance.push({at:performance.now(),media:v.currentTime,hidden:v.hidden,display:c.display,opacity:c.opacity});}requestAnimationFrame(render)};requestAnimationFrame(render);
 }return true;
})()`;
async function shot(name){const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));}
async function open(name){await evaluate(`document.querySelector(${JSON.stringify(trigger(name))}).focus({preventScroll:true})`);await key('Enter','Enter',13);await until(`document.querySelector('#vr-player').open && !document.querySelector(${JSON.stringify(video(name))}).paused && document.querySelector(${JSON.stringify(video(name))}).currentTime>.15`);await pause(500);}
async function close(name,useButton=false){if(useButton)await click('.vr-player-exit');else await key('Escape','Escape',27);await pause(60);const immediate=await evaluate(state);assert.ok(immediate.videos.every(v=>v.paused),'all VR videos paused at close start');await until('!document.querySelector("#vr-player").open');await pause(150);const closed=await evaluate(state);assert.ok(closed.videos.every(v=>v.paused&&v.src===null&&v.time===0),'sources released and reset');assert.equal(closed.locked,false);return {immediate,closed};}
async function check(width,height){
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<=600});await send('Page.navigate',{url:'http://127.0.0.1:8144/'});await pause(300);await until('document.readyState==="complete"');await evaluate('document.fonts.ready.then(()=>true)');await evaluate(install);
 await evaluate("document.querySelector('.vr-stage').scrollIntoView({block:'center'})");await pause(300);
 for(const name of names){
  const c={width,height,name};report.cases.push(c);
  await evaluate(`window.vrProbes.${name}.phase='opening'`);await open(name);c.started=await evaluate(state);
  await evaluate(`window.vrProbes.${name}.phase='natural'`);const start=Date.now();let endShot=false;
  while(await evaluate(`window.vrProbes.${name}.boundaries.length`)<3){if(Date.now()-start>60000)throw Error('natural loop timeout '+width+' '+name);const info=await evaluate(`({n:window.vrProbes.${name}.boundaries.length,t:document.querySelector(${JSON.stringify(video(name))}).currentTime,d:document.querySelector(${JSON.stringify(video(name))}).duration})`);if(info.n===2&&info.t>info.d-.3&&!endShot){await shot(`${width}-${name}-end`);endShot=true;}await pause(100);}
  await pause(250);await shot(`${width}-${name}-restart`);await evaluate(`window.vrProbes.${name}.phase='lifecycle'`);
  const p=await evaluate(`window.vrProbes.${name}`);p.images.forEach((pair,i)=>{for(const kind of ['before','after'])if(pair[kind])fs.writeFileSync(path.join(out,`${width}-${name}-${i+1}-${kind}.jpg`),Buffer.from(pair[kind].split(',')[1],'base64'));});delete p.images;c.observations=p;
  c.close=await close(name,name==='jellyfish');
  await open(name);const t=await evaluate(`document.querySelector(${JSON.stringify(video(name))}).currentTime`);assert.ok(t<2.5,'reentry starts near beginning');await pause(350);c.reentry=await evaluate(state);assert.ok(c.reentry.videos.find(v=>v.id.includes(name==='intro'?'intro':name)).time>t);await close(name,true);
  c.finalEvents=await evaluate(`window.vrProbes.${name}.events`);
  console.log(width,name,'3 natural boundaries',JSON.stringify(p.boundaries.map(b=>Math.round(b.gap*10)/10)),'appearance samples',p.appearance.length,'close/reentry passed');
 }
 // Sequential selection through the actual modal close/open UI.
 const sequence=[];
 for(const name of names){await open(name);const s=await evaluate(state);assert.equal(s.videos.filter(v=>!v.paused).length,1);assert.ok(s.videos.filter(v=>v.sceneHidden).every(v=>v.paused&&v.src===null));sequence.push({name,state:s});await close(name);}
 report.cases.find(c=>c.width===width).selectionSequence=sequence;console.log(width,'cross-video selection cleanup passed');
}
async function reference(name,source){
 await send('Page.navigate',{url:'http://127.0.0.1:8144/native-reference.html'});await pause(300);
 await evaluate(`(()=>{const v=document.createElement('video');v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.style.width='100%';document.body.append(v);const p=window.nativeProbe={events:[],frames:[],boundaries:[]};for(const n of ['waiting','stalled','seeking','seeked','playing','error'])v.addEventListener(n,()=>p.events.push({name:n,at:performance.now(),time:v.currentTime,ready:v.readyState}));let previous=null;const frame=(at,m)=>{const s={at,media:m.mediaTime};if(previous&&s.media<previous.media-1)p.boundaries.push({before:previous,after:s,gap:at-previous.at});p.frames.push(s);previous=s;v.requestVideoFrameCallback(frame)};v.requestVideoFrameCallback(frame);v.src='http://127.0.0.1:8144/images/${source}';v.play();})()`);
 await until('window.nativeProbe.boundaries.length>=1',20000);report.references.push({name,...await evaluate('window.nativeProbe')});console.log(name,'native-only reference passed');
}
async function main(){
 await new Promise(r=>server.listen(8144,'127.0.0.1',r));const profile=fs.mkdtempSync(path.join(os.tmpdir(),'abyssion-vr-loops-'));
 chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--remote-debugging-port=9244','--remote-allow-origins=*','--no-first-run','--disable-extensions',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let pages;for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9244/json')).json();break;}catch{await pause(100);}}assert.ok(pages);
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();
 ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
 send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};await send('Page.enable');await send('Runtime.enable');
 for(const [w,h]of [[1920,1080],[768,1024],[400,854]])await check(w,h);
 for(let i=0;i<names.length;i++)await reference(names[i],sources[i]);
 assert.equal(report.errors.length,0);assert.deepEqual(hashes(),before);report.sourceHashes=before;report.sourceUnchanged=true;
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
