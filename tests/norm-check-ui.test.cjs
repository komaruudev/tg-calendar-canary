const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const NormModel = require('../norm-check-model.js');
const {row, state, submission} = NormModel;
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const day = '2026-12-15';
const elements = {notice:{classList:{toggle(){}}}};
const view = {
  NormModel, window:{}, NormLifecycle:{moscowDate:()=>day, configure(){}},
  document:{getElementById:id=>elements[id]??={},addEventListener(){}},
  matchMedia:()=>({matches:false,addEventListener(){}})
};
vm.runInNewContext(read('norm-check.js'),view);
function fixture(values, norm={}, settings={}, admin={}) {
  const a = row({nickname:'Test_Name', telegram_id:1, norm:{
    reports:40, minutes:90, events:2, reactions:15, title:'Admin', ...norm
  }, ...admin},0,settings);
  if(values) a.v=values.map(String);
  return a;
}
test('incomplete facts do not prompt for warnings or allow submission',()=>{
  const a=fixture([0,0,0,'']);
  assert.equal(view.warning(a),'');
  assert.equal(state(a).send,false);
  assert.match(view.dial(a),/Заполните показатели/);
});
test('a complete failure asks for an explicit yes or no in both modes',()=>{
  const a=fixture([0,0,0,0]);
  assert.match(view.dial(a),/Начислить предупреждение/);
  assert.match(view.tableRow(a),/Начислить предупреждение/);
  assert.equal(state(a).pct,0);
  assert.throws(()=>submission(a,day));
  for (const choice of [false,true]) {
    a.warn=choice;
    assert.equal(submission(a,day).issue_warning,choice);
  }
});
test('completed and partial checks need no warning',()=>{
  const a=fixture([10,60,2,15]);
  assert.equal(state(a).k,'partial');
  assert.equal(state(a).pct,25);
  assert.match(view.dial(a),/до 30 репортов и 30 минут/);
  assert.equal(view.warning(a),'');
  const b=fixture([40,90,2,15]);
  assert.equal(state(b).k,'good');
  assert.equal(view.warning(b),'');
});
test('excess deficits or missing secondary metrics always fail',()=>{
  for(const v of [[9,60,2,15],[10,59,2,15],[10,60,1,15],[250,90,2,14]])
    assert.equal(state(fixture(v)).k,'fail');
});
test('reduced norm halves both default limits and explains eligibility',()=>{
  const norm={dynamic_discount:{applied:true,next_week_locked:true,stability_index:90}};
  const a=fixture([25,75,2,15],norm);
  assert.equal(state(a).k,'partial');
  assert.match(view.dial(a),/до 15 репортов и 15 минут/);
  assert.match(view.rules(a),/Сокращённый норматив активен.*90%.*следующего понедельника/);
  assert.equal(state(fixture([24,75,2,15],norm)).k,'fail');
});
test('individual role limits override defaults',()=>{
  const norm={partial_reports_deficit:8,partial_minutes_deficit:12};
  assert.match(view.dial(fixture([32,78,2,15],norm)),/до 8 репортов и 12 минут/);
  assert.equal(state(fixture([31,78,2,15],norm)).k,'fail');
});
test('extra events add reports independently of verdict',()=>{
  assert.equal(state(fixture([40,90,4,15])).mp,100);
  assert.match(view.dial(fixture([12,12,23,33])),/Итого в таблицу<b>1062/);
});
test('zero bonuses and configurable thresholds override defaults',()=>{
  const a=fixture([120,90,4,15],{},{
    event_bonus:{starts_after:0,reports_per_event:0},over_norm:{threshold_reports:120,bonus_reports:0}
  });
  assert.equal(state(a).k,'extra');
  assert.equal(state(a).mp,0);
  assert.equal(state(a).over,0);
});
test('fractional requirements and entered facts round to whole numbers',()=>{
  const a=fixture([40,90,2,7.5],{reactions:7.5});
  assert.equal(a.norm[3],8);
  assert.equal(submission(a,day).reactions,8);
});
test('green reward uses the configured threshold, actual reports and reduced targets',()=>{
  const norm={reports:38,minutes:65,events:1,reactions:15,dynamic_discount:{applied:true},
    green_zone:{discount_percent:50,threshold:200,multiplier_percent:150,bonus:300}};
  const a=fixture([200,65,1,15],norm);
  assert.match(view.dial(a),/Итого в таблицу<b>500/);
  assert.equal(state(fixture([199,65,4,15],norm)).over,0);
  assert.equal(state(fixture([200,65,1,14],norm)).over,0);
  assert.equal(state(fixture([200,65,3,15],norm)).mp,50);
  const old=fixture(null,norm,{}, {check:{result:'overcompleted',actual_reports:200,
    actual_events:1,over_norm_bonus_reports:200,over_norm_threshold:200}});
  assert.equal(state(old).over,200);
});
test('250 actual reports exceed the default threshold',()=>{
  const a=fixture([250,90,2,15]);
  assert.equal(state(a).k,'extra');
  assert.match(view.dial(a),/Итого в таблицу<b>450/);
  assert.equal(view.warning(a),'');
});
test('history keeps original bonuses and verdict after rules change',()=>{
  const a=fixture(null,{}, {},{check:{result:'overcompleted',actual_reports:200,actual_events:4,
    extra_event_start:3,extra_event_bonus_reports:40,over_norm_bonus_reports:25,required_reports:150}});
  assert.equal(a.norm[0],150);
  assert.equal(state(a).k,'extra');
  assert.match(view.dial(a),/Итого в таблицу<b>265/);
  assert.throws(()=>submission(a,day));
});
test('same draft keeps its operation id on manual retry',()=>{
  const a=fixture([40,90,2,15]);
  const first=submission(a,day);
  assert.ok(first.operation_id);
  assert.deepEqual(submission(a,day),first);
  assert.notEqual(submission(fixture(a.v),day).operation_id,first.operation_id);
});
test('weekly lock reasons are readable',()=>{
  const a=fixture(null,{dynamic_discount:{weekly_locked:true,weekly_lock_reasons:['index']}});
  assert.match(view.rules(a),/приостановлен.*ниже 75%/);
});
test('locked users have no editable controls in either mode',()=>{
  const a=fixture([40,90,2,15],{},{},{locked:true,absence_type:'Неактив'});
  assert.doesNotMatch(view.detail(a)+view.tableRow(a),/<input/);
  assert.throws(()=>submission(a,day));
});
test('invalid input cannot be saved',()=>{
  for(const v of [-1,100001,'abc'])assert.throws(()=>submission(fixture([v,90,2,15]),day));
});
test('user names and source text are escaped in both views',()=>{
  const a=fixture(null,{source:'<img>'},{},{nickname:'<svg onload=bad>'});
  assert.doesNotMatch(view.detail(a)+view.tableRow(a),/<img>|<svg onload/);
});
test('the published page includes the shared theme and panel without demo data',()=>{
  const html=read('norm-check.html');
  assert.match(html,/norm-check-model.js/);
  assert.match(html,/norm-check.js/);
  assert.doesNotMatch(html+read('norm-check.js'),/Вымышленные данные|Ivan_Ray/);
  assert.match(read('norm-check.css'),/color-mix\(in srgb,currentColor 10%,transparent\)/);
});
