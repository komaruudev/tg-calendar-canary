const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const expected=require('./contract.json');
const {current}=require('../tools/contract.cjs');
const source=current();

// Snapshot extracted before rebuilding the UI, from eccfab00c65cb8222a9bf695cea13674da8a85fd.
for(const [file,contract] of Object.entries(expected)){
  test(file+' preserves API calls, request fields, response bindings and protocol',()=>{
    const {ids,...baseline}=contract;
    const {ids:actual,...transport}=source[file];
    assert.deepEqual(transport,baseline);
    assert.deepEqual(ids.filter(id=>!actual.includes(id)),[],file+' missing DOM bindings');
    assert.equal(new Set(actual).size,actual.length,'duplicate DOM ids');
  });
}
function assets(){
  return ['.','ui','motion'].flatMap(dir=>fs.readdirSync(dir).filter(f=>/\.(html|css|js|svg)$/.test(f)).map(f=>path.join(dir,f)));
}
test('Pages paths resolve from a project subdirectory',()=>{
  assert.ok(fs.existsSync('.nojekyll'));
  for(const name of assets()){
    const src=fs.readFileSync(name,'utf8');
    const page=src.replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi,'<script$1>');
    const refs=name.endsWith('.html')?[...page.matchAll(/(?:src|href)="([^"]+)"/g)]:
      name.endsWith('.css')?[...src.matchAll(/url\(['"]?([^)'"]+)['"]?\)/g)]:[];
    for(const [,raw] of refs){
      if(/^(?:https?:|#|data:)/.test(raw))continue;
      const base='https://example.test/tg-calendar-canary/';
      const url=new URL(raw,base+name.replaceAll('\\','/'));
      assert.ok(url.href.startsWith(base),name+' '+raw);
      const file=url.pathname.split('/').slice(2).join('/');
      assert.ok(fs.existsSync(file)&&fs.readdirSync(path.dirname(file)).includes(path.basename(file)),name+' '+file);
    }
  }
});
test('all authored color literals have identical channels',()=>{
  const bad=[];
  for(const file of assets()){
    const code=fs.readFileSync(file,'utf8');
    for(const [,hex] of code.matchAll(/(?<![&\w])#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b/gi)){
      const [r,g,b]=hex.match(hex.length>4?/../g:/./g);
      if(r!==g||g!==b)bad.push([file,hex]);
    }
    for(const [,channels] of code.matchAll(/\brgba?\(([^)]*)\)/gi)){
      const [r,g,b]=channels.trim().split(/[, /]+/);
      if(r!==g||g!==b)bad.push([file,channels]);
    }
    if(/\b(?:hsla?|oklch|lab|color)\(/i.test(code))bad.push([file,'unsupported color function']);
  }
  assert.deepEqual(bad,[]);
});
