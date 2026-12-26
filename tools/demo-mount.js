// Included inside the preview shell by build-demo.cjs. Only the incoming
// document owns the bridge. The outgoing one remains inert until first paint.
function mountModule(target) {
  const holder=$('module-container');
  const view=$('module-view');
  const previous=state.frame;
  const expanded=state.moduleExpanded;
  clearTimeout(frameTimer);
  if(previous){
    try{previous.contentWindow.AdminControlEmbed?.dispose();}catch{}
    if(previous.classList.contains('preparing'))previous.remove();
    else previous.inert=true;
  }
  const frame=document.createElement('iframe');
  frame.title=target.section.title;
  frame.referrerPolicy='no-referrer';
  frame.setAttribute('allow','clipboard-write');
  frame.className='preparing';
  frame.inert=true;
  state.frame=frame;
  frame.addEventListener('load',()=>{
    if(state.frame!==frame)return;
    let current;
    try{current=resolveTarget(frame.contentWindow.location.href);}catch{}
    if(!current){frameError('Этот переход недоступен в едином приложении.');return;}
    clearTimeout(frameTimer);
    requestAnimationFrame(()=>{
      if(state.frame!==frame)return;
      state.section=current.section;
      state.moduleURL=current.url.href;
      state.view='module';
      $('module-title').textContent=current.section.title;
      $('module-subtitle').textContent=model.GROUPS[current.section.group]||'Раздел';
      $('module-loading').hidden=true;
      $('app-main').hidden=true;
      view.hidden=false;
      document.body.classList.add('module-open');
      setModuleDock(current);
      setModuleExpanded(expanded);
      for(const child of [...holder.children])if(child!==frame)child.remove();
      frame.inert=false;
      frame.className='frame-enter';
      rememberSection(current.section.id);
      updateDock(current.section.id);
      updateNativeBack(true);
      window.dispatchEvent(new Event('demo-module-visible'));
    });
  });
  frame.src=target.url.href;
  holder.append(frame);
  frameTimer=setTimeout(()=>{
    if(state.frame===frame)frameError('Раздел загружается дольше обычного. Попробуйте открыть его снова.');
  },20000);
}
