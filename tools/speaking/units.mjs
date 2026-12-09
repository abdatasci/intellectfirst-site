// Builds online/speaking-decks.json: run `node tools/speaking/units.mjs` after changing a course or the prompts.
import fs from 'node:fs'; import vm from 'node:vm';
const root=new URL('../../',import.meta.url).pathname, dir=root+'app/courses/'; const out={};
const IFX={k:new Proxy({},{get:()=>()=>({})}), listening:()=>{}, course:(c)=>{ (out[c.id]=out[c.id]||[]).push(...c.units.map(u=>{ const v=u.lessons.find(l=>l.type==='vocab')||{}; const g=u.lessons.find(l=>l.type==='grammar')||{}; return {id:u.id,t:u.title,topic:u.topic,g:g.title||'',v:v.title||'',words:(v.words||[]).map(w=>w.w).slice(0,10)}; })); }, make:(cid,list)=>{ (out[cid]=out[cid]||[]).push(...list.map(u=>({id:u.id,t:u.t,topic:u.topic,g:Array.isArray(u.g)?u.g[0]:'',v:Array.isArray(u.v)?u.v[0]:'', words:Array.isArray(u.v)?String(u.v[1]).trim().split('\n').map(l=>l.split('|')[0].trim()).filter(Boolean).slice(0,10):[]}))); }};
for (const f of fs.readdirSync(dir).filter(f=>/^ge-(a1|a2|b1|b2|c1|c2)(-more2?)?\.js$/.test(f))) { try { vm.runInNewContext(fs.readFileSync(dir+f,'utf8'),{IFX,window:{},console}); } catch(e){ console.error(f,e.message); } }
for (const k of Object.keys(out)) out[k].sort((a,b)=>parseInt(a.id.slice(1))-parseInt(b.id.slice(1)));
// speaking decks (director, 8 Dec 2026): one per self-study unit, General English A1–C2 — the unit's words and grammar from the apps + tools/speaking/prompts.json
const P=JSON.parse(fs.readFileSync(root+'tools/speaking/prompts.json','utf8')), decks={};
for (const [cid,units] of Object.entries(out)) for (const u of units) { const k=cid+'/'+u.id, p=P[k]; if(!p){ console.error('no prompts',k); continue; }
  decks[k]={ level: cid.slice(3).toUpperCase(), unit: +u.id.slice(1), title: u.t, topic: u.topic, grammar: u.g, words: u.words.slice(0,8), warm: p.w, frame: p.f, role: p.r, discuss: p.d }; }
fs.writeFileSync(root+'online/speaking-decks.json', JSON.stringify(decks));
console.log(Object.keys(decks).length, 'speaking decks');
