// Deterministic favicon composition/rasterization and local HTTP verification.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/favicon');
const source=fs.readFileSync(path.join(root,'logo/Abyssion_symbol.svg'),'utf8');
const protectedFiles=['logo/Abyssion_symbol.svg',...fs.readdirSync(path.join(root,'css')).map(x=>'css/'+x),...fs.readdirSync(path.join(root,'js')).map(x=>'js/'+x)];
const hashes=()=>Object.fromEntries(protectedFiles.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
const before=hashes(),report={requests:[],errors:[]};let phase='build';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{
 let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);if(rel.startsWith('Abyssion/'))rel=rel.slice(9);if(!rel)rel='index.html';
 if(rel==='source.html'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<!doctype html><body>'+source+'</body>');}
 if(rel==='before.html')rel='reports/favicon/before-index.html';const file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 try{const data=fs.readFileSync(file),type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.mp4':'video/mp4'}[path.extname(file)]||'application/octet-stream';report.requests.push({phase,url:req.url,status:200});res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(data);}catch{report.requests.push({phase,url:req.url,status:404});res.writeHead(404);res.end();}
});
let chrome,ws,send,evaluate;
async function nav(route){await send('Page.navigate',{url:'http://127.0.0.1:8146/'+route});await pause(250);for(let i=0;i<100;i++){if(await evaluate('document.readyState==="complete"'))break;await pause(100);}await evaluate('document.fonts.ready.then(()=>true)');await pause(200);}
function makeIco(images){
 const header=Buffer.alloc(6+images.length*16);header.writeUInt16LE(1,2);header.writeUInt16LE(images.length,4);const bodies=[];let offset=header.length;
 images.forEach((image,i)=>{const n=image.size,pixels=Buffer.from(image.rgba,'base64'),stride=Math.ceil(n/32)*4,body=Buffer.alloc(40+n*n*4+stride*n);body.writeUInt32LE(40,0);body.writeInt32LE(n,4);body.writeInt32LE(n*2,8);body.writeUInt16LE(1,12);body.writeUInt16LE(32,14);body.writeUInt32LE(n*n*4+stride*n,20);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const src=(y*n+x)*4,dest=40+((n-1-y)*n+x)*4;body[dest]=pixels[src+2];body[dest+1]=pixels[src+1];body[dest+2]=pixels[src];body[dest+3]=pixels[src+3];if(pixels[src+3]===0)body[40+n*n*4+(n-1-y)*stride+(x>>3)]|=0x80>>(x%8);}
  const at=6+i*16;header[at]=n;header[at+1]=n;header.writeUInt16LE(1,at+4);header.writeUInt16LE(32,at+6);header.writeUInt32LE(body.length,at+8);header.writeUInt32LE(offset,at+12);offset+=body.length;bodies.push(body);
 });return Buffer.concat([header,...bodies]);
}
async function main(){
 await new Promise(r=>server.listen(8146,'127.0.0.1',r));const profile=fs.mkdtempSync(path.join(os.tmpdir(),'abyssion-favicon-build-'));
 chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--remote-debugging-port=9246','--remote-allow-origins=*','--no-first-run','--disable-extensions',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let pages;for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9246/json')).json();break;}catch{await pause(100);}}assert.ok(pages);ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();
 ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};await send('Page.enable');await send('Runtime.enable');
 await nav('source.html');const box=await evaluate('(()=>{const b=document.querySelector("svg").getBBox();return{x:b.x,y:b.y,width:b.width,height:b.height}})()');
 const color=/--color-background:\s*(#[0-9a-f]{6})/i.exec(fs.readFileSync(path.join(root,'css/common.css'),'utf8'))[1];assert.equal(color,'#061321');const scale=512*.82/Math.max(box.width,box.height),cx=box.x+box.width/2,cy=box.y+box.height/2;
 const inner=source.replace(/^<svg[^>]*>\s*/,'').replace(/\s*<\/svg>\s*$/,'');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">\n<title>Abyssion</title>\n<rect width="512" height="512" rx="61.44" fill="${color}"/>\n<g id="favicon-symbol" transform="translate(256 256) scale(${scale}) translate(${-cx} ${-cy})">\n${inner}\n</g>\n</svg>\n`;
 fs.writeFileSync(path.join(root,'logo/favicon.svg'),svg);
 const images=await evaluate(`(async()=>{const image=new Image();image.src='/logo/favicon.svg';await image.decode();return [16,32,48,512].map(size=>{const c=document.createElement('canvas');c.width=size;c.height=size;const g=c.getContext('2d');g.drawImage(image,0,0,size,size);let binary='';for(const b of g.getImageData(0,0,size,size).data)binary+=String.fromCharCode(b);return{size,rgba:btoa(binary),png:c.toDataURL('image/png')};});})()`);
 fs.writeFileSync(path.join(root,'favicon.ico'),makeIco(images.filter(x=>x.size!==512)));for(const x of images)fs.writeFileSync(path.join(out,`favicon-${x.size}.png`),Buffer.from(x.png.split(',')[1],'base64'));
 report.design={colorVariable:'--color-background',color,sourceBBox:box,scale,center:[cx,cy],longestSymbolExtent:419.84,rounding:61.44};
 // A compact actual-size preview on light/dark backgrounds, plus an enlarged icon.
 await evaluate(`(()=>{document.body.innerHTML='<main style="font:16px Arial;padding:24px;display:flex;gap:24px"></main>';const main=document.querySelector('main');for(const theme of ['light','dark']){const s=document.createElement('section');s.style.cssText='background:'+(theme==='light'?'#ffffff':'#202124')+';color:'+(theme==='light'?'#202124':'#ffffff')+';padding:24px;width:360px';s.innerHTML='<h2>'+theme+'</h2>';for(const n of [16,32,48]){const row=document.createElement('p');row.style.cssText='display:flex;align-items:center;gap:24px;height:56px';row.append(n+'px');const i=new Image();i.src='/logo/favicon.svg';i.width=n;i.height=n;row.append(i);s.append(row);}const big=new Image();big.src='/logo/favicon.svg';big.width=160;big.height=160;s.append(big);main.append(s);}})()`);await pause(250);const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,'size-theme-preview.png'),Buffer.from(shot.data,'base64'));
 // Check native ICO decoding and each directory entry.
 const ico=fs.readFileSync(path.join(root,'favicon.ico'));assert.equal(ico.readUInt16LE(4),3);report.ico=[0,1,2].map(i=>{const at=6+i*16;return{width:ico[at],height:ico[at+1],bpp:ico.readUInt16LE(at+6),bytes:ico.readUInt32LE(at+8)}});assert.deepEqual(report.ico.map(x=>x.width),[16,32,48]);
 report.decodedIco=await evaluate('(async()=>{const i=new Image();i.src="/favicon.ico";await i.decode();return [i.naturalWidth,i.naturalHeight]})()');assert.deepEqual(report.decodedIco,[48,48]);
 phase='verification';
 const geom='[...document.querySelectorAll(".site-header,.main-visual")].map(e=>{const b=e.getBoundingClientRect();return[b.x,b.y,b.width,b.height]})';
 await nav('before.html');const layout=await evaluate(geom);await nav('index.html');assert.deepEqual(await evaluate(geom),layout);report.rootIcons=await evaluate('[...document.querySelectorAll("link[rel=icon]")].map(e=>({href:e.href,type:e.type,sizes:e.sizes.value}))');assert.equal(report.rootIcons.length,2);
 await nav('Abyssion/');report.subdirectoryIcons=await evaluate('[...document.querySelectorAll("link[rel=icon]")].map(e=>e.href)');assert.ok(report.subdirectoryIcons.every(x=>x.includes('/Abyssion/')));
 for(const url of ['favicon.ico','logo/favicon.svg','Abyssion/favicon.ico','Abyssion/logo/favicon.svg'])assert.equal((await fetch('http://127.0.0.1:8146/'+url)).status,200);
 assert.ok(report.requests.filter(x=>x.phase==='verification').every(x=>x.status===200));assert.equal(report.errors.length,0);assert.deepEqual(hashes(),before);report.protectedHashes=before;report.protectedFilesUnchanged=true;
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),oldHtml=fs.readFileSync(path.join(out,'before-index.html'),'utf8');assert.equal(html.replace(/  <link rel="icon"[^>]+>\r?\n/g,''),oldHtml);
 console.log(JSON.stringify({design:report.design,ico:report.ico,subdirectoryIcons:report.subdirectoryIcons,errors:report.errors.length}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();if(!process.argv.includes('--serve'))server.close();else console.log('Favicon preview server: http://127.0.0.1:8146/Abyssion/');});
