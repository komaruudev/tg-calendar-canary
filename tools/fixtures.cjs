// Browser-test data. Served only by Playwright routing in verify.cjs.
const {execFileSync}=require('node:child_process');
const paths=['/api/admin/overview','/api/inactive/overview','/api/norms','/api/dashboard/101','/api/admin/dashboard/202'];
const stats=JSON.parse(execFileSync(process.env.PYTHON || (process.platform==='win32'?'python':'python3'),
  ['-c','import json,sys; from tools.admin_stats_fixtures import statistics; print(json.dumps({p:statistics(p,101) for p in sys.argv[1:]}))',...paths],{encoding:'utf8'}));
const sample={date_from:'01.12.2026',date_to:'26.12.2026',updated_at:'26.12.2026 18:00'};
Object.assign(stats,{
 '/api/calls/statistics':{periods:{month:{...sample,total:20,confirmed:17,passed:12,platforms:[{platform:'vk',total:11},{platform:'discord',total:9}]}}},
 '/api/complaints/statistics':{...sample,admins:[],levels:[],total_complaints:0,similar_complaints:0,similar_percent:0,unique_admins_count:0,red_zone_count:0,yellow_zone_count:0},
 '/api/duties/statistics':{...sample,summary:{},current_on_server:[],current_duty:[],daily:[],staff:[]},
 '/api/candidates':{...sample,summary:{},removed:[],candidates:[],removal_reasons:[]},
 '/api/logs/interactions':{...sample,entries:[]},
 '/api/supervisors':{...sample,summary:{},positions:[],directions:[],applications:[],active_assignments:[]},
 '/api/violations/statistics':{...sample,admins:[],recent:[],levels:[],severity:{}},
 '/api/webapp/settings':{pages:[{label:'Моя статистика',key:'dashboard',blocks:[{label:'Репорты за неделю',key:'weekly_reports',enabled:true}]}]},
 '/api/recruitment/analytics':{...sample,period:{date_from:'2026-12-01',date_to:'2026-12-26'},application_period:{
   applications_count:81,approved_count:60,rejected_count:21,approval_rate:74.1,selected_from:'2026-12-01',selected_to:'2026-12-26',
   first_application_date:'2026-12-11',last_application_date:'2026-12-19'
 },kpis:{applied:81,approved:60,rejected:21,approval_rate:74.1,administrators:41,administrator_rate:50.6},review_batches:[7,15,12,9,13,18,7].map((count,i)=>({date:'2026-12-'+(13+i),count})),candidates:[]}
});
const sdk="(()=>{const events=new Map();const button=()=>({show(){return this},hide(){return this},enable(){return this},disable(){return this},showProgress(){return this},hideProgress(){return this},setParams(){return this},setText(){return this},onClick(fn){events.set('mainButtonClicked',fn);return this},offClick(fn){if(events.get('mainButtonClicked')===fn)events.delete('mainButtonClicked');return this}});window.Telegram={WebApp:{initData:window.parent===window?'qa-signed-data':'',initDataUnsafe:{user:{id:101,first_name:'Demo',username:'demo_profile'}},version:'9.6',platform:'tdesktop',ready(){},expand(){},setHeaderColor(){},setBackgroundColor(){},setBottomBarColor(){},isVersionAtLeast(){return true},onEvent(key,fn){events.set(key,fn)},offEvent(key,fn){if(events.get(key)===fn)events.delete(key)},MainButton:button(),SecondaryButton:button(),BackButton:button(),HapticFeedback:{impactOccurred(){},notificationOccurred(){},selectionChanged(){}},close(){},openLink(){},openTelegramLink(){}}}})();";
const entries=[
  ['administration','admin-overview','Администрация','Состав и показатели команды','users','analytics'],
  ['my-statistics','dashboard','Моя статистика','Личные показатели и норматив','chart','personal'],
  ['norm-check','norm-check','Проверка нормы','Дневные показатели администрации','clipboard'],
  ['candidates','candidate-center','Центр кандидатов','Заявки, обзвоны и назначения','user'],
  ['supervisors','supervisors','Следящие','Распределение по направлениям','network'],
  ['additional-tasks','admin-task-marketplace','Дополнительные задания','Задания, бонусы и история','sparkles','personal'],
  ['inactive-statistics','inactive-overview','Неактивы','Календарь и история отсутствий','calendar','analytics'],
  ['leadership-tasks','leadership-tasks-preview','Задачник руководства','План работы и отчёты','checklist'],
  ['logs','logs','Логи','Журнал действий','history','settings',false]
];
const sections=entries.map(([id,path,title,description,icon,group='management',allowed=true])=>({id,path:path+'.html',title,description,icon,group,allowed}));
const viewer={telegram_id:101,nickname:'Demo_Admin',role_title:'Главный администратор',username:'demo_profile',is_master:true};
const preferences={pinned_sections:null,task_notifications:true,norm_notifications:false,reduce_motion:false};
const shell={server:{name:'Ярославль',number:68},sections,viewer,preferences,preferences_available:true};
const tasks={viewer:{user_id:900,is_master:true,is_leader:true},wallet:{report_balance:1400,index_bonus_total:4,weekly_limit:1000,weekly_used:800,weekly_remaining:200,weekly_reset_at:'2026-11-08T21:00:00+00:00'},task_profile:{title:'Новичок',xp:80,next_level:{title:'Активный'},xp_to_next:20},templates:[],all_templates:[],assignments:[],own_assignments:[],evidence:[],level_settings:[],review_history:[],progress_events:[]};
tasks.viewer={user_id:101,is_master:false,is_leader:false};
tasks.templates=['Провести мероприятия','Ночное дежурство'].map((title,i)=>({
  title,template_id:'test-'+i,reward_reports:150*(i+1),reward_xp:20,target_count:1,
  verification_mode:'evidence_review',deadline_hours:24,description:i?'Приложите скриншоты дежурства.':'Проведите пять мероприятий и приложите скриншоты.',
  instructions:'Приложите подтверждение каждого действия.'
}));
module.exports={sdk,stats,shell,tasks};
