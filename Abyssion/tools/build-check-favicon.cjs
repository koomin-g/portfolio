// Export one PNG favicon from the original symbol. No SVG/ICO production copies.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/favicon');
const brand=fs.readFileSync(path.join(root,'logo/Abyssion_symbol.svg'),'utf8');
const existingPath=path.join(root,'logo/favicon.svg');
const existing=fs.existsSync(existingPath)?fs.readFileSync(existingPath,'utf8'):null;
const protectedFiles=['logo/Abyssion_symbol.svg',...fs.readdirSync(path.join(root,'css')).map(x=>'css/'+x),...fs.readdirSync(path.join(root,'js')).map(x=>'js/'+x)];
const hashes=()=>Object.fromEntries(protectedFiles.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
const before=hashes(),report={requests:[],errors:[],checks:[]};let phase='export';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{
 let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);if(rel.startsWith('Abyssion/'))rel=rel.slice(9);if(!rel)rel='index.html';
 if(rel==='source.html'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<!doctype html><body>'+brand+'</body>');}
 const file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 try{const data=fs.readFileSync(file),type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4'}[path.extname(file)]||'application/octet-stream';report.requests.push({phase,url:req.url,status:200});res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(data);}catch{report.requests.push({phase,url:req.url,status:404});res.writeHead(404);res.end();}
});
let chrome,ws,send,evaluate;
async function nav(route){await send('Page.navigate',{url:'http://127.0.0.1:8147/'+route});await pause(250);for(let i=0;i<100;i++){if(await evaluate('document.readyState==="complete"'))break;await pause(100);}await pause(400);}
async function verify(label){
 for(const prefix of ['', 'Abyssion/']){
  await nav(prefix);
  const icons=await evaluate('[...document.querySelectorAll("link[rel=icon],link[rel=apple-touch-icon]")].map(e=>({rel:e.rel,href:e.href,type:e.type,sizes:e.sizes.value}))');
  assert.equal(icons.length,2);assert.equal(icons[0].rel,'icon');assert.equal(icons[1].rel,'apple-touch-icon');assert.equal(icons[0].href,icons[1].href);assert.ok(icons[0].href.endsWith('/'+prefix+'logo/favicon.png'));assert.equal(icons[0].type,'image/png');assert.ok(icons.every(i=>i.sizes==='180x180'));
  const loaded=await evaluate('(async()=>{const i=new Image();i.src=document.querySelector("link[rel=icon]").href;await i.decode();const c=document.createElement("canvas");c.width=180;c.height=180;const g=c.getContext("2d");g.drawImage(i,0,0);return{size:[i.naturalWidth,i.naturalHeight],background:[...g.getImageData(90,175,1,1).data],corner:[...g.getImageData(0,0,1,1).data]};})()');
  assert.deepEqual(loaded.size,[180,180]);assert.deepEqual(loaded.background,[6,19,33,255]);assert.equal(loaded.corner[3],0);
  assert.equal((await fetch(icons[0].href)).status,200);report.checks.push({label,prefix,icons,loaded});
 }
}
async function main(){
 await new Promise(r=>server.listen(8147,'127.0.0.1',r));const profile=fs.mkdtempSync(path.join(os.tmpdir(),'abyssion-favicon-png-'));
 chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--remote-debugging-port=9247','--remote-allow-origins=*','--no-first-run','--disable-extensions',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let pages;for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9247/json')).json();break;}catch{await pause(100);}}assert.ok(pages);ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();
 ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
 await nav('source.html');const b=await evaluate('(()=>{const b=document.querySelector("svg").getBBox();return{x:b.x,y:b.y,width:b.width,height:b.height}})()');
 const color=/--color-background:\s*(#[0-9a-f]{6})/i.exec(fs.readFileSync(path.join(root,'css/common.css'),'utf8'))[1];assert.equal(color,'#061321');const scale=512*.82/Math.max(b.width,b.height),cx=b.x+b.width/2,cy=b.y+b.height/2;
 const inner=brand.replace(/^<svg[^>]*>\s*/,'').replace(/\s*<\/svg>\s*$/,'');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">\n<title>Abyssion</title>\n<rect width="512" height="512" rx="61.44" fill="${color}"/>\n<g id="favicon-symbol" transform="translate(256 256) scale(${scale}) translate(${-cx} ${-cy})">\n${inner}\n</g>\n</svg>\n`;
 const raster=await evaluate(`(async()=>{const draw=async text=>{const url=URL.createObjectURL(new Blob([text],{type:'image/svg+xml'}));const i=new Image();i.src=url;await i.decode();const c=document.createElement('canvas');c.width=180;c.height=180;const g=c.getContext('2d');g.drawImage(i,0,0,180,180);URL.revokeObjectURL(url);return{png:c.toDataURL('image/png'),pixels:g.getImageData(0,0,180,180).data}};const a=await draw(${JSON.stringify(svg)}),old=${JSON.stringify(existing)};let difference=null;if(old){const b=await draw(old);difference=a.pixels.reduce((n,v,i)=>n+(v!==b.pixels[i]?1:0),0);}return {png:a.png,differentChannels:difference};})()`);
 if(existing)assert.equal(raster.differentChannels,0,'preserve previous favicon SVG design exactly');
 fs.writeFileSync(path.join(root,'logo/favicon.png'),Buffer.from(raster.png.split(',')[1],'base64'));report.design={size:[180,180],color,rounding:21.6,symbolWidth:147.6,scale,sourceBBox:b,differentChannels:raster.differentChannels};
 phase='before-removal';await verify('before removal');
 // Remove only the two generated favicon files, after PNG references/decode/HTTP pass.
 for(const relative of ['logo/favicon.svg','favicon.ico']){const target=path.resolve(root,relative);assert.ok(target.startsWith(root+path.sep));assert.notEqual(target,path.join(root,'logo/Abyssion_symbol.svg'));if(fs.existsSync(target))fs.unlinkSync(target);}
 phase='after-removal';await verify('after removal');
 assert.ok(!fs.existsSync(path.join(root,'logo/favicon.svg'))&&!fs.existsSync(path.join(root,'favicon.ico')));
 const verification=report.requests.filter(r=>r.phase==='before-removal'||r.phase==='after-removal');assert.ok(verification.every(r=>r.status===200));assert.ok(verification.every(r=>!r.url.endsWith('/favicon.ico')&&!r.url.endsWith('/favicon.svg')));
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),oldHtml=fs.readFileSync(path.join(out,'before-png-index.html'),'utf8'),strip=s=>s.replace(/  <link rel="(?:icon|apple-touch-icon)"[^>]+>\r?\n/g,'');assert.equal(strip(html),strip(oldHtml));
 assert.equal(report.errors.length,0);assert.deepEqual(hashes(),before);report.protectedHashes=before;report.protectedFilesUnchanged=true;report.legacyFilesRemoved=true;console.log(JSON.stringify({design:report.design,checks:report.checks.map(x=>({phase:x.label,path:x.prefix})),errors:report.errors.length,legacyFilesRemoved:report.legacyFilesRemoved}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(out,'png-checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
