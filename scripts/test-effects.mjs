// Real-browser regression test for the workshop. Node 22+, no npm dependencies.
// Usage: CHROME_BIN=/path/to/chrome node scripts/test-effects.mjs [site-root]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const own=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(process.argv[2]||path.join(own,'..'));
const patch=path.resolve(process.env.RTLC_EFFECTS_SOURCE||root);
const browser=process.env.CHROME_BIN || (process.platform==='win32' ?
  path.join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe') : 'chromium');
const profile=await fs.mkdtemp(path.join(process.env.RTLC_TEST_TMP||os.tmpdir(),'rtlc-effects-'));
const server=createServer(async(req,res)=>{
  try {
    const url=new URL(req.url,'http://127.0.0.1');
    const name=decodeURIComponent(url.pathname).slice(1)||'index.html';
    const owner=['scene.js','weather.js'].includes(name)?patch:root;
    const filename=path.resolve(owner,name);
    if(!filename.startsWith(owner+path.sep)) {res.writeHead(404).end();return;}
    let content=await fs.readFile(filename);
    if(name==='index.html'){
      // Exercise the real markup and styling without unrelated network requests.
      content=String(content).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
        .replace('</head>','<script defer src="./scene.js"></script><script defer src="./weather.js"></script></head>');
    }
    const ext=path.extname(name);
    res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.woff':'font/woff'})[ext]||'application/octet-stream');
    res.setHeader('content-security-policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:");
    res.end(content);
  }catch{res.writeHead(404).end();}
});
let client, ws;
try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const port=server.address().port;
  client=spawn(browser,['--headless=new','--no-default-browser-check','--no-first-run','--disable-extensions','--disable-background-networking','--disable-component-update','--disable-sync','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
  let launchError; client.once('error',e=>{launchError=e;});
  let cdpPort;
  for(let i=0;i<200;i++){
    if(launchError) throw launchError;
    try{cdpPort=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);}catch{}
    if(cdpPort)break; await sleep(50);
  }
  assert(cdpPort,'Browser did not start a local debugging session');
  const pages=await (await fetch('http://127.0.0.1:'+cdpPort+'/json/list')).json();
  ws=new WebSocket(pages.find(t=>t.type==='page').webSocketDebuggerUrl);
  const pending=new Map(), errors=[]; let seq=0, tests=0;
  ws.onmessage=e=>{
    const packet=JSON.parse(e.data);
    if(packet.id && pending.has(packet.id)){
      const [ok,no]=pending.get(packet.id); pending.delete(packet.id);
      if(packet.error) no(Error(packet.error.message)); else ok(packet.result);
    }
    if(packet.method==='Runtime.exceptionThrown') errors.push(packet.params.exceptionDetails.text);
  };
  await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no;});
  const send=(method,params={})=>new Promise((ok,no)=>{pending.set(++seq,[ok,no]);ws.send(JSON.stringify({id:seq,method,params}));});
  const js=async expression=>{
    const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  };
  const check=(name,result)=>{assert(result,name);tests++;console.log('PASS '+name);};
  const expect=async(name,expr)=>{
    for(let i=0;i<60;i++){if(await js(expr)){check(name,true);return;}await sleep(50);}
    assert.fail(name+' ('+expr+')');
  };
  await send('Page.enable');await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument',{source:[
    "window.qaLink=new EventTarget; qaLink.saveData=false; Object.defineProperty(navigator,'connection',{get:()=>qaLink});",
    "window.qaCPU=12;window.qaRAM=8;Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>qaCPU});Object.defineProperty(navigator,'deviceMemory',{get:()=>qaRAM});",
    "window.qaFrames=0;const nativeRAF=requestAnimationFrame;window.requestAnimationFrame=f=>{qaFrames++;return nativeRAF.call(window,f)};"
  ].join('')});
  const viewport=w=>send('Emulation.setDeviceMetricsOverride',{width:w,height:1024,deviceScaleFactor:1,mobile:false});
  const motion=value=>send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]});
  const quality=value=>"document.documentElement.dataset.quality==='"+value+"'";
  const mode=value=>js("document.getElementById('quality').value='"+value+"';document.getElementById('quality').dispatchEvent(new Event('change'))");
  const signal=(key,value)=>js(key+'='+value+";qaLink.dispatchEvent(new Event('change'))");
  await viewport(1440);await motion('no-preference');
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/'});
  await expect('desktop auto high',quality('high'));
  await js("document.getElementById('scene').scrollIntoView()");
  await expect('active rain schedules frames','qaFrames>2');
  await viewport(390);await expect('mobile auto medium',quality('medium'));
  await viewport(1440);await expect('desktop restored on resize',quality('high'));
  await signal('window.qaCPU',4);await expect('four threads: low',quality('low'));
  await signal('window.qaCPU',12);await signal('window.qaRAM',4);await expect('four GiB: low',quality('low'));
  await signal('qaLink.saveData',true);await expect('save data: off',quality('off'));
  await sleep(100);const count=await js('qaFrames');await sleep(350);check('off: no pending/repeating frame requests',count===await js('qaFrames'));
  await mode('high');await expect('manual high overrides auto data saver',quality('high'));
  await motion('reduce');await expect('system reduced motion: off',quality('off'));
  await motion('no-preference');await expect('manual selection restored',quality('high'));
  await mode('off');await expect('manual off',quality('off'));
  await send('Page.reload',{ignoreCache:true});
  await expect('manual preference survives reload',quality('off')+"&&document.getElementById('quality').value==='off'");
  await mode('auto');await expect('auto restores on request',quality('high'));
  await motion('reduce');await expect('auto reacts to OS reduced motion',quality('off'));
  check('no script exceptions',errors.length===0);console.log(tests+' checks passed.');
} finally {
  ws?.close(); client?.kill(); await new Promise(resolve=>server.close(resolve));
  await fs.rm(profile,{recursive:true,force:true,maxRetries:10,retryDelay:200}).catch(e=>console.warn('Chrome profile cleanup:',e.code));
}
