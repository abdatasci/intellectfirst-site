/* The photo studio: one warm light, one soft sky light, a cream floor that takes the shadow. window.shot(name, size) gives a picture. */
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { L as A } from './list1.js'; import { L as B } from './list2.js'; import { L as C } from './list3.js';
const L = { ...A, ...B, ...C }; delete L.giraffe2; window.names = Object.keys(L);
const S = 1024, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(S, S, false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping;
const env = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
window.shot = name => {
  const s = new T.Scene(); s.background = new T.Color('#FFF6E3'); s.environment = env; s.environmentIntensity = .42; const [m, o = {}] = L[name](); s.add(m); s.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(m, true), c = box.getCenter(new T.Vector3()), yaw = o.yaw == null ? -.42 : o.yaw, pitch = o.pitch == null ? .13 : o.pitch, cam = new T.PerspectiveCamera(24, 1, .1, 100), dir = new T.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  let d = 8; const P = []; m.traverse(q => { if (!q.isMesh) return; const p = q.geometry.attributes.position, v = new T.Vector3(), step = Math.max(1, p.count / 60 | 0); for (let i = 0; i < p.count; i += step) P.push(v.fromBufferAttribute(p, i).applyMatrix4(q.matrixWorld).clone()); });
  const look = c.clone(); for (let k = 0; k < 14; k++) { cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of P) { const q = p.clone().project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } const e = Math.max(x1 - x0, y1 - y0) / 2, h = Math.tan(12 * Math.PI / 180) * d, right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1); look.addScaledVector(right, (x0 + x1) / 2 * h).addScaledVector(up, (y0 + y1) / 2 * h); d *= e / (.88 * (o.fit || 1)); }
  const R = box.getSize(new T.Vector3()).length(), k = new T.DirectionalLight('#fff1dc', 2.5); k.position.copy(c).add(new T.Vector3(-.55, 1.25, .95).multiplyScalar(R)); k.target.position.copy(c); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -R * .75, right: R * .75, top: R * .75, bottom: -R * .75, near: .1, far: R * 4 }); k.shadow.radius = 5; k.shadow.normalBias = .03; s.add(k, k.target, new T.HemisphereLight('#ffffff', '#ffe2b8', .85));
  const f = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .16, color: '#7a4a1a' })); f.rotation.x = -Math.PI / 2; f.position.y = box.min.y - .005; f.receiveShadow = true; if (pitch < 1 && !o.air) s.add(f);
  cam.updateProjectionMatrix(); r.render(s, cam); return r.domElement.toDataURL('image/png');
};
document.fonts.load('800 40px "IFG Kids"').then(() => { window.ready = 1; });
