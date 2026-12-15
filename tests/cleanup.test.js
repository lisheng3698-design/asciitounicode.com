const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const context = {window:{}, URL, TextEncoder};
vm.runInNewContext(fs.readFileSync('cleanup-tools.js','utf8'),context);
const cases = [
 ['remove-numbers-from-text','A3B٤','AB','x²','x²','123'],
 ['remove-accents','café','cafe','ñ','n','\u0301'],
 ['remove-emojis','hi👩‍💻!','hi!','A🇺🇸','A','😀'],
 ['remove-special-characters','a+b_$字','ab字','2!','2','!!'],
 ['extract-domain-from-url','https://EXAMPLE.org:443/a','example.org','http://a.b.org','a.b.org','ftp://bad'],
 ['extract-hashtags','Go #JS #猫','#JS\n#猫','#a_1','#a_1','x#fragment'],
 ['comma-separator','red\nblue,green','red,"blue,green"','"a"','"""a"""','\0'],
 ['tabs-to-spaces','a\tb','a    b','\tx','    x','\0'],
 ['spaces-to-tabs','    a  b','\ta  b','     z','\t z','\0'],
 ['byte-counter','A😀','UTF-8: 5\nUTF-16: 6\nUTF-32: 8','é','UTF-8: 2\nUTF-16: 2\nUTF-32: 4','\ud800'],
 ['reading-time-calculator','one two three four','4 × 60 / 200 ≈ 2 s','hi','1 × 60 / 200 ≈ 1 s','   '],
 ['letter-frequency-counter','BaAb!','a: 2\nb: 2','É','é: 1','123'],
 ['vowel-counter','Audio','4','sky','0','123'],
 ['repeat-text','3\nGo','GoGoGo','1\nA','A','1001\nx'],
 ['text-to-nato-phonetic-alphabet','CAT','Charlie Alfa Tango','Z','Zulu','😃']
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

test('each cleanup page has a unique indexed route, examples and crawl path',()=>{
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
