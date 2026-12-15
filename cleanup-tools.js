(() => {
  'use strict';
  const tools = window.asciiUnicodeUtilities || {converters:{}, warnings:{}, downloadExtensions:{}};
  const alphabet = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
  const operations = {
    'remove-numbers-from-text': s => s.replace(/\p{Nd}/gu, ''),
    'remove-accents': s => s.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC'),
    'remove-emojis': s => Array.from(new Intl.Segmenter('en').segment(s), x =>
      /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u20e3]/u.test(x.segment) ? '' : x.segment).join(''),
    'remove-special-characters': s => s.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ''),
    'extract-domain-from-url': s => s.split('\n').map(line => {
      if (!/^https?:\/\/[^\s/]/i.test(line) || /[\s\\]/.test(line)) return fail();
      const url = new URL(line);
      if (url.username || url.password) return fail();
      return url.hostname;
    }).join('\n'),
    'extract-hashtags': s => Array.from(s.matchAll(/(?:^|\s)(#[\p{L}\p{N}_][\p{L}\p{N}\p{M}_]*)/gu), m => m[1]).join('\n'),
    'comma-separator': s => s.split('\n').map(v => /[",]/.test(v) ? '"'+v.replaceAll('"','""')+'"' : v).join(','),
    'tabs-to-spaces': s => s.replaceAll('\t','    '),
    'spaces-to-tabs': s => s.replace(/^(?: {4})+/gm, v => '\t'.repeat(v.length/4)),
    'byte-counter': s => 'UTF-8: '+new TextEncoder().encode(s).length+'\nUTF-16: '+s.length*2+'\nUTF-32: '+Array.from(s).length*4,
    'reading-time-calculator': s => {
      const words = s.match(/\S+/gu)?.length;
      return words && words+' × 60 / 200 ≈ '+Math.ceil(words*60/200)+' s';
    },
    'letter-frequency-counter': s => {
      const counts = new Map();
      for (const c of s.normalize('NFC').toLowerCase().match(/\p{L}/gu)||[]) counts.set(c,(counts.get(c)||0)+1);
      return [...counts.keys()].sort().map(c=>c+': '+counts.get(c)).join('\n');
    },
    'vowel-counter': s => /[a-z]/i.test(s) && String((s.match(/[aeiou]/gi)||[]).length),
    'repeat-text': s => {
      const m = /^([1-9]\d{0,3})\n([\s\S]+)$/.exec(s);
      return m && +m[1]<=1000 && m[1]*m[2].length<=100000 && m[2].repeat(+m[1]);
    },
    'text-to-nato-phonetic-alphabet': s => /^[a-z ]+$/i.test(s) && s.trim().toUpperCase().split(/ +/).map(word =>
      [...word].map(c => alphabet[c.charCodeAt(0)-65]).join(' ')).join(' / ')
  };
  function fail(){ throw new Error('invalid'); }
  for (const [slug,operation] of Object.entries(operations)) {
    tools.converters[slug] = input => {
      try {
        if (!input || input.length>50000 || /[\0\uD800-\uDFFF]/u.test(input)) fail();
        const output = operation(input.replace(/\r\n?/g,'\n'));
        if (!output) fail();
        return {output,warning:''};
      } catch {
        return {output:'',warning:'warningValidation'};
      }
    };
  }
  window.asciiUnicodeUtilities = tools;
})();
