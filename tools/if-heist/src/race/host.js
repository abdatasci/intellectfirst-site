/* IF Heist: Escape Race · the race keeper: runs on the teacher's device, or on the phone of somebody who runs alone. */
import { create, join, start, tick, input, pub, spots, mine, MAX, NAMES } from './rules.js'; import { lock, tag } from '../net.js';
export class Host {
  constructor(bus, o = {}) { this.bus = bus; this.G = o.game || create(o.lv, o.len, 1 + Math.random() * 1e8 | 0); this.keys = o.keys || {}; this.open = o.open; this.on = o.on || (() => {}); this.last = Date.now(); this.refused = 0; bus.sub('p', (n, d, from) => this.hear(n, d, from)); this.timer = setInterval(() => this.beat(), 100); this.posAt = this.pubAt = this.saveAt = 0; }
  hear(n, d, from) {
    if (!d || typeof d !== 'object') return; const pid = this.open || !from || /^host-/.test(from) ? String(d.pid || '') : from, now = Date.now(); if (!/^p-[a-z0-9]{4,16}$/.test(pid) || typeof d.k !== 'string') return; if (this.keys[pid] && this.keys[pid] !== d.k) { this.refused++; return; }
    if (n === 'hi') { if (!/^[A-Za-z0-9+/]{22}==$/.test(d.k)) return; const was = this.G.players.length, p = join(this.G, pid, d.name, now); if (!p) { this.bus.pub('h', 'full', {}); return; } this.keys[pid] = d.k; if (d.uid) p.uid = String(d.uid).slice(0, 60); this.back(p, pid); this.dirty = true; if (this.G.players.length > was) this.on('join', p); return; }
    const p = this.G.players.find(q => q.pid === pid); if (!p || !this.keys[pid]) return; if (n === 'hb') p.seen = now; if (n === 'mv') { const was = p.n; for (const e of input(this.G, p, d, now)) this.on(e.k, p); if (p.n !== was || p.fin) this.dirty = true; }
  }
  /* a player who comes back gets the place, answers and points back, locked with the player's own key */
  async back(p, pid) { this.bus.pub('h', 'pub', pub(this.G)); if (this.G.ph !== 'lobby') this.where(); const m = mine(this.G, p); this.bus.pub('h', 'me', [await tag(pid), await lock(this.keys[pid], m)]); }
  beat() {
    const now = Date.now(), ms = Math.min(1500, now - this.last), G = this.G, was = G.ph; this.last = now; for (const e of tick(G, ms, now)) { this.on(e.k, G.players[e.s]); this.dirty = true; } if (was !== G.ph) this.dirty = true; if (G.ph === 'play' && now - this.posAt > (G.players.length > 8 ? 600 : 330)) { this.where(now); }
    if ((this.dirty && now - this.pubAt > 250) || now - this.pubAt > 3000) { this.pubAt = now; this.dirty = false; this.bus.pub('h', 'pub', pub(G)); } if (now - this.saveAt > 1000) { this.saveAt = now; this.on('save'); }
  }
  where(now = Date.now()) { const G = this.G; this.posAt = now; this.bus.pub('h', 'pos', { e: Math.round(G.el), r: G.run ? 1 : 0, k: spots(G) }); }
  begin() { start(this.G); this.dirty = true; } pause(on) { if (this.G.ph === 'play') { this.G.run = !on; this.dirty = true; } } more(m) { this.G.max += m * 60000; this.dirty = true; } end() { if (this.G.ph !== 'play') return; this.G.max = Math.max(1, this.G.el); this.G.run = true; this.beat(); }
  demo(n, o = {}) { for (let i = 0; i < Math.min(n, MAX); i++) { join(this.G, 'p-demo' + String.fromCharCode(97 + i), NAMES[i % 8], Date.now(), { skill: o.skill, read: o.read }); } this.dirty = true; }
  stop() { clearInterval(this.timer); this.bus.close(); }
}
