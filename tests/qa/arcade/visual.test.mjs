
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL('../../../' + p, import.meta.url), 'utf8');
const pages = [
  ['a/if-kart/index.html', 'kart', ['c','hud','pos','mini','pause','left','right','drift','brake','menu','lvls','modes','chars','go','q','qp','qo','res']],
  ['a/block-quest/index.html', 'block', ['c','hud','home','menu','joy','jump','act','mine','start','levels','avatar','crs','play','q','qo','qpanel']],
  ['a/block-quest/bay/index.html', 'bay', ['view','hud','job','bmap','bset','act','bar','joy','jump','talk','home','panel']],
  ['a/kids-quest/index.html', 'kids', ['game','rotate']]
];
for (const [path, style, ids] of pages) test(path + ' preserves game entry and controls', () => {
  const h = read(path);
  assert.match(h, new RegExp('data-if-arcade="' + style + '"'));
  assert.match(h, /data-no-nav/);
  assert.match(h, /arcade-visual\.css\?v=1/);
  for (const id of ids) assert.match(h, new RegExp('id="' + id + '"'));
});
test('Arcade includes touch, safe-area, reduced-motion and focus support', () => {
  const c = read('a/_shared/arcade-visual.css');
  for (const s of ['focus-visible','safe-area-inset-bottom','prefers-reduced-motion','touch-action:none','min-height:44px']) assert.ok(c.includes(s));
  assert.equal((c.match(/{/g)||[]).length, (c.match(/}/g)||[]).length);
});
test('engine code still parses, and local saves and action bindings are preserved', () => {
  const k = read('a/if-kart/game.js'), b = read('a/block-quest/game.js'), y = read('a/kids-quest/game.js');
  new Function(k);new Function(b);new Function(y);
  for(const s of ["store.set('ifkart', SAVE)","R.asked++","R.right++","R.gems++","hold('left', 'l')","hold('right', 'r')","hold('brake', 'brake')","hold('drift', 'drift')","KLIVE.menu()","KLIVE.leave()","aria-pressed"])assert.ok(k.includes(s),s);
  for(const s of ["localStorage.setItem('ifbq'","b.dataset.mode === MODE","[data-lv]","aria-pressed"]) assert.ok(b.includes(s),s);
  for(const s of ["localStorage.setItem('kq-save'","feathersIn(LANDS[i - 1].id) >= 2","landDone(land.id)[kind] = 1; persist()","scene: [Boot, MapScene, StoryScene, KartScene, MineScene]","window.__kqLv = 1"])assert.ok(y.includes(s),s);
});
test('Kart vocabulary pictures use generic alternative text, not the answer', () => {
  const k=read('a/if-kart/game.js'), pic=read('app/pics.js'), art=read('a/kids-quest/art.js');
  const w={IFX_PIC_IMG:[]}, d={getElementById:()=>null,createElement:()=>({}),head:{appendChild:()=>{}}};
  new Function('window','document',pic)(w,d);
  new Function('window','btoa',art)(w,t=>Buffer.from(t,'binary').toString('base64'));
  const v=new Function('window','KQ_ART','IFX_PIC','esc',k.slice(k.indexOf('  var PIC_KEYS ='),k.indexOf('  function showQ'))+'return {visualPic,PIC_KEYS};')(w,w.KQ_ART,w.IFX_PIC,String);
  const image=v.visualPic('cat','Vocabulary picture');
  assert.match(image, /(?:alt|aria-label)="Vocabulary picture"/);
  assert.doesNotMatch(image, /(?:alt|aria-label)="cat"/);
  assert.equal(v.visualPic('not_a_known_word','Picture'),'');
  assert.ok(Object.keys(v.PIC_KEYS).length > 150);
  let illustrated = 0;
  for (const name of Object.values(v.PIC_KEYS)) {
    const h = v.visualPic(name,'Picture');
    if(h){assert.match(h,/(?:alt|aria-label)="Picture"/); if(!h.includes(' emo'))illustrated++;}
  }
  assert.ok(illustrated > 20);
});
