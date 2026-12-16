const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../dashboard.html'), 'utf8');

test('personal dashboard contains a restrained reduced norm card', () => {
  assert.match(html, /id="reduced-norm-card" hidden/);
  assert.match(html, /Сокращённая норма действует/);
  assert.match(html, /Показатели соответствуют условиям зелёной зоны/);
  assert.match(html, /class="reduced-norm-badge" id="reduced-norm-badge">−50%/);
});

test('reduced norm card renders all effective daily requirements', () => {
  assert.match(html, /renderReducedNorm\(d\.reduced_norm\)/);
  assert.match(html, /profile\?\.available && profile\?\.active/);
  for (const field of ['reports', 'minutes', 'events', 'reactions']) {
    assert.match(html, new RegExp(`norm\\.${field}`));
  }
});

test('weekly violation keeps a visible standard-norm lock notice', () => {
  assert.match(html, /Полная норма · сокращение приостановлено/);
  assert.match(html, /На этой неделе действует стандартный норматив/);
  assert.match(html, /Со следующего понедельника будет действовать стандартная/);
  assert.match(html, /profile\.next_week_locked/);
  assert.match(html, /profile\?\.weekly_locked/);
  assert.match(html, /classList\.toggle\('locked', locked\)/);
});

test('reduced norm requirements are always displayed as whole numbers', () => {
  const nodes = new Map();
  const document = {
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, {
        hidden: true,
        innerText: '',
        classList: {toggle() {}},
      });
      return nodes.get(id);
    },
  };
  const source = html.slice(
    html.indexOf('        function renderReducedNorm('),
    html.indexOf('        function renderPerformanceIndex('),
  );
  const context = vm.createContext({document, Math, Number, String});
  vm.runInContext(source, context);

  context.renderReducedNorm({
    available: true,
    active: true,
    category_title: 'Модераторы',
    effective_norm: {reports: 37.5, minutes: 45, events: 0.5, reactions: 7.5},
  });

  assert.equal(nodes.get('reduced-reports').innerText, '38');
  assert.equal(nodes.get('reduced-minutes').innerText, '45');
  assert.equal(nodes.get('reduced-events').innerText, '1');
  assert.equal(nodes.get('reduced-reactions').innerText, '8');
  const green_zone={weeks:1,required_weeks:2,extra_days:3,limit:2,threshold:200,
    bonus:300,discount_percent:50,multiplier_percent:150,used:1};
  context.renderReducedNorm({active:true,available:true,green_zone});
  assert.equal(nodes.get('green-used').innerText,'1 из 2 дн.');
  assert.equal(nodes.get('green-progress').value,1);
  assert.equal(nodes.get('green-reward').innerText,'+300');
  context.renderReducedNorm({active:true,available:true,green_zone:{...green_zone,extra_unlocked:true,limit:3,weeks:4}});
  assert.equal(nodes.get('green-used').innerText,'1 из 3 дн.');
  assert.equal(nodes.get('green-progress').value,2);
  assert.equal(nodes.get('green-streak').innerText,'Полных недель подряд — 4');
  context.renderReducedNorm({available:false});
  assert.equal(nodes.get('green-benefits').hidden,true);
});

test('weekly lock renders its reason and the standard norm', () => {
  const nodes = new Map();
  const classes = new Set();
  const document = {
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, {
        hidden: true,
        innerText: '',
        classList: {
          toggle(value, enabled) {
            enabled ? classes.add(value) : classes.delete(value);
          },
        },
      });
      return nodes.get(id);
    },
  };
  const source = html.slice(
    html.indexOf('        function renderReducedNorm('),
    html.indexOf('        function renderPerformanceIndex('),
  );
  const context = vm.createContext({document, Math, Number, String});
  vm.runInContext(source, context);

  context.renderReducedNorm({
    available: true,
    active: false,
    weekly_locked: true,
    weekly_lock_reasons: ['index'],
    category_title: 'Модератор',
    effective_norm: {reports: 60, minutes: 120, events: 2, reactions: 20},
  });

  assert.equal(nodes.get('reduced-norm-card').hidden, false);
  assert.equal(classes.has('locked'), true);
  assert.equal(
    nodes.get('reduced-norm-title').innerText,
    'Полная норма · сокращение приостановлено',
  );
  assert.match(nodes.get('reduced-norm-caption').innerText, /ниже 75%/);
  assert.equal(nodes.get('reduced-reports').innerText, '60');
});

test('ordinary, exempt and unavailable norm states do not look like a reduction', () => {
  const nodes = new Map();
  const document = {getElementById(id) {
    if (!nodes.has(id)) nodes.set(id, {classList:{toggle(){}}, hidden:true});
    return nodes.get(id);
  }};
  const context = vm.createContext({document});
  vm.runInContext(html.slice(html.indexOf('        function renderReducedNorm('),
    html.indexOf('        function renderPerformanceIndex(')), context);
  context.renderReducedNorm({kind:'full', available:true, active:false, category_title:'Персональный норматив',
    effective_norm:{reports:75, minutes:130, events:0, reactions:0}});
  assert.equal(nodes.get('reduced-norm-card').hidden, false);
  assert.equal(nodes.get('daily-norm-values').hidden, false);
  assert.equal(nodes.get('reduced-norm-title').innerText, 'Полная норма');
  assert.equal(nodes.get('reduced-norm-category').innerText, 'Персональный норматив · на день');
  assert.equal(nodes.get('reduced-reports').innerText, '75');
  assert.equal(nodes.get('reduced-events').innerText, '0');
  context.renderReducedNorm({kind:'not_applicable', not_applicable:true, available:true});
  assert.equal(nodes.get('daily-norm-values').hidden, true);
  assert.equal(nodes.get('reduced-norm-title').innerText, 'Норма не применяется');
  context.renderReducedNorm();
  assert.equal(nodes.get('daily-norm-values').hidden, true);
  assert.equal(nodes.get('reduced-norm-title').innerText, 'Дневная норма');
});

test('dashboard inline scripts parse', () => {
  for (const [, script] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    new vm.Script(script);
  }
});
