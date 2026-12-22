// Local Chrome checks for 10-1; not loaded by the website.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = process.cwd();
const output = path.join(root, 'reports/mobile-menu-spacing');
const previous = process.argv.includes('--regression') ? JSON.parse(fs.readFileSync(path.join(output, 'checks.json'))) : null;
const report = { mobile: previous?.mobile || [], regression: [], errors: [] };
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
    const source = baseline && rel === 'index.html' ? path.join(output, 'before-index.html')
      : baseline && rel === 'js/common.js' ? path.join(output, 'before-common.js') : file;
    const data = fs.readFileSync(source);
    res.writeHead(200, { 'Content-Type': type || 'application/octet-stream', 'Content-Length': data.length, 'Cache-Control': 'no-store' });
    res.end(data);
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
  await send('Page.navigate', { url: 'http://127.0.0.1:8131/' + (baseline ? 'baseline/' : '') });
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
  await new Promise(r => server.listen(8131, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'abyssion-mobile-common-'));
  chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--no-sandbox', '--remote-debugging-port=9231', '--remote-allow-origins=*', '--no-first-run', '--disable-extensions', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i=0;i<100;i++) { try { pages=await (await fetch('http://127.0.0.1:9231/json')).json();break; } catch { await pause(100); } }
  assert.ok(pages);
  ws = new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.addEventListener('open',r,{once:true}));
  let id=0;const pending=new Map();
  ws.addEventListener('message',event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')report.errors.push(m.params.exceptionDetails);});
  send=(method,params={})=>new Promise((resolve,reject)=>{const next=++id;pending.set(next,{resolve,reject});ws.send(JSON.stringify({id:next,method,params}));});
  evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
  await send('Page.enable');await send('Runtime.enable');await send('DOM.enable');await send('CSS.enable');
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  for (const width of (process.argv.includes('--regression') ? [] : process.argv.includes('--visual') ? [400] : [320,360,390,400,430,600])) {
    await size(width,912);await nav();
    let g=await evaluate(geometry);assert.equal(g.header.h,50);assert.ok(g.logo.x>=0&&g.logo.x+g.logo.w<g.toggle.x);assert.equal(g.footerOverflow.length,0);
    const item={width,initial:g};
    if(width===400){
      await shot('header-400');
      const {root:doc}=await send('DOM.getDocument');
      report.fonts=[];
      for(const selector of ['.footer-heading','.footer-list','.header-submenu-link']){
        const {nodeId}=await send('DOM.querySelector',{nodeId:doc.nodeId,selector});
        report.fonts.push({selector,...await send('CSS.getPlatformFontsForNode',{nodeId})});
      }
    }
    await evaluate('window.scrollTo(0,400)');await pause(120);
    await click('.header-toggle');await pause(100);
    g=await evaluate(geometry);assert.equal(g.locked,true);assert.equal(g.bodyPosition,'fixed');assert.equal(g.scrolled,true);
    report.spacing={closed:await evaluate('(()=>{const e=document.querySelector("#explore-trigger"),n=document.querySelector(".header-nav");return {y:e.getBoundingClientRect().y,height:e.getBoundingClientRect().height,padding:getComputedStyle(e).padding,navTop:getComputedStyle(n).paddingTop};})()')};
    assert.equal(report.spacing.closed.y,90);assert.equal(report.spacing.closed.height,120);assert.equal(report.spacing.closed.navTop,'40px');
    await click('#explore-trigger');await pause(100);
    report.spacing.openingY=await evaluate('document.querySelector("#explore-trigger").getBoundingClientRect().y');
    item.opening=await evaluate(geometry);
    await pause(300);item.open=await evaluate(geometry);report.spacing.openY=await evaluate('document.querySelector("#explore-trigger").getBoundingClientRect().y');assert.equal(item.open.accordion[0].expanded,'true');
    assert.ok(item.opening.accordion[0].box.h<item.open.accordion[0].box.h);
    await click('#explore-trigger');await pause(100);item.closing=await evaluate(geometry);report.spacing.closingY=await evaluate('document.querySelector("#explore-trigger").getBoundingClientRect().y');assert.deepEqual([report.spacing.openingY,report.spacing.openY,report.spacing.closingY],[90,90,90]);
    assert.ok(item.closing.accordion[0].box.h>101);await pause(300);
    await click('#explore-trigger');await pause(400);
    if(width===400){await size(400,768);await shot('menu-400');await size(400,912);}
    assert.equal(await evaluate('document.querySelector(".header-nav").scrollWidth>document.querySelector(".header-nav").clientWidth'),false);
    if(width===400){
      for(const id of ['reservation-trigger','information-trigger']){
        await evaluate(`document.querySelector('#${id}').scrollIntoView({block:'nearest'})`);
        await click('#'+id);await pause(400);
        assert.equal(await evaluate(`document.querySelector('#${id}').getAttribute('aria-expanded')`),'true');
        assert.equal(await evaluate('[...document.querySelectorAll(".header-menu-link[aria-expanded=true]")].length'),1);
      }
    }
    await key('Escape','Escape',27);await pause(100);g=await evaluate(geometry);assert.equal(g.locked,false);assert.equal(g.scroll,400);assert.equal(g.open,false);
    await size(width,320);await click('.header-toggle');await click('#explore-trigger');await pause(400);
    g=await evaluate(geometry);assert.ok(g.navHeight>g.nav.h);
    await evaluate('document.querySelector(".header-nav").scrollTop=100');
    assert.ok((await evaluate(geometry)).navScroll>0);
    await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:width/2,y:200,deltaX:0,deltaY:160});await pause(150);
    assert.ok((await evaluate(geometry)).navScroll>100);
    assert.equal(await evaluate('document.documentElement.style.getPropertyValue("--mobile-menu-offset")'),'-400px');
    await click('.header-toggle');await pause(100);assert.equal((await evaluate(geometry)).scroll,400);
    await size(width,912);
    await evaluate('window.scrollTo(0,document.querySelector("#main-visual").offsetHeight+100)');await pause(350);
    assert.equal((await evaluate(geometry)).topVisible,true);
    await click('.top-button');await until('scrollY===0');await pause(100);assert.equal((await evaluate(geometry)).topVisible,false);
    await evaluate('window.scrollTo(0,document.body.scrollHeight)');await pause(350);g=await evaluate(geometry);report.lastGeometry=g;assert.ok(g.top.y+g.top.h<=g.footer.y,'TOP stays above footer');
    item.footer=g;
    if(width===400){await size(400,869);await evaluate('window.scrollTo(0,document.querySelector(".site-footer").getBoundingClientRect().top+scrollY-140)');await pause(300);await shot('footer-400');}
    report.mobile.push(item);
  }
  if(process.argv.includes('--visual'))return;
  await size(400,768);await nav();
  await evaluate('document.querySelector(".header-toggle").focus()');
  await key('Enter','Enter',13);await pause(100);
  await key('Tab','Tab',9);
  assert.equal(await evaluate('document.activeElement.id'),'explore-trigger');
  assert.equal(await evaluate('document.activeElement.matches(":focus-visible")'),true);
  await key('Enter','Enter',13);await pause(400);await key('Tab','Tab',9);
  assert.equal(await evaluate('document.activeElement.getAttribute("href")'),'#about');
  await key('Enter','Enter',13);await pause(400);
  assert.equal(await evaluate('location.hash'),'#about');
  assert.equal((await evaluate(geometry)).locked,false);
  assert.equal(await evaluate('Math.round(document.querySelector("#about").getBoundingClientRect().top)'),50);
  report.keyboardAndAnchor=true;
  const footerLinks=await evaluate(`[...document.querySelectorAll('.site-footer a[href^="#"]')].map(e=>e.getAttribute('href'))`);
  assert.deepEqual(footerLinks,['#exhibition','#reservation']);
  await evaluate(`document.querySelector('.footer-link[href="#reservation"]').click()`);await pause(200);
  assert.equal(await evaluate('location.hash'),'#reservation');
  report.footerAnchor=true;
  // Touch highlights, full viewport background, and reduced-motion behavior.
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".header-toggle")).webkitTapHighlightColor'),'rgba(0, 0, 0, 0)');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await click('.header-toggle');await click('#explore-trigger');
  assert.equal(await evaluate('getComputedStyle(document.querySelector(".header-menu-item")).transitionDuration'),'0s');
  await key('Escape','Escape',27);
  await send('Emulation.setEmulatedMedia',{features:[]});
  report.reducedMotion=true;
  // Border changes while open must release fixed-body state and restore desktop DOM.
  await size(400,768);await nav();await evaluate('scrollTo(0,400)');await click('.header-toggle');await until('document.documentElement.classList.contains("is-mobile-menu-open")');
  await size(601,950);assert.equal((await evaluate(geometry)).locked,false);assert.equal((await evaluate(geometry)).scroll,400);
  await click('.header-toggle');await size(1025,950);assert.equal((await evaluate(geometry)).open,false);
  assert.equal(await evaluate('document.querySelector(".header-toggle").hidden'),true);
  for(const width of [601,768,1024,1025,1920]) {
    await size(width,950);await nav(true);const before=await evaluate(snapshot);
    if(width<=1024){await click('.header-toggle',false);await click('#explore-trigger',false);await pause(500);}
    else {await evaluate('document.querySelector("#explore-trigger").focus()');await pause(350);}
    await evaluate('document.getAnimations().filter(a=>a.effect?.target?.closest(".site-header")).forEach(a=>a.finish())');
    const openBefore=await evaluate(snapshot);
    await nav();const after=await evaluate(snapshot);
    fs.writeFileSync(path.join(output,`regression-${width}.json`),JSON.stringify({before,after}));
    assert.deepEqual(after,before,`unchanged layout/styles ${width}`);
    if(width<=1024){await click('.header-toggle',false);await click('#explore-trigger',false);await pause(500);}
    else {await evaluate('document.querySelector("#explore-trigger").focus()');await pause(350);}
    await evaluate('document.getAnimations().filter(a=>a.effect?.target?.closest(".site-header")).forEach(a=>a.finish())');
    const openAfter=await evaluate(snapshot);
    fs.writeFileSync(path.join(output,`menu-regression-${width}.json`),JSON.stringify({before:openBefore,after:openAfter}));
    assert.deepEqual(openAfter,openBefore,`unchanged menu ${width}`);
    report.regression.push(width);
  }
  assert.equal(report.errors.length,0);
  console.log(JSON.stringify({mobile:report.mobile.length,regression:report.regression,errors:report.errors.length,overflow:report.mobile.map(x=>[x.width,x.initial.overflow])}));
}
main().catch(error=>{report.failure=error.stack;console.error(error);process.exitCode=1;}).finally(async()=>{
  fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(report,null,2));
  if(ws?.readyState===WebSocket.OPEN){send('Browser.close').catch(()=>{});ws.close();}
  chrome?.kill();server.close();
});
