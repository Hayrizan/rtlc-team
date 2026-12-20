(() => {
  'use strict';
  const mount = document.getElementById('release-comparison');
  const sample = window.RTLC_COMPARISON;
  if (!mount || !sample) return;

  const lang = document.documentElement.lang.split('-')[0] === 'en' ? 'en' : 'ru';
  const ui = lang === 'ru'
    ? {heading: 'До и после', group: 'Версия изображения', before: 'До', after: 'После', original: 'Оригинал', localized: 'Перевод RTLC'}
    : {heading: 'Before and after', group: 'Image version', before: 'Before', after: 'After', original: 'Original', localized: 'RTLC translation'};

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  const card = element('section', 'cmp-card');
  const copy = element('div', 'cmp-copy');
  const kicker = element('p', 'cmp-kicker', ui.heading);
  const title = element('h2', 'cmp-title', sample.title[lang]);
  title.id = 'cmp-title';
  card.setAttribute('aria-labelledby', title.id);
  copy.append(kicker, title, element('p', 'cmp-note', sample.note[lang]));
  const figure = element('figure', 'cmp-figure');
  const screen = element('div', 'cmp-screen');
  screen.id = 'cmp-screen';
  const caption = element('figcaption', 'cmp-caption');
  caption.append(element('strong', 'cmp-game', sample.game));
  const controls = element('fieldset', 'cmp-controls');
  controls.append(element('legend', 'cmp-sr', ui.group));
  const images = {};

  for (const [key, side] of [['before', ui.original], ['after', ui.localized]]) {
    const asset = sample[key], img = new Image(asset.width, asset.height);
    img.alt = asset.alt[lang]; img.loading = 'lazy'; img.decoding = 'async';
    img.hidden = key !== 'after'; img.src = asset.src;
    images[key] = img; screen.append(img);

    const label = element('label', 'cmp-option');
    const radio = element('input');
    radio.type = 'radio'; radio.name = 'rtlc-comparison-side'; radio.value = key;
    radio.checked = key === 'after';
    radio.setAttribute('aria-controls', screen.id);
    const text = element('span', '', ui[key]);
    text.append(element('span', 'cmp-sr', ': ' + side));
    radio.addEventListener('change', () => {
      if (radio.checked) for (const [id, image] of Object.entries(images)) image.hidden = id !== key;
    });
    label.append(radio, text); controls.append(label);
  }

  caption.append(controls); figure.append(screen, caption);
  card.append(copy, figure); mount.replaceChildren(card);
})();