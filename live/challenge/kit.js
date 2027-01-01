/* IF Live challenges · small helpers shared by the screens: requests, sound, the connection to a running match. */
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const nth = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
export const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export const COLORS = ['#e2483d', '#2f7de1', '#f0b429', '#24a366', '#8b5cf6', '#f2762e', '#12a5b8', '#e85a9b'], CAR_NAMES = ['Red', 'Blue', 'Yellow', 'Green', 'Violet', 'Orange', 'Teal', 'Pink'];
export const LETTERS = ['A', 'B', 'C', 'D'];
export const q = new URLSearchParams(location.search);
let token = null; export const signIn = t => { token = t; };
/* ?lag=300 on a test version makes this phone's line slower, for trying it out */
const lag = Math.min(2000, +q.get('lag') || 0), wait = ms => new Promise(r => setTimeout(r, ms));
export async function api(path, body) {
  if (lag) await wait(lag / 2 * (0.6 + Math.random() * 0.8));
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000); let r, d;
  try { r = await fetch('/api/challenge/' + path, { method: body ? 'POST' : 'GET', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { 'X-IF-Demo': token } : {}) }, body: body && JSON.stringify(body), signal: stop.signal, cache: 'no-store' }); d = await r.json(); }
  catch { throw Object.assign(new Error('line'), { code: 'line' }); } finally { clearTimeout(t); }
  if (lag) await wait(lag / 2 * (0.6 + Math.random() * 0.8));
  if (!r.ok) throw Object.assign(new Error(d.error), { code: d.error, status: r.status }); return d;
}
export const ls = { get: k => { try { return JSON.parse(localStorage.getItem('ifc.' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('ifc.' + k, JSON.stringify(v)); } catch { } } };

/* sounds made by code, no files */
let ac = null; export const sound = { on: ls.get('sound') !== false };
export function beep(kind) {
  if (!sound.on) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { return; }
  const S = { star: [[1180, 0, .07], [1570, .06, .1]], cone: [[150, 0, .16, 'sawtooth'], [90, .08, .18, 'sawtooth']], pad: [[420, 0, .1], [640, .07, .14]], ok: [[660, 0, .09], [880, .08, .09], [1320, .16, .18]], no: [[260, 0, .14, 'triangle'], [200, .12, .2, 'triangle']], turbo: [[180, 0, .5, 'sawtooth', 720]], tick: [[620, 0, .1]], go: [[1240, 0, .4]], win: [[523, 0, .14], [659, .13, .14], [784, .26, .14], [1046, .39, .4]], ask: [[740, 0, .08], [988, .08, .12]], invite: [[784, 0, .14], [1046, .14, .24]] }[kind] || [];
  for (const [f, at, len, type = 'sine', to] of S) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(type === 'sawtooth' ? .05 : .11, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
}

/* The connection to a match that is being played. Sends this phone's inputs until the server confirms them, keeps the server's clock, reports the line. */
export class Link {
  constructor(id, every, on) { this.id = id; this.every = every; this.on = on; this.sid = Math.random().toString(36).slice(2, 14); this.hello = true; this.off = null; this.best = 1e9; this.bad = 0; this.rtt = 0; this.dead = false; this.body = () => ({}); this.loop(); }
  now() { return Date.now() + (this.off || 0); }
  clock(server, t0, t1) { const r = t1 - t0; this.rtt = this.rtt ? this.rtt * .7 + r * .3 : r; if (r < this.best * 1.15 + 5 || this.off == null) { this.best = Math.min(this.best, r); const o = server - (t0 + t1) / 2; this.off = this.off == null || Math.abs(o - this.off) > 400 ? o : this.off + (o - this.off) * .3; } this.best += 2; }
  /* the next heartbeat at once (an answer should not wait) */
  soon() { if (this.wake) this.wake(); }
  stop() { this.dead = true; this.soon(); }
  async loop() {
    while (!this.dead) {
      const t0 = Date.now(); let r = null, err = null;
      try { r = await api('sync', { id: this.id, sid: this.sid, hello: this.hello || undefined, ...this.body() }); this.hello = false; this.bad = 0; this.clock(r.now, t0, Date.now()); } catch (e) { err = e; if (e.code === 'line' || e.code === 'busy' || e.code === 'server') this.bad = this.bad || t0; }
      if (this.dead) return; this.on(r, err); if (err && !this.bad) return;
      await new Promise(ok => { this.wake = ok; setTimeout(ok, Math.max(err ? 600 : 60, this.every - (Date.now() - t0))); }); this.wake = null;
    }
  }
}
