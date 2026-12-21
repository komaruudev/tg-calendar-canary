const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../motion/effects.js'), 'utf8');
const dailyReports = vm.runInNewContext('(' + source.match(/function dailyReports[\s\S]*?\n  }/)[0] + ')');
const monday = new Date('2026-12-20T21:00:00Z');
const sunday = new Date(monday - 1000);

test('the ring uses the Moscow day and the effective report target, including overachievement', () => {
  const data = {
    reduced_norm: {available:true, active:true, effective_norm:{reports:30}},
    reports_daily: [20,10,0,0,0,0,45]
  };
  assert.equal(dailyReports(data, sunday).percent, 150);
  assert.equal(dailyReports(data, monday).percent, 67);
  data.reduced_norm = {kind:'full', available:false, effective_norm:{reports:60}};
  assert.equal(dailyReports(data, monday).percent, 33);
  data.reports_daily[0] = 0;
  assert.equal(dailyReports(data, monday).percent, 0);
});

test('the ring does not invent a target or reveal hidden daily reports', () => {
  const profile = {available:true, effective_norm:{reports:30}};
  const data = {reduced_norm:profile, reports_daily:[20]};
  for (const fields of [
    {reduced_norm:null}, {reduced_norm:{...profile, kind:'not_applicable'}},
    {reduced_norm:{...profile, available:false}}, {reduced_norm:{...profile, effective_norm:{reports:0}}},
    {reports_daily:[]}, {reports_daily:[null]}, {reports_daily:[-1]}, {ui_config:{weekly_reports:false}}
  ]) assert.equal(dailyReports({...data,...fields}, monday), undefined);
});
