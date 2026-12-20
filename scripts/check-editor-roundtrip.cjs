'use strict';
// Optional DOM integration check: npm install --no-save jsdom, then node scripts/check-editor-roundtrip.cjs
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),{JSDOM}=require("jsdom");
const root=path.resolve(__dirname,".."), base=process.env.RTLC_BASE || root;
const file=f=>path.join(root,f);
const html=fs.readFileSync(file("editor.html"),"utf8");
const doc=new JSDOM(html,{url:"http://localhost/editor.html",runScripts:"outside-only"}),w=doc.window,d=w.document;
for (const f of ["catalog.js","release-content.js","sections.js","release-schema.js","editor.js"])
 w.eval(fs.readFileSync(fs.existsSync(file(f))?file(f):path.join(base,f),"utf8"));
assert.ok(d.querySelector('a[href="./index.html?draft=1"]'));
const prod=new JSDOM(html,{url:"https://example.org/r/editor.html",runScripts:"outside-only"});
for (const name of ["catalog.js","release-content.js","sections.js","release-schema.js","editor.js"])
 prod.window.eval(fs.readFileSync(fs.existsSync(file(name))?file(name):path.join(base,name),"utf8"));
assert.ok(!prod.window.document.querySelector('a[href*="draft=1"]'));
assert.ok(prod.window.document.getElementById("export-json"));
prod.window.close();
const all=w.RTLC_CATALOG; assert.equal(all.length,d.querySelectorAll("#records button").length);
const feedback=()=>d.getElementById("feedback").textContent;
assert.ok(!d.querySelector("[data-section=news]"));
const clickRecord=word=>{const el=[...d.querySelectorAll("#records button")].find(x=>x.textContent.startsWith(word));assert.ok(el);el.click();};
const submit=()=>d.querySelector("#form").dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
const read=()=>JSON.parse(w.localStorage.getItem('rtlc.editor.v1'));
(async () => {
clickRecord("Homebody"); submit();
let r=read(); assert.deepEqual(r.projects,JSON.parse(JSON.stringify(all)));assert.ok(!Object.hasOwn(r,"news"));
const val=(id,text)=>{const a=d.getElementById("field-"+id);assert.ok(a);a.value=text;a.dispatchEvent(new w.Event("input",{bubbles:true}));};
const choose=f=>[...d.querySelectorAll("#form input[type=checkbox]")].find(el=>el.value===f);
val("version","2.1");val("updatedAt","2026-02-28");val("gameBuild","B8");val("compatibility","SteamOS (QA)");val("installUrl","#support?topic=install");val("reportBugUrl","https://example.org/report");
choose("Живая озвучка").click();choose("Нейроозвучка").click();submit();
r=read();const home=r.projects.find(x=>x.id==="homebody");assert.equal(home.version,"2.1");assert.equal(home.updatedAt,"2026-02-28");assert.equal(home.gameBuild,"B8");assert.equal(home.compatibility,"SteamOS (QA)");assert.equal(home.installUrl,"#support?topic=install");assert.equal(home.reportBugUrl,"https://example.org/report");assert.deepEqual(home.features,["Текст","Текстуры","Шрифты","Нейроозвучка","Живая озвучка"]);
assert.deepEqual(r.projects.filter(x=>x.id!=="homebody"),JSON.parse(JSON.stringify(all)).filter(x=>x.id!=="homebody"));
const previous=w.localStorage.getItem("rtlc.editor.v1");val("reportBugUrl","javascript:alert(1)");submit();assert.equal(previous,w.localStorage.getItem("rtlc.editor.v1"));assert.equal(d.getElementById("feedback").dataset.error,"true");val("reportBugUrl","https://example.org/report");submit();
let blob;w.URL.createObjectURL=x=>(blob=x,"blob:test");w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=()=>{};w.confirm=()=>true;
d.getElementById("export-json").click();
const content=await new Promise((resolve,reject)=>{const reader=new w.FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsText(blob);});
const exported=JSON.parse(content);assert.deepEqual(exported,read());const file=d.getElementById("import-file");Object.defineProperty(file,"files",{value:[{size:content.length,text:async()=>content}],configurable:true});file.dispatchEvent(new w.Event("change"));await new Promise(r=>setTimeout(r,20));assert.ok(feedback().includes("импортирован"));assert.deepEqual(read(),exported);console.log("PASS: all records, no-op roundtrip, optional metadata + all five features, malformed URL rejected with old state intact, actual JSON download/import roundtrip, news tab absent.");})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>doc.window.close());
