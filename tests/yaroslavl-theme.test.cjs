const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = (name) => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8');

const pages = [
  'app', 'admin-overview', 'admin-task-marketplace', 'calls-calendar', 'calls-statistics',
  'candidate-center', 'complaints', 'dashboard', 'duties', 'inactive-overview', 'index',
  'leadership-tasks-master-preview', 'leadership-tasks-preview', 'leadership-tasks-team-preview',
  'logs', 'norm-check', 'norm-settings', 'recruitment-analytics', 'supervisors', 'training-center',
  'training-curator', 'training-editor', 'violations', 'webapp-settings',
];

test('all pages load the same design system with no seasonal resources',()=>{
  assert.match(read('DESIGN.md'),/Pure Monochrome Web3 Obsidian System/);
  for(const name of pages){
    const html=read(name+'.html');
    assert.match(html,/href="ui\/system.css\?v=\d+"/,name);
    assert.doesNotMatch(html,/<style\b|yaroslavl-(?:theme|winter)|ac-winter/,name);
    assert.match(html,/name="theme-color" content="#050505"/,name);
  }
  assert.match(read('admin-app-bridge.js'),/admin-app-modules\.css\?v=/);
  assert.match(read('ui/system.css'),/font-variant-numeric:tabular-nums/);
  assert.match(read('admin-app.css'),/\.app-dock\{[^}]*backdrop-filter:blur/);
});

test('the approved Black Russia mark is a local, passive image with its original proportions', () => {
  const svg = read('yaroslavl-black-russia.svg');
  assert.match(svg, /viewBox="0 0 1200 216"/);
  assert.doesNotMatch(svg, /<script\b|<foreignObject\b|\bonload\s*=/i);
  const png = Buffer.from(svg.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)"/)[1], 'base64');
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 216);
});

test('the training center header reuses the home logo and keeps its title and avatar', () => {
  const homeLogo = read('app.html').match(/src="(yaroslavl-black-russia\.svg[^"]*)"/)[1];
  const training = read('training-center.html');
  const header = training.match(/<header class="academy-head">([\s\S]*?)<\/header>/)[1];
  const image = header.match(/<img\b[^>]*>/)[0];
  assert.ok(image.includes('src="' + homeLogo + '"'));
  assert.match(image, /width="1200" height="216" alt="BLACK RUSSIA"/);
  assert.match(header, /<h1>Учебный центр<\/h1>/);
  assert.match(header, /id="avatar"/);
  assert.match(read('yaroslavl-black-russia.svg'),/filter="url\(#silver\)"/);
});

test('motion respects visibility, device settings and the saved preference',()=>{
  const js=read('motion/field.js');
  assert.match(js,/IntersectionObserver/);
  assert.match(js,/document\.hidden/);
  assert.match(js,/prefers-reduced-motion/);
  assert.match(js,/admin-app-reduce-motion/);
  assert.match(read('app.html'),/data-contours="splash"/);
  assert.match(read('dashboard.html'),/data-contours="stats"/);
});
