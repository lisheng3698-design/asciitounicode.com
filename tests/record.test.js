const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const context = {window:{}, TextEncoder, TextDecoder, btoa, atob};
vm.runInNewContext(fs.readFileSync('record-tools.js','utf8'),context);
const cases = [
 ['json-to-yaml','{"on":[true]}','"on":\n  - true','[]','[]','{'],
 ['json-diff','{"a":1}\n{"a":2}','~ /a 1 → 2','{}\n{}','=','{}'],
 ['json-to-typescript','{"id":1}','type Root = { "id": number };','[]','type Root = Array<unknown>;','['],
 ['json-to-markdown-table','[{"a":"x|y"}]','| a |\n| --- |\n| x\\|y |','[{"a":0}]','| a |\n| --- |\n| 0 |','[]'],
 ['csv-to-markdown-table','a,b\n"x,y",2','| a | b |\n| --- | --- |\n| x,y | 2 |','a\n0','| a |\n| --- |\n| 0 |','a,b\n1'],
 ['markdown-table-to-csv','| a |\n| --- |\n| x,y |','a\n"x,y"','a|b\n---|---\n0|1','a,b\n0,1','| a |\n| b |'],
 ['json-to-base64','{"a":1}','eyJhIjoxfQ==','0','MA==','abc'],
 ['base64-to-json','eyJhIjoxfQ==','{\n  "a": 1\n}','MA==','0','eA=='],
 ['line-length-checker','😀a\n字','1: 2\n2: 1','x\n','1: 1\n2: 0','\0'],
 ['json-sort-keys','{"z":2,"a":1}','{\n  "a": 1,\n  "z": 2\n}','[]','[]','a'],
 ['word-ngram-generator','2\none two three','one two\ntwo three','1\n字','字','3\none'],
 ['json-to-tsv','[{"a":1,"b":2}]','a\tb\n1\t2','[{"a":false}]','a\nfalse','[{}]'],
 ['tsv-to-json','a\tb\n1\t2','[{"a":"1","b":"2"}]','a\n01','[{"a":"01"}]','a\ta\n1\t2'],
 ['json-to-jsonl','[1,{"a":2}]','1\n{"a":2}','[null]','null','[]'],
 ['jsonl-to-json','1\n{"a":2}','[1,{"a":2}]','null','[null]','1\n\n2']
];
for (const [slug,input,output,edge,expected,invalid] of cases) {
 test(slug,()=>{
  const run=context.window.asciiUnicodeUtilities.converters[slug];
  assert.equal(run(input).output,output);
  assert.equal(run(edge).output,expected);
  for(const value of [invalid,'\ud800','\0','x'.repeat(50001)]){
    assert.equal(run(value).output,'');
    assert.equal(run(value).warning,'warningValidation');
  }
 });
}

test('each record page has a unique indexed route, examples and crawl path',()=>{
  const home=fs.readFileSync('index.html','utf8');
  const map=fs.readFileSync('sitemap.xml','utf8');
  const titles=new Set(), descriptions=new Set();
  for (const [slug] of cases) {
    const html=fs.readFileSync(slug+'/index.html','utf8');
    const url='https://asciitounicode.com/'+slug+'/';
    assert.ok(home.includes('href="'+slug+'/"'));
    assert.equal(map.split('<loc>'+url+'</loc>').length,2);
    assert.ok(html.includes('rel="canonical" href="'+url+'"'));
    assert.equal(html.match(/<h1\b/g)?.length,1);
    assert.ok(html.includes('content="index, follow"'));
    assert.ok(html.includes('G-44TJT1E80H'));
    assert.ok(html.includes('href="../"'));
    assert.equal(html.match(/class="sample-chip"/g)?.length,3);
    assert.ok(html.includes('<table') && html.includes('<pre><code>'));
    titles.add(html.match(/<title>([^<]+)/)[1]);
    descriptions.add(html.match(/name="description" content="([^"]+)/)[1]);
    const schemas=[...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)];
    assert.ok(schemas.length);
    for(const match of schemas)JSON.parse(match[1]);
  }
  assert.equal(titles.size,cases.length);
  assert.equal(descriptions.size,cases.length);
});
