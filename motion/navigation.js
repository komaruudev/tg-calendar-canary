// Shared by the two previews. Each embedded document owns its scroll gesture.
(() => {
  'use strict';
  const root = document.documentElement;
  const main = document.querySelector('#app-main, main.workspace-main');
  if (!main) return;
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => system.matches || root.matches('.reduce-motion,.admin-app-reduce-motion');
  const running = new Set();
  const glide = 'cubic-bezier(.16,.83,.23,1)';
  function play(el, frames, duration, delay=0) {
    if (!el?.animate || reduced()) return;
    const effect = el.animate(frames,{duration,delay,easing:glide,fill:'backwards'});
    running.add(effect);
    effect.oncancel = effect.onfinish = () => running.delete(effect);
    return effect;
  }
  function reveal(el, x, y, delay=0) {
    play(el,[
      {opacity:0,transform:`translate3d(${x}px,${y}px,0)`},
      {opacity:1,transform:'none'}
    ],390,delay);
  }

  // Let the browser pan, pinch and fling. Displace only the content layer after
  // it hits an edge. Header, dock and native scroll coordinates stay untouched.
  const passive = {passive:true};
  let gesture, travel=0, offset=0, frame=0, lastWheel=-Infinity, wheelHit=false;
  let lastScroll=0, lastY=scrollY, speed=0, coastUntil=0;
  const clamp = (n,limit) => Math.max(-limit,Math.min(limit,n));
  function shift(px) {
    offset=px;
    main.style.translate = px ? '0 '+px.toFixed(2)+'px' : '';
  }
  function reset() {
    cancelAnimationFrame(frame);
    gesture=null;
    frame=travel=coastUntil=speed=0;
    lastY=scrollY;
    if (offset) shift(0);
  }
  function release(velocity=0) {
    cancelAnimationFrame(frame);
    travel=0;
    const from=offset, start=performance.now();
    // Analytic damped spring, in px and seconds. No fixed 60 Hz simulation.
    const decay=13, frequency=15, b=(velocity+decay*from)/frequency;
    function tick(now) {
      const t=Math.max(0,now-start)/1000;
      if (t>=.48 || reduced() || main.hidden) {
        shift(0);
        frame=0;
        return;
      }
      shift(Math.exp(-decay*t)*(from*Math.cos(frequency*t)+b*Math.sin(frequency*t)));
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function atEdge(direction) {
    const max=root.scrollHeight-root.clientHeight;
    return direction>0 ? scrollY<=1 : scrollY>=max-1;
  }
  function eligible(target) {
    if (!root.classList.contains('elastic-edges') || main.hidden || window.visualViewport?.scale>1 || !main.contains(target) ||
        target.closest('input,textarea,select,[contenteditable],dialog,.table-wrap,.tablewrap,.catalog-grid,.tabs')) return false;
    for (let node=target; node && node!==main; node=node.parentElement) {
      if (node.scrollHeight>node.clientHeight+1 && /auto|scroll/.test(getComputedStyle(node).overflowY)) return false;
    }
    return true;
  }
  document.addEventListener('touchstart', event => {
    reset();
    if (event.touches.length!==1 || !eligible(event.target)) return;
    const {clientX:x,clientY:y}=event.touches[0];
    gesture={x,y,prev:y,vertical:false};
    lastScroll=performance.now();
  },passive);
  document.addEventListener('touchmove', event => {
    if (!gesture) return;
    if (event.touches.length!==1 || event.defaultPrevented) return reset();
    const {clientX:x,clientY:y}=event.touches[0];
    if (!gesture.vertical) {
      const dx=Math.abs(x-gesture.x), dy=Math.abs(y-gesture.y);
      if (Math.max(dx,dy)<6) return;
      if (dy<=dx) return reset();
      gesture.vertical=true;
    }
    const dy=y-gesture.prev;
    gesture.prev=y;
    if (!dy) return;
    if (!atEdge(travel || dy)) {
      travel=0;
      if (offset) shift(0);
      return;
    }
    const next=travel+dy;
    travel=next*travel<0 ? 0 : next;
    const limit=Math.min(56,innerHeight*.085);
    shift(travel*.43/(1+Math.abs(travel)*.43/limit));
  },passive);
  document.addEventListener('touchend', () => {
    if (!gesture) return;
    if (offset) release();
    else if (gesture.vertical) coastUntil=performance.now()+1200;
    gesture=null;
  },passive);
  document.addEventListener('touchcancel',reset,passive);
  document.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX)>=Math.abs(event.deltaY) || !eligible(event.target)) return;
    const now=performance.now(), first=now-lastWheel>160;
    lastWheel=now;
    if (first) wheelHit=false;
    if (wheelHit || gesture) return;
    lastY=scrollY;
    lastScroll=now;
    speed=0;
    coastUntil=now+400;
    if (atEdge(-event.deltaY)) {
      coastUntil=0;
      wheelHit=true;
      release(-clamp(event.deltaY*(event.deltaMode ? 80 : 4),530));
    }
  },passive);
  document.addEventListener('scroll', () => {
    const now=performance.now();
    if (!gesture && now>coastUntil) return;
    const delta=lastY-scrollY;
    const v=delta*1000/Math.max(8,now-lastScroll);
    lastY=scrollY;
    lastScroll=now;
    if (!gesture && !frame && delta && atEdge(delta)) {
      coastUntil=0;
      wheelHit=true;
      const impact=Math.sign(delta)*Math.max(Math.abs(v),Math.abs(speed));
      if (Math.abs(impact)>90) release(clamp(impact*.42,920));
    }
    speed=v;
  },passive);
  function syncMotion() {
    const enabled=!reduced();
    root.classList.toggle('elastic-edges',enabled && CSS.supports('overscroll-behavior-y','none') && CSS.supports('translate','0 1px'));
    if (!enabled) {
      reset();
      for (const effect of running) effect.cancel();
    }
  }
  syncMotion();
  new MutationObserver(syncMotion).observe(root,{attributes:true,attributeFilter:['class']});
  system.addEventListener('change',syncMotion);
  document.addEventListener('visibilitychange',reset);
  window.addEventListener('pagehide',reset);

  if (main.id!=='app-main') {
    // The toolbar is outside this document. The parent records the direction
    // before navigation, even if the embedded document loads from cache.
    const side=Number(window.frameElement?.dataset.direction || 0);
    const content=main.querySelector('#content, #app') || main;
    // Data-bound panels start hidden. Play once on first display, never
    // during the loading spinner or again when an existing filter changes.
    const ready=new MutationObserver(enter);
    function enter() {
      if (content.hidden || content.style.display==='none') return;
      ready.disconnect();
      reveal(content,side*14,side ? 0 : 14);
    }
    ready.observe(content,{attributes:true,attributeFilter:['hidden','style']});
    enter();
    return;
  }

  const dock=document.querySelector('.app-dock');
  const pill=dock.querySelector('.dock-selection');
  // Stretch inside the moving pill so scaling never multiplies its track offset.
  const fill=pill.appendChild(document.createElement('span'));
  const slot=()=>[...dock.querySelectorAll('button')].findIndex(b=>b.hasAttribute('aria-current'));
  let previous, index=-1, stretch;
  function transition() {
    reset();
    const next=slot();
    const direction=index<0 || next<0 ? 0 : Math.sign(next-index);
    const view=main.hidden?'module':main.querySelector('.welcome')?'home':
      main.querySelector('#catalog-results')?'catalog':main.querySelector('.profile-hero')?'profile':
      main.querySelector('#pins-editor')?'pins':'settings';
    const old=previous;
    previous=view;
    index=next;
    if (reduced()) return;
    if (direction) {
      stretch?.cancel();
      stretch=play(fill,[{scale:'1 1'},{scale:'1.21 .94',offset:.55},{scale:'.98 1.01',offset:.9},{scale:'1 1'}],500);
    }
    if (view==='module') {
      const child=document.querySelector('#module-container iframe');
      if (child) child.dataset.direction=String(direction);
      reveal(document.querySelector(old==='module'?'#module-menu':'.module-toolbar'),0,6);
      return;
    }
    if (old===view) return; // A preference save can repaint the current view.
    const back=old==='module' || view==='home' || old==='pins';
    const x=direction*13;
    reveal(main,x,x ? 0 : back?-8:12);
    const surfaces=main.querySelectorAll('.welcome-copy,.tool,.list-group,.profile-hero .avatar,.catalog-controls');
    let order=0;
    for (const surface of surfaces) {
      if (order===8 || surface.getBoundingClientRect().top>innerHeight) break;
      reveal(surface,0,12,25+order++*24);
    }
    if (!old) reveal(dock,0,16,70);
  }
  const changes=new MutationObserver(transition);
  changes.observe(main,{childList:true});
  changes.observe(document.getElementById('module-container'),{childList:true});
  if (main.childElementCount || main.hidden) transition();
})();
