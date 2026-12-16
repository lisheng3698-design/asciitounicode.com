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
  function render(v, yaml, depth=0) {
    if(depth>80) fail();
    if(!object(v)||!Object.keys(v).length) return str(v);
    const keys=Object.keys(v), pad='  '.repeat(depth);
    if(!yaml&&!array(v)) keys.sort();
    const lines=keys.map(k=>{
      const child=v[k], nested=object(child)&&Object.keys(child).length;
      const prefix=yaml?(array(v)?'-':str(k)+':'):(array(v)?'':str(k)+': ');
      return pad+(yaml?'':'  ')+prefix+(yaml?(nested?'\n':' '):'')+render(child,yaml,depth+1);
    });
    if(yaml) return lines.join('\n');
    return (array(v)?'[':'{')+'\n'+lines.join(',\n')+'\n'+pad+(array(v)?']':'}');
  }
  function difference(s){
    const pair=s.trim().split('\n');
    if(pair.length!==2) fail();
    const out=[];
    function compare(a,b,path){
      if(a===b) return;
      if(path.length>1000) fail();
      if(object(a)&&object(b)&&array(a)===array(b)){
        for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
          const p=path+'/'+k.replaceAll('~','~0').replaceAll('/','~1');
          if(!Object.hasOwn(a,k)) out.push('+ '+p+' '+str(b[k]));
          else if(!Object.hasOwn(b,k)) out.push('- '+p+' '+str(a[k]));
          else compare(a[k],b[k],p);
        }
      }else out.push('~ '+(path||'$')+' '+str(a)+' → '+str(b));
    }
    compare(parse(pair[0]),parse(pair[1]),'');
    return out.join('\n')||'=';
  }
  function type(v){
    if(array(v)) return 'Array<'+([...new Set(v.map(type))].join(' | ')||'unknown')+'>';
    if(object(v)) return Object.keys(v).length?'{ '+Object.keys(v).map(k=>str(k)+': '+type(v[k])).join('; ')+' }':'Record<string, unknown>';
    return v===null?'null':typeof v;
  }
  function records(s){
    const rows=parse(s);
    if(!array(rows)||!rows.length||rows.some(v=>!object(v)||array(v))) fail();
    const keys=Object.keys(rows[0]);
    if(!keys.length||rows.some(v=>Object.keys(v).length!==keys.length||keys.some(k=>!Object.hasOwn(v,k)))) fail();
    return [keys,...rows.map(v=>keys.map(k=>typeof v[k]==='string'?v[k]:str(v[k])))];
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
  function table(rows){
    const line=r=>'| '+r.map(v=>v.replaceAll('\\','\\\\').replaceAll('|','\\|').replace(/\r\n?|\n/g,'<br>')).join(' | ')+' |';
    return [line(rows[0]),line(rows[0].map(()=>'---')),...rows.slice(1).map(line)].join('\n');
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
  const operations={
    'json-to-yaml':s=>render(parse(s),true),
    'json-diff':difference,
    'json-to-typescript':s=>'type Root = '+type(parse(s))+';',
    'json-to-markdown-table':s=>table(records(s)),
    'csv-to-markdown-table':s=>table(csv(s)),
    'markdown-table-to-csv':fromTable,
    'json-to-base64':s=>{
      parse(s);
      return btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(''));
    },
    'base64-to-json':s=>{
      const bytes=atob(s);
      if(btoa(bytes)!==s.trim()) fail();
      return str(parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(bytes,c=>c.charCodeAt(0)))),null,2);
    },
    'line-length-checker':s=>s.split('\n').map((v,i)=>(i+1)+': '+[...v].length).join('\n'),
    'json-sort-keys':s=>render(parse(s),false),
    'word-ngram-generator':s=>{
      const [n,...text]=s.split('\n'),words=text.join(' ').match(/\S+/gu)||[];
      if(!/^[1-9]$/.test(n)||words.length<+n) fail();
      return words.slice(+n-1).map((_,i)=>words.slice(i,i+Number(n)).join(' ')).join('\n');
    },
    'json-to-tsv':s=>records(s).map((r,i)=>r.map(v=>{
      if(/[\r\n\t]/.test(v)||(!i&&!v.trim())) fail();
      return v;
    }).join('\t')).join('\n'),
    'tsv-to-json':s=>{
      const [keys,...rows]=check(s.replace(/\n$/,'').split('\n').map(v=>v.split('\t')));
      if(keys.some(k=>!k.trim())||new Set(keys).size!==keys.length) fail();
      return str(rows.map(r=>Object.fromEntries(keys.map((k,i)=>[k,r[i]]))));
    },
    'json-to-jsonl':s=>{
      const a=parse(s);
      if(!array(a)||!a.length) fail();
      return a.map(v=>str(v)).join('\n');
    },
    'jsonl-to-json':s=>str(s.replace(/\n$/,'').split('\n').map(parse))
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
