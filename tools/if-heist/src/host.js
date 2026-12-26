/* IF Heist · the game keeper: it runs on the teacher's device (or on the phone of somebody who plays alone), checks every message and tells each player what they may know. */
import { create, join, start, tick, input, pub, view, spots, MAX } from './rules.js';
import { lock, tag } from './net.js';
import { Bot, NAMES } from './bot.js';
export class Keeper {
  constructor(bus, o = {}) { this.bus = bus; this.o = o; this.G = o.game || create(o.lv, o.min, (Math.random() * 1e9) | 0); this.keys = o.keys || {}; this.tags = {}; this.sent = {}; this.box = {}; this.bots = []; this.last = Date.now(); this.on = o.on || (() => {}); this.refused = 0; bus.sub('p', (n, d, from) => this.hear(n, d, from)); this.timer = setInterval(() => this.beat(), 100); this.pubAt = 0; this.posAt = 0; this.saveAt = 0; }
  hear(n, d, from) {
    if (!d || typeof d !== 'object') return; const pid = this.o.open || !from || /^host-/.test(from) ? String(d.pid || '') : from, now = Date.now(); if (!/^p-[a-z0-9]{4,16}$/.test(pid) || typeof d.s !== 'string') return;
    if (this.keys[pid] && this.keys[pid] !== d.s) { this.refused++; return; }   // somebody else's place
    if (n === 'hi') { const was = this.G.players.length; if (!/^[A-Za-z0-9+/]{22}==$/.test(d.s)) return; const p = join(this.G, pid, d.name, now); if (!p) { this.bus.pub('h', 'full', { h: d.h }); return; } this.keys[pid] = d.s; if (d.uid) p.uid = String(d.uid).slice(0, 60); this.sent[p.seat] = ''; this.dirty = true; if (this.G.players.length > was) this.on('join', p); return; }
    const p = this.G.players.find(q => q.pid === pid); if (!p || !this.keys[pid]) return; if (n === 'hb') { p.seen = now; return; } if (n === 'in') this.act(p, d, now);
  }
  act(p, m, now) { const e = input(this.G, p, m, now); if (e.length) this.post(e); if (m.k !== 'mv') this.dirty = true; }
  /* put what happened into the box of everyone who should hear it */
  post(E) { for (const e of E) { const { to, ...x } = e; for (const p of this.G.players) if (to === 'all' || to === p.seat || to === 'c' + p.crew) (this.box[p.seat] = this.box[p.seat] || []).push(x); this.on(e.k, e); } this.dirty = true; }
  beat() {
    const now = Date.now(), ms = Math.min(1500, now - this.last), G = this.G; this.last = now; for (const b of this.bots) { G.players[b.seat].seen = now; for (const m of b.think(G, ms / 1000)) this.act(G.players[b.seat], m, now); }
    const e = tick(G, ms, now); if (e.length) this.post(e); const many = G.players.length > 8; if (G.ph === 'play' && now - this.posAt > (many ? 480 : 320)) { this.posAt = now; this.bus.pub('h', 'pos', { e: Math.round(G.el), r: G.run ? 1 : 0, k: spots(G) }); }
    if ((this.dirty && now - this.pubAt > 250) || now - this.pubAt > 3000) { this.pubAt = now; this.dirty = false; this.bus.pub('h', 'pub', pub(G)); this.send(); } if (now - this.saveAt > 1000) { this.saveAt = now; this.on('save'); }
  }
  async send() {
    if (this.busy) { this.dirty = true; return; } this.busy = true; try { const out = []; for (const p of this.G.players) { const k = this.keys[p.pid]; if (!k) continue; const v = view(this.G, p), { x, z, r, card, ...rest } = v, sig = JSON.stringify([rest, card && { ...card, wait: 0 }]), ev = this.box[p.seat]; if (sig === this.sent[p.seat] && !ev) continue; const first = !this.sent[p.seat]; this.sent[p.seat] = sig; this.box[p.seat] = null; void x; void z; void r; this.tags[p.pid] = this.tags[p.pid] || await tag(p.pid); out.push([this.tags[p.pid], await lock(k, { v, e: ev || [], first })]); } if (out.length) this.bus.pub('h', 'me', out); } finally { this.busy = false; }
  }
  begin() { start(this.G); this.dirty = true; for (const s in this.sent) this.sent[s] = ''; this.on('start'); }
  demo(n) { const G = this.G; for (let i = 0; i < Math.min(n, MAX); i++) { const p = join(G, 'p-demo' + String.fromCharCode(97 + i), NAMES[i % 8], Date.now()); if (p) this.bots.push(new Bot(p.seat, { slow: 3.2, wrong: .25 })); } this.dirty = true; }
  pause(on) { this.G.run = !on; this.dirty = true; } more(min) { this.G.len += min * 60000; this.dirty = true; } end() { this.G.len = this.G.el; if (!this.G.run) this.G.run = true; this.beat(); }
  stop() { clearInterval(this.timer); this.bus.close(); }
}
