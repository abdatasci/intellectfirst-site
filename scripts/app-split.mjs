// Faster start for the IF App pages (27 Dec 2026).
// The six app pages list about 60 course and article scripts, and nothing can be drawn until all of them have arrived. This step
// runs those scripts once, exactly in the page's order, and writes into dist/:
//   core               the app itself: its scripts and styles, the same for all six pages
//   outline-<page>     only the names: courses, units, lessons and word counts
//   <course>           everything in one course, as the app would have it; tools and articles: scripts used only inside a lesson
// Each of these is one "pack", published twice: app/_v/<name>.<hash>.bin is compressed here and never changes (browsers keep it for a
// year, see netlify.toml), app/content/<name>.txt is the plain copy for old browsers. The page gets two packs with the small loader
// scripts/app-boot.js; ifx.js (see "content on demand") gets a course when it is opened.
// The source pages and course files stay as they are. If anything looks wrong here, the pages are published unsplit.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import vm from 'node:vm';

export const PAGES = { hub: 'app/index.html', general: 'app/general/index.html', kids: 'app/kids/index.html', ielts: 'app/ielts/index.html', business: 'app/business/index.html', lingo: 'app/lingo/index.html' };
const TAG = /<script src="\/((?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.js)(\?v=[\w-]+)?"><\/script>/gi;
const CONTENT = f => /^app\/courses\//.test(f) && !f.endsWith('/standards.js');
const ARTICLES = f => /^app\/articles(-low|-high)?\.js$/.test(f);
const TOOLS = f => /^(app\/(vocab-engine|vocab-bank|grammar-info|charts)|robots)\.js$/.test(f);   // used only inside a lesson or a word set
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 10);
const words = u => { const seen = new Set(); if (u.words) return u.words.length; u.lessons.forEach(l => { if (l.type === 'vocab') (l.words || []).forEach(w => { if (w.w && w.d) seen.add(w.w); }); }); (u.xw || []).forEach(w => seen.add(w.w)); return seen.size; };
const VSET = 22;   // the same as in ifx.js
const sets = c => c.units.reduce((n, u) => n + (u.xw && u.xw.length ? Math.max(1, Math.round(words(u) / VSET)) : 1), 0);

const element = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : element(), apply: () => element(), set: () => true });

/** Runs the page's scripts without a browser; returns the finished courses and the pictures the course files add. */
export function coursesOf(root, html) {
  const files = [...html.matchAll(TAG)].map(m => m[1]).filter(f => f.startsWith('app/'));
  const none = () => {}, ready = [];
  const w = { console, setTimeout: none, setInterval: none, clearTimeout: none, URLSearchParams, addEventListener: none, matchMedia: () => ({ matches: false, addEventListener: none }),
    fetch: () => new Promise(none), localStorage: { getItem: () => null, setItem: none }, sessionStorage: { getItem: () => null, setItem: none },
    location: { hash: '', search: '', pathname: '/app/' }, navigator: {}, history: {}, IFX_BUILD: true };
  w.window = w;
  w.document = { addEventListener: (e, f) => { if (e === 'DOMContentLoaded') ready.push(f); }, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: element, head: element(), body: element(), documentElement: element() };
  vm.createContext(w);
  const pics = [], coded = {};   // coded: the lessons with code that a course's own file makes
  let addPics = null;
  for (const f of files) {
    const before = new Set(Object.keys(w));   // a content file may add courses and pictures; anything else it leaves behind would be lost, so it stops the split
    if (CONTENT(f) && !addPics) {
      addPics = w.IFX_PIC.add; w.IFX_PIC.add = m => { pics.push(m); return addPics(m); };
    }
    vm.runInContext(readFileSync(`${root}/${f}`, 'utf8'), w, { filename: f });
    const own = CONTENT(f) && w.IFX.get(f.slice(12, -3)); if (own) coded[own.id] = codeIn(own);
    const extra = CONTENT(f) && Object.keys(w).filter(k => !before.has(k)); if (extra && extra.length) throw new Error(`${f} adds window.${extra[0]}`);
  }
  ready.forEach(f => f());   // ifx.js finishes the courses (prepCourses) and stops there, see IFX_BUILD
  return { list: w.IFX.all(), pics, coded };
}
const codeIn = c => c.units.flatMap(u => u.lessons.filter(hasCode).map(l => u.id + '/' + l.id)).join();
const hasCode = o => typeof o === 'function' || (o && typeof o === 'object' && Object.values(o).some(hasCode));

const BOOT = readFileSync(new URL('./app-boot.js', import.meta.url), 'utf8').replace(/^\s*\/\/.*\n|^\/\*[\s\S]*?\*\/\n/gm, '');

export function split(root) {
  const packs = new Map(), files = new Map(), pages = [], read = f => readFileSync(`${root}/${f}`, 'utf8');
  /** Adds a pack and returns its address for the loader: name.hash */
  const pack = (name, text) => { if (packs.has(name) && packs.get(name) !== text) throw new Error(name + ' is not the same on every page'); packs.set(name, text); return `${name}.${hash(text)}`; };
  const part = (n, f, text = read(f)) => { if (/^\/\/@@ \d+ /m.test(text)) throw new Error(f + ' has a line that looks like the start of a part'); return `//@@ ${n} ${f}\n${text}\n`; };
  const parts = list => list.map((m, i) => part(i, m[1])).join('');
  for (const [name, page] of Object.entries(PAGES)) {
    const html = readFileSync(`${root}/${page}`, 'utf8'), tags = [...html.matchAll(TAG)], tools = tags.filter(m => TOOLS(m[1])), articles = tags.filter(m => ARTICLES(m[1]));
    const LZ = { files: {}, scripts: {}, tools: [pack('tools', parts(tools))], articles: [pack('articles', parts(articles))] };
    if (articles.length !== 3 || !tools.length) throw new Error(`${page}: unexpected script list`);
    const page1 = coursesOf(root, html), list = page1.list.map(c => {
      if (c.ef) { if (hasCode(c)) throw new Error(c.id + ' has code'); return c; }   // English File courses are outlines already; the server gives their content
      const o = { ...c, _lz: 1 };
      if (c.daily) { o.units = c.units.slice(0, 1).map(u => ({ id: u.id, title: u.title, lessons: u.lessons.map(l => ({ id: l.id, type: l.type, title: l.title })) })); return o; }
      if (hasCode(c)) {   // exercises made fresh on every visit (lesson.gen): the code cannot be in a .json file, so it comes from the course's own script
        const own = tags.find(m => m[1] === `app/courses/${c.id}.js`), plain = { ...c, units: c.units.map(u => ({ ...u, lessons: u.lessons.map(({ gen: _g, ...l }) => l) })) };
        if (!own || hasCode(plain) || page1.coded[c.id] !== codeIn(c)) throw new Error(c.id + ' has code that cannot be split');
        LZ.scripts[c.id] = pack(c.id + '-code', parts([own]));
      }
      const text = JSON.stringify(c, (k, v) => k === 'gen' ? undefined : v);
      files.set(c.id, text); LZ.files[c.id] = pack(c.id, text);
      o._vn = sets(c);
      o.units = c.units.map(u => { const { id, title, topic } = u, lessons = u.lessons; return { id, title, topic, _wn: words(u), lessons: lessons.map(l => ({ id: l.id, type: l.type, title: l.title })) }; });
      return o;
    });
    if (list.length < 10) throw new Error(`${page}: only ${list.length} courses`);
    const js = `/* made by scripts/app-split.mjs */\n${page1.pics.map(m => `IFX_PIC.add(${JSON.stringify(m)});\n`).join('')}IFX.outline(${JSON.stringify(list)}, ${JSON.stringify(LZ)});\n`;
    // what is left runs at the start, in the page's own order; voice.js is first, as in <head>, and if-nav.js last
    const app = tags.filter(m => /^app\/|^(robots|class-access)\.js$|^brand\/|^a\/_shared\/ifg\/catalog\.js$/.test(m[1]) && !TOOLS(m[1]) && !ARTICLES(m[1])), start = app.filter(m => !CONTENT(m[1])), at = start.findIndex(m => m[1].endsWith('/standards.js'));
    if (at < 0 || tags.some(m => !app.includes(m) && !TOOLS(m[1]) && !ARTICLES(m[1]) && !/^(tg|voice)\.js$/.test(m[1]))) throw new Error(`${page}: a script the split does not know`);
    const core = pack('core', part(0, 'app/ifx.css') + part(1, 'voice.js') + start.map((m, i) => part(10 + i + (i >= at ? 50 : 0), m[1])).join('') + part(99, 'if-nav.js')), outline = pack('outline-' + name, part(50, `app/outline-${name}.js`, js));
    const size = p => gzipSync(packs.get(p.replace(/\.\w+$/, '')), { level: 9 }).length, loader = `<script>${BOOT.trim()}(${JSON.stringify([core, outline].map(p => [p, size(p)]))});</script>`;
    let next = html.replace(TAG, (tag, f) => f === 'tg.js' ? tag : '').replace(/<script src="\/if-nav\.js[^>]*><\/script>\n?/, '').replace(/<link rel="stylesheet" href="\/app\/ifx\.css[^>]*>\n?/, '');
    next = next.replace(/(k=e\.createElement\(t\),a=e\.getElementsByTagName\(t\)\[0\],k\.async=1,k\.src=r,)a\.parentNode\.insertBefore\(k,a\)/, '$1m.IFLate=function(){setTimeout(function(){e.head.appendChild(k)},3000)}');   // visit statistics start after the app
    if (!/id="ifboot"/.test(next) || /<script[^>]*src="\/(?!tg\.js)/.test(next) || /ifx\.css/.test(next)) throw new Error(`${page}: something is still loaded separately`);
    pages.push([`${root}/${page}`, next.replace(/<\/body>/i, () => loader + '\n</body>').replace(/\n\s*\n+/g, '\n')]);
  }
  mkdirSync(`${root}/app/_v`, { recursive: true }); mkdirSync(`${root}/app/content`, { recursive: true });
  for (const [name, text] of packs) { writeFileSync(`${root}/app/_v/${name}.${hash(text)}.bin`, gzipSync(text, { level: 9 })); writeFileSync(`${root}/app/content/${name}.txt`, text); }
  for (const [f, html] of pages) writeFileSync(f, html);   // last, when every file it needs is there
  return { courses: files.size, packs: packs.size };
}

/** For the build: never stops a deploy. */
export function trySplit(root) {
  if (process.env.APP_SPLIT === 'off') return console.log('IF App content not split (APP_SPLIT=off)');
  try { const r = split(root); console.log('IF App: content of', r.courses, 'courses loads on demand'); }
  catch (e) { for (const d of ['_v', 'content']) if (existsSync(`${root}/app/${d}`)) rmSync(`${root}/app/${d}`, { recursive: true }); console.warn('WARNING: IF App content not split, pages load everything at the start:', e.message); }
}
