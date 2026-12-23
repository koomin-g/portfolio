// Read-only playback observation; no seeks or playback changes during natural loops.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/about-loop');
fs.mkdirSync(out,{recursive:true});
const files=['index.html',...fs.readdirSync(path.join(root,'css')).map(x=>'css/'+x),...fs.readdirSync(path.join(root,'js')).map(x=>'js/'+x),'images/about_02.mp4'];
const hashes=()=>Object.fromEntries(files.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
const before=hashes(),report={widths:[],errors:[],requests:[]};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)||'index.html',file=path.resolve(root,rel);
 if(rel==='native-reference.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end('<!doctype html><html><head><title>Native video reference</title></head><body></body></html>');}
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 try{const data=fs.readFileSync(file),type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.mp4':'video/mp4','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream';
 if(rel==='images/about_02.mp4')report.requests.push({time:Date.now(),range:req.headers.range||null});
 const range=/bytes=(\d+)-(\d*)/.exec(req.headers.range||'');
 if(range){const start=Number(range[1]),end=range[2]?Math.min(Number(range[2]),data.length-1):data.length-1;res.writeHead(206,{'Content-Type':type,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1,'Accept-Ranges':'bytes'});res.end(data.subarray(start,end+1));}
 else{res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(data);}
 }catch{res.writeHead(404);res.end();}
});
let chrome,ws,send,evaluate;
async function until(expression,timeout=15000){for(let i=0;i<timeout/100;i++){if(await evaluate(expression))return;await pause(100);}throw Error('Timed out: '+expression);}
const install=`(()=>{
 const v=document.querySelector('.about-dimension-video'),small=document.createElement('canvas'),full=document.createElement('canvas');small.width=186;small.height=111;full.width=930;full.height=556;
 const ctx=small.getContext('2d',{willReadFrequently:true}),fc=full.getContext('2d');
 const p=window.aboutProbe={phase:'origin',frames:[],events:[],boundaries:[],attributes:[],opacityDrops:[],images:[],renderFrames:0};
 let prev=null,prevPixels=null,lastImage=null;
 const image=()=>{fc.drawImage(v,0,0,930,556);return full.toDataURL('image/jpeg',.9)};
 for(const name of ['loadstart','loadedmetadata','loadeddata','canplay','playing','play','pause','waiting','stalled','seeking','seeked','ended','error','emptied','suspend'])v.addEventListener(name,()=>p.events.push({name,at:performance.now(),time:v.currentTime,ready:v.readyState,phase:p.phase}));
 new MutationObserver(records=>records.forEach(r=>p.attributes.push({name:r.attributeName,value:v.getAttribute(r.attributeName),at:performance.now(),time:v.currentTime,phase:p.phase}))).observe(v,{attributes:true});
 const frame=(now,m)=>{
  if(p.phase==='natural'){
   ctx.drawImage(v,0,0,186,111);const pixels=ctx.getImageData(0,0,186,111).data;
   let sum=0,black=0,difference=0;for(let i=0;i<pixels.length;i+=4){const mean=(pixels[i]+pixels[i+1]+pixels[i+2])/3;sum+=mean;if(mean<3)black++;if(prevPixels)difference+=Math.abs(pixels[i]-prevPixels[i])+Math.abs(pixels[i+1]-prevPixels[i+1])+Math.abs(pixels[i+2]-prevPixels[i+2]);}
   const s={at:now,display:m.expectedDisplayTime,media:m.mediaTime,mean:sum/(pixels.length/4),blackFraction:black/(pixels.length/4),difference:prevPixels?difference/(pixels.length/4*3):null,presented:m.presentedFrames};
   if(m.mediaTime>v.duration-.13)lastImage=image();
   if(prev&&m.mediaTime<prev.media-1){
    const after=image();p.boundaries.push({before:prev,after:s,gap:now-prev.at,displayGap:m.expectedDisplayTime-prev.display});p.images.push({before:lastImage,after});
   }
   p.frames.push(s);prev=s;prevPixels=new Uint8ClampedArray(pixels);
  }
  v.requestVideoFrameCallback(frame);
 };v.requestVideoFrameCallback(frame);
 const render=()=>{if(p.phase==='natural'&&v.currentTime>1){p.renderFrames++;const opacity=getComputedStyle(v).opacity;if(opacity!=='1'||!document.querySelector('.about-story').classList.contains('is-dimension'))p.opacityDrops.push({at:performance.now(),time:v.currentTime,opacity});}requestAnimationFrame(render)};requestAnimationFrame(render);
 return true;
})()`;
const state=`(()=>{const v=document.querySelector('.about-dimension-video'),s=document.querySelector('.about-story'),r=s.getBoundingClientRect();return {time:v.currentTime,paused:v.paused,ready:v.readyState,dimension:s.classList.contains('is-dimension'),src:v.getAttribute('src'),opacity:getComputedStyle(v).opacity,box:[r.x,r.y,r.width,r.height],quality:v.getVideoPlaybackQuality()}})()`;
async function scrollProgress(progress){await evaluate(`(()=>{const t=document.querySelector('.about-story-track'),s=document.querySelector('.about-story'),distance=parseFloat(getComputedStyle(t).getPropertyValue('--about-scroll-distance')),top=parseFloat(getComputedStyle(s).top);scrollTo(0,t.getBoundingClientRect().top+scrollY-top+distance*${progress});})()`);await pause(500);}
async function shot(name){const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));}
async function check(width,height){
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<=600});
 await send('Page.navigate',{url:'http://127.0.0.1:8143/'});await pause(300);await until('document.readyState==="complete"');await evaluate('document.fonts.ready.then(()=>true)');await evaluate(install);
 await scrollProgress(.25);const origin=await evaluate(state);assert.equal(origin.dimension,false);assert.equal(origin.paused,true);
 await evaluate("window.aboutProbe.phase='natural'");await scrollProgress(.65);
 await until("document.querySelector('.about-dimension-video').currentTime>.2");
 const entry={width,height,origin,started:await evaluate(state)};report.widths.push(entry);
 let screenshotLoop=0;
 while(await evaluate('window.aboutProbe.boundaries.length')<3){
  const info=await evaluate('({loops:window.aboutProbe.boundaries.length,time:document.querySelector(".about-dimension-video").currentTime})');
  if(info.time>9.7&&info.loops===screenshotLoop){await shot('end-'+width+'-'+(info.loops+1));screenshotLoop++;}
  await pause(100);
 }
 await pause(300);await shot('restart-'+width);
 await evaluate("window.aboutProbe.phase='after-loops'");
 const observations=await evaluate('window.aboutProbe');
 observations.images.forEach((pair,i)=>{for(const kind of ['before','after'])if(pair[kind])fs.writeFileSync(path.join(out,`${width}-loop-${i+1}-${kind}.jpg`),Buffer.from(pair[kind].split(',')[1],'base64'));});delete observations.images;
 entry.observations=observations;
 assert.ok(observations.boundaries.length>=3);assert.ok(observations.frames.every(f=>f.mean>5));
 assert.equal(observations.opacityDrops.length,0);
 console.log(width,'three natural boundaries',JSON.stringify(observations.boundaries.map(b=>({before:b.before.media,after:b.after.media,gap:b.gap,difference:b.after.difference}))));
 await scrollProgress(.25);entry.returnOrigin=await evaluate(state);assert.equal(entry.returnOrigin.dimension,false);assert.equal(entry.returnOrigin.paused,true);
 await scrollProgress(.65);const resumed=(await evaluate(state)).time;await pause(500);entry.returnDimension=await evaluate(state);assert.equal(entry.returnDimension.dimension,true);assert.equal(entry.returnDimension.paused,false);assert.ok(entry.returnDimension.time>resumed);
 await evaluate("window.aboutProbe.phase='offscreen';scrollTo(0,document.querySelector('#about').getBoundingClientRect().bottom+scrollY+100)");await pause(500);entry.offscreen=await evaluate(state);await pause(500);assert.equal((await evaluate(state)).time,entry.offscreen.time);assert.equal(entry.offscreen.paused,true);
 await scrollProgress(.65);const again=(await evaluate(state)).time;await pause(500);entry.reentry=await evaluate(state);assert.equal(entry.reentry.paused,false);assert.ok(entry.reentry.time>again);entry.finalEvents=await evaluate('window.aboutProbe.events');
 console.log(width,'sticky 01↔02 and offscreen/reentry passed');
}
async function main(){
 await new Promise(r=>server.listen(8143,'127.0.0.1',r));
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'abyssion-about-loop-'));
 chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--remote-debugging-port=9243','--remote-allow-origins=*','--no-first-run','--disable-extensions',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let pages;for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9243/json')).json();break;}catch{await pause(100);}}assert.ok(pages);
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();
 ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
 send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
 evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 await send('Page.enable');await send('Runtime.enable');
 if(!process.argv.includes('--native-only'))for(const [width,height]of [[1920,1080],[768,1024],[400,854]])await check(width,height);
 // Separate native-video reference to distinguish page code from loop decoder events.
 await send('Page.navigate',{url:'http://127.0.0.1:8143/native-reference.html'});await pause(300);
 await evaluate(`(()=>{const v=document.createElement('video');v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.style.width='100%';document.body.append(v);const p=window.nativeProbe={events:[],frames:[],boundaries:[]};for(const n of ['waiting','stalled','seeking','seeked','playing','error'])v.addEventListener(n,()=>p.events.push({name:n,at:performance.now(),time:v.currentTime,ready:v.readyState}));let previous=null;const frame=(at,m)=>{const s={at,media:m.mediaTime};if(previous&&s.media<previous.media-1)p.boundaries.push({before:previous,after:s,gap:at-previous.at});p.frames.push(s);previous=s;v.requestVideoFrameCallback(frame)};v.requestVideoFrameCallback(frame);v.src='http://127.0.0.1:8143/images/about_02.mp4';v.play();})()`);
 await until('window.nativeProbe.boundaries.length>=3',45000);report.nativeReference=await evaluate('window.nativeProbe');
 console.log('native-only reference',JSON.stringify(report.nativeReference.boundaries));
 assert.equal(report.errors.length,0);assert.deepEqual(hashes(),before);report.sourceHashes=before;report.sourceUnchanged=true;
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(out,process.argv.includes('--native-only')?'native-checks.json':'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
