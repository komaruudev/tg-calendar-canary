const {parse}=require('acorn');
const walk=require('acorn-walk');
const files=require('node:fs');
const {createHash}=require('node:crypto');

// Extract the transport verbatim, including wrapper calls and dynamically
// constructed URLs. Capture element IDs separately so layout can evolve.
function extract(input){
  const result={};
  for(const [name,source] of Object.entries(input).sort()){
    if(!/^[^/]+\.(html|js)$/.test(name) || /-test\.html|^yaroslavl-/.test(name))continue;
    const html=name.endsWith('.html');
    const parts=html ? Array.from(source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),m=>m[1]) : [source];
    const urls=new Set(), calls=[], bindings=new Set(), fields=new Set(), protocol=[];
    for(const part of parts){
      const code=part.replace(/\r/g,'');
      const raw=node=>code.slice(node.start,node.end);
      const ast=parse(code,{ecmaVersion:'latest',sourceType:'script'});
      function endpoint(node){
        const url=raw(node).slice(1,-1);
        if(/\/api\/|^https:\/\/tg-admin-bot-/.test(url) && url.length<300)urls.add(url);
      }
      walk.simple(ast,{
        Literal(n){if(typeof n.value==='string')endpoint(n)},
        TemplateLiteral:endpoint,
        CallExpression(n){
          const callee=raw(n.callee);
          if(/^(?:fetch|api|request|retryApi|AdminStats\.request|NormLifecycle\.request|TrainingApi\.\w+|perform|post|postJson|requestJson|callApi|sendRequest|fetchJson)$/.test(callee)||
              /(?:^|\.)(?:sendData|sendBeacon|submitQuery|postMessage|setRequestHeader)$/.test(callee))calls.push(raw(n));
          if(/^host\??\.getContext$/.test(callee) || /\.(?:navigate|postMessage|onEvent|offEvent|setLeaveState|getLeaveState|sendData|requestFullscreen|exitFullscreen)$/.test(callee))protocol.push(callee);
        },
        Property(n){
          if(!n.computed && /^(?:action|method|headers|body|cache|credentials|keepalive|signal)$/.test(n.key.name))bindings.add(raw(n));
        },
        MemberExpression(n){
          if(n.object.type==='Identifier' && /^(?:data|d|json|payload|result|response|res|stats|viewer|item|entry|row|profile|admin|wallet|state)$/.test(n.object.name) && !n.computed)fields.add(raw(n));
        }
      });
    }
    const ids=html?Array.from(source.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').matchAll(/\sid="([^"]+)"/g),m=>m[1]).sort():[];
    const fingerprint=values=>createHash('sha256').update(JSON.stringify(values)).digest('hex');
    result[name]={urls:[...urls].sort(),calls,bindings:[...bindings].sort(),protocol:protocol.sort(),responseFields:fingerprint([...fields].sort()),ids};
  }
  return result;
}
function current(){
  const input={};
  for(const file of files.readdirSync('.').filter(f=>/\.(html|js)$/.test(f)))input[file]=files.readFileSync(file,'utf8');
  return extract(input);
}
module.exports={extract,current};
