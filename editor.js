(() => {
  'use strict';
  const KEY = 'rtlc.editor.v1';
  const DEFAULT_CATEGORIES = window.RTLC_RELEASES.categories;
  const $ = id => document.getElementById(id);
  const localPreview = location.protocol === 'file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (localPreview) {
    const link=document.createElement('a');
    link.className='button primary'; link.href='./index.html?draft=1'; link.target='_blank'; link.rel='noopener noreferrer';
    link.textContent='Открыть черновик ↗'; $('draft-preview').replaceWith(link);
  }
  const sectionInfo = {
    projects: ['Русификаторы', 'релиз', 'title', 'Например, Endacopia'],
    team: ['Команда', 'участника', 'name', 'Имя или псевдоним'],
    categories: ['Категории', 'категорию', null, 'Название категории'],
  };
  const labels = {
    project: [
      ['Основное', [
        ['title', 'Название игры', 'required'], ['ru', 'Название на русском'],
        ['id', 'Идентификатор', 'id', 'Латинские буквы, цифры, дефис или подчёркивание. Нужен для ссылок.'],
        ['genre', 'Жанр'], ['type', 'Тип перевода'], ['status', 'Статус', 'suggest', ['Вышел', 'В работе', 'Тестирование', 'Приостановлен']],
        ['access', 'Доступ', 'suggest', ['Бесплатный', 'Бесплатный и эксклюзивный', 'Эксклюзивный']],
        ['date', 'Дата релиза', 'date'], ['gameDescription', 'Описание игры', 'text'], ['summary', 'О переводе', 'text'],
        ['featured', 'Показывать среди избранных', 'check'],
      ]],
      ['Версии и история', [
        ['version', 'Версия перевода'], ['updatedAt','Дата последнего обновления','date'],
        ['gameBuild', 'Сборка игры'], ['compatibility','Платформа и совместимость'],
        ['gameVersion', 'Версия игры (прежнее поле)'], ['compatible', 'Совместимость (прежнее поле)'],
        ['changelog', 'История изменений', 'list', 'Одна запись на строку. Например: v1.2 · Исправлены строки меню.'],
        ['notes', 'Примечания', 'text'],
      ]],
      ['Ссылки и изображения', [
        ['steam', 'Steam', 'url'], ['boosty', 'Boosty', 'url'], ['paidUrl', 'Ссылка на платную версию', 'url'],
        ['installUrl', 'Инструкция по установке', 'url', 'Если не заполнено, откроется общая помощь по установке.'],
        ['reportBugUrl', 'Куда сообщить об ошибке', 'url', 'Если не заполнено, откроется чат команды.'],
        ['download', 'Прямая ссылка на скачивание', 'url'], ['image', 'Обложка', 'url'], ['source', 'Источник сведений', 'url'],
        ['screenshots', 'Скриншоты', 'urls', 'Одна ссылка на строку.'],
      ]],
      ['Установка и авторство', [
        ['install', 'Установка', 'list', 'Один шаг на строку.'], ['credits', 'Авторы и вклад', 'list', 'Один участник или команда на строку.'],
        ['tags', 'Теги', 'list', 'Один тег на строку.'], ['boostyTags', 'Теги выпуска на Boosty', 'list', 'Один тег на строку.'],
      ]],
    ],
    team: [
      ['Участник', [['name', 'Имя или псевдоним', 'required'], ['role', 'Роль'],
        ['projects', 'Работы участника', 'list', 'Одно название игры на строку.'], ['avatar', 'Аватар', 'url'], ['url', 'Публичная ссылка', 'url']]],
    ],
  };
  const specs = Object.fromEntries(Object.entries(labels).map(([k, groups]) => [k, groups.flatMap(x => x[1])]));
  const specialKeys = new Set(['__proto__', 'prototype', 'constructor']);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const lines = x => Array.isArray(x) ? x : typeof x === 'string' ? [x] : [];
  const tidy = x => [...new Set(x.filter(x => x.trim()).map(x => x.trim()))];
  const idValid = x => /^[a-z0-9][a-z0-9_-]*$/i.test(x);
  const dateValid = x => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
    const d = new Date(`${x}T00:00:00Z`);
    return Number.isFinite(+d) && x === d.toISOString().slice(0,10);
  };
  const releaseSchema = window.RTLC_RELEASE_SCHEMA;
  const safeURL = value => Boolean(releaseSchema.resource(value));
  const textCopy = x => JSON.parse(JSON.stringify(x));
  const fail = msg => { throw new Error(msg); };

  function checkedRecord(r, area, i) {
    const prefix = `${sectionInfo[area][0]}, запись №${i + 1}`;
    if (!object(r)) fail(`${prefix}: нужен объект с полями.`);
    const cp = Object.create(null);
    const schema = area === 'projects'
      ? [...specs.project, ['categories', 'Категории', 'list'], ['progress', 'Прогресс', 'progress'], ['reviews', 'Отзывы к переводу', 'reviews'], ['officialUrl', 'Страница игры', 'url'], ['oldGamesUrl','Оригинальный перевод','url'], ['features','Состав локализации','features']]
      : specs[area];
    for (const [k, name, type] of schema) {
      if (!own(r,k)) continue;
      const v = r[k];
      const invalid = () => fail(`${prefix}, «${name}»: недопустимое значение.`);
      if (v === null && type !== 'required' && type !== 'id') { cp[k] = v; continue; }
      if (type === 'progress') {
        if (!object(v)) invalid();
        cp[k] = Object.create(null);
        for (const [stage, value] of Object.entries(v)) {
          if (!stage.trim() || specialKeys.has(stage) || !Number.isInteger(value) || value < 0 || value > 100) invalid();
          cp[k][stage] = value;
        }
      } else if (type === 'features') {
        const current = Array.isArray(v) ? v.map(releaseSchema.normalizeFeature) : v;
        if (!releaseSchema.validFeatures(current)) invalid();
        cp[k] = current;
      } else if (type === 'reviews') {
        if (!Array.isArray(v) || v.length>4 || v.some(x=>!object(x) ||
          typeof x.name!=='string' || typeof x.text!=='string' || typeof x.url!=='string' || !safeURL(x.url))) invalid();
        cp[k]=v.map(x=>({name:x.name,text:x.text,url:x.url}));
      } else if (type === 'check') {
        if (typeof v !== 'boolean') invalid();
        cp[k] = v;
      } else if (type === 'list' || type === 'urls') {
        if (typeof v !== 'string' && (!Array.isArray(v) || !v.every(t => typeof t === 'string'))) invalid();
        if (type === 'urls' && lines(v).some(t => t.trim() && !safeURL(t))) invalid();
        cp[k] = v;
      } else {
        if (typeof v !== 'string') invalid();
        if ((type === 'required' && !v.trim()) || (type === 'id' && !idValid(v)) ||
            (type === 'url' && v && !safeURL(v)) || (type === 'date' && v && !dateValid(v))) invalid();
        cp[k] = v;
      }
    }
    const key = sectionInfo[area][2];
    if (!cp[key]) fail(`${prefix}: нет названия.`);
    if (area === 'projects' && !cp.id) fail(`${prefix}: нет идентификатора.`);
    return cp;
  }

  function normalize(value) {
    if (Array.isArray(value)) value = {projects: value};
    if (!object(value) || !Array.isArray(value.projects)) fail('Ожидается массив релизов или объект с полем projects.');
    const data = {};
    for (const key of ['projects','team']) {
      const area = own(value,key) ? value[key] : [];
      if (!Array.isArray(area)) fail(`Раздел «${sectionInfo[key][0]}» должен быть массивом.`);
      data[key] = area.map((r,i) => checkedRecord(r,key,i));
    }
    if (new Set(data.projects.map(p => p.id.toLowerCase())).size !== data.projects.length) fail('Идентификаторы релизов повторяются.');
    const categories = own(value,'categories') ? value.categories : DEFAULT_CATEGORIES;
    if (!Array.isArray(categories) || !categories.every(t => typeof t === 'string')) fail('Раздел «Категории» должен быть массивом названий.');
    data.categories = tidy([...categories, ...data.projects.flatMap(p => lines(p.categories))]);
    return data;
  }

  let source, catalog, sourceError = '', localError = '';
  try {
    const raw = window.RTLC_CATALOG;
    source = normalize(Array.isArray(raw) ? {projects:raw, ...window.RTLC_DEFAULTS} : raw);
  }
  catch (e) { sourceError = `Исходный каталог не загружен: ${e.message} Можно импортировать JSON.`; source = normalize([]); }
  try {
    const raw = localStorage.getItem(KEY);
    catalog = raw === null ? textCopy(source) : normalize(JSON.parse(raw));
  } catch (e) {
    localError = `Локальный черновик не прочитан: ${e.message}`;
    catalog = textCopy(source);
  }

  let area = 'projects', current = null, dirty = false, controls, stageList, categoryBoxes = [], featureBoxes = [];
  const box = $('form');
  const make = (name, cls, value) => {
    const n = document.createElement(name);
    if (cls) n.className = cls;
    if (value !== undefined) n.textContent = value;
    return n;
  };
  const button = (text, cls) => { const n = make('button',cls,text); n.type = 'button'; return n; };
  const feedback = (msg, error = false) => {
    $('feedback').textContent = msg;
    $('feedback').dataset.error = String(error);
  };

  function persist(candidate, message) {
    const clean = normalize(candidate);
    try { localStorage.setItem(KEY, JSON.stringify(clean)); }
    catch {
      feedback('Браузер не смог сохранить черновик. Освободите место или проверьте настройки хранения данных. Поля оставлены без изменений.', true);
      return false;
    }
    catalog = clean;
    feedback(message);
    return true;
  }
  function mayLeave() {
    return !dirty || window.confirm('В форме есть несохранённые изменения. Выйти без сохранения?');
  }
  function warnUnload(event) {
    if (dirty) { event.preventDefault(); event.returnValue = ''; }
  }
  function markDirty() {
    if (!dirty) {
      dirty = true;
      window.addEventListener('beforeunload', warnUnload);
      feedback('Есть несохранённые изменения.');
    }
  }
  function markClean() {
    dirty = false;
    window.removeEventListener('beforeunload', warnUnload);
  }
  function showList() {
    const filter = $('filter').value.toLocaleLowerCase('ru').trim();
    const list = $('records');
    list.replaceChildren();
    catalog[area].forEach((value,i) => {
      const title = area === 'categories' ? value : value[sectionInfo[area][2]];
      const sub = area === 'projects' ? (value.ru || value.status) : area === 'team' ? value.role : '';
      if (filter && ![title, sub, value.id].some(x => String(x || '').toLocaleLowerCase('ru').includes(filter))) return;
      const li = make('li');
      const control = button(title,'record');
      if (sub) control.append(make('small','',sub));
      if (i === current) control.setAttribute('aria-current','true');
      control.addEventListener('click', () => { if (i !== current && mayLeave()) open(i, true); });
      li.append(control);
      list.append(li);
    });
    if (!list.children.length) list.append(make('li','empty',filter ? 'Ничего не найдено.' : 'Записей пока нет.'));
  }
  function field(root, spec, record) {
    const [name, title, type = 'regular', extra] = spec;
    const value = record[name];
    const isText = ['text','list','urls'].includes(type);
    const wrapper = make('div',type === 'check' ? 'check span' : isText ? 'field span' : 'field');
    const label = make('label','',title);
    const input = make(isText ? 'textarea' : 'input');
    input.id = `field-${name}`;
    label.htmlFor = input.id;
    input.name = name;
    if (isText) input.rows = type === 'text' ? 3 : 2;
    else if (type === 'date') input.type = 'date';
    else if (type === 'check') input.type = 'checkbox';
    else if (type === 'url') { input.inputMode = 'url'; input.autocapitalize = 'none'; input.spellcheck = false; }
    if (type === 'required' || type === 'id') input.required = true;
    if (type === 'id') { input.spellcheck = false; input.autocapitalize = 'none'; }
    if (type === 'check') input.checked = value === true;
    else input.value = isText && Array.isArray(value) ? value.join('\n') : value ?? '';
    if (type === 'check') wrapper.append(input,label); else wrapper.append(label,input);
    if (type === 'suggest') {
      const opts = make('datalist');
      opts.id = `options-${name}`;
      extra.forEach(text => { const n = make('option'); n.value = text; opts.append(n); });
      input.setAttribute('list', opts.id);
      wrapper.append(opts);
    }
    if (typeof extra === 'string' || type === 'url') {
      const hint = make('small','hint',extra || 'Ссылка http(s) или путь к файлу сайта.');
      hint.id = `hint-${name}`;
      input.setAttribute('aria-describedby',hint.id);
      wrapper.append(hint);
    }
    controls.set(name,{input,type,initial:type === 'check' ? input.checked : input.value,title});
    root.append(wrapper);
  }
  function group(title) {
    const node = make('fieldset'); node.append(make('legend','',title)); box.append(node);
    return node;
  }
  function categoryEditor(record) {
    const pack = group('Категории релиза');
    const grid = make('div','field-grid');
    const selected = lines(record.categories);
    categoryBoxes = catalog.categories.map(cat => {
      const label = make('label','check');
      const n = make('input'); n.type = 'checkbox'; n.value = cat;
      n.checked = selected.includes(cat); label.append(n,document.createTextNode(cat)); grid.append(label);
      return {input:n,initial:n.checked};
    });
    pack.append(grid,make('p','hint','Создавайте и переименовывайте категории в разделе «Категории».'));
  }
  function featureEditor(record) {
    const pack = group('Состав локализации'), grid = make('div','field-grid');
    featureBoxes = releaseSchema.features.map(name => {
      const label = make('label','check'), input = make('input');
      input.type='checkbox'; input.value=name; input.dataset.releaseFeature='';
      input.checked=Array.isArray(record.features) && record.features.includes(name);
      label.append(input,document.createTextNode(name)); grid.append(label);
      return {input,initial:input.checked};
    });
    pack.append(grid,make('p','hint','Отмечайте только подтверждённые компоненты. Если ничего не выбрано, карточка использует прежнее поле «Тип перевода».'));
  }
  let stageCounter = 0;
  function addStage(name = '', value = '') {
    const entry = make('div','progress-row');
    const n = ++stageCounter;
    for (const [className, title, val] of [['progress-name','Этап',name],['progress-value','Готовность, %',value]]) {
      const wrap = make('div',`field ${className}`), label = make('label','',title), input = make('input');
      input.id = `${className}-${n}`; label.htmlFor = input.id; input.required = true;
      if (className === 'progress-value') { input.type = 'number'; input.min = 0; input.max = 100; input.step = 1; input.inputMode = 'numeric'; }
      input.value = val; wrap.append(label,input); entry.append(wrap);
    }
    const remove = button('Убрать','danger'); remove.setAttribute('aria-label','Убрать этап');
    remove.addEventListener('click', () => {
      const next = entry.nextElementSibling || entry.previousElementSibling;
      const focus = next?.querySelector('input') || entry.parentNode.nextElementSibling;
      entry.remove(); markDirty(); focus?.focus();
    });
    entry.append(remove); stageList.append(entry);
    return entry.querySelector('input');
  }
  function progressEditor(record) {
    const pack = group('Готовность по этапам');
    pack.append(make('p','hint','Необязательное поле. Для каждого этапа укажите целое число от 0 до 100.'));
    stageList = make('div');
    pack.append(stageList);
    Object.entries(record.progress || {}).forEach(([name,value]) => addStage(name,value));
    const add = button('+ Добавить этап');
    add.addEventListener('click', () => { addStage().focus(); markDirty(); });
    pack.append(add);
  }
  function open(i, focus = false) {
    current = i;
    markClean();
    showList();
    box.replaceChildren();
    box.hidden = i === null;
    $('splash').hidden = i !== null;
    const record = i === -1 || i === null ? {} : catalog[area][i];
    const title = i === null ? sectionInfo[area][0] : i === -1 ? {
      projects:'Новый релиз', team:'Новый участник', categories:'Новая категория',
    }[area] : area === 'categories' ? record : record[sectionInfo[area][2]];
    const heading = $('detail-heading');
    heading.textContent = title;
    if (i === null) return;
    controls = new Map();
    categoryBoxes = [];
    if (area === 'categories') {
      const pack = group('Название');
      field(pack,['name','Категория','required'],{name:typeof record === 'string' ? record : ''});
      pack.append(make('p','hint','Переименование также обновит категорию у связанных релизов.'));
    } else {
      for (const [title, fields] of labels[area === 'projects' ? 'project' : area]) {
        const pack = group(title), grid = make('div','field-grid');
        fields.forEach(spec => field(grid,spec,record));
        pack.append(grid);
      }
      if (area === 'projects') { categoryEditor(record); featureEditor(record); progressEditor(record); }
    }
    const actions = make('div','form-actions');
    const save = button('Сохранить в черновик','primary'); save.type = 'submit';
    const cancel = button('Отмена','subtle');
    cancel.addEventListener('click', () => { if (mayLeave()) { open(null); $('new').focus(); feedback('Форма закрыта. Черновик не изменён.'); } });
    actions.append(save,cancel);
    if (i !== -1) {
      const remove = button('Удалить','danger');
      remove.addEventListener('click', deleteRecord);
      actions.append(remove);
    }
    box.append(actions);
    if (focus) heading.focus();
  }
  function readForm(record) {
    const next = Object.assign(Object.create(null), record);
    for (const [name, {input,type,initial,title}] of controls) {
      const value = type === 'check' ? input.checked : input.value;
      if (value === initial && current !== -1) continue;
      if (type !== 'check' && !value.trim()) { delete next[name]; continue; }
      if (type === 'list' || type === 'urls') {
        const items = value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
        if (type === 'urls' && items.some(x => !safeURL(x))) {
          input.focus(); fail(`«${title}»: укажите безопасную ссылку http(s) или путь к файлу сайта в каждой строке.`);
        }
        next[name] = items;
      } else {
        const cleaned = type === 'check' ? value : value.trim();
        if (type === 'url' && !safeURL(cleaned)) {
          input.focus(); fail(`«${title}»: укажите ссылку http(s) или путь к файлу сайта.`);
        }
        if (type === 'id' && !idValid(cleaned)) {
          input.focus(); fail('Идентификатор должен начинаться с латинской буквы или цифры и может содержать дефисы и подчёркивания.');
        }
        next[name] = cleaned;
      }
    }
    if (area === 'projects') {
      if (featureBoxes.some(x=>x.input.checked!==x.initial)) {
        const selected = featureBoxes.filter(x=>x.input.checked).map(x=>x.input.value);
        if (selected.length) next.features=selected;
        else delete next.features;
      }
      if (categoryBoxes.some(x => x.input.checked !== x.initial)) {
        next.categories = categoryBoxes.filter(x => x.input.checked).map(x => x.input.value);
      }
      const progress = Object.create(null);
      for (const row of stageList.children) {
        const key = row.querySelector('.progress-name input');
        const pct = row.querySelector('.progress-value input');
        const stage = key.value.trim();
        if (!stage || specialKeys.has(stage) || own(progress,stage)) {
          key.focus(); fail('У каждого этапа должно быть непустое, уникальное название.');
        }
        const value = pct.valueAsNumber;
        if (!Number.isInteger(value) || value < 0 || value > 100) {
          pct.focus(); fail('Готовность этапа: целое число от 0 до 100.');
        }
        progress[stage] = value;
      }
      if (stageList.children.length) next.progress = progress;
      else if (record.progress && Object.keys(record.progress).length) delete next.progress;
    }
    return next;
  }
  function rewriteCategory(draft, initial, target) {
    for (const project of draft.projects) {
      const current = lines(project.categories);
      if (!current.includes(initial)) continue;
      const updated = tidy(current.map(cat => cat === initial ? target : cat));
      project.categories = typeof project.categories === 'string' && updated.length ? updated[0] : updated;
    }
  }
  function deleteRecord() {
    const warning = area === 'categories' ? 'Удалить эту категорию и снять её со всех релизов?' : 'Удалить запись из локального черновика?';
    if (!window.confirm(warning)) return;
    const draft = textCopy(catalog);
    const [old] = draft[area].splice(current,1);
    if (area === 'categories') rewriteCategory(draft,old,'');
    if (persist(draft,'Запись удалена из локального черновика.')) { open(null); $('new').focus(); }
  }

  box.addEventListener('input', markDirty);
  box.addEventListener('change', markDirty);
  box.addEventListener('submit', event => {
    event.preventDefault();
    if (current === null) return;
    const draft = textCopy(catalog);
    const at = current === -1 ? draft[area].length : current;
    const previous = draft[area][at];
    try {
      if (area === 'categories') {
        const name = controls.get('name').input.value.trim();
        if (!name || draft.categories.some((cat,i) => i !== at && cat.toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'))) {
          controls.get('name').input.focus(); fail('Укажите новое непустое название категории.');
        }
        draft.categories[at] = name;
        if (previous && previous !== name) rewriteCategory(draft,previous,name);
      } else {
        draft[area][at] = readForm(previous || {});
      }
      if (persist(draft,'Сохранено в этом браузере. На сайте ничего не опубликовано.')) open(at,true);
    } catch (e) { feedback(e.message,true); }
  });

  for (const control of document.querySelectorAll('.tabs [data-section]')) {
    control.addEventListener('click', () => {
      if (area === control.dataset.section || !mayLeave()) return;
      area = control.dataset.section;
      for (const n of document.querySelectorAll('.tabs [data-section]')) n.setAttribute('aria-pressed',String(n === control));
      $('record-heading').textContent = sectionInfo[area][0];
      $('filter').placeholder = sectionInfo[area][3];
      $('filter').value = '';
      $('new').textContent = '+ Добавить ' + sectionInfo[area][1];
      open(null);
      feedback('');
    });
  }
  $('filter').addEventListener('input',showList);
  $('new').addEventListener('click', () => { if (mayLeave()) { feedback(''); open(-1,true); } });

  $('import-button').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change',async event => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { feedback('Файл слишком большой. Лимит импорта: 2 МБ.',true); return; }
    try {
      let candidate;
      try { candidate = JSON.parse((await file.text()).replace(/^\uFEFF/,'')); }
      catch { fail('Не удалось прочитать файл. Выберите корректный JSON.'); }
      const clean = normalize(candidate);
      if (!window.confirm('Импорт заменит весь локальный черновик и закроет текущую форму. Продолжить?')) return;
      if (persist(clean,'Каталог импортирован в локальный черновик. На сайте ничего не опубликовано.')) {
        $('filter').value = '';
        open(null);
      }
    } catch(e) { feedback(e.message,true); }
  });

  function download(js) {
    if (dirty && !window.confirm('Экспортируется сохранённая версия без текущих правок формы. Скачать?')) return;
    const json = JSON.stringify(catalog,null,2);
    const data = js ? 'window.RTLC_CATALOG = ' + json.replace(/[<\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4,'0')) + ';\n' : json + '\n';
    const href = URL.createObjectURL(new Blob([data],{type:js ? 'text/javascript;charset=utf-8' : 'application/json;charset=utf-8'}));
    const a = make('a'); a.href = href; a.download = js ? 'catalog.js' : 'rtlc-catalog.json'; a.hidden = true;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href),3000);
    feedback(js ? 'Выгружен catalog.js. Локальный файл сам по себе не обновляет сайт.' : 'Выгружена резервная копия JSON.');
  }
  $('export-json').addEventListener('click', () => download(false));
  $('export-js').addEventListener('click', () => download(true));
  $('reset').addEventListener('click', () => {
    if (!window.confirm('Удалить весь локальный черновик и вернуть каталог из файла сайта?')) return;
    try {
      localStorage.removeItem(KEY);
      catalog = textCopy(source);
      $('filter').value = '';
      open(null);
      feedback(sourceError || 'Локальный черновик удалён. Открыт исходный каталог.', Boolean(sourceError));
    } catch { feedback('Браузер не смог удалить локальный черновик.', true); }
  });
  open(null);
  if (sourceError || localError) feedback([sourceError,localError].filter(Boolean).join(' '),true);
})();
