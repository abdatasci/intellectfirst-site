/* The rules of the race. No pictures, no page, no clock of its own: step(dt, input) moves everything and gives back what happened.
   The kart drives by itself; the child steers. Nobody is ever sent out of the race: a wrong lane slows the kart a little and the same question
   comes back a moment later with two answers. */
import { LANES, HALF, rng, clamp, makeTrack } from './track.js';
export const LEVELS = {
  starters: { id: 'starters', name: 'Starters', gates: 6, v: 20, slow: 12.5, read: 6.2, per: .03, gap: 300, steer: 9, drift: 0, stones: 2 },
  movers: { id: 'movers', name: 'Movers', gates: 7, v: 23, slow: 14, read: 6.2, per: .05, gap: 315, steer: 10, drift: .12, stones: 3 },
  flyers: { id: 'flyers', name: 'Flyers', gates: 8, v: 26, slow: 15.5, read: 6, per: .058, gap: 335, steer: 11, drift: .22, stones: 4 }
};
export const PLACES = ['park', 'wood', 'sea', 'snow'];
const FIRST = 250, RETRY = 135, MAXREAD = 13;
export const lengthOf = L => FIRST + (L.gates - 1) * L.gap + RETRY + 170;
export const laneOf = x => x < -2.1 ? 0 : x > 2.1 ? 2 : 1;
/* seconds to read a question before its gate: longer for longer questions, more when the child wants more time */
export const readTime = (L, q, ease = 1) => Math.min(MAXREAD, (L.read + L.per * ((q.p || '').length + q.o.reduce((n, o) => n + (o.pic ? 4 : o.t.length), 0)) + (q.say ? .8 : 0)) * ease);

/* where the stars and the gentle obstacles are: the same seed gives the same road to everybody in a class race */
export function layout(L, seed) {
  const r = rng(seed ^ 0x51ab), stars = [], stones = [], gates = []; for (let i = 0; i < L.gates; i++) gates.push(FIRST + i * L.gap);
  const spans = [[45, FIRST - 105]]; gates.forEach((g, i) => spans.push([g + 30, (gates[i + 1] || g + L.gap) - 112])); spans[spans.length - 1][1] = lengthOf(L) - 30;
  spans.forEach(([a, b], k) => {
    let s = a, lane = r() * 3 | 0; const rows = [];
    while (s < b - 30) {
      const kind = r() * 3 | 0, n = 5 + (r() * 3 | 0), to = clamp(lane + (r() < .5 ? -1 : 1), 0, 2);
      for (let i = 0; i < n && s < b; i++, s += 6.5) { const t = i / (n - 1), u = kind === 0 ? LANES[lane] : kind === 1 ? LANES[lane] + (LANES[to] - LANES[lane]) * t : LANES[lane] + Math.sin(t * Math.PI) * (LANES[to] - LANES[lane]); stars.push({ s, u, big: 0 }); rows.push([s, u]); }
      if (kind) lane = kind === 1 ? to : lane; s += 22 + r() * 14;
    }
    if (k % 2 === 1 && rows.length) { const q = rows[rows.length - 1]; stars.push({ s: q[0] + 9, u: q[1], big: 1 }); }
    let tries = 0, made = 0; while (made < L.stones && tries++ < 60) { const p = a + 12 + r() * (b - a - 20), u = LANES[r() * 3 | 0] + (r() - .5) * 1.4; if (p < 80 || rows.some(q => Math.abs(q[0] - p) < 9 && Math.abs(q[1] - u) < 3.2) || stones.some(q => Math.abs(q.s - p) < 26)) continue; stones.push({ s: p, u, kind: r() * 2 | 0, turn: r() * 6.28 }); made++; }
  });
  stars.sort((p, q) => p.s - q.s); stones.sort((p, q) => p.s - q.s); return { gates, stars, stones };
}

export class Race {
  /* o: { level, place, seed, qs, ease, rivals: 3 | 0 } */
  constructor(o) {
    this.L = LEVELS[o.level]; this.place = o.place; this.seed = o.seed >>> 0; this.qs = o.qs; this.ease = o.ease || 1; this.length = lengthOf(this.L); this.track = makeTrack(o.place, this.length); Object.assign(this, layout(this.L, this.seed));
    this.t = 0; this.phase = 'grid'; this.count = 3.6; this.got = new Uint8Array(this.stars.length); this.hit = new Uint8Array(this.stones.length); this.log = [];
    this.me = { s: 0, u: LANES[1], v: 0, w: 0, turbo: 0, wob: 0, off: 0, stars: 0, right: 0, second: 0, wrong: 0, streak: 0, best: 0, aim: null };
    this.next = 0; this.gate = null; this.open = false; this.lastGate = null;
    const r = rng(this.seed + 7); this.rivals = Array.from({ length: Array.isArray(o.rivals) ? o.rivals.length : o.rivals == null ? 3 : o.rivals }, (_, i) => ({ i, s: 0, u: [LANES[0], LANES[2], LANES[0]][i % 3], v: 0, lane: i % 3, a: r() * 6.28, f: .16 + r() * .1, bias: [9, -2, -12][i % 3], done: 0, back: i > 1 ? 6 : 0 })); this.rivals.forEach(k => { k.s = -k.back; });
    if (o.field) { this.rivals = o.field.map(f => ({ ...f, net: 1, s: -(f.slot / 3 | 0) * 6, u: LANES[f.slot % 3], v: 0, w: 0, ts: null, tu: LANES[f.slot % 3], done: 0 })); this.me.s = -(o.slot / 3 | 0) * 6; this.me.u = LANES[o.slot % 3]; }   // a class: real players, their places come from their own phones
    this.setGate();
  }
  setGate(retry) {
    const i = retry ? this.lastGate.i : this.next; if (!retry && i >= this.gates.length) { this.gate = null; return; }
    const q = this.qs[i], s = retry ? this.lastGate.s + RETRY : this.gates[i], shut = retry ? this.lastGate.pick : -1; this.gate = { i, q, s, retry: !!retry, shut }; this.open = false; this.need = Math.min(readTime(this.L, q, this.ease) * this.L.slow + 6, retry ? RETRY - 14 : 1e9);
  }
  /* jump back into a race after a reload of a class phone */
  resume(o) { Object.assign(this.me, { stars: o.stars | 0, right: o.right | 0, second: o.second | 0, wrong: o.wrong | 0 }); this.next = clamp(o.next | 0, 0, this.gates.length); this.me.s = this.next ? this.gates[this.next - 1] + 4 : 0; this.stars.forEach((k, i) => { if (k.s < this.me.s) this.got[i] = 1; }); this.phase = 'race'; this.setGate(); }
  step(dt, inp = {}) {
    const E = [], m = this.me, L = this.L; this.t += dt;
    if (this.phase === 'grid') { const was = Math.ceil(this.count); this.count -= dt; const n = Math.ceil(this.count); if (this.count <= 0) { this.phase = 'race'; this.t = 0; E.push(['go']); } else if (n !== was && n <= 3) E.push(['count', n]); return E; }
    /* steering: arrows, keys, stick, or a tap on an answer that takes the kart to that lane */
    let x = clamp(inp.x || 0, -1, 1); if (x) m.aim = null; if (inp.lane != null) m.aim = inp.lane; let want = x * L.steer;
    if (m.aim != null) want = clamp((LANES[m.aim] - m.u) * 3.2, -L.steer, L.steer); else if (!x && this.open) want = clamp((LANES[laneOf(m.u)] - m.u) * 1.6, -3, 3);   // near a gate the kart settles in the middle of its lane
    m.w += (want - m.w) * Math.min(1, dt * 9); m.u += (m.w + (this.open ? 0 : this.track.curve(m.s) * m.v * m.v * L.drift * -1)) * dt; const lim = HALF + 1.1; if (Math.abs(m.u) > lim) { m.u = clamp(m.u, -lim, lim); m.w = 0; }
    const off = Math.abs(m.u) > HALF - .4 ? 1 : 0; if (off && !m.off) E.push(['off']); m.off = off;
    /* speed */
    m.turbo = Math.max(0, m.turbo - dt); m.wob = Math.max(0, m.wob - dt); const base = this.open ? L.slow : L.v, top = base * (m.turbo > 0 && !this.open ? 1.5 : 1) * (m.wob > 0 ? .55 : 1) * (off ? .72 : 1) * (this.phase === 'done' ? .45 : 1) * (inp.pace || 1);
    m.v += (top - m.v) * Math.min(1, dt * (top > m.v ? 1.5 : 2.6)); const from = m.s; m.s += m.v * dt;
    /* stars and obstacles */
    for (let i = 0; i < this.stars.length; i++) { const k = this.stars[i]; if (k.s > m.s + 2) break; if (!this.got[i] && k.s > from - 2 && Math.abs(k.u - m.u) < (k.big ? 2.5 : 2)) { this.got[i] = 1; if (this.phase !== 'done') { m.stars += k.big ? 3 : 1; E.push(['star', i, k.big]); } } }
    if (!this.open) for (let i = 0; i < this.stones.length; i++) { const k = this.stones[i]; if (k.s > m.s + 2) break; if (!this.hit[i] && k.s > from - 1 && k.s < m.s + 1.3 && Math.abs(k.u - m.u) < 1.7) { this.hit[i] = 1; if (m.turbo <= 0) { m.wob = .8; E.push(['bump', i]); } else E.push(['skip', i]); } }
    /* checkpoints */
    const g = this.gate;
    if (g && !this.open && g.s - m.s <= this.need && (!g.retry || m.s > this.lastGate.s + 14)) { this.open = true; m.turbo = 0; this.askedAt = this.t; E.push(['ask', g]); }
    if (g && m.s >= g.s) {
      let lane = laneOf(m.u); if (lane === g.shut) lane = m.u < 0 ? (g.shut === 0 ? 1 : 0) : (g.shut === 2 ? 1 : 2); if (lane === g.shut) lane = [0, 1, 2].find(k => k !== g.shut);
      const ok = lane === g.q.a; this.open = false; m.aim = null; this.lastGate = { ...g, pick: lane, ok };
      this.log.push({ i: g.i, id: g.q.id, ok, retry: g.retry, lane, sec: Math.round((this.t - this.askedAt) * 10) / 10 });
      if (ok) { if (g.retry) m.second++; else { m.right++; m.streak++; m.best = Math.max(m.best, m.streak); } const gain = g.retry ? 2 : 3 + (m.streak >= 3 ? 1 : 0); m.stars += gain; m.turbo = g.retry ? 1.8 : m.streak >= 3 ? 3.4 : 2.6; E.push(['right', this.lastGate, gain]); this.next++; this.setGate(); }
      else { m.streak = 0; if (g.retry) { E.push(['wrong', this.lastGate, false]); this.next++; this.setGate(); } else { m.wrong++; m.wob = .5; E.push(['wrong', this.lastGate, true]); this.setGate(true); } }
    }
    /* friends on the road: they stay near, so it is always a race, and a child who answers well is usually in front */
    const lead = this.next ? (m.right + m.second * .4) / this.next : .5;
    this.rivals.forEach(k => { if (k.net) { if (k.ts == null) return; k.ts += k.tv * dt; const p = k.u; k.v += (k.tv - k.v) * Math.min(1, dt * 3); k.s += k.v * dt + (k.ts - k.s) * Math.min(1, dt * 3); k.u += (k.tu - k.u) * Math.min(1, dt * 4); k.w = (k.u - p) / Math.max(dt, .001); return; }
      const gap = k.bias + 13 * Math.sin(this.t * k.f + k.a) + 9 - lead * 22, ahead = m.s + gap - k.s, near = this.phase === 'done' ? L.v * .9 : m.v; const v = clamp(near + clamp(ahead * .45, -7, 6.5), 3, L.v * 1.45); k.v += (v - k.v) * Math.min(1, dt * 1.6); k.s += k.v * dt; if ((this.t * .23 + k.a) % 1 < dt * .23) k.lane = (k.lane + (Math.sin(k.a + this.t) > 0 ? 1 : 2)) % 3; let to = LANES[k.lane]; if (Math.abs(k.s - m.s) < 6 && Math.abs(to - m.u) < 2.6) to = m.u > 0 ? LANES[0] : LANES[2]; k.w = clamp((to - k.u) * 1.1, -4, 4); k.u += k.w * dt; if (!k.done && k.s >= this.length) k.done = this.t; });
    if (this.phase === 'race' && m.s >= this.length) { this.phase = 'done'; this.time = this.t; m.turbo = 0; E.push(['finish', this.rank()]); }
    return E;
  }
  /* a place that came over the network */
  heard(k, s, u) { const now = this.t; if (k.ts == null) { k.s = s; k.ts = s; k.tv = 0; } else { const d = Math.max(.15, now - k.at); k.tv = clamp((s - k.last) / d, 0, 45); k.ts = s; } k.last = s; k.at = now; k.tu = u; }
  rank() { return 1 + this.rivals.filter(k => k.done ? !this.time || k.done < this.time : k.s > this.me.s).length; }
  summary() { const m = this.me; return { stars: m.stars, right: m.right, second: m.second, asked: this.qs.length, best: m.best, time: Math.round(this.time || this.t), log: this.log }; }
}
/* a driver for the class demo and the tests: skill 0…1 is how often it knows the answer */
export function robot(skill, seed) {
  const r = rng(seed); let g = null, lane = 1; return R => { if (R.open) { if (g !== R.gate) { g = R.gate; const a = R.gate.q.a, L = [0, 1, 2].filter(k => k !== R.gate.shut && k !== a); lane = r() < skill + (R.gate.retry ? .3 : 0) ? a : L[r() * L.length | 0]; } return { x: clamp((LANES[lane] - R.me.u) * .8, -1, 1) }; }
    let to = R.me.u; const st = R.stars.find((k, i) => !R.got[i] && k.s > R.me.s + 3 && k.s < R.me.s + 30); if (st) to = st.u; const bad = R.stones.find((k, i) => !R.hit[i] && k.s > R.me.s && k.s < R.me.s + 18 && Math.abs(k.u - to) < 2.2); if (bad) to = bad.u > 0 ? bad.u - 3.6 : bad.u + 3.6; return { x: clamp((to - R.me.u) * .7, -1, 1) }; };
}
