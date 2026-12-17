const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const context = {window:{}, TextEncoder, TextDecoder, btoa, atob};
vm.runInNewContext(fs.readFileSync('export-tools.js','utf8'),context);
const cases = [
 ['json-to-sql','[{"id":2,"v":"O\'Neil"}]',"INSERT INTO data (\"id\", \"v\") VALUES (2, 'O''Neil');",'[{"x":null}]','INSERT INTO data ("x") VALUES (NULL);','[{},{}]'],
 ['csv-to-sql','id\n01','INSERT INTO data ("id") VALUES (\'01\');','a,b\n,2','INSERT INTO data ("a", "b") VALUES (\'\', \'2\');','a,a\n1,2'],
 ['json-to-go-struct','{"id":2}','type Root struct {\n  Id float64 `json:"id"`\n}','{}','type Root struct {\n}','{"a-b":0}'],
 ['json-to-python-dict','{"ok":true}','{"ok": True}','{"x":null}','{"x": None}','[]'],
 ['json-to-schema','{"n":2}','{"type":"object","properties":{"n":{"type":"integer"}},"required":["n"]}','null','{"type":"null"}','{'],
 ['json-path-evaluator','$.a[0]\n{"a":[2]}','2','$\nfalse','false','$.b\n{}'],
 ['csv-column-extractor','2\na,b\n1,02','b\n02','1\nx\n0','x\n0','2\nx\n1'],
 ['csv-to-html-table','x\nA&B','<table><tr><th>x</th></tr><tr><td>A&amp;B</td></tr></table>','a\n0','<table><tr><th>a</th></tr><tr><td>0</td></tr></table>','a,b\n1'],
 ['markdown-table-to-json','|x|\n|---|\n|01|','[{"x":"01"}]','a|b\n---|---\n0|1','[{"a":"0","b":"1"}]','x\n--\n1'],
 ['csv-to-base64','a,b\n1,2','YSxiCjEsMg==','x\n0','eAow','a,b\n1'],
 ['base64-to-csv','YSxiCjEsMg==','a,b\n1,2','eAow','x\n0','QQ=='],
 ['json-to-toml','{"n":1,"b":true}','"n" = 1\n"b" = true','{"a":[]}','"a" = []','{"n":null}'],
 ['json-to-java-class','{"id":2}','public class Root {\n  public long id;\n}','{}','public class Root {\n}','{"class":1}'],
 ['csv-transpose','a,b\n1,2\n3,4','a,1,3\nb,2,4','a\n0','a,0','a,b\n1'],
 ['text-to-html','A&B\nC','<p>A&amp;B<br>C</p>','<','<p>&lt;</p>','\0']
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

test('each export page has a unique indexed route, examples and crawl path',()=>{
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
