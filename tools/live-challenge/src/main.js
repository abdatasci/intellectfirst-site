/* IF Live challenges · Race: the 3D picture on each player's own phone or laptop, seen from behind the player's own car.
   The city, coast, road and cars are the ones of the classroom race (tools/live-race, not changed); this file adds the driver's camera,
   the stars, cones and pads, and the finish. It only draws what live/challenge/play-race.js tells it. */
import * as T from 'three';
import { LEN, HALF, M, at, point, zone, curvature, clamp } from '../../live-race/src/track.js';
import { world } from '../../live-race/src/world.js';
import { fleet, RAD } from '../../live-race/src/cars.js';
import { clock } from '../../live-race/src/crowd.js';
import { chequer, tex } from '../../live-race/src/textures.js';

const V3 = T.Vector3, LANE = 4.1, S0 = M.start, VIEW = 150, MAXI = 48;
const AIR = [
  { top: '#2a3f7c', mid: '#f09a63', low: '#ffd9a0', sun: '#ffb070', k: 2.6, sky: '#8f9fd0', gnd: '#86705f', amb: 1.75, fog: '#d9a183', far: 1100, night: 1 },
  { top: '#2f7fd6', mid: '#a9d8ef', low: '#fdf0d6', sun: '#fff0cf', k: 3.4, sky: '#bfe0ff', gnd: '#b8a37c', amb: 1.2, fog: '#c7e0ea', far: 1700, night: .25 },
  { top: '#3a86d2', mid: '#bfe0f0', low: '#fff3cf', sun: '#ffeec2', k: 3.3, sky: '#c4e0ff', gnd: '#7f9156', amb: 1.15, fog: '#cfe0d8', far: 1600, night: .2 },
  { top: '#33599c', mid: '#b7cbe6', low: '#ffe3cf', sun: '#ffe2c4', k: 3, sky: '#b5cbf0', gnd: '#6f6a68', amb: 1.1, fog: '#b9c6da', far: 1500, night: .45 }];
const TIERS = { high: { dpr: 1.75, shadow: 1024, fine: true }, mid: { dpr: 1.3, shadow: 0 }, low: { dpr: .85, shadow: 0, low: true } };

export function make({ tier = 'mid', onFail } = {}) {
  const Q = TIERS[tier] || TIERS.mid; let dpr = Q.dpr, W = 0, H = 0, dead = false, time = 0;
  const gl = new T.WebGLRenderer({ antialias: tier !== 'low', powerPreference: 'high-performance' }), el = gl.domElement; el.className = 'cv';
  gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = !!Q.shadow; gl.shadowMap.type = T.PCFShadowMap;
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('context'); });
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .3, 3000), sun = new T.DirectionalLight('#fff', 3), hemi = new T.HemisphereLight('#fff', '#888', 1), SUN = new V3(-.62, .42, .55).normalize(); scene.fog = new T.Fog('#ccd', 90, 1400); scene.add(sun, sun.target, hemi);
  if (Q.shadow) { sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); const c = sun.shadow.camera; c.left = c.bottom = -38; c.right = c.top = 38; c.near = 10; c.far = 320; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; }
  const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, c: { value: new T.Color() }, s: { value: SUN }, sc: { value: new T.Color() } },
    vertexShader: 'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; uniform vec3 a,b,c,s,sc; void main(){ vec3 q = normalize(d); float y = max(q.y, 0.), g = max(dot(q, s), 0.); vec3 k = mix(c, b, smoothstep(0., .13, y)); k = mix(k, a, smoothstep(.08, .62, y)); k += sc * (pow(g, 900.) * 9. + pow(g, 60.) * .5 + pow(g, 6.) * .16); gl_FragColor = vec4(k, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const sky = new T.Mesh(new T.SphereGeometry(1, 24, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  const C = k => AIR.map(a => new T.Color(a[k])), P = { top: C('top'), mid: C('mid'), low: C('low'), sun: C('sun'), sky: C('sky'), gnd: C('gnd'), fog: C('fog') }, num = (k, z) => AIR.reduce((s, a, i) => s + a[k] * z[i], 0);
  const blend = (t, L, z) => { t.setRGB(0, 0, 0); for (let i = 0; i < 4; i++) { t.r += L[i].r * z[i]; t.g += L[i].g * z[i]; t.b += L[i].b * z[i]; } };
  const wd = world(Q); scene.add(wd.group);
  function air(z) { const u = skyMat.uniforms; blend(u.a.value, P.top, z); blend(u.b.value, P.mid, z); blend(u.c.value, P.low, z); blend(u.sc.value, P.sun, z); blend(sun.color, P.sun, z); blend(hemi.color, P.sky, z); blend(hemi.groundColor, P.gnd, z); blend(scene.fog.color, P.fog, z); sun.intensity = num('k', z); hemi.intensity = num('amb', z); scene.fog.far = num('far', z); wd.night(num('night', z)); }
  { const pm = new T.PMREMGenerator(gl), s = new T.Scene(), dome = new T.Mesh(sky.geometry, skyMat); dome.frustumCulled = false; air([.5, .5, 0, 0]); s.add(dome); const fl = new T.Mesh(new T.CircleGeometry(60, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#4b4a4c' })); fl.position.y = -1.4; s.add(fl); scene.environment = pm.fromScene(s, .02, .1, 100).texture; scene.environmentIntensity = .6; pm.dispose(); }
  const cars = fleet(4, null, Q.fine); scene.add(cars.group); for (let i = 0; i < 4; i++) cars.hide(i);

  /* ---- things on the road ---- */
  const inst = (geo, mat, n = MAXI) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const st = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + 1.5708, r = i % 2 ? .36 : .78; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const starG = new T.ExtrudeGeometry(st, { depth: .16, bevelSize: .06, bevelThickness: .07, bevelSegments: 1 }); starG.translate(0, 0, -.08);
  const stars = inst(starG, new T.MeshStandardMaterial({ color: '#ffc52e', emissive: '#ff9d00', emissiveIntensity: .75, metalness: .5, roughness: .3 }));
  const cone = inst(new T.LatheGeometry([[0, 1.15], [.07, 1.14], [.32, .1], [.5, .1], [.5, 0], [0, 0]].map(p => new T.Vector2(...p)), 14), new T.MeshStandardMaterial({ color: '#ff5a12', emissive: '#a02a00', emissiveIntensity: .45, roughness: .55 })), band = inst(new T.CylinderGeometry(.165, .235, .3, 14, 1, true).translate(0, .62, 0), new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .35 }));
  const chev = new T.Shape(); [[-1.3, 0], [0, 1.5], [1.3, 0], [1.3, .9], [0, 2.4], [-1.3, .9]].forEach((p, i) => chev[i ? 'lineTo' : 'moveTo'](...p)); const pads = inst(new T.ShapeGeometry(chev).rotateX(-Math.PI / 2).rotateY(Math.PI), new T.MeshBasicMaterial({ color: '#39ffd8', transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), MAXI * 2);
  /* ---- start and finish ---- */
  const F = { p: new V3(), t: new V3(), r: new V3(), u: new V3() }, m4 = new T.Matrix4(), m5 = new T.Matrix4(), x3 = new V3(), fw = new V3(), tmp = new V3(), one = new V3(1, 1, 1);
  const basis = (s, lat, y, out) => { at(s, F); x3.copy(F.r).negate(); out.makeBasis(x3, F.u, F.t); tmp.copy(F.p).addScaledVector(F.r, lat).addScaledVector(F.u, y); return out.setPosition(tmp); };
  let len = 0; function finish(d) { len = d; const g = new T.Group(), ck = tex(chequer()); ck.repeat.set(3, 1); const l = new T.Mesh(new T.PlaneGeometry(HALF * 2, 2.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: ck, polygonOffset: true, polygonOffsetFactor: -5 })); l.position.y = .09; g.add(l); const steel = new T.MeshStandardMaterial({ color: '#e9edf2', metalness: .5, roughness: .4 }); for (const q of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.25, .3, 8.4, 10), steel); p.position.set(q * (HALF + .9), 4.2, 0); g.add(p); }
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#0b2a5b'; x.fillRect(0, 0, 1024, 128); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#111'; x.fillRect(i * 32, j * 32, 32, 32); x.fillRect(768 + i * 32, j * 32, 32, 32); } x.fillStyle = '#f3cf72'; x.font = '800 100px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FINISH', 512, 70);
    const b = new T.Mesh(new T.BoxGeometry(HALF * 2 + 2.4, 2.2, .4), [steel, steel, steel, steel, new T.MeshBasicMaterial({ color: '#0b2a5b' }), new T.MeshBasicMaterial({ map: tex(c) })]); b.position.y = 7.4; g.add(b); basis(S0 + d, 0, 0, m4); g.applyMatrix4(m4); scene.add(g); }

  function put(slot, o, dt, S) {
    const s = S0 + o.d + (o.back || 0), lat = (o.x - 1) * LANE + (o.side || 0) * LANE, c = kept[slot] = kept[slot] || { spin: 0, lat }; const lv = clamp((lat - c.lat) / Math.max(.008, dt), -16, 16); c.lat = lat; c.lv = (c.lv || 0) + (lv - (c.lv || 0)) * Math.min(1, dt * 12); c.spin += o.v / RAD * dt; const dv = clamp((o.v - (c.v || o.v)) / Math.max(.008, dt), -14, 14); c.v = o.v; c.dv = (c.dv || 0) + (dv - (c.dv || 0)) * Math.min(1, dt * 6);
    at(s, F); const yaw = Math.atan2(c.lv, Math.max(16, o.v * 1.5)); fw.copy(F.t).multiplyScalar(Math.cos(yaw)).addScaledVector(F.r, Math.sin(yaw)).normalize(); x3.crossVectors(F.u, fw).normalize(); m4.makeBasis(x3, F.u, fw); c.pos = (c.pos || new V3()).copy(F.p).addScaledVector(F.r, lat).addScaledVector(F.u, .05); m4.setPosition(c.pos);
    cars.set(slot, m4, o.kind, o.color, c.lv * .007 + (S.still ? 0 : Math.sin(time * 11 + slot) * .0018), clamp(-c.dv * .004, -.045, .05), clamp(-curvature(s) * 3 - yaw * 1.3, -.45, .45), c.spin, o.tb ? 1 : 0); return c;
  }
  const kept = [], eye = new V3(), aim = new V3(); let camLat = null, fov = 60, back = 0;
  function size() { const b = el.getBoundingClientRect(); W = Math.max(200, b.width | 0); H = Math.max(200, b.height | 0); gl.setPixelRatio(Math.min(dpr, (window.devicePixelRatio || 1) * (dpr < 1 ? dpr : 1))); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  function draw(S, dt) {
    if (dead) return; if (!W || Math.abs(el.clientWidth - W) > 1 || Math.abs(el.clientHeight - H) > 1) size(); if (S.len !== len) finish(S.len); time += dt; const me = S.me, s = S0 + me.d;
    put(0, me, dt, S); S.others.forEach((o, i) => { if (Math.abs(o.d - me.d) < 420) put(i + 1, o, dt, S); else cars.hide(i + 1); }); for (let i = S.others.length + 1; i < 4; i++) cars.hide(i); cars.flush();
    let a = 0, b = 0, c = 0; const q4 = new T.Quaternion(), pos = new V3();
    for (const o of S.items) { if (o.d < me.d - 6 || o.d > me.d + VIEW) continue; const near = S.calm ? .45 : 1; basis(S0 + o.d, (o.l - 1) * LANE, 0, m4); if (o.k === 'star' && a < MAXI) { m5.compose(pos.set(0, 1.05 + Math.sin(time * 2.4 + o.d) * .1, 0), q4.setFromAxisAngle(fw.set(0, 1, 0), time * 2.6 + o.d), one.clone().multiplyScalar(1.15 * near)); stars.setMatrixAt(a++, m5.premultiply(m4)); } else if (o.k === 'cone' && b < MAXI) { m5.makeScale(1.35 * near, 1.35 * near, 1.35 * near).premultiply(m4); cone.setMatrixAt(b, m5); band.setMatrixAt(b++, m5); } else if (o.k === 'pad' && c < MAXI) for (let i = 0; i < 2; i++) { basis(S0 + o.d + i * 2.4 - 1, (o.l - 1) * LANE, .1, m5); pads.setMatrixAt(c++, m5); } }
    stars.count = a; cone.count = band.count = b; pads.count = c; for (const m of [stars, cone, band, pads]) m.instanceMatrix.needsUpdate = true; pads.material.opacity = .65 + .3 * Math.sin(time * 7);
    /* the camera: behind and above the car, further back on a narrow phone so that all lanes can be seen */
    const tall = clamp((1.25 - cam.aspect) / .8), lat = (me.x - 1) * LANE; camLat = camLat == null ? lat : camLat + (lat - camLat) * Math.min(1, dt * 5.5); const push = S.still ? 0 : me.tb ? 1 : 0; back += (push - back) * Math.min(1, dt * 3.2);
    const intro = clamp(S.intro || 0), dist = 8.6 + tall * 4.2 + back * 1.5 + intro * 7, high = 3.3 + tall * 1.9 + intro * 2.6, turn = intro * intro * 1.15; point(s - dist * Math.cos(turn), clamp(camLat * (.86 - tall * .12) + Math.sin(turn) * dist, -HALF - 1, HALF + 1), high, eye); point(s + 13 - tall * 2 - intro * 11, camLat * .62, .9 - tall * .5, aim);
    if (S.shake && !S.still) { eye.x += (Math.random() - .5) * .35 * S.shake; eye.y += (Math.random() - .5) * .35 * S.shake; }
    const f = 56 + tall * 17 + back * 11; fov += (f - fov) * Math.min(1, dt * 4); cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(aim); if (Math.abs(cam.fov - fov) > .02) { cam.fov = fov; cam.updateProjectionMatrix(); }
    air(zone(s)); clock.value = time; wd.tick(time); sky.position.copy(cam.position); sky.scale.setScalar(2400); sun.target.position.copy(kept[0].pos); sun.position.copy(kept[0].pos).addScaledVector(SUN, 150); gl.render(scene, cam);
    S.tags = []; cam.updateMatrixWorld(); S.others.forEach((o, i) => { const k = kept[i + 1]; if (!k || Math.abs(o.d - me.d) > 170) return; tmp.copy(k.pos); tmp.y += o.kind ? 2.2 : 2; const d = tmp.distanceTo(cam.position); tmp.project(cam); if (tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05) S.tags.push({ p: o.p, x: (tmp.x * .5 + .5) * W, y: (.5 - tmp.y * .5) * H, k: clamp(16 / d, .7, 1.1) }); });
  }
  const fail = why => { if (dead) return; dead = true; el.remove(); gl.dispose(); if (onFail) onFail(why); };
  return { el, kind: '3d', tier, size, draw, fewer() { if (dpr <= .8) return false; dpr = Math.max(.75, dpr * .72); size(); return true; }, warm: () => { basis(S0, 0, 5, m4); cam.position.copy(tmp); cam.lookAt(F.p.x + F.t.x * 40, F.p.y, F.p.z + F.t.z * 40); air(zone(S0)); return gl.compileAsync(scene, cam); }, stop() { if (dead) return; dead = true; el.remove(); gl.dispose(); gl.forceContextLoss(); }, info: () => ({ tier, dpr, calls: gl.info.render.calls, tris: gl.info.render.triangles }) };
}
