/* IF World · sounds are synthesised in the browser: engine, tyres, wind, rain, cues. No audio files, no services.
   Speech uses only voices installed on the device; when there are none, the game shows the text instead. */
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
const FEMALE = /female|samantha|kate|serena|karen|moira|tessa|fiona|martha|hazel|susan|libby|sonia|zira|jenny|aria|catherine|stephanie|victoria|allison|ava|nicky|google uk english female/i, MALE = /\bmale|daniel|arthur|oliver|george|ryan|thomas|alex|fred|david|mark|guy|rishi|gordon|aaron|google uk english male/i;
export class Voice {
  constructor() { this.vol = 1; this.speed = 1; this.id = 0; this.ss = window.speechSynthesis; this.dead = !this.ss || !window.SpeechSynthesisUtterance; if (this.ss) { const f = () => { this.list = this.ss.getVoices().filter(v => /^en/i.test(v.lang) && v.localService); }; f(); try { this.ss.addEventListener('voiceschanged', f); } catch (e) {} } }
  get ready() { if (this.dead) return false; if (!this.list || !this.list.length) this.list = this.ss.getVoices().filter(v => /^en/i.test(v.lang) && v.localService); return this.list.length > 0; }
  pick(v) { const L = this.list, r = q => (/en[-_]GB/i.test(q.lang) ? 3 : /en[-_](IE|AU|ZA|NZ|IN)/i.test(q.lang) ? 1.5 : 1) + (v.female === true ? (FEMALE.test(q.name) ? 3 : MALE.test(q.name) ? -2 : 0) : (MALE.test(q.name) && !FEMALE.test(q.name) ? 3 : FEMALE.test(q.name) ? -2 : 0)) + (/enhanced|premium|natural/i.test(q.name) ? 1 : 0); return L.slice().sort((a, b) => r(b) - r(a))[0]; }
  /* resolves true when spoken, false when it could not be */
  say(text, v = {}, rate = 1) {
    const id = ++this.id; if (this.ss) this.ss.cancel(); if (!this.ready || !this.vol) return Promise.resolve(false);
    return new Promise(res => {
      const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text]; let i = 0, began = false; const end = ok => { if (this.id === id) this.busy = false; res(ok && this.id === id ? true : ok ? null : false); };
      const next = () => { if (this.id !== id) return end(true); if (i >= parts.length) return end(true); const u = new SpeechSynthesisUtterance(parts[i++].trim()); u.voice = this.pick(v); u.lang = u.voice.lang; u.pitch = v.pitch || 1; u.rate = (v.rate || 1) * rate * this.speed; u.volume = this.vol; this.u = u; u.onstart = () => { began = true; }; u.onend = next; u.onerror = () => end(began); this.ss.speak(u); };
      this.busy = true; next(); setTimeout(() => { if (!began && this.id === id) { this.dead = true; this.ss.cancel(); this.busy = false; res(false); } }, 2500);
    });
  }
  stop() { this.id++; this.busy = false; if (this.ss) this.ss.cancel(); }
}
