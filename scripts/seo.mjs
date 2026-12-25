// SEO build step (runs at the end of build.mjs, on dist/):
//  1. /ru and /kk: Russian and Kazakh copies of the homepage with their text already in the HTML
//     (search engines, Yandex especially, read it without running the language switch),
//     their own title, description, canonical and language links. _redirects serves them at /ru and /kk.
//  2. sitemap.xml with every public page, so Google and Yandex find them.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, rmSync } from 'node:fs';

const SITE = 'https://intellectfirst.com';
const today = new Date().toISOString().slice(0, 10);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const META = {
  ru: {
    title: 'Курсы английского языка в Костанае и онлайн — IF Academy (Intellect First)',
    desc: 'Школа английского языка в Костанае: мини-группы по 3–6 человек, подготовка к IELTS, английский для детей и подростков, бизнес-английский и онлайн-уроки с местными и native-преподавателями. Бесплатный тест на уровень.',
    locale: 'ru_RU'
  },
  kk: {
    title: 'Қостанайдағы ағылшын тілі курстары және онлайн — IF Academy (Intellect First)',
    desc: 'Қостанайдағы ағылшын тілі мектебі: 3–6 адамдық шағын топтар, IELTS-ке дайындық, балалар мен жасөспірімдерге ағылшын тілі, іскерлік ағылшын және жергілікті әрі шетелдік мұғалімдермен онлайн сабақтар. Деңгейді анықтайтын тегін тест.',
    locale: 'kk_KZ'
  }
};

// ---------- 1. Russian and Kazakh homepages ----------
const home = readFileSync('dist/index.html', 'utf8');
const start = home.indexOf('var I18N = {');
const fnAt = home.indexOf('function applyLang', start);
let I18N = null;
if (start > 0 && fnAt > start) {
  const end = home.lastIndexOf('};', fnAt);
  try { I18N = new Function('return ' + home.slice(start + 'var I18N = '.length, end + 1))(); } catch (e) { console.log('SEO: could not read I18N:', e.message); }
}
const seoBlock = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
if (I18N && seoBlock.test(home)) {
  for (const lang of ['ru', 'kk']) {
    const dict = I18N[lang] || {}, m = META[lang];
    let s = home.replace(/<html lang="en"/, `<html lang="${lang}" data-force-lang="${lang}"`);
    // Head: the language's own title, description, canonical and social cards; the language links and business data stay.
    s = s.replace(/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`);
    s = s.replace(seoBlock, block => block
      .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(m.desc)}`)
      .replace(/(<link rel="canonical" href=")[^"]*/, `$1${SITE}/${lang}`)
      .replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}/${lang}`)
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(m.title)}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(m.desc)}`)
      .replace(/(<meta property="og:locale" content=")[^"]*/, `$1${m.locale}`)
      .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(m.title)}`)
      .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(m.desc)}`));
    // /ru/ (with a slash) would load the page's relative files from the wrong folder: go to /ru before anything loads.
    s = s.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<script>if(/^\\/${lang}\\/+$/.test(location.pathname))location.replace('/${lang}'+location.search+location.hash)</script>`);
    // Body: put the translated text straight into every plain-text element that has a data-i18n key.
    let n = 0;
    s = s.replace(/(<([a-z][a-z0-9]*)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (all, open, tag, key, text, close) => {
      const v = dict[key];
      if (typeof v !== 'string' || v.includes('{{')) return all;
      n++; return open + esc(v) + close;
    });
    writeFileSync(`dist/index-${lang}.html`, s);
    console.log(`SEO: /${lang} homepage written (${n} texts translated in the HTML)`);
  }
} else console.log('SEO: /ru and /kk homepages NOT written (I18N or seo block not found)');

// ---------- 1b. /learn: the same page in its "courses, prices, staff and FAQs" view (redesign 20 Dec 2026) ----------
// Its source is the root index.html, which build.mjs leaves at dist/learn-source.html (the homepage itself is landing/home.html).
const learn = readFileSync('dist/learn-source.html', 'utf8');
rmSync('dist/learn-source.html');
if (seoBlock.test(learn)) {
  const t = 'English Courses and Prices in Kostanay & Online — IF Academy';
  const d = 'Compare IF Academy courses and prices: General English A0–C1, IELTS, Business English, kids and teens, in class in Kostanay or live online with local and native teachers.';
  let s = learn.replace(/<title>[^<]*<\/title>/, `<title>${esc(t)}</title>`);
  s = s.replace(seoBlock, block => block
    .replace(/<link rel="alternate" hreflang[^>]*>\n?/g, '')
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(d)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${SITE}/learn`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${SITE}/learn`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(t)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(d)}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(t)}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(d)}`));
  s = s.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<script>if(/^\\/learn\\/+$/.test(location.pathname))location.replace('/learn'+location.search+location.hash)</script>`);
  writeFileSync('dist/index-learn.html', s);
  console.log('SEO: /learn page written');
}

// ---------- 2. sitemap.xml ----------
// Public pages only. Sign-in, staff, admin, lesson and redirected pages are left out on purpose.
const PAGES = [
  ['/', 1.0, 'weekly'], ['/ru', 1.0, 'weekly'], ['/kk', 0.9, 'weekly'], ['/learn', 0.9, 'weekly'],
  ['/online/', 0.9, 'monthly'], ['/a/placement-test/', 0.9, 'monthly'], ['/a/ielts/', 0.8, 'monthly'], ['/a/ielts/tips/', 0.6, 'monthly'],
  ['/a/young-learners/', 0.8, 'monthly'], ['/a/class-catalog/', 0.8, 'weekly'], ['/languages/', 0.7, 'monthly'],
  ['/articles/', 0.7, 'daily'], ['/app/', 0.6, 'monthly'], ['/courses/ielts/', 0.6, 'monthly'],
  ['/a/kids-quest/', 0.4, 'monthly'], ['/a/word-tiles/', 0.4, 'monthly'], ['/a/grammar-arena/', 0.4, 'monthly'],
  ['/a/kazakh-a1-b1/', 0.5, 'monthly'], ['/a/russian-a1-b1/', 0.5, 'monthly'], ['/privacy/', 0.2, 'yearly']
];
const alt = `    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/"/>\n    <xhtml:link rel="alternate" hreflang="ru" href="${SITE}/ru"/>\n    <xhtml:link rel="alternate" hreflang="kk" href="${SITE}/kk"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>\n`;
const urls = PAGES.filter(([p]) => ['/', '/ru', '/kk', '/learn'].includes(p) || existsSync(`dist${p}index.html`)).map(([p, pr, cf]) =>
  `  <url>\n    <loc>${SITE}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${cf}</changefreq>\n    <priority>${pr.toFixed(1)}</priority>\n` +
  (['/', '/ru', '/kk'].includes(p) ? alt : '') + '  </url>');
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
console.log('SEO: sitemap.xml written with', urls.length, 'pages');

// ---------- 3. Canonical address on every public page ----------
// The same pages are also reachable at ru.intellectfirst.com (relay for Russia) and *.netlify.app;
// a canonical link tells search engines that intellectfirst.com is the real address, so they don't split the ranking.
let canon = 0;
(function walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = `${dir}/${n}`;
    if (n === 'lessons' || n === 'node_modules' || n === 'media') continue;
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (n !== 'index.html') continue;
    let s = readFileSync(p, 'utf8');
    if (/rel="canonical"/.test(s) || /noindex/.test(s) || !/<\/head>/i.test(s)) continue;
    const path = p.slice('dist'.length, -'index.html'.length);
    s = s.replace(/<\/head>/i, `<link rel="canonical" href="${SITE}${path}">\n</head>`);
    writeFileSync(p, s); canon++;
  }
})('dist');
console.log('SEO: canonical link added to', canon, 'public pages');

// ---------- 4. Yandex Metrica on the public pages ----------
// Counter 115229218 (intellectfirst.com and its subdomains, Almaty time, KZT). Only the pages in the sitemap
// and the /ru, /kk homepages get it: sign-in, student, staff and lesson pages stay without analytics.
const METRICA_ID = 115229218;
const METRICA = `<!-- Yandex.Metrika counter -->
<script type="text/javascript">(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${METRICA_ID},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});</script>
<noscript><div><img src="https://mc.yandex.ru/watch/${METRICA_ID}" style="position:absolute;left:-9999px" alt=""></div></noscript>
<!-- /Yandex.Metrika counter -->
`;
let tagged = 0;
for (const f of ['dist/index.html', 'dist/index-ru.html', 'dist/index-kk.html', 'dist/index-learn.html',
  ...PAGES.map(([p]) => `dist${p}index.html`).filter(f => !/dist\/(ru|kk)?index\.html$/.test(f))]) {
  if (!existsSync(f)) continue;
  let s = readFileSync(f, 'utf8');
  if (s.includes('mc.yandex.ru/metrika') || !/<\/head>/i.test(s)) continue;
  writeFileSync(f, s.replace(/<\/head>/i, `${METRICA}</head>`)); tagged++;
}
console.log('SEO: Yandex Metrica added to', tagged, 'public pages');
