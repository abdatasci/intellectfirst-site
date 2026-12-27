/* A small modelling kit for soft clay-like pictures: shapes, colours and one jointed person. Used for the word pictures and for the drivers and places of Star Karts. */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
/* how round things are: 1 for the pictures, less for models that move in a game */
export const detail = { k: 1 }; const N = (n, low = 6) => Math.max(detail.k < .25 ? Math.max(1, Math.round(low * .7)) : low, Math.round(n * detail.k));
const V = p => new T.Vector3(p[0], p[1], p[2] || 0), cache = {};
export const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return cache[k] || (cache[k] = new T.MeshStandardMaterial({ color: c, roughness: .62, metalness: 0, ...o })); };
export class G extends T.Group {
  put(geo, c, p = [0, 0, 0], r = [0, 0, 0], s = 1) { const m = new T.Mesh(geo, c.isMaterial ? c : typeof c === 'string' ? mat(c) : mat(c[0], c[1])); m.position.set(...p); m.rotation.set(...r); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; this.add(m); return this; }
  b(c, [w, h, d], p, r, e = .08) { return this.put(new RoundedBoxGeometry(w, h, d, N(3, 1), Math.min(e, w / 2.01, h / 2.01, d / 2.01)), c, p, r); }            // rounded box
  s(c, r, p, rot) { const a = Array.isArray(r); return this.put(new T.SphereGeometry(a ? 1 : r, N(36, 8), N(24, 6)), c, p, rot, a ? r : 1); }              // ball or egg
  c(c, [a, b, h], p, r) { return this.put(new T.CylinderGeometry(a, b, h, N(36, 8)), c, p, r); }                                                       // cylinder or cone
  k(c, [r, h], p, rot) { return this.put(new T.CapsuleGeometry(r, h, N(8, 3), N(20, 8)), c, p, rot); }                                                       // capsule
  t(c, [R, r, arc = 6.2832], p, rot, s) { return this.put(new T.TorusGeometry(R, r, N(16, 5), N(48, 10), arc), c, p, rot, s); }                               // ring
  p(c, pts, r = .06, closed = false) { this.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V), closed), N(Math.max(24, pts.length * 10), 8), r, N(12, 5), closed), c); if (!closed) for (const q of [pts[0], pts[pts.length - 1]]) this.s(c, r, [q[0], q[1], q[2] || 0]); return this; }   // a bent tube
  x(c, pts, d = .2, p, rot, soft = 1, e = .05) {   // a flat outline made thick; soft = round corners
    let s; if (soft) { const L = new T.SplineCurve(pts.concat([pts[0]]).map(q => new T.Vector2(q[0], q[1]))).getPoints(pts.length * 8); s = new T.Shape(L); } else s = new T.Shape(pts.map(q => new T.Vector2(q[0], q[1])));
    const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: e > 0, bevelSize: e, bevelThickness: e, bevelSegments: N(4, 1), curveSegments: N(12, 3) }); g.translate(0, 0, -d / 2); return this.put(g, c, p, rot); }
  l(c, prof, p, rot, s) { return this.put(new T.LatheGeometry(prof.map(q => new T.Vector2(q[0], q[1])), N(44, 10)), Array.isArray(c) ? c : [c, { side: 2 }], p, rot, s); }                 // turned shape
  g(o, p = [0, 0, 0], r = [0, 0, 0], s = 1) { o.position.set(...p); o.rotation.set(...r); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); this.add(o); return this; }
  sign(text, [w, h], p, r, o = {}) {   // painted words or drawings on a flat board
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const x = cv.getContext('2d'); x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, cv.width, cv.height); if (typeof text === 'function') text(x, cv.width, cv.height); else { x.fillStyle = o.ink || '#24324f'; let z = cv.height * .62; do { x.font = `800 ${z}px "IFG Kids","Baloo 2",sans-serif`; z -= 4; } while (x.measureText(text).width > cv.width * .88); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, cv.width / 2, cv.height * .55); }
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return this.put(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .7 }), p, r); }
  eyes(x, y, z, r = .09, o = {}) { for (const s of [-1, 1]) { if (o.white) this.s('#ffffff', [r * 1.35, r * 1.5, r * .7], [s * x, y, z - r * .2]); this.s('#1d1715', [r, r * 1.15, r * .6], [s * x, y, z]); this.s(['#ffffff', { emissive: '#ffffff', emissiveIntensity: .6 }], r * .3, [s * x - r * .25, y + r * .45, z + r * .5]); } return this; }
  many(n, f) { for (let i = 0; i < n; i++) f(this, i, i / n); return this; }
}
export const o = () => new G();
const SK = { a: '#f4c7a1', b: '#dfa277', c: '#b97a4e', d: '#8a5433', e: '#5f3a26' };
/* One jointed person. w: skin a…e, hair (colour) and cut, top, legs, shoes; arms and legs as angles: aL/aR [forward, sideways, elbow], lL/lR [forward, knee]; mouth and eyes say how they feel */
export function person(w = {}) {
  const g = o(), skin = SK[w.skin || 'b'] || w.skin, hair = w.hair || '#2b1b14', top = w.top || '#3f86d8', legs = w.legs || '#33507e', shoe = w.shoe || '#ffffff', body = o();
  const leg = (s, [f, kn, out = 0] = [0, 0]) => { const a = o(), b = o(); a.k(w.skirt ? skin : legs, [.17, .28], [0, -.22, 0]); b.k(w.shorts || w.skirt ? skin : legs, [.155, .3], [0, -.22, 0]); b.b(shoe, [.34, .22, .52], [0, -.5, .08], [0, 0, 0], .1); a.g(b, [0, -.42, 0], [kn, 0, 0]); body.g(a, [s * .22, -.02, 0], [-f, 0, s * out]); };
  leg(-1, w.lL); leg(1, w.lR);
  if (w.skirt) body.l(w.skirt, [[.3, .28], [.42, .05], [.62, -.38], [.6, -.4]]); else body.s(legs, [.4, .26, .3], [0, .04, 0]);
  body.put(new T.LatheGeometry([[.0, 0], [.36, 0], [.43, .14], [.43, .4], [.36, .74], [.22, .92], [0, .96]].map(q => new T.Vector2(...q)), N(32, 10)), typeof top === 'string' ? mat(top) : top, [0, 0, 0], [0, 0, 0], [1, 1, .78]);
  if (w.belly) body.s(top, [.52, .48, .46], [0, .34, .1]);
  const hand = {}, arm = (s, [f, side, el = 0] = [0, .18, .2], hold) => { const a = o(), b = o(), sl = w.sleeves || top; a.k(sl, [.135, .26], [0, -.2, 0]); b.k(w.bare ? skin : sl, [.12, .22], [0, -.18, 0]); b.s(w.gloves || skin, .16, [0, -.42, 0]); if (hold) b.add(hold); hand[s] = b; a.g(b, [0, -.4, 0], [-el, 0, 0]); body.g(a, [s * .42, .72, 0], [-f, 0, s * side]); };
  arm(-1, w.aL, w.inL); arm(1, w.aR, w.inR);
  const h = o(); h.s(skin, [.62, .6, .58], [0, .5, 0]); for (const s of [-1, 1]) h.s(skin, [.1, .14, .08], [s * .6, .46, 0]);
  if (w.eyes === 'closed') for (const s of [-1, 1]) h.t('#1d1715', [.1, .026, 3.14], [s * .22, .5, .55], [0, s * .3, w.mood === 'laugh' ? 0 : 3.14]); else if (w.eyes === 'tight') for (const s of [-1, 1]) h.p('#1d1715', [[s * .34, .56, .5], [s * .16, .5, .57], [s * .34, .44, .5]], .024); else h.eyes(.22, .5, .54, .085);
  const br = { sad: .32, angry: -.4, pain: .3, worry: .25 }[w.mood] || 0; for (const s of [-1, 1]) h.b(hair, [.2, .045, .05], [s * .23, .69, .53], [0, s * .32, s * -br - s * .06], .02);
  h.s(skin, .07, [0, .39, .6]); for (const s of [-1, 1]) h.s(['#f08a80', { transparent: true, opacity: .5 }], [.1, .07, .03], [s * .38, .33, .47], [0, s * .6, 0]);
  const mo = w.mouth || { sad: 'down', angry: 'down', pain: 'wavy', laugh: 'open', shout: 'big', sing: 'o' }[w.mood] || 'smile';
  if (mo === 'smile') h.t('#8c2f2a', [.15, .026, 2.4], [0, .33, .53], [-.15, 0, 3.52]); else if (mo === 'down') h.t('#8c2f2a', [.12, .026, 2.2], [0, .16, .53], [.1, 0, .47]); else if (mo === 'wavy') h.p('#8c2f2a', [[-.16, .22, .53], [-.06, .27, .56], [.05, .21, .56], [.16, .26, .53]], .026); else if (mo === 'open') { h.s('#7c1f22', [.19, .15, .08], [0, .24, .52]); h.b('#ffffff', [.24, .05, .05], [0, .33, .55], [0, 0, 0], .02); h.s('#ea7a78', [.1, .05, .05], [0, .15, .55]); } else { const q = mo === 'big' ? 1 : .6; h.s('#7c1f22', [.16 * q, .22 * q, .08], [0, .2, .54]); if (mo === 'big') h.s('#ea7a78', [.09, .06, .04], [0, .08, .57]); }
  const cut = w.cut || 'short', H = (r, p, q) => h.s(hair, r, p, q); if (cut !== 'bald') { h.put(new T.SphereGeometry(1, N(36, 12), N(20, 8), 0, 6.2832, 0, 1.75), mat(hair, { side: 2 }), [0, .52, -.05], [-.42, 0, 0], [.67, .66, .63]); if (cut !== 'plain') { H([.3, .13, .18], [-.2, .98, .34], [.5, 0, .35]); H([.3, .12, .16], [.22, .98, .34], [.5, 0, -.3]); } }
  if (cut === 'long') { H([.5, .62, .3], [0, .22, -.38]); for (const s of [-1, 1]) H([.15, .5, .22], [s * .56, .2, -.1]); } if (cut === 'bob') { H([.6, .4, .34], [0, .36, -.3]); for (const s of [-1, 1]) H([.16, .34, .26], [s * .56, .36, -.02]); } if (cut === 'pony') { H(.13, [0, .72, -.68]); H([.17, .45, .17], [0, .36, -.82], [-.25, 0, 0]); } if (cut === 'bunches') for (const s of [-1, 1]) { h.s('#ff6f91', .09, [s * .6, .62, -.12]); H([.2, .32, .2], [s * .76, .38, -.12], [0, 0, s * .3]); } if (cut === 'bun') H(.27, [0, 1.12, -.25]); if (cut === 'curly') for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1 - (i + .5) / 26 * 1.15, r = Math.sqrt(Math.max(0, 1 - y * y)); const z = Math.sin(a) * r; if (z > .55 && y < .5) continue; H(.21, [Math.cos(a) * r * .58, .56 + y * .55, z * .52 - .06]); } if (cut === 'spiky') for (let i = 0; i < 7; i++) h.c(hair, [0, .16, .34], [(i - 3) * .16, 1.12 - Math.abs(i - 3) * .06, .02], [.1, 0, -(i - 3) * .22]);
  if (w.beard) { h.s(w.beard, [.42, .3, .26], [0, .1, .32]); h.s('#8c2f2a', [.12, .035, .05], [0, .2, .57]); } if (w.tash) for (const s of [-1, 1]) h.s(w.tash, [.17, .07, .08], [s * .14, .29, .56], [0, s * .2, s * -.25]); if (w.glasses) { for (const s of [-1, 1]) h.t(w.glasses, [.16, .026], [s * .23, .5, .58], [0, s * .22, 0]); h.b(w.glasses, [.12, .04, .04], [0, .51, .63], [0, 0, 0], .01); }
  if (w.hat) h.add(w.hat); body.g(h, [0, .86, .02], w.head || [0, 0, 0]); g.g(body, [0, 1.06, 0], [w.lean || 0, 0, w.tilt || 0]); g.body = body; g.headG = h; g.hands = hand; return g;
}
export const tear = '#5fb4f2';
