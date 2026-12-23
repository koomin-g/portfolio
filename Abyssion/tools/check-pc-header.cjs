// Focused PC header regression check; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'reports/pc-header');
const baseline = process.argv.includes('--before');
fs.mkdirSync(output, { recursive: true });
if (baseline) fs.copyFileSync(path.join(root, 'css/common.css'), path.join(output, 'before-common.css'));
const pause = ms => new Promise(r => setTimeout(r, ms));
const report = { phase: baseline ? 'before' : 'after', widths: [], errors: [] };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).slice(1) || 'index.html';
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  try {
    const data = fs.readFileSync(file);
    const type = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2' }[path.extname(file)];
    res.writeHead(200, { 'Content-Type': type || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch { res.writeHead(404); res.end(); }
});
let chrome, ws, send, evaluate;
const snap = `(() => {
  const rect = e => { const b = e.getBoundingClientRect(); return { x:b.x, y:b.y, width:b.width, height:b.height, right:b.right, bottom:b.bottom }; };
  const style = (e, props) => Object.fromEntries(props.map(p=>[p,getComputedStyle(e)[p]]));
  const header=document.querySelector('.site-header'), inner=header.querySelector('.header-inner');
  const labels=[...header.querySelectorAll('.header-menu-link')];
  return {
    width:innerWidth, height:innerHeight, scrollWidth:document.documentElement.scrollWidth,
    header:rect(header), logo:rect(header.querySelector('.header-logo')),
    logoImages:[...header.querySelectorAll('.header-logo img')].map(e=>rect(e)),
    inner:style(inner,['paddingLeft','paddingRight']), gap:getComputedStyle(header.querySelector('.header-menu')).columnGap,
    toggle:{hidden:header.querySelector('.header-toggle').hidden,rect:rect(header.querySelector('.header-toggle'))},
    labels:labels.map(e=>({text:e.textContent,rect:rect(e),style:style(e,['fontFamily','fontSize','fontWeight','whiteSpace'])})),
    groups:[...header.querySelectorAll('.header-submenu')].map(e=>({id:e.id,rect:rect(e),inert:e.inert,links:[...e.querySelectorAll('.header-submenu-link')].map(l=>rect(l))})),
    open:header.classList.contains('is-menu-open'), compactOpen:header.classList.contains('is-tablet-open'),
    dropdownHidden:header.querySelector('.header-dropdown').getAttribute('aria-hidden'),
    sections:[...document.querySelectorAll('main > section,.site-footer')].map(e=>({id:e.id,rect:rect(e)}))
  };
})()`;
async function click(selector) {
  const p=await evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()`);
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});
}
async function move(x,y) { await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y}); }
async function key(key,code,windowsVirtualKeyCode) {
  await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode});
}
async function shot(name,width,height) {
  // Mobile menu locking resets document scroll; use the current page origin.
  const y=await evaluate('window.scrollY');
  const r=await send('Page.captureScreenshot',{format:'png',clip:{x:0,y,width,height,scale:1},captureBeyondViewport:false});
  fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));
}
async function main() {
  await new Promise(r=>server.listen(8141,'127.0.0.1',r));
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'abyssion-pc-header-'));
  chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--no-sandbox','--remote-debugging-port=9241','--remote-allow-origins=*','--no-first-run','--disable-extensions',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
  let pages;
  for(let i=0;i<100;i++){try{pages=await(await fetch('http://127.0.0.1:9241/json')).json();break;}catch{await pause(100);}}
  assert.ok(pages,'Chrome debugging connection');
  ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');
  const before=baseline?null:JSON.parse(fs.readFileSync(path.join(output,'before.json')));
  for(const width of [1920,1440,1280,1200,1100,1025,1024,601,600,400]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    await move(0,800);
    await send('Page.navigate',{url:'http://127.0.0.1:8141/'});
    for(let i=0;i<100;i++){if(await evaluate('document.readyState === "complete"'))break;await pause(100);}
    await evaluate('document.fonts.ready.then(()=>{scrollTo(0,100);return true})');await pause(500);
    const closed=await evaluate(snap);
    if(width>1024){const b=closed.labels[0].rect;await move(b.x+b.width/2,40);}
    else {await click('.header-toggle');await click('#explore-trigger');}
    await pause(400);
    const open=await evaluate(snap);
    await shot(`${report.phase}-${width}`,width,width>1024?330:780);
    const entry={width,closed,open};
    report.widths.push(entry);
    if(!baseline) {
      const old=before.widths.find(x=>x.width===width);
      assert.deepEqual(closed.sections,old.closed.sections,'other sections unchanged '+width);
      if(width>=1440 || width<=1024) {
        assert.deepEqual(closed,old.closed,'closed header unchanged '+width);
        assert.deepEqual(open,old.open,'open header unchanged '+width);
      }
      if(width>1024) {
        assert.ok(open.open && open.dropdownHidden==='false');
        assert.ok(closed.logo.x>=0);
        assert.ok(closed.logo.right+24<=closed.labels[0].rect.x,'logo/menu clearance '+width);
        for(const l of closed.labels){assert.ok(l.rect.x>=0&&l.rect.right<=width,'label inside '+width);assert.equal(l.style.whiteSpace,'nowrap');}
        for(const [i,g] of open.groups.entries()) {
          const l=open.labels[[0,2,3][i]].rect;
          for(const link of g.links){assert.ok(Math.abs(link.x+link.width/2-l.x-l.width/2)<.1,'dropdown center '+width);assert.ok(link.x>=0&&link.right<=width);}
        }
        assert.ok(closed.scrollWidth<=width,'horizontal overflow '+width);
        if (width === 1025) {
        await move(20,150);await pause(200);assert.equal(await evaluate("document.querySelector('.site-header').classList.contains('is-menu-open')"),true);
        const archive=closed.labels[1].rect;await move(archive.x+archive.width/2,40);await pause(200);assert.equal(await evaluate("document.querySelector('.site-header').classList.contains('is-menu-open')"),true);
        await key('Escape','Escape',27);await pause(350);assert.equal(await evaluate("document.querySelector('.site-header').classList.contains('is-menu-open')"),false);
        await move(0,800);
        await evaluate("document.querySelector('.header-logo').focus()");await pause(200);
        await evaluate("document.querySelector('#explore-trigger').focus()");await pause(400);
        entry.keyboardBefore=await evaluate("({active:document.activeElement.id,open:document.querySelector('.site-header').classList.contains('is-menu-open'),hidden:document.querySelector('#gnb-dropdown').getAttribute('aria-hidden'),visibility:getComputedStyle(document.querySelector('#gnb-dropdown')).visibility})");
        await key('ArrowDown','ArrowDown',40);await pause(100);assert.equal(await evaluate('document.activeElement.textContent'),'About',JSON.stringify(entry.keyboardBefore));
        await key('Escape','Escape',27);assert.equal(await evaluate('document.activeElement.id'),'explore-trigger');
        await move(0,800);await pause(350);await move(closed.labels[0].rect.x+5,40);await pause(400);
        assert.equal(await evaluate("document.querySelector('.site-header').classList.contains('is-menu-open')"),true);
        await move(0,800);await pause(350);assert.equal(await evaluate("document.querySelector('.site-header').classList.contains('is-menu-open')"),false);
        entry.interactions='hover, panel background, ARCHIVE retention, Escape, ArrowDown, focus return, pointer exit close passed';
        }
      }
    }
    console.log(JSON.stringify({phase:report.phase,width,gap:closed.gap,padding:closed.inner,logo:closed.logo,menuRight:closed.labels.at(-1).rect.right}));
  }
  assert.equal(report.errors.length,0);
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(()=>{fs.writeFileSync(path.join(output,report.phase+'.json'),JSON.stringify(report,null,2));if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}chrome?.kill();server.close();});
