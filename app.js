(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = window.rtlcIcon;
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function imageURL(src) {
    if(typeof src !== 'string' || /[\\\s\x00-\x1f]/.test(src) || src.includes('..')) return '';
    if (/^(?:\.\/)?assets\/[a-zA-Z0-9_./%-]+\.(?:avif|webp|png|jpe?g|gif|svg)$/i.test(src)) return src;
    try{const u = new URL(src);return u.protocol==='https:' && u.hostname && !u.username && !u.password ? src : '';}catch{return '';}
  }
  function dimensions(path, width, height) {
    const known = window.RTLC_IMAGE_DIMENSIONS?.[path.replace(/^\.\//,'')];
    if (Array.isArray(known) && known.length===2 && known.every(n=>Number.isSafeInteger(n) && n>0)) [width,height]=known;
    return `width="${width}" height="${height}"`;
  }
  const raw = window.RTLC_CATALOG || [];
  const source = Array.isArray(raw) ? { projects:raw } : raw;
  const standard = window.RTLC_RELEASES.categories;
  let base = source;
  const query = new URLSearchParams(location.search);
  const localPreview = location.protocol === 'file:' ||
    ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (localPreview && query.get('draft') === '1') {
    try {
      const draft = JSON.parse(localStorage.getItem('rtlc.editor.v1'));
      const ids = new Set();
      if (draft && Array.isArray(draft.projects) && draft.projects.every(p => {
        if (!p || typeof p.title !== 'string' || !p.title.trim() ||
            typeof p.id !== 'string' || !/^[a-z0-9][a-z0-9_-]*$/i.test(p.id) || ids.has(p.id)) return false;
        ids.add(p.id);
        return true;
      })) {
        base = draft;
        const banner = document.createElement('aside');
        banner.id = 'draft';
        banner.append('Локальный черновик. Его видите только вы. ');
        const editor = document.createElement('a'), site = document.createElement('a');
        editor.href = './editor.html'; editor.textContent = 'К редактору';
        const clean = new URL(location.href); clean.searchParams.delete('draft');
        site.href = clean.href; site.textContent = 'Открыть сайт';
        banner.append(editor,' · ',site);
        $('header').before(banner);
      }
    } catch { /* Without a valid local draft, keep the published catalog. */ }
  }
  const projects = (Array.isArray(base.projects) ? base.projects : []).filter(p=>p && typeof p.title === 'string' && typeof p.id === 'string' && /^[a-z0-9_-]+$/i.test(p.id)).map(p=>({...p,categories:window.RTLC_RELEASES.classify(p)}));
  const categories = standard;
  const defaults = window.RTLC_DEFAULTS || {team:[]};
  const team = Array.isArray(base.team) ? base.team : defaults.team;
  window.RTLC_DATA = {projects,team,categories};
  const developerLink = document.querySelector('[data-developer-link]');
  if (developerLink && window.RTLC_I18N?.lang === 'en') {
    const url = new URL(developerLink.getAttribute('href'),document.baseURI);
    url.searchParams.set('lang','en');
    developerLink.href = url.href;
  }
  const outlets = [
    ['discord','Discord','https://discord.com/invite/6Hbr8G28SN'],
    ['boosty','Boosty','https://boosty.to/rtlc'],
    ['telegram','Telegram','https://t.me/RTLC_News'],
    ['youtube','YouTube','https://www.youtube.com/@rtlc.localization']
  ];
  document.querySelectorAll('[data-socials]').forEach(n=>{
    const expanded=n.dataset.socials==='wide';
    n.innerHTML=outlets.map(([k,label,link])=>`<a class="social ${k}" href="${link}" aria-label="${label} RTLC TEAM" title="${label}" target="_blank" rel="noopener noreferrer">${icon(k)}${expanded ? label : ''}</a>`).join('');
  });
  document.addEventListener('error',e=>{
    if (!(e.target instanceof HTMLImageElement)) return;
    if (e.target.closest('#featured,#page,#slide')) {
      e.target.hidden=true;
      const art=e.target.closest('.feat-art,.catalog-cover');
      if(art){art.hidden=true;art.parentElement?.classList.add('no-art');}
      const hero=e.target.closest('.detail-hero');
      if(hero&&e.target.classList.contains('detail-cover')) hero.classList.add('no-art');
      if(e.target.closest('#slide,.detail-thumb'))e.target.parentElement?.classList.add('no-art');
    }
  },true);

  const released = projects.filter(p=>p.status==='Вышел');
  const suggestions = ['homebody','overboard','venba','drug-lord-tycoon','endacopia','the-message-from-deep-space','ultima-underworld','schedule-i','playing-kafka','moral-dilemma','lethal-company','krypta-fm','lost-in-vivo','ultima-underworld-ii','fallen-aces'];
  const editorMode= !Array.isArray(raw) || base!==source;
  const promoted=editorMode?released.filter(p=>p.featured):[];
  const picks=[...new Set([...promoted,...suggestions.map(id=>released.find(p=>p.id===id)),...released].filter(Boolean))].slice(0,12);
  let group = 0, size = 0;
  function showPicks(force=false) {
    const n = parseInt(getComputedStyle($('featured')).getPropertyValue('--num'),10) || 4;
    if(!force && n===size) return;
    group = Math.floor(group*(size||n)/n);
    size=n;
    const count=Math.ceil(picks.length/size);
    group=(group+Math.max(count,1))%Math.max(count,1);
    $('featured').innerHTML = picks.slice(group*size,(group+1)*size).map((p,i)=>{
      p=window.RTLC_I18N?.project(p) || p;
      const source=imageURL(p.image);
      const kind = p.type==='Русификатор'?'Русификатор':p.type;
      const access = /бесплатн|free/i.test(p.access) ? 'Бесплатно' : (/эксклюзив|exclusive/i.test(p.access)?'Эксклюзив':'');
      const hue = [...p.id].reduce((n,c)=>n+c.charCodeAt(0),0)%330;
      return `<a class="feat-card" href="#game/${encodeURIComponent(p.id)}" style="--h:${hue};animation-delay:${i*30}ms" aria-label="Подробнее: ${escape(p.title)}" title="${escape(p.title)}">
        ${source ? `<span class="feat-art"><img src="${escape(source)}" alt="" referrerpolicy="no-referrer" ${dimensions(source,460,215)} loading="lazy" decoding="async"><span class="ru-mark">RU</span></span>` : ''}
        <span class="feat-body"><b>${escape(p.title)}</b><small>${escape(kind || 'Локализация')}${access ? ` · <span class="access">${access}</span>` : ''}</small></span></a>`;
    }).join('') || '<p>Здесь появятся выпуски команды.</p>';
    $('pager').innerHTML=count>1 ? Array.from({length:count},(_,i)=>`<button data-index="${i}" aria-label="Группа релизов ${i+1}" aria-current="${group===i}"></button>`).join('') : '';
    $('prev').disabled=$('next').disabled=count<2;
  }
  const changeGroup=d=>{group+=d;showPicks(true);};
  $('prev').addEventListener('click',()=>changeGroup(-1));
  $('next').addEventListener('click',()=>changeGroup(1));
  $('pager').addEventListener('click',e=>{
    const b=e.target.closest('[data-index]');if(!b)return;
    group=Number(b.dataset.index);showPicks(true);$('pager').children[group]?.focus({preventScroll:true});
  });
  let touchStart;
  $('featured').addEventListener('touchstart',e=>{touchStart=e.changedTouches[0];},{passive:true});
  $('featured').addEventListener('touchend',e=>{
    if(!touchStart)return;
    const dx=e.changedTouches[0].clientX-touchStart.clientX, dy=e.changedTouches[0].clientY-touchStart.clientY;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.6) changeGroup(dx<0?1:-1);
    touchStart=null;
  },{passive:true});
  showPicks(true);
  window.addEventListener('resize',()=>showPicks());
  function decline(n,one,few,many){return n%100>=11&&n%100<=14?many:n%10===1?one:n%10>=2&&n%10<=4?few:many;}
  const free = released.filter(p=>/бесплатн/i.test(p.access)).length;
  $('stats').innerHTML = [
    ['pad', released.length,decline(released.length,'релиз','релиза','релизов'),'#catalog'],
    ['download',free,'бесплатно','#catalog?access=Бесплатный'],
    ['layers',categories.length,decline(categories.length,'категория','категории','категорий'),'#catalog'],
    ['code',released.filter(p=>p.categories.includes('Демо')).length,'демо','#catalog?cat=Демо']
  ].map(([i,n,label,url])=>`<a class="stat" href="${url}">${icon(i)}<span><b>${n}</b><small>${label}</small></span></a>`).join('');

  // The book spines lead to the same destinations as the main navigation.
  const bookPages=[...$('nav').querySelectorAll('a[data-page]')].filter(a=>a.dataset.page!=='home');
  const navBook=(a,i)=>{
    const label=a.textContent.trim();
    return `<a href="#${escape(a.dataset.page)}" class="book book-${i}" data-tip="${escape(label)}" aria-label="${escape(label)}"><span>${escape(label)}</span></a>`;
  };
  $('books').innerHTML=bookPages.map(navBook).join('');

  function showPopover(name,visible) {
    const menu=name==='menu', panel=$(menu?'nav':'settings'), trigger=$(name+'Button');
    if(visible) showPopover(menu?'settings':'menu',false);
    if(menu){panel.classList.toggle('open',visible);trigger.innerHTML=icon(visible?'close':'menu');}
    else panel.hidden=!visible;
    trigger.setAttribute('aria-expanded',String(visible));
  }
  function hideAll(){showPopover('settings',false);showPopover('menu',false);}
  ['menu','settings'].forEach(k=>$(k+'Button').addEventListener('click',e=>{e.stopPropagation();showPopover(k,$(k+'Button').getAttribute('aria-expanded')!=='true');window.RTLC_SOUND?.fx('tap');}));
  $('settingsClose').addEventListener('click',()=>{showPopover('settings',false);$('settingsButton').focus();});
  document.addEventListener('click',e=>{
    if(!e.target.closest('#settings,#settingsButton,#menuButton,#nav')) hideAll();
    if(e.target.closest('#nav a')) showPopover('menu',false);
    if(e.target.closest('.book')) window.RTLC_SOUND?.fx('page');
    else if(e.target.closest('button,a') && !e.target.closest('#windowCat,#kitty,#sound,#phones,dialog')) window.RTLC_SOUND?.fx('tap');
  });
  function compactHead(){document.body.classList.toggle('scrolled',window.scrollY>32);}
  compactHead();window.addEventListener('scroll',compactHead,{passive:true});

  let wantSearch=false, back='#catalog', gallery=[], index=0, lastProject, priorRoute='';
  const names={home:'Русификаторы и локализация игр',catalog:'Каталог русификаторов',team:'О команде',support:'Поддержка'};
  function openSearch(){
    hideAll();
    if(location.hash.startsWith('#catalog')) {
      const q=$('page').querySelector('[name=q]');
      if(q){q.focus();q.select();q.scrollIntoView({block:'center'});return;}
    }
    wantSearch=true;location.hash='catalog';
  }
  $('searchButton').addEventListener('click',openSearch);
  $('skip').addEventListener('click',e=>{e.preventDefault();$('main').focus();});
  const terminal = el => {hideAll();window.RTLC_TERMINAL?.open(el);};
  ['openTerminal','terminalButton'].forEach(id=>$(id).addEventListener('click',()=>terminal($(id))));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!$('settings').hidden)$('settingsButton').focus();
      if($('nav').classList.contains('open'))$('menuButton').focus();
      hideAll();return;
    }
    if(document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,[contenteditable=true]'))return;
    if(e.key==='/'){e.preventDefault();openSearch();}
    if(e.key==='`' || e.key==='ё'){e.preventDefault();terminal(e.target);}
  });
  function showSlide(next){
    const n=gallery.length;
    if(!n)return;
    index=(next+n)%n;
    const {src,original}=gallery[index];
    $('slide').innerHTML=`<img ${dimensions(original || src,1920,1080)} decoding="async" src="${escape(original || src)}" alt="${escape(lastProject.title)}: ${original?'оригинал':'русская версия'}, кадр ${index+1}">`+
      (original ? `<img class="over" ${dimensions(src,1920,1080)} decoding="async" src="${escape(src)}" alt="Русская версия"><label class="compare">Русский<input type="range" min="0" max="100" value="50" aria-label="Сравнить оригинал и перевод">Оригинал</label>` : '');
    $('slide').style.setProperty('--cut','50%');
    $('slide').querySelector('input')?.addEventListener('input',e=>$('slide').style.setProperty('--cut',e.target.value+'%'));
    $('galleryTitle').textContent=lastProject.title;
    $('counter').textContent=`${index+1} / ${n}`;
    $('backSlide').hidden=$('nextSlide').hidden=n<=1;
    if(!$('gallery').open)$('gallery').showModal();
  }
  $('page').addEventListener('click',e=>{
    const copy = e.target.closest('[data-copy-email]');
    if (copy) { window.RTLC_COPY_DEVELOPER_EMAIL(copy); return; }
    const btn=e.target.closest('[data-slide]');if(!btn || !lastProject)return;
    const arr=Array.isArray(lastProject.screenshots)?lastProject.screenshots:String(lastProject.screenshots||'').split(/\r?\n/);
    gallery=arr.map((value,i)=>({src:imageURL(value?.ru || value?.src || value),original:imageURL(value?.original || lastProject.originals?.[i]),i})).filter(x=>x.src);
    showSlide(Math.max(0,gallery.findIndex(x=>x.i===Number(btn.dataset.slide))));
  });
  $('backSlide').addEventListener('click',()=>showSlide(index-1));
  $('nextSlide').addEventListener('click',()=>showSlide(index+1));
  $('galleryClose').addEventListener('click',()=>$('gallery').close());
  $('gallery').addEventListener('keydown',e=>{
    if(e.target.matches('input'))return;
    if(e.key==='ArrowLeft')showSlide(index-1);
    if(e.key==='ArrowRight')showSlide(index+1);
  });
  $('gallery').addEventListener('click',e=>{if(e.target===$('gallery'))$('gallery').close();});
  $('gallery').addEventListener('close',()=>{$('slide').replaceChildren();});
  function route(event){
    const previous = event?.oldURL ? new URL(event.oldURL).hash : priorRoute;
    if(previous?.startsWith('#catalog'))back=previous;
    const hash=location.hash.slice(1) || document.documentElement.dataset.entryRoute || 'home';
    const [path,query]=hash.split('?');
    const [key,id]=path.split('/');
    const view=key==='developers' ? 'team' : Object.hasOwn(names,key) || key==='game' ? key : 'home';
    lastProject = view==='game'?projects.find(p=>p.id===id):null;
    const page=$('page');
    hideAll();
    $('gallery').close();
    window.RTLC_LIST?.destroy();
    $('home').hidden=view!=='home';
    page.hidden=view==='home';
    document.body.dataset.view=view;
    page.replaceChildren();
    $('nav').querySelectorAll('[data-page]').forEach(link=>{
      if(link.dataset.page===(view==='game'?'catalog':view))link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    let title=names[view] || (window.RTLC_I18N?.project(lastProject) || lastProject)?.title || 'Игра не найдена';
    document.title=`${title} • RTLC TEAM`;
    if(view==='catalog')window.RTLC_LIST.show(new URLSearchParams(query),wantSearch);
    else if(view==='game')page.innerHTML=lastProject?window.RTLC_DETAIL(lastProject,back):'<h1>Игра не найдена</h1><p>Проверьте название игры в каталоге.</p><a class="btn primary" href="#catalog">Открыть каталог</a>';
    else if(view!=='home')page.innerHTML=window.RTLC_SECTION(view);
    else showPicks();
    if(!wantSearch && event)$('main').focus({preventScroll:true});
    wantSearch=false;
    const topic = new URLSearchParams(query).get('topic');
    const target = key==='developers' ? $('developers') :
      view==='support' && ['install','report'].includes(topic) ? $('help-'+topic) : null;
    if (target) { target.focus({preventScroll:true}); target.scrollIntoView({block:'start'}); }
    else window.scrollTo({top:0,behavior:'instant'});
    priorRoute=location.hash;
    document.dispatchEvent(new CustomEvent('rtlc-view',{detail:view}));
  }
  window.addEventListener('hashchange',route);
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  route();
})();
