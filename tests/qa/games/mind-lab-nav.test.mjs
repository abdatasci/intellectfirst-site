import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const raw = readFileSync(new URL('../../../a/mind-lab/app.js', import.meta.url), 'utf8');
const arcade = readFileSync(new URL('../../../a/mind-lab/arcade.js', import.meta.url), 'utf8');
// DOM unit harness: omit only procedural canvas artwork, not the game catalogue,
// router, navigation, daily recommendation or saved state.
const cityStart = raw.indexOf('  (function city() {');
const cityEnd = raw.indexOf('  /* ---------- routing', cityStart);
assert.ok(cityStart >= 0 && cityEnd > cityStart);
const labels = {"signal":"Word Focus","search":"Word Search","memory":"Memory Match","fusion":"Energy Merge","hyper":"Speed Reading","speed":"Speed Quiz","gravity":"Falling Words","precise":"Word Choice","learn":"Learn Words","glyph":"Spelling Challenge","write":"Write the Word","spell":"Listen & Spell","scramble":"Unscramble Words","fault":"Grammar Detective","cipher":"Falling Letters","echo":"Sentence Listening","rapid":"Fast Listening","voice":"Speak Clearly","skyline":"Tower Builder","blast":"Asteroid Blast","treasure":"Word Treasure Hunt","fishing":"Word Fishing","race":"Word Race","factory":"Word Factory","cafe":"Word Café","defense":"Monster Defence","boss":"Word Boss Battle","balloon":"Balloon Pop"};
const source = (raw.slice(0, cityStart) + raw.slice(cityEnd)).replace(
  '  drawLevels(); route();',
  '  drawLevels(); route(); window.TEST={ALL:ALL,sections:sections,todays:todays,route:route,day:day,S:S};'
);

function setup(search, hash, initial) {
  const window = { ML_DATA:{}, ML_WORDS:{}, ML_TRACKS:{}, scrollTo(){}, IFStudy:null };
  runInNewContext(arcade, { window });
  const nodes = new Map(), storage = {};
  function el(name) {
    if(!nodes.has(name)) nodes.set(name, { innerHTML:'',hidden:false,textContent:'',style:{},classList:{add(){},remove(){},toggle(){}},dataset:{},setAttribute(){},removeAttribute(){} });
    return nodes.get(name);
  }
  const document = { querySelector:el, querySelectorAll:()=>[], getElementById:el, hidden:false };
  const location = {search,hash};
  const localStorage = {getItem:()=>JSON.stringify(initial),setItem:(k,v)=>{storage[k]=JSON.parse(v);}};
  runInNewContext(source,{window,document,location,localStorage,IFSay:{stop(){}},addEventListener(){}});
  return { T:window.TEST,el,location,storage };
}

for(const search of ['', '?kids=1', '?track=ielts']) {
 test('Brain Training categories and mobile routes: '+(search || 'general'), ()=>{
   const q=setup(search,'#/',{rate:{focus:876,vocab:312,speak:10},best:{signal:400,'w:learn':100},glv:{signal:1},wlv:{'w:learn':1},lv2:1,plays:7,days:{}});
   const T=q.T, ids=T.sections().flatMap(x=>x[3]);
   assert.equal(T.ALL().length,28);
   assert.equal(ids.length,28);assert.equal(new Set(ids).size,28);
   assert.ok(T.ALL().every(v=>ids.includes(v.id)));
   assert.equal(new Set(T.todays().map(x=>x.id)).size,3);
   assert.equal(JSON.stringify(T.todays()),JSON.stringify(T.todays()));
   assert.equal(new Set(T.todays().map(x=>x.sk)).size,3);
   assert.ok(q.el('#view').innerHTML.includes('Start workout'));
   for(const sc of T.sections()){
     q.location.hash='#/games/'+sc[0];T.route();
     assert.ok(sc[3].every(id=>q.el('#view').innerHTML.includes('/'+id+'"')));
   }
   q.location.hash='#/games';T.route();assert.ok(q.el('#view').innerHTML.includes('Search title or skill'));
   for(const game of T.ALL()){
     assert.equal(game.t,labels[game.id]);
     assert.ok(typeof game.g.legacyTitle==='string' && game.g.legacyTitle.length>0);
     assert.ok(q.el('#view').innerHTML.includes(game.g.legacyTitle.toLowerCase()));
   }
   q.location.hash='#/progress';T.route();assert.ok(q.el('#view').innerHTML.includes('Skill ratings'));
   q.location.hash='#/settings';T.route();assert.equal(q.el('#mlsettings').hidden,false);
   q.location.hash='#/arcade';T.route();assert.ok(q.el('#view').innerHTML.includes('Arcade challenges'));
   q.location.hash='#/play/signal';T.route();assert.ok(q.el('#ar').innerHTML.includes('Ready to start'));
   assert.equal(q.el('#mlnav').hidden,true);
   assert.equal(T.S.best.signal,400);assert.equal(T.S.plays,7);assert.equal(T.S.glv.signal,1);assert.equal(T.S.wlv['w:learn'],1);
   assert.ok(Object.keys(q.storage).every(k=>k===(search.includes('kids=1')?'ifml.kids.v1':'ifml.v1')));
 });
}
