// Loads one IF Young Learners course (yl-starters / yl-movers / yl-flyers) the way the IF App does, with the picture of
// every word and picture choice (app/pics.js: drawn SVG cartoons, else emoji), for tools/slides/build-yl.py.
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function (cid) {
  const R = path.join(__dirname, '../..'), src = fs.readFileSync(path.join(R, 'app/ifx.js'), 'utf8').split('\n');
  const el = () => ({ appendChild() {}, setAttribute() {}, style: {} });
  const ctx = { window: {}, document: { createElement: el, getElementById: () => null, head: el(), documentElement: el() }, console };
  vm.createContext(ctx);
  for (const f of ['app/pics-img.js', 'app/pics.js']) if (fs.existsSync(path.join(R, f))) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx);
  ctx.IFX_PIC = ctx.window.IFX_PIC;
  vm.runInContext(src.slice(9, 20).join('\n'), ctx); ctx.IFX = ctx.window.IFX;
  for (const f of fs.readdirSync(path.join(R, 'app/courses')).sort((a, b) => (a.includes('listening') - b.includes('listening')) || (a.includes('-more') - b.includes('-more'))))
    if (!/-ru\.js$/.test(f)) try { vm.runInContext(fs.readFileSync(path.join(R, 'app/courses', f), 'utf8'), ctx); } catch (e) { }
  const C = ctx.IFX.get(cid), P = ctx.window.IFX_PIC, pics = {}, want = new Set();
  const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') {
    if (typeof o.pic === 'string') want.add(o.pic);
    if (o.w && typeof o.w === 'string') want.add(o.w.toLowerCase());
    if (o.t === 'picmc' && Array.isArray(o.o)) o.o.forEach(x => want.add(String(x)));
    if (o.say) want.add(String(o.say));
    Object.values(o).forEach(walk); } };
  walk(C);
  for (const n of want) { const h = P ? P(n, 'pic') : ''; if (h) pics[n] = h; }
  return { course: JSON.parse(JSON.stringify(C)), pics };
};
