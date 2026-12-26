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
    page.setDefaultTimeout(7500);
    const base=process.argv.find(v=>v.startsWith('https://'))||'http://127.0.0.1:'+server.address().port+(admin?'/admin-demo':'/demo')+'/app.html';
    await page.goto(base);
    await page.waitForSelector('#quick-grid');
    const sections=await page.evaluate(()=>window.demoFixtures.shell.sections);
    assert.equal(await page.evaluate(()=>window.demoFixtures.shell.viewer.is_master),!admin);
    if(admin){
      assert.deepEqual(sections.filter(s=>s.allowed).map(s=>s.id),['my-statistics','additional-tasks']);
      assert.equal(await page.locator('.welcome .role-badge').innerText(),'Администратор');
      assert.deepEqual(await page.evaluate(async()=>[
        window.Telegram.WebApp.initDataUnsafe.user.id,window.demoFixtures.tasks.viewer.is_master,
        (await fetch('/api/admin/overview')).status,(await fetch('/api/logs/interactions')).status
      ]),[404,false,403,403]);
    }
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
