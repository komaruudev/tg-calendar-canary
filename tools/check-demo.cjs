const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const http=require('node:http');
const admin=process.argv.includes('--admin');
const server=http.createServer((req,res)=>{
  const file=new URL(req.url,'http://localhost').pathname.slice(1);
  if(!/^(?:(?:admin-demo|demo|fonts|ui|motion)\/)?[\w.-]+\.(?:html|css|js|png|svg|woff2)$/.test(file)||!fs.existsSync(file)){
    res.writeHead(404);res.end();return;
  }
  res.setHeader('content-type',({js:'text/javascript',html:'text/html; charset=utf-8',css:'text/css',svg:'image/svg+xml',png:'image/png',woff2:'font/woff2'})[file.split('.').pop()]);
  fs.createReadStream(file).pipe(res);
});
async function check(){
  const browser=await chromium.launch(process.platform==='win32'?{channel:'chrome'}:{});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const failures=[];
    page.on('pageerror',e=>failures.push(e.message));
    page.on('console',m=>{if(/Content Security Policy|CORS policy/.test(m.text()))failures.push(m.text().slice(0,200))});
    page.on('request',r=>{if(r.url().includes('onrender.com'))failures.push('Render request')});
    page.setDefaultTimeout(15000);
    const base=process.argv.find(v=>v.startsWith('https://'))||'http://127.0.0.1:'+server.address().port+(admin?'/admin-demo':'/demo')+'/app.html';
    // Telegram Web hosts the Mini App in an iframe. Its tools are nested
    // one level further and must still obtain their context from the shell.
    if(admin){
      // Reproduce a cached response from before the personal-only catalog.
      await page.route('**/admin-demo/fixtures.js*',route=>route.fulfill({
        contentType:'text/javascript',
        body:fs.readFileSync('admin-demo/fixtures.js','utf8')+
          'window.demoFixtures.shell.sections.push({id:"logs",title:"Логи",group:"settings",path:"logs.html",allowed:false});'
      }),{times:1});
    }
    await page.setContent('<iframe width="390" height="800"></iframe>');
    await page.locator('iframe').evaluate((frame,url)=>frame.src=url,base);
    const embedded=page.frameLocator('iframe');
    await embedded.locator('#quick-grid').waitFor();
    assert.equal(await embedded.locator('.welcome .role-badge').innerText(),admin?'Администратор':'Главный администратор');
    if(admin){
      await embedded.locator('.app-dock [data-view=profile]').click();
      await embedded.locator('#app-main [data-view=catalog]').click();
      assert.equal(await embedded.locator('.locked').count(),0);
      assert.equal(await embedded.locator('#catalog-results .tool').count(),2);
      assert.equal(await embedded.locator('body').evaluate(()=>window.AdminControlApp.navigate('logs.html')),false);
    }
    await embedded.locator('.app-dock [data-section=my-statistics]').click();
    const child=embedded.frameLocator('#module-container iframe');
    await child.locator('#reportsChart').waitFor();
    assert.equal(await child.locator('body').evaluate(()=>window.AdminControlEmbed.viewer.is_master),!admin);
    console.log('Embedded shell and nested bridge ok');
    await page.goto(base);
    await page.waitForSelector('#quick-grid');
    const sections=await page.evaluate(()=>window.demoFixtures.shell.sections);
    assert.equal(await page.evaluate(()=>window.demoFixtures.shell.viewer.is_master),!admin);
    if(admin){
      assert.deepEqual(sections.map(s=>s.id),['my-statistics','additional-tasks']);
      assert.ok(sections.every(s=>s.allowed));
      assert.equal(await page.locator('.welcome .role-badge').innerText(),'Администратор');
      assert.doesNotMatch(await page.locator('#app-main').innerText(),/Master ID/);
      await page.locator('.app-dock [data-view=profile]').click();
      assert.doesNotMatch(await page.locator('#app-main').innerText(),/закрыт|Master ID|Настройки системы/i);
      await page.locator('#app-main [data-view=catalog]').click();
      assert.deepEqual(await page.locator('#catalog-results .tool').evaluateAll(all=>all.map(t=>t.dataset.section)),
        ['my-statistics','additional-tasks']);
      await page.locator('.app-header [data-view=catalog]').click();
      assert.equal(await page.locator('#catalog-results .tool').count(),2);
      assert.equal(await page.locator('.locked,[data-group]').count(),0);
      assert.doesNotMatch(await page.locator('#app-main').innerText(),/закрыт/i);
      await page.locator('#catalog-search').fill('Логи');
      assert.equal(await page.locator('#catalog-results .tool').count(),0);
      await page.locator('#catalog-search').fill('');
      assert.deepEqual(await page.evaluate(async()=>[
        window.Telegram.WebApp.initDataUnsafe.user.id,window.demoFixtures.tasks.viewer.is_master,
        (await fetch('/api/admin/overview')).status,(await fetch('/api/logs/interactions')).status
      ]),[404,false,403,403]);
    }else assert.equal(sections.length,16);
    console.log('Demo',await page.locator('#server-label').innerText(),sections.length);
    for(const section of sections){
      await page.locator('.app-header [data-view=catalog]').click();
      await page.locator('#catalog-results [data-section="'+section.id+'"]').click();
      if(!section.allowed){
        await page.locator('#access-dialog[open]').waitFor();
        await page.locator('#confirm-access').click();
        console.log(section.id,'locked');
        continue;
      }
      const frame=page.frameLocator('#module-container iframe');
      try{
        const selector=({'norm-check':'.sheet','my-statistics':'#reportsChart','additional-tasks':'.catalog-card',candidates:'#list .empty','leadership-tasks':'.access-card'})[section.id]||'#content';
        await frame.locator(selector).first().waitFor();
        if(section.id==='my-statistics')assert.equal(await frame.locator('#reports-data li').count(),7);
        console.log(section.id,'ok');
      }catch{failures.push([section.id,(await frame.locator('body').innerText()).slice(0,200)])}
      await page.locator('#module-back').click();
    }
    await require('./check-motion.cjs')(page);
    assert.deepEqual(failures,[]);
  }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()));
