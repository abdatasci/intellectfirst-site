import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const js=readFileSync(new URL('../../app/ifx.js',import.meta.url),'utf8');
const data=readFileSync(new URL('../../app/data.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../../app/ifx.css',import.meta.url),'utf8');
const extract=(a,b)=>{const l=js.indexOf(a),r=js.indexOf(b,l+1);assert.ok(l>=0&&r>l);return js.slice(l,r)};
const ctx={window:{},state:{full:true,mine:[],kidOnly:false,allowed:new Set(),locked:new Set()},APP:null};
vm.createContext(ctx);
vm.runInContext(data,ctx);
ctx.IFX_DIR=ctx.window.IFX_DIR;
const roles={
 teacher:{full:true,mine:[],kidOnly:false},
 adult:{full:false,mine:['ge:B1'],kidOnly:false},
 child:{full:false,mine:['yl:movers'],kidOnly:true},
 exam:{full:false,mine:['pet'],kidOnly:false},
 guest:{full:true,mine:[],kidOnly:false}
};
const setup=`
var fullView=()=>state.full,mine=()=>state.mine,kidOnly=()=>state.kidOnly;
var canOpen=(it)=>!state.locked.has(it.id),fits=(it)=>!state.allowed.size||state.allowed.has(it.id);
var byId=(id)=>IFX_DIR.find(x=>x.id===id),focusText=(en)=>en,meLoaded=true;
var esc=(str)=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
var goalBar=()=>'',gamesChip=()=>'';
var nodes={},host={innerHTML:''},history={replaceState:(state,title,path)=>history.path=path},location={hash:'#/games'};
var view=()=>host,$=(sel)=>nodes[sel]||(nodes[sel]={value:sel==='#gh-mode'||sel==='#gh-level'?'all':'',innerHTML:'',textContent:''});
var $$=(sel)=>sel==='.gh-cat'?Array.from(host.innerHTML.matchAll(/data-gh-cat="([^"]+)"/g),m=>{var n=$('cat-'+m[1]);n.dataset={ghCat:m[1]};n.setAttribute=(k,v)=>n[k]=v;return n;}):[];
`;
vm.runInContext(setup+extract('  var GAME_ADVENTURE = {','  function itemCard(it)')+extract('  var GLEVELS = {','  function vPlay('),ctx);
const run=(s)=>vm.runInContext(s,ctx);
const ids=x=>Array.from(x,i=>i.id);
const activeIds=(html)=>Array.from(html.matchAll(/data-game-id="([^"]+)"/g),m=>m[1]);
test('every one of 30 directory rows has one primary category, explicit mode and a legacy alias',()=>{
 const rows=run("IFX_DIR.filter(x=>x.s==='games')");
 assert.equal(rows.length,30);
 for(const row of rows){ctx.id=row.id;assert.equal(run('GAME_GROUPS.filter(g=>g[6].includes(id)).length'),1);assert.ok(run('GAME_MODE[id].length>=1'));assert.ok(run('GAME_OLD_NAME[id]'))}
});
test('all catalog labels retain existing IDs and route format, no duplicate primary row',()=>{
 const rows=run("IFX_DIR.filter(x=>x.s==='games')");
 assert.equal(new Set(ids(rows)).size,30);
 for(const row of rows){assert.match(row.href,/^\/(a\/|play\/|live\/)/);ctx.id=row.id;assert.match(run("gameRoute(id,'','detective')"),new RegExp('^#/play/'+row.id+'\\?gh=detective$'))}
 assert.equal(run("gameRoute('live','adventure','evil')"),'#/play/live?mode=adventure');
 assert.equal(run("gamesReturn('detective')"),'#/games?cat=detective');
 assert.equal(run("gamesReturn('javascript:alert(1)')"),'#/games');
});
test('teacher/young learner/adult/exam/guest curated baseline is unchanged',()=>{
 for(const profile of Object.values(roles)){
  Object.assign(ctx.state,profile);
  for(const kind of [null,'kids','ge']){
   ctx.kind=kind;
   const want=run(`IFX_DIR.filter(function(x){const kidsOK=fullView()||mine().some(q=>/^(yl:|maths|ket|pet)/.test(q)),kidsOnly=kind==='kids'||kidOnly();if(x.s!=='games')return false;if(/^(kart|bq|obby|kq)-(ket|pet|flyers)$/.test(x.id)||/^(tower-climb|tower-kids)$/.test(x.id))return false;if(kidsOnly)return x.tr==='kids'||x.id==='chess'||x.id==='chess-lessons'||x.id==='live';if(x.id==='bq-kids')return false;if(x.tr==='kids'&&!kidsOK)return false;return true;})`);
   assert.deepEqual(ids(run('curatedGames(kind)')),ids(want));
  }
 }
});
test('all thirty IDs remain reachable from grouped teacher catalog, with child-specific tower link',()=>{
 Object.assign(ctx.state,roles.teacher);
 const html=run("gameShelf(curatedGames(null),'all')");
 const hrefs=new Set(Array.from(html.matchAll(/#\/play\/([a-z0-9-]+)/g),m=>m[1]));
 assert.deepEqual([...hrefs].sort(),ids(run("IFX_DIR.filter(x=>x.s==='games')")).sort());
 assert.equal(activeIds(html).length,new Set(activeIds(html)).size);
 assert.ok(!activeIds(html).includes('chess-lessons'));
 assert.match(html,/IF Brain Training/); assert.match(html,/Secret Guest/);assert.match(html,/Challenge a Friend/);
 assert.ok(html.indexOf('IF Brain Training')<html.indexOf('Case files'));
 assert.match(html,/#\/play\/mind-lab\?gh=all/);
 assert.match(html,/#\/play\/mind-lab\?mode=adventure&amp;gh=all/);
});
test('phone hub interactions: category switches, global search old names, mode and CEFR filters, return context',()=>{
 Object.assign(ctx.state,roles.teacher);
 run("nodes={};gameHub(curatedGames(null),'recommended')");
 assert.ok(activeIds(run("$('#gh-results').innerHTML")).length<=3);
 run("$('cat-detective').onclick()");
 assert.deepEqual(activeIds(run("$('#gh-results').innerHTML")).sort(),['alibi','mafia-live','mystery-live','spyfall']);
 assert.match(run("$('#gh-results').innerHTML"),/#\/play\/alibi\?mode=adventure&amp;gh=detective/);
 assert.equal(run('history.path'),'#/games?cat=detective');
 run("$('#gh-search').value='alias';$('#gh-search').oninput()");
 assert.deepEqual(activeIds(run("$('#gh-results').innerHTML")),['alias']);
 run("$('cat-all').onclick();$('#gh-mode').value='online';$('#gh-mode').onchange()");
 assert.deepEqual(activeIds(run("$('#gh-results').innerHTML")).sort(),['arena','live','mafia-live','mystery-live']);
 run("$('#gh-mode').value='all';$('#gh-level').value='C2';$('#gh-level').onchange()");
 assert.ok(activeIds(run("$('#gh-results').innerHTML")).includes('mind-lab'));
 assert.ok(!activeIds(run("$('#gh-results').innerHTML")).includes('if-kart'));
 run("$('#gh-level').value='all';$('cat-young').onclick()");
 assert.ok(activeIds(run("$('#gh-results').innerHTML")).includes('mind-lab-kids'));
 assert.ok(!activeIds(run("$('#gh-results').innerHTML")).includes('mystery-live'));
});
test('locked game still shows account notice and canonical route, recommendation omits it',()=>{
 Object.assign(ctx.state,roles.adult,{locked:new Set(['mind-lab'])});
 assert.match(run("gameTile(byId('mind-lab'),'brain')"),/locked/);
 assert.match(run("gameTile(byId('mind-lab'),'brain')"),/#\/play\/mind-lab\?gh=brain/);
 assert.ok(!ids(run('gamesRecommended(curatedGames(null))')).includes('mind-lab'));
});
test('responsive and accessible design declarations plus preserved existing route/auth checks',()=>{
 assert.match(css,/@media\(max-width:600px\)[\s\S]*?\.gh-cats\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(max-width:360px\)/);assert.match(css,/\.gh-cat:focus-visible/);assert.match(css,/\.gh-tools input,.gh-tools select\{[^}]*min-height:48px/);assert.match(js,/role="status" aria-live="polite"/);
 assert.match(js,/if \(!canOpen\(it\)\)/);assert.match(js,/if \(!useGame\(it\)\)/);
 assert.match(js,/OLD_IDS\[id\]/);assert.match(js,/PLAYBACK = backPath/);
 assert.match(js,/case 'play': return vPlay\(p\[1\],qs.get\('mode'\),qs.get\('gh'\)\)/);
});

test('premium original artwork: every category and game has decorative inline SVG, with distinct covers',()=>{
 const keys=['recommended','all','brain','adventure','language','detective','strategy','multiplayer','young'];
 const icons=keys.map(key=>{ctx.iconKey=key;return run('hubIcon(iconKey)')});
 assert.equal(new Set(icons).size,keys.length);
 for(const icon of icons){assert.match(icon,/^<svg /);assert.match(icon,/aria-hidden="true"/);assert.match(icon,/focusable="false"/);assert.ok(!/https?:|<image|<script/.test(icon))}
 const rows=run("IFX_DIR.filter(x=>x.s==='games')");
 const covers=rows.map(row=>{ctx.id=row.id;return run('gameArtwork(id)')});
 for(const cover of covers){assert.match(cover,/viewBox="0 0 160 108"/);assert.match(cover,/aria-hidden="true"/);assert.match(cover,/focusable="false"/);assert.ok(!/https?:|<image|<script/.test(cover));}
 assert.ok(new Set(covers).size>=18);
});
test('hero, visual badges, semantic controls and category colour themes appear in existing hub markup',()=>{
 Object.assign(ctx.state,roles.teacher);
 run("nodes={};gameHub(curatedGames(null),'recommended')");
 const markup=run('host.innerHTML');
 assert.match(markup,/gh-hero-art/);assert.match(markup,/gh-intro-copy/);assert.match(markup,/gh-cat-art/);
 assert.match(markup,/data-gh-cat="brain" aria-pressed="false"/);assert.match(markup,/data-gh-cat="recommended" aria-pressed="true"/);
 assert.match(run("gameTile(byId('mind-lab'),'brain')"),/data-genre="brain"/);
 assert.match(run("gameTile(byId('mind-lab'),'brain')"),/class="game-kicker">Brain Training/);
 for(const cat of ['brain','adventure','language','detective','strategy','multiplayer'])assert.ok(css.includes('data-genre='+cat));
 assert.match(css,/\.game-tile\[data-genre\] \.game-copy \.game-cta\{[^}]*min-height:44px/);
 assert.match(css,/prefers-color-scheme:dark/);assert.match(css,/prefers-reduced-motion:reduce/);
});
test('light icon and navy/gold brand combinations meet contrast target',()=>{
 const lum=hex=>{const x=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return x[0]*.2126+x[1]*.7152+x[2]*.0722};
 const ratio=(a,b)=>{const vals=[lum(a),lum(b)].sort((x,y)=>y-x);return (vals[0]+.05)/(vals[1]+.05)};
 for(const [a,b] of [['#FFFFFF','#101B32'],['#E8B94F','#101B32'],['#234B88','#E7F0FE'],['#80501C','#FCEEDA'],['#155D50','#E3F7F1'],['#673C96','#F2E9FC'],['#3C6030','#EDF5E7'],['#195C78','#E5F4F9'],['#9A4150','#FBE8EA']])assert.ok(ratio(a,b)>=4.5,a+' on '+b);
});
