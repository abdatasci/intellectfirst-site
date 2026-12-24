/* IF World · sounds are synthesised in the browser: engine, tyres, wind, rain, cues. No services. */
import { cap } from './mission.js';

export class Sound {
  constructor() { this.vol = 0.7; }
  start() {
    if (this.c) { this.c.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(), out = this.out = c.createGain(); out.gain.value = this.vol; const lim = c.createDynamicsCompressor(); out.connect(lim); lim.connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + 0.03 * w) / 1.03; d[i] = w * 0.5 + b * 4; } this.noise = n;
    const loop = (type, f, q) => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(out); s.start(); return { g: g.gain, f: fl.frequency }; };
    this.wind = loop('lowpass', 420, 0.4); this.tyre = loop('bandpass', 950, 1.1); this.rain = loop('highpass', 2600, 0.3); this.air = loop('lowpass', 190, 0.5);
    const g = c.createGain(), f = c.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 1.4; f.connect(g); g.connect(out); this.osc = [[1, 'sawtooth', 0.42], [0.5, 'triangle', 0.8], [2.01, 'sawtooth', 0.11]].map(([m, t, a]) => { const o = c.createOscillator(), q = c.createGain(); o.type = t; q.gain.value = a; o.connect(q); q.connect(f); o.start(); return { m, f: o.frequency }; }); this.eng = { g: g.gain, f: f.frequency };
  }
  volume(v) { this.vol = v; if (this.c) this.out.gain.setTargetAtTime(v * (this.duck ? 0.35 : 1), this.c.currentTime, 0.12); }
  hush(on) { this.duck = on; this.volume(this.vol); }
  drive(s, input, slip, rain, running) {
    if (!this.c) return; const t = this.c.currentTime, k = 0.06, v = Math.abs(s.speed), gear = v < 5 ? v / 5 : v < 11 ? 0.45 + (v - 5) / 11 : 0.5 + (v - 11) / 24, rpm = 46 + gear * 92 + input.throttle * 12;
    this.osc.forEach(o => o.f.setTargetAtTime(rpm * o.m, t, k)); this.eng.f.setTargetAtTime(320 + gear * 900 + input.throttle * 500, t, k); this.eng.g.setTargetAtTime(running ? 0.045 + input.throttle * 0.05 + gear * 0.03 : 0, t, 0.1);
    this.wind.g.setTargetAtTime(running ? Math.min(0.12, v * v * 0.00026) : 0, t, 0.1); this.tyre.g.setTargetAtTime(running && slip ? 0.09 : 0, t, 0.05); this.rain.g.setTargetAtTime(rain * 0.05, t, 0.8); this.air.g.setTargetAtTime(0.05, t, 1);
  }
  tone(f, t0, len, type = 'sine', g = 0.2) { const c = this.c; if (!c) return; const o = c.createOscillator(), q = c.createGain(), t = c.currentTime + t0; o.type = type; o.frequency.value = f; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(g, t + 0.012); q.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(q); q.connect(this.out); o.start(t); o.stop(t + len + 0.05); }
  hit(v) { if (!this.c) return; const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.noise; f.type = 'lowpass'; f.frequency.value = 240 + v * 60; g.gain.setValueAtTime(Math.min(0.6, 0.08 + v * 0.04), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28); s.connect(f); f.connect(g); g.connect(this.out); s.start(t, Math.random()); s.stop(t + 0.3); }
  cue(k) { const T = (...a) => this.tone(...a); if (k === 'good') { T(659, 0, 0.5, 'sine', 0.16); T(988, 0.09, 0.7, 'sine', 0.15); } if (k === 'take') { T(784, 0, 0.3, 'triangle', 0.18); T(1175, 0.07, 0.45, 'triangle', 0.15); } if (k === 'star') { T(1319, 0, 0.35, 'sine', 0.12); T(1760, 0.06, 0.5, 'sine', 0.1); } if (k === 'wrong') { T(311, 0, 0.28, 'triangle', 0.16); T(262, 0.14, 0.42, 'triangle', 0.15); } if (k === 'click') T(520, 0, 0.09, 'triangle', 0.1); if (k === 'chime') { T(554, 0, 1.3, 'sine', 0.18); T(440, 0.42, 1.3, 'sine', 0.18); T(659, 0.84, 1.7, 'sine', 0.17); } if (k === 'done') [523, 659, 784, 1047].forEach((f, i) => T(f, i * 0.12, 0.9, 'sine', 0.15)); }
}
/* Speech: recordings of people-like voices, made once and saved as MP3 files beside the page. voice/index.json lists them:
   { "lines": { "who|words": ["file.mp3", first byte, end byte] } }, several lines to a file. The browser's own computer voice is never used. When a recording is missing,
   say() answers false and the game shows the words instead. Playing a file is free and calls no voice service. */
const SILENT = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
export class Voice {
  constructor(at = 'voice/') {
    this.at = at; this.vol = 1; this.speed = 1; this.id = 0; this.lines = {}; this.clips = new Map(); this.packs = new Map(); this.el = new Audio(); this.el.preload = 'auto';
    this.loaded = fetch(at + 'index.json').then(r => (r.ok ? r.json() : null)).catch(() => null).then(j => { this.lines = (j && j.lines) || {}; });
  }
  get ready() { for (const k in this.lines) return !!k; return false; }
  file(who, text) { return this.lines[who + '|' + cap(text)]; }
  /* Phones only allow sound that began with a tap, so the first tap starts the one player that every line uses. */
  unlock() { if (this.open) return; this.open = true; this.el.src = SILENT; const p = this.el.play(); if (p) p.catch(() => { if (!this.busy) this.open = false; }); }
  pack(f) { let c = this.packs.get(f); if (!c) { c = fetch(this.at + f).then(r => { if (!r.ok) throw new Error(f); return r.blob(); }); c.catch(() => this.packs.delete(f)); this.packs.set(f, c); } return c; }
  async clip([f, a, b]) { const k = f + a; if (!this.clips.has(k)) { const all = await this.pack(f); if (!this.clips.has(k)) this.clips.set(k, URL.createObjectURL(all.slice(a, b, 'audio/mpeg'))); } return this.clips.get(k); }
  /* fetch the recordings of a mission before they are needed, two files at a time, in the order they are used */
  warm(list) { const todo = [...new Set(list.map(([w, t]) => this.file(w, t)).filter(Boolean).map(l => l[0]))], go = () => { const f = todo.shift(); if (f) this.pack(f).catch(() => {}).then(go); }; go(); go(); }
  /* resolves true when the recording has played, false when there is none or it could not play, null when another line took over */
  async say(who, text, rate = 1) {
    const id = ++this.id, el = this.el, f = this.file(who, text); el.pause(); this.busy = false; if (!f || !this.vol) return false;
    this.busy = true; let url = null; try { url = await Promise.race([this.clip(f), new Promise(r => setTimeout(r, 5000))]); } catch (e) { /* shown as text */ }
    if (this.id !== id) return null; if (!url) { this.busy = false; return false; }
    return new Promise(res => {
      let t = 0; const end = v => { clearTimeout(t); el.onended = el.onerror = el.onplaying = null; if (this.id === id) this.busy = false; res(this.id === id ? v : null); }; this.cut = () => end(null);
      el.onended = () => end(true); el.onerror = () => end(false); el.onplaying = () => { clearTimeout(t); t = setTimeout(() => end(true), ((el.duration || 20) / el.playbackRate + 3) * 1000); };
      el.src = url; el.muted = false; el.volume = this.vol; el.preservesPitch = el.webkitPreservesPitch = true; el.defaultPlaybackRate = el.playbackRate = rate * this.speed; const p = el.play(); if (p) p.catch(() => end(false));
    });
  }
  stop() { this.id++; this.busy = false; this.el.pause(); if (this.cut) { const c = this.cut; this.cut = null; c(); } }
}
