// Run with node tools/demo-bot.cjs from the checkout. Token stays in memory.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const admin = process.argv.includes('--admin');
const dir = admin?'admin-demo':'demo';
const username = admin?'yaroslavl68test_app':'Yaroslavl68UXTesting_Bot';
const command = new RegExp('^/(?:start|demo)(?:@'+username+')?(?:\\s|$)','i');
const state = path.resolve(__dirname, '../.git/'+dir+'-worker.json');
const button = { text:'Открыть демо', web_app:{url:'https://komaruudev.github.io/tg-calendar-canary/'+dir+'/app.html?build='+require('./demo-release.cjs')} };
const worker = process.argv.includes('--poll');
let token = process.env.DEMO_BOT_TOKEN;
delete process.env.DEMO_BOT_TOKEN;

async function api(method, body={}) {
  const res = await fetch('https://api.telegram.org/bot'+token+'/'+method, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(body), signal:AbortSignal.timeout(35000)
  });
  const data = await res.json();
  if (!data.ok) throw Object.assign(new Error(method), {status:data.error_code});
  return data.result;
}
function report(status) {
  fs.writeFileSync(state,JSON.stringify({pid:process.pid,status,time:new Date()}));
}
async function poll(){
  let offset=0, first=true;
  for (;;) {
    try {
      const updates = await api('getUpdates',{offset,timeout:first?0:20,allowed_updates:['message']});
      first=false;
      report('polling');
      for (const {update_id,message} of updates) {
        offset=update_id+1;
        if (message?.chat.type!=='private' || !command.test(message.text||'')) continue;
        await api('sendMessage',{chat_id:message.chat.id,
          text:'Ярославль · Тестовая панель с виртуальными показателями. Изменения на сервер не отправляются.',
          reply_markup:{inline_keyboard:[[button]]}});
      }
    } catch(e) {
      report(e.status||'retry');
      if ([401,404,409].includes(e.status)) return;
      await delay(5000);
    }
  }
}
async function start(){
  if (!token && process.stdin.isTTY) {
    process.stdin.setRawMode(true);
    console.log('Token input ready (hidden)');
    token='';
    for await(const part of process.stdin){
      token+=part.toString();
      if(token.includes('\x03'))process.exit(1);
      if(/[\r\n]/.test(token))break;
    }
    token=token.trim();
  }
  if(!/^\d+:[\w-]+$/.test(token||''))throw Error();
  if(worker)return poll();
  if((await api('getMe')).username!==username)throw Error();
  if((await api('getWebhookInfo')).url)throw Error();
  if(fs.existsSync(state)){
    const {pid}=JSON.parse(fs.readFileSync(state));
    let active=false;
    try{process.kill(pid,0);active=true}catch{}
    if(active)throw Error();
  }
  await api('setChatMenuButton',{menu_button:{type:'web_app',...button}});
  const menu=await api('getChatMenuButton');
  if(menu.web_app?.url!==button.web_app.url)throw Error();
  console.log('Menu verified',menu.web_app.url);
  const child=spawn(process.execPath,[__filename,'--poll',...(admin?['--admin']:[])],{
    detached:true,windowsHide:true,stdio:'ignore',env:{...process.env,DEMO_BOT_TOKEN:token}
  });
  child.unref();
  console.log('Worker PID',child.pid);
}
start().catch(e=>{console.error('Bot startup failed',e.status||'check configuration or network');process.exitCode=1});
