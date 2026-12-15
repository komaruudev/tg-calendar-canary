const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../dashboard.html'), 'utf8');
const source = html.slice(html.indexOf('function complaintForumLink('), html.indexOf('function renderChart('));
function harness() {
  const nodes = new Map(), opened = [];
  function createElement(tag) {
    return {
      tag, children: [],
      append(...items) { this.children.push(...items); },
      replaceChildren() { this.children = []; },
      setAttribute(key, value) { this[key] = value; },
    };
  }
  function getElementById(id) {
    assert.ok(html.includes('id="' + id + '"'));
    if (!nodes.has(id)) nodes.set(id, createElement('div'));
    return nodes.get(id);
  }
  const context = vm.createContext({document: {createElement, getElementById}, URL,
    tg: {openLink(url) { opened.push(url); }}});
  vm.runInContext(source, context);
  return {get: name => getElementById('complaints-' + name), opened, ...context};
}

test('history opens in place, pages and filters repeated cases without another request', () => {
  const {get, renderComplaintRepeat} = harness();
  const complaints = Array.from({length: 8}, (_, i) => ({is_similar: i === 6, reason: 'Причина ' + i}));
  renderComplaintRepeat({total_complaints: 8, similar_complaints: 1, percent: 12.5, complaints});
  assert.equal(get('summary').textContent, '1 из 8');
  assert.equal(get('percent').textContent, '12,5%');
  assert.equal(get('list').children.length, 0);
  get('toggle').onclick();
  assert.equal(get('toggle')['aria-expanded'], 'true');
  assert.equal(get('list').children.length, 5);
  assert.equal(get('more').hidden, false);
  get('more').onclick();
  assert.equal(get('list').children.length, 8);
  assert.equal(get('more').hidden, true);
  get('repeated').onclick();
  assert.equal(get('list').children.length, 1);
  assert.equal(get('list').children[0].children[1].textContent, 'Причина 6');
  assert.equal(get('repeated')['aria-pressed'], 'true');
  get('toggle').onclick();
  assert.equal(get('panel').hidden, true);
  get('toggle').onclick();
  assert.equal(get('list').children.length, 1);
  get('all').onclick();
  assert.equal(get('list').children.length, 5);
});

test('a single non-repeated case opens; absent data and count-only access have no dead actions', () => {
  const {get, renderComplaintRepeat} = harness();
  const stats = {total_complaints: 1, similar_complaints: 0, percent: 0};
  renderComplaintRepeat({...stats, complaints: [{reason: '', complaint_url: 'Без ссылки'}]});
  assert.equal(get('toggle').disabled, false);
  get('toggle').onclick();
  assert.equal(get('filters').hidden, true);
  assert.equal(get('list').children[0].children[1].textContent, 'Причина не указана');
  renderComplaintRepeat(stats);
  assert.equal(get('toggle').disabled, true);
  assert.equal(get('panel').hidden, true);
  assert.equal(get('list').children.length, 0);
  renderComplaintRepeat(null);
  assert.equal(get('summary').textContent, 'Одобренных жалоб нет');
  assert.equal(get('percent').textContent, '');
});

test('complaint text remains literal, only direct forum URLs are clickable', () => {
  const {complaintRow, opened} = harness();
  const url = 'https://forum.blackrussia.online/threads/123/';
  const reason = '<img src=x>\nвторая строка';
  const [meta, text, link] = complaintRow({
    reason, timestamp: '14.12.2026 18:25:00', is_similar: true, complaint_url: url,
  }).children;
  assert.equal(meta.textContent, '14.12.2026 · 18:25');
  assert.equal(meta.children[0].textContent, 'Повторная');
  assert.equal(text.textContent, reason);
  assert.equal(text.innerHTML, undefined);
  assert.equal(link.href, url);
  assert.equal(link.rel, 'noopener noreferrer');
  link.onclick({preventDefault() {}});
  assert.deepEqual(opened, [url]);
  for (const raw of ['javascript:alert(0)', 'Без ссылки', 'https://forum.blackrussia.online.example.com/threads/123/',
    'https://guest@forum.blackrussia.online/threads/123/', 'https://forum.blackrussia.online/redirect/']) {
    assert.equal(complaintRow({complaint_url: raw}).children[2].tag, 'span');
  }
});
