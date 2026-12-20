import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';

async function buildSite() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const args = process.argv.slice(2);
  if (args.some(arg=>arg !== '--check')) throw Error('Usage: node scripts/build-site.mjs [--check]');
  const check = args.includes('--check'), files = new Map(), changed=[], stale=[];
  const base = 'https://hayrizan.github.io/rtlc-team/';
  const imageScript = join(root,'scripts','image-dimensions.mjs');
  if(existsSync(imageScript))execFileSync(process.execPath,[imageScript,...(check?['--check']:[])],{stdio:'inherit',cwd:root});
  const read = name=>readFileSync(join(root,name),'utf8').replace(/\r\n/g,'\n');
  const abs = path=>new URL(path,base).href;
  const esc = value=>String(value??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const external = value=>{
    try {const u=new URL(value);return u.protocol==='https:' && !u.username && !u.password ? u.href : '';}catch{return '';}
  };
  const makeLink = (url,text)=>url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>` : '';
  const array = value=>(Array.isArray(value)?value:typeof value==='string'?value.split(/\r?\n/):[]).filter(s=>typeof s==='string' && s.trim());
  const image = p=>{
    for(const src of [p.image, `assets/steam/${p.id}-banner.webp`]) {
      if(typeof src==='string' && /^assets\/[a-z0-9_./%-]+\.webp$/i.test(src) && !src.includes('..') && existsSync(join(root,src))) return src;
    }
    return '';
  };
  const sizes=new Map();
  function dimensions(src) {
    if(sizes.has(src))return sizes.get(src);
    const b=readFileSync(join(root,src));
    if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP')throw Error('Not WebP: '+src);
    let wh;
    for(let i=12;i+8<=b.length;){
      const type=b.toString('ascii',i,i+4),n=b.readUInt32LE(i+4),j=i+8;
      if(j+n>b.length)throw Error('Invalid WebP: '+src);
      if(type==='VP8X')wh=[1+b.readUIntLE(j+4,3),1+b.readUIntLE(j+7,3)];
      else if(type==='VP8 ')wh=[b.readUInt16LE(j+6)&16383,b.readUInt16LE(j+8)&16383];
      else if(type==='VP8L'){const bits=b.readUInt32LE(j+1);wh=[1+(bits&16383),1+((bits>>>14)&16383)];}
      if(wh)break;
      i=j+n+(n%2);
    }
    if(!wh||!wh.every(Boolean))throw Error('Unknown dimensions: '+src);
    sizes.set(src,wh);return wh;
  }
  const dom={}; runInNewContext(read('catalog.js'),{window:dom},{timeout:2000,filename:'catalog.js'});
  const data = dom.RTLC_CATALOG;
  const games = Array.isArray(data)?data:data?.projects;
  if(!Array.isArray(games)||!games.length)throw Error('Empty catalog');
  const ids=new Set();
  for(const g of games){if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(g.id)||ids.has(g.id)||!g.title)throw Error('Invalid or duplicate release: '+g.id);ids.add(g.id);}
  const raw=read('index.html');
  const json=raw.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if(!json)throw Error('Organization schema with the public social links is required.');
  const org=JSON.parse(json[1]);
  const socials = (org.sameAs??[]).map(external).filter(Boolean).map(url=>{
    const u=new URL(url),host=u.hostname.toLowerCase();
    if(host==='t.me' && u.pathname.toLowerCase()==='/rtlc_news')return ['telegram','Telegram',url];
    return ({'boosty.to':['boosty','Boosty'], 'discord.com':['discord','Discord'], 'www.youtube.com':['youtube','YouTube']})[host]?.concat(url);
  }).filter(Boolean);
  if(!socials.length)throw Error('Missing social profiles.');
  const socialsHTML=socials.map(([id,label,url])=>`<a class="social ${id}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${label} RTLC TEAM">${label}</a>`).join('\n');
  const posted=games.filter(g=>g.status==='Вышел'||g.status==='Released');
  const featured=[...new Set([...posted.filter(g=>g.featured),...posted])].slice(0,4);
  if(!featured.length)throw Error('Missing released games for home.');
  function card(g) {
    const src=image(g),hue=[...g.id].reduce((n,c)=>n+c.charCodeAt(0),0)%330;
    const [w,h]=src?dimensions(src):[];
    return `<a class="feat-card${src?'':' no-art'}" href="game/${g.id}/" style="--h:${hue}" aria-label="Подробнее: ${esc(g.title)}">${src?`<span class="feat-art"><img src="${esc(src)}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"><span class="ru-mark">RU</span></span>`:''}<span class="feat-body"><b>${esc(g.title)}</b><small>${[g.type,g.access].filter(Boolean).map(esc).join(' · ')}</small></span></a>`;
  }
  function marked(s,key,open,html) {
    const start=`<!-- RTLC:${key}:START -->`,end=`<!-- RTLC:${key}:END -->`,block=`${start}\n${html}\n${end}`;
    if(s.includes(start)||s.includes(end)){
      if(s.split(start).length!==2||s.split(end).length!==2||s.indexOf(start)>s.indexOf(end))throw Error('Broken markers: '+key);
      return s.slice(0,s.indexOf(start))+block+s.slice(s.indexOf(end)+end.length);
    }
    if(!open.test(s))throw Error('Missing mount: '+key);
    return s.replace(open,(_,a,b)=>a+block+b);
  }
  const generated='<!-- Generated by scripts/build-site.mjs; edit the catalog or root template instead. -->';
  function metadata(s,{title,desc,route='',art='assets/hero.webp',index=true,type='website'}) {
    if(!s.includes('</head>'))throw Error('No HTML head: '+route);
    return s.replace(/<head\b[^>]*>([\s\S]*?)<\/head>/i,(_,body)=>{
      const head=body
        .replace(/^[ \t]*<title\b[^>]*>[\s\S]*?<\/title>[ \t]*\n?/gmi,'')
        .replace(/^[ \t]*<meta\b(?=[^>]*\b(?:property|name)=["'](?:description|robots|og:[^"']+|twitter:[^"']+)["'])[^>]*>[ \t]*\n?/gmi,'')
        .replace(/^[ \t]*<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>[ \t]*\n?/gmi,'').trimEnd();
      return `<head>${head}\n  <title>${esc(title)}</title>\n  <meta name="description" content="${esc(desc)}">\n  <link rel="canonical" href="${abs(route)}">\n  <meta name="robots" content="${index?'index,follow':'noindex,follow'}">\n  <meta property="og:type" content="${type}">\n  <meta property="og:locale" content="ru_RU">\n  <meta property="og:site_name" content="RTLC TEAM">\n  <meta property="og:title" content="${esc(title)}">\n  <meta property="og:description" content="${esc(desc)}">\n  <meta property="og:image" content="${esc(abs(art))}">\n  <meta property="og:url" content="${abs(route)}">\n  <meta name="twitter:card" content="summary_large_image">\n</head>`;
    });
  }
  const homeMeta={title:'RTLC TEAM · Русификаторы игр',desc:'Команда RTLC переводит игры на русский: диалоги и интерфейс, текстуры, шрифты и озвучка. Найдите свою игру и инструкцию по установке.'};
  let home=marked(raw,'FEATURED',/(<div\b[^>]*\bid="featured"[^>]*>)\s*(<\/div>)/,featured.map(card).join('\n'));
  home=marked(home,'SOCIALS',/(<div\b[^>]*\bdata-socials="wide"[^>]*>)\s*(<\/div>)/,socialsHTML);
  home=metadata(home,homeMeta);
  const staticNav='<nav aria-label="Разделы сайта без JavaScript"><a href="catalog/">Русификаторы</a> · <a href="team/">О команде</a> · <a href="support/">Поддержка</a></nav>';
  if(!home.includes('data-static-nav')){
    if(!home.includes('</main>'))throw Error('Home main missing');
    home=home.replace('</main>',`<noscript data-static-nav><div class="wrap">${staticNav}</div></noscript>\n  </main>`);
  }
  files.set('index.html',home);
  function stage(route,title,desc,html,art='assets/hero.webp') {
    const directory=route+'/',depth=route.split('/').length;
    if(!/<section\b[^>]*\bid="home"[^>]*>/.test(home)||!/<div\b[^>]*\bid="page"[^>]*>\s*<\/div>/.test(home))throw Error('SPA mounts missing (home/page).');
    let body=home.replace(/<html\b/,`<html data-entry-route="${esc(route)}"`)
      .replace(/<head>/,`<head>\n  <base href="${'../'.repeat(depth)}">`)
      .replace(/<section\b([^>]*\bid="home"[^>]*)>/, '<section$1 hidden>')
      .replace(/<div\b([^>]*\bid="page"[^>]*)>\s*<\/div>/,(_,attrs)=>`<div${attrs.replace(/\s+hidden(?:="[^"]*")?/g,'')}>${html}</div>`);
    // With a <base> tag a bare fragment would resolve against the home page.
    body=body.replace(/(<a\b[^>]*class="skip"\s+href=")#main"/,`$1${directory}#main"`);
    body=metadata(body,{route:directory,title,desc,art,type:route.startsWith('game/')?'article':'website'});
    files.set(directory+'index.html',body.replace(/<!doctype html>/i,'<!doctype html>\n'+generated));
  }
  const section=(title,body)=>`<section class="panel detail-section"><h2>${esc(title)}</h2>${body}</section>`;
  const intro=(title,desc)=>`<div class="page-intro"><h1>${esc(title)}</h1><p>${esc(desc)}</p></div>`;
  const metaText={catalog:['Каталог русификаторов','Русские локализации RTLC TEAM. Выберите игру, чтобы узнать состав перевода и перейти к установке.'],team:['О команде','Как RTLC TEAM работает над русской локализацией игр и где связаться с командой.'],support:['Установка и поддержка','Как установить русификатор RTLC TEAM, проверить совместимость и сообщить об ошибке.']};
  function simple(key,content){const [title,desc]=metaText[key];stage(key,`${title} · RTLC TEAM`,desc,intro(title,desc)+content);}
  simple('catalog',section('Все релизы',`<ul>${games.map(g=>`<li><a href="game/${g.id}/">${esc(g.title)}</a>${g.type?' · '+esc(g.type):''}</li>`).join('\n')}</ul>`));
  simple('team',section('Над чем мы работаем','<p>Переводим диалоги, интерфейс и подсказки, перерисовываем надписи на текстурах и адаптируем шрифты под кириллицу. В отдельных релизах есть нейроозвучка или озвучка актёрами. Точный состав указан в карточке игры.</p>')+section('Связь с командой',`<p>${makeLink('https://t.me/RTLC_Team','Чат RTLC в Telegram')}</p><p><a href="catalog/">Посмотреть русификаторы</a></p>`));
  simple('support',section('Как установить перевод','<ol><li>Откройте <a href="catalog/">карточку своей игры</a> и перейдите к публикации команды.</li><li>Сверьте платформу и версию игры с требованиями выпуска.</li><li>Скачайте архив и следуйте инструкции именно к этому переводу.</li></ol>')+section('Если что-то не работает',`<p>Укажите игру, её версию, версию русификатора и шаг, на котором возникла ошибка. По возможности добавьте снимок экрана.</p><p>${makeLink('https://t.me/RTLC_Team','Написать команде')}</p>`));
  for (const g of games) {
    const title=`${g.title} · Русификатор RTLC TEAM`;
    const desc=g.summary||`Русская локализация ${g.title} от RTLC TEAM: состав перевода, установка и ссылка на публикацию команды.`;
    const detail=[['Состав',array(g.features).join(', ')||g.type],['Доступ',g.access],['Версия',g.version],['Совместимость',g.compatibility||g.gameBuild||g.compatible],['Обновление',g.updatedAt]].filter(([,v])=>typeof v==='string'&&v.trim());
    const instructions=array(g.install);
    const actions=[makeLink(external(g.boosty||g.source),'Страница русификатора на Boosty'),makeLink(external(g.steam),'Игра в Steam')].filter(Boolean);
    stage(`game/${g.id}`,title,desc,`<p><a href="catalog/">← Каталог русификаторов</a></p>`+intro(g.title,desc)+
      (g.gameDescription?section('Об игре',`<p>${esc(g.gameDescription)}</p>`):'')+
      (detail.length?section('О переводе',`<dl>${detail.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`):'')+
      section('Установка',(instructions.length?`<ol>${instructions.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:'')+`<p>${actions.join(' · ')}</p><p><a href="support/">Помощь с установкой</a></p>`), image(g)||external(g.image)||'assets/hero.webp');
  }
  files.set('editor.html',metadata(read('editor.html'),{title:'Редактор каталога · RTLC TEAM',desc:'Локальный редактор каталога русификаторов RTLC TEAM.',route:'editor.html',index:false}));
  let err=`<!doctype html>\n<html lang="ru">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <link rel="icon" href="${abs('assets/rtlc-bear-icon.png')}">\n  <link rel="stylesheet" href="${abs('site.css')}">\n</head>\n<body><main class="wrap page"><section class="panel detail-section"><p>RTLC TEAM / 404</p><h1>Страница не найдена</h1><p>Адрес мог измениться. Перейдите в каталог, чтобы найти свою игру.</p><p><a href="${abs('catalog/')}">Каталог русификаторов</a> · <a href="${base}">Главная</a></p></section></main></body>\n</html>\n`;
  files.set('404.html',metadata(err,{title:'Страница не найдена · RTLC TEAM',desc:'Этот адрес недоступен. Перейдите в каталог русификаторов RTLC TEAM.',route:'404.html',index:false}));
  const routes=['','catalog/','team/','support/',...games.map(g=>`game/${g.id}/`)];
  files.set('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(route=>`  <url><loc>${esc(abs(route))}</loc></url>`).join('\n')}\n</urlset>\n`);
  // robots.txt is scoped to the origin by crawlers; noindex also protects the editor when deployed as a project site.
  files.set('robots.txt',`User-agent: *\nAllow: /rtlc-team/\nSitemap: ${abs('sitemap.xml')}\n`);
  if(existsSync(join(root,'game')))for(const item of readdirSync(join(root,'game'),{withFileTypes:true})){
    if(!item.isDirectory()||!/^[a-z0-9-]+$/.test(item.name)||ids.has(item.name))continue;
    const name=`game/${item.name}/index.html`;
    if(existsSync(join(root,name))&&read(name).includes(generated))stale.push(name);
  }
  for(const [name,content] of files){
    const target=join(root,name);
    if(existsSync(target)&&read(name)===content)continue;
    if(existsSync(target)&&name.startsWith('game/')&&!read(name).includes(generated))throw Error('Refusing to overwrite an unmanaged route: '+name);
    changed.push(name);
    if(!check){mkdirSync(dirname(target),{recursive:true});writeFileSync(target,content,'utf8');}
  }
  if(check&&(changed.length||stale.length))throw Error(`Stale prerender: ${[...changed,...stale].join(', ')}. Run node scripts/build-site.mjs`);
  if(!check)for(const name of stale)unlinkSync(join(root,name)); // Only a previously marked generated index.html; keep user files.
  console.log(`${check?'Verified':'Built'} ${routes.length} indexable pages, ${games.length} releases, ${featured.length} featured cards and ${socials.length} social links. ${changed.length} updated, ${stale.length} retired.`);
}

await buildSite();
