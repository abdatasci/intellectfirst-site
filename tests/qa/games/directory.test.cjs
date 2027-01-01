/* Run from repository root: node --test tests/qa/games/directory.test.cjs
   This isolated contract test executes the actual catalogue, tile and launch/account-allowance code,
   not browser rendering or the underlying game engine. */
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=process.env.IF_GAMES_ROOT||path.resolve(__dirname,'../../..');
const app=fs.readFileSync(path.join(root,'app/ifx.js'),'utf8');
const data=fs.readFileSync(process.env.IF_GAMES_DATA||path.join(root,'app/data.js'),'utf8');
const slice=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
function setup({member=false,gate=true,kids=false,full=false}={}){
  const storage=new Map([['ifchess-club.v1','{"stars":{"r0":1}}'],['wt.save','keep']]);
  const panel={innerHTML:''};
  const cx={window:{},IFX_DIR:null,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},day:()=> '2026-12-26',
    access:()=>({member,signed:true}),passInfo:()=>null,fullView:()=>full,kidOnly:()=>kids,mine:()=>kids?['yl:starters']:['ge:B1'],
    meLoaded:true,canOpen:()=>gate,esc:x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
    OLD_IDS:{},VREPL:{},BY:{},setNav:()=>{},S:{},JOIN:'/join/',SEC:{games:{}},t:x=>x,L10:x=>x,
    view:()=>panel,document:{body:{classList:{add(){}}}},gameFull:()=>{},ACT:{},GLEVELS:{},GFAMILY:{},levelRow:()=>'',myLevel:()=>'',PLAYBACK:'',
    isFree:()=>false,hubWho:()=>'guest',IFGames:{back:()=>'',inside:()=>'',name:()=>'',opened:()=>{}}};
  vm.createContext(cx);
  vm.runInContext(data,cx);cx.IFX_DIR=cx.window.IFX_DIR;
  vm.runInContext(slice('  var GAME_LIMIT =','  function gamesChip(')+slice('  var GAME_ADVENTURE =','  function itemCard(')+slice('  function vPlay(','  /* Leaving a game'),cx);
  return {cx,storage,panel};
}
test('curated active groups exclude archives and duplicate editions; kids see age-appropriate games and chess',()=>{
  const {cx}=setup();const list=cx.curatedGames('ge');const ids=Array.from(list,x=>x.id);
  assert.ok(ids.includes('chess')&&ids.includes('chess-lessons')&&ids.includes('arena'));
  assert.ok(list.every(x=>x.s==='games'));assert.equal(new Set(ids).size,ids.length);
  assert.ok(!ids.includes('kart-ket')&&!ids.includes('bq-pet')&&!ids.includes('ket-boost'));
  const {cx:k}=setup({kids:true});const child=k.curatedGames('kids');
  assert.ok(child.some(x=>x.id==='chess'));assert.ok(child.every(x=>x.tr==='kids'||['chess','chess-lessons','live'].includes(x.id)));
});
test('modern and classic paths are explicit in the same card; one-tap chess and garden',()=>{
  const {cx}=setup();const html=cx.gameShelf(cx.curatedGames('ge'));
  assert.ok(html.includes('Play solo')&&html.includes('Board and strategy')&&html.includes('Play together'));
  assert.ok(html.includes('href="#/play/chess?mode=adventure"')&&html.includes('href="#/play/chess"'));
  assert.ok(html.includes('href="#/play/chess-lessons?mode=adventure"'));
  assert.ok(html.includes('class="game-illustration"'));assert.ok(!html.includes('KET Booster Arcade'));
});
test('adventure cannot bypass membership gate or consume free allowance when blocked',()=>{
  const {cx,panel,storage}=setup({gate:false});
  cx.vPlay('chess','adventure');assert.ok(panel.innerHTML.includes('Create a free account'));
  assert.ok(!panel.innerHTML.includes('<iframe'));assert.equal(storage.has('ifx.games'),false);
});
test('both modes keep canonical game ID, one daily use, legacy progress and hard cap',()=>{
  const {cx,panel,storage}=setup();
  cx.vPlay('chess','adventure');assert.ok(panel.innerHTML.includes('src="/a/if-english/gameroom/chess-club/"'));assert.equal(cx.ACT.play.id,'chess');
  cx.vPlay('chess');assert.ok(panel.innerHTML.includes('src="/a/if-english/gameroom/index.html?only=chess#chess"'));
  assert.deepEqual(JSON.parse(storage.get('ifx.games')).ids,['chess']);
  cx.vPlay('chess-lessons','adventure');assert.ok(panel.innerHTML.includes('chess-club/#garden'));
  cx.vPlay('alias','adventure');assert.ok(panel.innerHTML.includes('gameroom/summit/'));
  cx.vPlay('taboo','adventure');assert.ok(panel.innerHTML.includes('3 games today'));assert.ok(!panel.innerHTML.includes('<iframe'));
  assert.equal(storage.get('ifchess-club.v1'),'{"stars":{"r0":1}}');assert.equal(storage.get('wt.save'),'keep');
});
test('members have no daily cap and live game remains exempt for free users',()=>{
  const {cx,panel,storage}=setup({member:true});for(const id of ['chess','alias','taboo','spyfall','alibi'])cx.vPlay(id,'adventure');
  assert.ok(panel.innerHTML.includes('<iframe'));assert.equal(storage.has('ifx.games'),false);
  const {cx:f,storage:st}=setup();f.vPlay('live','adventure');assert.equal(st.has('ifx.games'),false);
});
