
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Wealth=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const deals=[
{name:'Repair studio',price:950,income:105,upkeep:25,risk:'low',type:'Business',why:'Customers return regularly, but tools need maintenance.'},
{name:'Solar co-operative',price:1800,income:210,upkeep:35,risk:'low',type:'Infrastructure',why:'Contracts provide stable revenue; equipment costs money.'},
{name:'Neighbourhood bakery',price:2400,income:380,upkeep:145,risk:'medium',type:'Business',why:'Demand is steady but ingredient prices fluctuate.'},
{name:'Online language course',price:1350,income:235,upkeep:60,risk:'medium',type:'Digital',why:'Recurring purchases depend on marketing and updates.'},
{name:'Rental workspace',price:3200,income:435,upkeep:95,risk:'medium',type:'Property',why:'An empty unit can reduce the rent you receive.'},
{name:'Delivery fleet',price:2800,income:480,upkeep:190,risk:'high',type:'Business',why:'Fuel and repairs can be unpredictable.'},
{name:'Community lending fund',price:1100,income:105,upkeep:15,risk:'medium',type:'Fund',why:'Some borrowers may miss payments.'},
{name:'Laundry service',price:2100,income:275,upkeep:75,risk:'low',type:'Business',why:'Machines require servicing; customers need the service.'},
{name:'Local food app',price:1600,income:390,upkeep:150,risk:'high',type:'Digital',why:'Competition could quickly reduce sales.'},
{name:'Storage units',price:3400,income:455,upkeep:60,risk:'low',type:'Property',why:'Reliable rental income, with ongoing property maintenance.'},
{name:'Bike hire station',price:1200,income:260,upkeep:95,risk:'medium',type:'Business',why:'Seasonal demand means not every month is profitable.'},
{name:'Design template shop',price:800,income:125,upkeep:20,risk:'medium',type:'Digital',why:'Sales depend on the usefulness of the designs.'},
{name:'Small health clinic share',price:3200,income:465,upkeep:100,risk:'medium',type:'Business',why:'An essential service with staffing expenses.'},
{name:'Community greenhouse',price:1800,income:320,upkeep:135,risk:'high',type:'Business',why:'Weather and harvest volume vary.'},
{name:'Secure bond basket',price:1400,income:85,upkeep:5,risk:'low',type:'Fund',why:'Relatively low simulated returns, not a guaranteed real investment.'},
{name:'Study café',price:2800,income:490,upkeep:190,risk:'medium',type:'Business',why:'Students provide recurring demand, but rent and staffing remain.'}
];
const events=[
{name:'Stable month',income:0,expense:0,shock:0,why:'A quiet month gives you time to plan.'},
{name:'Cost of living rises',income:0,expense:110,shock:0,why:'Your household bills are higher this month.'},
{name:'Busy season',income:120,expense:0,shock:0,why:'A temporary work bonus boosts earnings.'},
{name:'Equipment failure',income:0,expense:0,shock:1,why:'Riskier business holdings need unexpected repairs.'},
{name:'Unexpected health expense',income:0,expense:200,shock:0,why:'Savings help you absorb an unexpected cost.'},
{name:'Demand cools',income:0,expense:0,shock:2,why:'Medium and high-risk holdings earn less this month.'}
];
const profiles=[
{name:'Junior analyst',salary:1450,expense:950,cash:1900,debt:600},
{name:'Freelance designer',salary:1650,expense:1080,cash:1850,debt:800},
{name:'Technician',salary:1550,expense:980,cash:1950,debt:800},
{name:'Teacher',salary:1500,expense:980,cash:2000,debt:650},
{name:'Retail manager',salary:1600,expense:1030,cash:1950,debt:750},
{name:'Logistics assistant',salary:1500,expense:960,cash:1950,debt:700}
];
const rng=s=>{let x=s>>>0||1;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;}};
const shuffled=(items,r)=>{const a=items.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const debtPay=p=>Math.min(p.debt,Math.ceil(p.debt*.08));
const assetValue=p=>p.assets.reduce((s,a)=>s+a.price,0);
const netIncome=p=>p.assets.reduce((s,a)=>s+a.income-a.upkeep,0);
const coverage=p=>netIncome(p)/(p.expense+debtPay(p));
const reserve=p=>p.cash/(p.expense+debtPay(p));
const worth=p=>p.cash+assetValue(p)-p.debt;
const resilient=p=>coverage(p)>=1&&reserve(p)>=3&&p.debt===0;
const score=p=>Math.round(worth(p)+Math.min(1,coverage(p))*4000+Math.min(3,reserve(p))*300+(resilient(p)?2500:0));
function create(names,months=10,seed=1){if(!Array.isArray(names)||names.length<1||names.length>6||![6,10,12].includes(months)||!Number.isSafeInteger(seed))throw Error('Invalid settings');let r=rng(seed);
const players=names.map((n,i)=>({...profiles[i],career:profiles[i].name,name:String(n.name||'Player '+(i+1)).slice(0,22),ai:n.ai===true,assets:[],upgrades:0,log:[],reserveUsed:0}));
return{v:1,month:1,turn:0,months,players,order:shuffled(deals.map((_,i)=>i),r),events:shuffled(events.map((_,i)=>i),r),done:false,seed,history:[]};}
const opportunity=g=>deals[g.order[((g.month-1)*g.players.length+g.turn)%deals.length]];
const secondOpportunity=g=>deals[g.order[(((g.month-1)*g.players.length+g.turn)+7)%deals.length]];
const event=g=>events[g.events[(g.month-1)%events.length]];
function choices(g){if(g.done)return [];const p=g.players[g.turn],a=opportunity(g),b=secondOpportunity(g),out=[{id:'save',label:'Keep cash in reserve',cost:0,why:'Build a buffer before committing to another investment.'}];
[a,b].forEach((d,i)=>{if(p.cash>=d.price)out.push({id:'buy'+i,label:'Buy '+d.name,cost:d.price,why:d.why,deal:d});});
if(p.debt>0&&p.cash>0)out.push({id:'repay',label:'Repay debt',cost:Math.min(p.cash,p.debt,500),why:'Reduce liabilities and next month’s minimum payment.'});
if(p.upgrades<2&&p.cash>=650)out.push({id:'train',label:'Invest in new skills',cost:650,why:'Increase your monthly salary by $160 from this month onward.'});
p.assets.forEach((a,i)=>out.push({id:'sell'+i,label:'Sell '+a.name,cost:-Math.floor(a.price*.8),why:'Raise cash now, but give up recurring income.'}));
return out;}
function settle(p,e){
 let gross=0,maint=0,shock=0;
 for(const a of p.assets){gross+=a.income;maint+=a.upkeep;if(e.shock===1)shock+=a.risk==='high'?100:a.risk==='medium'?40:10;if(e.shock===2)shock+=a.risk==='high'?Math.floor(a.income*.4):a.risk==='medium'?Math.floor(a.income*.15):0;}
 const interest=Math.min(p.debt,Math.ceil(p.debt*.02)), payment=debtPay(p),principal=payment-interest;
 p.debt-=Math.max(0,principal);const net=p.salary+e.income+gross-maint-p.expense-e.expense-payment-shock;
 p.cash+=net;let emergency=0;
 if(p.cash<0){emergency=-p.cash;p.debt+=emergency;p.cash=0;p.reserveUsed+=emergency;}
 return{gross,maint,shock,interest,payment,principal,net,emergency,after:p.cash};
}
function play(g,id){if(g.done)throw Error('Game finished');const option=choices(g).find(o=>o.id===id);if(!option)throw Error('Unavailable choice');
 const p=g.players[g.turn];let explanation=option.label;
 if(id==='buy0'||id==='buy1'){p.cash-=option.cost;p.assets.push({...option.deal});}
 else if(id==='repay'){p.cash-=option.cost;p.debt-=option.cost;}
 else if(id==='train'){p.cash-=option.cost;p.salary+=160;p.upgrades++;}
 else if(id.startsWith('sell')){const i=Number(id.slice(4));p.cash-=option.cost;p.assets.splice(i,1);}
 const e=event(g),result=settle(p,e),entry={month:g.month,name:p.name,action:explanation,event:e.name,...result};p.log.push(entry);g.history.push(entry);
 g.turn++;if(g.turn===g.players.length){g.turn=0;g.month++;if(g.month>g.months){g.done=true;g.month=g.months;}}
 return entry;}
function cpu(g){const p=g.players[g.turn],options=choices(g);if(p.debt>0&&p.cash>p.expense+500&&options.some(o=>o.id==='repay'))return'repay';const buys=options.filter(o=>o.deal&&p.cash-o.cost>=p.expense).sort((a,b)=>(b.deal.income-b.deal.upkeep)/b.cost-(a.deal.income-a.deal.upkeep)/a.cost);if(buys.length)return buys[0].id;if(options.some(o=>o.id==='train')&&p.cash>p.expense+650)return'train';return'save';}
function valid(g){return !!g&&g.v===1&&Array.isArray(g.players)&&g.players.length>=1&&g.players.length<=6&&integer(g.month)&&g.month>=1&&g.month<=g.months&&integer(g.turn)&&g.turn<g.players.length&&[6,10,12].includes(g.months)&&Array.isArray(g.order)&&g.order.length===deals.length&&g.order.every(i=>integer(i)&&i<deals.length)&&Array.isArray(g.events)&&g.events.length===events.length&&g.events.every(i=>integer(i)&&i<events.length)&&Array.isArray(g.history)&&g.players.every(p=>typeof p.name==='string'&&integer(p.cash)&&integer(p.debt)&&integer(p.expense)&&p.expense>0&&integer(p.salary)&&integer(p.upgrades)&&p.upgrades<=2&&Array.isArray(p.log)&&Array.isArray(p.assets)&&p.assets.every(a=>deals.some(d=>d.name===a.name&&d.price===a.price&&d.income===a.income&&d.upkeep===a.upkeep&&d.risk===a.risk)));}
return {create,choices,play,cpu,valid,opportunity,secondOpportunity,event,debtPay,assetValue,netIncome,coverage,reserve,worth,resilient,score,deals,events};
});