(() => {
  'use strict';
  // Saved drafts use these Russian identifiers regardless of the reader's interface language.
  const features = Object.freeze(['Текст','Текстуры','Шрифты','Озвучка','Живая озвучка']);
  const english = Object.freeze(['Text','Textures','Fonts','Voice-over','Human voice-over']);
  function resource(value) {
    if (typeof value !== 'string' || /[\s\x00-\x1f\x7f\\]/.test(value)) return '';
    if (/^https?:\/\//i.test(value)) {
      try { const u=new URL(value); return u.hostname && !u.username && !u.password ? value : ''; }
      catch { return ''; }
    }
    return /^(?:\.{1,2}\/|\/(?!\/)|[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\/|[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\.[a-z0-9]+(?:[?#]|$)|[?#])/iu.test(value) ? value : '';
  }
  // Older drafts may qualify a voice-over tag by its production method.
  function normalizeFeature(value) {
    return typeof value==='string' && /^[а-яё]+озвучка$/iu.test(value) ? 'Озвучка' : value;
  }
  function validFeatures(value) {
    return Array.isArray(value) && value.every(x=>features.includes(x)) && new Set(value).size===value.length;
  }
  function active(p) {
    const saved=Array.isArray(p?.features)?p.features.map(normalizeFeature):[];
    return features.filter(x=>saved.includes(x));
  }
  function label(value,en) { return en ? english[features.indexOf(value)] : value; }
  function links(p) {
    return {install:resource(p?.installUrl) || '#support?topic=install', report:resource(p?.reportBugUrl) || 'https://t.me/RTLC_Team'};
  }
  window.RTLC_RELEASE_SCHEMA=Object.freeze({features,validFeatures,normalizeFeature,active,label,resource,links});
})();
