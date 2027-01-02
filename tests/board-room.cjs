/* Run with node tests/board-room.cjs */
const assert=require('node:assert/strict'),E=require('../a/board-room/engine.js');let checks=0,auctions=0;function ck(b){checks++;assert.ok(b)}
for(const mode of ['city','wealth'])for(let seed=1;seed<=50;seed++)for(let n=2;n<=6;n++){
let r=E.create(mode,seed),ps=Array.from({length:n},(_,i)=>({from:'p-'+String(i).padStart(16,'0'),id:(i+1).toString(16).padStart(16,'0'),secret:(i+15).toString(16).padStart(32,'0'),name:'Player '+i,seq:0}));ps.forEach(p=>ck(E.join(r,p.from,p)));ck(E.start(r,6));ck(!E.join(r,'p-00000000000000ff',{id:'a'.repeat(16),secret:'b'.repeat(32),name:'late'}));let turn=0;
while(r.phase!=='done'&&turn++<600){let s=E.snapshot(r);ck(!JSON.stringify(s).includes('"secret"'));ck(!JSON.stringify(s).includes('"from"'));
function send(i,action,amount){let p=ps[i],d={id:p.id,secret:p.secret,seq:++p.seq,epoch:r.epoch,action,amount};ck(!E.submit(r,p.from,{...d,secret:'0'.repeat(32)}));ck(E.submit(r,p.from,d));ck(!E.submit(r,p.from,d))}
if(s.phase==='auction'){auctions++;for(let i=0;i<n;i++){let p=s.players[i];send(i,'bid',p.cash>=s.auction.min?s.auction.min:0);ck(!JSON.stringify(E.snapshot(r)).includes('"bids"'))}}else{ck(s.choices.length>0);let a=mode==='city'&&s.phase==='buy'&&seed%2===0?'auction':s.choices[seed%s.choices.length].id;send(s.turn,a)}
ck(E.snapshot(r).players.every(p=>Number.isFinite(p.worth)&&p.cash>=0&&p.debt>=0))}
ck(r.phase==='done')}
console.log({checks,auctions,simulations:500});