(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const reduced = () => document.documentElement.classList.contains('admin-app-reduce-motion') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  function reveal(target) {
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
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
    const stage = byId('stats-hero');
    const config = data.ui_config || {};
    const index = data.performance_index;
    const zone = index?.zone;
    stage.hidden = config.performance_index === false || !['green','yellow','red'].includes(zone)
      || !byId('performance-card').classList.contains('zone-' + zone);
    document.querySelector('.identity-heading').hidden = !stage.hidden;
    if (stage.hidden) return;
    const nick = data.nickname || 'Администратор';
    byId('stats-byline').textContent = [nick, data.group_header, data.role].filter(Boolean).join(' · ');
    byId('stats-avatar').textContent = nick.split(/[ _-]+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
    byId('stats-tasks').hidden = data.feature_access?.admin_task_marketplace !== true;
    byId('stats-tasks').onclick = () => byId('admin-task-marketplace-entry').click();
    const reports = dailyReports(data);
    const score = Number(index.value).toLocaleString('ru-RU',{maximumFractionDigits:1});
    const toggle = stage.querySelector('.stats-orb');
    const modes = stage.querySelector('.stats-modes');
    const link = byId('stats-details');
    modes.hidden = !reports;
    toggle.disabled = !reports;
    if (!reports) toggle.removeAttribute('aria-label');
    function display(norm) {
      stage.querySelector('.stats-big strong').textContent = norm ? reports.percent : score;
      stage.querySelector('.stats-caption').textContent = norm ? 'Репорты за сегодня' : 'Индекс успеваемости';
      byId('stats-zone').textContent = norm ? reports.done + ' из ' + reports.goal + ' репортов'
        : byId('performance-zone-badge').textContent;
      modes.firstElementChild.setAttribute('aria-pressed',String(norm));
      modes.lastElementChild.setAttribute('aria-pressed',String(!norm));
      toggle.onclick = () => display(!norm);
      link.querySelector('b').textContent = norm
        ? (data.reduced_norm.active ? 'Сокращённая норма' : 'Дневная норма') : 'Состав индекса';
      link.querySelector('small').textContent = norm ? 'Действующие требования' : 'Как получились ' + score + '%';
      link.onclick = () => reveal(byId(norm ? 'reduced-norm-card' : 'performance-card'));
      const metrics = norm ? [
        ['reduced-minutes','Минуты'],['reduced-events','Мероприятия'],['reduced-reactions','Реагирования']
      ] : [
        ['reports-week','Репорты / нед.','total_reports'],['help-rating-value','Рейтинг'],['promo-percent','Повышение','promotion']
      ];
      const summary = stage.querySelector('.stats-summary');
      summary.replaceChildren();
      for (const [id,label,flag] of metrics) {
        if (flag && config[flag] === false) continue;
        const cell = document.createElement('span');
        const value = document.createElement('b');
        value.textContent = byId(id).textContent;
        cell.append(value,label);
        summary.append(cell);
      }
    }
    modes.firstElementChild.onclick = () => display(true);
    modes.lastElementChild.onclick = () => display(false);
    display(false);
  }

  let selected;
  function deck(list, items) {
    const nav = document.querySelector('.deck-nav');
    const cards = [...list.querySelectorAll('.catalog-card')];
    const dots = nav.querySelector('.deck-dots');
    const counter = byId('deck-counter');
    const bank = byId('deck-bank'), level = byId('deck-level');
    bank.querySelector('strong').textContent = byId('wallet-reports').textContent + ' реп.';
    level.querySelector('b').textContent = byId('level-title').textContent;
    level.querySelector('small').textContent = byId('level-next').textContent;
    level.querySelector('strong').textContent = byId('level-xp').textContent;
    bank.onclick = () => reveal(document.querySelector('.wallet-grid'));
    level.onclick = () => reveal(document.querySelector('.level-card'));
    byId('task-hint').textContent = byId('catalog-lock').hidden
      ? (cards.length > 1 ? 'Листайте карточки, чтобы выбрать задание' : 'Доступные задания')
      : 'Слот занят. Текущее задание во вкладке «В работе»';
    nav.hidden = cards.length < 2;
    counter.hidden = !cards.length;
    dots.replaceChildren();
    if (!cards.length) return;
    let current = Math.max(0,items.findIndex(item => item.template_id === selected));
    for (const card of cards) {
      dots.append(document.createElement('i'));
      const canvas = document.createElement('canvas');
      canvas.dataset.contours = 'task';
      canvas.setAttribute('aria-hidden','true');
      card.prepend(canvas);
    }
    window.Obsidian?.refresh();
    function turn(step) {
      if (step && cards[current].contains(document.activeElement)) {
        (step > 0 ? nav.lastElementChild : nav.firstElementChild).focus({preventScroll:true});
      }
      current = (current + step + cards.length) % cards.length;
      selected = items[current]?.template_id;
      counter.textContent = (current+1) + ' / ' + cards.length;
      const start = Math.max(0,Math.min(current-3,cards.length-7));
      cards.forEach((card,i) => {
        card.hidden = i !== current;
        dots.children[i].hidden = i < start || i >= start + 7;
        dots.children[i].classList.toggle('active',i === current);
      });
      if (step && !reduced()) cards[current].animate([
        {opacity:.25,transform:'translateX('+step*24+'px)'},{opacity:1,transform:'none'}
      ],{duration:280,easing:'ease-out'});
    }
    nav.firstElementChild.onclick = () => turn(-1);
    nav.lastElementChild.onclick = () => turn(1);
    list.onkeydown = nav.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key) || cards.length<2) return;
      event.preventDefault();
      turn(event.key === 'ArrowRight' ? 1 : -1);
    };
    let start;
    list.onpointerdown = event => {
      if (!event.isPrimary || event.button || event.target.closest('button,input,details,a,label')) return;
      start = event;
      list.setPointerCapture(event.pointerId);
    };
    list.onpointercancel = () => {start=null;};
    list.onpointerup = event => {
      if (start?.pointerId !== event.pointerId) return;
      const dx = event.clientX - start.clientX, dy = event.clientY - start.clientY;
      start = null;
      if (cards.length>1 && Math.abs(dx)>Math.max(32,Math.abs(dy))) turn(dx<0 ? 1 : -1);
    };
    turn(0);
  }
  globalThis.AdminMotion = Object.freeze({statistics,deck});
})();
