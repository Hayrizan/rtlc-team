/* Isolated from the app router: recovery links must work from any missing URL. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const languages = byId('error-languages');
  if (!languages) return;
  const key = 'rtlc.ui.language';
  const copy = {
    ru: {
      caption:'Ночная мастерская / терминал', title:'Страница не найдена',
      status:'Файл удалён или переехал в другой сектор.', catalog:'К русификаторам',
      home:'На главную', nav:'Куда перейти', brand:'RTLC TEAM: на главную', languages:'Язык сайта',
      description:'Этот адрес недоступен. Перейдите в каталог русификаторов RTLC TEAM.'
    },
    en: {
      caption:'Night workshop / terminal', title:'Page not found',
      status:'This file was removed or moved to another sector.', catalog:'Browse localizations',
      home:'Back to home', nav:'Where to go next', brand:'RTLC TEAM home', languages:'Site language',
      description:'This address is unavailable. Browse Russian game translations from RTLC TEAM.'
    }
  };
  const supported = lang => lang === 'ru' || lang === 'en';
  const url = new URL(location.href);
  const explicit = url.searchParams.get('lang');
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  function setLanguage(lang, remember) {
    const t = copy[lang];
    document.documentElement.lang = lang;
    document.title = t.title + ' · RTLC TEAM';
    for (const id of ['caption','title','status','catalog','home']) byId('error-'+id).textContent=t[id];
    byId('error-brand').setAttribute('aria-label',t.brand);
    byId('error-nav').setAttribute('aria-label',t.nav);
    languages.setAttribute('aria-label',t.languages);
    for(const b of languages.querySelectorAll('button[data-lang]')) b.setAttribute('aria-pressed',String(b.dataset.lang===lang));
    document.querySelector('meta[name="description"]').content=t.description;
    document.querySelector('meta[property="og:title"]').content=document.title;
    document.querySelector('meta[property="og:description"]').content=t.description;
    document.querySelector('meta[property="og:locale"]').content=lang==='en'?'en_US':'ru_RU';
    for(const [id,path] of [['error-catalog','catalog/'],['error-home','./'],['error-brand','./']]){
      const target = new URL(path,document.baseURI);
      if(lang==='en'||remember) target.searchParams.set('lang',lang);
      byId(id).href=target.href;
    }
    if(remember) try {localStorage.setItem(key,lang);} catch {}
  }
  setLanguage(supported(explicit)?explicit:supported(saved)?saved:'ru',supported(explicit));
  languages.addEventListener('click',event=>{
    const button=event.target.closest('button[data-lang]');
    if(!button || !supported(button.dataset.lang)) return;
    const lang=button.dataset.lang;
    setLanguage(lang,true);
    const current=new URL(location.href);
    current.searchParams.set('lang',lang);
    try {history.replaceState(history.state,'',current);} catch {}
  });
  languages.hidden=false;
  languages.dataset.ready='true';
})();
