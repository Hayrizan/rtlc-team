(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene=$('scene'), quality=$('quality'), root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-width: 959px)');
  const connection=navigator.connection;
  const sounds=window.RTLC_SOUND;
  const read=(name,fallback)=>{try{return localStorage.getItem(name) ?? fallback;} catch {return fallback;}};
  const save=(name,value)=>{try{localStorage.setItem(name,value);}catch{}};
  const levels = {off:'Эффекты отключены',low:'Низкое качество',medium:'Среднее качество',high:'Высокое качество'};
  const previous = read('rtlc.effects.v2','auto');
  quality.value=Object.hasOwn(levels,previous) ? previous : 'auto';
  function automaticQuality(){
    if (reduced.matches || connection?.saveData) return 'off';
    const weak = [navigator.hardwareConcurrency,navigator.deviceMemory].some(n=>n>0 && n<=4);
    return weak?'low':compact.matches?'medium':'high';
  }
  function setQuality(){
    const chosen=reduced.matches?'off':quality.value==='auto'?automaticQuality():quality.value;
    if(root.dataset.quality!==chosen) root.dataset.quality=chosen;
    $('qualityHint').textContent=reduced.matches?'В системе включено уменьшение движения.':quality.value==='auto'?'Сейчас: '+levels[chosen].toLowerCase()+'.':'';
    $('qualityHint').hidden=!$('qualityHint').textContent;
    if(chosen==='low'||chosen==='off'){scene.style.removeProperty('--px');scene.style.removeProperty('--py');}
    checkPause();
  }
  let visible=true;
  function checkPause(){
    scene.classList.toggle('paused',document.hidden || !visible || $('home').hidden || root.dataset.quality==='off' || Boolean(document.querySelector('dialog[open]')));
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;checkPause();}).observe(scene);
  }
  document.addEventListener('rtlc-view',checkPause);
  document.addEventListener('visibilitychange',checkPause);
  document.addEventListener('toggle',checkPause,true);
  for (const query of [reduced,compact]) {
    if (query.addEventListener) query.addEventListener('change',setQuality);
    else query.addListener(setQuality);
  }
  connection?.addEventListener?.('change',setQuality);
  quality.addEventListener('change',()=>{save('rtlc.effects.v2',quality.value);setQuality();});
  setQuality();
  let toastTimer;
  function toast(message){
    clearTimeout(toastTimer);
    $('toast').hidden=false;
    $('toast').textContent=message;
    toastTimer=setTimeout(()=>{$('toast').hidden=true;},3900);
  }
  $('volume').value=read('rtlc-sound-volume-v1','30');
  $('volumeValue').textContent=$('volume').value+'%';
  $('volume').addEventListener('input',()=>{
    const v=$('volume').value;
    $('volumeValue').textContent=v+'%';
    sounds?.setVolume(v);
  });
  document.addEventListener('rtlc-sound',e=>{
    const active=Boolean(e.detail);
    $('soundLabel').textContent=active?'включён':'выключен';
    const action=active?'Выключить лоуфай':'Включить лоуфай';
    $('phones').dataset.tip=action;
    $('phones').setAttribute('aria-label',action);
    $('phones').setAttribute('aria-pressed',String(active));
    $('sound').setAttribute('aria-pressed',String(active));
    $('settingsButton').classList.toggle('playing',active);
  });
  for (const id of ['phones','sound']) $(id).addEventListener('click',async ()=>{
    const previous=sounds?.enabled;
    const active=await sounds?.toggle();
    if(!previous && !active)toast('Не удалось воспроизвести музыку. Попробуйте ещё раз.');
    else if(id==='phones') toast(active?'Играет Night Shift. Громкость можно изменить в настройках.':'Лоуфай выключен.');
  });
  const canvas=$('rain').parentElement;
  for(const [x,y] of [[4,68],[8,68],[12,70],[36,64],[41,84],[52,66],[64,39],[84,84],[90,69],[96,53]]){
    const light=document.createElement('span');
    light.className='city-light';
    light.style.cssText=`left:${x}%;top:${y}%;animation-delay:-${Math.random()*15}s;animation-duration:${10+Math.random()*14}s`;
    canvas.prepend(light);
  }
  for(let n=0;n<19;n++){
    const dot=document.createElement('i');
    dot.style.cssText=`left:${2+Math.random()*96}%;top:${25+Math.random()*70}%;animation-delay:-${Math.random()*9}s;animation-duration:${6+Math.random()*10}s`;
    $('motes').append(dot);
  }
  const lines=['Привет, мир!','Готовим субтитры','Найден кот!','Проверяем «ё»…','RTLC://русификатор'];
  scene.addEventListener('animationiteration',e=>{
    if(e.animationName==='crtText' && !scene.classList.contains('paused'))$('crtMessage').textContent=lines[Math.floor(Math.random()*lines.length)];
  });
  const facts=[
    'Мяу! На стопке книг можно выбрать направление перевода.',
    'Голос героя и текст субтитров иногда переводят по-разному, чтобы фраза совпала с движением губ.',
    'Русское «Сохранить» длиннее английского «Save». Иногда для перевода приходится перерисовывать кнопки.',
    'В русском языке нужны три формы числа: 1 ключ, 2 ключа, 5 ключей.',
    'Слова на стенах и упаковках часто спрятаны в текстурах, а не в файлах с текстом.',
    'Для хорошего перевода «Выход» надо понять, что перед нами: дверь или кнопка выхода из игры.'
  ];
  let taps=0,lastTap=0,lastFact=0;
  function pet(el){
    sounds?.fx('meow');
    el.classList.remove('pet');void el.offsetWidth;el.classList.add('pet');
    setTimeout(()=>el.classList.remove('pet'),670);
    const now=performance.now();
    taps=(now-lastTap < 3200)?taps+1:1;
    lastTap=now;
    if(taps>=3){
      taps=0;
      $('toast').hidden=true;
      window.RTLC_TERMINAL?.open(el);
      return;
    }
    const next=(lastFact+1+Math.floor(Math.random()*(facts.length-1)))%facts.length;
    lastFact=next;
    toast(taps===2?'Мур… ещё одно нажатие, и я покажу тебе секрет.':el===$('windowCat')?'Мур-р-р! Кот одобряет перевод.':facts[next]);
  }
  ['kitty','windowCat'].forEach(id=>$(id).addEventListener('click',()=>pet($(id))));
  let pointerFrame=0;
  const stage=scene.parentElement;
  stage.addEventListener('pointermove',ev=>{
    if(ev.pointerType!=='mouse' || pointerFrame || scene.classList.contains('paused'))return;
    pointerFrame=requestAnimationFrame(()=>{
      pointerFrame=0;
      if(scene.classList.contains('paused'))return;
      const rect=scene.getBoundingClientRect();
      if(!rect.width || !rect.height)return;
      const x=(ev.clientX-rect.left)/rect.width-.5, y=(ev.clientY-rect.top)/rect.height-.5;
      if(root.dataset.quality!=='low'){
        scene.style.setProperty('--px',(x*11).toFixed(2)+'px');
        scene.style.setProperty('--py',(y*8).toFixed(2)+'px');
      }
      const cat=$('windowCat'), b=cat.getBoundingClientRect();
      cat.classList.toggle('near',Math.hypot(ev.clientX-b.left-b.width*.58,ev.clientY-b.top-b.height*.37)<b.width*1.35);
    });
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{$('windowCat').classList.remove('near');});
  scene.querySelectorAll('[data-go]').forEach(obj=>obj.addEventListener('click',()=>{
    const page=obj.dataset.go;
    if(obj.id==='crt' && root.dataset.quality!=='off'){
      obj.classList.add('start');
      const before=location.hash;
      setTimeout(()=>{obj.classList.remove('start');if(location.hash===before)location.hash=page;},305);
    }else location.hash=page;
  }));
  $('books').addEventListener('click',e=>{
    const b=e.target.closest('.book');
    if(!b || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || root.dataset.quality==='off')return;
    e.preventDefault();
    b.classList.add('chosen');
    const before=location.hash;
    setTimeout(()=>{b.classList.remove('chosen');if(location.hash===before)location.hash=b.hash;},155);
  });
})();
