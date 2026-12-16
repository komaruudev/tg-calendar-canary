'use strict';
const API='https://tg-admin-bot-1k1g.onrender.com/api/norms';
const tg=window.Telegram?.WebApp;
const {state,esc,whole,keys}=NormModel;
let data, roster=[], day=NormLifecycle.moscowDate(), selected=0, mode=0, filter=0, q='', timeout, busy=false;
const compact=matchMedia('(max-width:970px)');
const $=id=>document.getElementById(id);
const paths={calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4',user:'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',grid:'M3 4h18v16H3z M3 9h18M3 14h18M10 9v11',search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',messages:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6q0-2 2-2M8 9h8m-8 4h5',time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',flag:'M5 22V4c6-5 8 4 15-1v11c-7 5-9-4-15 1',zap:'M14 2 4 14h7l-1 8 10-12h-7z',prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',ok:'m4 12 5 5L20 6',arrow:'M3 12h17m-6-6 6 6-6 6',list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',close:'M5 5l14 14m0-14L5 19',reset:'M4 11a8 8 0 1 1 2 7M4 4v7h7',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.5'};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const captions=['Репорты','Минуты','Мероприятия','Реагирования'],icons=['messages','time','flag','zap'];
const labels={good:'Выполнена',extra:'Перенорма',fail:'Не выполнена',partial:'Натянута',locked:'Освобождение',draft:'Черновик',wait:'Ожидает'};
const humanDate=()=>new Date(day+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:innerWidth<580?'short':'long',year:'numeric'}).replace(' г.','');
function setMode(k){mode=k;q='';filter=0;render()}
function pick(i){$('modal').close();selected=i;mode=0;render();if(compact.matches)scrollTo(0,0)}
function move(step){pick((selected+roster.length+step)%roster.length)}
function notify(s){clearTimeout(timeout);$('toast').hidden=false;$('toast').textContent=s;timeout=setTimeout(()=>$('toast').hidden=true,2400)}
function summary(){
 const eligible=roster.filter(a=>!a.locked),checked=eligible.filter(a=>a.saved),left=eligible.length-checked.length;
 const kinds=['good','extra','partial','fail'],counts=kinds.map(k=>checked.filter(a=>state(a).k===k).length);
 const decor=$('hero').querySelector('.ac-winter-banner-garland');
 $('hero').innerHTML=totals(eligible,counts,checked,kinds);
 if(decor)$('hero').append(decor);
}
const search=()=>`<label class="search">${icon('search')}<input type="search" aria-label="Поиск по нику" id="search" placeholder="Поиск по нику" oninput="q=this.value;renderList()"></label>`;
const tabs=()=>`<div class="tabs">${['Все','Осталось','Проверены'].map((txt,i)=>`<button onclick="filter=${i};renderList()" class="${filter===i?'active':''}">${txt}</button>`).join('')}</div>`;
function rosterPanel(){return `<aside class="panel"><div class="between"><h3>Администрация</h3>${compact.matches?`<button class="iconbtn" aria-label="Закрыть" onclick="$('modal').close()">${icon('close')}</button>`:`<small style="margin-right:8px">${roster.length}</small>`}</div>${search()}${tabs()}<div class="list" id="list"></div></aside>`}
function renderList(){
 const node=$('list');if(!node)return;
 document.querySelectorAll('.tabs button').forEach((el,i)=>el.classList.toggle('active',i===filter));
 const group=roster.filter(included);
 node.innerHTML=!group.length?mode?'<tr><td colspan="7" class="blank">Нет совпадений</td></tr>':'<div class="blank">Нет совпадений</div>':group.map(a=>{
 if(mode)return tableRow(a);
 const kind=a.locked?'locked':a.saved?state(a).k:a.v.some(Boolean)?'draft':'wait';
 return `<button class="person ${kind} ${a.i===selected?'active':''}" onclick="pick(${a.i})">${avatar(a)}<span><b>${a.name}</b><small style="color:var(--tone,var(--sub))">${a.locked||labels[kind]}${a.reduced?' · Сокращённая':''}</small></span>${a.i===selected?icon('next'):a.saved?icon('ok'):kind==='draft'?'<i class="dot"></i>':''}</button>`
 }).join('');
}
function fillList(){if($('search'))$('search').value=q;renderList();const el=document.querySelector('.person.active');if(el){const parent=el.parentElement;parent.scrollTop=el.offsetTop-parent.offsetTop-145}}
function drawer(){$('modal').innerHTML=rosterPanel();$('modal').showModal();fillList()}
const input=(a,i)=>`<input type="number" min="0" max="100000" step="any" inputmode="numeric" autocomplete="off" aria-label="${a.name} · ${captions[i]}" placeholder="—" onfocus="this.select()" data-i="${i}" data-id="${a.i}" value="${a.v[i]}" oninput="changeFact(this)" ${a.saved?'disabled':''}>`;
function meter(a,i){
 const n=a.norm[i],v=a.v[i],diff=whole(v)-n,percent=n?Math.min(100,Math.max(0,whole(v)/n*100)):100;
 if(v!=='' && (+v<0 || +v>100000))return '<span class="fail caption">От 0 до 100 000</span>';
 return `<span class="${v===''?'':diff>=0?'good':i<2&&diff>=-a.limits[i]?'partial':'fail'}"><span class="bar"><i style="width:${percent}%"></i></span><span class="caption">${v===''?'Норма '+n:diff>0?'Сверх нормы +'+diff:diff===0?'Выполнено':'Не хватает '+(-diff)}</span></span>`;
}
function field(a,i){return `<label class="field"><span class="row">${icon(icons[i])}${captions[i]}</span><span class="value">${input(a,i)}<small>/ ${a.norm[i]}</small></span><span id="meter${i}">${meter(a,i)}</span></label>`}
function changeFact(el){
 const a=roster[+el.dataset.id],i=+el.dataset.i;
 a.v[i]=el.value;
 a.operationId=null;
 NormLifecycle.update();
 if(state(a).k!=='fail')a.warn=null;
 if(mode)updateRow(a);else{$('meter'+i).innerHTML=meter(a,i);$('output').innerHTML=dial(a);renderList()}
}
function warning(a){
 if(state(a).k!=='fail')return '';
 if(a.saved)return `<div class="note" style="margin-top:8px">${a.warn===null?'Решение не указано':a.warn?'С предупреждением':'Без предупреждения'}</div>`;
 return `<div class="warning"><b>${mode?'Предупреждение?':'Начислить предупреждение?'}</b><div class="row">${[true,false].map(v=>`<button class="${v===a.warn?'active':''}" onclick="decide(${a.i},${v})">${v?'Да':'Нет'}</button>`).join('')}</div></div>`;
}
function decide(i,v){const a=roster[i];a.warn=v;a.operationId=null;NormLifecycle.update();if(mode)updateRow(a);else $('output').innerHTML=dial(a)}
function action(a){return a.saved?`<button class="secondary" onclick="resetAsk(${a.i})">${icon('reset')} ${mode?'Сбросить':'Сбросить и перепроверить'}</button>`:`<button class="primary" onclick="save(${a.i})" ${state(a).send?'':'disabled'}>${mode?'Зафиксировать':'Зафиксировать и перейти дальше'} ${icon(mode?'ok':'arrow')}</button>`}
function rules(a){
 const norm=a.admin.norm, d=norm.dynamic_discount||{};

 const reasons={index:'индекс опускался ниже 75%',days_on_role:'стаж был менее 14 дней',no_reprimands:'был получен выговор',no_serious_active_violations:'было серьёзное нарушение',weekly_complaints:'одобрено более трёх жалоб',no_similar_weekly_complaints:'повторилось аналогичное нарушение'};
 let text='';
 if(d.applied){
   text='<b>Сокращённый норматив активен.</b> ';
   if(!a.saved)text+='Перенорма от '+a.threshold+' репортов · ×'+String(a.multiplier/100).replace('.',',')+' · <b>+'+a.bonus+'</b>. ';
   if(norm.base_norm)text+='Базовые значения '+keys.map(k=>whole(norm.base_norm[k])).join(' / ')+'. ';
   if(d.stability_index!=null)text+='Индекс '+esc(d.stability_index)+'%. ';
   if(d.next_week_locked)text+='Со следующего понедельника действует стандартный норматив.';
 }else if(d.weekly_locked){
   text='<b>Сокращённый норматив приостановлен.</b> '+esc((d.weekly_lock_reasons||[]).map(k=>reasons[k]||k).join(', ')||'Изменился статус зелёной зоны');
 }
 return (text?'<div class="rule">'+text+'</div>':'');
}
function detail(a){
 const nav=`<div class="row"><button class="iconbtn mobile" aria-label="Состав" onclick="drawer()">${icon('list')}</button><button class="iconbtn" aria-label="Предыдущий" onclick="move(-1)">${icon('prev')}</button><button class="iconbtn" aria-label="Следующий" onclick="move(1)">${icon('next')}</button></div>`;
 return `<section class="sheet panel"><div class="who between"><div class="row nameWrap">${avatar(a)}<div><div class="idline"><h2>${a.name}</h2><span class="tag ${a.saved?'good':a.reduced?'partial':''}">${a.locked||(a.reduced?'Норма −'+a.discount+'%':a.saved?'Проверено':'На проверке')}</span></div><small>${a.role} · ${a.reduced?'Сокращённый норматив':'Стандартный норматив'}${a.saved?.norm_source||a.admin.norm.source?' · '+esc(a.saved?.norm_source||a.admin.norm.source):''}</small></div></div>${nav}</div>${rules(a)}${a.locked?`<div class="blank">${a.locked} · Ввод закрыт по одобренному заявлению.</div>`:`<div class="work"><div class="fields">${captions.map((_,i)=>field(a,i)).join('')}</div><div class="outputBox" id="output">${dial(a)}</div></div>`}</section>`
}
function verdict(a){const k=state(a).k;return `<span class="tag ${k}">${labels[k]}</span>${warning(a)}`}
function tableRow(a){return `<tr><td><button class="tableName" onclick="pick(${a.i})">${a.name}<small>${a.locked||(a.reduced?'Норма −'+a.discount+'%':a.saved?'Проверено':'Ожидает')}</small></button></td>${a.locked?'<td colspan="6" class="muted">Ввод закрыт</td>':captions.map((_,i)=>`<td>${input(a,i)} <small>/ ${a.norm[i]}</small></td>`).join('')+`<td id="res${a.i}">${verdict(a)}</td><td id="btn${a.i}">${action(a)}</td>`}</tr>`}
function updateRow(a){$('res'+a.i).innerHTML=verdict(a);$('btn'+a.i).innerHTML=action(a)}
function mass(){return `<section class="panel mass"><div class="between">${search()}${tabs()}<small>Нажмите на ник, чтобы открыть карточку</small></div><div class="tablewrap"><table><thead><tr>${['Администратор',...captions,'Результат','Действие'].map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody id="list"></tbody></table></div></section>`}
const avatar=a=>`<span class="avatar" aria-hidden="true">${esc(a.admin.nickname.split('_').map(s=>s[0]).join('').slice(0,2))}</span>`;
function totals(eligible,counts,checked,kinds){
 const blocks=Math.min(12,Math.max(1,checked.length));
 return `<div class="kpi"><span class="kname">Проверено за день</span><div class="between"><b>${checked.length} <small>/ ${eligible.length}</small></b><span class="bar"><i style="width:${100*checked.length/Math.max(1,eligible.length)}%"></i></span></div></div>`+kinds.map((k,i)=>`<div class="kpi ${k}"><span class="kname"><i></i>${labels[k]}</span><div class="between"><b>${counts[i]}</b><span class="blocks" aria-hidden="true">${Array.from({length:blocks},(_,j)=>`<span class="${j<Math.round(counts[i]*blocks/Math.max(1,checked.length))?'on':''}"></span>`).join('')}</span></div></div>`).join('')
}
function dial(a){
 const {done,pct,k,r,mp,over}=state(a);
 const exportFailed=a.saved?.export_status==='failed';
 const marks=Array.from({length:51},(_,i)=>`<path transform="rotate(${(i-25)*3.6} 120 118)" d="M120 15v${i%5===0?21:15}" stroke="${done&&i<Math.round(pct*.51)?'currentColor':'#464448'}" stroke-linecap="round" stroke-width="3.3"/>`).join('');
 return `<div class="between"><b>Итог проверки</b><small>${a.saved?'Сохранено':'Предпросмотр'}</small></div><div class="dial ${k}"><svg viewBox="0 0 240 136" fill="none" aria-hidden="true">${marks}<text x="120" y="106" fill="white" text-anchor="middle" style="font-size:43px;letter-spacing:-2px;font-weight:600">${done?pct+'%':'—'}</text></svg><h3>${!done?'Заполните показатели':k==='extra'?'Перенорма':'Норма '+labels[k].toLowerCase()}</h3></div><div class="bill"><div class="between">Репорты по факту<b>${a.v[0]!==''?r:'—'}</b></div><div class="between">За дополнительные МП<b>${a.v[2]?('+'+mp):'—'}</b></div><div class="between">За перенорму${a.multiplier>100&&!a.saved?' ×'+String(a.multiplier/100).replace('.',','):''}<b>${done?'+'+over:'—'}</b></div><div class="between sum">Итого в таблицу<b>${done?r+mp+over:'—'}</b></div></div> ${k==='partial'&&!a.saved?`<small class="note">Допустимый недобор до ${a.limits[0]} репортов и ${a.limits[1]} минут.</small>`:''}${exportFailed?'<small class="export-failed">Экспорт в таблицу не подтверждён</small>':""}${warning(a)}<div class="actions">${action(a)}</div>`
}
function included(a){return a&&a.admin.nickname.toLowerCase().includes(q.trim().toLowerCase())&&(filter===0||filter===1&&!a.saved&&!a.locked||filter===2&&a.saved||filter===3&&a.locked)}

function render(){
 const max=NormLifecycle.moscowDate();
 const min=new Date(Date.parse(max)-14*86400000).toISOString().slice(0,10);
 $('tools').innerHTML=`<label class="pill row date">${icon('calendar')}${humanDate()}${icon('down')}<input id="date" type="date" min="${min}" max="${max}" aria-label="Дата проверки" value="${day}" onchange="showDay(this.value)"></label><div class="modes"><button class="${mode?'':'active'}" onclick="setMode(0)">${icon('user')}Карточка</button><button class="${mode?'active':''}" onclick="setMode(1)">${icon('grid')}Массовый ввод</button></div>`;
 $('hero').hidden=false;
 summary();
 const wrap=document.querySelector('.tablewrap');
 const left=wrap?.scrollLeft||0;
 $('space').innerHTML=!roster.length?'<div class="blank">Нет администраторов для проверки</div>':
    mode?mass():`<div class="layout">${compact.matches?'':rosterPanel()}${detail(roster[selected])}</div>`;
 fillList();
 if(mode && left && document.querySelector('.tablewrap'))document.querySelector('.tablewrap').scrollLeft=left;
 NormLifecycle.update();
}

function notice(message='',retry=null,error=false,caption='Повторить'){
 const el=$('notice');
 el.hidden=!message;
 el.classList.toggle('error',error);
 el.textContent=message;
 if(retry){
   const button=document.createElement('button');
   button.textContent=caption;
   button.onclick=retry;
   el.append(button);
 }
}

async function showDay(date){
 if(busy)return;
 if($('date'))$('date').value=day;
 if(!date || (data && day===date))return;
 if(await NormLifecycle.confirmDiscard())await load(date);
}

async function load(date,merge=false){
 if(busy)return;
 busy=true;
 notice('Загружаю проверку…');
 try{
   const next=await NormLifecycle.request(API,{action:'bootstrap',mode:'curator',check_date:date});
   if(next.check_date!==date || !Array.isArray(next.admins))throw new Error('Сервер не подтвердил дату проверки.');
   const rows=next.admins.map((admin,i)=>NormModel.row(admin,i,next));
   const previous=roster[selected]?.id;
   if(merge && day===date){
     const drafts=new Map(roster.filter(isDraft).map(a=>[a.id,a]));
     for(const a of rows){
       const draft=drafts.get(a.id);
       if(!a.locked&&!a.saved&&draft){
         a.v=draft.v;
         a.operationId=draft.operationId;
         if(state(a).k==='fail')a.warn=draft.warn;
       }
     }
   }
   data=next;
   day=date;
   roster=rows;
   selected=(merge && rows.find(a=>a.id===previous) || rows.find(editable) || rows[0])?.i??0;
   if(!merge){q='';filter=0;}
   notice();
   render();
 }catch(error){
   notice(error.message,()=>merge?load(day,true):showDay(date),true);
 }finally{busy=false;}
}

const editable=a=>!a.saved&&!a.locked;
const isDraft=a=>editable(a)&&a.v.some(v=>v!=='');
async function save(i){
 const a=roster[i];
 if(busy||!state(a).send)return;
 busy=true;
 notice('Сохраняю результат…');
 try{
   const {entry}=await NormLifecycle.request(API,NormModel.submission(a,day));
   if(!entry?.entry_id)throw new Error('Сервер не подтвердил сохранение. Повторите запрос.');
   roster[i]=NormModel.row({...a.admin,check:entry},i,data);
   const next=roster.slice(i+1).find(editable)||roster.find(editable);
   selected=entry.duplicate?i:next?.i??i;
   render();
   notice();
   if(entry.export_status==='failed')notice('Результат сохранён. Экспорт в таблицу не подтверждён.',null,true);
   else notify(entry.duplicate?'Показан уже сохранённый результат':entry.export_status==='completed'?'Результат записан в таблицу':'Результат сохранён. Запись в таблицу идёт в фоне.');
   if(mode && next && !entry.duplicate && included(next))document.querySelector(`[data-id="${next.i}"][data-i="0"]`)?.focus();
 }catch(error){
   notice(error.message+' Введённые данные сохранены в форме.',()=>load(day,true),true,'Обновить список');
 }finally{busy=false;}
}

async function resetAsk(i){
 const a=roster[i];
 if(busy||!a.saved)return;
 busy=true;
 try{
   const message='Сбросить проверку '+a.admin.nickname+' за '+humanDate()+' и разрешить повторный ввод?';
   const yes=await new Promise(resolve=>tg?.showConfirm?tg.showConfirm(message,resolve):resolve(window.confirm(message)));
   if(!yes)return;
   notice('Сбрасываю проверку…');
   const {reset}=await NormLifecycle.request(API,{action:'reset_daily',entry_id:a.saved.entry_id,check_date:day,telegram_id:a.id});
   if(!reset)throw new Error('Сервер не подтвердил сброс.');
   roster[i]=NormModel.row({...a.admin,check:null},i,data);
   selected=i;
   render();
   const issues=[];
   if(reset.report_penalty_conflict)issues.push('Штраф в K изменён вручную и оставлен без изменений.');
   if(reset.days_without_norm_conflict)issues.push('День без нормы в Y изменён вручную и оставлен без изменений.');
   if(reset.legacy_discipline_unknown)issues.push('Старое взыскание оставлено без изменений.');
   if(reset.discipline_conflict)issues.push('Предупреждение изменено вручную и оставлено без изменений.');
   notice(issues.length?'Проверка сброшена. '+issues.join(' '):'',null,!!issues.length);
   if(!issues.length)notify('Проверка сброшена. Можно ввести данные заново.');
 }catch(error){
   notice(error.message+' Обновите список для сверки.',()=>load(day,true),true,'Обновить список');
 }finally{busy=false;}
}

$('modal').onclose=()=>{if(!$('modal').open)$('modal').innerHTML=''};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.i!==undefined){const i=+e.target.dataset.i,id=+e.target.dataset.id;e.preventDefault();if(i===3){if(state(roster[id]).send)save(id);else if(state(roster[id]).k==='fail')notify('Выберите, начислять ли предупреждение')}else document.querySelector('[data-id="'+id+'"][data-i="'+(i+1)+'"]')?.focus()}});
compact.addEventListener('change',()=>{
 if(!busy && data){$('modal').close();render();}
});
NormLifecycle.configure(()=>({editable:roster.some(isDraft)}));
if(tg?.initData){
 tg.ready();
 tg.expand();
 load(day);
}else notice('Откройте проверку из Telegram-бота.',null,true);
