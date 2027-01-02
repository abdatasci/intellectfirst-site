(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f(require('../wealth-builder/engine.js'));else root.BoardRoom=f(root.Wealth)})(globalThis,function(W){'use strict';
const tiles=[
    { k: 'start', n: 'START', d: 'Collect $200 every time you pass' },
    { k: 'biz', n: 'Lemonade Stand', g: 'A', p: 60, ic: '🍋' },
    { k: 'news', n: 'Business News', ic: '📰' },
    { k: 'biz', n: 'Phone Repair', g: 'A', p: 70, ic: '📱' },
    { k: 'tax', n: 'Tax Office', v: 100, ic: '🧾' },
    { k: 'biz', n: 'Bus Company', g: 'T', p: 150, ic: '🚌' },
    { k: 'biz', n: 'Bakery', g: 'B', p: 100, ic: '🥐' },
    { k: 'audit', n: 'AUDIT', d: 'Just visiting' },
    { k: 'biz', n: 'Flower Shop', g: 'B', p: 100, ic: '💐' },
    { k: 'biz', n: 'Bookshop', g: 'B', p: 120, ic: '📚' },
    { k: 'news', n: 'Business News', ic: '📰' },
    { k: 'biz', n: 'Internet Provider', g: 'U', p: 150, ic: '📶' },
    { k: 'biz', n: 'Café', g: 'C', p: 140, ic: '☕' },
    { k: 'biz', n: 'Gym', g: 'C', p: 160, ic: '🏋️' },
    { k: 'break', n: 'COFFEE BREAK', d: 'Relax — nothing happens' },
    { k: 'biz', n: 'Cinema', g: 'D', p: 180, ic: '🎬' },
    { k: 'news', n: 'Business News', ic: '📰' },
    { k: 'biz', n: 'Hotel', g: 'D', p: 200, ic: '🏨' },
    { k: 'biz', n: 'Language School', g: 'D', p: 220, ic: '🎓' },
    { k: 'biz', n: 'Train Line', g: 'T', p: 150, ic: '🚆' },
    { k: 'biz', n: 'Restaurant', g: 'E', p: 240, ic: '🍽️' },
    { k: 'goaudit', n: 'GO TO AUDIT', d: 'The tax inspectors want to see you' },
    { k: 'biz', n: 'Tech Start-up', g: 'E', p: 260, ic: '💻' },
    { k: 'biz', n: 'Energy Company', g: 'U', p: 150, ic: '⚡' },
    { k: 'news', n: 'Business News', ic: '📰' },
    { k: 'biz', n: 'Shopping Mall', g: 'F', p: 300, ic: '🛍️' },
    { k: 'tax', n: 'Luxury Tax', v: 150, ic: '💎' },
    { k: 'biz', n: 'Bank Tower', g: 'F', p: 350, ic: '🏦' }
  ];
const valid=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
function create(mode,seed){if(!['city','wealth'].includes(mode))throw Error('mode');return{mode,seed:seed>>>0||1,phase:'lobby',epoch:0,rev:0,roster:[],game:null,last:'Waiting for players'}}
function join(r,from,d){if(!/^p-[a-z0-9]{6,16}$/.test(from)||!d||!valid(d.id,16)||!valid(d.secret,32)||typeof d.name!=='string'||!d.name.trim())return false;let p=r.roster.find(p=>p.from===from||p.id===d.id);if(p)return p.from===from&&p.id===d.id&&p.secret===d.secret;if(r.phase!=='lobby'||r.roster.length>=6)return false;r.roster.push({from,id:d.id,secret:d.secret,name:d.name.trim().slice(0,24),seq:0});r.rev++;return true}
function start(r,n){if(r.phase!=='lobby'||r.roster.length<2||![6,10,12].includes(n))return false;r.game=r.mode==='wealth'?W.create(r.roster.map(p=>({name:p.name,ai:false})),n,r.seed):{turn:0,round:1,rounds:n,players:r.roster.map(p=>({name:p.name,cash:1500,debt:0,pos:0,skip:false})),own:tiles.map(()=>null),branches:tiles.map(()=>0),auction:null,die:0};r.phase=r.mode==='wealth'?'decision':'roll';r.last='Game started';r.epoch++;r.rev++;return true}
function rng(r,n){r.seed=(Math.imul(r.seed,1664525)+1013904223)>>>0;return r.seed%n}
function pay(p,n){let paid=Math.min(p.cash,n);p.cash-=paid;p.debt+=n-paid;return paid}
function advance(r){let g=r.game;if(++g.turn===g.players.length){g.turn=0;if(++g.round>g.rounds){g.round=g.rounds;r.phase='done';return}}r.phase='roll'}
function finish(r){let g=r.game,a=g.auction,t=tiles[a.tile],bids=Object.entries(a.bids).map(([i,v])=>({i:+i,v})).filter(x=>x.v>=Math.ceil(t.p/2)).sort((a,b)=>b.v-a.v||((a.i-g.turn+g.players.length)%g.players.length)-((b.i-g.turn+g.players.length)%g.players.length)),w=bids[0];if(w){g.players[w.i].cash-=w.v;g.own[a.tile]=w.i;r.last=g.players[w.i].name+' won '+t.n+' for $'+w.v}else r.last='No winning bid for '+t.n;g.auction=null;advance(r)}
function city(r,i,d){let g=r.game,p=g.players[i],t=tiles[p.pos];if(r.phase==='auction'){let a=g.auction;if(d.action!=='bid'||Object.hasOwn(a.bids,i)||!Number.isSafeInteger(d.amount)||d.amount<0||d.amount>p.cash||(d.amount!==0&&d.amount<Math.ceil(tiles[a.tile].p/2)))return false;a.bids[i]=d.amount;if(Object.keys(a.bids).length===g.players.length)finish(r);return true}
if(i!==g.turn)return false;
if(r.phase==='roll'&&d.action==='roll'){if(p.skip){p.skip=false;r.last=p.name+' completes an audit';advance(r);return true}g.die=2+rng(r,6)+rng(r,6);if(p.pos+g.die>=tiles.length)p.cash+=200;p.pos=(p.pos+g.die)%tiles.length;t=tiles[p.pos];r.last=p.name+' rolled '+g.die+' and landed on '+t.n;if(t.k==='biz'){let o=g.own[p.pos];if(o===null){r.phase='buy';return true}if(o===i){r.phase='upgrade';return true}let full=tiles.every((x,j)=>x.g!==t.g||g.own[j]===o),rent=Math.round(t.p*.1*(full?2:1)*(1+g.branches[p.pos])),paid=pay(p,rent);g.players[o].cash+=paid;r.last+=' · Rent paid $'+paid}else if(t.k==='tax'){pay(p,t.v);r.last+=' · Tax $'+t.v}else if(t.k==='goaudit'){p.pos=7;p.skip=true}else if(t.k==='news'){let e=[['New contract',150],['Supplier delay',-75],['Tax refund',80],['Marketing costs',-60],['New clients',110]][rng(r,5)];e[1]>0?p.cash+=e[1]:pay(p,-e[1]);r.last+=' · '+e[0]+' '+e[1]}advance(r);return true}
if(r.phase==='buy'){if(d.action==='buy'&&p.cash>=t.p){p.cash-=t.p;g.own[p.pos]=i;r.last=p.name+' bought '+t.n;advance(r);return true}if(d.action==='auction'){g.auction={tile:p.pos,bids:{}};r.phase='auction';r.last='Sealed auction: '+t.n;return true}}
if(r.phase==='upgrade'){if(d.action==='branch'&&g.branches[p.pos]<3&&p.cash>=Math.round(t.p*.5)){p.cash-=Math.round(t.p*.5);g.branches[p.pos]++;r.last=p.name+' opened a branch';advance(r);return true}if(d.action==='pass'){advance(r);return true}}return false}
function submit(r,from,d){if(!d||!r.game||r.phase==='done'||!Number.isSafeInteger(d.seq)||d.epoch!==r.epoch)return false;let i=r.roster.findIndex(p=>p.from===from&&p.secret===d.secret&&p.id===d.id);if(i<0||d.seq<=r.roster[i].seq)return false;let old=r.phase,ok=false;if(r.mode==='wealth'&&r.game.turn===i&&W.choices(r.game).some(o=>o.id===d.action)){let e=W.play(r.game,d.action);r.last=e.name+': '+e.action+' · monthly balance $'+e.net;r.phase=r.game.done?'done':'decision';ok=true}if(r.mode==='city')ok=city(r,i,d);if(!ok)return false;r.roster[i].seq=d.seq;r.rev++;if(old!=='auction'||r.phase!=='auction')r.epoch++;return true}
function closeAuction(r){if(r.mode!=='city'||r.phase!=='auction')return false;finish(r);r.epoch++;r.rev++;return true}
function snapshot(r){let g=r.game,b={mode:r.mode,phase:r.phase,epoch:r.epoch,rev:r.rev,last:r.last,roster:r.roster.map(p=>({id:p.id,name:p.name})),players:[],choices:[]};if(!g)return b;b.turn=g.turn;b.active=r.roster[g.turn].id;b.round=r.mode==='city'?g.round:g.month;b.rounds=r.mode==='city'?g.rounds:g.months;if(r.mode==='wealth'){b.players=g.players.map((p,i)=>({id:r.roster[i].id,name:p.name,cash:p.cash,debt:p.debt,worth:W.worth(p),income:W.netIncome(p),coverage:Math.round(W.coverage(p)*100),reserve:W.reserve(p),resilient:W.resilient(p),score:W.score(p)}));b.choices=W.choices(g)}else{b.players=g.players.map((p,i)=>({id:r.roster[i].id,name:p.name,cash:p.cash,debt:p.debt,worth:p.cash-p.debt+g.own.reduce((n,o,j)=>n+(o===i?tiles[j].p+g.branches[j]*Math.round(tiles[j].p*.5):0),0),pos:p.pos,properties:g.own.filter(x=>x===i).length}));b.tiles=tiles.map((t,i)=>({...t,owner:g.own[i],branches:g.branches[i]}));b.die=g.die;let p=g.players[g.turn],t=tiles[p.pos];if(r.phase==='roll')b.choices=[{id:'roll',label:'Roll dice'}];if(r.phase==='buy')b.choices=[...(p.cash>=t.p?[{id:'buy',label:'Buy '+t.n,cost:t.p}]:[]),{id:'auction',label:'Start sealed auction'}];if(r.phase==='upgrade')b.choices=[...(p.cash>=Math.round(t.p*.5)&&g.branches[p.pos]<3?[{id:'branch',label:'Open a branch',cost:Math.round(t.p*.5)}]:[]),{id:'pass',label:'Finish turn'}];if(r.phase==='auction')b.auction={tile:g.auction.tile,min:Math.ceil(tiles[g.auction.tile].p/2),submitted:Object.keys(g.auction.bids).map(i=>r.roster[i].id)}}return JSON.parse(JSON.stringify(b))}
return{create,join,start,submit,snapshot,closeAuction,tiles};});