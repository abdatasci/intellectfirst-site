/* Market Street: the rules, without pictures. A town is a plain object that is saved as it is. */
import { SHOPS, ZONES, HOURS, PLOTS, BUILDERS, WANTS, PEOPLE, TALK } from './data.js';
export const WEEKS = 6, START = 8000, LOAN = 8000, FEE = 100;
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, a) => a[(r() * a.length) | 0], shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const money = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

export const MISSIONS = {classic:'Classic street', community:'Community champion', budget:'Cash-smart founder', negotiator:'Master negotiator'};
export function missionStatus(t) {
  const k=t.mission; if(!k||k==='classic')return null;
  const full=t.shops.filter(s=>s.fit.every(Boolean)).length, deals=t.shops.filter(s=>s.asking&&s.price<s.asking).length;
  if(k==='community')return {name:MISSIONS[k],progress:t.happy+'% happy · '+full+'/4 perfect shops',done:t.happy>=90&&full>=4};
  if(k==='budget')return {name:MISSIONS[k],progress:money(t.cash)+' / $11,000 after final builder bill',done:t.cash>=11000};
  if(k==='negotiator')return {name:MISSIONS[k],progress:deals+'/3 discounts negotiated',done:deals>=3};
  return null;
}
export function town(seed,mission='classic') { const t = { seed, mission, week: 1, cash: START, happy: 50, shops: [], due: 0, step: 'listen', heard: [] }; t.job = job(t); return t; }

/* this week's need: a business the street does not have yet, in a part of the town that still has a free place */
export function job(t) {
  const r = rng(t.seed * 31 + t.week * 977), has = t.shops.map(s => s.id), free = PLOTS.map((p, i) => i).filter(i => !t.shops.some(s => s.plot === i));
  const zones = [...new Set(free.map(i => PLOTS[i][0]))], ids = shuffle(r, Object.keys(SHOPS).filter(id => !has.includes(id) && SHOPS[id].zones.some(z => zones.includes(z))));
  const used = (t.past || []), id = ids.find(i => !used.includes(i)) || ids[0], S = SHOPS[id], zone = pick(r, S.zones.filter(z => zones.includes(z))), hours = pick(r, S.hours);
  const others = shuffle(r, Object.keys(SHOPS).filter(k => k !== id && k !== S.decoy && !has.includes(k))), list = [id, has.includes(S.decoy) ? others.pop() : S.decoy, ...others].filter(Boolean).slice(0, 4);
  const who = shuffle(r, PEOPLE), spots = shuffle(r, [0, 1, 2, 3, 4, 5]);
  return { id, zone, hours, list: shuffle(r, list), who: who.slice(0, 3), spots: spots.slice(0, 3), builder: BUILDERS[(t.week + t.seed) % 4], want: pick(r, Object.keys(WANTS)) };
}
export const lines = (j, l) => [SHOPS[j.id].say[l], ZONES[j.zone].say[l], HOURS[j.hours].say[l]];
/* how well a plan fits what people said: [business, place, hours] */
export const fit = (j, p) => [p.id === j.id, PLOTS[p.plot][0] === j.zone, p.hours === j.hours];
const PART = [0.24, 0.45, 0.7, 1];
export const income = s => Math.round(SHOPS[s.id].take * (s.fit[0] ? 1 : 0.6) * PART[s.fit.filter(Boolean).length] / 10) * 10;

/* ---------- the deal ---------- */
export function deal(j, id) {
  const fair = SHOPS[id].cost, ask = Math.round(fair * 1.25 / 50) * 50;
  return { id, who: j.builder, want: j.want, start: ask, ask, floor: Math.round(fair * 0.98 / 50) * 50, mood: 4, asked: 0, given: null, tried: [], last: 0, done: 0 };
}
const cool = (d, n) => { d.mood = Math.max(0, d.mood - n); }, r50 = n => Math.round(n / 50) * 50;
/* every move returns [key of the answer in TALK, price]; the builder's patience goes down as you talk */
export function move(d, kind, v) {
  const end = a => { if (d.mood <= 0 && !d.done && !d.last) { d.last = 1; return [a[0], d.ask, 'last']; } return a; };
  if (kind === 'ask') { if (d.asked) { cool(d, 1); return end(['asked', d.ask]); } d.asked = 1; return ['want', d.ask]; }
  if (kind === 'offer') {
    d.tried.push(v); if (v === d.want) { d.given = v; d.floor = r50(d.floor * 0.86); d.ask = Math.max(d.floor, r50(d.ask * 0.8)); d.mood = Math.min(4, d.mood + 1); return ['match', d.ask]; }
    d.ask = Math.max(d.floor, r50(d.ask * 0.97)); cool(d, 1); return end(['miss', d.ask]);
  }
  if (kind === 'agree') { d.done = 1; d.price = d.ask; return ['yes', d.price]; }
  const [tone, p] = v; if (p >= d.ask) { d.done = 1; d.price = d.ask; return ['yes', d.price]; }
  const room = d.floor + (tone === 'kind' ? 0 : tone === 'firm' ? 0.02 : 0.05) * d.floor;
  if (p >= room) { d.done = 1; d.price = p; return ['yes', p]; }
  if (tone === 'hard') { cool(d, 2); return end(['rude', d.ask]); }
  if (p < d.floor * 0.82) { cool(d, tone === 'kind' ? 1 : 2); return end(['low', d.ask]); }
  const step = tone === 'kind' ? 0.5 : 0.35; d.ask = Math.max(d.floor, r50(d.ask - (d.ask - d.floor) * step)); cool(d, 1); return end(['near', d.ask]);
}
/* the plan and the deal become a shop */
export function sign(t, plan, d) {
  const s = { ...plan, fit: fit(t.job, plan), price: d.price, asking:d.start, open: t.week + (d.given === 'time' ? 1 : 0), long: d.given === 'long' ? 1 : 0, name: d.given === 'name' ? d.who : null }, all = d.given === 'cash', now = all ? d.price : Math.round(d.price / 2);
  t.cash -= now; t.due += d.price - now; t.shops.push(s); return s;
}
/* the week goes by: money from every open shop, repairs, the second half of last week's bill, and what people think */
export function week(t) {
  const s = t.shops[t.shops.length - 1], due = t.dueNow || 0, got = t.shops.filter(q => q.open <= t.week).map(q => [q.id, income(q)]), rep = t.shops.filter(q => q.long).length * 40, n = s.fit.filter(Boolean).length;
  const sum = got.reduce((a, g) => a + g[1], 0); t.cash += sum - rep - due; const fee = t.cash < 0 ? FEE : 0; t.cash -= fee; const mood = [-9, 0, 5, 10][n]; t.happy = Math.max(0, Math.min(100, t.happy + mood)); t.dueNow = t.due; t.due = 0;
  return { got, sum, rep, due, fee, mood, n };
}
export function next(t) { t.past = [...(t.past || []), t.job.id]; t.week++; t.step = 'listen'; t.heard = []; t.plan = null; t.deal = null; if (t.week <= WEEKS) t.job = job(t); else { t.cash -= t.dueNow || 0; t.dueNow = 0; t.over = 1; t.final = { cash: t.cash, happy: t.happy, stars: stars(t) }; } return t; }
/* one star for finishing, one if you can pay the bank back, one if the street is happy */
export const stars = t => 1 + (t.cash >= LOAN) + (t.happy >= 80);
