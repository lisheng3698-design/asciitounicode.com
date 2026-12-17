(() => {
  'use strict';
  const tools = window.asciiUnicodeUtilities || {converters:{}, warnings:{}, downloadExtensions:{}};
  const str = JSON.stringify;
  const array = Array.isArray;
  const object = v => v !== null && typeof v === 'object';
  function parse(s) {
    return JSON.parse(s, (_,v) => {
      if (typeof v === 'number' && (!Number.isFinite(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER)) fail();
      return v;
    });
  }
  function check(rows){
    if(rows.length<2||rows.some(r=>r.length!==rows[0].length)) fail();
    return rows;
  }
  function csv(s){
    const rows=[[]];
    let value='',quoted=false,closed=false;
    s=s.replace(/\n$/,'');
    for(let i=0;i<=s.length;i++){
      const c=s[i];
      if(quoted){
        if(c!=='"') value+=c;
        else if(s[i+1]==='"'){value+='"';i++;}
        else {quoted=false;closed=true;}
      }else if(!c||c===','||c==='\n'){
        rows.at(-1).push(value); value=''; closed=false;
        if(c==='\n') rows.push([]);
      }else if(closed) fail();
      else if(c==='"'){if(value) fail();quoted=true;}
      else value+=c;
    }
    if(quoted) fail();
    return check(rows);
  }
  function fromTable(s){
    const rows=check(s.trim().split('\n').map(line=>{
      const r=[''];
      for(const c of line.trim().match(/\\[|\\]|./gu)||[]){
        if(c==='|') r.push('');
        else r[r.length-1]+=c.length===2&&c[0]==='\\'?c[1]:c;
      }
      if(r[0]==='') r.shift();
      if(r.at(-1)==='') r.pop();
      return r.map(v=>v.trim());
    }));
    if(!rows[0].length||!rows[1].every(x=>/^:?-{3,}:?$/.test(x))) fail();
    rows.splice(1,1);
    return rows.map(r=>r.map(v=>/[",]/.test(v)?'"'+v.replaceAll('"','""')+'"':v).join(',')).join('\n');
  }
  function fields(v){
    if(!object(v)||array(v)) fail();
    return Object.entries(v);
  }
  function sql(rows){
    const [names,...body]=rows;
    if(!names.length||new Set(names).size!==names.length||names.some(n=>!/^[A-Za-z_]\w*$/.test(n))) fail();
    const start='INSERT INTO data ('+names.map(n=>str(n)).join(', ')+') VALUES (';
    if(start.length*body.length>1000000) fail();
    return body.map(row=>start+row.map(v=>{
      if(v===null) return 'NULL';
      if(object(v)) fail();
      if(typeof v!=='string') return str(v);
      if(/[\0\\]/.test(v)) fail();
      return "'"+v.replaceAll("'","''")+"'";
    }).join(', ')+');').join('\n');
  }
  function model(s,go){
    const reserved='abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null _'.split(' ');
    const used=new Set();
    let text=go?'type Root struct {':'public class Root {';
    for(const [k,v] of fields(parse(s))){
      if(!/^[a-zA-Z]\w*$/.test(k)||(!go&&reserved.includes(k))) fail();
      const name=go?k[0].toUpperCase()+k.slice(1):k;
      if(used.has(name)) fail();
      used.add(name);
      const type=typeof v==='string'?(go?'string':'String'):typeof v==='number'?(go?'float64':Number.isInteger(v)?'long':'double'):typeof v==='boolean'?(go?'bool':'boolean'):(go?'interface{}':'Object');
      text+='\n  '+(go?name+' '+type+' '+String.fromCharCode(96)+'json:'+str(k)+String.fromCharCode(96):'public '+type+' '+name+';');
    }
    return text+'\n}';
  }
  function python(v){
    if(v===null)return 'None';
    if(typeof v==='boolean')return v?'True':'False';
    if(array(v))return '['+v.map(python).join(', ')+']';
    if(object(v))return '{'+fields(v).map(([k,x])=>str(k)+': '+python(x)).join(', ')+'}';
    return str(v);
  }
  function schema(v){
    if(array(v)){
      const types=[...new Set(v.map(x=>str(schema(x))))].map(x=>parse(x));
      return {type:'array',items:types.length>1?{anyOf:types}:types[0]||{}};
    }
    if(v===null)return {type:'null'};
    if(object(v))return {type:'object',properties:Object.fromEntries(fields(v).map(([k,x])=>[k,schema(x)])),required:Object.keys(v)};
    return {type:Number.isInteger(v)?'integer':typeof v};
  }
  function escapeText(v){
    return v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  }
  function toml(v){
    if(array(v))return '['+v.map(toml).join(', ')+']';
    if(object(v)||v===null||/[\x7f\uD800-\uDFFF]/u.test(String(v))) fail();
    return str(v);
  }
  function encode(s){
    csv(s);
    return btoa(Array.from(new TextEncoder().encode(s),x=>String.fromCharCode(x)).join(""));
  }
  const operations={
    'json-to-sql':s=>{
      const a=parse(s);
      if(!array(a)||!a.length)fail();
      const keys=fields(a[0]).map(([k])=>k);
      return sql([keys,...a.map(v=>{
        if(fields(v).length!==keys.length||keys.some(k=>!Object.hasOwn(v,k)))fail();
        return keys.map(k=>v[k]);
      })]);
    },
    'csv-to-sql':s=>sql(csv(s)),
    'json-to-go-struct':s=>model(s,true),
    'json-to-python-dict':s=>{const v=parse(s);fields(v);return python(v);},
    'json-to-schema':s=>str(schema(parse(s))),
    'json-path-evaluator':s=>{
      const [path,...lines]=s.split('\n');
      if(!/^\$(?:\.[A-Za-z_]\w*|\[(?:0|[1-9]\d*)\])*$/.test(path))fail();
      let v=parse(lines.join('\n'));
      for(const [part] of path.matchAll(/\.\w+|\[\d+\]/g)){
        const index=part.startsWith('['),k=part.slice(1,index?-1:undefined);
        if(!object(v)||array(v)!==index||!Object.hasOwn(v,k))fail();
        v=v[k];
      }
      return str(v);
    },
    'csv-column-extractor':s=>{
      const [n,...lines]=s.split('\n'),rows=csv(lines.join('\n'));
      if(!/^[1-9]\d*$/.test(n)||+n>rows[0].length)fail();
      return rows.map(r=>str(r[n-1]).slice(1,-1)).join('\n');
    },
    'csv-to-html-table':s=>'<table>'+csv(s).map((row,i)=>{
      const tag=i?'td':'th';
      return '<tr>'+row.map(v=>'<'+tag+'>'+escapeText(v)+'</'+tag+'>').join('')+'</tr>';
    }).join('')+'</table>',
    'markdown-table-to-json':s=>{
      const [keys,...rows]=csv(fromTable(s));
      if(str(keys).length*rows.length>1000000||keys.includes('')||new Set(keys).size!==keys.length)fail();
      return str(rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]]))));
    },
    'csv-to-base64':encode,
    'base64-to-csv':s=>{
      const v=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
      if(v.includes('\r')||encode(v)!==s||v.includes('\0')) fail();
      return v.replace(/\r\n?/g,'\n');
    },
    'json-to-toml':s=>fields(parse(s)).map(([k,v])=>toml(k)+' = '+toml(v)).join('\n'),
    'json-to-java-class':s=>model(s,false),
    'csv-transpose':s=>{
      const rows=csv(s);
      return rows[0].map((_,i)=>rows.map(r=>/[",\n]/.test(r[i])?'"'+r[i].replaceAll('"','""')+'"':r[i]).join(',')).join('\n');
    },
    'text-to-html':s=>'<p>'+escapeText(s).replaceAll('\n','<br>')+'</p>'
  };
  function fail(){ throw new Error('invalid'); }
  for (const [slug,operation] of Object.entries(operations)) {
    tools.converters[slug] = input => {
      try {
        if (!input || input.length>50000 || /[\0\uD800-\uDFFF]/u.test(input)) fail();
        const output = operation(input.replace(/\r\n?/g,'\n'));
        if (!output || output.length>1000000) fail();
        return {output,warning:''};
      } catch {
        return {output:'',warning:'warningValidation'};
      }
    };
  }
  window.asciiUnicodeUtilities = tools;
})();
