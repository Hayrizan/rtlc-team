(() => {
  'use strict';
  const SOCIALS = {
    chat:'https://t.me/RTLC_Team',
    channel:'https://t.me/RTLC_News',
    discord:'https://discord.com/invite/6Hbr8G28SN',
    boosty:'https://boosty.to/rtlc',
    request:'https://boosty.to/rtlc/posts/376bce65-dcf7-41a5-83ce-9a819ffbf329',
    youtube:'https://www.youtube.com/@rtlc.localization',
  };
  const DEVELOPER_EMAIL = 'Hayrizan@gmail.com';
  const DEVELOPER_COPY = {
    ru: {
      title:'Для разработчиков',
      subtitle:'Хотите добавить официальный русский язык в свою игру? Давайте сотрудничать.',
      lead:'RTLC TEAM занимается полной русской локализацией инди-игр. Мы не просто переводим строки в таблице — мы адаптируем игру целиком, чтобы она ощущалась родной для русскоязычной аудитории:',
      services:[
        ['Текст и диалоги','живая литературная адаптация, сохранение стиля, юмора и контекста, строгая вычитка.'],
        ['Графика и текстуры','перерисовка вывесок, постеров, элементов интерфейса и игровых логотипов с сохранением оригинального стиля.'],
        ['Шрифты','подбор кириллических аналогов или доработка ваших шрифтов и атласов.'],
      ],
      platforms:'Мы готовы подключиться на любом этапе — от релиза в Steam, GOG и EGS до обновления уже вышедшей игры.',
      portfolio:'Посмотреть наши работы',
      copy:'Скопировать',
      copyLabel:'Копировать адрес электронной почты',
      copied:'Скопировано!',
      failed:'Адрес выделен. Скопируйте его вручную.',
    },
    en: {
      title:'For Developers',
      subtitle:'Looking to add an official Russian localization to your game? Let’s work together.',
      lead:'RTLC TEAM provides end-to-end Russian localization for indie games. We go beyond raw text translation to make sure your game feels native to Russian-speaking players:',
      services:[
        ['Text & Dialogue','Natural, context-aware translation that preserves your game’s tone, humor, and nuance, followed by thorough proofreading.'],
        ['Textures & UI','Redrawing in-game signage, posters, UI assets, and logos while staying faithful to the original art direction.'],
        ['Fonts','Selecting matching Cyrillic typefaces or extending your custom fonts and font atlases.'],
      ],
      platforms:'Whether you’re preparing for launch on Steam, GOG, or Epic Games Store, or updating an existing release, we’d love to help bring your game to Russian-speaking players.',
      portfolio:'View our portfolio',
      copy:'Copy email',
      copyLabel:'Copy email address',
      copied:'Copied!',
      failed:'Email address selected. Copy it manually.',
    },
  };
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
      /^#(?:catalog|team|support|game\/(?:[A-Za-z0-9._~!-]|%[\da-f]{2})+)$/i.test(value) ? value : '';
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
    return href ? `<a${css ? ` class="${css}"` : ''} href="${esc(href)}"${href.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${name ? icon(name) : ''}${esc(label)}</a>` : '';
  }
  function image(src, cls) {
    const value = imgUrl(src);
    return value ? `<img class="${cls}" src="${esc(value)}" width="72" height="72" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '';
  }
  const eyebrow = (label, symbol) => `<span class="section-eyebrow">${icon(symbol)}${esc(label)}</span>`;
  const header = (label, title, lead, symbol, nav = '') => `<header class="section-hero">
    ${eyebrow(label,symbol)}<h1>${esc(title)}</h1><p>${esc(lead)}</p>
    ${nav ? `<div class="actions section-actions">${nav}</div>` : ''}
  </header>`;

  window.RTLC_DEFAULTS = {team: PEOPLE.map(p=>({...p,projects:[...p.projects]}))};

  const developerCopy = () => DEVELOPER_COPY[window.RTLC_I18N?.lang === 'en' ? 'en' : 'ru'];

  function developerIntro(copy, catalog, heading) {
    return heading+'<p class="developer-subtitle">'+esc(copy.subtitle)+'</p><p>'+esc(copy.lead)+'</p><ul>'+
      copy.services.map(([label,body])=>'<li><strong>'+esc(label)+':</strong> '+esc(body)+'</li>').join('')+
      '</ul><p>'+esc(copy.platforms)+'</p><a class="btn secondary" href="'+catalog+'">'+icon('pad')+esc(copy.portfolio)+'</a>';
  }
  window.RTLC_DEVELOPERS = ({staticPage = false} = {}) => {
    const copy = staticPage ? DEVELOPER_COPY.ru : developerCopy();
    const en = copy === DEVELOPER_COPY.en;
    const heading = '<h2 id="developers-title">'+esc(copy.title)+'</h2>';
    const english = staticPage
      ? '<details class="developer-translation" lang="en"><summary>Read in English</summary>'+
        developerIntro(DEVELOPER_COPY.en,'catalog/?lang=en','<h3>'+esc(DEVELOPER_COPY.en.title)+'</h3>')+'</details>'
      : '';
    return '<section class="panel section-developers" id="developers" tabindex="-1" aria-labelledby="developers-title">'+
      '<div class="developer-offer">'+developerIntro(copy,en?'catalog/?lang=en':'catalog/',heading)+english+'</div>'+
      '<div class="developer-contact">'+
      '<div class="developer-address"><a href="mailto:'+DEVELOPER_EMAIL+'" id="developer-email">'+DEVELOPER_EMAIL+'</a>'+
      (staticPage ? '' : '<button type="button" class="developer-copy" data-copy-email aria-label="'+esc(copy.copyLabel)+'">'+esc(copy.copy)+'</button>')+
      '</div>'+(staticPage ? '' : '<p class="developer-copy-status" id="developer-copy-status" role="status"></p>')+
      '</div></section>';
  };
  window.RTLC_COPY_DEVELOPER_EMAIL = async button => {
    const panel = button.closest('#developers');
    const address = panel.querySelector('#developer-email');
    const result = panel.querySelector('#developer-copy-status');
    result.textContent = '';
    try {
      await navigator.clipboard.writeText(address.textContent);
      result.textContent = developerCopy().copied;
    } catch {
      const selection = window.getSelection(), range = document.createRange();
      range.selectNodeContents(address);
      selection.removeAllRanges();
      selection.addRange(range);
      result.textContent = developerCopy().failed;
    }
  };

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
        ${projectLinks.length ? `<ul class="section-member-projects" aria-label="Переводы участника">${projectLinks.join('')}</ul>` : ''}
        ${profiles ? '' : a(p.url,'Ссылка участника','external')}
      </article>`;
    });
    return header('О команде','Команда RTLC','Переводим игры на русский: работаем с диалогами и интерфейсом, перерисовываем текстуры и адаптируем шрифты для кириллицы.','team') +
      window.RTLC_DEVELOPERS() +
      (cards.length ? `<div class="section-members">${cards.join('')}</div>` : '') +
      `<section class="panel section-story">
        ${eyebrow('Как мы работаем','book')}<h2>От реплик до вывесок</h2>
        <p>Сначала разбираемся, где игрок встречает текст: в разговоре, меню, записке или прямо на вывеске. После перевода проверяем его в игре: реплика должна подходить персонажу, а надпись читаться на своём месте.</p>
        <p>В карточке релиза указываем, кто переводил игру и какую часть работы выполнила наша команда. Если мы адаптировали существующий перевод, отдельно отмечаем его авторов.</p>
        ${a('#catalog','Посмотреть переводы','pad')}
      </section>
      <section class="panel section-call">
        ${icon('chat')}<div><h2>Хочешь помочь с переводом?</h2>
        <p>Напиши в чат, чем хочешь помочь: переводом, работой с графикой, озвучкой или проверкой игры.</p></div>
        ${a(SOCIALS.chat,'Написать в Telegram','telegram','btn primary')}
      </section>`;
  }

  function renderSupport() {
    const channels = [
      ['telegram','Чат в Telegram','Поможем с установкой и посмотрим, что пошло не так.',SOCIALS.chat,'Открыть чат'],
      ['discord','Discord','Обсуди русификатор с сообществом или задай вопрос.',SOCIALS.discord,'Открыть Discord'],
      ['boosty','Boosty','Публикации русификаторов, инструкции и комментарии к релизам.',SOCIALS.boosty,'Открыть Boosty'],
      ['pad','Предложить игру','Есть игра, которую хочется увидеть на русском? Оставь заявку на перевод.',SOCIALS.request,'Оставить заявку'],
      ['bell','Новости в Telegram','Анонсы переводов и обновлений.',SOCIALS.channel,'Читать новости'],
      ['youtube','YouTube','Видео RTLC TEAM.',SOCIALS.youtube,'Открыть YouTube'],
    ];
    return header('Связь с командой','Поддержка','Перевод не запускается, текст не помещается на экране или осталась английская строка? Напиши нам, где это случилось.','heart',
      a(SOCIALS.chat,'Сообщить в Telegram','telegram','btn primary')) +
      `<section id="help-install" tabindex="-1" class="panel section-guide"><h2>${icon('book')}Как установить русификатор</h2>
        <ol><li>Найдите игру в каталоге и откройте карточку перевода.</li>
        <li>Сверьте магазин и версию игры с указанной совместимостью. Если данных нет, уточните их в чате команды.</li>
        <li>Скачайте архив по ссылке в карточке и следуйте инструкции именно этого выпуска: способ установки зависит от игры.</li></ol>
        ${a('#catalog','Открыть каталог','right')}
      </section>
      <section id="help-report" tabindex="-1" class="panel section-guide"><h2>${icon('check')}Что приложить к сообщению</h2>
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
      team: () => renderTeam(Array.isArray(data.team) ? data.team : PEOPLE, projects),
      support: renderSupport,
    };
    return Object.hasOwn(contents,page) ? `<div class="section-view section-view-${page}">${contents[page]()}</div>` : '';
  };
})();
