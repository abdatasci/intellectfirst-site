/* IF World Languages page (/languages/): Mandarin Chinese, Spanish and Arabic online at IF Academy, with the course map
   for students and the teachers' guide and free resources. The unit lists are read from the IF Lingo course files, so the
   page always matches the courses.   node tools/lingo/build-languages-page.cjs */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const C = {}, X = {}, ctx = { window: {}, console };
const IFX = { course(c) { C[c.id] = Object.assign(c, { units: [] }); }, units(id, u) { C[id].units.push(...u); }, order() {}, moreWords(id, m) { X[id] = m; }, listening() {} };
ctx.IFX = IFX; ctx.window.IFX = IFX; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'app/courses/_kit.js'), 'utf8'), ctx);
for (const f of ['zh-a1', 'zh-tw-a1', 'es-a1', 'es-la-a1', 'ar-a1', 'ar-eg-a1']) vm.runInContext(fs.readFileSync(path.join(ROOT, `app/courses/lingo-${f}.js`), 'utf8'), ctx);
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, '');

function unitTable(cid) {
  const c = C[cid];
  return '<ol class="units">' + c.units.filter(u => /^u\d+$/.test(u.id)).map(u => {
    const g = u.lessons.find(l => l.type === 'grammar' || l.type === 'skill');
    return `<li><b>${e(u.title)}</b><span>${e(u.topic)}${g ? ' · ' + e(strip(g.title)) : ''}</span></li>`;
  }).join('') + '</ol>';
}
const L = [
  { key: 'zh', name: 'Mandarin Chinese', native: '中文 · 普通话', flag: '🀄', a: 'zh-a1', b: 'zh-tw-a1', va: 'Simplified characters', vb: 'Traditional characters',
    vad: 'Mainland China and Singapore. The characters of HSK, of most textbooks and of business with China.', vbd: 'Taiwan and Hong Kong. The same words and pinyin, with traditional characters and Taiwan usage (計程車, 哪裡).',
    std: 'HSK 3.0 (国际中文教育中文水平等级标准). A1 = HSK 3.0 Level 1: 300 words, 246 characters to recognise; listening and reading in the exam. The new HSK runs from 13 December 2026.',
    why: 'The second most spoken language in the world and Kazakhstan’s biggest trading partner: logistics, trade, university study in China.' },
  { key: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸', a: 'es-a1', b: 'es-la-a1', va: 'Spain', vb: 'Latin America',
    vad: 'Castilian Spanish: vosotros, the “th” sound, coche, móvil, euros. The Spanish of DELE exams and of Europe.', vbd: 'The Spanish of 400 million people in the Americas: ustedes for everyone, the “s” sound, carro, celular, pesos.',
    std: 'CEFR A1, following the Instituto Cervantes Plan Curricular (Niveles de referencia) and the DELE A1 exam topics. 400 words at A1.',
    why: 'Spoken in 21 countries by about 500 million native speakers: travel, study, football, music and film.' },
  { key: 'ar', name: 'Arabic', native: 'العربية', flag: '🌙', a: 'ar-a1', b: 'ar-eg-a1', va: 'Modern Standard Arabic', vb: 'Egyptian Arabic',
    vad: 'al-Fuṣḥā: the Arabic of books, news, signs, the internet and formal speech in all 22 Arab countries. Fully vowelled words for beginners.', vbd: 'The everyday spoken Arabic of Egypt, understood across the Arab world through Egyptian films, TV and songs.',
    std: 'CEFR A1 (the ACTFL Novice levels for Arabic). The alphabet and joined writing first, then 300 words, with Latin letters under every Arabic line.',
    why: 'The language of 22 countries and of the Qur’an, with growing business, tourism and study links to Kazakhstan.' },
];

const sec = l => `
<section class="lang-sec" id="${l.key}">
  <div class="wrap">
    <div class="lh"><span class="flag">${l.flag}</span><div><div class="eyebrow">${e(l.native)}</div><h2>${e(l.name)}</h2><p class="why">${e(l.why)}</p></div></div>
    <div class="cols2">
      <div class="card"><div class="eyebrow">Version 1</div><h3>${e(l.va)}</h3><p>${e(l.vad)}</p><a class="btn btn-navy sm" href="/app/lingo/#/course/${l.a}">Open the course in IF Lingo →</a></div>
      <div class="card"><div class="eyebrow">Version 2</div><h3>${e(l.vb)}</h3><p>${e(l.vbd)}</p><a class="btn btn-navy sm" href="/app/lingo/#/course/${l.b}">Open the course in IF Lingo →</a></div>
    </div>
    <p class="std"><b>Standard.</b> ${e(l.std)}</p>
    <details class="map"><summary>The A1 course: 20 units + level test</summary>${unitTable(l.a)}<p class="note">Every unit: new words with sound and pronunciation · a grammar point explained in English with practice · a reading · a listening · a unit check. Then a 30-question level test. A2, B1 and B2 follow.</p></details>
  </div>
</section>`;

const RES = {
  zh: [['HSK 3.0 levels and word lists', 'https://www.chinaeducenter.com/en/hsk/newhskband1.php', 'What New HSK Level 1 contains.'], ['HSK vocabulary lists (CLI)', 'https://studycli.org/chinese-tools/hsk-vocabulary/', 'Word lists for every HSK level, with pinyin and English.'], ['Elementary Mandarin (open textbook)', 'https://open.umn.edu/opentextbooks/textbooks/1106', 'A free first-year Mandarin textbook.'], ['Learning Chinese: a foundation course (MIT OpenCourseWare)', 'https://ocw.mit.edu/resources/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011', 'A free foundation course with audio and video.'], ['Beginners’ Chinese taster (OpenLearn)', 'https://www.open.edu/openlearn/languages/beginners-chinese-taster-course/content-section-0', 'A free short course from The Open University.']],
  es: [['Acceso (University of Kansas)', 'https://acceso.ku.edu/instructor/index.shtml', 'A free online Spanish course built around culture, with video.'], ['Semillas: Elementary Spanish I (open textbook)', 'https://open.umn.edu/opentextbooks/textbooks/semillas-elementary-spanish-i', 'Free beginner textbook: about me, my home, my family, my likes.'], ['DELE A1 exam guide (Instituto Cervantes)', 'https://examenes.cervantes.es/sites/default/files/DELE_A1E_v2020_Gu%C3%ADa%20de%20examen_0.pdf', 'What the official A1 exam tests.'], ['Spanish open textbooks (Open Textbook Library)', 'https://open.umn.edu/opentextbooks/textbooks/1134', 'More free Spanish course books.']],
  ar: [['Elementary Arabic I (Michigan State University)', 'https://openbooks.lib.msu.edu/arb101/', 'Free open textbook: letters, sounds and first Modern Standard Arabic.'], ['First Year Arabic (Northwestern University)', 'https://openbooks.library.northwestern.edu/firstyeararabic/front-matter/about/', 'A free first-year Arabic textbook.'], ['Elementary Arabic (Portland State University)', 'https://pdxscholar.library.pdx.edu/pdxopen/8/', 'Free open textbook for beginners.'], ['El-Mumtaaz: Egyptian Arabic (University of Arizona)', 'https://cercll.arizona.edu/el-mumtaaz-arabic', 'Beginner Egyptian Arabic with culture first.']],
};
const resList = k => '<ul class="res">' + RES[k].map(r => `<li><a href="${e(r[1])}" target="_blank" rel="noopener">${e(r[0])}</a><span>${e(r[2])}</span></li>`).join('') + '</ul>';

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0A182F">
<title>World Languages online — Mandarin Chinese, Spanish, Arabic · IF Academy</title>
<meta name="description" content="Learn Mandarin Chinese (Simplified or Traditional), Spanish (Spain or Latin America) and Arabic (Modern Standard or Egyptian) online with IF Academy: live lessons on our own platform, video and slides on one screen, and full courses in the IF Lingo app.">
<link rel="icon" href="/brand/favicon-64.png">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=Source+Sans+3:wght@400;600;700&family=Noto+Sans+SC:wght@500&family=Noto+Naskh+Arabic:wght@500&display=swap">
<style>
:root{--navy:#0B1930;--navy-2:#203650;--oak:#C8A55B;--oak-deep:#A47C58;--oak-light:#E9D7AE;--oak-wash:#F5F4F0;--ink:#0B1930;--ink-soft:#3A4D66;--line:rgba(11,25,48,.13);
--display:'Source Serif 4',Cambria,Georgia,serif;--sans:'Source Sans 3','Noto Sans SC','Noto Naskh Arabic',Calibri,system-ui,sans-serif}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:var(--sans);font-size:16.5px;line-height:1.6;color:var(--ink);background:#fff}
a{color:inherit}.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
h1,h2,h3{font-family:var(--display);font-weight:400;letter-spacing:-.02em;line-height:1.1;margin:0}
.eyebrow{font-size:12px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--oak-deep)}
.btn{display:inline-flex;align-items:center;gap:8px;padding:13px 22px;border-radius:2px;font-weight:700;font-size:15px;text-decoration:none;border:1.5px solid transparent}
.btn.sm{padding:9px 14px;font-size:14px;margin-top:14px}.btn-gold{background:var(--oak);color:#fff}.btn-navy{background:var(--navy);color:#fff}.btn-line{border-color:rgba(255,255,255,.35);color:#fff}
header{position:sticky;top:0;z-index:20;background:rgba(11,25,48,.94);backdrop-filter:blur(10px);color:#fff}
header .wrap{display:flex;align-items:center;gap:20px;height:64px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none}.brand img{width:34px;height:34px}.brand b{font-family:var(--display);font-size:17px}
nav.links{display:flex;gap:20px;margin-left:auto}nav.links a{font-size:14px;color:rgba(255,255,255,.78);text-decoration:none}
@media(max-width:760px){nav.links{display:none}}
.hero{background:radial-gradient(1000px 480px at 85% -10%,rgba(184,137,90,.22),transparent 60%),linear-gradient(180deg,#0B1930,#13294C);color:#fff;padding:72px 0 64px}
.hero h1{font-size:clamp(34px,4.6vw,56px);max-width:820px}.hero h1 i{font-style:italic;color:var(--oak-light)}
.hero p{font-size:18px;color:rgba(255,255,255,.8);max-width:640px;margin:20px 0 28px}
.chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px}.chips a{padding:8px 14px;border:1px solid rgba(255,255,255,.25);border-radius:999px;text-decoration:none;font-size:15px}
section{padding:72px 0}.lang-sec:nth-of-type(even){background:var(--oak-wash)}
.lh{display:flex;gap:18px;align-items:flex-start;margin-bottom:26px}.flag{font-size:44px;line-height:1}
.lh h2{font-size:clamp(30px,3.6vw,44px);margin-top:6px}.why{color:var(--ink-soft);max-width:720px;margin:10px 0 0}
.cols2{display:grid;grid-template-columns:1fr 1fr;gap:20px}.cols3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media(max-width:820px){.cols2,.cols3{grid-template-columns:1fr}}
.card{background:#fff;border:1px solid var(--line);border-radius:3px;padding:24px}.card h3{font-size:22px;margin:8px 0 6px}.card p{color:var(--ink-soft);margin:0}
.std{margin:22px 0 10px;color:var(--ink-soft)}
details.map{background:#fff;border:1px solid var(--line);border-radius:3px;padding:16px 20px;margin-top:12px}details.map summary{cursor:pointer;font-weight:700}
ol.units{columns:2;column-gap:36px;margin:16px 0 0;padding-left:22px}ol.units li{break-inside:avoid;margin-bottom:8px}ol.units b{display:block;font-weight:600}ol.units span{font-size:14px;color:var(--ink-soft)}
@media(max-width:700px){ol.units{columns:1}}
.note{font-size:14.5px;color:var(--ink-soft)}
.how .card .n{font:400 34px var(--display);color:var(--oak-deep)}
table.plan{width:100%;border-collapse:collapse;margin-top:14px;background:#fff}table.plan td,table.plan th{border:1px solid var(--line);padding:9px 12px;text-align:left;vertical-align:top;font-size:15px}table.plan th{background:var(--navy);color:#fff;font-weight:600}
ul.res{list-style:none;padding:0;margin:10px 0 0;display:grid;gap:10px}ul.res li{display:grid;gap:2px}ul.res a{font-weight:700;color:var(--navy)}ul.res span{font-size:14.5px;color:var(--ink-soft)}
.cta{background:var(--navy);color:#fff;text-align:center}.cta p{color:rgba(255,255,255,.78)}
footer{padding:26px 0;font-size:14px;color:var(--ink-soft);text-align:center}
</style>
</head>
<body>
<header><div class="wrap"><a class="brand" href="/"><img src="/brand/if-shield-256.webp" alt="IF Academy"><b>IF World Languages</b></a>
<nav class="links"><a href="#zh">Chinese</a><a href="#es">Spanish</a><a href="#ar">Arabic</a><a href="#how">How it works</a><a href="#teachers">For teachers</a></nav></div></header>

<section class="hero"><div class="wrap">
  <div class="eyebrow" style="color:var(--oak-light)">IF Academy · Online · New</div>
  <h1 style="margin-top:14px">Mandarin Chinese, Spanish and Arabic, <i>live online</i>, on our own platform</h1>
  <p>Live lessons with video, your lesson slides and a shared pen on one screen, plus a full course in the IF Lingo app between lessons. Every language comes in two versions, so you learn the one you need.</p>
  <a class="btn btn-gold" href="https://t.me/abliem?text=Hello%21%20I%20would%20like%20a%20trial%20lesson%20in%20Chinese%20%2F%20Spanish%20%2F%20Arabic.">Ask for a trial lesson</a> &nbsp; <a class="btn btn-line" href="/app/lingo/">Try IF Lingo free</a>
  <div class="chips"><a href="#zh">🀄 中文 Simplified · 繁體 Traditional</a><a href="#es">🇪🇸 España · 🌎 América Latina</a><a href="#ar">🌙 الفصحى · 🇪🇬 مصري</a></div>
</div></section>

${L.map(sec).join('')}

<section id="how" class="how"><div class="wrap">
  <div class="eyebrow">How it works</div><h2 style="font-size:clamp(28px,3.4vw,40px);margin:8px 0 24px">One platform for the lesson and the homework</h2>
  <div class="cols3">
    <div class="card"><div class="n">1</div><h3>Live lesson</h3><p>Join from your phone or computer at intellectfirst.com. Video call, lesson slides, a shared pen and chat on one screen: no Zoom, no downloads. One-to-one or a small group.</p></div>
    <div class="card"><div class="n">2</div><h3>IF Lingo between lessons</h3><p>Words with sound and pronunciation, grammar explained in English, readings, listenings and a check in every unit. Your progress and streak are saved.</p></div>
    <div class="card"><div class="n">3</div><h3>Level test</h3><p>Each level ends with a 30-question test, so you and your teacher know when you are ready for the next level.</p></div>
  </div>
</div></section>

<section id="teachers" style="background:var(--oak-wash)"><div class="wrap">
  <div class="eyebrow">For teachers</div><h2 style="font-size:clamp(28px,3.4vw,40px);margin:8px 0 14px">Teaching an IF World Languages course</h2>
  <p class="note" style="font-size:16px;max-width:820px">Every A1 course has 20 units. At <b>two 60-minute lessons a week</b>, one unit a week plus review weeks, A1 takes about <b>12 weeks</b>; at three lessons a week, about 8. Students do the unit in IF Lingo before or after the live lesson; the live lesson is for speaking.</p>
  <h3 style="margin-top:26px">A 60-minute online lesson</h3>
  <table class="plan"><tr><th>Time</th><th>Stage</th><th>What you do</th></tr>
  <tr><td>5 min</td><td>Warm-up</td><td>Greet in the target language; one question from last lesson; check the IF Lingo unit was done.</td></tr>
  <tr><td>10 min</td><td>Words</td><td>Show the unit’s words on the slides; students repeat; pronunciation (tones, sounds, stress). Students say a sentence with each word.</td></tr>
  <tr><td>15 min</td><td>Grammar</td><td>Explain the unit’s grammar point with the examples from the course; 3–4 quick questions; students make their own sentences.</td></tr>
  <tr><td>10 min</td><td>Read and listen</td><td>Read the unit dialogue together (roles); play the listening; ask the three questions.</td></tr>
  <tr><td>15 min</td><td>Speaking task</td><td>Role-play the unit situation (café, shop, directions…) with real information from the students’ lives.</td></tr>
  <tr><td>5 min</td><td>Wrap-up</td><td>Three new phrases on the shared board; homework: the next IF Lingo unit and the word bank.</td></tr></table>
  <div class="cols3" style="margin-top:28px">
    <div class="card"><h3>Chinese teachers</h3><p>Teach pinyin and tones in the first two weeks and correct tones every lesson. Show characters from the start but test recognition, not handwriting, at A1. Choose Simplified or Traditional with the student and keep to it.</p>${resList('zh')}</div>
    <div class="card"><h3>Spanish teachers</h3><p>Follow the student’s version: Spain (vosotros, pretérito perfecto for today) or Latin America (ustedes, pretérito indefinido). Point out the other version’s words when they come up (coche / carro).</p>${resList('es')}</div>
    <div class="card"><h3>Arabic teachers</h3><p>Spend the first lessons on the letters and joining; write on the shared board. Modern Standard students read vowelled words; Egyptian students learn by ear first, with Latin letters as support. Do not mix the two versions in one course.</p>${resList('ar')}</div>
  </div>
</div></section>

<section class="cta"><div class="wrap">
  <h2 style="font-size:clamp(28px,3.4vw,40px)">Start with a trial lesson</h2>
  <p style="margin:14px auto 24px;max-width:560px">Tell us the language and the version you want. Online, from anywhere: IF Academy, Al-Farabi 19, Kostanay.</p>
  <a class="btn btn-gold" href="https://t.me/abliem?text=Hello%21%20I%20would%20like%20a%20trial%20lesson%20in%20Chinese%20%2F%20Spanish%20%2F%20Arabic.">Write to us on Telegram</a>
</div></section>
<footer>IF Academy · Intellect First · Kostanay · <a href="/">intellectfirst.com</a></footer>
</body>
</html>
`;
fs.mkdirSync(path.join(ROOT, 'languages'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'languages/index.html'), html);
console.log('languages/index.html', html.length);
