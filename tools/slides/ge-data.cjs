// Loads one IF General English course (with its units 3-8 and listening) the way the IF App does, for the slide builder.
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function (cid) {
  const R = path.join(__dirname, '../..'), src = fs.readFileSync(path.join(R, 'app/ifx.js'), 'utf8').split('\n');
  const a = src.findIndex(l => /^  var LEVELS =/.test(l)), b = src.findIndex((l, i) => i > a && /^  \/\* -+ words on screen/.test(l));
  const head = src.slice(a, b).join('\n');                       // COURSES, BY and the IFX registration helpers
  const ctx = { window: {}, console }; vm.createContext(ctx);
  vm.runInContext(head, ctx);
  ctx.IFX = ctx.window.IFX;
  for (const f of fs.readdirSync(path.join(R, 'app/courses')).sort((a, b) => (a.includes('listening') - b.includes('listening')) || (a.includes('-more') - b.includes('-more'))))
    if (!/-ru\.js$/.test(f)) try { vm.runInContext(fs.readFileSync(path.join(R, 'app/courses', f), 'utf8'), ctx); } catch (e) { }
  return ctx.IFX.get(cid);
};
