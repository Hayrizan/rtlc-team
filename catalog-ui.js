(() => {
  'use strict';
  const ranges = ['from','to'];
  const dimensions = [
    ['genre','Жанр','Все жанры'],
    ['type','Тип','Все типы'],
    ['access','Доступ','Любой доступ'],
  ];
  const sortLabels = [['new','Сначала новые'],['old','Сначала ранние'],['az','По названию: А–Я'],['za','По названию: Я–А'],['catalog','Порядок каталога']];
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const icon = name => window.rtlcIcon?.(name) || '';
  const collator = new Intl.Collator('ru',{numeric:true,sensitivity:'base'});
  const dateFormatter = new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const simple = v => typeof v === 'string' ? v.trim() : '';
  const entries = v => (Array.isArray(v) ? v : [v]).map(simple).filter(Boolean);
  const searchForm = value => simple(value).normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g,'е');
  const unique = arr => [...new Set(arr.filter(Boolean))];
  const cleanDate = value => {
    const raw = simple(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return '';
    const d = new Date(`${raw}T00:00:00Z`);
    return Number.isFinite(+d) && d.toISOString().slice(0,10) === raw ? raw : '';
  };
  const cleanImg = value => {
    const text = simple(value);
    if (/\s|[\x00-\x1f\x7f\\]/.test(text)) return '';
    if (/^https?:\/\//i.test(text)) {
      try { const u = new URL(text); return u.hostname && !u.username && !u.password ? text : ''; }
      catch { return ''; }
    }
    return /^(?:\.{1,2}\/|\/(?!\/)|[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\/|[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\.[a-z0-9]+(?:[?#]|$))/iu.test(text) ? text : '';
  };
  const slug = v => typeof v === 'string' && /^[a-z0-9][a-z0-9_-]*$/i.test(v);
  const article = raw => {
    const entry = {
      id:raw.id,
      title:simple(raw.title) || simple(raw.ru),
      ru:simple(raw.ru),
      genre:simple(raw.genre),
      type:simple(raw.type),
      access:simple(raw.access),
      summary:simple(raw.summary),
      version:simple(raw.version),
      date:cleanDate(raw.date),
      image:cleanImg(raw.image),
      categories:entries(raw.categories),
      tags:entries(raw.tags),
    };
    entry.needle = searchForm([
      entry.title,entry.ru,entry.genre,entry.type,entry.access,entry.date,entry.summary,entry.version,entry.id,
      ...entry.categories,...entry.tags,
    ].join(' '));
    return entry;
  };
  const approxCount = n => {
    const tail = n % 10, tens = n % 100;
    return n + ' ' + (tens >= 11 && tens <= 14 ? 'проектов' : tail===1 ? 'проект' : tail >= 2 && tail <= 4 ? 'проекта' : 'проектов');
  };
  let lifecycle;
  function destroy() { lifecycle?.abort(); lifecycle = undefined; }
  function show(params,focus) {
    destroy();
    const page = document.getElementById('page');
    if (!page) return;
    lifecycle = new AbortController();
    const signal = lifecycle.signal;
    const listen = (target,event,fn,opts={}) => target.addEventListener(event,fn,{...opts,signal});
    const rt = window.RTLC_DATA || {};
    const data = (Array.isArray(rt.projects) ? rt.projects : []).filter(p=>p?.status==='Вышел' && slug(p.id) && (simple(p.title) || simple(p.ru))).map(article);
    const allCategories = unique([...entries(rt.categories),...data.flatMap(p=>p.categories)]);
    const catValue = simple(params?.get('cat'));
    const cat = allCategories.find(c => searchForm(c) === searchForm(catValue)) || '';
    const lists = new Map(dimensions.map(([key])=>[key,unique(data.map(p=>p[key])).sort(collator.compare)]));
    const categoryButtons = [['','Все переводы'],...allCategories.map(c=>[c,c])].map(([value,label]) =>
      `<button class="catalog-chip" type="button" data-cat="${esc(value)}" aria-pressed="${value===cat}">${esc(label)}</button>`).join('');
    const selectOptions = (values,selected) => values.map(([value,label])=>`<option value="${esc(value)}"${value===selected?' selected':''}>${esc(label)}</option>`).join('');
    const controls = dimensions.map(([key,label,placeholder])=>{
      const choices = lists.get(key);
      const incoming = params?.get(key);
      return `<label class="catalog-field"><span>${esc(label)}</span><select name="${key}">${selectOptions([['',placeholder],...choices.map(x=>[x,x])],choices.includes(incoming)?incoming:'')}</select></label>`;
    }).join('');
    page.innerHTML = `<section class="catalog-view" aria-labelledby="catalog-title">
      <header class="catalog-header">
        <p class="catalog-kicker">${icon('pad')} Библиотека RTLC TEAM</p>
        <h1 id="catalog-title">Каталог русификаторов</h1>
        <p>Переводы, озвучка и модификации. Найдите игру или выберите раздел.</p>
      </header>
      <form class="panel catalog-controls" role="search" aria-label="Поиск и фильтры каталога">
        <div class="catalog-search-row">
          <label class="catalog-field catalog-search"><span>Поиск по каталогу</span><span class="catalog-input-wrap">${icon('search')}<input name="q" type="search" placeholder="Например, Lethal Company" maxlength="160" value="${esc(simple(params?.get('q')).slice(0,160))}"></span></label>

        </div>
        <div class="catalog-categories" role="group" aria-label="Категории">${categoryButtons}</div>
        <details class="catalog-advanced">
          <summary>${icon('sliders')} Фильтры и сортировка</summary>
          <div class="catalog-advanced-body">
          <label class="catalog-field catalog-order"><span>Сортировка</span><select name="sort">${selectOptions(sortLabels,params?.get('sort')||'new')}</select></label>
        <div class="catalog-filter-grid" aria-label="Дополнительные фильтры">
          ${controls}
          <label class="catalog-field"><span>Дата релиза, от</span><input name="from" type="date" value="${cleanDate(params?.get('from'))}"></label>
          <label class="catalog-field"><span>Дата релиза, до</span><input name="to" type="date" value="${cleanDate(params?.get('to'))}"></label>
        </div>
          </div>
        </details>
      </form>
      <div class="catalog-output">
        <p class="catalog-count" role="status" aria-live="polite" aria-atomic="true"></p>
        <button type="button" class="catalog-reset btn secondary" data-reset hidden>${icon('close')} Сбросить фильтры</button>
      </div>
      <ul class="catalog-cards" aria-label="Проекты"></ul>
      <div class="panel catalog-empty" hidden>${icon('search')}<h2>Проекты не найдены</h2><p>Попробуйте сократить запрос или убрать часть фильтров.</p><button class="btn secondary" type="button" data-reset>Сбросить фильтры</button></div>
    </section>`;
    const view = page.querySelector('.catalog-view');
    const form = view.querySelector('form');
    const cards = view.querySelector('.catalog-cards');
    const count = view.querySelector('.catalog-count');
    const empty = view.querySelector('.catalog-empty');
    const resetButton = view.querySelector('.catalog-output [data-reset]');
    const inputs = form.elements;
    const advanced = view.querySelector('.catalog-advanced');
    const onNarrow = matchMedia('(max-width: 760px)');
    const advancedParams = [...dimensions.map(([key])=>key),...ranges];
    function setAdvanced() {
      advanced.open = !onNarrow.matches || advancedParams.some(key=>params?.get(key)) || Boolean(params?.get('sort') && params.get('sort') !== 'new');
    }
    setAdvanced();
    listen(onNarrow,'change',setAdvanced);

    let activeCat = cat;
    function writeHash(state) {
      const next = new URLSearchParams();
      for (const [k,v] of Object.entries(state)) if (v && !(k==='sort' && v==='new')) next.set(k,v);
      const query = next.toString();
      const hash = '#catalog' + (query ? '?' + query : '');
      if (location.hash !== hash) history.replaceState(history.state,'',hash);
    }
    function render(sync=true) {
      const state = {
        cat:activeCat,q:inputs.namedItem('q').value.trim(),...Object.fromEntries(dimensions.map(([k])=>[k,inputs.namedItem(k).value])),
        ...Object.fromEntries(ranges.map(k=>[k,cleanDate(inputs.namedItem(k).value)])),sort:inputs.namedItem('sort').value || 'new',
      };
      if (sync) writeHash(state);
      const words = searchForm(state.q).split(/\s+/).filter(Boolean);
      const datesReversed = state.from && state.to && state.from > state.to;
      const rows = datesReversed ? [] : data.filter(p => (!state.cat || p.categories.includes(state.cat)) && words.every(w=>p.needle.includes(w)) &&
        dimensions.every(([k])=>!state[k] || p[k]===state[k] ||
          (k==='access' && p.access==='Бесплатный и эксклюзивный' && ['Бесплатный','Эксклюзивный'].includes(state[k]))) &&
        (!state.from || p.date && p.date >= state.from) && (!state.to || p.date && p.date <= state.to));
      if (state.sort === 'az' || state.sort==='za') rows.sort((a,b)=>collator.compare(a.title,b.title)*(state.sort==='az'?1:-1));
      if (state.sort==='new' || state.sort==='old') rows.sort((a,b)=> {
        if (!a.date || !b.date) return Number(Boolean(b.date))-Number(Boolean(a.date));
        return (a.date > b.date ? 1 : a.date < b.date ? -1 : 0) * (state.sort==='new' ? -1 : 1);
      });
      const hasFilter = Boolean(Object.entries(state).some(([k,v])=>k!=='sort'&&v));
      resetButton.hidden = !hasFilter && state.sort==='new';
      count.textContent = datesReversed ? 'Дата начала должна быть не позже даты окончания.' :
        hasFilter ? `Найдено: ${approxCount(rows.length)} из ${data.length}` : approxCount(data.length);
      empty.hidden = rows.length > 0;
      cards.hidden = rows.length === 0;
      cards.innerHTML = rows.map(card).join('');
      for (const img of cards.querySelectorAll('img')) {
        if (img.complete && !img.naturalWidth) img.hidden = true;
      }
    }
    function selectCat(value) {
      activeCat = value;
      for (const control of view.querySelectorAll('[data-cat]')) control.setAttribute('aria-pressed',String(control.dataset.cat===value));
    }
    listen(form,'submit',event=>{event.preventDefault();render();});
    listen(form,'input',event=>{if (event.target.name==='q') render();});
    listen(form,'change',event=>{if (event.target.name && event.target.name!=='q') render();});
    listen(view,'click',event=>{
      const catButton = event.target.closest('[data-cat]');
      const clearButton = event.target.closest('[data-reset]');
      if (catButton) { selectCat(catButton.dataset.cat); render(); }
      if (clearButton) {
        selectCat('');
        for (const key of ['q',...dimensions.map(([k])=>k),...ranges]) inputs.namedItem(key).value='';
        inputs.namedItem('sort').value='new';
        render();
        inputs.namedItem('q').focus();
      }
    });
    listen(cards,'error',event=>{if(event.target.tagName==='IMG') event.target.hidden=true;},{capture:true});
    render(false);
    if (focus) inputs.namedItem('q').focus();
  }

  function card(p) {
    const details = [p.type,p.genre].filter(Boolean).join(' · ');
    const badges = [p.access].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('');
    const tags = unique([...p.categories,...p.tags]).slice(0,4).map(t=>`<span>${esc(t)}</span>`).join('');
    const foot = (p.version ? `<span>${esc(p.version)}</span>` : '') + (p.date ?
      `<time datetime="${p.date}">${esc(dateFormatter.format(new Date(`${p.date}T00:00:00Z`)))}</time>` : '');
    return `<li><a class="panel catalog-card" href="#game/${encodeURIComponent(p.id)}" aria-label="${esc(p.title)}: открыть карточку">
      ${p.image ? `<div class="catalog-cover" aria-hidden="true"><img src="${esc(p.image)}" alt="" loading="lazy" decoding="async" width="460" height="215"></div>` : ''}
      <div class="catalog-card-body">
        ${badges ? `<div class="catalog-badges">${badges}</div>` : ''}
        <h2>${esc(p.title)}</h2>
        ${p.ru && p.ru!==p.title ? `<p class="catalog-ru">${esc(p.ru)}</p>` : ''}
        ${details ? `<p class="catalog-meta">${esc(details)}</p>` : ''}
        ${p.summary ? `<p class="catalog-summary">${esc(p.summary)}</p>` : ''}
        ${tags ? `<div class="catalog-card-tags">${tags}</div>` : ''}
        <div class="catalog-card-footer">${foot}<span class="catalog-open">Подробнее <span aria-hidden="true">→</span></span></div>
      </div>
    </a></li>`;
  }
  window.RTLC_LIST = {show,destroy};
})();
