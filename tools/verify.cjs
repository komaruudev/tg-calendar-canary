// npm run verify · never sends an HTTP request to the production API.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const {shell,stats,tasks,sdk}=require('./fixtures.cjs');
const root=path.resolve(__dirname,'..');
process.chdir(root);
const out='tests/screenshots';
fs.mkdirSync(out,{recursive:true});
const errors=[],requests=[],captures=[],checks=[];
const hash=x=>createHash('sha256').update(x).digest('hex');
const base='http://127.0.0.1:4290/tg-calendar-canary/';
const api='https://tg-admin-bot-1k1g.onrender.com';
const files=fs.readdirSync('tests').filter(f=>f.endsWith('.test.cjs')).map(f=>'tests/'+f);
const tests=spawnSync(process.execPath,['--test','--test-reporter=spec',...files],{encoding:'utf8',maxBuffer:10e6});
const report=tests.stdout+tests.stderr;
console.log(report.split('\n').filter(l=>/^[ℹ✖]|^test at /.test(l)).join('\n'));
if(tests.status!==0) {
  fs.writeFileSync(path.join(require('node:os').tmpdir(),'obsidian-node-tests.log'),report);
  errors.push('Node tests failed');
}
const skill=path.join(require('node:os').homedir(),'.codex/plugins/cache/awesome-codex-plugins/uizze-ui-slop/1.3.1/skills/anti-ui-slop/scripts/count-finish.mjs');
if(fs.existsSync(skill)){
  const r=spawnSync(process.execPath,[skill,'--radius','10,12,18,22,24,999','app.html','admin-app.css','ui/system.css','ui/modules.css','ui/dashboard.css','admin-task-marketplace.css','norm-check.css','ui/leadership.css','ui/training.css'],{encoding:'utf8'});
  fs.writeFileSync(path.join(require('node:os').tmpdir(),'obsidian-finish.log'),r.stdout+r.stderr);
  console.log((r.stdout+r.stderr).split('\n').filter(l=>l.startsWith('files ')||l.includes('[warning]')||l.includes('[error]')).join('\n'));
}
async function run(){
 const browser=await chromium.launch({...(fs.existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?{channel:'chrome'}:{}),headless:true});
 const project=async(width,height)=>{
  const page=await browser.newPage({viewport:{width,height},locale:'ru-RU',timezoneId:'Europe/Moscow',reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  page.on('pageerror',err=>errors.push(page.url()+' '+err.stack.slice(0,410)));
  page.on('console',msg=>{if(/Content Security Policy|violates the following/.test(msg.text()))errors.push(msg.text().slice(0,240))});
  let anonymous=false,fail=false;
  await page.route('**/*',async route=>{
    const req=route.request(),url=req.url(),p=new URL(url).pathname;
    const script=body=>route.fulfill({body,contentType:'text/javascript; charset=utf-8'});
    if(url.startsWith('https://telegram.org/js/'))return script(anonymous?sdk.replace('qa-signed-data',''):sdk);
    if(url.startsWith(api+'/')){
      const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,OPTIONS'};
      if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
      if(req.headers()['x-telegram-init-data']!=='qa-signed-data')errors.push('missing signed session '+p);
      const body=req.postDataJSON()||{};
      requests.push([p,req.method(),body.action||'']);
      let data=stats[p];
      if(p==='/api/norms'&&body.check_date)data={...data,check_date:body.check_date};
      if(p==='/api/app')data=body.action==='save_preferences'?{preferences:{...shell.preferences,...body.preferences}}:shell;
      if(p==='/api/admin/tasks'&&body.action==='bootstrap')data=tasks;
      if(p==='/api/webapp/viewer')data=shell.viewer;
      if(fail&&p==='/api/dashboard/101'){data=null;fail=false}
      return route.fulfill({status:data?200:503,headers,json:data?{status:'success',data}:{status:'error',message:'Данные временно недоступны'}});
    }
    const assets={
      '/npm/chart.js':'node_modules/chart.js/dist/chart.umd.js',
      '/npm/flatpickr':'node_modules/flatpickr/dist/flatpickr.min.js',
      '/flatpickr/dist/l10n/ru.js':'node_modules/flatpickr/dist/l10n/ru.js',
      '/npm/flatpickr/dist/flatpickr.min.css':'node_modules/flatpickr/dist/flatpickr.min.css',
      '/npm/flatpickr/dist/themes/dark.css':'node_modules/flatpickr/dist/themes/dark.css'
    };
    const f=assets[p]||(url.startsWith(base)?p.slice(new URL(base).pathname.length):'');
    if(f && !f.includes('..') && fs.existsSync(f)&&fs.statSync(f).isFile())return route.fulfill({path:f});
    errors.push('missing path '+url);
    return route.abort();
  });
  const click=sel=>page.locator(sel).first().click();
  const open=name=>page.goto(base+name);
  const frame=()=>page.frameLocator('#module-container iframe');
  const ready=async()=>{
    for(const f of page.frames()){
      if(f.isDetached())continue;
      await f.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    }
  };
  async function checkLayout(name){
    await ready();
    for(const f of page.frames()){
      if(f.isDetached())continue;
      const info=await f.evaluate(()=>({
        width:document.documentElement.scrollWidth, viewport:innerWidth,
        clipped:[...document.querySelectorAll('button,h1,h2,.metric-tile,.card,.panel')].filter(e=>
          e.clientWidth&&e.scrollWidth>e.clientWidth+4 && getComputedStyle(e).overflowX==='visible').map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]).slice(0,6)
      }));
      if(info.width>info.viewport+1||info.clipped.length)errors.push(name+' '+f.url()+' '+JSON.stringify(info));
    }
  }
  async function capture(name){
    await checkLayout(name);
    const file=out+'/'+name+'-'+width+'.png';
    const buf=await page.screenshot({path:file,animations:'disabled'});
    const {data}=PNG.sync.read(buf);
    let colored=0;
    for(let i=0;i<data.length;i+=4)if(data[i]!==data[i+1]||data[i]!==data[i+2])colored++;
    if(colored)errors.push(file+' colored pixels '+colored);
    captures.push({file,width,height,colored,sha256:hash(buf)});
  }
  const go=async(id,selector)=>{
    await open('app.html?section='+id);
    await frame().locator(selector).first().waitFor();
    assert.equal(await frame().locator('html').evaluate(()=>window.Telegram.WebApp.initData),'qa-signed-data');
  };
  const test=async(name,cb)=>{
    try{await cb();checks.push(width+' '+name)}
    catch(e){errors.push(width+' '+name+' '+e.message.slice(0,440)+' '+(await page.locator('body').innerText()).slice(0,100))}
  };
  await test('bootstrap and pins',async()=>{
    await open('app.html');
    await page.locator('#quick-grid').waitFor();
    await capture('home');
    await click('[data-view="quick-links"]');
    await click('[data-pin-action="down"]');
    await click('#save-pins');
    await page.locator('#quick-grid').waitFor();
    assert.equal(await page.locator('#quick-grid button').first().getAttribute('data-section'),'my-statistics');
    await click('.app-header [data-view=catalog]');
    await page.fill('#catalog-search','Несуществующий');
    await page.locator('#catalog-results .empty').waitFor();
    await page.fill('#catalog-search','Логи');
    await click('[data-section=logs]');
    await page.locator('#access-dialog[open]').waitFor();
    await click('#confirm-access');
  });
  await test('weekly chart, activity and dock',async()=>{
    await go('my-statistics','#reportsChart');
    const chart=frame().locator('#reportsChart');
    assert.deepEqual(await chart.evaluate(e=>Chart.getChart(e).data.datasets[0].data),stats['/api/dashboard/101'].reports_daily);
    assert.equal(await frame().locator('#activity-gauge').evaluate(e=>e.value),stats['/api/dashboard/101'].activity_coef);
    await capture('statistics');
    const delta=await chart.evaluate(e=>{
      const points=Chart.getChart(e).getDatasetMeta(0).data;
      return [...document.querySelectorAll('#reports-data li')].map((el,i)=>{
        const rect=el.getBoundingClientRect();
        return Math.abs(rect.left+rect.width/2-e.getBoundingClientRect().left-points[i].x);
      });
    });
    assert.ok(delta.every(dx=>dx<1),'day label offset '+delta);
    await chart.hover();
    await frame().locator('.stats-modes button').first().click();
    await frame().getByText('Репорты за сегодня',{exact:true}).waitFor();
    await click('#module-expand');
    assert.equal(await page.locator('.app-dock').isVisible(),false);
    await click('#module-expand');
    await click('#module-back');
    await page.locator('#catalog-search').waitFor();
  });
  await test('weekly activity and navigation',async()=>{
    await go('administration','#overview');
    await frame().locator('[data-view=analytics]').click();
    assert.equal(await frame().locator('.pulse-bar:visible').count(),7);
    await capture('activity');
    await frame().locator('[data-view=overview]').click();
    await checkLayout('overview');
    await frame().locator('[data-view=admins]').click();
    await frame().locator('#search').fill('Review');
    await frame().locator('#people .person').first().click();
    await frame().locator('#back-to-admin-overview').waitFor();
    await click('#module-back');
    await frame().locator('#people .person').first().waitFor();
  });
  await test('calendar and history',async()=>{
    await go('inactive-statistics','#schedule');
    assert.equal(await frame().locator('.slot').count(),7);
    await frame().locator('[data-view=analytics]').click();
    assert.equal(await frame().locator('.bars .bar:visible').count(),16);
    await frame().locator('[data-view=admins]').click();
    await frame().locator('#people .person').first().click();
    await frame().locator('#drawer').waitFor();
    await click('#module-back');
    assert.equal(await frame().locator('#drawer').isVisible(),false);
  });
  await test('norm dirty leave',async()=>{
    await go('norm-check','.sheet .field input');
    await capture('norm');
    await frame().locator('.sheet .field input').first().fill('45');
    await click('#module-back');
    await page.locator('#leave-dialog[open]').waitFor();
    await click('#cancel-leave');
    assert.equal(await frame().locator('.sheet .field input').first().inputValue(),'45');
    await click('#module-back');await click('#confirm-leave');
  });
  await test('task deck and search',async()=>{
    await go('additional-tasks','.catalog-card');
    await capture('tasks');
    await frame().locator('.deck-nav button').last().click();
    assert.match(await frame().locator('.catalog-card:visible').innerText(),/Ночное/);
    await frame().locator('#catalog-search').fill('zzzz');
    await frame().locator('#available-list .empty').waitFor();
  });
  if(width===390) {
    await test('error and retry',async()=>{
      fail=true;
      await go('my-statistics','.stats-error button');
      await frame().locator('.stats-error button').click();
      await frame().locator('#reportsChart').waitFor();
    });
    for(const f of ['training-center','training-curator','training-editor','leadership-tasks-team-preview','leadership-tasks-master-preview']){
      await test(f,async()=>{
        await open(f+'.html?preview=1');
        await page.locator(f.startsWith('training')?'#app':'.view.active').first().waitFor();
        await checkLayout(f);
        if(['training-center','leadership-tasks-master-preview'].includes(f))await capture(f);
      });
    }
    await test('remaining entry points',async()=>{
      for(const f of fs.readdirSync('.').filter(k=>k.endsWith('.html')&&!/test|^app|^training|^leadership-tasks-(team|master)/.test(k))){
        await open(f);
        if(!['index.html','calls-calendar.html','leadership-tasks-preview.html','candidate-center.html','norm-check.html','admin-task-marketplace.html'].includes(f)){
          if(!(await page.locator('#content').isVisible())) errors.push('content not visible '+f+' '+(await page.locator('body').innerText()).slice(-180));
        }
        if(f==='candidate-center.html')await page.waitForSelector('#list .empty');
        if(f==='recruitment-analytics.html'){
          assert.equal(await page.locator('.review-day-bar:visible').count(),7);
          await page.locator('#review-batches-chart').evaluate(el=>el.scrollIntoView({block:'center'}));
          assert.ok(await page.locator('.review-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
          await capture('recruitment');
        }
        if(f==='webapp-settings.html')await page.waitForSelector('.page-body input');
        await checkLayout(f);
      }
    });
    await test('unauthenticated SDK and motion preference',async()=>{
      anonymous=true;
      await open('app.html');
      await page.waitForSelector('#retry-bootstrap');
      await capture('gate');
      const field=()=>page.locator('#app-gate canvas').evaluate(el=>el.toDataURL());
      const a=await field();
      await page.waitForTimeout(140);
      assert.equal(hash(a),hash(await field()));
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.waitForTimeout(250);
      assert.notEqual(hash(a),hash(await field()));
    });
  }
  await page.close();
 };
 try{await Promise.all([project(1440,1000),project(390,844)])}finally{await browser.close()}
 const sources={};
 for(const dir of ['.','motion','ui','fonts']){
   for(const name of fs.readdirSync(dir).filter(f=>/\.(html|css|js|png|woff2|svg)$/.test(f))){
     const f=path.posix.join(dir,name);
     sources[f]=hash(/\.(png|woff2)$/.test(f)?fs.readFileSync(f):fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n'));
   }
 }
 const receipt={mode:'Playwright • Telegram SDK and API fixtures',sources,checks:checks.sort(),captures:captures.sort((a,b)=>a.file.localeCompare(b.file)),requests:[...new Set(requests.map(JSON.stringify))].sort().map(v=>JSON.parse(v)),errors};
 fs.writeFileSync(out+'/receipt.json',JSON.stringify(receipt,null,2)+'\n');
 console.log('Browser scenarios',checks.length,'screenshots',captures.length,'errors',errors.length);
 if(errors.length){console.error(errors.join('\n'));process.exitCode=1}
}
run().catch(e=>{console.error(e);process.exitCode=1});
