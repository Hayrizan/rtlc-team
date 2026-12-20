(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function url(value) {
    if (typeof value !== 'string' || /[\s\x00-\x1f\x7f\\]/.test(value)) return '';
    if (/^https?:\/\//i.test(value)) {
      try { const u = new URL(value); return u.hostname && !u.username && !u.password ? value : ''; }
      catch { return ''; }
    }
    return /^(?:\.{1,2}\/|\/(?!\/)|[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\/|[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\.[a-z0-9]+(?:[?#]|$))/iu.test(value) ? value : '';
  }
  const texts = value => (Array.isArray(value) ? value : typeof value === 'string' ? value.split(/\r?\n/) : []).filter(v=>typeof v==='string' && v.trim());
  const icon = name => window.rtlcIcon?.(name) || '';
  const link = (href,label,classes='',symbol='') => href ? `<a${classes ? ` class="${classes}"` : ''} href="${esc(href)}">${symbol ? icon(symbol) : ''}${esc(label)}</a>` : '';
  const heading = (title,symbol) => `<h2>${icon(symbol)}${esc(title)}</h2>`;
  const panel = (title,symbol,content,classes='') => content ? `<section class="panel detail-section ${classes}">${heading(title,symbol)}${content}</section>` : '';
  const list = (items, tag='ul') => items.length ? `<${tag}>${items.map(item=>`<li>${esc(item)}</li>`).join('')}</${tag}>` : '';
  const date = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
    const d = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(+d) && d.toISOString().slice(0,10)===value
      ? `<time datetime="${value}">${new Intl.DateTimeFormat(window.RTLC_I18N?.en ? 'en-GB' : 'ru-RU',{dateStyle:'long',timeZone:'UTC'}).format(d)}</time>` : '';
  };
  const cell = (label,value,escaped=false) => value ? `<div><dt>${esc(label)}</dt><dd>${escaped ? value : esc(value)}</dd></div>` : '';
  const questions = entries => entries.map(([question,answer]) => `<details class="detail-question"><summary>${esc(question)}</summary>${answer}</details>`).join('');

  window.RTLC_DETAIL = (p, backLink='#catalog') => {
    if (!p || typeof p !== 'object') return '';
    p=window.RTLC_I18N?.project(p) || p;
    const back = /^#(?:catalog|projects)(?:\?.*)?$/.test(backLink) ? backLink : '#catalog';
    const title = p.title || p.ru || 'Карточка проекта';
    const translated = !window.RTLC_I18N?.en && p.ru && p.ru !== title ? p.ru : '';
    const image = url(p.image), steam = url(p.steam), boosty = url(p.boosty), paid = url(p.paidUrl), free = url(p.download);
    const support = 'https://t.me/RTLC_Team';
    const source = url(p.source);
    const fileVersion = p.version;
    const underworld = p.id === 'ultima-underworld' || p.id === 'ultima-underworld-ii';
    const legacy = underworld || /\bold-games\.ru\b/i.test([p.summary,p.notes].filter(Boolean).join(' '));
    const oldGames = url(p.oldGamesUrl) || (legacy ? 'https://www.old-games.ru/' : '');
    const uniqueTags = [...new Set([...texts(p.categories),...texts(p.tags)])];
    const tags = uniqueTags.length ? `<ul class="detail-tags" aria-label="Категории и теги">${uniqueTags.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>` : '';
    const primary = link(free,'Скачать бесплатно','btn primary','download') ||
      link(boosty, paid && boosty === paid ? 'Платная версия' : 'Публикация на Boosty','btn primary','boosty') ||
      link(paid,'Платная версия','btn primary','external');
    const actions = primary + (free && boosty && paid !== boosty ? link(boosty,'Публикация на Boosty','btn secondary','boosty') : '') +
      (paid && paid !== free && (paid !== boosty || free) && (free || boosty) ? link(paid,'Платная версия','btn secondary','external') : '') +
      link(steam,'Игра в Steam','btn secondary','steam');
    const install = list(texts(p.install),'ol') + (underworld ? `<p>${link('https://github.com/PQMarine/UnderworldRevisited','Underworld Revisited на GitHub','','external')}</p>` : '');
    const history = list(texts(p.changelog));
    const credits = list(texts(p.credits)) + (oldGames ? `<p>${link(oldGames,'Оригинальный перевод и обновления на Old-Games.RU','','external')}</p>` : '');
    const info = cell('Версия перевода',fileVersion) + cell('Дата',date(p.date),true) + cell('Версия игры',p.gameVersion) +
      cell('Жанр',p.genre) + cell('Состав',p.type) + cell('Доступ',p.access);
    const progress = Object.entries(p.progress && typeof p.progress==='object' && !Array.isArray(p.progress) ? p.progress : {})
      .filter(([name,pct])=>name.trim() && Number.isInteger(pct) && pct>=0 && pct<=100)
      .map(([name,pct])=>`<div class="detail-progress"><span>${esc(name)}</span><b>${pct}%</b><progress aria-label="${esc(name)}" value="${pct}" max="100">${pct}%</progress></div>`).join('');
    const galleryItems = (Array.isArray(p.screenshots) ? p.screenshots : typeof p.screenshots === 'string' ? p.screenshots.split(/\r?\n/) : [])
      .map((raw,i)=>({src:url(raw),i})).filter(x=>x.src);
    const gallery = galleryItems.length ? `<div class="detail-gallery">${galleryItems.map(({src,i})=>`<button type="button" class="detail-thumb" data-slide="${i}" aria-label="Открыть скриншот ${i+1}"><img src="${esc(src)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>` : '';
    const compatibility = (p.compatible ? `<p>${esc(p.compatible)}</p>` : '') +
      (steam ? `<p>${link(steam,'Системные требования игры в Steam','','steam')}</p>` : '');
    const qa = questions([
      ...(p.compatible || p.gameVersion ? [['С какими версиями игры работает перевод?',(p.gameVersion ? `<p>Версия игры: ${esc(p.gameVersion)}.</p>` : '') + (p.compatible ? `<p>${esc(p.compatible)}</p>` : '')]] : []),
      ['Куда сообщить об ошибке?',`<p>Укажите версии игры и перевода, опишите, где возникла ошибка, и приложите скриншот, если можете.</p><p>${link(support,'Сообщить в Telegram','','telegram')}</p>`],
    ]);
    const gameCopy = texts(p.gameDescription).map(t=>`<p class="detail-copy">${esc(t)}</p>`).join('');
    const gameLink = link(steam || url(p.officialUrl),'Страница игры','','external');
    const aboutGame = gameCopy + (gameLink ? `<p>${gameLink}</p>` : '') || '<p>Описание игры ещё не добавлено.</p>';
    const translationCopy = texts(p.summary).map(t=>`<p class="detail-copy">${esc(t)}</p>`).join('');
    const installation = install ? `<h3>Установка</h3>${install}` :
      boosty ? `<p>${link(boosty,'Инструкция в публикации на Boosty','','boosty')}</p>` : '';
    const screenshotsLink = boosty && galleryItems.length<4
      ? `<p>${link(boosty,'Открыть публикацию со скриншотами на Boosty','','boosty')}</p>` : '';
    const trustedPost = (src) => {
      try {
        const original = new URL(boosty);
        const comment = new URL(src);
        return comment.origin==='https://boosty.to' && comment.pathname===original.pathname && /^\d+$/.test(comment.searchParams.get('comment')||'') ? comment.href : '';
      } catch { return ''; }
    };
    const reviewTranslations = new Map([
      ['Великолепный русифактор, играю с удовольствием! А текстуры вообще отвал бошки, моё почтение','Fantastic translation. I’m really enjoying the game! And the textures just blew me away. Hats off to you.'],
      ['у вас очень хорошо получается! Продолжайте, ваша работа очень ценится!','You’re doing a great job! Keep it up, your work is really appreciated!'],
      ['Спасибо огромное!!! Все работает)))','Thank you so much!!! Everything works :)'],
      ['спасибо за русификатор по fallen aces. […]','Thanks for the Russian patch for Fallen Aces. […]'],
      ['Респект ребята, спасибо','Respect, guys. Thank you.']
    ]);
    const reviews = (Array.isArray(p.reviews) ? p.reviews : []).slice(0,4).flatMap(r => {
      if(typeof r?.name!=='string' || typeof r?.text!=='string' || !r.name.trim() || !r.text.trim())return [];
      const original=trustedPost(r.url);
      const translatedReview=window.RTLC_I18N?.en && reviewTranslations.get(r.text);
      const reviewBody=translatedReview ? '<blockquote><p>'+esc(translatedReview)+'</p></blockquote><details class="detail-question"><summary>Original review in Russian</summary><p lang="ru">'+esc(r.text)+'</p></details>' : '<blockquote lang="ru"><p>'+esc(r.text)+'</p></blockquote>';
      return original ? [`<figure class="detail-review">${reviewBody}<figcaption><b>${esc(r.name)}</b>${link(original,'Комментарий на Boosty','','boosty')}</figcaption></figure>`] : [];
    }).join('');
    const main = panel('Об игре','info',aboutGame) +
      panel('О переводе и установка','download',translationCopy+installation||'<p>Перевод в работе. Инструкция появится после выхода.</p>') +
      panel('Скриншоты','pad',gallery+screenshotsLink) +
      panel('Отзывы к переводу','chat',reviews ? '<div class="detail-reviews">'+reviews+'</div>' : '') +
      panel('История изменений','clock',history) + panel('Авторы','team',credits);
    const side = panel('Сведения','layers',info ? `<dl class="detail-facts">${info}</dl>` : '') +
      panel('Готовность','check',progress) + panel('Совместимость','pad',compatibility) +
      panel('Примечания','book',p.notes ? `<p class="detail-copy">${esc(p.notes)}</p>` : '') +
      panel('Вопросы и помощь','chat',qa);
    return `<article class="detail-view">
      <nav class="detail-breadcrumb" aria-label="Обратная навигация">${link(back,back.startsWith('#projects')?'К проектам':'К каталогу','','arrow')}</nav>
      <header class="detail-hero${image ? ' detail-hero-art' : ''}">
        ${image ? `<img class="detail-backdrop" src="${esc(image)}" alt="" fetchpriority="high"><img class="detail-cover" src="${esc(image)}" alt="" decoding="async">` : ''}
        <div class="detail-lead">
          <div class="detail-kicker">RTLC TEAM <span aria-hidden="true">/</span> ${esc(p.type || 'Проект')}</div>
          <h1>${esc(title)}</h1>${translated ? `<p class="detail-translated">${esc(translated)}</p>` : ''}
          ${tags}${actions ? `<div class="actions detail-actions">${actions}</div>` : ''}
        </div>
      </header>
      <div class="detail-grid${main ? '' : ' detail-grid-solo'}">${main ? `<div class="detail-column">${main}</div>` : ''}<div class="detail-column">${side}</div></div>
      ${source && source !== boosty && source !== steam ? `<p class="detail-origin">${link(source,'Источник сведений','','external')}</p>` : ''}
    </article>`;
  };
})();
