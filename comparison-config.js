/* Paths are relative to this file, including on nested Pages routes. */
(() => {
  'use strict';
  const base = document.currentScript.src;
  const asset = name => new URL('./assets/comparisons/' + name, base).href;

  window.RTLC_COMPARISON = {
    game: 'Homebody',
    title: {ru: 'Логотип главного меню', en: 'The main menu logo'},
    note: {
      ru: 'В «Домоседке» мы сохранили неровные края букв и деталь оригинала: вторая «О» выглядит как белый диск.',
      en: 'The Cyrillic lettering keeps the uneven edges of the original. Look for its signature detail: the second O is a solid white disc.'
    },
    before: {
      src: asset('homebody-menu-en.webp'), width: 1380, height: 305,
      alt: {ru: 'Оригинальный логотип Homebody', en: 'Original logo reading Homebody'}
    },
    after: {
      src: asset('homebody-menu-ru.webp'), width: 1380, height: 305,
      alt: {ru: 'Русский логотип «Домоседка»', en: 'Localized logo reading Домоседка in Cyrillic'}
    }
  };
})();