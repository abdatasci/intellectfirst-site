// Run with node tests/qa/lesson-canvas/gap-reveal.mjs. All names, lessons and storage are synthetic.
import assert from 'node:assert/strict';
import { canvas, arrowsFor, PLAYER } from '../../../netlify/lib/canvas.mjs';
let n=0; const eq=(actual,expected,label)=>{assert.deepEqual(actual,expected,label);n++;};
const steps=[
 {id:'match',type:'match',title:'Match',stage:'Vocabulary',left:[{id:'a',t:'Alpha'},{id:'b',t:'Beta'},{id:'c',t:'Gamma'}],right:[{id:'r2',t:'Second'},{id:'r3',t:'Third'},{id:'r1',t:'First'}],mins:7,with:'teacher'},
 {id:'optional',type:'talk',title:'Optional extension',stage:'Speaking',ext:true,with:'pairs',prompts:['One question?']},
 {id:'bank',type:'gap',title:'Bank gaps',stage:'Grammar',mins:7,with:'teacher',items:[{id:'s1',t:'This is {1} {2}.'},{id:'s2',t:'This is {1} second.'}],bank:['the','first','another']},
 {id:'typed',type:'gap',title:'Typed gaps',stage:'Grammar',mins:7,with:'teacher',items:[{id:'p1',t:'Our {1} is {2}.'},{id:'p2',t:'Then {1}.'}]},
 {id:'homework',type:'gap',title:'Homework',stage:'Listening',mins:7,home:'listening',media:{kind:'youtube',id:'abcdefghi10',title:'Synthetic video',by:'Synthetic publisher',url:'https://example.test/video',start:10,end:15},items:[{id:'q1',t:'A {1}.'}]},
 {id:'last',type:'talk',title:'Final talk',stage:'Speaking',mins:10,with:'pairs',prompts:['Talk to each other.']}
];
const lesson={id:'fx-qa',title:'Synthetic classroom',unit:'1',level:'C1',steps};
const key={steps:{match:{pairs:{a:'r1',b:'r2',c:'r3'},notes:'SECRET teacher copy'},bank:{gaps:{'s1.1':'the','s1.2':'first','s2.1':'another'},notes:'SECRET private notes',why:{s1:'SECRET bank explanation'}},typed:{gaps:{'p1.1':'home','p1.2':'quiet','p2.1':'leave'}},homework:{gaps:{'q1.1':'word'},script:'SECRET transcript'},last:{notes:'SECRET class guide'}}};
const L={lesson:arrowsFor(lesson,key),key};
const map=new Map();let seq=0,now=Date.now();const store={get:async k=>map.has(k)?structuredClone(map.get(k)):null,put:async(k,v,tag)=>{if((map.get(k)?.tag||null)!==tag)return false;map.set(k,{v:structuredClone(v),tag:String(++seq)});return true},list:async p=>[...map.keys()].filter(k=>k.startsWith(p)),del:async k=>map.delete(k)};
const lessons={list:async()=>[],get:async id=>id===L.lesson.id?L:null};
const req=(uid,b,one=false)=>canvas({store,lessons,me:{uid,name:uid,staff:uid==='teacher'},cls:'synthetic',now:now++,one},b);
const T=b=>req('teacher',b), S=b=>req('student-A',b), S2=b=>req('student-B',b);
eq(PLAYER,'11','new player is version 11');
let t=await T({op:'open',lesson:'fx-qa',fresh:true}),s=await S(),s2=await S2();
eq(t.step.id,s.step.id,'teacher/student match identity');eq(s.step.right.map(x=>x.t),t.step.right.map(x=>x.t),'fixed columns');eq(s.step.right.map(x=>x.t),s2.step.right.map(x=>x.t),'fixed order on all learners');
const ans=Object.fromEntries(s.step.left.map((l,i)=>[l.id,s.step.right.find(y=>y.t===['First','Second','Third'][i]).id]));const originalRight=s.step.right.map(x=>x.id);
for(let i=1;i<=3;i++){t=await T({op:'reveal',step:'match',n:i});s=await S();s2=await S2();eq(t.shown,i,'teacher one more arrow');eq(s.step.right.map(x=>x.id),originalRight,'stable columns');eq(Object.keys(s.arrows||s.answers?.pairs||{}).length,i,'one more student arrow');eq(Object.keys(s2.arrows||s2.answers?.pairs||{}).length,i,'both screens same arrow count');if(i===1){const dup=await T({op:'reveal',step:'match',n:1});eq(dup.shown,1,'duplicate arrow idempotent');const checked=await S({op:'check',step:'match',ep:s.ep,seq:1,a:ans});eq(Object.values(checked.mine.m).every(Boolean),true,'match remains scoreable before final arrow');}}
const late=await S({op:'check',step:'match',ep:s.ep,seq:2,a:ans});eq(late.said,'closed','final arrow locks scoring');
for(const [id,slots,answers] of [['bank',['s1.1','s1.2','s2.1'],['the','first','another']],['typed',['p1.1','p1.2','p2.1'],['home','quiet','leave']]]){
 t=await T({op:'go',step:id});s=await S();s2=await S2();eq(s.step.id,t.step.id,'gap step identity');eq(s.at+1,t.steps.filter((x,i)=>x.on||i===t.at).findIndex(x=>x.id===id)+1,'compressed number identical');eq(s.answers,undefined,'no pre-reveal full answer');eq(s.gapHints,undefined,'no pre-reveal hint');eq(t.gapShown,0,'teacher starts with zero reveals');eq(JSON.stringify(s).includes('SECRET'),false,'no private notes');
 const original=s.step.items.map(x=>x.t), bank=s.step.bank;
 const studentEpoch=s.ep;
 let r=await S({op:'save',step:id,ep:s.ep,seq:1,a:{[slots[0]]:answers[0]}});eq(r.mine.tries,0,'independent student placement not a check');eq(r.mine.a[slots[0]],answers[0],'placement retained');
 for(let i=1;i<=slots.length;i++){
  // The second tap after #1 deliberately requests #999: it must reveal at most one more answer.
  const requested=i===2?999:i;t=await T({op:'reveal',step:id,n:requested});s=await S();s2=await S2();eq(t.gapShown,i,'teacher reveal increments exactly one');eq(t.shown,i===slots.length?1:0,'legacy flag only true when all shown');
  const actual=s.gapHints||s.answers?.gaps,actual2=s2.gapHints||s2.answers?.gaps;
  eq(Object.keys(actual),slots.slice(0,i),'only next answer in reading order');eq(Object.values(actual),answers.slice(0,i),'correct words');eq(actual2,actual,'both student displays same reveal');eq(s.step.items.map(x=>x.t),original,'sentences remain identical');eq(s.step.bank,bank,'bank remains identical');
  eq(s.mine.a[slots[0]],answers[0],'student work survives reveal');eq(s.ep,studentEpoch,'reveal does not reset student work');
  if(i<slots.length){eq(s.answers,undefined,'not full key early');eq(JSON.stringify(s).includes('SECRET'),false,'no explanations until all answers');}
  if(i===1){const dup=await T({op:'reveal',step:id,n:1});eq(dup.gapShown,1,'duplicate idempotent');const r=await S({op:'check',step:id,ep:s.ep,seq:2,a:Object.fromEntries(slots.map((x,j)=>[x,answers[j]]))});eq(r.mine.tries,1,'student can check midway');eq(Object.values(r.mine.m).every(Boolean),true,'correct independent check still works');}
 }
 const late=await S({op:'check',step:id,ep:s.ep,seq:3,a:{[slots[0]]:answers[0]}});eq(late.said,'closed','all answers revealed closes scoring');
 t=await T({op:'reset',step:id});s=await S();eq(t.shown,0,'reset clears full reveal');eq(t.gapShown,0,'reset clears partial count');eq(s.gapHints,undefined,'reset clears hints');eq(s.answers,undefined,'reset clears answers');eq(s.mine.a,undefined,'reset clears prior answer');eq(s.ep!==studentEpoch,true,'reset changes epoch');
 const stale=await S({op:'save',step:id,ep:studentEpoch,seq:99,a:{[slots[0]]:answers[0]}});eq(stale.said,'reset','stale writes rejected');
 // Existing clients do not send n. Their Show Answers still reveals all.
 t=await T({op:'reveal',step:id});s=await S();eq(t.gapShown,slots.length,'legacy reveal still opens all');eq(Object.keys(s.answers.gaps),slots,'legacy full answers preserved');
 // Persisted v10 state has only shown=1, no gapShown.
 const active=[...map.keys()].find(k=>k.startsWith('s/')&&k.endsWith('/fx-qa')),saved=map.get(active);delete saved.v.gapShown;map.set(active,saved);
 t=await T();s=await S();eq(t.gapShown,slots.length,'persisted legacy full state displays all');eq(Object.keys(s.answers.gaps),slots,'legacy state maintains lock');
}
t=await T({op:'home',step:'homework',on:true});t=await T({op:'go',step:'last'});s=await S();eq(t.step.id,s.step.id,'teacher/student identity after extension and homework omitted');eq(s.at+1,t.steps.filter((x,i)=>x.on||i===t.at).findIndex(x=>x.id===t.step.id)+1,'same compressed number after extension/homework removed');
t=await T({op:'single',on:true});s=await S();eq(t.step.with,s.step.with,'1:1 same partner mode');eq(s.step.with,'teacher','one to one mode');eq(s.step.say,t.step.say,'same student instruction');eq(JSON.stringify(s).includes('SECRET'),false,'teacher guide never shared');
console.log(n+' assertions passed');