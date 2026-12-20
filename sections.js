(() => {
  'use strict';
  const SOCIALS = {
    chat:'https://t.me/RTLC_Team',
    news:'https://t.me/RTLC_News',
    discord:'https://discord.com/invite/6Hbr8G28SN',
    boosty:'https://boosty.to/rtlc',
    request:'https://boosty.to/rtlc/posts/376bce65-dcf7-41a5-83ce-9a819ffbf329',
    youtube:'https://www.youtube.com/@rtlc.localization',
  };
  const STAGES = [
    ['Перевод текста', 'language', ['translation','text','textTranslation','text_translation','перевод','текст']],
    ['Редактура', 'book', ['editing','proofreading','редактура текста','корректура']],
    ['Интерфейс', 'grid', ['interface','ui','интерфейс игры']],
    ['Текстуры', 'layers', ['textures','texture','графика']],
    ['Шрифты', 'language', ['fonts','font','шрифт']],
    ['Техническая работа', 'code', ['technical','technicalWork','technical_work','tech','техническая часть']],
    ['Тестирование', 'pad', ['testing','test','qa','проверка']],
  ];
  const PEOPLE = [
    {name:'Hayrizan',role:'Перевод и локализация',projects:[],avatar:'',url:''},
    {name:'Dima_Looper',role:'Участник команды',projects:[],avatar:'',url:''},
  ];
  // Personal profile links belong on member cards, not the team channel bar.
  const MEMBER_LINKS = new Map([
    ['hayrizan', [
      ['Steam','steam','https://steamcommunity.com/id/Hayrizan/'],
      ['Twitch','twitch','https://www.twitch.tv/hayrizan'],
      ['YouTube','youtube','https://www.youtube.com/@Hayrizan'],
    ]],
    ['dimalooper', [
      ['Steam','steam','https://steamcommunity.com/id/dima_looper/'],
      ['Twitch','twitch','https://www.twitch.tv/dima_looper'],
      ['YouTube','youtube','https://www.youtube.com/@DimaLooper'],
    ]],
  ]);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  const icon = name => window.rtlcIcon?.(name) || '';
  const array = value => Array.isArray(value) ? value : [];
  const text = value => typeof value === 'string' ? value.trim() : '';
  const cleanKey = value => text(value).toLocaleLowerCase('ru').replace(/[^\p{L}\p{N}]/gu,'');
  const hash = value => typeof value === 'number' || typeof value === 'string' && value.trim()
    ? '#game/' + encodeURIComponent(String(value)) : '';
  function linkUrl(value) {
    if (typeof value !== 'string') return '';
    return Object.values(SOCIALS).includes(value) ||
      /^#(?:catalog|projects|news|team|support|game\/(?:[A-Za-z0-9._~!-]|%[\da-f]{2})+)$/i.test(value) ? value : '';
  }
  function imgUrl(value) {
    if (typeof value !== 'string' || /[\s\x00-\x1f\x7f\\]/.test(value)) return '';
    if (/^(?:\.\/)?assets\/[\w./%-]+\.(?:png|svg|jpe?g|gif|webp|avif)$/i.test(value) && !value.includes('..')) return value;
    if (!/^https:\/\//i.test(value)) return '';
    try {
      const parsed = new URL(value);
      return parsed.hostname && !parsed.username && !parsed.password ? value : '';
    } catch { return ''; }
  }
  function a(url, label, name, css = 'btn secondary') {
    const href = linkUrl(url);
    return href ? `<a${css ? ` class="${css}"` : ''} href="${esc(href)}">${name ? icon(name) : ''}${esc(label)}</a>` : '';
  }
  function image(src, cls) {
    const value = imgUrl(src);
    return value ? `<img class="${cls}" src="${esc(value)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '';
  }
  const eyebrow = (label, symbol) => `<span class="section-eyebrow">${icon(symbol)}${esc(label)}</span>`;
  const header = (label, title, lead, symbol, nav = '') => `<header class="section-hero">
    ${eyebrow(label,symbol)}<h1>${esc(title)}</h1><p>${esc(lead)}</p>
    ${nav ? `<div class="actions section-actions">${nav}</div>` : ''}
  </header>`;

  const formatter = new Intl.DateTimeFormat(window.RTLC_I18N?.en ? 'en-GB' : 'ru-RU', {day:'numeric', month:'long', year:'numeric',timeZone:'UTC'});
  function date(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
    const parsed = new Date(value + 'T00:00:00Z');
    return Number.isFinite(+parsed) && parsed.toISOString().slice(0,10) === value ? value : '';
  }

  function makeNews(projects) {
    const dated = projects.filter(p=>p?.id && text(p.title) && p.status === 'Вышел' && date(p.date))
      .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);
    const undated = ['ultima-underworld','ultima-underworld-ii'].map(id=>projects.find(p=>p?.id===id))
      .filter(p=>p && text(p.title) && p.status === 'Вышел' && !date(p.date));
    return [...dated,...undated].map(p=>({
      title:(window.RTLC_I18N?.project(p) || p).title, date:date(p.date), text:text((window.RTLC_I18N?.project(p) || p).summary), url:hash(p.id), image:p.image,
    }));
  }

  window.RTLC_DEFAULTS = {
    team: PEOPLE.map(p=>({...p,projects:[...p.projects]})),
    news: makeNews(array(window.RTLC_CATALOG)),
  };

  function progress(project) {
    const values = new Map(Object.entries(project.progress && typeof project.progress === 'object' && !Array.isArray(project.progress) ? project.progress : {})
      .filter(([,n])=>Number.isInteger(n) && n>=0 && n<=100)
      .map(([key,n])=>[cleanKey(key),n]));
    const items = STAGES.map(([label,mark,aliases])=>{
      const key = [label,...aliases].map(cleanKey).find(candidate=>values.has(candidate));
      if (!key) return `<li class="section-stage section-stage-unknown">${icon(mark)}<span>${label}</span></li>`;
      const number = values.get(key);
      return `<li class="section-stage section-stage-known">
        ${icon(mark)}<span>${label}</span><b>${number}%</b>
        <span class="section-meter" role="progressbar" aria-label="${label}" aria-valuenow="${number}" aria-valuemin="0" aria-valuemax="100">
          <span style="--section-pct:${number}%"></span>
        </span>
      </li>`;
    });
    const anyUnknown = items.some(item=>item.includes('section-stage-unknown'));
    return `<div class="section-work"><h3>Этапы локализации</h3>
      ${anyUnknown ? '<p>Этапы без подтверждённых данных показаны без процентов.</p>' : ''}
      <ul class="section-stages">${items.join('')}</ul></div>`;
  }

  function currentCard(p, isFirst) {
    const art = image(p.image,'section-project-image');
    p=window.RTLC_I18N?.project(p) || p;
    const title = window.RTLC_I18N?.en ? text(p.title) : text(p.ru) || text(p.title);
    return `<article class="panel section-project${isFirst ? ' section-project-feature' : ''}">
      <div class="section-project-top${art ? ' section-project-illustrated' : ''}">
        ${art}
        <div class="section-project-copy">${eyebrow(text(p.status) || 'Проект','layers')}
          <h2>${esc(title)}</h2>
          ${!window.RTLC_I18N?.en && p.ru && p.title && p.ru !== p.title ? `<p class="section-subtitle">${esc(p.title)}</p>` : ''}
          ${text(p.summary) ? `<p>${esc(p.summary)}</p>` : ''}
          ${a(hash(p.id),'О проекте','right')}
        </div>
      </div>
      ${progress(p)}
    </article>`;
  }

  function renderProjects(projects) {
    const current = projects.filter(p=>p && text(p.title) && ['вработе','тестирование','запланирован','запланировано'].includes(cleanKey(p.status)));
    return header('Рабочий стол','Проекты','Здесь проекты, над которыми мы работаем. Готовые русификаторы и инструкции по установке собраны в каталоге.','layers',
      a('#catalog','Открыть каталог','book','btn primary') + a('#news','Новости команды','bell')) +
      (current.length
        ? `<div class="section-stack">${current.map((project,i)=>currentCard(project,i===0)).join('')}</div>`
        : '<p class="panel section-empty">Анонсов пока нет. За выпусками можно следить в каталоге и новостях.</p>');
  }

  function renderNews(news) {
    const valid = news.filter(n=>text(n?.title)).sort((a,b)=>date(b.date).localeCompare(date(a.date)));
    return header('Лента RTLC TEAM','Новости','Новые русификаторы, обновления команды и избранные релизы из архива.','bell',
      a(SOCIALS.news,'Новости в Telegram','telegram','btn primary')) +
      (valid.length ? `<div class="section-news-list">${valid.map((n,i)=>{
        const when = date(n.date);
        const pic = image(n.image,'section-news-image');
        const href = linkUrl(n.url);
        const cta = href ? a(href,href.startsWith('#game/') ? 'К переводу' : 'Открыть публикацию',href.startsWith('#')?'right':'external') : '';
        return `<article class="panel section-news-card${i===0 ? ' section-news-lead' : ''}${pic ? ' section-news-illustrated' : ''}">
          ${pic}
          <div class="section-news-copy">
            ${when ? `<time datetime="${when}">${formatter.format(new Date(when+'T00:00:00Z'))}</time>` : '<span class="section-news-mark">Из архива</span>'}
            <h2>${esc(n.title)}</h2>
            ${text(n.text) ? `<p>${esc(n.text)}</p>` : ''}
            ${cta}
          </div>
        </article>`;
      }).join('')}</div>` : '<p class="panel section-empty">Здесь пока нет публикаций.</p>');
  }

  function renderTeam(team, projects) {
    const cards = team.filter(p=>text(p?.name)).map(p=>{
      const profiles = MEMBER_LINKS.get(cleanKey(p.name));
      const profileLinks = profiles?.map(([label,mark,href])=>
        `<li><a class="section-pill" href="${esc(href)}" aria-label="${esc(label+' · '+p.name)}" target="_blank" rel="noopener noreferrer">${icon(mark)}${esc(label)}</a></li>`);
      const projectLinks = (profiles ? [] : array(p.projects)).filter(label=>text(label)).map(label=>{
        const project = projects.find(c=>c?.title===label || c?.id===label || c?.ru===label);
        const labelText = project?.title || label;
        return `<li>${project ? a(hash(project.id),labelText,'pad','section-pill') || esc(labelText) : esc(labelText)}</li>`;
      });
      const initials = [...p.name.trim()].slice(0,2).join('').toLocaleUpperCase('ru');
      return `<article class="panel section-member">
        <div class="section-member-top">
          ${image(p.avatar,'section-avatar') || `<span class="section-avatar section-avatar-initial" aria-hidden="true">${esc(initials)}</span>`}
          <div><h2>${esc(p.name)}</h2>${p.role ? `<p>${esc(p.role)}</p>` : ''}</div>
        </div>
        ${profileLinks ? `<ul class="section-member-projects section-member-profiles" aria-label="Личные профили ${esc(p.name)}">${profileLinks.join('')}</ul>` : ''}
        ${projectLinks.length ? `<ul class="section-member-projects" aria-label="Проекты участника">${projectLinks.join('')}</ul>` : ''}
        ${profiles ? '' : a(p.url,'Ссылка участника','external')}
      </article>`;
    });
    return header('О команде','Команда RTLC','Делаем фанатские русские локализации игр. Работаем не только с репликами, но и с интерфейсом, шрифтами и текстом внутри игровых текстур.','team') +
      (cards.length ? `<div class="section-members">${cards.join('')}</div>` : '') +
      `<section class="panel section-story">
        ${eyebrow('Как мы работаем','book')}<h2>От реплик до вывесок</h2>
        <p>Сначала разбираемся, где игрок встречает текст: в разговоре, меню, записке или прямо на вывеске. После перевода проверяем его в игре: реплика должна подходить персонажу, а надпись читаться на своём месте.</p>
        <p>В карточке релиза указываем, кто переводил игру и какую часть работы выполнила наша команда. Если мы адаптировали существующий перевод, отдельно отмечаем его авторов.</p>
        ${a('#projects','Проекты в работе','layers')}
      </section>
      <section class="panel section-call">
        ${icon('chat')}<div><h2>Разработчикам</h2>
        <p>Хотите обсудить русскую локализацию вашей игры? Напишите нам в Telegram или Discord. Ссылку на игру и пару слов о проекте можно прислать сразу.</p></div>
        ${a(SOCIALS.chat,'Связаться с командой','telegram','btn primary')}
      </section>
      <section class="panel section-call">
        ${icon('chat')}<div><h2>Хочешь помочь с переводом?</h2>
        <p>Напиши в чат команды, чем хочешь заняться: переводом, вычиткой, технической частью или проверкой в игре.</p></div>
        ${a(SOCIALS.chat,'Написать в Telegram','telegram','btn primary')}
      </section>`;
  }

  function renderSupport() {
    const channels = [
      ['telegram','Чат в Telegram','Поможем с установкой и посмотрим, что пошло не так.',SOCIALS.chat,'Открыть чат'],
      ['discord','Discord','Обсуди русификатор с сообществом или задай вопрос.',SOCIALS.discord,'Открыть Discord'],
      ['boosty','Boosty','Публикации русификаторов, инструкции и комментарии к релизам.',SOCIALS.boosty,'Открыть Boosty'],
      ['pad','Предложить игру','Есть игра, которую хочется увидеть на русском? Оставь заявку на перевод.',SOCIALS.request,'Оставить заявку'],
      ['bell','Новости в Telegram','Анонсы переводов и обновлений.',SOCIALS.news,'Читать новости'],
      ['youtube','YouTube','Видео RTLC TEAM.',SOCIALS.youtube,'Открыть YouTube'],
    ];
    return header('Связь с командой','Поддержка','Перевод не запускается, текст не помещается на экране или осталась английская строка? Напиши нам, где это случилось.','heart',
      a(SOCIALS.chat,'Сообщить в Telegram','telegram','btn primary')) +
      `<section class="panel section-guide"><h2>${icon('check')}Что приложить к сообщению</h2>
        <ol><li><b>Игра и версия.</b> Укажи магазин, платформу и версию игры, если знаешь.</li>
        <li><b>Версия перевода.</b> Напиши, откуда и какой архив скачан.</li>
        <li><b>Шаги и скриншот.</b> Покажи, на каком экране видна ошибка или что происходило перед сбоем.</li></ol>
      </section>
      <div class="section-support-grid">${channels.map(([symbol,title,copy,href,label])=>`
        <article class="panel section-channel">
          <span class="section-channel-icon">${icon(symbol)}</span>
          <h2>${title}</h2><p>${copy}</p>${a(href,label,'external')}
        </article>`).join('')}</div>`;
  }

  window.RTLC_SECTION = (page) => {
    const data = window.RTLC_DATA || {};
    const projects = array(data.projects ?? window.RTLC_CATALOG);
    const contents = {
      projects: () => renderProjects(projects),
      news: () => renderNews(Array.isArray(data.news) ? data.news : makeNews(projects)),
      team: () => renderTeam(Array.isArray(data.team) ? data.team : PEOPLE, projects),
      support: renderSupport,
    };
    return Object.hasOwn(contents,page) ? `<div class="section-view section-view-${page}">${contents[page]()}</div>` : '';
  };
})();
