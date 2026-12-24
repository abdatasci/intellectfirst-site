/* IF Live · Race: the picture of the race on the teacher's screen. It only draws: names, scores, places and the clock come from
   live/host.js, through the same call as the older picture (live/race3d.js), which stays as the fallback.
     LIVE.RaceWorld.make({ calm, tier, onFail }) → { show(slot, list), stop(), calm(on), info() }                             */
import * as T from 'three';
import { LEN, LANES, HALF, M, at, point, zone, wrap, mix, clamp, step, curvature, rng } from './track.js';
import { world } from './world.js';
import { fleet, RAD } from './cars.js';
import { clock, calm as crowdCalm } from './crowd.js';

const GAP = 0.11, MAX = 64, CARS = 12, FULL = 41, SLOW = 24, V3 = T.Vector3;
/* light and air of each district: city at dusk, bright coast, green valley, cool mountains */
const AIR = [
  { top: '#2a3f7c', mid: '#f09a63', low: '#ffd9a0', sun: '#ffb070', k: 2.6, sky: '#8f9fd0', gnd: '#86705f', amb: 1.7, fog: '#d9a183', far: 1500, night: 1 },
  { top: '#2f7fd6', mid: '#a9d8ef', low: '#fdf0d6', sun: '#fff0cf', k: 3.5, sky: '#bfe0ff', gnd: '#b8a37c', amb: 1.15, fog: '#c7e0ea', far: 2300, night: 0.25 },
  { top: '#3a86d2', mid: '#bfe0f0', low: '#fff3cf', sun: '#ffeec2', k: 3.4, sky: '#c4e0ff', gnd: '#7f9156', amb: 1.1, fog: '#cfe0d8', far: 2100, night: 0.2 },
  { top: '#33599c', mid: '#b7cbe6', low: '#ffe3cf', sun: '#ffe2c4', k: 3.0, sky: '#b5cbf0', gnd: '#6f6a68', amb: 1.05, fog: '#b9c6da', far: 1900, night: 0.45 }];
const TIERS = { high: { dpr: 1.75, shadow: 2048, fine: true }, mid: { dpr: 1.15, shadow: 1024 }, low: { dpr: 0.85, shadow: 0, low: true } };

function make(o) {
  const tier = TIERS[o.tier] ? o.tier : 'mid', Q = TIERS[tier]; let dpr = Q.dpr, calm = !!o.calm, dead = false;
  const root = document.createElement('div'); root.className = 'rw'; const gl = new T.WebGLRenderer({ antialias: tier !== 'low', powerPreference: 'high-performance' }); gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = !!Q.shadow; gl.shadowMap.type = T.PCFShadowMap;
  root.appendChild(gl.domElement); const hud = document.createElement('div'); hud.className = 'rw-hud'; hud.innerHTML = '<div class="rw-shade"></div><div class="rw-tags"></div><ol class="rw-list"></ol><div class="rw-cap" hidden></div>'; root.appendChild(hud); const tags = hud.children[1], list = hud.children[2], capEl = hud.children[3];
  gl.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('context'); });

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(55, 1.8, 0.3, 4200), sun = new T.DirectionalLight('#fff', 3), hemi = new T.HemisphereLight('#fff', '#888', 1); scene.fog = new T.Fog('#ccd', 120, 1800); scene.add(sun, sun.target, hemi);
  if (Q.shadow) { sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); const c = sun.shadow.camera; c.left = c.bottom = -58; c.right = c.top = 58; c.near = 10; c.far = 420; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; }
  const SUN = new V3(-0.62, 0.42, 0.55).normalize();
  const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, s: { value: SUN }, sc: { value: new T.Color() }, t: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 a,b,c,s,sc; uniform float t; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ float v=0., k=.5; for(int i=0;i<5;i++){ v+=k*n(p); p=p*2.03+7.; k*=.5; } return v; }
      void main(){ vec3 q = normalize(d); float y = max(q.y, 0.), g = max(dot(q, s), 0.); vec3 col = mix(c, b, smoothstep(0., .13, y)); col = mix(col, a, smoothstep(.08, .62, y)); col += sc * (pow(g, 900.) * 9. + pow(g, 60.) * .55 + pow(g, 6.) * .16);
      vec2 u = q.xz / (q.y + .16) * 1.25 + vec2(t * .006, t * .002); float f = fb(u), k = smoothstep(.5, .78, f) * smoothstep(.02, .2, q.y); vec3 cl = mix(mix(b, vec3(1.), .45), mix(a, b, .5), smoothstep(.55, .95, f)); cl += sc * pow(g, 5.) * .3; col = mix(col, cl, k * .85); gl_FragColor = vec4(col, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const sky = new T.Mesh(new T.SphereGeometry(1, 32, 20), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  const C = k => AIR.map(a => new T.Color(a[k])), P = { top: C('top'), mid: C('mid'), low: C('low'), sun: C('sun'), sky: C('sky'), gnd: C('gnd'), fog: C('fog') }, blend = (t, L, z) => { t.setRGB(0, 0, 0); for (let i = 0; i < 4; i++) { t.r += L[i].r * z[i]; t.g += L[i].g * z[i]; t.b += L[i].b * z[i]; } return t; }, num = (k, z) => AIR.reduce((s, a, i) => s + a[k] * z[i], 0);
  const wd = world(Q); scene.add(wd.group);
  function air(z) { const u = skyMat.uniforms; blend(u.a.value, P.top, z); blend(u.b.value, P.mid, z); blend(u.c.value, P.low, z); blend(u.sc.value, P.sun, z); blend(sun.color, P.sun, z); blend(hemi.color, P.sky, z); blend(hemi.groundColor, P.gnd, z); blend(scene.fog.color, P.fog, z); sun.intensity = num('k', z); hemi.intensity = num('amb', z); scene.fog.far = num('far', z); wd.night(num('night', z)); }
  // reflections for paint, glass and water: a small picture of the sky, once
  { const pm = new T.PMREMGenerator(gl), s = new T.Scene(), dome = new T.Mesh(sky.geometry, skyMat); dome.frustumCulled = false; air([0.5, 0.5, 0, 0]); s.add(dome); const fl = new T.Mesh(new T.CircleGeometry(60, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#4b4a4c' })); fl.position.y = -1.4; s.add(fl); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, h = 5 + (i * 7 % 5) * 3, b = new T.Mesh(new T.BoxGeometry(7, h, 7), new T.MeshBasicMaterial({ color: i % 3 ? '#54586a' : '#ffcf95' })); b.position.set(Math.cos(a) * 30, h / 2 - 2, Math.sin(a) * 30); s.add(b); } scene.environment = pm.fromScene(s, 0.02, 0.1, 100).texture; scene.environmentIntensity = 0.55; pm.dispose(); }
  const cars = fleet(CARS, null, Q.fine); scene.add(cars.group);

  /* ---------- the race: who is where ---------- */
  let R = {}, ids = [], S = M.start - 30, speed = calm ? SLOW : FULL, leader = null, cap = '', said = '', raf = 0, last = 0, W = 0, H = 0, time = 0, cut = 1, frames = 0, seen = 0, cost = 0; const free = [];
  for (let i = CARS - 1; i >= 0; i--) { free.push(i); cars.hide(i); }
  function show(slot, L) {
    if (dead) return false; if (root.parentNode !== slot) { slot.appendChild(root); size(); } const on = {};
    L.slice(0, CARS).forEach((p, i) => { on[p.id] = 1; let c = R[p.id]; if (!c) { const k = free.pop(); c = R[p.id] = { id: p.id, slot: k, kind: k % 2, score: p.score, d: 0, v: 0, lat: 0, lv: 0, lane: -1, bump: 0, spin: 0, new: 1, wob: k * 1.7, tag: tag(), row: document.createElement('li') }; c.row.innerHTML = '<i></i><b></b><span></span><em></em>'; list.appendChild(c.row); ids.push(p.id); } if (p.score > c.score) c.bump = 1; c.score = p.score; c.name = p.name; c.color = p.color; c.rank = i; });
    ids = ids.filter(id => { if (on[id]) return true; const c = R[id]; cars.hide(c.slot); free.push(c.slot); c.tag.remove(); c.row.remove(); delete R[id]; return false; });
    ids.sort((a, b) => R[b].score - R[a].score || R[a].rank - R[b].rank); ids.forEach((id, i) => { const c = R[id], f = c.row.children; c.rank = i; c.row.style.order = i; c.row.className = i ? '' : 'one'; f[0].style.background = c.color; f[1].textContent = i + 1; f[2].textContent = c.name; f[3].textContent = c.score; const t = c.tag.children; t[0].textContent = i + 1; t[1].textContent = c.name; t[2].textContent = c.score; c.w = 0; c.tag.className = i ? 'rw-tag' : 'rw-tag one'; c.tag.style.borderColor = i ? c.color : ''; });
    targets(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } return true;
  }
  const tag = () => { const t = document.createElement('div'); t.className = 'rw-tag'; t.innerHTML = '<b></b><span></span><em></em>'; tags.appendChild(t); return t; };
  /* the gap between cars is the gap in points; cars that are level share the road without touching */
  function targets() {
    if (!ids.length) return; const top = R[ids[0]].score, low = R[ids[ids.length - 1]].score, k = Math.min(GAP, MAX / Math.max(1, top - low)), tail = LANES.map(() => -99); let prev = -2.6;
    ids.forEach((id, i) => { const c = R[id], want = Math.max((top - c.score) * k, prev + 2.6); let lane = c.lane, best = 1e9; if (lane < 0 || tail[lane] + 7.2 > want) { for (const q of [2, 1, 3, 0]) { const d = Math.max(want, tail[q] + 7.2) - want + Math.abs(q - (c.lane < 0 ? 1.5 : c.lane)) * 0.8; if (d < best) { best = d; lane = q; } } } c.lane = lane; c.goal = Math.max(want, tail[lane] + 7.2); tail[lane] = c.goal; prev = want; if (c.new) { c.d = c.goal; c.lat = LANES[lane]; c.new = 0; } });
  }
  function drive(dt) {
    speed += ((calm ? SLOW : FULL) * (1 - 0.16 * clamp(Math.abs(curvature(S + 20)) * 60)) - speed) * Math.min(1, dt * 0.5); S = wrap(S + speed * dt);
    for (const id of ids) { const c = R[id]; c.bump = Math.max(0, c.bump - dt * 0.55); const w = 1.15; c.v += ((c.goal - c.d) * w * w - 2 * w * c.v) * dt; c.v = clamp(c.v, -15, 11); c.d += c.v * dt; }
    for (const id of ids) { const c = R[id]; let to = LANES[c.lane] + (calm ? 0.12 : 0.28) * Math.sin(time * 0.5 + c.wob); for (const e of ids) if (e !== id) { const q = R[e], dd = Math.abs(q.d - c.d), dl = c.lat - q.lat; if (dd < 6 && Math.abs(dl) < 2.35) to = c.lat + (dl === 0 ? (c.slot > q.slot ? 1 : -1) : Math.sign(dl)) * 2.4 * (1 - dd / 9); } to = clamp(to, -HALF + 1.5, HALF - 1.5); const w = 1.9; c.lv += ((to - c.lat) * w * w - 2 * w * c.lv) * dt; c.lv = clamp(c.lv, -3.6, 3.6); c.lat += c.lv * dt; }
  }
  const F = { p: new V3(), t: new V3(), r: new V3(), u: new V3() }, m4 = new T.Matrix4(), x3 = new V3(), fw = new V3();
  function place() {
    for (const id of ids) { const c = R[id], s = S - c.d, v = speed - c.v; at(s, F); const yaw = Math.atan2(c.lv, Math.max(8, v)), y = 0.06 * (1 - Math.abs(c.lat) / HALF); fw.copy(F.t).multiplyScalar(Math.cos(yaw)).addScaledVector(F.r, Math.sin(yaw)).normalize(); x3.crossVectors(F.u, fw).normalize(); m4.makeBasis(x3, F.u, fw); c.pos = (c.pos || new V3()).copy(F.p).addScaledVector(F.r, c.lat).addScaledVector(F.u, y); m4.setPosition(c.pos); c.s = s; const k = curvature(s); c.spin += v / RAD * c.dt0; cars.set(c.slot, m4, c.kind, c.color, clamp(k * v * v * 0.0016, -0.045, 0.045) + c.lv * 0.006 + (calm ? 0 : Math.sin(time * 9 + c.wob) * 0.0016), clamp(c.v * 0.0035, -0.03, 0.035), clamp(-k * 3.2 - yaw * 1.4, -0.45, 0.45), c.spin, c.bump * (c.bump > 0.15 ? 1 : 0)); }
    cars.flush();
  }

  /* ---------- the director: which camera, what the caption says ---------- */
  const SEQ = [['wide', 7000], ['lead', 5500], ['wide', 5000], ['duel', 5500]], VIEWS = { wide: ['pack', 'air', 'post', 'pack', 'crowd'], lead: ['chase', 'front', 'sweep'], duel: ['side', 'chase', 'sweep'] }, turn = { wide: 0, lead: 0, duel: 0 };
  let shot = { kind: 'wide', view: 'pack', id: null, until: 0, i: 0, t: 0, len: 7 }, rnd = rng(99);
  function setShot(kind, id, ms, now) { shot.kind = kind; shot.id = id; shot.until = now + ms; shot.len = ms / 1000; shot.t = 0; let L = VIEWS[kind], v = L[turn[kind]++ % L.length]; if (v === 'crowd') { const st = wd.stages.map(s => wrap(s - S)).sort((a, b) => a - b)[0]; if (st < 70 || st > speed * 4.2 + 60) v = 'post'; else shot.mark = wrap(S + st); } if (v === 'post') { shot.mark = S + speed * 2.6 + 20; const z = zone(shot.mark); if (wrap(shot.mark) > M.gallery0 - 30 && wrap(shot.mark) < M.gallery1 + 30) v = 'pack'; } if (v === 'air' && wrap(S + 40) > M.gallery0 - 260 && wrap(S) < M.gallery1) v = 'pack'; if (calm) v = 'pack'; shot.side = rnd() < 0.5 ? -1 : 1; shot.view = o.view || v; if (!calm) cut = 1; }
  function pick(now) {
    shot.i = (shot.i + 1) % SEQ.length; let [k, ms] = SEQ[shot.i], id = null; if (ids.length < 2) k = ids.length ? 'lead' : 'wide';
    if (k === 'lead') { id = ids[0]; cap = '🥇 ' + R[id].name + ' is in the lead'; }
    else if (k === 'duel') { let best = 1e9, b = 1; for (let i = 1; i < ids.length; i++) { const g = R[ids[i - 1]].score - R[ids[i]].score; if (g < best) { best = g; b = i; } } id = ids[b]; const A = R[ids[b - 1]].name, B = R[id].name; cap = best === 0 ? '⚔️ ' + A + ' and ' + B + ' are level' : '⚔️ ' + B + ' is ' + best + ' behind ' + A; }
    else cap = ''; setShot(k, id, ms, now);
  }
  const eye = new V3(), aim = new V3(), E = new V3(), A = new V3(), tmp = new V3(); let fov = 55;
  const ease = t => t * t * (3 - 2 * t), P3 = (s, lat, y, v) => point(s, lat, y, v);
  function camera(dt) {
    const first = R[ids[0]], tail = ids.reduce((m, id) => Math.max(m, R[id].d), 0), c = (shot.id && R[shot.id]) || first, len = Math.min(tail, 60), u = clamp(shot.t / shot.len), e = ease(u), sd = shot.side; let f = 52, hard = false; const wide = W / H > 1.5 ? 1 : 1.2;
    switch (shot.view) {
      case 'chase': { const z = Math.sin(u * Math.PI); P3(c.s - mix(9.6, 6.6, z), c.lat * 0.82 + sd * mix(1.5, 0.4, e), mix(2.9, 1.95, z), E); P3(c.s + 15, c.lat * 0.55, 0.9, A); f = mix(60, 47, z); break; }
      case 'front': { P3(c.s + mix(11.5, 7, e), c.lat + sd * mix(3.6, 1.9, e), mix(1.7, 0.95, e), E); P3(c.s - 5, c.lat * 0.9, 0.85, A); f = mix(50, 40, e); break; }
      case 'sweep': { const a = mix(0.5, 2.75, e) * sd, d = mix(10.5, 7.4, Math.sin(u * Math.PI)); P3(c.s - Math.cos(a) * d, clamp(c.lat + Math.sin(a) * d, -HALF - 3.4, HALF + 3.4), mix(3.6, 1.7, Math.sin(u * Math.PI)), E); P3(c.s + 0.6, c.lat, 0.75, A); f = mix(52, 44, Math.sin(u * Math.PI)); break; }
      case 'side': { const q = R[ids[Math.max(0, c.rank - 1)]] || c, mid = (c.s + q.s) / 2 + (Math.abs(q.s - c.s) > LEN / 2 ? LEN / 2 : 0), g = Math.min(34, Math.abs(wrap(q.s - c.s + LEN / 2) - LEN / 2)); P3(c.s - 8.5 - g * 0.12, clamp((c.lat + q.lat) / 2 + sd * mix(4.6, 2.6, e), -HALF - 3, HALF + 3), mix(2.5, 3.3, e), E); P3(c.s + g * 0.5 + 6, (c.lat + q.lat) / 2, 0.7, A); f = mix(56, 45, e); break; }
      case 'air': { P3(S - len - mix(46, 26, e), sd * mix(12, -9, e), mix(30, 17, e), E); P3(S - len * 0.35 + 16, 0, 0, A); f = mix(40, 48, e); break; }
      case 'post': case 'crowd': { const far = wrap(S - len / 2 - shot.mark + LEN / 2) - LEN / 2; P3(shot.mark, sd * (HALF + (shot.view === 'crowd' ? 0.2 : 1.9)), shot.view === 'crowd' ? 3.3 : 2.4, E); P3(S - len * 0.4, 0, 1, A); f = mix(24, 58, step(-95, -8, far)); if (far > 40) f = mix(58, 34, step(40, 120, far)); break; }
      default: { const lift = calm ? 0 : Math.sin(time * 0.24) * 0.5 + 0.5, sway = calm ? 0 : Math.sin(time * 0.19) * 3.4; P3(S - len - mix(13, 10, lift), sway, 5 + len * 0.1 + lift * 2.6, E); P3(S - len * 0.45 + 13, sway * -0.12, 0.6, A); f = (calm ? 54 : mix(58, 50, lift)); } }
    f *= wide; eye.copy(E); aim.copy(A); fov = f;
    if (o.eye) { eye.set(...o.eye); aim.set(...o.aim); }
    cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(aim); if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); } cut = Math.max(0, cut === 1 ? 0.999 : cut - dt * 3.2);
  }
  /* name plates over the cars: never on top of each other */
  function plates() {
    const used = [], near = ids.map(id => { const c = R[id]; tmp.copy(c.pos); tmp.y += c.kind ? 2.25 : 2.05; const d = tmp.distanceTo(cam.position); tmp.project(cam); return { c, d, x: (tmp.x * 0.5 + 0.5) * W, y: (0.5 - tmp.y * 0.5) * H, on: tmp.z < 1 && Math.abs(tmp.x) < 1.02 && Math.abs(tmp.y) < 1.05 && d < 130 }; }).sort((a, b) => a.d - b.d);
    for (const q of near) { const t = q.c.tag; if (!q.on) { t.style.visibility = 'hidden'; continue; } const k = clamp(15 / q.d, 0.72, 1.25), w = (q.c.w || (q.c.w = t.offsetWidth || 130)) * k, h = 31 * k; let y = q.y, n = 0; for (let i = 0; i < used.length && n < 14; i++) { const v = used[i]; if (Math.abs(v[0] - q.x) < (v[2] + w) / 2 + 3 && Math.abs(v[1] - y) < (v[3] + h) / 2 + 2) { y = v[1] - v[3] / 2 - h / 2 - 3; i = -1; n++; } } if (y < 20 || n >= 14) { t.style.visibility = 'hidden'; continue; } used.push([q.x, y, w, h]); t.style.visibility = 'visible'; t.style.transform = `translate(${q.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(3)})`; }
  }
  function size() { const b = root.getBoundingClientRect(); W = Math.max(320, b.width | 0); H = Math.max(200, b.height | 0); gl.setPixelRatio(Math.min(dpr, (window.devicePixelRatio || 1) * (dpr < 1 ? dpr : 1))); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  function frame(now) { raf = requestAnimationFrame(frame); try { draw(now); } catch (e) { console.error(e); fail('error'); } }
  function draw(now) {
     if (!root.isConnected || !ids.length) { last = now; return; } const real = (now - last) / 1000, dt = Math.min(0.05, real); last = now; const bw = root.clientWidth, bh = root.clientHeight; if (Math.abs(bw - W) > 1 || Math.abs(bh - H) > 1) size();
    step1(dt, now); if (o.measure !== false) watch(real);
  }
  function step1(dt, now) {
    time += dt; shot.t += dt; for (const id of ids) R[id].dt0 = dt; drive(dt); place();
    const ld = ids[0]; if (leader && ld !== leader && R[leader] && R[ld].score > R[leader].score) { cap = '🚀 ' + R[ld].name + ' takes the lead!'; setShot('lead', ld, 5500, now); } leader = ld; if (now > shot.until || (shot.id && !R[shot.id])) pick(now);
    camera(dt); const z = zone(S - 10); air(z); skyMat.uniforms.t.value = time; clock.value = time; crowdCalm.value = calm ? 0.25 : 1; wd.tick(time); sky.position.copy(cam.position); sky.scale.setScalar(3000);
    const f = R[shot.id] || R[ids[0]]; tmp.copy(aim).lerp(cam.position, 0.35); sun.target.position.copy(tmp); sun.position.copy(tmp).addScaledVector(SUN, 200);
    gl.render(scene, cam); plates(); if (cap !== capEl.dataset.t) { capEl.dataset.t = cap; capEl.textContent = cap; capEl.hidden = !cap; } if (cap && cap !== said) { said = cap; if (window.LIVE && LIVE.narrate) LIVE.narrate(cap, cap.indexOf('takes the lead') >= 0); }
    hud.firstChild.style.opacity = cut > 0.4 && !calm ? ((cut - 0.4) * 0.6).toFixed(2) : 0;
  }
  /* slow computer: first fewer pixels, then a simpler world, then the older picture */
  function watch(real) { if (document.hidden || real > 1) { seen = cost = 0; return; } frames++; if (frames < 30) return; seen++; cost += real; if (cost < 3) return; const fps = seen / cost; seen = cost = 0; if (fps >= 27) return; if (dpr > 0.8 && fps > 13) { dpr = Math.max(0.75, dpr * 0.72); size(); } else fail(tier === 'low' ? 'slow' : 'step'); }
  function fail(why) { if (dead) return; dead = true; stop(); gl.dispose(); if (o.onFail) o.onFail(why); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; root.remove(); for (const id of ids) { const c = R[id]; cars.hide(c.slot); free.push(c.slot); c.tag.remove(); c.row.remove(); } R = {}; ids = []; leader = null; cap = said = ''; shot.until = 0; shot.i = 0; S = M.start - 30; }
  /* gets the pictures and shaders ready in the background, so that the race on the screen does not stop */
  const warm = () => { at(S, F); cam.position.copy(F.p).y += 6; cam.lookAt(F.p.x + F.t.x * 40, F.p.y, F.p.z + F.t.z * 40); air(zone(S)); return gl.compileAsync(scene, cam); };
  const api = { show, stop, warm, calm: on => { calm = on; shot.until = 0; }, info: () => ({ tier, dpr, calm, S, speed, shot: { ...shot }, cap, ids: ids.slice(), scores: ids.map(id => R[id].score), gaps: ids.map(id => +R[id].d.toFixed(1)), lat: ids.map(id => +R[id].lat.toFixed(2)), draws: gl.info.render.calls, tris: gl.info.render.triangles }) };
  if (o.test) Object.assign(api, { scene,  jump: s => { S = wrap(s); }, run: (sec, fps = 20) => { cancelAnimationFrame(raf); raf = 1; for (let i = 0; i < sec * fps; i++) { testNow += 1000 / fps; time += 1 / fps; shot.t += 1 / fps; for (const id of ids) R[id].dt0 = 1 / fps; drive(1 / fps); place(); if (testNow > shot.until) pick(testNow); camera(1 / fps); } cut = 0; step1(1 / fps, testNow); }, view: (v, id, u = 0.5) => { o.view = v; shot.view = v; shot.side = 1; shot.id = id || null; shot.t = shot.len * u; shot.until = 1e12; if (v === 'post' || v === 'crowd') shot.mark = v === 'crowd' ? wd.stages.map(s => [wrap(s - S), s]).sort((a, b) => a[0] - b[0])[0][1] : S + 25; cut = 1; }, look: (e, a) => { o.eye = e; o.aim = a; cut = 1; }, cut: () => { cut = 1; } }); let testNow = 1e6;
  return api;
}
window.LIVE = window.LIVE || {}; LIVE.RaceWorld = { make, M, LEN };
