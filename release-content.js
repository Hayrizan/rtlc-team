(() => {
  'use strict';
  const categories=Object.freeze(['Текст','Текстуры','Бесплатные','Эксклюзив','Демо','Озвучка']);
  const list=x=>Array.isArray(x)?x.filter(t=>typeof t==='string'):typeof x==='string'?[x]:[];
  const normal=x=>String(x??'').trim().toLocaleLowerCase('ru').replace(/ё/g,'е');
  const boostyNames=new Map([
    ['текст','Текст'],['текстуры','Текстуры'],['бесплатный','Бесплатные'],
    ['бесплатно','Бесплатные'],['бесплатные','Бесплатные'],['эксклюзив','Эксклюзив'],
    ['эксклюзивный','Эксклюзив'],['демо','Демо'],['озвучка','Озвучка'],
  ]);
  function classify(p) {
    const labels=new Set([...list(p.boostyTags),...list(p.tags),...list(p.categories)]
      .map(t=>boostyNames.get(normal(t))).filter(Boolean));
    const format=normal(p.type), access=normal(p.access);
    if(!Array.isArray(p.boostyTags)||!p.boostyTags.length){
      if(/текст(?!ур)|локализац/.test(format) || (format==='русификатор'&&!labels.has('Озвучка')&&!labels.has('Текстуры'))) labels.add('Текст');
      if(/текстур|график/.test(format)) labels.add('Текстуры');
      if(/озвуч|дубляж/.test(format)) labels.add('Озвучка');
    }
    if(/бесплатн/.test(access)) labels.add('Бесплатные');
    if(/эксклюзив/.test(access)) labels.add('Эксклюзив');
    if(/(?:^|[-_])demo(?:$|[-_])/.test(p.id??'')||/(?:^|\W)demo(?:$|\W)|демо-верси|\(демо\)/i.test(p.title??'')) labels.add('Демо');
    return categories.filter(c=>labels.has(c));
  }
  window.RTLC_RELEASES={categories,classify};
})();
