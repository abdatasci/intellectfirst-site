// Focused markup test for the classroom gap renderer without network/browser dependencies.
// Full visual test requires Chromium and the two-screen private lesson fixture.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src=readFileSync(new URL('../../../me/canvas.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../../../me/canvas.css',import.meta.url),'utf8');
const begin=src.indexOf('      gap(s) {'),end=src.indexOf('      order(s) {',begin);assert.ok(begin>0&&end>begin);
const helpers=src.slice(src.indexOf('    const ansOf = ()'),src.indexOf('    const locked = ()'));
let n=0; const eq=(actual,expected,label)=>{assert.deepEqual(actual,expected,label);n++;};
const render=new Function('cfg', `
  let {V,T,teach,L}=cfg, sel=null;
  const A=()=>L.a, st=()=>V.step, MARKED={gap:1};
  const slotsOf=(s,it)=>[...it.t.matchAll(/\\{(\\d+)\\}/g)].map(m=>it.id+'.'+m[1]);
  const esc=s=>String(s==null?'':s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const flag=()=>'',mk=id=>L.m?.[id],cls=()=>'',why=()=>'',locked=()=>!!V.answers;
  const tok=(id,t)=>'<button data-tok="'+esc(id)+'"'+(locked()?' disabled':'')+'>'+esc(t)+'</button>';
  const zone=(id,t)=>'<button data-zone="'+esc(id)+'"'+(locked()?' disabled':'')+'>'+t+'</button>';
  ${helpers}
  const R={${src.slice(begin,end)}};
  return {draw:()=>R.gap(cfg.V.step),set:v=>{V=v;T=!!teach&&(!!V.gapShown||!!V.shown)},get:()=>V};
`);
const step={id:'bank',type:'gap',items:[{id:'one',t:'This is {1} first sentence.'},{id:'two',t:'This is {1} second sentence.'},{id:'three',t:'This is {1} third sentence.'}],bank:['the','another','our']};
const vals={'one.1':'the','two.1':'another','three.1':'our'};
const initial={step,ep:'1',shown:0,gapShown:0,key:{gaps:vals}};
const teacher=render({V:initial,T:false,teach:true,L:{a:{},m:{}}});
const student=render({V:{step,ep:'A'},T:false,teach:false,L:{a:{'one.1':'the'},m:{}}});
const count=(html,re)=>(html.match(re)||[]).length;
const unchanged=(html,label)=>{for(const t of ['first sentence.','second sentence.','third sentence.'])eq(html.includes(t),true,label+': '+t);};
eq(count(teacher.draw(),/data-gap-answer=/g),0,'no early teacher answer');
eq(count(student.draw(),/data-gap-answer=/g),0,'no early student hint');
for(let i=1;i<=3;i++){
 const hints=Object.fromEntries(Object.entries(vals).slice(0,i));
 teacher.set({...initial,gapShown:i,shown:i===3?1:0});
 student.set({step,ep:'A',gapHints:i<3?hints:undefined,answers:i===3?{gaps:vals}:undefined});
 const th=teacher.draw(),sh=student.draw();
 eq(count(th,/data-gap-answer=/g),i,'teacher grows one answer');
 eq(count(sh,/data-gap-answer=/g),i,'student sees same count');
 eq(count(th,/cv-gap-fresh/g),1,'teacher new word animates once');
 eq(count(sh,/cv-gap-fresh/g),1,'student new word animates once');
 eq(count(teacher.draw(),/cv-gap-fresh/g),0,'teacher repaint has no repeat');
 eq(count(student.draw(),/cv-gap-fresh/g),0,'student repaint has no repeat');
 eq(count(th,/class="cv-tok used"/g),i,'only revealed teacher bank words faded');
 eq(th.includes('Word bank'),true,'teacher bank remains');
 eq(sh.includes('Word bank'),true,'student bank remains');
 eq(sh.includes('data-zone="one.1"'+(i===3?' disabled':'')+'>the'),true,'student response retained');
 unchanged(th,'teacher sentences stable');unchanged(sh,'student sentences stable');
}
teacher.set({...initial,ep:'2',gapShown:1});eq(count(teacher.draw(),/cv-gap-fresh/g),1,'reset allows fresh animation');
const typed={...step,id:'typed',bank:undefined};
const ty=render({V:{step:typed,ep:'T',gapHints:{'one.1':'the'}},T:false,teach:false,L:{a:{'one.1':'the'},m:{}}}).draw();
eq(ty.includes('data-gap="one.1" value="the"'),true,'typed response retained');
eq(count(ty,/data-gap-answer=/g),1,'typed partial hint');
eq(src.includes("s.type === 'gap' && ['Next word"),true,'next-word control exists');
eq(src.includes("V.step.type === 'gap' ? (V.gapShown || 0) + 1"),true,'reveal request increments count');
eq(src.includes('v.gapHints, v.answers'),true,'hint update triggers redraw');
eq(css.includes('@keyframes cv-gap-pop'),true,'one-time word reveal motion exists');
eq(css.includes('prefers-reduced-motion:reduce'),true,'reduced-motion supported');
console.log(n+' markup assertions passed');