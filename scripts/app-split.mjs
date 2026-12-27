// Faster start for the IF App pages (27 Dec 2026).
// The six app pages list about 60 course and article scripts, and nothing can be drawn until all of them have arrived. This step
// runs those scripts once, exactly in the page's order, and writes into dist/:
//   app/content/<course>.json      everything in one course, as the app would have it
//   app/content/outline-<page>.js  only the names: courses, units, lessons and word counts
// The page then loads the outline; ifx.js (see "content on demand") gets a course when it is opened.
// The source pages and course files stay as they are. If anything looks wrong here, the pages are published unsplit.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
    location: { hash: '', search: '', pathname: '/app/' }, navigator: {}, history: {} };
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
  ready.forEach(f => f());   // ifx.js finishes the courses (prepCourses) before its first wait
  return { list: w.IFX.all(), pics, coded };
}
const codeIn = c => c.units.flatMap(u => u.lessons.filter(hasCode).map(l => u.id + '/' + l.id)).join();
const hasCode = o => typeof o === 'function' || (o && typeof o === 'object' && Object.values(o).some(hasCode));

export function split(root) {
  const out = `${root}/app/content`, files = new Map(), pages = [];
  for (const [name, page] of Object.entries(PAGES)) {
    const html = readFileSync(`${root}/${page}`, 'utf8'), tags = [...html.matchAll(TAG)], url = m => '/' + m[1] + (m[2] || '');
    const LZ = { files: {}, scripts: {}, tools: tags.filter(m => TOOLS(m[1])).map(url), articles: tags.filter(m => ARTICLES(m[1])).map(url) };
    if (LZ.articles.length !== 3 || !LZ.tools.length) throw new Error(`${page}: unexpected script list`);
    const page1 = coursesOf(root, html), list = page1.list.map(c => {
      if (c.ef) { if (hasCode(c)) throw new Error(c.id + ' has code'); return c; }   // English File courses are outlines already; the server gives their content
      const o = { ...c, _lz: 1 };
      if (c.daily) { o.units = c.units.slice(0, 1).map(u => ({ id: u.id, title: u.title, lessons: u.lessons.map(l => ({ id: l.id, type: l.type, title: l.title })) })); return o; }
      if (hasCode(c)) {   // exercises made fresh on every visit (lesson.gen): the code cannot be in a .json file, so it comes from the course's own script
        const own = tags.find(m => m[1] === `app/courses/${c.id}.js`), plain = { ...c, units: c.units.map(u => ({ ...u, lessons: u.lessons.map(({ gen: _g, ...l }) => l) })) };
        if (!own || hasCode(plain) || page1.coded[c.id] !== codeIn(c)) throw new Error(c.id + ' has code that cannot be split');
        LZ.scripts[c.id] = url(own);
      }
      const text = JSON.stringify(c, (k, v) => k === 'gen' ? undefined : v);
      if (files.has(c.id) && files.get(c.id) !== text) throw new Error(c.id + ' is not the same on every page');
      files.set(c.id, text); LZ.files[c.id] = `/app/content/${c.id}.json?v=${hash(text)}`;
      o._vn = sets(c);
      o.units = c.units.map(u => { const { id, title, topic } = u, lessons = u.lessons; return { id, title, topic, _wn: words(u), lessons: lessons.map(l => ({ id: l.id, type: l.type, title: l.title })) }; });
      return o;
    });
    if (list.length < 10) throw new Error(`${page}: only ${list.length} courses`);
    const js = `/* made by scripts/app-split.mjs */\n${page1.pics.map(m => `IFX_PIC.add(${JSON.stringify(m)});\n`).join('')}IFX.outline(${JSON.stringify(list)}, ${JSON.stringify(LZ)});\n`;
    let done = false;
    const next = html.replace(TAG, (tag, f) => {
      if (TOOLS(f) || ARTICLES(f)) return '';
      if (!CONTENT(f)) return tag;
      if (done) return ''; done = true;
      return `<script src="/app/content/outline-${name}.js?v=${hash(js)}"></script>`;
    }).replace(/\n{3,}/g, '\n');
    pages.push([`${root}/${page}`, next, `${out}/outline-${name}.js`, js]);
  }
  mkdirSync(out, { recursive: true });
  for (const [id, text] of files) writeFileSync(`${out}/${id}.json`, text);
  for (const [, , f, js] of pages) writeFileSync(f, js);
  for (const [f, html] of pages) writeFileSync(f, html);   // last, when every file it needs is there
  return { courses: files.size, outline: pages.map(p => p[3].length) };
}

/** For the build: never stops a deploy. */
export function trySplit(root) {
  if (process.env.APP_SPLIT === 'off') return console.log('IF App content not split (APP_SPLIT=off)');
  try { const r = split(root); console.log('IF App: content of', r.courses, 'courses loads on demand'); }
  catch (e) { if (existsSync(`${root}/app/content`)) rmSync(`${root}/app/content`, { recursive: true }); console.warn('WARNING: IF App content not split, pages load everything at the start:', e.message); }
}
