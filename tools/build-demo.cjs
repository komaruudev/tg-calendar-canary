// Build a standalone copy. The production shell never imports demo code.
const fs = require('node:fs');
const model = require('../admin-app-model.js');
const {shell, stats, tasks, sdk} = require('./fixtures.cjs');
process.chdir(require('node:path').resolve(__dirname, '..'));
const read = f => fs.readFileSync(f, 'utf8').replace(/\r/g,'');
const admin=process.argv.includes('--admin');
const dir=admin?'admin-demo':'demo';
const revision=require('./demo-release.cjs');
fs.mkdirSync(dir, {recursive:true});
const write = (file,body) => fs.writeFileSync(dir+'/'+file,body.replace(/[ \t]+$/gm,'').trimEnd()+'\n');
shell.server.name = 'Ярославль · Демо';
shell.sections.find(s=>s.id==='logs').allowed=true;
for(const [id,title,description,icon,group='analytics'] of [
  ['calls-statistics','Статистика обзвонов','Результаты и площадки','phone'],
  ['recruitment-analytics','Аналитика набора','Заявки и назначения','chart'],
  ['duties','Дежурства','Покрытие и состав','calendar'],
  ['violations','Нарушения','История и влияние на индекс','shield'],
  ['complaints','Жалобы','Причины и повторяемость','messages'],
  ['norm-settings','Настройка нормативов','Правила и исключения','sliders','settings'],
  ['webapp-settings','Редактор WebApp','Видимость блоков','layout','settings']
])shell.sections.push({id,path:id+'.html',title,description,icon,group,allowed:true});
const admins=stats['/api/admin/overview'].admins;
for(const [i,admin] of admins.entries()){
  const data=structuredClone(stats['/api/dashboard/101']);
  const daily=[[20,60,50,70,40,40,0],[31,55,33,49,26,12,16],[15,26,0,38,10,9,0]][i];
  Object.assign(data,{nickname:admin.nickname,role:admin.role,group_header:admin.group_header,
    reports_daily:daily,reports_week:daily.reduce((a,b)=>a+b),activity_coef:admin.norm_percent,
    feature_access:{admin_task_marketplace:true}});
  Object.assign(data.performance_index,{value:admin.stability_index,zone:admin.zone,help_rating:admin.help_rating});
  data.reduced_norm.active=admin.reduced_norm;
  stats['/api/admin/dashboard/'+admin.telegram_id]=data;
  if(i===0)stats['/api/dashboard/101']=data;
}
stats['/api/admin/overview'].feature_access.admin_task_marketplace=true;
stats['/api/duties/statistics'].summary={planned_coverage_percent:96,actual_coverage_percent:88,uncovered_minutes:86};
stats['/api/logs/interactions'].entries=[{action:'Проверка нормы',actor_nick:'Demo_Admin',actor_id:101,timestamp:'26.12.2026 18:00',category:'norms',status:'success'}];
const data={shell,stats,tasks};
if(admin){
  const id=404;
  const nickname='Alex_Morozov';
  const role='Администратор';
  shell.viewer={telegram_id:id,nickname,role_title:role,username:'admin_preview',is_master:false,is_leader:false};
  shell.sections=shell.sections.filter(section=>section.allowed && section.group==='personal');
  tasks.viewer={user_id:id,is_master:false,is_leader:false};
  data.stats={['/api/dashboard/'+id]:{...stats['/api/dashboard/101'],nickname,role,group_header:'АДМИНИСТРАТОРЫ',
    reduced_norm:{available:false,active:false}}};
  for(const file of ['runtime.js','native.js'])write(file,read('demo/'+file));
}
write('fixtures.js','window.demoFixtures = '+JSON.stringify(data,null,2)+';\n');
// Telegram Web embeds the shell itself. Only app.html starts the local
// fixture session. Nested tools still receive the active shell's bridge.
const demoSDK=sdk.replace('window.parent===window',"location.pathname.endsWith('/app.html')")
  .replace('id:101','id:'+shell.viewer.telegram_id).replace('demo_profile',shell.viewer.username);
write('sdk.js',demoSDK);
write('admin-app-bridge.js',read('admin-app-bridge.js').replace("='admin-app-modules.css","='../admin-app-modules.css"));
if(!admin)write('leadership-tasks-preview.js',read('leadership-tasks-preview.js')
  .replace("URL_PARAMS.get('preview') === '1'","true").replace('leadership-task-preview-v4','canary-demo-tasks-v1'));
let app=read('admin-app.js').replaceAll('admin-app-recent:', dir+'-recent:');
app=app.replace(/  function mountModule\(target\) \{[\s\S]*?(?=  async function openSection)/,
  read('tools/demo-mount.js').replace('frame.src=target.url.href;',`target.url.searchParams.set('build','${revision}');\n  frame.src=target.url.href;`));
if(admin){
  app=app.replace(/<p class="home-note">.*?<\/p>/,'')
    .replace('data.sections=model.sections(data.sections);',
      "data.sections=model.sections(data.sections).filter(s=>s.allowed && ['my-statistics','additional-tasks'].includes(s.id));")
    .replace('Закрытые разделы отмечены замком. ','')
    .replace('Каталог доступных и закрытых инструментов','Каталог доступных инструментов')
    .replace(/<div class="filters" aria-label="Категория разделов">.*?<\/div>/,'')
    .replace('else lockSection(matching);','else if(matching)lockSection(matching);');
}
write('admin-app.js',app);
const files=admin?shell.sections.map(s=>s.path):model.FILES;
for(const file of ['app.html',...files]){
  let html=read(file).replace(/(src|href)="(?!https:|#|admin-app-bridge\.js|admin-app\.js|leadership-tasks-preview\.js)([^"]+?\.(?:css|js|woff2|svg)(?:\?[^"]*)?)"/g,'$1="../$2"');
  const telegram='<script src="https://telegram.org/js/telegram-web-app.js"></script>';
  html=html.replace(telegram,(file==='app.html'?telegram:'')+
    '\n  <script src="fixtures.js"></script>\n  <script src="sdk.js"></script>\n  <script src="runtime.js"></script>')
    .replace("connect-src 'self' https://tg-admin-bot-1k1g.onrender.com","connect-src 'none'")
    .replace('<head>',`<head>
  <meta name="robots" content="noindex">
  <meta http-equiv="Content-Security-Policy" content="connect-src 'none'; form-action 'none'; base-uri 'none'">`)
    .replace('<title>','<title>Демо · ')
    .replace(/src="(runtime|fixtures|sdk|admin-app)\.js(?:\?[^"]*)?"/g,`src="$1.js?v=${revision}"`)
    .replace('</head>',`  <link rel="stylesheet" href="../motion/navigation.css?v=${revision}">
  <script src="../motion/navigation.js?v=${revision}" defer></script>
</head>`);
  if(file==='app.html')html=html.replace(telegram,telegram+'\n  <script src="native.js"></script>')
    // The Telegram Web SDK inserts an empty style element inside an iframe.
    .replace("style-src 'self';","style-src 'self' 'sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=';");
  write(file,html);
}
