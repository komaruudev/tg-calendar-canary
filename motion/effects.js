(() => {
  'use strict';
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => media.matches || document.documentElement.classList.contains('admin-app-reduce-motion');
  const canvas = document.createElement('canvas');
  let surface, key, draw, loading, visible, failed, frame, last = 0, elapsed = 0;

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    const delta = last ? (now - last) / 1000 : 0;
    last = now;
    elapsed += delta;
    draw(key, now / 1000, elapsed, delta);
  }

  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!surface || !visible || document.hidden) return;
    if (reduced() || failed) {
      canvas.remove();
      const file = typeof key === 'number' ? 'card' + key : key === 'ring' ? key : 'wave-' + key;
      surface.style.backgroundImage = 'url("motion/' + file + '.webp")';
      return;
    }
    if (!draw) {
      if (!loading) loading = import('./scene.js').then(module => {
        draw = module.createScene(canvas, !!document.getElementById('performance-card'));
      }).catch(() => { failed = true; }).then(update);
      return;
    }
    surface.style.backgroundImage = '';
    if (canvas.parentNode !== surface) surface.append(canvas);
    frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.target === surface) visible = entry.isIntersecting;
    update();
  });
  document.addEventListener('visibilitychange', update);
  media.addEventListener('change', update);
  canvas.addEventListener('webglcontextlost', () => { failed = true; update(); });

  function show(element, effect) {
    key = effect;
    if (surface !== element) {
      observer.disconnect();
      visible = false;
      elapsed = 0;
      surface = element;
      if (surface) observer.observe(surface);
    }
    update();
  }

  function dailyReports(data, date = new Date()) {
    const profile = data.reduced_norm;
    if (data.ui_config?.weekly_reports === false || !profile || profile.not_applicable ||
        profile.kind === 'not_applicable' || (!profile.available && profile.kind !== 'full')) return;
    const goal = profile.effective_norm?.reports;
    const weekday = date.toLocaleDateString('en-US', {weekday: 'short', timeZone: 'Europe/Moscow'});
    const day = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(weekday);
    const done = data.reports_daily?.[day];
    if (!Number.isFinite(goal) || goal <= 0 || !Number.isFinite(done) || done < 0) return;
    return {done, goal, percent: Math.round(done * 100 / goal)};
  }

  function statistics(data) {
    const card = document.getElementById('performance-card');
    const art = card.querySelector('.stats-art');
    const modes = card.querySelector('.stats-modes');
    const index = card.querySelector('#performance-value');
    const progress = card.querySelector('#report-progress');
    const zone = data.performance_index?.zone;
    const wave = ['green','yellow','red'].includes(zone) && card.classList.contains('zone-' + zone);
    const reports = dailyReports(data);
    art.hidden = !wave;
    art.parentElement.classList.toggle('has-wave', wave);
    modes.hidden = !wave || !reports;
    if (reports) {
      progress.querySelector('strong').textContent = reports.percent + '%';
      progress.querySelector('span').textContent = reports.done + ' из ' + reports.goal;
    }
    function select(ring) {
      progress.hidden = !ring;
      index.hidden = ring;
      art.classList.toggle('ring', ring);
      modes.firstElementChild.setAttribute('aria-pressed', String(!ring));
      modes.lastElementChild.setAttribute('aria-pressed', String(ring));
      show(wave ? art : null, ring ? 'ring' : zone);
    }
    modes.firstElementChild.onclick = () => select(false);
    modes.lastElementChild.onclick = () => select(true);
    select(false);
  }

  let selected, order = [];
  const shapes = new Map();
  function deck(list, items) {
    const nav = document.querySelector('.deck-nav');
    const cards = [...list.querySelectorAll('.catalog-card')];
    const ids = items.map(item => item.template_id);
    let current = ids.length === order.length && ids.every((id, i) => order[i] === id)
      ? Math.max(0, ids.indexOf(selected)) : 0;
    order = ids;
    nav.hidden = cards.length < 2;
    list.classList.toggle('task-deck', !!cards.length);
    list.classList.toggle('stacked', cards.length > 1);
    cards.forEach((card, i) => {
      const art = document.createElement('div');
      art.className = 'task-art';
      art.setAttribute('aria-hidden', 'true');
      if (!shapes.has(ids[i])) shapes.set(ids[i], shapes.size % 4);
      card.dataset.shape = shapes.get(ids[i]);
      card.querySelector('.task-copy').before(art);
      card.hidden = i !== current;
    });

    function display() {
      const card = cards[current];
      selected = ids[current];
      nav.querySelector('span').textContent = (current + 1) + ' из ' + cards.length;
      card.hidden = false;
      show(card.querySelector('.task-art'), Number(card.dataset.shape));
    }

    let start;
    function turn(step) {
      if (cards.length < 2) return;
      const previous = cards[current];
      const focus = previous.contains(document.activeElement);
      const from = getComputedStyle(previous).transform;
      previous.style.transform = '';
      current = (current + step + cards.length) % cards.length;
      const next = cards[current];
      next.getAnimations().forEach(a => a.cancel());
      next.inert = false;
      next.classList.remove('leaving');
      display();
      if (focus) (step > 0 ? nav.lastElementChild : nav.firstElementChild).focus({preventScroll:true});
      previous.inert = true;
      if (reduced()) {
        previous.hidden = true;
        return;
      }
      previous.classList.add('leaving');
      const exit = previous.animate([{transform: from}, {
        transform: 'translateX(' + (-step * 96) + '%) rotate(' + (-step * 14) + 'deg)', opacity: 0
      }], {duration: 285, easing: 'cubic-bezier(.22,.7,.25,1)'});
      exit.onfinish = () => {
        previous.hidden = true;
        previous.classList.remove('leaving');
      };
      next.animate([{transform: 'translateY(12px) scale(.93) rotate(' + (step * 4) + 'deg)'}, {transform: 'none'}],
        {duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)'});
    }

    nav.firstElementChild.onclick = () => turn(-1);
    nav.lastElementChild.onclick = () => turn(1);
    nav.onkeydown = list.onkeydown = event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        turn(event.key === 'ArrowRight' ? 1 : -1);
      }
    };
    list.onpointerdown = event => {
      if (!event.isPrimary || event.button || cards.length < 2 || event.target.closest('button,details,a')) return;
      start = event;
      list.setPointerCapture(event.pointerId);
    };
    list.onpointermove = event => {
      if (start?.pointerId !== event.pointerId || reduced()) return;
      const x = event.clientX - start.clientX;
      cards[current].style.transform = 'translateX(' + x + 'px) rotate(' + (x * .04) + 'deg)';
    };
    list.onpointerup = list.onpointercancel = event => {
      if (start?.pointerId !== event.pointerId) return;
      const x = event.clientX - start.clientX;
      const y = event.clientY - start.clientY;
      start = null;
      if (event.type === 'pointerup' && Math.abs(x) > Math.max(42, Math.abs(y))) turn(x < 0 ? 1 : -1);
      else cards[current].style.transform = '';
    };
    if (cards.length) display();
    else show(null);
  }

  globalThis.AdminMotion = {statistics, deck};
})();
