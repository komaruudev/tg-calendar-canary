const assert=require('node:assert/strict');
const path=require('node:path');
const os=require('node:os');

// Use Chromium's touch pipeline so the browser scrolls the actual iframe.
module.exports=async function checkMotion(page){
  const cdp=await page.context().newCDPSession(page);
  const dock=page.locator('.app-dock');
  const main=page.locator('#app-main');
  const touch=(type,y,x=117)=>cdp.send('Input.dispatchTouchEvent',{
    type,touchPoints:y==null?[]:[{x,y}]
  });
  const startY=390;
  const displacement=el=>parseFloat(el.style.translate.split(' ')[1])||0;
  const settle=async content=>{
    await content.evaluate(el=>new Promise((resolve,reject)=>{
      const start=performance.now();
      function check(){
        if(!el.style.translate)resolve();
        else if(performance.now()-start>1200)reject(Error('Spring did not settle'));
        else requestAnimationFrame(check);
      }
      check();
    }));
  };
  async function pull(content,edge){
    const sign=edge==='top'?1:-1;
    await content.evaluate((el,top)=>{
      const doc=el.ownerDocument;
      doc.defaultView.scrollTo(0,top?0:doc.documentElement.scrollHeight);
    },sign===1);
    await page.waitForTimeout(100);
    const before=await dock.boundingBox();
    await touch('touchStart',startY);
    for(let i=1;i<=7;i++)await touch('touchMove',startY+20*i*sign);
    const held=await content.evaluate(displacement);
    await touch('touchEnd');
    assert.ok(held*sign>8 && held*sign<56,edge+' offset '+held);
    assert.deepEqual(await dock.boundingBox(),before);
    await settle(content);
    assert.equal(await content.evaluate(displacement),0);
    assert.ok(await content.evaluate((el,top)=>{
      const doc=el.ownerDocument.documentElement;
      return (top?doc.scrollTop:doc.scrollHeight-doc.clientHeight-doc.scrollTop)<2;
    },sign===1));
  }
  assert.equal(await page.locator('html.elastic-edges').count(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.waitForSelector('html.elastic-edges');
  await pull(main,'bottom');
  await page.mouse.move(150,390);
  await page.mouse.wheel(0,125);
  await page.waitForFunction(()=>parseFloat(document.querySelector('#app-main').style.translate.split(' ')[1])<-1);
  await settle(main);
  await pull(main,'top');
  // The personal catalog can fit on a single screen.
  if(await main.evaluate(()=>document.documentElement.scrollHeight-innerHeight>220)){
    await main.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight-innerHeight-220));
    await touch('touchStart',510);
    for(let i=1;i<=5;i++)await touch('touchMove',510-i*28);
    await touch('touchEnd');
    await page.waitForFunction(()=>parseFloat(document.querySelector('#app-main').style.translate.split(' ')[1])<-1);
    await settle(main);
  }
  await touch('touchStart',510);
  for(let i=1;i<=5;i++)await touch('touchMove',510+i*4,117+i*30);
  assert.equal(await main.evaluate(displacement),0);
  await touch('touchEnd');
  const changed=await page.evaluate(async()=>{
    document.querySelector('.app-dock [data-view=profile]').click();
    await new Promise(requestAnimationFrame);
    return ['#app-main','.dock-selection span','.profile-hero .avatar'].map(s=>document.querySelector(s).getAnimations().length);
  });
  // From the catalog (no selected tab) the pill has no prior position.
  assert.ok(changed[0]);
  assert.equal(changed[2],0,'Only animate the route once');
  const moving=await page.evaluate(async()=>{
    document.querySelector('.app-dock [data-view=home]').click();
    await new Promise(requestAnimationFrame);
    return document.querySelector('.dock-selection span').getAnimations().length;
  });
  assert.ok(moving);
  await page.waitForTimeout(650);
  if(process.argv.includes('--captures')){
    await page.screenshot({path:path.join(os.tmpdir(),page.url().includes('admin-demo')?'admin-home.png':'master-home.png')});
  }
  await dock.locator('[data-section=my-statistics]').tap();
  const frame=page.frameLocator('#module-container iframe.frame-enter');
  const stats=frame.locator('main.workspace-main');
  await frame.locator('#reportsChart').waitFor();
  await frame.locator('html.elastic-edges').waitFor();
  await page.waitForTimeout(500);
  await pull(stats,'bottom');
  await pull(stats,'top');
  // Hold the real response to verify that a slow connection cannot leave
  // an empty area between the two personal tabs.
  let release;
  const waiting=new Promise(resolve=>{ release=resolve; });
  const tasks='**/admin-task-marketplace.html*';
  await page.route(tasks,async route=>{await waiting;await route.continue();},{times:1});
  await dock.locator('[data-section=additional-tasks]').tap();
  try{
    await page.locator('#module-container iframe.preparing').waitFor({state:'attached'});
    await page.waitForTimeout(200);
    assert.ok(await frame.locator('#reportsChart').isVisible());
    assert.equal(await page.locator('#module-title').innerText(),'Моя статистика');
  }finally{release();}
  await frame.locator('.catalog-card').first().waitFor();
  assert.equal(await page.locator('#module-container iframe').count(),1);
  await dock.locator('[data-view=profile]').tap();
  await page.locator('[data-preference=reduce_motion]').tap();
  await page.locator('html.reduce-motion:not(.elastic-edges)').waitFor();
  await dock.locator('[data-view=home]').tap();
  await touch('touchStart',510);
  await touch('touchMove',590);
  await touch('touchMove',640);
  assert.equal(await main.evaluate(displacement),0);
  await touch('touchEnd');
  assert.equal(await main.evaluate(el=>el.getAnimations({subtree:true}).length),0);
  await cdp.detach();
  console.log('Motion ok: dock, transitions, shell + iframe springs, horizontal gesture, reduced motion');
};
