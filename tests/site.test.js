const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.join(__dirname, "..");

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function countMatches(text, pattern) {
  return (text.match(pattern) || []).length;
}

test("homepage has compact SEO metadata and one H1", () => {
  const html = read("index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1].replace(/&amp;/g, "&");
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
  assert.equal(title, "ASCII to Unicode Converter - Decode & Encode Online");
  assert.ok(title.length <= 60, `title length ${title.length}`);
  assert.ok(description.length <= 160, `description length ${description.length}`);
  assert.match(html, /<link rel="canonical" href="https:\/\/asciitounicode\.com\/">/);
  assert.match(html, /<link rel="icon" href="favicon\.svg" type="image\/svg\+xml">/);
  assert.match(html, /<body id="top" data-page="home">/);
  assert.equal(countMatches(html, /<h1\b/g), 1);
  assert.equal(countMatches(html, /name="keywords"/g), 0);
});

test("homepage source includes crawlable content, examples, image alt, and JSON-LD", () => {
  const html = read("index.html");
  assert.match(html, /What Is an ASCII to Unicode Converter\?/);
  assert.match(html, /ASCII to Unicode Converter Examples/);
  assert.match(html, /Supported ASCII and Unicode Formats/);
  assert.match(html, /ASCII to Unicode FAQ/);
  assert.match(html, /alt="Before and after preview showing ASCII escape sequences converted into readable Unicode text"/);
  assert.match(html, /class="select-wrap custom-select"/);
  assert.match(html, /class="brand-logo"/);
  assert.match(html, /class="code-stream"/);
  assert.ok(countMatches(html, /class="drift-left"/g) >= 16);
  assert.ok(countMatches(html, /class="drift-right"/g) >= 16);
  assert.match(html, /class="logo-arrow" d="M38 13h6q4 0 4 4v3"/);
  assert.match(html, /class="top-button" href="#top"/);
  assert.equal(countMatches(html, /<span data-i18n="proof/g), 2);
  assert.match(html, /data-i18n="proofNoSignup">No signup/);
  assert.match(html, /data-i18n="proofFree">Free online conversion/);
  assert.doesNotMatch(html, /proofPrivate|proofNoJump|No result-page jump|Local browser conversion/);
  assert.match(html, /id="format-select-button"/);
  assert.match(html, /role="listbox"/);
  assert.match(html, /class="language-select custom-select" data-language-select/);
  assert.equal(countMatches(html, /class="select-option language-option(?: is-selected)?"/g), 8);
  assert.doesNotMatch(html, /<select[^>]+language|class="language-toggle"|class="lang-btn/);
  assert.match(html, /href="privacy\.html"/);
  assert.match(html, /href="terms\.html"/);
  assert.match(html, /href="contact\.html"/);
  assert.match(html, /href="ascii-to-decimal\/"/);
  for (const slug of ["hex-to-unicode", "character-to-unicode", "decimal-to-unicode", "unicode-to-decimal", "hex-to-binary", "binary-to-hex", "hex-to-decimal", "octal-to-decimal", "octal-to-hex", "hex-to-octal"]) {
    assert.match(html, new RegExp(`href="${slug}\\/"`), `${slug} homepage crawl path`);
  }
  assert.match(html, /mailto:lisheng3698@gmail\.com/);
  assert.equal(countMatches(html, /application\/ld\+json/g), 4);
  assert.match(html, /"@type": "WebApplication"/);
  assert.match(html, /"@type": "HowTo"/);
  assert.match(html, /"@type": "FAQPage"/);
});

test("layout styles keep modules aligned and requested card groups two-up", () => {
  const css = read("styles.css");
  assert.match(css, /--page: min\(1180px, calc\(100% - 32px\)\);/);
  assert.match(css, /\.nav-shell\s*\{[\s\S]*?width: var\(--page\);/);
  assert.match(css, /\.hero-tool\s*\{[\s\S]*?width: var\(--page\);/);
  assert.match(css, /\.hero-tool\s*\{[\s\S]*?grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(css, /\.visual-band,\s*\n\.content-section\s*\{[\s\S]*?width: var\(--page\);/);
  assert.match(css, /\.text-grid\s*\{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
  assert.match(css, /\.step-list\s*\{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
  assert.match(css, /\.example-grid,[\s\S]*?\.trust-section\s*\{[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
  assert.match(css, /body\s*\{[\s\S]*?font-family: var\(--sans\);/);
  assert.match(css, /--sans: var\(--mono\);/);
  assert.match(css, /\.hero-copy h1\s*\{[\s\S]*?text-transform: uppercase;/);
  assert.match(css, /\.panel-head > div\s*\{[\s\S]*?flex: 1 1 auto;/);
  assert.match(css, /\.panel-head h2\s*\{[\s\S]*?max-width: none;/);
  assert.match(css, /\.native-select\s*\{[\s\S]*?opacity: 0;/);
  assert.match(css, /\.select-button\s*\{[\s\S]*?border: 1px solid rgba\(50, 255, 102, 0\.5\);/);
  assert.match(css, /\.example-btn\s*\{[\s\S]*?border-color: rgba\(50, 255, 102, 0\.5\);/);
  assert.match(css, /\.preview-frame img\s*\{[\s\S]*?width: 100%;/);
  assert.match(css, /\.brand-mark\s*\{[\s\S]*?width: 42px;[\s\S]*?height: 42px;/);
  assert.match(css, /\.logo-arrow\s*\{[\s\S]*?stroke: var\(--amber\);/);
  assert.match(css, /\.logo-arrow\s*\{[\s\S]*?stroke-width: 2;/);
  assert.match(css, /\.logo-shadow\s*\{[\s\S]*?stroke: rgba\(50, 255, 102, 0\.54\);/);
  assert.doesNotMatch(css, /\.logo-pulse/);
  assert.match(css, /\.code-stream\s*\{[\s\S]*?position: fixed;/);
  assert.match(css, /@keyframes code-drift/);
  assert.match(css, /38%\s*\{[\s\S]*?opacity: 0\.1;/);
  assert.match(css, /100%\s*\{[\s\S]*?opacity: 0;/);
  assert.match(css, /\.section-copy\s*\{[\s\S]*?max-width: none;/);
  assert.match(css, /\.select-wrap > span\s*\{[\s\S]*?white-space: nowrap;/);
  assert.match(css, /\.select-wrap > span\s*\{[\s\S]*?writing-mode: horizontal-tb;/);
  assert.match(css, /\.custom-select-control\s*\{[\s\S]*?width: min\(332px, 100%\);/);
  assert.match(css, /\.top-button\s*\{[\s\S]*?position: fixed;/);
  assert.match(css, /\.top-button\s*\{[\s\S]*?right: clamp\(16px, 2vw, 28px\);/);
  assert.match(css, /\.language-select\s*\{[\s\S]*?width: 170px;[\s\S]*?flex: 0 0 170px;/);
  assert.match(css, /\.language-menu\s*\{[\s\S]*?max-height:/);
  assert.match(css, /\.language-select \.language-menu\s*\{[\s\S]*?right: 0;[\s\S]*?left: auto;/);
});

test("404 page is present, useful, and noindexed", () => {
  const html = read("404.html");
  assert.match(html, /<title>Page Not Found - ASCII to Unicode<\/title>/);
  assert.match(html, /<meta name="robots" content="noindex, follow">/);
  assert.match(html, /<h1 id="not-found-title" data-i18n="notFoundH1">Page Not Found<\/h1>/);
  assert.match(html, /href="\.\/#converter"/);
  assert.equal(countMatches(html, /<h1\b/g), 1);
});

test("privacy, terms, and contact pages are complete static trust pages", () => {
  const pages = [
    ["privacy.html", "Privacy Policy - ASCII to Unicode", "Privacy Policy", /Local Conversion/, /Analytics Events/],
    ["terms.html", "Terms of Use - ASCII to Unicode", "Terms of Use", /Permitted Use/, /No Warranty/],
    ["contact.html", "Contact - ASCII to Unicode", "Contact ASCII to Unicode", /Converter Feedback/, /Accessibility/]
  ];

  for (const [file, title, h1, firstNeedle, secondNeedle] of pages) {
    const html = read(file);
    assert.match(html, new RegExp(`<title>${title}<\\/title>`));
    assert.match(html, /<meta name="robots" content="noindex, follow">/);
    assert.match(html, /<link rel="icon" href="favicon\.svg" type="image\/svg\+xml">/);
    assert.match(html, /class="brand-logo"/);
    assert.match(html, new RegExp(`<h1 data-i18n="[^"]+">${h1}<\\/h1>`));
    assert.match(html, firstNeedle);
    assert.match(html, secondNeedle);
    assert.match(html, /href="\.\/#converter"/);
    assert.match(html, /href="mailto:lisheng3698@gmail\.com"/);
    assert.equal(countMatches(html, /<h1\b/g), 1);
  }
});

test("all public pages use the same eight-language custom listbox", () => {
  for (const file of ["index.html", "privacy.html", "terms.html", "contact.html", "404.html"]) {
    const html = read(file);
    assert.match(html, /data-language-select/, `${file} language selector`);
    assert.equal(countMatches(html, /class="select-option language-option(?: is-selected)?"/g), 8, `${file} language count`);
    assert.match(html, /<script src="translations\.js\?v=[^"]+" defer><\/script>/, `${file} translations script`);
    assert.match(html, /<script src="site-language\.js" defer><\/script>/, `${file} language script`);
    assert.doesNotMatch(html, /<select[^>]+language/i, `${file} must not use a native language select`);
  }

  const innerHtml = read("unicode-to-ascii/index.html");
  assert.match(innerHtml, /data-language-select/);
  assert.equal(countMatches(innerHtml, /class="select-option language-option(?: is-selected)?"/g), 8);
  assert.match(innerHtml, /<script src="\.\.\/translations\.js\?v=20260712-inner-i18n" defer><\/script>/);
  assert.match(innerHtml, /<script src="\.\.\/site-language\.js\?v=20260712-inner-i18n" defer><\/script>/);

  const binaryHtml = read("ascii-to-binary/index.html");
  assert.match(binaryHtml, /data-language-select/);
  assert.equal(countMatches(binaryHtml, /class="select-option language-option(?: is-selected)?"/g), 8);
  assert.match(binaryHtml, /<script src="\.\.\/translations\.js\?v=20260716-binary-ascii" defer><\/script>/);
  assert.match(binaryHtml, /<script src="translations\.js\?v=20260716-binary-ascii" defer><\/script>/);
  assert.match(binaryHtml, /<script src="\.\.\/site-language\.js\?v=20260716-binary-ascii" defer><\/script>/);

  const hexHtml = read("hex-to-ascii/index.html");
  assert.match(hexHtml, /data-language-select/);
  assert.equal(countMatches(hexHtml, /class="select-option language-option(?: is-selected)?"/g), 8);
  assert.match(hexHtml, /<script src="\.\.\/translations\.js\?v=20260714-hex-ascii" defer><\/script>/);
  assert.match(hexHtml, /<script src="translations\.js\?v=20260714-hex-ascii" defer><\/script>/);
  assert.match(hexHtml, /<script src="\.\.\/site-language\.js\?v=20260714-hex-ascii" defer><\/script>/);

  const asciiHexHtml = read("ascii-to-hex/index.html");
  assert.match(asciiHexHtml, /data-language-select/);
  assert.equal(countMatches(asciiHexHtml, /class="select-option language-option(?: is-selected)?"/g), 8);
  assert.match(asciiHexHtml, /<script src="\.\.\/translations\.js\?v=20260715-ascii-hex" defer><\/script>/);
  assert.match(asciiHexHtml, /<script src="translations\.js\?v=20260715-ascii-hex" defer><\/script>/);
  assert.match(asciiHexHtml, /<script src="\.\.\/site-language\.js\?v=20260715-ascii-hex" defer><\/script>/);

  const binaryAsciiHtml = read("binary-to-ascii/index.html");
  assert.match(binaryAsciiHtml, /data-language-select/);
  assert.equal(countMatches(binaryAsciiHtml, /class="select-option language-option(?: is-selected)?"/g), 8);
  assert.match(binaryAsciiHtml, /<script src="\.\.\/translations\.js\?v=20260716-binary-ascii" defer><\/script>/);
  assert.match(binaryAsciiHtml, /<script src="translations\.js\?v=20260716-binary-ascii" defer><\/script>/);
  assert.match(binaryAsciiHtml, /<script src="\.\.\/site-language\.js\?v=20260716-binary-ascii" defer><\/script>/);

  const asciiDecimalHtml = read("ascii-to-decimal/index.html");
  assert.match(asciiDecimalHtml, /data-language-select/);
  assert.equal(countMatches(asciiDecimalHtml, /class="select-option language-option(?: is-selected)?"/g), 8);
  assert.match(asciiDecimalHtml, /<script src="\.\.\/translations\.js\?v=20260718-ascii-decimal" defer><\/script>/);
  assert.match(asciiDecimalHtml, /<script src="translations\.js\?v=20260718-ascii-decimal" defer><\/script>/);
  assert.match(asciiDecimalHtml, /<script src="\.\.\/site-language\.js\?v=20260718-ascii-decimal" defer><\/script>/);

  for (const file of ["decimal-to-ascii/index.html", "ascii-to-octal/index.html", "octal-to-ascii/index.html", "unicode-to-hex/index.html", "unicode-to-binary/index.html"]) {
    const html = read(file);
    assert.match(html, /data-language-select/, `${file} language selector`);
    assert.equal(countMatches(html, /class="select-option language-option(?: is-selected)?"/g), 8, `${file} language count`);
    assert.match(html, /<script src="\.\.\/batch-page-translations\.js\?v=20260808-inner-batch" defer><\/script>/);
  }
  for (const file of ["binary-to-hex/index.html", "hex-to-decimal/index.html", "octal-to-decimal/index.html", "octal-to-hex/index.html", "hex-to-octal/index.html"]) {
    const html = read(file);
    assert.match(html, /data-language-select/, `${file} language selector`);
    assert.equal(countMatches(html, /class="select-option language-option(?: is-selected)?"/g), 8, `${file} language count`);
    assert.match(html, /<script src="\.\.\/radix-page-translations\.js\?v=20260810-radix-batch" defer><\/script>/);
  }
});

test("translation packs cover every key and preserve ASCII to Unicode", () => {
  const context = { window: {} };
  vm.runInNewContext(read("translations.js"), context);
  const i18n = context.window.asciiUnicodeI18n;
  const languages = ["en", "zh", "es", "pt", "fr", "de", "ja", "ko"];
  assert.deepEqual(Object.keys(i18n.languages), languages);

  for (const lang of ["es", "pt", "fr", "de", "ja", "ko"]) {
    assert.ok(Object.keys(i18n.home[lang]).length >= 135, `${lang} homepage keys`);
    assert.match(i18n.home[lang].heroTitle, /ASCII to Unicode/, `${lang} fixed keyword`);
    assert.ok(i18n.home[lang].relatedUnicodeText, `${lang} related converter copy`);
    assert.ok(i18n.home[lang].relatedBinaryAsciiText, `${lang} binary to ASCII copy`);
    assert.ok(i18n.home[lang].relatedDecimalText, `${lang} ASCII to decimal copy`);
  }

  for (const page of ["privacy", "terms", "contact", "notFound"]) {
    const expectedCount = Object.keys(i18n.pages[page].zh).length;
    for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
      assert.equal(Object.keys(i18n.pages[page][lang]).length, expectedCount, `${page}/${lang} keys`);
      assert.ok(Object.values(i18n.pages[page][lang]).every(Boolean), `${page}/${lang} has no blank translations`);
      assert.match(i18n.meta[page][lang].title, /ASCII to Unicode/, `${page}/${lang} title keyword`);
    }
  }

  const innerKeys = Object.keys(i18n.pages.unicodeToAscii.zh);
  for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
    assert.equal(Object.keys(i18n.pages.unicodeToAscii[lang]).length, innerKeys.length, `unicodeToAscii/${lang} keys`);
    assert.ok(Object.values(i18n.pages.unicodeToAscii[lang]).every(Boolean), `unicodeToAscii/${lang} has no blank translations`);
    assert.match(i18n.pages.unicodeToAscii[lang].heroTitle, /Unicode to ASCII/, `unicodeToAscii/${lang} keyword`);
    assert.match(i18n.meta.unicodeToAscii[lang].title, /Unicode to ASCII/, `unicodeToAscii/${lang} title keyword`);
  }

  vm.runInNewContext(read("ascii-to-binary/translations.js"), context);
  const binaryKeys = Object.keys(i18n.pages.asciiToBinary.zh);
  for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
    assert.equal(Object.keys(i18n.pages.asciiToBinary[lang]).length, binaryKeys.length, `asciiToBinary/${lang} keys`);
    assert.ok(Object.values(i18n.pages.asciiToBinary[lang]).every(Boolean), `asciiToBinary/${lang} has no blank translations`);
    assert.match(i18n.pages.asciiToBinary[lang].heroTitle, /ASCII to Binary/, `asciiToBinary/${lang} keyword`);
    assert.match(i18n.meta.asciiToBinary[lang].title, /ASCII to Binary/, `asciiToBinary/${lang} title keyword`);
  }
  vm.runInNewContext(read("hex-to-ascii/translations.js"), context);
  const hexKeys = Object.keys(i18n.pages.hexToAscii.zh);
  for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
    assert.equal(Object.keys(i18n.pages.hexToAscii[lang]).length, hexKeys.length, "hexToAscii/" + lang + " keys");
    assert.ok(Object.values(i18n.pages.hexToAscii[lang]).every(Boolean), "hexToAscii/" + lang + " has no blank translations");
    assert.match(i18n.pages.hexToAscii[lang].heroTitle, /Hex to ASCII/, "hexToAscii/" + lang + " keyword");
    assert.match(i18n.meta.hexToAscii[lang].title, /Hex to ASCII/, "hexToAscii/" + lang + " title keyword");
  }
  vm.runInNewContext(read("ascii-to-hex/translations.js"), context);
  const asciiHexKeys = Object.keys(i18n.pages.asciiToHex.zh);
  for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
    assert.equal(Object.keys(i18n.pages.asciiToHex[lang]).length, asciiHexKeys.length, "asciiToHex/" + lang + " keys");
    assert.ok(Object.values(i18n.pages.asciiToHex[lang]).every(Boolean), "asciiToHex/" + lang + " has no blank translations");
    assert.match(i18n.pages.asciiToHex[lang].heroTitle, /ASCII to Hex/, "asciiToHex/" + lang + " keyword");
    assert.match(i18n.meta.asciiToHex[lang].title, /ASCII to Hex/, "asciiToHex/" + lang + " title keyword");
  }
  vm.runInNewContext(read("binary-to-ascii/translations.js"), context);
  const binaryAsciiKeys = Object.keys(i18n.pages.binaryToAscii.zh);
  for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
    assert.equal(Object.keys(i18n.pages.binaryToAscii[lang]).length, binaryAsciiKeys.length, "binaryToAscii/" + lang + " keys");
    assert.ok(Object.values(i18n.pages.binaryToAscii[lang]).every(Boolean), "binaryToAscii/" + lang + " has no blank translations");
    assert.match(i18n.pages.binaryToAscii[lang].heroTitle, /Binary to ASCII/, "binaryToAscii/" + lang + " keyword");
    assert.match(i18n.meta.binaryToAscii[lang].title, /Binary to ASCII/, "binaryToAscii/" + lang + " title keyword");
  }
  vm.runInNewContext(read("ascii-to-decimal/translations.js"), context);
  const asciiDecimalKeys = Object.keys(i18n.pages.asciiToDecimal.zh);
  for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
    assert.equal(Object.keys(i18n.pages.asciiToDecimal[lang]).length, asciiDecimalKeys.length, "asciiToDecimal/" + lang + " keys");
    assert.ok(Object.values(i18n.pages.asciiToDecimal[lang]).every(Boolean), "asciiToDecimal/" + lang + " has no blank translations");
    assert.match(i18n.pages.asciiToDecimal[lang].heroTitle, /ASCII to Decimal/, "asciiToDecimal/" + lang + " keyword");
    assert.match(i18n.pages.asciiToDecimal[lang].howTitle, /ASCII/, "asciiToDecimal/" + lang + " localized how title");
    assert.match(i18n.meta.asciiToDecimal[lang].title, /ASCII to Decimal/, "asciiToDecimal/" + lang + " title keyword");
  }

  vm.runInNewContext(read("batch-page-translations.js"), context);
  for (const page of ["decimalToAscii", "asciiToOctal", "octalToAscii", "unicodeToHex", "unicodeToBinary"]) {
    const expectedKeys = Object.keys(i18n.pages[page].zh);
    for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
      assert.equal(Object.keys(i18n.pages[page][lang]).length, expectedKeys.length, `${page}/${lang} keys`);
      assert.ok(Object.values(i18n.pages[page][lang]).every(Boolean), `${page}/${lang} has no blank translations`);
    }
  }
  vm.runInNewContext(read("daily-page-translations.js"), context);
  for (const page of ["hexToUnicode", "characterToUnicode", "decimalToUnicode", "unicodeToDecimal", "hexToBinary"]) {
    const expectedKeys = Object.keys(i18n.pages[page].zh);
    for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
      assert.equal(Object.keys(i18n.pages[page][lang]).length, expectedKeys.length, `${page}/${lang} keys`);
      assert.ok(Object.values(i18n.pages[page][lang]).every(Boolean), `${page}/${lang} has no blank translations`);
    }
  }
  for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
    for (const key of ["relatedHexUnicodeTitle", "relatedHexUnicodeText", "relatedCharacterUnicodeTitle", "relatedCharacterUnicodeText", "relatedDecimalUnicodeTitle", "relatedDecimalUnicodeText", "relatedUnicodeDecimalTitle", "relatedUnicodeDecimalText", "relatedHexBinaryTitle", "relatedHexBinaryText"]) {
      assert.ok(i18n.home[lang][key], `${lang}/${key} homepage translation`);
    }
  }
});

test("preview image asset is regenerated and kept at the stable public path", () => {
  const html = read("index.html");
  const png = fs.statSync(path.join(root, "assets", "ascii-unicode-preview.png"));
  const svg = read("assets/ascii-unicode-preview.svg");
  const favicon = read("favicon.svg");
  assert.match(html, /src="assets\/ascii-unicode-preview\.png\?v=20260711-2"/);
  assert.ok(png.size > 10000, `preview png size ${png.size}`);
  assert.match(svg, /ASCII-safe input/);
  assert.match(svg, /Unicode output/);
  assert.match(favicon, /ASCII to Unicode favicon/);
  assert.match(favicon, /\\u/);
  assert.match(favicon, /U\+/);
  assert.match(favicon, /rotate\(-8 25 27\)/);
  assert.doesNotMatch(favicon, /logo-pulse|14 44h9/);
});

test("hero proof labels are simplified in Chinese translation", () => {
  const js = read("app.js");
  assert.match(js, /proofNoSignup: "无需注册"/);
  assert.match(js, /proofFree: "在线免费转换"/);
  assert.doesNotMatch(js, /proofPrivate|proofNoJump|浏览器本地转换|不跳转结果页/);
});

test("robots and sitemap point to the canonical production URL", () => {
  assert.match(read("robots.txt"), /Sitemap: https:\/\/asciitounicode\.com\/sitemap\.xml/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/asciitounicode\.com\/<\/loc>/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/asciitounicode\.com\/unicode-to-ascii\/<\/loc>/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/asciitounicode\.com\/ascii-to-binary\/<\/loc>/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/asciitounicode\.com\/hex-to-ascii\/<\/loc>/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/asciitounicode\.com\/ascii-to-hex\/<\/loc>/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/asciitounicode\.com\/binary-to-ascii\/<\/loc>/);
  assert.match(read("sitemap.xml"), /<loc>https:\/\/asciitounicode\.com\/ascii-to-decimal\/<\/loc>/);
  for (const slug of ["decimal-to-ascii", "ascii-to-octal", "octal-to-ascii", "unicode-to-hex", "unicode-to-binary"]) {
    assert.match(read("sitemap.xml"), new RegExp(`<loc>https:\\/\\/asciitounicode\\.com\\/${slug}\\/<\\/loc>`));
  }
  for (const slug of ["hex-to-unicode", "character-to-unicode", "decimal-to-unicode", "unicode-to-decimal", "hex-to-binary"]) {
    assert.match(read("sitemap.xml"), new RegExp(`<loc>https:\\/\\/asciitounicode\\.com\\/${slug}\\/<\\/loc>`));
  }
});

test("unicode to ascii page has independent SEO, deep content, and reciprocal links", () => {
  const html = read("unicode-to-ascii/index.html");
  const homepage = read("index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];

  assert.equal(title, "Unicode to ASCII Converter - Free Online Tool");
  assert.ok(title.length <= 60, `title length ${title.length}`);
  assert.ok(description.length <= 160, `description length ${description.length}`);
  assert.match(html, /<link rel="canonical" href="https:\/\/asciitounicode\.com\/unicode-to-ascii\/">/);
  assert.match(html, /<body id="top" data-page="unicodeToAscii" data-default-mode="encode" data-preserve-ascii="true">/);
  assert.equal(countMatches(html, /<h1\b/g), 1);
  assert.match(html, /<h1 id="page-title" data-i18n="heroTitle">Unicode to ASCII Converter<\/h1>/);
  assert.match(html, /How Unicode to ASCII Conversion Works/);
  assert.match(html, /Unicode to ASCII Escapes in JavaScript and JSON/);
  assert.match(html, /Unicode to ASCII in Python/);
  assert.match(html, /Unicode to Readable ASCII Transliteration/);
  assert.match(html, /Common Unicode to ASCII Use Cases/);
  assert.match(html, /data-mode="transliterate"/);
  assert.match(html, /data-mode="ascii-replace"/);
  assert.match(html, /data-mode="ascii-remove"/);
  assert.match(html, /Hello, \\u4F60\\u597D!/);
  assert.match(html, /href="\.\.\/" data-i18n="breadcrumbHome">ASCII to Unicode<\/a>/);
  assert.match(homepage, /href="unicode-to-ascii\/"/);
  assert.equal(countMatches(html, /application\/ld\+json/g), 3);
  assert.equal(countMatches(html, /name="keywords"/g), 0);
});

test("ascii to binary page has independent SEO, focused content, and reciprocal links", () => {
  const html = read("ascii-to-binary/index.html");
  const homepage = read("index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];

  assert.equal(title, "ASCII to Binary Converter - Free Online Tool");
  assert.ok(title.length <= 60, `title length ${title.length}`);
  assert.ok(description.length <= 160, `description length ${description.length}`);
  assert.match(html, /<link rel="canonical" href="https:\/\/asciitounicode\.com\/ascii-to-binary\/">/);
  assert.match(html, /<body id="top" data-page="asciiToBinary" data-default-mode="ascii-binary">/);
  assert.equal(countMatches(html, /<h1\b/g), 1);
  assert.match(html, /<h1 id="page-title" data-i18n="heroTitle">ASCII to Binary Converter<\/h1>/);
  assert.match(html, /How to Convert ASCII to Binary/);
  assert.match(html, /ASCII to Binary in JavaScript/);
  assert.match(html, /ASCII to Binary in Python/);
  assert.match(html, /7-bit ASCII vs 8-bit Binary/);
  assert.match(html, /ASCII Binary vs UTF-8 Binary/);
  assert.match(html, /data-mode="ascii-binary"/);
  assert.match(html, /data-mode="utf8-binary"/);
  assert.match(html, /value="binary-space"/);
  assert.match(html, /value="binary-compact"/);
  assert.match(html, /value="binary-lines"/);
  assert.match(html, /href="\.\.\/" data-i18n="breadcrumbHome">ASCII to Unicode<\/a>/);
  assert.match(html, /href="\.\.\/unicode-to-ascii\/"/);
  assert.match(html, /href="\.\.\/binary-to-ascii\/"/);
  assert.match(homepage, /href="ascii-to-binary\/"/);
  assert.equal(countMatches(html, /application\/ld\+json/g), 3);
  assert.equal(countMatches(html, /name="keywords"/g), 0);
});

test("binary to ascii page has independent SEO, focused decoding, and reciprocal links", () => {
  const html = read("binary-to-ascii/index.html");
  const homepage = read("index.html");
  const reversePage = read("ascii-to-binary/index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];

  assert.equal(title, "Binary to ASCII Converter - Free Online Tool");
  assert.ok(title.length <= 60);
  assert.ok(description.length <= 160);
  assert.match(html, /<link rel="canonical" href="https:\/\/asciitounicode\.com\/binary-to-ascii\/">/);
  assert.match(html, /<body id="top" data-page="binaryToAscii" data-default-mode="binary-to-text">/);
  assert.equal(countMatches(html, /<h1\b/g), 1);
  assert.match(html, /<h1 id="page-title" data-i18n="heroTitle">Binary to ASCII Converter<\/h1>/);
  assert.match(html, /How Binary to ASCII Conversion Works/);
  assert.match(html, /Binary to ASCII in JavaScript/);
  assert.match(html, /Binary to ASCII in Python/);
  assert.match(html, /7-bit ASCII, 8-bit Bytes, and UTF-8/);
  assert.match(html, /Invalid Binary and Incomplete Groups/);
  assert.match(html, /value="binary-ascii"/);
  assert.match(html, /value="binary-utf8"/);
  assert.match(html, /data-mode="binary-to-text"/);
  assert.match(html, /11100100 10111101 10100000/);
  assert.match(html, /href="\.\.\/" data-i18n="breadcrumbHome">ASCII to Unicode<\/a>/);
  assert.match(html, /href="\.\.\/ascii-to-binary\/"/);
  assert.match(html, /href="\.\.\/hex-to-ascii\/"/);
  assert.match(homepage, /href="binary-to-ascii\/"/);
  assert.match(reversePage, /href="\.\.\/binary-to-ascii\/"/);
  assert.equal(countMatches(html, /application\/ld\+json/g), 3);
  assert.equal(countMatches(html, /name="keywords"/g), 0);
});

test("hex to ascii page has independent SEO, focused decoding, and reciprocal links", () => {
  const html = read("hex-to-ascii/index.html");
  const homepage = read("index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];

  assert.equal(title, "Hex to ASCII Converter - Free Online Tool");
  assert.ok(title.length <= 60);
  assert.ok(description.length <= 160);
  assert.match(html, /<link rel="canonical" href="https:\/\/asciitounicode\.com\/hex-to-ascii\/">/);
  assert.match(html, /<body id="top" data-page="hexToAscii" data-default-mode="hex-to-text">/);
  assert.equal(countMatches(html, /<h1\b/g), 1);
  assert.match(html, /<h1 id="page-title" data-i18n="heroTitle">Hex to ASCII Converter<\/h1>/);
  assert.match(html, /How Hex to ASCII Conversion Works/);
  assert.match(html, /Hex to ASCII in JavaScript/);
  assert.match(html, /Hex to ASCII in Python/);
  assert.match(html, /Hex Bytes: Standard ASCII vs UTF-8/);
  assert.match(html, /Invalid Hex and Incomplete Byte Input/);
  assert.match(html, /value="hex-utf8"/);
  assert.match(html, /value="hex-ascii"/);
  assert.match(html, /data-mode="hex-to-text"/);
  assert.match(html, /E4 BD A0 E5 A5 BD/);
  assert.match(html, /href="\.\.\/" data-i18n="breadcrumbHome">ASCII to Unicode<\/a>/);
  assert.match(html, /href="\.\.\/ascii-to-binary\/"/);
  assert.match(html, /href="\.\.\/unicode-to-ascii\/"/);
  assert.match(html, /href="\.\.\/ascii-to-hex\/"/);
  assert.match(homepage, /href="hex-to-ascii\/"/);
  assert.equal(countMatches(html, /application\/ld\+json/g), 3);
  assert.equal(countMatches(html, /name="keywords"/g), 0);
});

test("ascii to hex page has independent SEO, focused encoding, and reciprocal links", () => {
  const html = read("ascii-to-hex/index.html");
  const homepage = read("index.html");
  const reversePage = read("hex-to-ascii/index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];

  assert.equal(title, "ASCII to Hex Converter - Free Online Tool");
  assert.ok(title.length <= 60);
  assert.ok(description.length <= 160);
  assert.match(html, /<link rel="canonical" href="https:\/\/asciitounicode\.com\/ascii-to-hex\/">/);
  assert.match(html, /<body id="top" data-page="asciiToHex" data-default-mode="ascii-hex">/);
  assert.equal(countMatches(html, /<h1\b/g), 1);
  assert.match(html, /<h1 id="page-title" data-i18n="heroTitle">ASCII to Hex Converter<\/h1>/);
  assert.match(html, /How to Convert ASCII to Hex/);
  assert.match(html, /ASCII to Hex in JavaScript/);
  assert.match(html, /ASCII to Hex in Python/);
  assert.match(html, /ASCII Hex vs UTF-8 Hex/);
  assert.match(html, /ASCII to Hex Output Formats/);
  assert.match(html, /data-mode="ascii-hex"/);
  assert.match(html, /data-mode="utf8-hex"/);
  assert.match(html, /value="hex-space"/);
  assert.match(html, /value="hex-compact"/);
  assert.match(html, /value="hex-prefix"/);
  assert.match(html, /value="hex-escape"/);
  assert.doesNotMatch(html, /id="swap-btn"/);
  assert.match(html, /href="\.\.\/" data-i18n="breadcrumbHome">ASCII to Unicode<\/a>/);
  assert.match(html, /href="\.\.\/hex-to-ascii\/"/);
  assert.match(html, /href="\.\.\/ascii-to-binary\/"/);
  assert.match(homepage, /href="ascii-to-hex\/"/);
  assert.match(reversePage, /href="\.\.\/ascii-to-hex\/"/);
  assert.equal(countMatches(html, /application\/ld\+json/g), 3);
  assert.equal(countMatches(html, /name="keywords"/g), 0);
});

test("ascii to decimal page has independent SEO, focused encoding, and reciprocal links", () => {
  const html = read("ascii-to-decimal/index.html");
  const homepage = read("index.html");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];

  assert.equal(title, "ASCII to Decimal Converter - Free Online Tool");
  assert.ok(title.length <= 60);
  assert.ok(description.length <= 160);
  assert.match(html, /<link rel="canonical" href="https:\/\/asciitounicode\.com\/ascii-to-decimal\/">/);
  assert.match(html, /<meta name="robots" content="index, follow">/);
  assert.match(html, /<body id="top" data-page="asciiToDecimal" data-default-mode="ascii-decimal">/);
  assert.equal(countMatches(html, /<h1\b/g), 1);
  assert.match(html, /<h1 id="page-title" data-i18n="heroTitle">ASCII to Decimal Converter<\/h1>/);
  assert.match(html, /How to Convert ASCII to Decimal/);
  assert.match(html, /ASCII to Decimal in JavaScript/);
  assert.match(html, /ASCII to Decimal in Python/);
  assert.match(html, /ASCII Decimal Values, Code Points, and Bytes/);
  assert.match(html, /ASCII Decimal vs UTF-8 Decimal Bytes/);
  assert.match(html, /data-mode="ascii-decimal"/);
  assert.match(html, /data-mode="utf8-decimal"/);
  assert.match(html, /value="decimal-space"/);
  assert.match(html, /value="decimal-comma"/);
  assert.match(html, /value="decimal-lines"/);
  assert.doesNotMatch(html, /id="swap-btn"/);
  assert.match(html, /href="\.\.\/" data-i18n="breadcrumbHome">ASCII to Unicode<\/a>/);
  assert.match(html, /href="\.\.\/ascii-to-hex\/"/);
  assert.match(html, /href="\.\.\/ascii-to-binary\/"/);
  assert.match(homepage, /href="ascii-to-decimal\/"/);
  assert.equal(countMatches(html, /application\/ld\+json/g), 3);
  assert.equal(countMatches(html, /name="keywords"/g), 0);
});

test("converter supports a page-level default mode", () => {
  const js = read("app.js");
  assert.match(js, /document\.body\.dataset\.defaultMode \|\| "decode"/);
  assert.match(js, /updateMode\(defaultMode\)/);
});

test("2026-08-09 five inner pages have unique SEO, visible tools, crawl paths, and entity schema", () => {
  const definitions = [
    ["hex-to-unicode", "Hex to Unicode", "hex-to-unicode"],
    ["character-to-unicode", "Character to Unicode", "character-to-unicode"],
    ["decimal-to-unicode", "Decimal to Unicode", "decimal-to-unicode"],
    ["unicode-to-decimal", "Unicode to Decimal", "unicode-codepoint-decimal"],
    ["hex-to-binary", "Hex to Binary", "hex-to-binary"]
  ];
  const homepage = read("index.html");
  const sitemap = read("sitemap.xml");
  for (const [slug, keyword, mode] of definitions) {
    const html = read(`${slug}/index.html`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert.ok(title.includes(keyword) && title.length <= 60, `${slug} title`);
    assert.ok(description.length <= 160, `${slug} description`);
    assert.equal(countMatches(html, /<h1\b/g), 1, `${slug} one H1`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https:\\/\\/asciitounicode\\.com\\/${slug}\\/">`));
    assert.match(html, new RegExp(`data-default-mode="${mode}"`));
    assert.match(html, /id="input-text"/);
    assert.match(html, /id="output-text"/);
    if (slug === "hex-to-unicode" || slug === "decimal-to-unicode") assert.match(html, /class="sample-chip"[^>]+data-format=/, `${slug} format-aware sample`);
    assert.match(html, /<h2[^>]*>/);
    assert.match(html, /<h3|<table/);
    assert.match(html, /href="\.\.\/"/);
    assert.match(homepage, new RegExp(`href="${slug}\\/"`));
    assert.match(sitemap, new RegExp(`<loc>https:\\/\\/asciitounicode\\.com\\/${slug}\\/<\\/loc>[\\s\\S]*?<lastmod>2026-08-09<\\/lastmod>`));
    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const types = new Set(jsonLd.flatMap((item) => (item["@graph"] || [item]).map((node) => node["@type"])));
    for (const type of ["Organization", "WebSite", "WebApplication", "Article", "BreadcrumbList"]) assert.ok(types.has(type), `${slug} ${type}`);
  }
});

test("2026-08-10 five radix pages have unique SEO, real tools, translated copy, and crawl paths", () => {
  const definitions = [
    ["binary-to-hex", "Binary to Hex", "binary-to-hex", "binaryToHex"],
    ["hex-to-decimal", "Hex to Decimal", "hex-to-decimal", "hexToDecimal"],
    ["octal-to-decimal", "Octal to Decimal", "octal-to-decimal", "octalToDecimal"],
    ["octal-to-hex", "Octal to Hex", "octal-to-hex", "octalToHex"],
    ["hex-to-octal", "Hex to Octal", "hex-to-octal", "hexToOctal"]
  ];
  const homepage = read("index.html");
  const sitemap = read("sitemap.xml");
  for (const [slug, keyword, mode, pageKey] of definitions) {
    const html = read(`${slug}/index.html`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert.ok(title.includes(keyword) && title.length <= 60, `${slug} title`);
    assert.ok(description.length >= 100 && description.length <= 160, `${slug} description`);
    assert.equal(countMatches(html, /<h1\b/g), 1, `${slug} one H1`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https:\\/\\/asciitounicode\\.com\\/${slug}\\/">`));
    assert.match(html, new RegExp(`data-page="${pageKey}"[^>]+data-default-mode="${mode}"`));
    assert.match(html, /<meta name="robots" content="index, follow">/);
    assert.match(html, /id="input-text"/);
    assert.match(html, /id="output-text"/);
    assert.match(html, /<table/);
    assert.match(html, /<pre><code>/);
    assert.match(html, /<h2[^>]*>/);
    assert.match(html, /href="\.\.\/"/);
    assert.match(html, /radix-page-translations\.js/);
    assert.match(homepage, new RegExp(`href="${slug}\\/"`));
    assert.match(sitemap, new RegExp(`<loc>https:\\/\\/asciitounicode\\.com\\/${slug}\\/<\\/loc>[\\s\\S]*?<lastmod>2026-08-10<\\/lastmod>`));
    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const types = new Set(jsonLd.flatMap((item) => (item["@graph"] || [item]).map((node) => node["@type"])));
    for (const type of ["Organization", "WebSite", "WebApplication", "Article", "BreadcrumbList"]) assert.ok(types.has(type), `${slug} ${type}`);
  }

  const context = { window: { asciiUnicodeI18n: { pages: {}, meta: {}, home: {} } } };
  vm.runInNewContext(read("radix-page-translations.js"), context);
  for (const [slug, , , pageKey] of definitions) {
    const page = context.window.asciiUnicodeI18n.pages[pageKey];
    const html = read(`${slug}/index.html`);
    const englishTitle = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const englishDescription = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    const expectedKeys = Object.keys(page.zh);
    for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
      assert.equal(Object.keys(page[lang]).length, expectedKeys.length, `${pageKey}/${lang} keys`);
      assert.ok(Object.values(page[lang]).every(Boolean), `${pageKey}/${lang} has no blank translations`);
      assert.match(page[lang].heroTitle, new RegExp(definitions.find((item) => item[3] === pageKey)[1]), `${pageKey}/${lang} keyword`);
      assert.notEqual(context.window.asciiUnicodeI18n.meta[pageKey][lang].title, englishTitle, `${pageKey}/${lang} localized title`);
      assert.notEqual(context.window.asciiUnicodeI18n.meta[pageKey][lang].description, englishDescription, `${pageKey}/${lang} localized description`);
    }
  }
});

test("2026-08-11 five pages have independent intent, deep source content, i18n, and crawl paths", () => {
  const definitions = [
    ["base-converter", "Base Converter", "base-converter", "baseConverter"],
    ["binary-to-octal", "Binary to Octal", "binary-to-octal", "binaryToOctal"],
    ["decimal-to-octal", "Decimal to Octal", "decimal-to-octal", "decimalToOctal"],
    ["octal-to-binary", "Octal to Binary", "octal-to-binary", "octalToBinary"],
  ];
  const homepage = read("index.html");
  const sitemap = read("sitemap.xml");
  for (const [slug, keyword, mode, pageKey] of definitions) {
    const html = read(`${slug}/index.html`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert.ok(title.includes(keyword) && title.length <= 60, `${slug} title`);
    assert.ok(description.length >= 110 && description.length <= 160, `${slug} description`);
    assert.equal(countMatches(html, /<h1\b/g), 1, `${slug} one H1`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https:\\/\\/asciitounicode\\.com\\/${slug}\\/">`));
    assert.match(html, new RegExp(`data-page="${pageKey}"[^>]+data-default-mode="${mode}"`));
    assert.match(html, /<meta name="robots" content="index, follow">/);
    assert.match(html, /id="input-text"/);
    assert.match(html, /id="output-text"/);
    assert.match(html, /<table/);
    assert.match(html, /<pre><code>/);
    assert.ok(countMatches(html, /<h2\b/g) >= 3, `${slug} content depth`);
    assert.match(html, /href="\.\.\/"/);
    assert.match(html, /new-page-translations\.js/);
    assert.match(homepage, new RegExp(`href="${slug}\\/"`));
    assert.match(sitemap, new RegExp(`<loc>https:\\/\\/asciitounicode\\.com\\/${slug}\\/<\\/loc>[\\s\\S]*?<lastmod>2026-08-11<\\/lastmod>`));
    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const types = new Set(jsonLd.flatMap((item) => (item["@graph"] || [item]).map((node) => node["@type"])));
    for (const type of ["Organization", "WebSite", "WebApplication", "Article", "BreadcrumbList"]) assert.ok(types.has(type), `${slug} ${type}`);
  }

  const tableHtml = read("ascii-table/index.html");
  const tableTitle = tableHtml.match(/<title>([^<]+)<\/title>/)?.[1];
  const tableDescription = tableHtml.match(/<meta name="description" content="([^"]+)">/)?.[1];
  assert.ok(tableTitle.includes("ASCII Table") && tableTitle.length <= 60);
  assert.ok(tableDescription.length >= 110 && tableDescription.length <= 160);
  assert.equal(countMatches(tableHtml, /<h1\b/g), 1);
  assert.equal(countMatches(tableHtml, /<tr data-ascii-code=/g), 128, "all rows visible in source HTML");
  assert.match(tableHtml, /id="ascii-search"/);
  assert.match(tableHtml, /id="ascii-category"/);
  assert.match(tableHtml, /id="ascii-table-body"/);
  assert.ok(countMatches(tableHtml, /<h2\b/g) >= 3);
  assert.match(tableHtml, /new-page-translations\.js/);
  assert.match(homepage, /href="ascii-table\/"/);
  assert.match(sitemap, /<loc>https:\/\/asciitounicode\.com\/ascii-table\/<\/loc>[\s\S]*?<lastmod>2026-08-11<\/lastmod>/);

  const context = { window: { asciiUnicodeI18n: { pages: {}, meta: {}, home: {} } } };
  vm.runInNewContext(read("new-page-translations.js"), context);
  for (const [, keyword, , pageKey] of [...definitions, ["ascii-table", "ASCII Table", "", "asciiTable"]]) {
    const page = context.window.asciiUnicodeI18n.pages[pageKey];
    const expectedKeys = Object.keys(page.zh);
    for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
      assert.equal(Object.keys(page[lang]).length, expectedKeys.length, `${pageKey}/${lang} keys`);
      assert.ok(Object.values(page[lang]).every(Boolean), `${pageKey}/${lang} has no blank translations`);
      assert.match(page[lang].heroTitle, new RegExp(keyword), `${pageKey}/${lang} fixed keyword`);
      assert.ok(context.window.asciiUnicodeI18n.meta[pageKey][lang].title.includes(keyword), `${pageKey}/${lang} title keyword`);
    }
  }
});

test("2026-08-12 five pages have unique intent, real tools, full locale keys, and crawl paths", () => {
  const definitions = [
    ["binary-to-unicode", "Binary to Unicode", "binary-to-unicode", "binaryToUnicode"],
    ["decimal-to-gray-code", "Decimal to Gray Code", "decimal-to-gray", "decimalToGray"],
    ["gray-code-to-decimal", "Gray Code to Decimal", "gray-to-decimal", "grayToDecimal"],
    ["decimal-to-bcd", "Decimal to BCD", "decimal-to-bcd", "decimalToBcd"],
    ["bcd-to-decimal", "BCD to Decimal", "bcd-to-decimal", "bcdToDecimal"],
  ];
  const homepage = read("index.html");
  const sitemap = read("sitemap.xml");
  for (const [slug, keyword, mode, pageKey] of definitions) {
    const html = read(`${slug}/index.html`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert.ok(title.includes(keyword) && title.length <= 60, `${slug} title`);
    assert.ok(description.length >= 110 && description.length <= 160, `${slug} description`);
    assert.equal(countMatches(html, /<h1\b/g), 1, `${slug} one H1`);
    assert.ok(countMatches(html, /<h2\b/g) >= 4, `${slug} source content depth`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https:\\/\\/asciitounicode\\.com\\/${slug}\\/">`));
    assert.match(html, new RegExp(`data-page="${pageKey}"[^>]+data-default-mode="${mode}"`));
    assert.match(html, /<meta name="robots" content="index, follow">/);
    assert.match(html, /id="input-text"/);
    assert.match(html, /id="output-text"/);
    assert.match(html, /<table/);
    assert.match(html, /<pre><code>/);
    assert.match(html, /href="\.\.\/"/);
    assert.match(html, /encoding-page-translations\.js/);
    assert.match(html, /googletagmanager\.com\/gtag\/js\?id=G-44TJT1E80H/);
    assert.match(homepage, new RegExp(`href="${slug}\\/"`));
    assert.match(sitemap, new RegExp(`<loc>https:\\/\\/asciitounicode\\.com\\/${slug}\\/<\\/loc>[\\s\\S]*?<lastmod>2026-08-12<\\/lastmod>`));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const types = new Set(graph.map((node) => node["@type"]));
    for (const type of ["Organization", "WebSite", "WebApplication", "Article", "BreadcrumbList"]) assert.ok(types.has(type), `${slug} ${type}`);
  }

  const context = { window: {} };
  vm.runInNewContext(read("translations.js"), context);
  vm.runInNewContext(read("encoding-page-translations.js"), context);
  const config = context.window.asciiUnicodeI18n;
  for (const [slug, , , pageKey] of definitions) {
    const page = config.pages[pageKey];
    const html = read(`${slug}/index.html`);
    const usedKeys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((match) => match[1]);
    const expectedKeys = Object.keys(page.zh);
    for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
      assert.deepEqual(Object.keys(page[lang]).sort(), expectedKeys.slice().sort(), `${pageKey}/${lang} key parity`);
      assert.ok(Object.values(page[lang]).every(Boolean), `${pageKey}/${lang} no blanks`);
      assert.ok(usedKeys.every((key) => page[lang][key] || config.common[lang][key]), `${pageKey}/${lang} translates every visible key`);
      assert.notEqual(config.meta[pageKey][lang].title, html.match(/<title>([^<]+)<\/title>/)[1], `${pageKey}/${lang} localized title`);
      assert.ok(config.meta[pageKey][lang].description.length >= 40, `${pageKey}/${lang} localized description`);
    }
  }
  for (const lang of ["es", "pt", "fr", "de", "ja", "ko"]) {
    for (const key of ["relatedBinaryUnicodeText", "relatedDecimalGrayText", "relatedGrayDecimalText", "relatedDecimalBcdText", "relatedBcdDecimalText"]) {
      assert.ok(config.home[lang][key], `${lang} homepage ${key}`);
    }
  }
  for (const key of ["relatedBinaryUnicodeText", "relatedDecimalGrayText", "relatedGrayDecimalText", "relatedDecimalBcdText", "relatedBcdDecimalText"]) {
    assert.match(read("app.js"), new RegExp(`${key}: "[^"]+"`), `zh homepage ${key}`);
  }
});

test("2026-08-13 five Gray code pages have independent tools, SEO, locales, and crawl paths", () => {
  const definitions = [
    ["gray-code-to-octal", "Gray Code to Octal", "gray-to-octal", "grayToOctal"],
    ["octal-to-gray-code", "Octal to Gray Code", "octal-to-gray", "octalToGray"],
    ["gray-code-to-hex", "Gray Code to Hex", "gray-to-hex", "grayToHex"],
    ["gray-code-to-binary", "Gray Code to Binary", "gray-to-binary", "grayToBinary"],
    ["binary-to-gray-code", "Binary to Gray Code", "binary-to-gray", "binaryToGray"]
  ];
  const homepage = read("index.html");
  const sitemap = read("sitemap.xml");
  const context = { window: { asciiUnicodeI18n: { pages: {}, meta: {}, home: {} } } };
  vm.runInNewContext(read("gray-page-translations.js"), context);
  vm.runInNewContext(read("gray-page-locale-overrides.js"), context);
  for (const [slug, keyword, mode, pageKey] of definitions) {
    const html = read(`${slug}/index.html`);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)?.[1];
    assert.ok(title.includes(keyword) && title.length <= 60, `${slug} title`);
    assert.ok(description.length >= 110 && description.length <= 160, `${slug} description`);
    assert.equal(countMatches(html, /<h1\b/g), 1, `${slug} one H1`);
    assert.match(html, new RegExp(`<link rel="canonical" href="https:\\/\\/asciitounicode\\.com\\/${slug}\\/">`));
    assert.match(html, new RegExp(`data-page="${pageKey}"[^>]+data-default-mode="${mode}"`));
    assert.match(html, /<meta name="robots" content="index, follow">/);
    assert.match(html, /id="input-text"/);
    assert.match(html, /id="output-text"/);
    assert.match(html, /<table/);
    assert.match(html, /<pre><code>/);
    assert.match(html, /id="limits"/);
    assert.match(html, /gray-page-translations\.js/);
    assert.match(homepage, new RegExp(`href="${slug}\\/"`));
    assert.match(sitemap, new RegExp(`<loc>https:\\/\\/asciitounicode\\.com\\/${slug}\\/<\\/loc>[\\s\\S]*?<lastmod>2026-11-08<\\/lastmod>`));
    const page = context.window.asciiUnicodeI18n.pages[pageKey];
    const keys = Object.keys(page.zh);
    for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
      assert.equal(Object.keys(page[lang]).length, keys.length, `${pageKey}/${lang} keys`);
      assert.ok(Object.values(page[lang]).every(Boolean), `${pageKey}/${lang} translations`);
      assert.ok(context.window.asciiUnicodeI18n.meta[pageKey][lang].title, `${pageKey}/${lang} title`);
      assert.ok(context.window.asciiUnicodeI18n.meta[pageKey][lang].description, `${pageKey}/${lang} description`);
    }
  }
});

test("2026-08-14 five representation pages have unique tools, deep HTML, locales, and crawl paths", () => {
  const pages = [
    ["hex-to-gray-code", "Hex to Gray Code", "hex-to-gray", "hexToGray"],
    ["bcd-to-gray-code", "BCD to Gray Code", "bcd-to-gray", "bcdToGray"],
    ["gray-code-to-bcd", "Gray Code to BCD", "gray-to-bcd", "grayToBcd"],
    ["bcd-to-hex", "BCD to Hex", "bcd-to-hex", "bcdToHex"],
    ["binary-to-bcd", "Binary to BCD", "binary-to-bcd", "binaryToBcd"],
  ];
  const home = read("index.html");
  const sitemap = read("sitemap.xml");
  const translations = read("representation-page-translations.js");
  for (const [slug, keyword, mode, key] of pages) {
    const html = read(`${slug}/index.html`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.match(html, new RegExp(`<title>${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
    assert.match(html, new RegExp(`canonical[^>]+https://asciitounicode\\.com/${slug}/`));
    assert.match(html, new RegExp(`data-default-mode="${mode}"`));
    assert.match(html, /<meta name="robots" content="index, follow">/);
    assert.match(html, /<h2[^>]*>.*<\/h2>/s);
    assert.match(html, /<table class="conversion-table">/);
    assert.match(html, /<pre><code>/);
    assert.match(html, /"@type":"WebApplication"/);
    assert.match(html, /"@type":"Article"/);
    assert.match(html, /G-44TJT1E80H/);
    assert.match(html, /href="\.\.\/"/);
    assert.match(home, new RegExp(`href="${slug}/"`));
    assert.match(sitemap, new RegExp(`https://asciitounicode\\.com/${slug}/`));
    assert.match(translations, new RegExp(`"${key}"`));
    for (const lang of ["zh", "es", "pt", "fr", "de", "ja", "ko"]) {
      assert.match(translations, new RegExp(`"${lang}"`));
    }
  }
  const titles = pages.map(([slug]) => read(`${slug}/index.html`).match(/<title>([^<]+)<\/title>/)[1]);
  const descriptions = pages.map(([slug]) => read(`${slug}/index.html`).match(/<meta name="description" content="([^"]+)"/)[1]);
  assert.equal(new Set(titles).size, pages.length);
  assert.equal(new Set(descriptions).size, pages.length);
});

test("2026-11-08 production remediation keeps all fifteen numeric tools usable in the 390px first screen", () => {
  const slugs = [
    "decimal-to-hex", "decimal-to-binary", "binary-to-decimal", "binary-to-gray-code", "gray-code-to-binary",
    "gray-code-to-hex", "binary-to-bcd", "bcd-to-binary", "octal-to-gray-code", "gray-code-to-octal",
    "hex-to-gray-code", "gray-code-to-bcd", "bcd-to-gray-code", "hex-to-bcd", "bcd-to-hex",
  ];
  for (const slug of slugs) {
    const html = read(`${slug}/index.html`);
    assert.match(html, /integer-pages\.css\?v=20261108-first-screen/, `${slug} compact mobile converter stylesheet`);
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const article = schema["@graph"].find((node) => node["@type"] === "Article");
    assert.equal(article.dateModified, "2026-11-08", `${slug} Article dateModified`);
    assert.match(read("sitemap.xml"), new RegExp(`<loc>https:\\/\\/asciitounicode\\.com\\/${slug}\\/<\\/loc>[\\s\\S]*?<lastmod>2026-11-08<\\/lastmod>`), `${slug} sitemap lastmod`);
  }
  const css = read("integer-pages.css");
  assert.match(css, /@media \(max-width: 520px\)/);
  assert.match(css, /\.text-grid \{ grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1fr\)/);
  assert.match(css, /textarea \{ min-height: 120px/);
});

test("all indexable inner pages include Organization, WebSite, and Article structured data", () => {
  for (const file of ["unicode-to-ascii/index.html", "ascii-to-binary/index.html", "hex-to-ascii/index.html", "ascii-to-hex/index.html", "binary-to-ascii/index.html", "ascii-to-decimal/index.html", "decimal-to-ascii/index.html", "ascii-to-octal/index.html", "octal-to-ascii/index.html", "unicode-to-hex/index.html", "unicode-to-binary/index.html", "hex-to-unicode/index.html", "character-to-unicode/index.html", "decimal-to-unicode/index.html", "unicode-to-decimal/index.html", "hex-to-binary/index.html", "binary-to-hex/index.html", "hex-to-decimal/index.html", "octal-to-decimal/index.html", "octal-to-hex/index.html", "hex-to-octal/index.html", "base-converter/index.html", "binary-to-octal/index.html", "ascii-table/index.html", "decimal-to-octal/index.html", "octal-to-binary/index.html"]) {
    const html = read(file);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    const types = new Set(schemas.flatMap((item) => (item["@graph"] || [item]).map((node) => node["@type"])));
    assert.ok(types.has("Organization"), `${file} Organization`);
    assert.ok(types.has("WebSite"), `${file} WebSite`);
    assert.ok(types.has("Article"), `${file} Article`);
  }
});

test("Bing verification and IndexNow key are deployable", () => {
  const html = read("index.html");
  const key = "31931f36bb618ff58d3f46b968b13898";
  assert.match(html, /<meta name="msvalidate\.01" content="0989640E45A1A0DA3F475674FF45B199">/);
  assert.equal(read(`${key}.txt`).trim(), key);
});

test("GA4 is installed on every public page and custom events exclude text content", () => {
  for (const file of ["index.html", "unicode-to-ascii/index.html", "ascii-to-binary/index.html", "hex-to-ascii/index.html", "ascii-to-hex/index.html", "binary-to-ascii/index.html", "ascii-to-decimal/index.html", "decimal-to-ascii/index.html", "ascii-to-octal/index.html", "octal-to-ascii/index.html", "unicode-to-hex/index.html", "unicode-to-binary/index.html", "hex-to-unicode/index.html", "character-to-unicode/index.html", "decimal-to-unicode/index.html", "unicode-to-decimal/index.html", "hex-to-binary/index.html", "binary-to-hex/index.html", "hex-to-decimal/index.html", "octal-to-decimal/index.html", "octal-to-hex/index.html", "hex-to-octal/index.html", "base-converter/index.html", "binary-to-octal/index.html", "ascii-table/index.html", "decimal-to-octal/index.html", "octal-to-binary/index.html", "privacy.html", "terms.html", "contact.html", "404.html"]) {
    const html = read(file);
    assert.match(html, /googletagmanager\.com\/gtag\/js\?id=G-44TJT1E80H/, `${file} GA4 loader`);
    assert.match(html, /gtag\('config', 'G-44TJT1E80H'\)/, `${file} GA4 config`);
  }

  const js = read("app.js");
  assert.match(js, /window\.gtag\("event", name, analyticsParams\)/);
  assert.match(js, /delete safeDetails\.input/);
  assert.match(js, /delete safeDetails\.output/);
  assert.doesNotMatch(read("privacy.html"), /If analytics is enabled later/);
});

test("Adsterra units are installed once on indexable pages and excluded from trust and error pages", () => {
  const indexablePages = [
    "index.html",
    ...fs.readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, "index.html")))
      .map((entry) => `${entry.name}/index.html`)
      .filter((file) => /<meta name="robots" content="index, follow">/.test(read(file)))
      .sort()
  ];

  const sitemapPages = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1]).pathname.replace(/^\//, "") + "index.html")
    .sort();
  assert.deepEqual([...indexablePages].sort(), sitemapPages, "all indexable pages must be in the sitemap");
  for (const file of indexablePages) {
    const html = read(file);
    assert.equal(countMatches(html, /https:\/\/abscloud\.org\/1\/5d2a09f34441d80c4a5995ae3e54b536/g), 1, `${file} pop-under`);
    assert.equal(countMatches(html, /https:\/\/bauval\.org\/21\/e461d4af3610582a106c32482d369235/g), 1, `${file} native loader`);
    assert.equal(countMatches(html, /id="container-e461d4af3610582a106c32482d369235"/g), 1, `${file} native container`);
    assert.equal(countMatches(html, /https:\/\/araplhn\.org\/4\/282d2d4e1c52fa187575a744758bc9b7/g), 1, `${file} smart link`);
    assert.equal(countMatches(html, /https:\/\/bauval\.org\/14\/2923dcc7f61626eb194c14860c70a4e7/g), 1, `${file} social bar`);
    assert.equal(countMatches(html, /data-key="dcab946f2471e698948f018c75a3a664"/g), 1, `${file} 160x600 loader`);
    assert.equal(countMatches(html, /data-adsterra-banner/g), 6, `${file} six banner placements`);
    for (const unit of ["32716829", "32716830", "32716831", "32716832", "32716833", "30827538"]) {
      assert.equal(countMatches(html, new RegExp(`data-ad-unit="${unit}"`, "g")), 1, `${file} unit ${unit}`);
    }
    assert.equal(countMatches(html, /src="\/adsterra-banners\.js\?v=20261207-auto-ads" defer/g), 1, `${file} automatic banner loader`);
    assert.doesNotMatch(html, /incompatibletorchvulture\.com|data-consent|type="text\/plain"/, `${file} current automatic scripts`);
    assert.match(html, /rel="sponsored nofollow noopener noreferrer"/, `${file} sponsored relationship`);
    assert.ok(html.indexOf("https://abscloud.org/1/5d2a09f34441d80c4a5995ae3e54b536") < html.indexOf("</head>"), `${file} pop-under in head`);
    assert.ok(html.indexOf("class=\"adsterra-zone\"") < html.indexOf("<footer class=\"site-footer\">"), `${file} ad units before footer`);
    assert.ok(html.indexOf("https://bauval.org/14/2923dcc7f61626eb194c14860c70a4e7") < html.indexOf("</body>"), `${file} social bar before body end`);
  }

  for (const file of ["privacy.html", "terms.html", "contact.html", "404.html"]) {
    assert.doesNotMatch(read(file), /incompatibletorchvulture\.com|bauval\.org|abscloud\.org|araplhn\.org|adsterra-banners\.js/, `${file} must remain ad-free`);
  }

  const privacy = read("privacy.html");
  assert.match(privacy, /Third-Party Advertising/);
  assert.match(privacy, /data-i18n="advertisingText"/);
  assert.match(read("translations.js"), /advertisingPrivacyCopy/);
  assert.match(read("index.html"), /public converter pages load third-party advertising scripts/i);
  assert.doesNotMatch(read("index.html"), /Yes\. The converter runs locally in your browser/);
});

test("public pages do not expose internal strategy wording", () => {
  const combined = [
    "index.html",
    "404.html",
    "privacy.html",
    "terms.html",
    "contact.html",
    "unicode-to-ascii/index.html",
    "ascii-to-binary/index.html",
    "hex-to-ascii/index.html",
    "ascii-to-hex/index.html",
    "binary-to-ascii/index.html",
    "ascii-to-decimal/index.html",
    "decimal-to-ascii/index.html",
    "ascii-to-octal/index.html",
    "octal-to-ascii/index.html",
    "unicode-to-hex/index.html",
    "unicode-to-binary/index.html",
    "hex-to-unicode/index.html",
    "character-to-unicode/index.html",
    "decimal-to-unicode/index.html",
    "unicode-to-decimal/index.html",
    "hex-to-binary/index.html",
    "binary-to-hex/index.html",
    "hex-to-decimal/index.html",
    "octal-to-decimal/index.html",
    "octal-to-hex/index.html",
    "hex-to-octal/index.html",
    "base-converter/index.html",
    "binary-to-octal/index.html",
    "ascii-table/index.html",
    "decimal-to-octal/index.html",
    "octal-to-binary/index.html",
    "new-page-translations.js",
    "ascii-table.js",
    "app.js"
  ].map(read).join("\n");
  assert.doesNotMatch(combined, /boutique tool page|One keyword|一个关键词|精品工具页/);
  assert.doesNotMatch(combined, /hello@asciitounicode\.com/);
});
