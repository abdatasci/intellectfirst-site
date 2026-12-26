/* The Lantern Road: the rules, without pictures. A trip is a plain object that is saved as it is. */
import { TOWNS, ROADS, WAYS, STAYS, PRINT, JOBS, EVENTS } from './data.js';
export const DAYS = 7, CASH = 480, GOAL = 120;
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const pick = (r, a) => a[(r() * a.length) | 0], shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const money = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const hash = s => [...s].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 7), at = (t, k) => rng(t.seed * 131 + hash(k)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const MISSIONS = {classic:'Classic journey', budget:'Budget traveller', comfort:'Comfort first', smart:'Small-print detective'};
export function missionStatus(t) {
  const k=t.mission;if(!k||k==='classic')return null;
  const deals=t.bills.filter(x=>x.said>0&&x.paid<=x.said).length;
  if(k==='budget')return {name:MISSIONS[k],progress:money(t.cash)+' / $180 at the festival',done:t.cash>=180&&t.day<=DAYS};
  if(k==='comfort')return {name:MISSIONS[k],progress:t.energy+'% / 75% energy, on time',done:t.energy>=75&&t.day<=DAYS};
  if(k==='smart')return {name:MISSIONS[k],progress:deals+'/3 bookings without extra charges',done:deals>=3&&t.day<=DAYS};
  return null;
}
export function trip(seed,mission='classic') {
  const r = rng(seed), f = { age: r() < .5 ? 17 : 24, bag: r() < .5 ? 'big' : 'small', card: r() < .5 ? 1 : 0, licence: r() < .5 ? 1 : 0 };
  return { seed, mission, facts: f, day: 1, cash: CASH, energy: 80, town: 'amber', path: ['amber'], step: 'road', road: null, bills: [], later: [], events: shuffle(r, EVENTS.map(e => e.id)), jobs: shuffle(r, JOBS.map((_, i) => i)), worked: {}, seen: 0 };
}
export const roads = t => ROADS.filter(r => r[0] === t.town);
/* what an offer really means for these travellers */
export function real(o, f) {
  let cost = o.price, e = o.e, day = 0; const got = [];
  for (const k of o.print) { const p = PRINT[k]; if (!p.when(f)) continue; if (p.part) cost += Math.round(o.price * p.part); if (p.$) cost += p.$; if (p.e) e += p.e; if (p.day) day += p.day; if (p.got) got.push([p.got, p.good ? 1 : 0]); }
  return { cost: Math.max(0, cost), e, day, got };
}
const TR = ['bag', 'student', 'early', 'change', 'stand', 'late'], TG = ['half', 'lunch', 'sofa'], SR = { camp: ['each', 'eat', 'far', 'sheets'], hostel: ['each', 'eat', 'sheets', 'club', 'dorm'], hotel: ['each', 'eat', 'club'] }, SG = ['key', 'free', 'quiet', 'young'];
/* lines that would make no sense side by side: the nice one is changed (nobody stands in a car, and breakfast is free or it is not) */
export const CLASH = [['eat', 'free'], ['club', 'quiet'], ['stand', 'sofa']];
const fit = (print, way) => { const L = print.map(k => way === 'lift' && (k === 'stand' || k === 'change') ? 'early' : k).filter((k, i, a) => a.indexOf(k) === i), swap = { free: 'quiet', quiet: 'free', sofa: 'lunch' };
  for (const [no, yes] of CLASH) { const i = L.indexOf(yes); if (L.includes(no) && i >= 0) L[i] = L.includes(swap[yes]) || (yes === 'quiet' && L.includes('eat')) ? 'key' : swap[yes]; } return L; };
/* three tickets for one road: a cheap one with two catches, one with a catch and something nice, and a fair one */
export function tickets(t, road) {
  const r = at(t, 'go' + road[0] + road[1] + t.path.length), bad = shuffle(r, TR), good = shuffle(r, TG), long = Math.hypot(TOWNS[road[0]].x - TOWNS[road[1]].x, TOWNS[road[0]].z - TOWNS[road[1]].z), base = 30 + long * 1.1;
  const sets = [[base * .62, [bad[0], bad[1]]], [base * .85, [bad[2], good[0]]], [base * 1.16, [good[1], r() < .4 && bad[3] !== 'late' ? bad[3] : null]]], ways = shuffle(r, road[2]);
  return shuffle(r, sets.map(([p, pr], i) => { const w = ways[i], print = pr.filter(Boolean); if (w === 'lift' && !print.includes('late')) print[0] = 'petrol'; return { kind: w, name: pick(r, WAYS[w]), price: Math.round(p + r() * 5), e: -10, print: shuffle(r, fit(print, w)) }; }));
}
/* three places to sleep */
export function beds(t) {
  const r = at(t, 'bed' + t.town + t.day), g = shuffle(r, SG), S = k => shuffle(r, SR[k]);
  return shuffle(r, [['camp', 20, 14, 2], ['hostel', 34, 24, 1], ['hotel', 62, 36, r() < .55 ? 1 : 0]].map(([k, p, e, bad], i) => ({ kind: k, name: pick(r, STAYS[k]), price: Math.round(p + r() * 7), e, print: shuffle(r, fit([...S(k).slice(0, bad), ...(bad < 2 ? [g[i]] : [])])) })));
}
const bill = (t, name, said, paid, got) => t.bills.push({ day: t.day, name, said, paid, got }), spend = (t, n) => { t.cash -= n; }, tired = (t, n) => { t.energy = clamp(t.energy + n, 0, 100); };
export function go(t, road, o) {
  const w = real(o, t.facts); spend(t, w.cost); tired(t, w.e); bill(t, o.name, o.price, w.cost, w.got); t.day += 1 + w.day; t.town = road[1]; t.path.push(road[1]); t.last = { road, kind: o.kind }; t.step = t.town === 'star' ? 'end' : 'event'; if (t.town === 'star') close(t); return w;
}
export function sleep(t, o) { const w = real(o, t.facts); spend(t, w.cost); tired(t, w.e); bill(t, o.name, o.price, w.cost, w.got); t.step = 'road'; return w; }
/* what waits in this town: something from before, then something new */
export function news(t) { const L = t.later.filter(x => x.at <= t.path.length); t.later = t.later.filter(x => x.at > t.path.length); return L; }
export const event = t => EVENTS.find(e => e.id === t.events[(t.path.length - 2) % t.events.length]);
export function choose(t, e, i) { const c = e.o[i]; spend(t, -c[1]); tired(t, c[2]); if (c[4]) t.later.push({ at: t.path.length + c[4][0], cash: c[4][1], text: c[4][2] }); t.step = 'night'; return c; }
export const job = t => JOBS[t.jobs[(t.path.length - 2) % t.jobs.length]];
export function work(t) { const j = job(t), v = x => typeof x === 'function' ? x(t.facts) : x, get = v(j.get); t.cash += get; tired(t, j.fine === 'meal' ? -8 : -14); t.day++; t.worked[t.town] = 1; bill(t, j.n, -j.pay, -get, [[v(j.got), get >= j.pay ? 1 : 0]]); return { get, got: v(j.got) }; }
/* no energy: you must rest for a day. No money: friends help, but it costs a day */
export function trouble(t) { if (t.energy <= 8) { t.day++; tired(t, 45); return 'tired'; } if (t.cash < 0) { t.day++; t.cash = 40; t.helped = 1; return 'broke'; } return null; }
export function close(t) { for (const x of news({ ...t, path: { length: 99 }, later: t.later })) { t.cash += x.cash; (t.end = t.end || []).push(x.text); } t.later = []; t.over = 1; const s = { time: t.day <= DAYS, cash: t.cash >= GOAL, energy: t.energy >= 40 }; t.final = { ...s, stars: Math.max(1, s.time + s.cash + s.energy) }; }
/* the clever choice: money, a tired body and lost days all have a price */
export const worth = (w, k = .9) => w.cost - w.e * k + w.day * 60;
