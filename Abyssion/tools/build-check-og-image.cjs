// Render the existing wordmark SVG directly; no additional artwork or effects.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),out=path.join(root,'reports/og-image');
const source='logo/Abyssion_metallic_glow_logo.svg';
const protectedFiles=[source,'logo/Abyssion_symbol.svg','logo/favicon.png',...fs.readdirSync(path.join(root,'css')).map(x=>'css/'+x),...fs.readdirSync(path.join(root,'js')).map(x=>'js/'+x)];
const hashes=()=>Object.fromEntries(protectedFiles.map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
const before=hashes(),report={requests:[],errors:[]};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const server=http.createServer((req,res)=>{
 let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);if(rel.startsWith('Abyssion/'))rel=rel.slice(9);if(!rel)rel='index.html';
 if(rel==='render.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end('<!doctype html><title>Wordmark export</title><body>');}
 const file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 try{const data=fs.readFileSync(file),type={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.css':'text/css','.js':'text/javascript','.mp4':'video/mp4','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream';report.requests.push({url:req.url,status:200});res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(data);}catch{report.requests.push({url:req.url,status:404});res.writeHead(404);res.end();}
});
let chrome,ws,send,evaluate;
async function nav(route){await send('Page.navigate',{url:'http://127.0.0.1:8148/'+route});await pause(250);for(let i=0;i<100;i++){if(await evaluate('document.readyState==="complete"'))break;await pause(100);}}
async function main(){
 await new Promise(r=>server.listen(8148,'127.0.0.1',r));const profile=fs.mkdtempSync(path.join(os.tmpdir(),'abyssion-og-image-'));
 chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--remote-debugging-port=9248','--remote-allow-origins=*','--no-first-run','--disable-extensions',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let pages;for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9248/json')).json();break;}catch{await pause(100);}}assert.ok(pages);ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));let id=0;const pending=new Map();
 ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};await send('Page.enable');await send('Runtime.enable');
 await nav('render.html');
 const color=/--color-background:\s*(#[0-9a-f]{6})/i.exec(fs.readFileSync(path.join(root,'css/common.css'),'utf8'))[1];assert.equal(color,'#061321');
 const image=await evaluate(`(async()=>{const logo=new Image();logo.src='/${source}';await logo.decode();const c=document.createElement('canvas');c.width=1200;c.height=630;const ctx=c.getContext('2d',{alpha:false});ctx.fillStyle=${JSON.stringify(color)};ctx.fillRect(0,0,1200,630);const width=600,height=600*logo.naturalHeight/logo.naturalWidth,x=(1200-width)/2,y=(630-height)/2;ctx.drawImage(logo,x,y,width,height);return{png:c.toDataURL('image/png'),sourceSize:[logo.naturalWidth,logo.naturalHeight],logoBox:{x,y,width,height},corners:[[0,0],[1199,0],[0,629],[1199,629]].map(([x,y])=>[...ctx.getImageData(x,y,1,1).data])};})()`);
 assert.deepEqual(image.sourceSize,[480,130]);assert.deepEqual(image.logoBox,{x:300,y:233.75,width:600,height:162.5});assert.ok(image.corners.every(p=>JSON.stringify(p)==='[6,19,33,255]'));
 fs.writeFileSync(path.join(root,'logo/og-image.png'),Buffer.from(image.png.split(',')[1],'base64'));delete image.png;report.image={...image,source,color,width:1200,height:630};
 report.routes=[];
 for(const prefix of ['', 'Abyssion/']){
  await nav(prefix);const metadata=await evaluate('[...document.querySelectorAll("meta[property^=\\"og:\\"],meta[name^=\\"twitter:\\"]")].map(e=>({key:e.getAttribute("property")||e.name,content:e.content}))');
  assert.equal(metadata.length,8);assert.ok(!metadata.some(m=>['og:url','og:image','og:image:secure_url','twitter:image'].includes(m.key)));assert.equal(metadata.find(m=>m.key==='twitter:card').content,'summary_large_image');
  const loaded=await evaluate(`(async()=>{const i=new Image();i.src='./logo/og-image.png';await i.decode();return{width:i.naturalWidth,height:i.naturalHeight,url:i.src}})()`);assert.equal(loaded.width,1200);assert.equal(loaded.height,630);assert.equal((await fetch(loaded.url)).status,200);report.routes.push({prefix,metadata,image:loaded});
 }
 assert.equal(report.errors.length,0);assert.deepEqual(hashes(),before);report.protectedHashes=before;report.protectedFilesUnchanged=true;
 const current=fs.readFileSync(path.join(root,'index.html'),'utf8'),old=fs.readFileSync(path.join(out,'before-index.html'),'utf8');assert.equal(current.replace(/  <meta (?:property="og:[^"]+"|name="twitter:[^"]+")[^>]+>\r?\n/g,'').replace(/  <!-- og:url[^\n]*\r?\n/,''),old);
 console.log(JSON.stringify({image:report.image,metadataCount:report.routes[0].metadata.length,errors:report.errors.length,protectedFilesUnchanged:report.protectedFilesUnchanged}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
