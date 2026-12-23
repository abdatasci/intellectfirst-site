/* Storm Castle: the rules, with no drawing. A sentence is an order; its linking word decides WHEN a machine moves and for how long. */
export const STEP = .1;
/* events of the weather and the sea. Clauses for each: happening, going on, starting, ending. Each clause has the right form, then two wrong ones (will, past). */
export const EV = {
  rain: { n: 'rain', now: ['it rains', 'it will rain', 'it rained'], on: ['it is raining', 'it will be raining', 'it was raining'], start: ['the rain starts', 'the rain will start', 'the rain started'], end: ['the rain stops', 'the rain will stop', 'the rain stopped'], done: 'the rain has stopped' },
  hail: { n: 'hail', now: ['it hails', 'it will hail', 'it hailed'], on: ['it is hailing', 'it will be hailing', 'it was hailing'], start: ['the hail starts', 'the hail will start', 'the hail started'], end: ['the hail stops', 'the hail will stop', 'the hail stopped'], done: 'the hail has stopped' },
  snow: { n: 'snow', now: ['it snows', 'it will snow', 'it snowed'], on: ['it is snowing', 'it will be snowing', 'it was snowing'], start: ['the snow starts', 'the snow will start', 'the snow started'], end: ['the snow stops', 'the snow will stop', 'the snow stopped'], done: 'the snow has stopped' },
  wind: { n: 'wind', now: ['the wind blows', 'the wind will blow', 'the wind blew'], on: ['the wind is blowing', 'the wind will be blowing', 'the wind was blowing'], start: ['the wind starts', 'the wind will start', 'the wind started'], end: ['the wind stops', 'the wind will stop', 'the wind stopped'], done: 'the wind has stopped' },
  bolt: { n: 'lightning', now: ['there is lightning', 'there will be lightning', 'there was lightning'], on: ['there is lightning', 'there will be lightning', 'there was lightning'], start: ['the lightning starts', 'the lightning will start', 'the lightning started'], end: ['the lightning stops', 'the lightning will stop', 'the lightning stopped'], done: 'the lightning has stopped' },
  wave: { n: 'big wave', now: ['a wave comes', 'a wave will come', 'a wave came'], on: ['a wave is coming', 'a wave will be coming', 'a wave was coming'], start: ['a wave comes', 'a wave will come', 'a wave came'], end: ['the wave goes', 'the wave will go', 'the wave went'], done: 'the wave has gone' },
  fog: { n: 'fog', now: ['the fog comes', 'the fog will come', 'the fog came'], on: ['there is fog', 'there will be fog', 'there was fog'], start: ['the fog comes', 'the fog will come', 'the fog came'], end: ['the fog clears', 'the fog will clear', 'the fog cleared'], done: 'the fog has cleared' },
  sun: { n: 'sun', now: ['the sun shines', 'the sun will shine', 'the sun shone'], on: ['the sun is shining', 'the sun will be shining', 'the sun was shining'], start: ['the sun comes out', 'the sun will come out', 'the sun came out'], end: ['the sun goes in', 'the sun will go in', 'the sun went in'], done: 'the sun has gone in' },
  boat: { n: 'boat', now: ['a boat arrives', 'a boat will arrive', 'a boat arrived'], on: ['a boat is waiting', 'a boat will be waiting', 'a boat was waiting'], start: ['a boat arrives', 'a boat will arrive', 'a boat arrived'], end: ['the boat leaves', 'the boat will leave', 'the boat left'], done: 'the boat has left' },
};
/* machines. off / on: [it changes, it stays, it will have changed]. move = seconds the machine needs. */
export const MA = {
  gate: { n: 'the gate', move: 1.6, off: ['will open', 'will stay open', 'will have opened', 'is opening', 'open'], on: ['will close', 'will stay closed', 'will have closed', 'is closing', 'closed'] },
  roof: { n: 'the roof', move: 1.6, off: ['will open', 'will stay open', 'will have opened', 'is opening', 'open'], on: ['will close', 'will stay closed', 'will have closed', 'is closing', 'closed'] },
  mast: { n: 'the mast', move: 1.6, off: ['will come down', 'will stay down', 'will have come down', 'is coming down', 'down'], on: ['will go up', 'will stay up', 'will have gone up', 'is going up', 'up'] },
  pump: { n: 'the pump', move: .5, off: ['will stop', 'will not work', 'will have stopped', 'is stopping', 'off'], on: ['will start', 'will work', 'will have started', 'is starting', 'on'] },
  fire: { n: 'the fire', move: .5, off: ['will go out', 'will not burn', 'will have gone out', 'is going out', 'out'], on: ['will start', 'will burn', 'will have started', 'is starting', 'burning'] },
  lamp: { n: 'the lamp', move: .4, off: ['will go off', 'will stay off', 'will have gone off', 'is going off', 'off'], on: ['will come on', 'will shine', 'will have come on', 'is coming on', 'on'] },
};
/* linking words: [A2–B1, B2–C1], the clause that follows, the shape of the main verb, what it does */
export const LINK = {
  when: { w: ['When', 'As soon as'], c: ['now', 'start'], m: 0, how: 'It changes the moment this happens, and stays that way.' },
  while: { w: ['While', 'As long as'], c: ['on', 'on'], m: 1, how: 'Only during this time. Then it goes back.' },
  before: { w: ['Before', 'By the time'], c: ['start', 'start'], m: [0, 2], how: 'It is ready a few seconds earlier, and stays that way.' },
  after: { w: ['After', 'Once'], c: ['end', 'done'], m: 0, how: 'It changes when this is over.' },
  until: { w: ['Until', 'Until'], c: ['start', 'start'], m: 1, how: 'From now to the moment this happens. Then the opposite.' },
  unless: { w: ['Unless', 'Unless'], c: ['now', 'now'], m: 1, how: 'All the time, except when this happens.' },
};
export const clause = (link, ev, lvl, form = 0) => { const c = LINK[link].c[lvl], e = EV[ev]; if (c === 'done') return form ? e.end[form] : e.done; return e[c][form]; };
export const verb = (link, m, on, lvl) => { const s = LINK[link].m, k = Array.isArray(s) ? s[lvl] : s; return MA[m][on ? 'on' : 'off'][k]; };
export const sentence = (o, lvl) => `${LINK[o.link].w[lvl]} ${clause(o.link, o.ev, lvl, o.form || 0)}, ${MA[o.m].n} ${verb(o.link, o.m, o.on, lvl)}.`;
const LEAD = 4, HIT = { hail: .7, wave: .7, wind: .7, flood: 3, cold: 4, dry: 5 };

export class Storm {
  /* L: a level; orders: [{link, ev, m, on, form}]; roll: which uncertain events really come */
  constructor(L, orders, roll = () => true) {
    this.L = L; this.orders = orders.filter(o => !o.form); this.ev = L.ev.filter((e, i) => !e.may || roll(i)).map(e => ({ ...e })); this.t = 0; this.end = L.end; this.hearts = 4; this.water = 0; this.wood = L.wood || 99; this.grow = 0; this.sun = this.ev.filter(e => e.k === 'sun').reduce((s, e) => s + e.b - e.a, 0);
    this.base = {}; this.pos = {}; this.hand = {}; this.want = {}; for (const m in MA) { this.base[m] = !!(L.start && L.start[m]); this.pos[m] = this.want[m] = this.base[m] ? 1 : 0; } this.expo = {}; this.log = []; this.boats = { in: 0, lost: 0, all: this.ev.filter(e => e.k === 'boat').length }; this.over = false; this.used = 0; for (const o of this.orders) if (o.link === 'until' || o.link === 'unless') { /* active from the beginning */ const v = this.overlay(o); if (v != null) this.pos[o.m] = v ? 1 : 0; }
  }
  active(k) { return this.ev.find(e => e.k === k && this.t >= e.a && this.t < e.b); }
  overlay(o) { const on = this.active(o.ev); if (o.link === 'while') return on ? o.on : null; if (o.link === 'unless') return on ? !o.on : o.on; if (o.link === 'until') { const f = this.ev.filter(e => e.k === o.ev)[0]; return !f || this.t < f.a ? o.on : o.done ? null : null; } return null; }
  hurt(k, why) { this.hearts--; this.log.push({ t: this.t, k, why, heart: 1 }); if (this.hearts <= 0) this.finish(); }
  finish() { if (this.over) return; this.over = true; }
  /* the player pulls a lever by hand: it wins over every order for six seconds */
  lever(m) { if (this.used >= (this.L.hands ?? 2)) return false; this.used++; const v = this.want[m] < .5; this.hand[m] = { v, to: this.t + 6 }; this.log.push({ t: this.t, k: 'hand', m, on: v }); return true; }
  step() {
    if (this.over) return; const p = this.t, t = this.t = Math.round((p + STEP) * 10) / 10, hit = x => p < x && t >= x;
    this.fired = []; for (const o of this.orders) for (const e of this.ev) if (e.k === o.ev) { const at = o.link === 'when' ? e.a : o.link === 'before' ? Math.max(.1, e.a - LEAD) : o.link === 'after' ? e.b : o.link === 'until' && e === this.ev.find(q => q.k === o.ev) ? e.a : null; if (at != null && hit(at)) { this.base[o.m] = o.link === 'until' ? !o.on : o.on; this.fired.push(o); } else if ((o.link === 'while' || o.link === 'unless') && (hit(e.a) || hit(e.b))) this.fired.push(o); }
    for (const e of this.ev) { if (hit(e.a)) this.log.push({ t, k: e.k, start: 1 }); if (hit(e.b)) this.log.push({ t, k: e.k, stop: 1 }); }
    for (const m in MA) { let v = this.base[m]; for (const o of this.orders) if (o.m === m) { const q = this.overlay(o); if (q != null) v = q; } const h = this.hand[m]; if (h) { if (t < h.to) v = h.v; else delete this.hand[m]; } if (m === 'fire' && this.wood <= 0) v = false; if (m === 'fire' && this.wet) v = false; this.want[m] = v ? 1 : 0; }
    // only so much power
    if (this.L.power) { const on = ['pump', 'lamp', 'fire'].filter(m => this.want[m]); this.tired = on.length > this.L.power; if (this.tired) { for (const m of on) this.want[m] = 0; this.count('power', 2.5, 'Too many machines worked at the same time, so all of them stopped.'); } }
    for (const m in MA) { const d = this.want[m] - this.pos[m], s = STEP / MA[m].move; this.pos[m] = Math.abs(d) <= s ? this.want[m] : this.pos[m] + Math.sign(d) * s; } const P = this.pos, A = k => this.active(k);
    if (A('rain')) { this.water = Math.min(100, this.water + 9 * STEP); if (P.fire > .5 && !this.wet) this.expo.wet = (this.expo.wet || 0) + STEP; else if (!this.wet) this.expo.wet = 0; if (this.expo.wet > .9 && !this.wet) { this.expo.wet = 0; this.wet = true; this.log.push({ t, k: 'wet' }); this.hurt('wet', 'The fire was burning in the rain. It went out with a lot of smoke.'); } } else if (this.wet) this.wet = false;
    if (P.pump > .5) { if (this.water <= 0 && !A('rain')) this.count('dry', HIT.dry, 'The pump worked with no water and broke.'); else this.expo.dry = 0; this.water = Math.max(0, this.water - 13 * STEP); } else this.expo.dry = 0;
    if (this.water >= 100) this.count('flood', HIT.flood, 'The courtyard was full of water.');
    if (A('hail') && P.roof < .95) this.count('hail', HIT.hail, 'The hail broke the glass garden because the roof was not closed.');
    if (A('wave') && P.gate < .95) this.count('wave', HIT.wave, 'The wave came in because the gate was not closed.');
    if (A('wind') && P.mast > .05) this.count('wind', HIT.wind, 'The wind broke the mast because it was up.');
    const b = A('bolt'); if (b) { const n = Math.floor((t - b.a) / 2.4), q = Math.floor((p - b.a) / 2.4); if (n > q) { const safe = P.mast > .9; this.log.push({ t, k: 'strike', safe }); if (!safe) this.hurt('bolt', 'The lightning hit the tower because the mast was not up.'); } }
    if (A('snow') && P.fire < .5) this.count('cold', HIT.cold, 'There was no fire and people were too cold.'); if (P.fire > .5) this.wood -= STEP;
    if (A('sun') && P.roof < .3) this.grow += STEP; if (A('sun') && P.roof >= .3) this.shade = (this.shade || 0) + STEP;
    for (const e of this.ev) if (e.k === 'boat' && t >= e.a && !e.gone) { const see = !A('fog') || P.lamp > .5; e.see = see; if (see && P.gate < .1) { e.w = (e.w || 0) + STEP; if (e.w >= 2.4) { e.gone = 1; e.in = 1; this.boats.in++; this.log.push({ t, k: 'home' }); } } if (!e.gone && t >= e.b) { e.gone = 1; this.boats.lost++; this.log.push({ t, k: 'lost', why: see ? 'A boat had to turn back because the gate was closed.' : 'A boat could not see the harbour because the lamp was not on in the fog.' }); } }
    if (t >= this.end) this.finish();
  }
  count(k, lim, why) { this.expo[k] = (this.expo[k] || 0) + STEP; if (this.expo[k] >= lim) { this.expo[k] = k === 'dry' || k === 'cold' || k === 'flood' || k === 'power' ? 0 : -1.8; this.hurt(k, why); } }
  get garden() { return this.sun ? Math.min(1, this.grow / (this.sun * .7)) : 1; }
  result(par, orders) { const alive = this.hearts > 0, perfect = alive && this.hearts === 4 && this.boats.lost === 0 && this.garden >= 1; return { alive, perfect, neat: perfect && orders <= par && !this.used, stars: !alive ? 0 : 1 + (perfect ? 1 : 0) + (perfect && orders <= par && !this.used ? 1 : 0) }; }
}
export const run = (L, orders, roll) => { const s = new Storm(L, orders, roll); while (!s.over) s.step(); return s; };
