/* IF World · the 3D view: renderer, sun, sky, weather, chase camera, characters, pick-ups and effects. */
import * as T from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SOLIDS, SIGNS, STARS, LOOSE, height } from './world.js';
import { surfaces, setAniso, soft, board, rng } from './textures.js';
import { buildTown, materials } from './town.js';
import { playerCar, plateTexture } from './car.js';
import { character } from './people.js';
import { Batch, mat4, cyl, ball, rounded, lathe } from './kit.js';

export const QUALITY = {
  low: { tex: 256, ratio: 1, shadow: 0, post: false, far: 0, parked: 8, people: 10, rocks: 22, park: 10, wood: 14, cards: 26, ridge: 60, rain: 500 },
  medium: { tex: 512, ratio: 1.5, shadow: 1024, post: false, far: 16, parked: 16, people: 24, rocks: 44, park: 18, wood: 26, cards: 44, ridge: 110, rain: 1200 },
  high: { tex: 1024, ratio: 2, shadow: 2048, post: true, far: 34, parked: 24, people: 40, rocks: 70, park: 26, wood: 40, cards: 64, ridge: 180, rain: 2200 }
};
/* light and weather. el/az = sun height and direction (degrees); lamps = 0..1 street and window lights */
const CAMBLOCK = [...SOLIDS.filter(b => b.h >= 2.4), ...SIGNS.map(p => ({ x: p.x, z: p.z, w: Math.abs(Math.cos(p.yaw)) * 6 + 0.6, d: Math.abs(Math.sin(p.yaw)) * 6 + 0.6 }))];   // things the camera must not pass behind
export const ENV = {
  noon: { el: 44, az: 322, sun: 7.2, sc: '#fff0d8', hemi: 0.2, env: 0.3, fog: 0.00075, fc: '#a9c3da', ray: 1.1, mie: 0.004, cov: 0.36, den: 0.42, exp: 0.62, lamps: 0, rain: 0 },
  afternoon: { el: 29, az: 312, sun: 7, sc: '#ffe2b8', hemi: 0.2, env: 0.3, fog: 0.0009, fc: '#b3c6d6', ray: 1.3, mie: 0.005, cov: 0.44, den: 0.5, exp: 0.62, lamps: 0, rain: 0 },
  golden: { el: 14, az: 297, sun: 7.4, sc: '#ffb768', hemi: 0.3, env: 0.42, fog: 0.0012, fc: '#cfb598', ray: 1.9, mie: 0.006, cov: 0.44, den: 0.45, exp: 0.64, lamps: 0.25, rain: 0 },
  overcast: { el: 36, az: 315, sun: 2.4, sc: '#eef0f2', hemi: 0.5, env: 0.3, fog: 0.0024, fc: '#9aa5ae', ray: 1, mie: 0.006, cov: 0.72, den: 0.75, exp: 0.64, lamps: 0.1, rain: 0 },
  mist: { el: 26, az: 312, sun: 1.7, sc: '#f0ead9', hemi: 0.6, env: 0.32, fog: 0.011, fc: '#a9b0b2', ray: 1.2, mie: 0.01, cov: 0.75, den: 0.8, exp: 0.66, lamps: 0.6, rain: 0 },
  rain: { el: 30, az: 312, sun: 1.1, sc: '#dfe6ec', hemi: 0.5, env: 0.32, fog: 0.004, fc: '#727e88', ray: 1, mie: 0.006, cov: 0.92, den: 0.95, exp: 0.64, lamps: 0.7, rain: 1 },
  clearing: { el: 15, az: 294, sun: 4.4, sc: '#ffc687', hemi: 0.2, env: 0.24, fog: 0.0015, fc: '#c4b3a0', ray: 1.8, mie: 0.006, cov: 0.5, den: 0.55, exp: 0.6, lamps: 0.35, rain: 0.02 },
  dusk: { el: 3, az: 287, sun: 2.4, sc: '#ff8f50', hemi: 1.0, env: 1.5, fog: 0.0016, fc: '#6f6680', ray: 2.6, mie: 0.006, cov: 0.45, den: 0.45, exp: 1.0, lamps: 1, rain: 0 }
};
const V = (x, y, z) => new T.Vector3(x, y, z), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const GRADE = { uniforms: { tDiffuse: { value: null }, uV: { value: 0.28 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uV;void main(){vec4 c=texture2D(tDiffuse,vUv);float l=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(vec3(l),c.rgb,1.09);c.rgb=mix(c.rgb,c.rgb*vec3(.95,1.,1.07),(1.-smoothstep(.0,.35,l))*.6);c.rgb*=mix(vec3(1.),vec3(1.03,1.005,.96),smoothstep(.45,1.,l));vec2 p=vUv-.5;c.rgb*=1.-uV*smoothstep(.25,.95,dot(p,p)*2.2);gl_FragColor=c;}' };

export class View3D {
  static supported() { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; } }
  constructor(canvas, quality, onProgress = () => {}) {
    this.canvas = canvas; this.q = QUALITY[quality]; this.level = quality; this.progress = onProgress; this.reduced = false; this.t = 0; this.scale = 1;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: !this.q.post && quality !== 'low', powerPreference: 'high-performance' });
    r.shadowMap.enabled = !!this.q.shadow; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.info.autoReset = false;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(58, 1, 0.25, 3000); this.camPos = V(0, 5, 0); this.look = V(0, 1, 0); this.mode = 'orbit';
    this.shared = { wet: { value: 0 }, time: { value: 0 } }; this.people = []; this.items = []; this.stars = [];
  }
  /* building is split into steps so the loading bar really moves and the page stays responsive */
  async build() {
    const S = this.scene, q = this.q, tick = async (p, t) => { this.progress(p, t); await new Promise(f => setTimeout(f, 0)); };
    await tick(0.05, 'Mixing asphalt and stone'); setAniso(Math.min(8, this.r.capabilities.getMaxAnisotropy())); const sf = surfaces(q.tex); sf.N = Math.max(256, q.tex / 2); this.soft = soft();
    await tick(0.35, 'Painting the buildings'); const M = this.M = materials(sf, this.shared, this.soft, plateTexture());
    await tick(0.5, 'Building the airport and the town'); this.town = buildTown(M, sf, q, this.shared); S.add(this.town.root);
    await tick(0.8, 'Fuelling the car'); this.car = playerCar(M, '#0b5fd0'); this.car.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); S.add(this.car.group); this.blob(); this.lights(); this.loose(); this.fx(); this.starField();
    await tick(0.9, 'Turning on the sun'); this.setEnv('noon', true); this.resize(); this.postfx();
    this.cam.position.set(-60, 22, 50); this.cam.lookAt(0, 5, -40); this.r.compile(S, this.cam); await tick(1, 'Ready');
  }
  lights() {
    const s = this.sun = new T.DirectionalLight('#fff', 4), q = this.q; if (q.shadow) { s.castShadow = true; s.shadow.mapSize.setScalar(q.shadow); const c = s.shadow.camera, R = this.R = q.shadow > 1500 ? 78 : 52; c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 420; s.shadow.bias = -0.0004; s.shadow.normalBias = 0.05; s.shadow.radius = 2.2; } this.scene.add(s, s.target);
    this.hemi = new T.HemisphereLight('#cfe0f2', '#6f675a', 0.5); this.scene.add(this.hemi); this.fog = this.scene.fog = new T.FogExp2('#c0d0de', 0.001);
    this.sky = new Sky(); this.sky.scale.setScalar(2600); this.sky.material.uniforms.cloudElevation.value = 0.5; this.scene.add(this.sky); this.pm = new T.PMREMGenerator(this.r); this.skyScene = new T.Scene();
    for (const x of [0.6, -0.6]) { const l = new T.SpotLight('#ffe6bd', 0, 46, 0.52, 0.65, 1.3); l.position.set(x, 0.45, 2.1); l.target.position.set(x * 1.5, -0.7, 14); this.car.group.add(l, l.target); (this.heads = this.heads || []).push(l); }
  }
  blob() { const g = new T.PlaneGeometry(3.1, 5.6); g.rotateX(-Math.PI / 2); this.shadow = new T.Mesh(g, new T.MeshBasicMaterial({ map: this.soft, color: '#000', transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); this.shadow.renderOrder = 4; this.scene.add(this.shadow); }
  setEnv(name, now) { const e = ENV[name] || ENV.noon; this.envName = name; this.to = e; if (!this.now || now) { this.now = { ...e, sc: new T.Color(e.sc), fc: new T.Color(e.fc) }; this.applyEnv(true); } this.envT = now ? 1 : 0; this.envFrom = { ...this.now, sc: this.now.sc.clone(), fc: this.now.fc.clone() }; this.envStep = 0; }
  stepEnv(dt) {   // cross-fades over several seconds, so the weather visibly changes while you drive
    if (this.envT >= 1) return; this.envT = Math.min(1, this.envT + dt / 9); const k = this.envT * this.envT * (3 - 2 * this.envT), a = this.envFrom, b = this.to, n = this.now; for (const p in b) if (typeof b[p] === 'number') n[p] = a[p] + (b[p] - a[p]) * k; n.sc.copy(a.sc).lerp(new T.Color(b.sc), k); n.fc.copy(a.fc).lerp(new T.Color(b.fc), k); const s = Math.floor(this.envT * 5); this.applyEnv(s !== this.envStep || this.envT === 1); this.envStep = s;
  }
  applyEnv(bake) {
    const n = this.now, u = this.sky.material.uniforms, ph = T.MathUtils.degToRad(90 - n.el), th = T.MathUtils.degToRad(n.az); this.sunDir = V(0, 0, 0).setFromSphericalCoords(1, ph, th);
    u.sunPosition.value.copy(this.sunDir); u.rayleigh.value = n.ray; u.mieCoefficient.value = n.mie; u.cloudCoverage.value = n.cov; u.cloudDensity.value = n.den; this.sun.color.copy(n.sc); this.sun.intensity = n.sun; this.hemi.intensity = n.hemi; this.hemi.color.copy(n.fc); this.fog.color.copy(n.fc); this.fog.density = n.fog; this.r.toneMappingExposure = n.exp; this.shared.wet.value = Math.min(1, n.rain * 1.1 + (this.envName === 'clearing' || this.envName === 'dusk' ? Math.max(0, this.shared.wet.value - 0.002) * 0.9 : 0)); this.scene.environmentIntensity = n.env;
    const M = this.M, L = n.lamps; M.lit.forEach(m => { m.emissiveIntensity = L * 1.15; }); M.shop.emissiveIntensity = 0.06 + L * 0.95; M.bulb.emissiveIntensity = 0.3 + L * 5; M.glow.opacity = L * 0.6; M.lamp.emissiveIntensity = 0.5 + L * 3.5; M.tail.emissiveIntensity = 0.35 + L * 1.8; this.heads.forEach(h => { h.intensity = L > 0.3 ? L * 55 : 0; });
    if (bake) { this.skyScene.add(this.sky); u.showSunDisc.value = 0; const rt = this.pm.fromScene(this.skyScene, 0, 1, 3000); u.showSunDisc.value = 1; this.scene.add(this.sky); this.scene.environment = rt.texture; if (this.envRT) this.envRT.dispose(); this.envRT = rt; }
  }
  postfx() { if (!this.q.post) return; const d = this.r.getDrawingBufferSize(new T.Vector2()), rt = new T.WebGLRenderTarget(d.x, d.y, { type: T.HalfFloatType, samples: 4 }), c = this.comp = new EffectComposer(this.r, rt); c.addPass(new RenderPass(this.scene, this.cam)); this.bloom = new UnrealBloomPass(new T.Vector2(d.x / 2, d.y / 2), 0.1, 0.45, 6.0); c.addPass(this.bloom); c.addPass(new OutputPass()); c.addPass(new ShaderPass(GRADE)); }
  resize() { const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.q.ratio) * this.scale); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.comp) { this.comp.setPixelRatio(this.r.getPixelRatio()); this.comp.setSize(w, h); } }
  setScale(s) { this.scale = s; this.resize(); }

  /* ---------- things in the world ---------- */
  loose() { const M = this.M, mk = { cone: b => { b.add('paint', lathe([[0.22, -0.33], [0.045, 0.34], [0, 0.34]], 16), null, '#e8501c'); b.box('paint', 0.5, 0.05, 0.5, mat4(0, -0.33, 0), '#e8501c'); b.add('reflect', cyl(0.095, 0.145, 0.19, 16, true), mat4(0, 0.03, 0), '#f3f3ef'); }, crate: b => { b.box('wood', 0.94, 0.94, 0.94, null, '#a97c4c'); for (const s of [-1, 1]) for (const [w, h, d, x, y, z] of [[1, 0.13, 0.06, 0, 0.43, 0.47], [1, 0.13, 0.06, 0, -0.43, 0.47], [0.13, 1, 0.06, 0.43, 0, 0.47], [0.13, 1, 0.06, -0.43, 0, 0.47]]) { b.box('wood', w, h, d, mat4(x, y, z * s), '#c49a66'); b.box('wood', d, h, w, mat4(z * s, y, x), '#c49a66'); } }, barrel: b => { b.add('paint', lathe([[0, -0.5], [0.3, -0.5], [0.32, -0.47], [0.31, -0.18], [0.33, -0.16], [0.31, -0.14], [0.31, 0.14], [0.33, 0.16], [0.31, 0.18], [0.32, 0.47], [0.3, 0.5], [0, 0.47]], 20), null, '#1f5fa8'); } }; this.looseM = LOOSE.map(o => { const b = new Batch(); mk[o.k](b); const g = b.build(M); this.scene.add(g); return g; }); }
  starField() { const M = this.M, sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - Math.PI / 2, r = i % 2 ? 0.26 : 0.58; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -Math.sin(a) * r); } const g = new T.ExtrudeGeometry(sh, { depth: 0.12, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 2 }); g.translate(0, 0, -0.06); const m = new T.MeshStandardMaterial({ color: '#e8b13c', metalness: 0.95, roughness: 0.2, emissive: '#a86a10', emissiveIntensity: 0.35 }); STARS.forEach(s => { const o = new T.Mesh(g, m); o.castShadow = true; o.position.set(s[0], height(s[0], s[1]) + 1.25 + s[2] * 0.8, s[1]); this.scene.add(o); this.stars.push(o); }); }
  resetStars() { this.stars.forEach(s => { s.visible = true; }); }
  setPeople(npcs, chars) { this.people.forEach(p => this.scene.remove(p.group)); this.people = npcs.map(n => { const c = character(chars[n.who].look, this.M); c.who = n.who; c.from = n.from; c.until = n.until; c.group.position.set(n.at[0], height(n.at[0], n.at[1]), n.at[1]); c.group.rotation.y = c.yaw = n.at[2] || 0; const g = new T.PlaneGeometry(1.1, 1.1); g.rotateX(-Math.PI / 2); const s = new T.Mesh(g, this.M.decal); s.position.y = 0.05; c.group.add(s); this.scene.add(c.group); return c; }); }
  setItems(items) {
    this.items.forEach(o => this.scene.remove(o)); const M = this.M, COL = { red: '#c8201c', blue: '#1450c4', yellow: '#f2b90c', green: '#178a43', orange: '#e8701a' };
    this.items = items.map(it => { const b = new Batch(), c = COL[it.color] || it.color; if (it.kind === 'box') { b.box('paint', 1.3, 1.1, 1.3, mat4(0, 0.55, 0), c); b.box('white', 1.32, 1.12, 0.2, mat4(0, 0.55, 0), '#f5efe0'); b.box('white', 0.2, 1.12, 1.32, mat4(0, 0.55, 0), '#f5efe0'); b.box('paint', 1.36, 0.16, 1.36, mat4(0, 1.12, 0), c); b.box('trim', 1.6, 0.12, 1.6, mat4(0, -0.02, 0)); } else { b.add('paint', rounded(0.95, 1.25, 0.46, 0.13), mat4(0, 0.86, 0), c); for (const y of [0.5, 0.86, 1.22]) b.box('paint', 0.86, 0.05, 0.5, mat4(0, y, 0), c); b.box('alloy', 0.05, 0.42, 0.04, mat4(-0.18, 1.62, -0.1)); b.box('alloy', 0.05, 0.42, 0.04, mat4(0.18, 1.62, -0.1)); b.box('trim', 0.44, 0.07, 0.07, mat4(0, 1.84, -0.1)); for (const [x, z] of [[-0.36, -0.16], [0.36, -0.16], [-0.36, 0.16], [0.36, 0.16]]) b.add('rubber', cyl(0.08, 0.08, 0.06, 12), mat4(x, 0.12, z, 0, 0, Math.PI / 2)); b.box('white', 0.26, 0.16, 0.02, mat4(0.2, 1.05, 0.25), '#f5efe0'); }
      const g = b.build(M); g.position.set(it.x, 0.02, it.z); const ring = new T.Mesh(new T.PlaneGeometry(3.6, 3.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: this.soft, color: c, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending })); ring.position.y = 0.06; g.add(ring); g.it = it; g.visible = false; this.scene.add(g); return g; });
  }
  takeItem(it) { const g = this.items.find(o => o.it === it); if (g) { g.gone = 0.001; this.burst(it.x, 1, it.z, '#ffd98a', 26); } }
  bumpItem(it) { const g = this.items.find(o => o.it === it); if (g) g.bump = 0.6; }
  fx() {
    const mkPts = (n, size, color, blend, op) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3).fill(-99), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const p = new T.Points(g, new T.PointsMaterial({ map: this.soft, size, color, vertexColors: true, transparent: true, opacity: op, depthWrite: false, blending: blend })); p.frustumCulled = false; this.scene.add(p); return { g, n, i: 0, v: new Float32Array(n * 3), life: new Float32Array(n), pts: p }; };
    this.dust = mkPts(110, 1.5, '#ffffff', T.NormalBlending, 0.26); this.spark = mkPts(140, 0.42, '#ffffff', T.AdditiveBlending, 0.95);
    const n = this.q.rain, g = new T.BufferGeometry(), p = new Float32Array(n * 6), rr = rng(3); for (let i = 0; i < n; i++) { const x = (rr() - 0.5) * 46, y = rr() * 22, z = (rr() - 0.5) * 46; p.set([x, y, z, x + 0.04, y + 0.62, z], i * 6); } g.setAttribute('position', new T.BufferAttribute(p, 3)); this.rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#cfdae3', transparent: true, opacity: 0, depthWrite: false })); this.rain.frustumCulled = false; this.scene.add(this.rain);
    const k = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 40, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: this.shared.time }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float a=pow(1.-u.y,2.2)*.62+smoothstep(.02,.0,abs(fract(u.y*3.-t*.5)-.5)-.0)*.0;gl_FragColor=vec4(vec3(1.,.77,.32)*1.4,a);}' })); k.visible = false; this.scene.add(k); this.beaconM = k;
    const S = 400, sg = new T.BufferGeometry(); this.skid = { p: new Float32Array(S * 12 * 3), a: new Float32Array(S * 12), i: 0, S, last: [null, null], g: sg }; sg.setAttribute('position', new T.BufferAttribute(this.skid.p, 3)); const idx = []; for (let i = 0; i < S * 2; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); sg.setIndex(idx); const sm = new T.Mesh(sg, new T.MeshBasicMaterial({ color: '#0a0a0b', transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); sm.frustumCulled = false; sm.renderOrder = 3; this.scene.add(sm);
  }
  emit(s, x, y, z, vx, vy, vz, life, c) { const i = s.i = (s.i + 1) % s.n; s.g.attributes.position.setXYZ(i, x, y, z); s.v.set([vx, vy, vz], i * 3); s.life[i] = life; if (c) s.g.attributes.color.setXYZ(i, c.r, c.g, c.b); }
  burst(x, y, z, color, n = 20) { if (this.reduced) n = Math.min(8, n); const c = new T.Color(color); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 4; this.emit(this.spark, x, y, z, Math.cos(a) * v, 2 + Math.random() * 5, Math.sin(a) * v, 0.9 + Math.random() * 0.5, c); } }
  beacon(b) { const k = this.beaconM; k.visible = !!b; if (b) { k.scale.set(Math.max(2, b.w / 2), 26, Math.max(2, b.d / 2)); k.position.set(b.x, 13, b.z); } }

  /* ---------- cameras ---------- */
  orbit(cx, cy, cz, R, h, sp) { this.mode = 'orbit'; this.orb = { cx, cy, cz, R, h, sp }; }
  fly(done) { this.mode = 'fly'; this.flyT = 0; this.flyDone = done; const c = this.car.group.position; this.path = new T.CatmullRomCurve3([V(118, 34, -128), V(74, 17, -62), V(20, 7, -20), V(-14, 9, 12), V(-62, 8, -6), V(-104, 4.6, 4), V(c.x - 7.6, 3.3, c.z)]); this.aim = new T.CatmullRomCurve3([V(40, 6, -60), V(50, 5, -40), V(-10, 5, -30), V(-50, 5, -20), V(-100, 3, 0), V(-126, 1.5, 0), V(c.x + 8, 1.3, c.z)]); }
  chase(snap) { this.mode = 'chase'; if (snap) this.snap = true; }
  camera(dt, s) {
    const C = this.cam, m = this.mode; let fov = 58;
    if (m === 'orbit') { const o = this.orb, a = this.t * (this.reduced ? 0 : o.sp) + 0.6; this.camPos.set(o.cx + Math.sin(a) * o.R, o.h, o.cz + Math.cos(a) * o.R); this.look.set(o.cx, o.cy, o.cz); }
    else if (m === 'fly') { this.flyT += dt / 9; const k = Math.min(1, this.flyT), e = k * k * (3 - 2 * k); this.path.getPoint(e, this.camPos); this.aim.getPoint(e, this.look); if (k >= 1) { this.chase(); this.flyDone && this.flyDone(); } }
    else { // chase: a soft spring behind the car, looking a little ahead of it
      const g = this.car.group.position, sp = Math.max(0, s.speed), py = this.snap ? s.yaw : this.camYaw ?? s.yaw, vx = Math.sin(py), vz = Math.cos(py); let d = s.yaw - (this.camYaw ?? s.yaw); d = Math.atan2(Math.sin(d), Math.cos(d)); this.camYaw = this.snap ? s.yaw : (this.camYaw ?? s.yaw) + d * (1 - Math.exp(-(this.reduced ? 7 : 3.6) * dt));
      const wide = this.cam.aspect < 0.8 ? 1.35 : 1, base = (6.3 + (this.reduced ? 0 : sp * 0.06)) * wide; let D = base; const h = 2.35 + (this.reduced ? 0 : sp * 0.012);
      for (const b of CAMBLOCK) { for (let i = 1; i <= 8; i++) { const q = base * i / 8, x = g.x - vx * q, z = g.z - vz * q; if (Math.abs(x - b.x) < b.w / 2 + 0.35 && Math.abs(z - b.z) < b.d / 2 + 0.35) { D = Math.min(D, Math.max(2.6, q - 0.9)); break; } } }
      this.dist = this.snap ? D : damp(this.dist ?? D, D, D < (this.dist ?? D) ? 12 : 2.4, dt); const tx = g.x - vx * this.dist, tz = g.z - vz * this.dist, floor = height(tx, tz) + 0.9, ty = Math.max(floor, g.y + h); if (this.snap) { this.camPos.set(tx, ty, tz); this.look.set(g.x + vx * 4, g.y + 0.9, g.z + vz * 4); } this.camPos.x = damp(this.camPos.x, tx, 16, dt); this.camPos.z = damp(this.camPos.z, tz, 16, dt); this.camPos.y = damp(this.camPos.y, ty, 5, dt);
      this.look.x = damp(this.look.x, g.x + vx * 4, 18, dt); this.look.z = damp(this.look.z, g.z + vz * 4, 18, dt); this.look.y = damp(this.look.y, g.y + 0.95, 7, dt); fov = this.reduced ? 58 : 56 + Math.min(16, sp * 0.62); this.snap = false; if (this.focus) { this.focusK = damp(this.focusK || 0, 1, 2.6, dt); } else this.focusK = damp(this.focusK || 0, 0, 3.4, dt);
    }
    C.position.copy(this.camPos); let L = this.look; if (m === 'chase' && this.focusK > 0.01 && this.focusP) { const p = this.focusP, k = this.focusK, g = this.car.group.position, dx = g.x - p.x, dz = g.z - p.z, n = Math.hypot(dx, dz) || 1, side = V(p.x + dx / n * 2.6 + dz / n * 0.95, p.y + 1.62, p.z + dz / n * 2.6 - dx / n * 0.95); C.position.lerp(side, k); L = this.look.clone().lerp(V(p.x - dz / n * 0.42, p.y + 1.42, p.z + dx / n * 0.42), k); fov = fov + (42 - fov) * k; }
    if (this.shake > 0.01 && !this.reduced) { this.shake *= Math.exp(-7 * dt); C.position.y += Math.sin(this.t * 61) * this.shake * 0.09; C.position.x += Math.sin(this.t * 47) * this.shake * 0.05; }
    if (this.cam.aspect < 0.8) fov += 12; if (Math.abs(C.fov - fov) > 0.05) { C.fov = damp(C.fov, fov, m === 'chase' ? 4 : 30, dt); C.updateProjectionMatrix(); } C.lookAt(L);
  }
  talkTo(who) { const p = who && this.people.find(q => q.who === who && q.group.visible); if (p && p.group.position.distanceTo(this.car.group.position) < 16) { this.focus = true; this.focusP = p.group.position; p.talk = true; } else { this.focus = false; this.people.forEach(q => { q.talk = false; }); } }
  speaking(who) { this.people.forEach(p => { p.talk = p.who === who; }); }

  /* ---------- every frame ---------- */
  sync(dt, drive, s, run) {
    const b = drive.body, g = this.car.group; g.position.set(b.position.x, b.position.y, b.position.z); g.quaternion.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
    drive.car.wheelInfos.forEach((w, i) => { const m = this.car.wheels[i], c = w.chassisConnectionPointLocal; w.vy = damp(w.vy ?? 0, c.y - w.suspensionLength, 22, dt); m.position.set(c.x, w.vy, c.z); m.rotation.set(0, i < 2 ? w.steering : 0, 0); m.children.forEach(k => { k.rotation.x = -w.rotation * (i % 2 ? -1 : 1) * -1; }); });
    const gy = height(g.position.x, g.position.z), up = Math.max(0, g.position.y - gy - 0.47); this.shadow.position.set(g.position.x, gy + 0.06, g.position.z); this.shadow.rotation.y = s.yaw; this.shadow.material.opacity = Math.max(0, 0.62 - up * 0.2); this.shadow.visible = gy < 0.05; this.M.tail.emissiveIntensity = (drive.input.brake && s.speed > 0.5 ? 3 : 0.35 + this.now.lamps * 1.8);
    drive.loose.forEach((o, i) => { const m = this.looseM[i]; m.position.copy(o.position); m.quaternion.copy(o.quaternion); });
    const car = s, sp = Math.abs(s.speed), slip = drive.car.wheelInfos.some(w => w.isInContact && w.skidInfo < 0.72) && sp > 3; this.slip = slip;
    if (slip || (sp > 7 && gy > 0.1)) { const f = drive.forward; for (const q of [-0.8, 0.8]) if (Math.random() < 0.55) this.emit(this.dust, g.position.x - f.x * 1.5 + f.z * q, gy + 0.3, g.position.z - f.z * 1.5 - f.x * q, (Math.random() - 0.5) * 1.2, 0.5 + Math.random() * 0.6, (Math.random() - 0.5) * 1.2, 0.9, gy > 0.1 ? DIRT : SMOKE); }
    this.skids(drive, slip);
    for (const o of this.items) { const st = run && run.step, next = run && run.m.steps[run.i + 1]; if (o.gone) { o.gone += dt * 2.6; o.scale.setScalar(Math.max(0.01, 1 - o.gone)); o.position.y = o.gone * 2.4; if (o.gone > 1) { o.visible = false; } continue; } o.visible = !!((st && st.group === o.it.group) || (next && next.group === o.it.group)); o.rotation.y = o.it.kind === 'bag' ? this.t * 0.9 : 0.35; if (o.bump > 0) { o.bump -= dt; o.position.y = 0.02 + Math.abs(Math.sin(o.bump * 10)) * 0.35; } else o.position.y = 0.02 + (this.reduced ? 0 : Math.max(0, Math.sin(this.t * 2.4 + o.it.x)) * 0.09); }
    const near = this.people; near.forEach(p => { const vis = !run || run.over || ((!p.from || run.m.steps.findIndex(q => q.id === p.from) <= run.i) && (!p.until || run.m.steps.findIndex(q => q.id === p.until) > run.i)); p.group.visible = vis; if (!vis) return; const dx = car.x - p.group.position.x, dz = car.z - p.group.position.z, d = Math.hypot(dx, dz); if (d > 90) return; let a = 0; if (d < 26) { a = Math.atan2(dx, dz) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); p.group.rotation.y = damp(p.group.rotation.y, p.yaw + Math.max(-1.3, Math.min(1.3, a)), 3, dt); } p.tick(this.t + p.yaw, { talk: p.talk, wave: d < 34 && d > 7 && !p.talk && !this.focus, look: 0 }); });
  }
  skids(drive, slip) { const K = this.skid, f = drive.forward; [2, 3].forEach((w, k) => { const q = drive.car.wheelInfos[w]; if (!slip || !q.isInContact) { K.last[k] = null; return; } const p = q.raycastResult.hitPointWorld, L = K.last[k]; if (L && Math.hypot(p.x - L.x, p.z - L.z) < 0.35) return; if (L) { const i = K.i = (K.i + 1) % (K.S * 2), o = i * 12, a = 0.1; K.p.set([L.x - f.z * a, L.y + 0.05, L.z + f.x * a, L.x + f.z * a, L.y + 0.05, L.z - f.x * a, p.x - f.z * a, p.y + 0.05, p.z + f.x * a, p.x + f.z * a, p.y + 0.05, p.z - f.x * a], o); K.g.attributes.position.needsUpdate = true; } K.last[k] = { x: p.x, y: p.y, z: p.z }; }); }
  clearSkids() { this.skid.p.fill(0); this.skid.g.attributes.position.needsUpdate = true; }
  frame(dt, s) {
    this.t += dt; this.shared.time.value = this.t; this.stepEnv(dt); this.sky.material.uniforms.time.value = this.t * 14;
    for (const [o, v] of this.town.spin) o.rotation.y += v * dt; for (const f of this.town.tick) f(dt, this.t); this.town.crowd.tick(dt, this.t);
    this.stars.forEach((o, i) => { if (o.visible) o.rotation.y = this.t * 1.8 + i; });
    for (const S of [this.dust, this.spark]) { const p = S.g.attributes.position; for (let i = 0; i < S.n; i++) if (S.life[i] > 0) { S.life[i] -= dt; if (S === this.spark) S.v[i * 3 + 1] -= 9 * dt; p.setXYZ(i, p.getX(i) + S.v[i * 3] * dt, S.life[i] > 0 ? p.getY(i) + S.v[i * 3 + 1] * dt : -99, p.getZ(i) + S.v[i * 3 + 2] * dt); } p.needsUpdate = true; S.g.attributes.color.needsUpdate = true; }
    this.camera(dt, s); const c = this.cam.position; this.sky.position.copy(c);
    const rn = this.now.rain; this.rain.visible = rn > 0.05 && !this.indoors(c); if (this.rain.visible) { this.rain.material.opacity = rn * 0.34; const p = this.rain.geometry.attributes.position, a = p.array; for (let i = 0; i < a.length; i += 6) { let y = a[i + 1] - 26 * dt; if (y < -4) y += 22; a[i + 1] = y; a[i + 4] = y + 0.62; } p.needsUpdate = true; this.rain.position.set(c.x, Math.max(0, c.y - 6), c.z); }
    const f = this.mode === 'chase' ? this.car.group.position : this.look; this.sun.target.position.set(f.x, 0, f.z); if (this.q.shadow) { const st = this.R * 2 / this.q.shadow * 4; this.sun.target.position.x = Math.round(f.x / st) * st; this.sun.target.position.z = Math.round(f.z / st) * st; } this.sun.position.copy(this.sun.target.position).addScaledVector(this.sunDir, 200);
  }
  indoors(p) { return p.x > -68 && p.x < -22 && p.z > -61 && p.z < -27 && p.y < 11; }
  render() { this.r.info.reset(); if (this.comp) this.comp.render(); else this.r.render(this.scene, this.cam); }
  setPaint(c) { this.M.carpaint.color.set(c); }
  setCase(c) { this.car.box.visible = !!c; if (c) this.car.light(c === 'green' ? '#25ff6a' : '#ff2a1a'); }
  /* the end of Drone Rescue: the drone lifts off */
  launch(x, z) { const b = new Batch(), M = this.M; b.add('white', rounded(0.7, 0.2, 0.9, 0.08), null, '#f2f2ee'); b.add('dark', ball(0.1, 12, 8), mat4(0, -0.14, 0.34), '#111'); for (const [a, c] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { b.box('trim', 0.07, 0.06, 0.9, mat4(a * 0.42, 0.04, c * 0.42, a * c * 0.78)); b.add('trim', cyl(0.06, 0.06, 0.16, 10), mat4(a * 0.7, 0.1, c * 0.7)); b.add('reflect', cyl(0.42, 0.42, 0.012, 24), mat4(a * 0.7, 0.2, c * 0.7), '#d7dde2'); } const g = b.build(M); g.position.set(x, 0.3, z); this.scene.add(g); let t = 0; const f = dt => { t += dt; g.position.y = 0.3 + Math.max(0, t - 0.6) ** 1.6 * 0.9; g.position.x = x - Math.max(0, t - 3) ** 1.5; g.rotation.y = t * 0.5; g.rotation.z = Math.sin(t * 2) * 0.05; if (t > 22) { this.scene.remove(g); this.town.tick = this.town.tick.filter(q => q !== f); } }; this.town.tick.push(f); }
  /* small pictures of the characters for the dialogue panel, taken with the same models */
  portraits(chars) {
    const out = {}, n = 192, S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 0.1, 10), r = this.r, sz = r.getSize(new T.Vector2()), pr = r.getPixelRatio(), ex = r.toneMappingExposure; S.background = new T.Color('#1b3357'); S.environment = this.scene.environment; S.environmentIntensity = 0.16; const k = new T.DirectionalLight('#fff0dc', 2.3); k.position.set(1.2, 2.2, 2); S.add(k); const rim = new T.DirectionalLight('#ffcf8a', 2.2); rim.position.set(-2, 1.6, -1.5); S.add(rim); const sh = r.shadowMap.enabled; r.shadowMap.enabled = false; r.setPixelRatio(1); r.setSize(n, n, false); r.toneMappingExposure = 0.9;
    for (const id in chars) { const c = character(chars[id].look, this.M), h = (chars[id].look.scale || 1); S.add(c.group); c.tick(0.4); c.group.rotation.y = 0.22; cam.position.set(0, 1.6 * h, 1.62); cam.lookAt(0, 1.555 * h, 0); r.render(S, cam); out[id] = this.canvas.toDataURL('image/jpeg', 0.86); S.remove(c.group); }
    r.shadowMap.enabled = sh; r.toneMappingExposure = ex; r.setPixelRatio(pr); r.setSize(sz.x, sz.y, false); return out;
  }
  stats() { const i = this.r.info; return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, trees: this.town.trees }; }
  dispose() { this.r.dispose(); }
}
const DIRT = new T.Color('#a58a63'), SMOKE = new T.Color('#c9ccd0');
