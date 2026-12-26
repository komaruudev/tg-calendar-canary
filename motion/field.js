(() => {
  'use strict';
  const fields = new Map();
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => preference.matches ||
    document.documentElement.matches('.reduce-motion, .admin-app-reduce-motion');
  let timer = 0, last = 0;

  // Project a folded sheet. All contours share one moving surface and one clock.
  function draw(canvas, phase) {
    const {clientWidth:w,clientHeight:h} = canvas;
    if (!w || !h) return;
    const c = canvas.getContext('2d');
    if (!c) return;
    const ratio = Math.min(1.75, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
    }
    c.setTransform(ratio,0,0,ratio,0,0);
    c.clearRect(0,0,w,h);
    const splash = canvas.dataset.contours === 'splash';
    const count = splash ? 100 : 64;
    const scale = Math.min(500, h);
    const drift = Math.sin(phase)*.07;
    const sheen = c.createLinearGradient(0,0,w,h*.2);
    for(const [x,a] of [[0,.08],[.34,.16],[.52,.08],[.76,.22],[1,.09]]) {
      sheen.addColorStop(x,'rgba(255,255,255,'+a+')');
    }
    c.strokeStyle = sheen;
    c.lineWidth = .85;
    for(let i=0;i<count;i++) {
      const t = i/(count-1)-.5;
      c.beginPath();
      for(let x=-4;x<=w+7;x+=5) {
        const u=x/w;
        const fold = u-.55+drift+t*.45;
        const wave = Math.sin(5.8*fold+phase*.28)*.24 +
          Math.cos(9*fold-phase*.48+t*2)*.12;
        const taper = .13 + .91*(1-Math.exp(-11*fold*fold));
        const y = h*(splash?.46:.49)+wave*scale + t*h*1.65*taper;
        c.lineTo(x,y);
      }
      c.stroke();
    }
  }

  function tick(now) {
    timer=0;
    if(document.hidden) return;
    let active=false;
    for(const [canvas,visible] of fields) if(visible) {
      if(now-last>48 || !last) draw(canvas,still()?0:now/5100);
      active=true;
    }
    if(now-last>48) last=now;
    if(active && !still()) timer=requestAnimationFrame(tick);
  }
  function wake() {
    last=0;
    if(!timer) timer=requestAnimationFrame(tick);
  }
  const visibility=new IntersectionObserver(entries=>{
    for(const entry of entries) if(fields.has(entry.target)) fields.set(entry.target,entry.isIntersecting);
    wake();
  });
  const resize=new ResizeObserver(wake);
  function refresh(){
    for(const canvas of fields.keys()) if(!canvas.isConnected){
      fields.delete(canvas);
      visibility.unobserve(canvas);
      resize.unobserve(canvas);
    }
    for(const canvas of document.querySelectorAll('canvas[data-contours]')) if(!fields.has(canvas)){
      fields.set(canvas,false);
      visibility.observe(canvas);
      resize.observe(canvas);
    }
    wake();
  }
  preference.addEventListener('change',wake);
  document.addEventListener('visibilitychange',wake);
  new MutationObserver(wake).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  window.Obsidian={refresh};
  refresh();
})();
