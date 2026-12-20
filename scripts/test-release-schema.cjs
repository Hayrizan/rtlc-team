
'use strict';
// Run from any directory: node --test scripts/test-release-schema.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
function page() {
  const box=vm.createContext({window:{},URL,Intl});
  for (const filename of ['catalog.js','catalog.en.js','release-schema.js','details.js'])
    vm.runInContext(fs.readFileSync(path.join(root,filename),'utf8'),box,{filename});
  return box.window;
}
test('legacy catalog keeps per-release content, no optional fields required',()=>{
  const w=page();
  for (const p of w.RTLC_CATALOG) {
    const html=w.RTLC_DETAIL(p);
    assert.ok(html.includes('detail-view'),p.id);
    assert.ok(!html.includes('href="#projects'),p.id);
    if (p.features) assert.ok(w.RTLC_RELEASE_SCHEMA.validFeatures(p.features),p.id);
  }
  const old=w.RTLC_DETAIL({id:'archive',title:'Archive',gameVersion:'1997',compatible:'DOS',type:'Русификатор'});
  for (const phrase of ['1997','DOS','Русификатор','#support?topic=install','https://t.me/RTLC_Team']) assert.ok(old.includes(phrase));
  assert.ok(!old.includes('class="detail-components"'));
});
test('new fields, dimensions and support endpoints render in Russian and English',()=>{
  const w=page(), schema=w.RTLC_RELEASE_SCHEMA;
  const p={id:'fixture',title:'Demo',image:'./cover.webp',screenshots:['shot.webp'],version:'1.2.3',updatedAt:'2026-02-28',
    gameBuild:'B7',compatibility:'Steam',gameVersion:'old build',compatible:'old platform',
    features:[...schema.features],installUrl:'#support?topic=install',reportBugUrl:'https://example.org/report'};
  w.RTLC_IMAGE_DIMENSIONS={'cover.webp':[640,300],'shot.webp':[896,504]};
  for (const en of [false,true]) {
    w.RTLC_I18N={en,project:x=>x};
    const h=w.RTLC_DETAIL(p,'#projects');
    for (const phrase of ['1.2.3','datetime="2026-02-28"','B7','Steam',en?'Updated':'Обновлено','href="https://example.org/report"','href="#catalog"',
      'width="640" height="300"','width="896" height="504"',...schema.features.map(x=>schema.label(x,en))])
      assert.ok(h.includes(phrase),phrase);
    assert.ok(!h.includes('old build') && !h.includes('old platform'));
    assert.equal(w.RTLC_DETAIL({...p,updatedAt:'2026-02-30'}).includes('datetime="2026-02-30"'),false);
  }
});
test('generic dubbing tags do not imply actor-recorded voice-over',()=>{
  const w=page(),s=w.RTLC_RELEASE_SCHEMA;
  for(const id of ['finding-frankie','the-invincible']){
    const release=w.RTLC_CATALOG.find(p=>p.id===id);
    assert.deepEqual([...s.active(release)],['Озвучка']);
    assert.equal(s.label(s.active(release)[0],true),'Voice-over');
  }
  assert.deepEqual([...s.active({features:['Переозвучка']})],['Озвучка']);
  assert.deepEqual([...s.active({features:['Живая озвучка']})],['Живая озвучка']);
});
test('optional links reject unsafe schemes/URLs; metadata is text, not markup',()=>{
  const w=page(), s=w.RTLC_RELEASE_SCHEMA;
  for (const x of ['javascript:alert(1)','data:text/html,test','//example.org','\\\\host/share','https://u:p@example.org/','https://example.org/a b','\t#support']) {
    assert.equal(s.resource(x),'',x);
    const r=s.links({installUrl:x,reportBugUrl:x});
    assert.equal(r.install,'#support?topic=install');assert.equal(r.report,'https://t.me/RTLC_Team');
  }
  assert.ok(!s.validFeatures(['Текст','Текст']) && !s.validFeatures(['voice']) && !s.validFeatures('Шрифты'));
  assert.ok(s.validFeatures([]) && s.validFeatures(['Живая озвучка']));
  const html=w.RTLC_DETAIL({title:'Test',compatibility:'<b>Steam</b>',gameBuild:'<img onerror=alert(1)>'});
  assert.ok(html.includes('&lt;b&gt;Steam&lt;/b&gt;') && !html.includes('<img onerror'));
});
