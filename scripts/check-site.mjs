import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const root=fileURLToPath(new URL('../',import.meta.url));
const base=new URL('https://hayrizan.github.io/rtlc-team/');
const read=name=>fs.readFile(path.join(root,name),'utf8');
const exists=name=>fs.stat(path.join(root,name)).then(x=>x.isFile(),()=>false);
const groups=await fs.readdir(path.join(root,'game'),{withFileTypes:true});
const releases=groups.filter(x=>x.isDirectory()).map(x=>x.name).sort();
assert(releases.length>0);
const routes=['','catalog/','team/','support/',...releases.map(id=>'game/'+id+'/')];
let checks=0; const ok=(value,label)=>{assert(value,label);checks++;};
const local=new Set();
for(const route of [...routes,'editor.html','404.html']){
  const name=route.endsWith('/')||!route?route+'index.html':route;
  const html=await read(name);
  for(const key of ['og:title','og:description','og:image','og:type','og:url','twitter:card'])
    ok(new RegExp('(?:property|name)="'+key+'"','g').test(html),name+' missing '+key);
  ok(html.includes('rel="canonical" href="'+new URL(route,base).href+'"'),name+' canonical');
  ok(!/#(?:projects|news)(?:[?"']|$)|href="(?:\.\/)?(?:projects|news)\//.test(html),name+' retired routes');
  if(name==='editor.html'||name==='404.html')ok(/name="robots" content="noindex/.test(html),name+' noindex');
  const current=new URL(route,base);
  const declaredBase=html.match(/<base\b[^>]*href="([^"]+)"/i)?.[1];
  const from=declaredBase?new URL(declaredBase,current):current;
  for(const [,value] of html.replace(/<base\b[^>]*>/ig,'').matchAll(/(?:\bsrc|\bhref|\bposter)="([^"]+)"/gi)){
    if(value.startsWith('#'))continue;
    const u=new URL(value.replaceAll('&amp;','&'),from);
    if(u.origin!==base.origin)continue;
    ok(u.pathname.startsWith(base.pathname),name+': project path escapes '+value);
    const rel=decodeURIComponent(u.pathname.slice(base.pathname.length));
    local.add(rel.endsWith('/')||!rel?rel+'index.html':rel);
  }
  if(route.startsWith('game/'))ok(/<div[^>]*id="page"[^>]*>[\s\S]+?<h1>/.test(html),name+' empty static release');
}
for(const name of local)ok(await exists(name),'missing local file '+name);
const home=await read('index.html');
const team=await read('team/index.html');
ok(/<section\b[^>]*\bid="developers"/.test(team),'static team developer anchor');
ok(team.includes('mailto:Hayrizan@gmail.com'),'static developer contact');
ok(/href="(?:\.\/)?team\/(?:\?lang=(?:ru|en))?#developers"/.test(home),'home developer link');
const heroCopy=home.match(/<div class="hero-copy">([\s\S]*?)<\/div>/)?.[1];
ok(/<h1\b/.test(heroCopy) && !/<(?:a|button)\b/.test(heroCopy),'hero keeps its title without repeated navigation');
const sitemap=await read('sitemap.xml');
const robots=await read('robots.txt');
ok((sitemap.match(/<loc>/g)||[]).length===routes.length,'sitemap count');
ok(!/\/(?:projects|news|editor|404)[/<.]/.test(sitemap),'retired/nonindex route in sitemap');
ok(robots.includes(new URL('sitemap.xml',base).href),'robots sitemap');
for(const [marker,pattern,count] of [['FEATURED',/href="game\//g,4],['SOCIALS',/<a\b/g,4]]){
  const block=home.split('<!-- RTLC:'+marker+':START -->')[1]?.split('<!-- RTLC:'+marker+':END -->')[0];
  ok((block?.match(pattern)||[]).length===count,'static '+marker);
}
ok(!home.includes('id="draft"')&&!/href="[^"]*editor\.html"/.test(home.split('<footer>')[1]),'public draft/editor exposure');
console.log('PASS static: '+routes.length+' indexable pages, '+local.size+' local link/resource targets, '+checks+' assertions');

if(process.argv.includes('--browser')){
 const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.xml':'application/xml'};
 const originPath='/rtlc-team/';
 let proc,ws;
 const expected404=originPath+'foo/bar/baz', notFound=[];
 const server=createServer(async(req,res)=>{
  try{
   const u=new URL(req.url,'http://127.0.0.1');
   if(!u.pathname.startsWith(originPath)){res.writeHead(404).end();return;}
   const name=decodeURIComponent(u.pathname.slice(originPath.length));
   const target=path.resolve(root,name.endsWith('/')||!name?name+'index.html':name);
   if(!target.startsWith(path.resolve(root)+path.sep))throw Error('outside QA root');
   res.setHeader('content-type',mime[path.extname(target)]||'application/octet-stream');
   res.setHeader('content-security-policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self'; media-src 'self'; font-src 'self';");
   res.end(await fs.readFile(target));
  }catch{
   if(req.headers['sec-fetch-dest']==='document'||(req.headers.accept||'').includes('text/html')){
    res.writeHead(404,{'content-type':'text/html; charset=utf-8'});
    res.end(await read('404.html'));
   }else res.writeHead(404).end();
  }
 });
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'rtlc-site-chrome-'));
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const testOrigin='http://127.0.0.1:'+server.address().port;
  const url=testOrigin+originPath;
  const bin=process.env.CHROME_BIN || (process.platform==='win32'?path.join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe'):'chromium');
  proc=spawn(bin,['--headless=new','--no-default-browser-check','--no-first-run','--disable-extensions','--disable-background-networking','--disable-component-update','--disable-sync','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+tmp,'about:blank'],{stdio:'ignore',windowsHide:true});
  let launchError, port;
  proc.once('error',e=>{launchError=e;});
  for(let i=0;i<200&&!port;i++){if(launchError)throw launchError;try{port=+(await fs.readFile(path.join(tmp,'DevToolsActivePort'),'utf8')).split('\n')[0];}catch{await sleep(50);}}
  ok(port,'browser debugging port');
  const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  ws=new WebSocket(pages.find(t=>t.type==='page').webSocketDebuggerUrl);
  const pending=new Map(),errors=[],missing=[];let seq=0;
  ws.onmessage=e=>{
   const m=JSON.parse(e.data);
   if(pending.has(m.id)){const [yes,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(m.error.message)):yes(m.result);}
   if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
   if(m.method==='Runtime.consoleAPICalled' && m.params.type==='error')errors.push(m.params.args.map(a=>a.description||a.value).join(' '));
   if(m.method==='Network.responseReceived' && m.params.response.url.startsWith(url) && m.params.response.status>=400){
    const u=new URL(m.params.response.url);
    if(u.pathname===expected404&&m.params.type==='Document'&&m.params.response.status===404)notFound.push(u.pathname);
    else missing.push(m.params.response.url);
   }
  };
  await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no;});
  const send=(method,params={})=>new Promise((yes,no)=>{const id=++seq;pending.set(id,[yes,no]);ws.send(JSON.stringify({id,method,params}));});
  const js=async expression=>{
   const v=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(v.exceptionDetails)throw Error(v.exceptionDetails.exception?.description||v.exceptionDetails.text);
   return v.result.value;
  };
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
  const viewport=async(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  async function go(route, lang='ru'){
   const address=url+route+(route.includes('?')?'&':'?')+'lang='+lang;
   await send('Page.navigate',{url:address});
   for(let i=0;i<100;i++){
    try {if(await js('location.href.startsWith('+JSON.stringify(address)+') && document.readyState==="complete" && Boolean(window.RTLC_I18N)'))return;}catch{}
    await sleep(30);
   }
   throw Error('Navigation timed out: '+address);
  }
  const metrics='({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})';
  async function layout(where){const m=await js(metrics);ok(m.scroll<=m.width+1,where+' overflow '+JSON.stringify(m));}
  await viewport(1440,900);
  await go('');
  ok(await js('document.querySelectorAll("#nav a[data-page]").length')===4,'menu contains 4 sections');
  ok(await js('document.querySelector("#featured img").width>0'),'release cover visible');
  ok(await js('!document.querySelector("#draft")'),'draft absent');
  for(const lang of ['ru','en']){
   await go('',lang);
   ok(await js('document.documentElement.lang==='+JSON.stringify(lang)+' && !document.querySelector(".hero-copy :is(a,button,.actions)")'),'hero actions absent '+lang);
   ok(await js('document.querySelector(".hero-copy h1")?.textContent.trim()==="RTLC TEAM" && document.querySelector(".hero-copy p")?.getBoundingClientRect().height>0'),'hero copy stays visible '+lang);
   ok(await js('!document.querySelector(".site-sections,#release-comparison,.cmp-card,#sections-heading")'),'retired home blocks absent '+lang);
   ok(await js('Array.from(document.querySelectorAll("#books .book"),a=>a.hash).join("|")')==='#catalog|#team|#support','book navigation '+lang);
   ok(await js('Array.from(document.querySelectorAll("#nav a[data-page]"),a=>a.dataset.page).join("|")')==='home|catalog|team|support','header navigation '+lang);
   ok(await js('document.querySelector("#featured").closest(".modules").previousElementSibling.contains(document.querySelector("#books"))'),'releases follow the workshop scene '+lang);
   ok(await js('!performance.getEntriesByType("resource").some(r=>/comparison/.test(r.name))'),'no unused comparison requests '+lang);
   await js('document.querySelector("#books .book").click()');
   for(let i=0;i<50 && !(await js('location.hash==="#catalog" && !document.getElementById("page").hidden'));i++)await sleep(30);
   ok(await js('location.hash==="#catalog" && !!document.querySelector("#page .catalog-controls")'),'book opens catalog '+lang);
  }
  for(const route of routes.slice(1)){
   await go(route,'en');
   ok(await js('document.documentElement.lang==="en" && !document.getElementById("page").hidden'),route+' English route');
   ok(await js('Boolean(document.querySelector("#page h1")?.textContent.trim())'),route+' heading');
   await layout(route);
  }
  for(const width of [320,390,768]){
   await viewport(width,860);
   for(const route of ['','catalog/','team/','support/','game/homebody/']) {
    await go(route,width===390?'en':'ru');
    await layout(route+' '+width);
    if(!route)ok(await js('!document.querySelector(".hero-copy :is(a,button,.actions)")'),'no repeated hero buttons at '+width);
    ok(await js('Array.from(document.querySelectorAll("img")).every(i=>i.hasAttribute("width")&&i.hasAttribute("height"))'),route+' no missing image dimensions');
   }
  }
  await go('catalog/');
  await js('(()=>{const q=document.querySelector(".catalog-controls [name=q]");q.value="Venba";q.dispatchEvent(new Event("input",{bubbles:true}));})()');
  ok(await js('document.querySelectorAll(".catalog-cards > li").length')===1,'search narrows catalog');
  ok(await js('document.querySelector(".catalog-cards h2").textContent')==='Venba','found correct release');
  await send('Browser.grantPermissions',{origin:testOrigin,permissions:['clipboardReadWrite','clipboardSanitizedWrite']});
  await send('Page.bringToFront');
  await send('Emulation.setFocusEmulationEnabled',{enabled:true});
  async function clickEmail(){
   const point=await js('(()=>{const b=document.querySelector("[data-copy-email]");b.scrollIntoView({block:"center"});const r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');
   await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
  }
  const waitOn=async(condition,label)=>{
   for(let i=0;i<100;i++){
    try {if(await js(condition))return;}catch{}
    await sleep(30);
   }
   throw Error(label);
  };
  await go('','en');
  await js('document.querySelector("[data-developer-link]").click()');
  await waitOn('location.pathname==="/rtlc-team/team/" && location.hash==="#developers" && document.documentElement.lang==="en" && Boolean(document.querySelector("[data-copy-email]"))','English footer did not open developer block');
  ok(await js('document.querySelector("#developers").getBoundingClientRect().top>=0 && document.querySelector("#developers").getBoundingClientRect().top<innerHeight/2'),'developer anchor scrolled into view');
  ok(await js('document.querySelector("#developer-email").getAttribute("href")==="mailto:Hayrizan@gmail.com" && document.querySelector("#developers a[href^=catalog]").href.includes("/rtlc-team/catalog/")'),'developer email and portfolio routes');
  await clickEmail();
  await waitOn('document.querySelector("#developer-copy-status")?.textContent==="Copied!"','clipboard confirmation not shown');
  ok(await js('navigator.clipboard.readText().then(s=>s==="Hayrizan@gmail.com")'),'copied exact email address');
  await send('Page.navigate',{url:url+'?lang=ru#team'});
  await waitOn('location.hash==="#team" && document.documentElement.lang==="ru" && Boolean(document.querySelector("[data-copy-email]"))','legacy Russian team route');
  ok(await js('document.querySelector("#developers").textContent.includes("\u0414\u043b\u044f \u0440\u0430\u0437\u0440\u0430\u0431\u043e\u0442\u0447\u0438\u043a\u043e\u0432")'),'Russian developer label on legacy team route');
  await clickEmail();
  await waitOn('document.querySelector("#developer-copy-status")?.textContent==="\u0421\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d\u043e!"','Russian clipboard confirmation not shown');
  const errorAddress=testOrigin+expected404;
  const response=await fetch(errorAddress,{headers:{accept:'text/html'}});
  ok(response.status===404 && (await response.text()).includes('id="error-title"'),'nested document is HTTP 404');
  const errorReady=async()=>{
   for(let i=0;i<100;i++){
    try {if(await js('location.pathname==='+JSON.stringify(expected404)+' && document.readyState==="complete" && Boolean(document.querySelector("#error-languages[data-ready]"))'))return;}catch{}
    await sleep(30);
   }
   throw Error('Nested 404 was not initialized');
  };
  await js('localStorage.setItem("rtlc.ui.language","en")');
  await viewport(320,840);
  await send('Page.navigate',{url:errorAddress});
  await errorReady();
  ok(await js('document.documentElement.lang==="en" && document.querySelector("#error-title").textContent.includes("Page not found")'),'404 uses saved English');
  await layout('nested 404 English 320');
  await js('document.querySelector("#error-languages [data-lang=ru]").click()');
  ok(await js('document.documentElement.lang==="ru" && localStorage.getItem("rtlc.ui.language")==="ru"'),'404 RU switch persists');
  await viewport(1440,900);
  await layout('nested 404 Russian 1440');
  ok(await js('new URL(document.querySelector("#error-catalog").href).pathname==="/rtlc-team/catalog/" && new URL(document.querySelector("#error-home").href).pathname==="/rtlc-team/"'),'404 actions stay in the project');
  ok(await js('[...document.styleSheets].some(s=>s.href?.endsWith("/rtlc-team/not-found.css"))'),'404 styles loaded');
  ok(notFound.length>=1,'real browser received nested HTTP 404');
  ok(!errors.length,errors.join('\n'));
  ok(!missing.length,missing.join('\n'));
  console.log('PASS browser: all direct routes, RU/EN, three mobile widths, workshop navigation, search; '+checks+' total assertions, zero unexpected local 404s or JavaScript errors.');
 }finally{
  ws?.close();proc?.kill();await new Promise(r=>server.close(r));
  const ownedTmp=path.resolve(tmp);
  if(path.dirname(ownedTmp)===path.resolve(os.tmpdir())&&path.basename(ownedTmp).startsWith('rtlc-site-chrome-'))
   await fs.rm(ownedTmp,{recursive:true,force:true,maxRetries:5,retryDelay:120}).catch(()=>{});
 }
}
