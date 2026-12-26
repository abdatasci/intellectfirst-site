/* IF Heist · made-up players for the tests and for the teacher's trial (?demo=8). They walk real ways and use the same messages as a phone. Only the host's device can run them, because they look the answers up. */
import { way, step, PEOPLE, FINDS, DOORS, ROUTES, STONES, PLINTHS, EVIDENCE, homeAt, adaAt, RUN, CARRY } from './map.js';
import { crewOf, rolesOf, moved } from './rules.js';
import { text } from './content.js';
export const NAMES = ['Maya', 'Alex', 'Olivia', 'Noah', 'Aisha', 'Leo', 'Sofia', 'Daniel'];
export class Bot {
  constructor(seat, o = {}) { this.seat = seat; this.o = { slow: 1, wrong: 0, route: null, notes: true, ...o }; this.path = null; this.rest = 0; this.rnd = o.rnd || Math.random; this.log = []; }
  goal(G, p, c) {
    const m = crewOf(G, c), n = m.indexOf(p), r = rolesOf(G, p), route = this.o.route || ROUTES[c.id % 3], R = c.R[route], d = DOORS.find(q => q.id === route), t = text(G.lv), wait = (x, z) => ({ x: x + (n % 2 ? 1.6 : -1.6), z: z + (n > 1 ? 1.6 : 0), near: 1.5 }), inside = !!c.doors[route], HOME = homeAt(moved(c));
    if (c.done) return wait(HOME.x, HOME.z - 2); if (c.held >= 0) return p.seat === c.held && m.every(q => !q.on || Math.hypot(q.x - HOME.x, q.z - HOME.z) < 9) ? { ...adaAt(true), use: 'ada', near: 2 } : wait(HOME.x, HOME.z - 1);
    if (c.drop) return r.has('keep') ? { ...c.drop, use: 'drop' } : wait(c.drop.x, c.drop.z);
    if (this.o.notes && r.has('obs') && c.ev.length < 2 && R.talk > 0 && !inside) { const e = EVIDENCE[{ garden: [0, 1], clock: [2, 5], canal: [3, 4] }[route][c.ev.length]]; if (!c.ev.includes(e.id)) return { ...e, use: 'ev:' + e.id, near: 1.8 }; }
    if (!inside) { if (R.talk < 2) return n === R.talk % m.length ? { ...PEOPLE[route], use: route, near: 2.2 } : wait(PEOPLE[route].x + 3, PEOPLE[route].z + 1);
      if (!R.key) { const f = FINDS.find(q => q.id === R.find); return r.has('nav') ? { ...f, use: 'find:' + f.id, near: 2 } : wait(d.x + (route === 'garden' ? -2 : route === 'canal' ? 2 : 0), d.z + (route === 'clock' ? 5 : 0)); }
      if (r.has('keep')) { const w = R.words.findIndex((x, i) => x === t.stones[route][0][R.put.length] && !R.put.includes(i)); return { ...STONES[route][w], use: 'stone:' + route + ':' + w, near: 1.4 }; } return wait(d.x + (route === 'garden' ? -2 : route === 'canal' ? 2 : 0), d.z + (route === 'clock' ? 5 : 0)); }
    if (!c.guide) return n === m.length - 1 ? { ...PEOPLE.guide, use: 'guide', near: 2.2 } : wait(-4, -47); const a = PLINTHS[c.art]; return r.has('keep') ? { ...a, use: 'art:' + a.i, near: 2.4 } : wait(-4, -47);
  }
  /* → the messages this player sends in this step of dt seconds */
  think(G, dt) {
    const p = G.players[this.seat], c = p && G.crews[p.crew]; if (!c || G.ph !== 'play' || !G.run) return []; if (!this.at || Math.hypot(this.at.x - p.x, this.at.z - p.z) > 6) this.at = { x: p.x, z: p.z }; this.rest -= dt;
    if (p.card) { if (this.rest > 0 || G.el < (p.card.wait || 0)) return []; this.rest = 1.2 * this.o.slow; const bad = this.rnd() < this.o.wrong && p.card.out.length < 2, left = p.card.order.map((v, i) => [v, i]).filter(([v]) => (bad ? v : !v) && !p.card.out.includes(v)); return [{ k: 'ans', i: left[0][1] }]; }
    const g = this.goal(G, p, c), key = g.x.toFixed(1) + ',' + g.z.toFixed(1) + Object.keys(c.doors).length; if (key !== this.key) { this.key = key; this.path = way(this.at, g, c.doors, g.near || 1.8); this.i = 1; this.went = 0; }
    if (!this.path) { this.key = null; return []; } const v = (c.held === p.seat ? CARRY : RUN) * dt; let left = v, r = p.r, moved = false;
    while (left > 0 && this.i < this.path.length) { const q = this.path[this.i], dx = q.x - this.at.x, dz = q.z - this.at.z, d = Math.hypot(dx, dz); if (d < .05) { this.i++; continue; } const s = Math.min(left, d), n = step(this.at, dx / d * s, dz / d * s, c.doors); if (Math.hypot(n.x - this.at.x, n.z - this.at.z) < s * .2) { this.i++; left -= s; continue; } r = Math.atan2(dx, dz); this.at = n; left -= s; this.went += s; moved = true; if (s === d) this.i++; }
    const out = []; this.sent = (this.sent || 0) + dt; if (moved && this.sent > .25) { this.sent = 0; out.push({ k: 'mv', x: this.at.x, z: this.at.z, r }); }
    if (!moved && this.i >= this.path.length) { if (g.use && this.rest <= 0) { this.rest = .8 * this.o.slow; if (this.went) this.log.push([g.use, this.went, G.el]); this.went = 0; out.push({ k: 'use', id: g.use, x: this.at.x, z: this.at.z, r }); } else out.push({ k: 'mv', x: this.at.x, z: this.at.z, r }); } return out;
  }
}
