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

  function poster() {
    const file = typeof key === 'number' ? 'card' + key : key === 'ring' ? key : 'wave-' + key;
    surface.style.backgroundImage = 'url("motion/' + file + '.webp")';
  }

  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!surface || !visible || document.hidden) return;
    if (reduced() || failed) {
      canvas.remove();
      poster();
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
    tick(performance.now());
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
      elapsed = typeof key === 'number' ? 0 : .72;
      surface = element;
      if (surface) {
        observer.observe(surface);
        // Show the static artwork during a cold WebGL start without forcing layout.
        if (!draw) setTimeout(() => {
          if (!draw && surface === element && !document.hidden && !element.closest('[hidden]')) poster();
        }, 250);
      }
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

  function reveal(target) {
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start', behavior:reduced() ? 'instant' : 'smooth'});
  }

  function statistics(data) {
    const stage = document.getElementById('stats-hero');
    const card = document.getElementById('performance-card');
    const zone = data.performance_index?.zone;
    const wave = ['green','yellow','red'].includes(zone) && card.classList.contains('zone-' + zone);
    stage.hidden = !wave || data.ui_config?.performance_index === false;
    if (stage.hidden) return show(null);
    const art = stage.querySelector('.stats-art');
    const modes = stage.querySelector('.stats-modes');
    const orb = stage.querySelector('.stats-orb');
    const details = stage.querySelector('#stats-details');
    const reports = dailyReports(data);
    const norm = document.getElementById('reduced-norm-card');
    const score = Number(data.performance_index.value).toLocaleString('ru-RU',{maximumFractionDigits:1});
    const nick = data.nickname || 'Администратор';
    stage.dataset.zone = zone;
    stage.querySelector('#stats-byline').textContent = [nick, data.role].filter(Boolean).join(' · ');
    stage.querySelector('#stats-avatar').textContent = nick.split(/[ _-]+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
    stage.querySelector('#stats-zone').textContent = document.getElementById('performance-zone-badge').textContent;
    const tasks = stage.querySelector('#stats-tasks');
    tasks.hidden = data.feature_access?.admin_task_marketplace !== true;
    tasks.onclick = () => document.getElementById('admin-task-marketplace-entry').click();
    modes.hidden = !reports;
    orb.disabled = !reports;
    if (!reports) orb.removeAttribute('aria-label');

    function select(ring) {
      stage.classList.toggle('ring',ring);
      stage.querySelector('.stats-big strong').textContent = ring ? reports.percent : score;
      stage.querySelector('.stats-caption').textContent = ring
        ? reports.done + ' из ' + reports.goal + ' репортов' : 'Индекс успеваемости';
      modes.firstElementChild.setAttribute('aria-pressed',String(ring));
      modes.lastElementChild.setAttribute('aria-pressed',String(!ring));
      details.querySelector('b').textContent = ring
        ? (data.reduced_norm.active ? 'Сокращённая норма' : 'Дневная норма') : 'Состав индекса';
      details.querySelector('small').textContent = ring ? 'Действующие требования' : 'Как получились ' + score + '%';
      details.onclick = () => reveal(ring ? norm : card);
      const metrics = ring ? [
        ['reduced-minutes','Минуты'], ['reduced-events','Мероприятия'], ['reduced-reactions','Реагирования']
      ] : [
        ['reports-week','Репорты / нед.','total_reports'], ['help-rating-value','Рейтинг'],
        ['promo-percent','Повышение','promotion']
      ];
      const summary = stage.querySelector('.stats-summary');
      summary.replaceChildren();
      for (const [id,label,flag] of metrics) {
        if (flag && data.ui_config?.[flag] === false) continue;
        const cell = document.createElement('span');
        const value = document.createElement('b');
        value.textContent = document.getElementById(id).textContent;
        if (id === 'help-rating-value' && value.textContent !== '—') {
          const unit = document.createElement('em');
          unit.textContent = ' / 5';
          value.append(unit);
        }
        cell.append(value,label);
        summary.append(cell);
      }
      show(art, ring ? 'ring' : zone);
    }
    modes.firstElementChild.onclick = () => select(true);
    modes.lastElementChild.onclick = () => select(false);
    orb.onclick = () => select(!stage.classList.contains('ring'));
    select(false);
  }

  let selected, order = [];
  const shapes = new Map();
  function deck(list, items) {
    const stage = document.getElementById('task-stage');
    const nav = stage.querySelector('.deck-nav');
    const initial = list.parentElement !== stage;
    if (initial) {
      nav.before(list);
      const info = document.createElement('div');
      info.id = 'task-info';
      stage.after(info);
      list.classList.add('task-deck');
      document.getElementById('deck-bank').onclick = () => reveal(document.querySelector('#admin-view .wallet-grid'));
      document.getElementById('deck-level').onclick = () => reveal(document.querySelector('#admin-view .level-card'));
    }
    const info = document.getElementById('task-info');
    info.replaceChildren();
    const text = id => document.getElementById(id).textContent;
    stage.querySelector('#deck-bank strong').textContent = text('wallet-reports') + ' реп.';
    stage.querySelector('#deck-level b').textContent = text('level-title');
    stage.querySelector('#deck-level small').textContent = text('level-next');
    stage.querySelector('#deck-level strong').textContent = text('level-xp');
    const cards = [...list.querySelectorAll('.catalog-card')];
    const ids = items.map(item => item.template_id);
    let current = ids.length === order.length && ids.every((id, i) => order[i] === id)
      ? Math.max(0, ids.indexOf(selected)) : 0;
    order = ids;
    nav.hidden = cards.length < 2;
    const counter = document.getElementById('deck-counter');
    counter.hidden = !cards.length;
    stage.querySelector('#task-hint').textContent = document.getElementById('catalog-lock').hidden
      ? (cards.length > 1 ? 'Листайте карточки, чтобы выбрать задание' : 'Доступные задания')
      : 'Слот занят. Текущее задание во вкладке «В работе»';
    const dots = nav.querySelector('.deck-dots');
    dots.replaceChildren();

    cards.forEach((card, i) => {
      const dot = document.createElement('i');
      dots.append(dot);
      const item = items[i];
      const head = card.querySelector('.catalog-card-head');
      const description = document.createElement('section');
      description.hidden = true;
      if (head) {
        const hours = Number(item.deadline_hours || 24);
        const deadline = document.createElement('span');
        deadline.textContent = item.time_rule_key ? 'По расписанию'
          : hours % 24 ? hours + ' ч.' : hours / 24 + ' дн.';
        const xp = document.createElement('span');
        xp.textContent = '+' + Number(item.reward_xp ?? 10) + ' XP';
        head.replaceChildren(deadline, xp);
        card.querySelectorAll('.catalog-extras span').forEach(el => {
          if (el.textContent.endsWith(' XP')) el.remove();
        });
      }
      const title = document.createElement('b');
      title.textContent = card.querySelector('h3').textContent;
      description.append(title,...card.querySelectorAll('.task-copy p,.meta-row,.time-rule,.time-hint,.catalog-multiplier,.task-rules'));
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'button secondary';
      back.textContent = 'К карточке ↑';
      back.onclick = () => reveal(stage);
      description.append(back);
      info.append(description);
      const art = document.createElement('div');
      art.className = 'task-art';
      art.setAttribute('aria-hidden', 'true');
      if (!shapes.has(ids[i])) shapes.set(ids[i], shapes.size % 4);
      card.dataset.shape = shapes.get(ids[i]);
      card.querySelector('.task-copy').before(art);
    });

    const positions = [
      'translate3d(0,0,0) rotate(0deg)',
      'translate3d(4%,4%,0) rotate(6deg) scale(.96)',
      'translate3d(-4%,7%,0) rotate(-7deg) scale(.92)',
      'translate3d(0,8%,0) rotate(-1deg) scale(.91)'
    ];
    function display(step = 0) {
      const currentCard = cards[current];
      selected = ids[current];
      counter.textContent = (current + 1) + ' / ' + cards.length;
      const firstDot = Math.max(0, Math.min(current - 3, cards.length - 7));
      const from = cards.map(card => getComputedStyle(card).transform);
      cards.forEach((card, i) => {
        dots.children[i].hidden = i < firstDot || i >= firstDot + 7;
        dots.children[i].classList.toggle('active', i === current);
        info.children[i].hidden = i !== current;
        const rank = (i - current + cards.length) % cards.length;
        const exiting = step && (rank + step + cards.length) % cards.length === 0;
        card.getAnimations().forEach(a => a.cancel());
        card.inert = rank !== 0;
        card.hidden = rank > 3 && !exiting;
        if (card.hidden) return;
        const end = positions[Math.min(rank,3)];
        card.style.transform = end;
        card.style.zIndex = 4 - rank;
        if (reduced()) {
          card.hidden = rank > 3;
          return;
        }
        if (exiting) {
          const outside = 'translateX(' + (-step*124) + '%) rotate(' + (-step*24) + 'deg)';
          const flight = card.animate([
            {transform:from[i],zIndex:6},
            {transform:outside,zIndex:6,offset:.46},
            {transform:outside,zIndex:4-rank,offset:.47},
            {transform:end,zIndex:4-rank}
          ],{duration:590,easing:'ease-in-out'});
          if (rank > 3) flight.onfinish = () => { if (card.inert && card.style.zIndex <= 0) card.hidden = true; };
        } else if (step || initial) {
          card.animate([
            {transform:step ? from[i] : 'translate(18%,105%) rotate(53deg) scale(.72)',opacity:step ? 1 : 0},
            {transform:end,opacity:1}
          ],{duration:step ? 440 : 640,delay:step ? 0 : (3-rank)*62,fill:'backwards',easing:'cubic-bezier(.17,.8,.2,1)'});
        }
      });
      show(currentCard.querySelector('.task-art'), Number(currentCard.dataset.shape));
    }

    let start;
    function turn(step) {
      if (cards.length < 2) return;
      start = null;
      if (cards[current].contains(document.activeElement)) {
        (step > 0 ? nav.lastElementChild : nav.firstElementChild).focus({preventScroll:true});
      }
      current = (current + step + cards.length) % cards.length;
      display(step);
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
      if (!event.isPrimary || event.button || !event.target.closest('.catalog-card') || event.target.closest('button,details,a')) return;
      start = event;
      list.setPointerCapture(event.pointerId);
    };
    list.onpointermove = event => {
      if (start?.pointerId !== event.pointerId || cards.length < 2 || reduced()) return;
      const x = event.clientX - start.clientX;
      cards[current].style.transform = 'translateX(' + x + 'px) rotate(' + (x * .055) + 'deg)';
    };
    list.onpointerup = list.onpointercancel = event => {
      if (start?.pointerId !== event.pointerId) return;
      const x = event.clientX - start.clientX;
      const y = event.clientY - start.clientY;
      const speed = Math.abs(x) / Math.max(1,event.timeStamp - start.timeStamp);
      start = null;
      if (event.type === 'pointerup' && Math.abs(x) > Math.abs(y) &&
          (Math.abs(x) > 60 || (Math.abs(x) > 12 && speed > .35))) {
        turn(x < 0 ? 1 : -1);
      } else {
        const card = cards[current];
        const from = card.style.transform;
        card.style.transform = positions[0];
        if (!reduced() && from !== positions[0]) card.animate([{transform:from},{transform:positions[0]}],{duration:260});
        if (event.type === 'pointerup' && Math.hypot(x,y) < 6) reveal(info.children[current]);
      }
    };
    if (cards.length) display();
    else show(null);
  }

  globalThis.AdminMotion = {statistics, deck};
})();
