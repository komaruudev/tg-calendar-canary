(() => {
  'use strict';
  // The embedded screen has its own loading state. Hand off as soon as its
  // document starts, without waiting for charts, fonts and the iframe load.
  const container=window.frameElement?.parentElement;
  if(container?.id==='module-container'){
    const loading=container.ownerDocument.getElementById('module-loading');
    if(loading)loading.hidden=true;
  }
  const {shell,stats,tasks}=window.demoFixtures;
  const native=window.demoNative;
  if(native){
    const tg=window.Telegram.WebApp;
    for(const key of ['BackButton','HapticFeedback'])if(native[key])tg[key]=native[key];
    for(const key of ['onEvent','offEvent','expand','requestFullscreen','exitFullscreen','isVersionAtLeast']){
      if(native[key])tg[key]=native[key].bind(native);
    }
    for(const key of ['safeAreaInset','contentSafeAreaInset','isFullscreen']){
      Object.defineProperty(tg,key,{get:()=>native[key]});
    }
  }
  const json=(data,status=200)=>new Response(JSON.stringify(status===200?
    {status:'success',data}:{status:'error',message:'Демо-режим. Запись на сервер отключена.'}),
    {status,headers:{'Content-Type':'application/json'}});
  window.fetch=async (input,opts={})=>{
    const path=new URL(input.url||input,location.href).pathname;
    if(opts.signal?.aborted)throw new DOMException('Aborted','AbortError');
    const body=typeof opts.body==='string'?JSON.parse(opts.body):{};
    const action=body.action;
    if(path==='/api/app'){
      if(action==='bootstrap')return json(shell);
      if(action==='save_preferences'){
        Object.assign(shell.preferences,body.preferences);
        return json({preferences:shell.preferences});
      }
    }
    if(path==='/api/webapp/viewer')return json(shell.viewer);
    if(path==='/api/admin/tasks'&&action==='bootstrap')return json(tasks);
    if(path==='/api/norms'&&action==='bootstrap')return json({...stats[path],check_date:body.check_date});
    if(stats[path]&&(!action||action==='snapshot'||action==='bootstrap'))return json(stats[path]);
    return json(null,403);
  };
})();
