(() => {
  'use strict';
  const canvas = document.getElementById('rain');
  const scene = canvas?.closest('.scene');
  if (!canvas || !scene) return;
  const ctx = canvas.getContext('2d',{alpha:true});
  if (!ctx) return;
  const root = document.documentElement;
  const configs = {
    high: {fps:60,dpr:2,density:980,min:30,max:124,glass:11},
    medium: {fps:30,dpr:1.55,density:1460,min:20,max:75,glass:7},
    low: {fps:20,dpr:1.1,density:2440,min:12,max:41,glass:4},
  };
  const rain = [], glass = [];
  let quality, cfg, w = 0, h = 0, dpr = 0, inView = true, frame = 0, timer = 0, last = null, target = 0, cleared = true;
  const between = (min,max) => min + Math.random()*(max-min);
  const wrapX = x => x > w+24 ? -24 : x < -24 ? w+24 : x;
  const configuredQuality = () => Object.prototype.hasOwnProperty.call(configs,root.dataset.quality) ? root.dataset.quality : root.dataset.quality === 'off' ? 'off' : 'medium';
  function drop(d={}, spread=false) {
    d.x = between(-18,w+18);
    d.y = spread ? between(-30,h+20) : between(-75,-12);
    d.length = between(10,30);
    d.speed = between(245,600);
    d.wind = between(24,68);
    d.tint = Math.floor(between(0,4));
    return d;
  }
  function wet(d={}, spread=false) {
    d.x = between(3,Math.max(4,w-3));
    d.y = spread ? between(3,Math.max(4,h-1)) : between(-35,-5);
    d.v = between(6,23);
    d.radius = between(.75,1.8);
    d.phase = between(0,Math.PI*2);
    d.trail = between(2,9);
    return d;
  }
  function resize(force=false) {
    if (!cfg) return false;
    const rect = canvas.getBoundingClientRect();
    const ww = rect.width, hh = rect.height;
    const pixelRatio = Math.min(window.devicePixelRatio || 1,cfg.dpr);
    if (!force && Math.abs(ww-w)<.1 && Math.abs(hh-h)<.1 && pixelRatio===dpr) return false;
    w = ww; h = hh; dpr = pixelRatio;
    canvas.width = Math.max(1,Math.round(w*dpr));
    canvas.height = Math.max(1,Math.round(h*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.lineCap = 'round';
    const n = Math.round(Math.max(cfg.min,Math.min(cfg.max,w*h/cfg.density)));
    rain.length=0; glass.length=0;
    for (let i=0;i<n;i++) rain.push(drop({},true));
    for (let i=0;i<cfg.glass;i++) glass.push(wet({},true));
    cleared=true;
    return true;
  }
  function draw(dt) {
    ctx.clearRect(0,0,w,h);
    cleared = false;
    for (const p of rain) {
      p.x = wrapX(p.x+p.wind*dt);
      p.y += p.speed*dt;
      if (p.y > h+34) drop(p);
    }
    const colors = ['rgba(142,203,255,.25)','rgba(211,228,255,.24)','rgba(118,227,253,.28)','rgba(226,162,242,.21)'];
    for (let i=0;i<colors.length;i++) {
      ctx.beginPath();
      for (const p of rain) {
        if (p.tint!==i) continue;
        ctx.moveTo(p.x,p.y);
        ctx.lineTo(p.x-p.length*p.wind/p.speed,p.y-p.length);
      }
      ctx.lineWidth=i===2?.82:.61;
      ctx.strokeStyle=colors[i];
      ctx.stroke();
    }
    for (const p of glass) {
      p.phase += dt*1.65;
      p.x += Math.sin(p.phase)*dt*1.1;
      p.y += p.v*(.8+Math.sin(p.phase)*.18)*dt;
      if (p.y > h+p.trail+5) wet(p);
    }
    ctx.lineWidth=.85;
    ctx.strokeStyle='rgba(190,221,255,.145)';
    ctx.beginPath();
    for (const p of glass) {
      ctx.moveTo(p.x,p.y-p.trail);
      ctx.quadraticCurveTo(p.x+.32,p.y-p.trail*.45,p.x,p.y);
    }
    ctx.stroke();
    ctx.fillStyle='rgba(167,211,255,.24)';
    ctx.beginPath();
    for (const p of glass) {
      ctx.moveTo(p.x+p.radius,p.y);
      ctx.ellipse(p.x,p.y,p.radius,p.radius*1.5,.04,0,2*Math.PI);
    }
    ctx.fill();
    ctx.fillStyle='rgba(223,239,255,.4)';
    ctx.beginPath();
    for (const p of glass) {
      ctx.moveTo(p.x-.19,p.y-p.radius*.52);
      ctx.ellipse(p.x-.43,p.y-p.radius*.52,.24,.46,.12,0,2*Math.PI);
    }
    ctx.fill();
  }
  function active() {
    return Boolean(cfg && inView && !document.hidden && !scene.classList.contains('paused') && w>0 && h>0);
  }
  function animate(now) {
    frame = 0;
    if (!active()) return;
    if (last===null || now+.8>=target) {
      draw(last===null ? 0 : Math.min(.09,(now-last)/1000));
      if (last===null || now-target > 1000/cfg.fps) target=now;
      last=now;
      target+=1000/cfg.fps;
    }
    if(cfg.fps===60) frame=requestAnimationFrame(animate);
    else {
      // Lower tiers do not wake the canvas on every display refresh.
      timer=setTimeout(()=>{
        timer=0;
        if(active()) frame=requestAnimationFrame(animate);
      },Math.max(0,target-performance.now()-4));
    }
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    if (timer) clearTimeout(timer);
    frame = 0; timer = 0; last = null; target = 0;
  }
  function sync() {
    const next = configuredQuality(), changed = next!==quality;
    if (changed) {
      quality=next;
      cfg=configs[quality];
      stop();
    }
    if (!cfg) {
      stop();
      if (!cleared) { ctx.clearRect(0,0,w,h); cleared=true; }
      return;
    }
    resize(changed);
    if (active()) {
      if (!frame && !timer) frame=requestAnimationFrame(animate);
    } else stop();
  }
  if ('ResizeObserver' in window) new ResizeObserver(sync).observe(canvas);
  window.addEventListener('resize',sync,{passive:true});
  document.addEventListener('visibilitychange',sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      inView = entries[0]?.isIntersecting ?? true;
      sync();
    }).observe(canvas);
  }
  const mutations = new MutationObserver(sync);
  mutations.observe(root,{attributes:true,attributeFilter:['data-quality']});
  mutations.observe(scene,{attributes:true,attributeFilter:['class']});
  sync();
})();
