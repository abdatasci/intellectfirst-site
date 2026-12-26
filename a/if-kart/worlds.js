/* IF Kart worlds: places, weather, people who cheer, and the kart's looks. Drawing only.
   The road itself (shape, length, boxes, laps) is made in game.js from the level and never changes with the world,
   so stars, online runs and live races stay comparable whichever world a player looks at. */
window.KARTWORLD = (function () {
  'use strict';
  var T = window.THREE, L = window.IFLook, W = {}, now = null;
  W.list = [
    { id: 'harbour', name: 'Lantern Harbour', say: 'Evening, then rain', air: 'rain' },
    { id: 'valley', name: 'Golden Valley', say: 'Morning mist, then sun', air: 'leaves' },
    { id: 'home', name: 'Level track', say: 'A place for each level', air: '' }
  ];
  var SKY = { harbour: { gold: { top: 0x2b3a80, hor: 0xff9a78, sun: 0xffb070 }, dusk: { top: 0x10153f, hor: 0x8c4a86, sun: 0xff8a5a }, from: .62, to: 1 },
    valley: { gold: { top: 0x5b93cf, hor: 0xffcf8f, sun: 0xffc987 }, dusk: { top: 0x3f5fa0, hor: 0xffa672, sun: 0xff9a55 }, from: .1, to: .82 } };
  W.theme = function (id, th) {
    if (id === 'harbour') return { sky: 0x2b3a80, fog: 0xc8658e, grass: '#4a4c63', grass2: '#41435a', road: '#454a5e', kerb: ['#ff8a2b', '#fff4dd'], tree: [0x2f7a5c, 0x3b8a66], deco: 'harbour', top: 0x2b3a80, hor: 0xff9a78, earth: 0x2a2c48, clouds: .5, hill: [0x34305e, 0x5b4a7c], blade: null, mood: SKY.harbour };
    if (id === 'valley') return { sky: 0x8fc0ea, fog: 0xffe6c0, grass: '#cfae55', grass2: '#bf9a43', road: '#6d6a72', kerb: ['#c8442f', '#fff8ea'], tree: [0xe58a35, 0xd9a93a], deco: 'valley', top: 0x5f9fdc, hor: 0xffe3bd, earth: 0xb08f4a, clouds: .58, hill: [0xb98d42, 0x7f9a58], blade: [0xe0bd5c, 0xf0d27a, 0xc79a3e], mood: SKY.valley };
    return th;
  };
  var bright = function (h, s) { return new T.Color(h).offsetHSL(0, 0, s); };
  function glowMat(c, k) { var m = L.mat({ color: c, emissive: c, emissiveIntensity: 0, roughness: .6 }); m.emissiveIntensity0 = 1; now.lamps.push([m, k]); return m; }

  /* ---------- people ----------
     One person is one small shape; arms, hair, clothes and flags move or change in the shader, so hundreds cost a few draw calls.
     They lift their arms, jump and wave when the player comes near. */
  var uMe = { value: new T.Vector3(1e5, 0, 0) }, uAll = { value: 0 }, PERSON = null;
  function person() {
    if (PERSON) return PERSON; var P = [], N = [], A = [], I = [], put = function (g, part, x, y, z) { var p = g.attributes.position, n = g.attributes.normal, b = P.length / 3; for (var i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); A.push(part); } for (i = 0; i < g.index.count; i++) I.push(b + g.index.getX(i)); };
    [-.13, .13].forEach(function (x) { put(new T.CylinderGeometry(.12, .1, .82, 6), 0, x, .41, 0); }); put(new T.CylinderGeometry(.27, .22, .68, 8), 1, 0, 1.12, 0); put(new T.SphereGeometry(.27, 8, 4, 0, 6.3, 0, 1.6), 1, 0, 1.44, 0);
    [1, -1].forEach(function (s) { put(new T.CylinderGeometry(.075, .065, .6, 5), s > 0 ? 2 : 3, s * .33, 1.12, 0); put(new T.SphereGeometry(.08, 6, 4), s > 0 ? 7 : 8, s * .33, .8, 0); });
    put(new T.SphereGeometry(.22, 10, 7), 4, 0, 1.82, 0); put(new T.SphereGeometry(.245, 10, 6, 0, 6.3, 0, 1.75), 5, 0, 1.86, -.035); [-.08, .08].forEach(function (x) { put(new T.SphereGeometry(.03, 5, 4), 9, x, 1.83, .2); });
    var f = new T.BoxGeometry(.62, .4, .02); put(f, 6, .66, .52, 0); put(new T.CylinderGeometry(.02, .02, .7, 4), 6, .34, .55, 0);
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setAttribute('aP', new T.Float32BufferAttribute(A, 1)); g.setIndex(I); return (PERSON = g);
  }
  var SKIN = [0xf3cfae, 0xe2ac7d, 0xc08457, 0x8d5a38, 0x5f3b26, 0xf0c39c], HAIR = [0x241a17, 0x3a2418, 0x6b4423, 0xb98343, 0x8c8a90, 0xa8442a, 0x2b4a7a, 0xe6d7c2], PANT = [0x2c3553, 0x4b4f63, 0x6b5844, 0x24506b, 0x7a3b4a];
  var pm = null; function peopleMat() {
    if (pm) return pm; pm = L.mat({ color: 0xffffff, vertexColors: true, roughness: .85 });
    pm.onBeforeCompile = function (s) {
      s.uniforms.uT = L.time; s.uniforms.uMe = uMe; s.uniforms.uAll = uAll;
      s.vertexShader = 'attribute float aP;attribute vec3 iS,iK,iP,iH;attribute vec2 iR;uniform float uT,uAll;uniform vec3 uMe;\n' + s.vertexShader
        .replace('#include <color_vertex>', 'vColor=aP<.5?iP:aP<3.5?iS:aP<4.5?iK:aP<5.5?iH:aP<6.5?iS*1.15:aP<8.5?iK:vec3(.05);')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec3 ip=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float nr=1.-smoothstep(12.,60.,distance(ip.xz,uMe.xz));float ch=clamp(max(nr,uAll)*(.65+.35*iR.x)+.1+.12*sin(uT*.6+iR.x*40.),0.,1.);float ph=uT*(5.+iR.x*3.)+iR.x*40.;' +
          'bool rt=aP>1.5&&aP<2.5||aP>5.5&&aP<7.5,lt=aP>2.5&&aP<3.5||aP>7.5&&aP<8.5;if(aP>5.5&&aP<6.5&&iR.y<.5)transformed=vec3(0.,1.,0.);else if(rt||lt){float s=rt?1.:-1.;float a=s*(.16+ch*(2.3+.38*sin(ph+s)));vec2 c0=vec2(s*.31,1.42),q=transformed.xy-c0;transformed.xy=c0+mat2(cos(a),sin(a),-sin(a),cos(a))*q;}' +
          'if(aP>4.5&&aP<5.5&&fract(iR.x*7.)<.4&&transformed.y<1.9)transformed.y-=.16;transformed.y+=abs(sin(ph))*.24*ch;transformed.x+=sin(ph*.5)*.05*transformed.y*(.3+ch);}');
    }; return pm;
  }
  /* list: [x, y, z, turn] in world places */
  function people(list, shirts, rnd) {
    if (!list.length) return null; var g = person().clone(), n = list.length, m = new T.InstancedMesh(g, peopleMat(), n), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), c = new T.Color(), arr = { iS: new Float32Array(n * 3), iK: new Float32Array(n * 3), iP: new Float32Array(n * 3), iH: new Float32Array(n * 3), iR: new Float32Array(n * 2) }, one = function (L2) { return L2[Math.floor(rnd() * L2.length)]; };
    list.forEach(function (p, i) { var s = 1.02 + rnd() * .3 - (rnd() < .22 ? .34 : 0); M.compose(new T.Vector3(p[0], p[1], p[2]), q.setFromAxisAngle(up, p[3] + (rnd() - .5) * .5), new T.Vector3(s, s, s)); m.setMatrixAt(i, M); c.set(one(shirts)).toArray(arr.iS, i * 3); c.set(one(SKIN)).toArray(arr.iK, i * 3); c.set(one(PANT)).toArray(arr.iP, i * 3); c.set(one(HAIR)).toArray(arr.iH, i * 3); arr.iR[i * 2] = rnd(); arr.iR[i * 2 + 1] = rnd() < .24 ? 1 : 0; });
    Object.keys(arr).forEach(function (k) { g.setAttribute(k, new T.InstancedBufferAttribute(arr[k], k === 'iR' ? 2 : 3)); }); m.userData.live = true; m.computeBoundingSphere(); m.boundingSphere.radius += 3; return m;
  }
  /* stands and groups along the barrier. c = the drawing tools of game.js */
  W.STANDS = [.03, .36, .69];
  W.crowd = function (c) {
    var E = c.ROAD_W / 2 + 7.6, rnd = c.mulberry(c.seed * 313), full = { low: .34, mid: .7, high: 1 }[c.q] || .7, col = new T.Color(c.lv.col).getHex(), con = L.mat({ color: c.deco === 'harbour' ? 0x6a6580 : 0xd8dce3 }), seat = L.mat({ color: c.deco === 'harbour' ? 0xb8472f : c.deco === 'valley' ? 0x2f6f5a : col, roughness: .6 }), post = L.mat({ color: 0x3a4152, roughness: .5, metalness: .6 }), top = L.mat({ color: c.deco === 'harbour' ? 0xe06a3a : 0xfff4e2, roughness: .6 }), shirts = c.deco === 'harbour' ? [0xff8a3a, 0xffc24b, 0xf2efe6, 0x3fa7a0, 0xd8455a, 0x5c7be0] : c.deco === 'valley' ? [0xc8442f, 0xf2efe6, 0x2f7f6a, 0xf0b63a, 0x3a6fb0, 0x8a4b8f] : [col, 0x3d8bfd, 0xffc83d, 0x22a866, 0xf4f1ea, 0xff7a3d, 0x7c4dff], v = new T.Vector3();
    var face = function (o, u, off) { c.place(o, u, off, 0); if (off < 0) o.rotation.y += Math.PI; return o; };   // the road is on the +x side of every stand
    W.STANDS.forEach(function (u, k) {
      var gs = new T.Group(), rows = k ? 4 : 6, len = k ? 28 : 44, pts = [];
      for (var r = 0; r < rows; r++) { var h = .8 + r * .8, st = c.mesh(new T.BoxGeometry(1.7, h, len), con, true); st.position.set(-r * 1.7, h / 2, 0); gs.add(st); var se = c.mesh(new T.BoxGeometry(.55, .26, len - 1), seat); se.position.set(-r * 1.7 - .55, h + .13, 0); gs.add(se); for (var i = 0; i < len / 1.25 - 1; i++) if (rnd() < .86 * full) pts.push([-r * 1.7 + .1, h, -len / 2 + 1.2 + i * 1.25 + (rnd() - .5) * .3]); }
      var W0 = rows * 1.7 + 2.4, roof = c.mesh(new T.BoxGeometry(W0, .3, len + 2), top, true); roof.position.set(-rows * .85 + .6, rows * .8 + 5.6, 0); roof.rotation.z = -.09; gs.add(roof); for (i = 0; i < 4; i++) { var pl = c.mesh(new T.CylinderGeometry(.2, .2, rows * .8 + 5.6, 8), post, true); pl.position.set(-rows * 1.7 + .2, (rows * .8 + 5.6) / 2, -len / 2 + 1 + i * (len - 2) / 3); gs.add(pl); }
      face(gs, u, k === 1 ? -(E + 4) : E + 4); c.WORLD.add(gs); gs.updateMatrixWorld(true); var ry = gs.rotation.y + Math.PI / 2; c.WORLD.add(people(pts.map(function (p) { v.set(p[0], p[1], p[2]).applyMatrix4(gs.matrixWorld); return [v.x, v.y, v.z, ry]; }), shirts, rnd));
    });
    // groups standing at the barrier, more of them where the road bends
    var N = c.SAMPLES, out = [[], [], [], []], o = new T.Object3D(); for (var k = 0; k < N; k += 4) { var a = c.TRACK.T[k], b = c.TRACK.T[(k + 24) % N], bend = Math.abs(a.x * b.z - a.z * b.x), u = k / N; if (W.STANDS.some(function (s) { return Math.abs(s - u) < .03; })) continue; if (Math.sin(k * .045 + c.seed) < .25 - bend * 1.3) continue; [-1, 1].forEach(function (s) { for (var j = 0; j < 2; j++) if (rnd() < .5 * full) { face(o, u + rnd() * .003, s * (E + 1 + j * 1.05 + rnd() * .4)); out[Math.floor(u * 4)].push([o.position.x, 0, o.position.z, o.rotation.y + Math.PI / 2]); } }); }
    out.forEach(function (l) { var m = people(l, shirts, rnd); if (m) c.WORLD.add(m); });
  };

  /* ---------- weather made of small lines or flakes around the camera ---------- */
  function fall(n, o) {
    var g = new T.BufferGeometry(), k = o.line ? 2 : 1, p = new Float32Array(n * 3 * k), e = new Float32Array(n * k); for (var i = 0; i < n; i++) { var x = Math.random(), y = Math.random(), z = Math.random(); for (var j = 0; j < k; j++) { p.set([x, y, z], (i * k + j) * 3); e[i * k + j] = j; } }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aE', new T.BufferAttribute(e, 1)); var u = { uT: L.time, uC: { value: new T.Vector3() }, uA: { value: 0 }, uK: { value: new T.Color(o.color) }, uK2: { value: new T.Color(o.color2 || o.color) } };
    var V = 'uniform float uT;uniform vec3 uC;attribute float aE;varying float vA,vM;void main(){vec3 B=vec3(' + o.box + ');vec3 q=position*B+' + (o.line ? 'vec3(-uT*5.,-uT*(34.+position.x*10.),-uT*2.)' : 'vec3(uT*1.6+sin(uT*.8+position.y*20.)*1.6,-uT*(1.2+position.x*1.3),cos(uT*.7+position.x*20.)*1.4)') + ';q=uC+mod(q-uC+B*.5,B)-B*.5;' + (o.line ? 'q+=aE*vec3(.16,1.15,.07);' : '') + 'vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;' + (o.line ? '' : 'gl_PointSize=min(16.,190./-v.z);') + 'vA=smoothstep(B.x*.55,B.x*.2,-v.z);vM=fract(position.x*7.);}';
    var F = o.line ? 'uniform float uA;uniform vec3 uK;varying float vA;void main(){gl_FragColor=vec4(uK,vA*uA*.42);}' : 'uniform float uA,uT;uniform vec3 uK,uK2;varying float vA,vM;void main(){vec2 p=gl_PointCoord-.5;float a=uT*(1.+vM)+vM*6.;p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;float d=length(p*vec2(1.,2.1));if(d>.42)discard;gl_FragColor=vec4(mix(uK,uK2,vM),vA*uA);}';
    var m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: V, fragmentShader: F }), ob = o.line ? new T.LineSegments(g, m) : new T.Points(g, m); ob.frustumCulled = false; ob.userData.live = true; ob.visible = false; return { mesh: ob, tick: function (c, a) { u.uC.value.copy(c); u.uA.value = a; ob.visible = a > .01; } };
  }
  /* the space inside the loop: water that follows the road at a distance */
  function basin(c, gap, color, wave) {
    var s = new T.Shape(), n = 90; for (var i = 0; i <= n; i++) { var a = i / n * Math.PI * 2, r = c.radius(a) - gap; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.25, -Math.sin(a) * r); }
    var w = L.water(10, color, 1), g = new T.ShapeGeometry(s, 1), uv = g.attributes.uv; for (i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 26, uv.getY(i) / 26); w.geometry = g; w.position.y = .02; w.material.polygonOffset = true; w.material.polygonOffsetFactor = -2; w.material.normalScale.set(wave, wave); w.userData.live = true; c.WORLD.add(w); return w;
  }
  var outer = -1;   // the outside of the loop is on the minus side of the road

  /* ---------- Lantern Harbour ---------- */
  function harbour(c) {
    var E = c.ROAD_W / 2 + 7.6, rnd = c.mulberry(c.seed * 71), len = c.TRACK.len, WLD = c.WORLD, i, high = c.q === 'high', low = c.q === 'low';
    basin(c, 42, 0x24427c, .5);
    // the edge of the quay, with lamps in the water's light
    var stone = L.mat({ color: 0x77728c }), dark = L.mat({ color: 0x2b2a3d, roughness: .5, metalness: .4 }), wood = L.mat({ color: 0x7a4a30 }), cream = L.mat({ color: 0xffefd8, roughness: .6 }), coral = L.mat({ color: 0xe2553d, roughness: .55 }), gl = glowMat(0xffc169, 2.4), n = 84;
    for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2, a2 = (i + 1) / n * Math.PI * 2, r = c.radius(a) - 41.5, r2 = c.radius(a2) - 41.5, x = Math.cos(a) * r * 1.25, z = Math.sin(a) * r, x2 = Math.cos(a2) * r2 * 1.25, z2 = Math.sin(a2) * r2, d = Math.hypot(x2 - x, z2 - z), q = c.mesh(new T.BoxGeometry(1.4, .7, d + .5), stone, true); q.position.set((x + x2) / 2, .3, (z + z2) / 2); q.rotation.y = Math.atan2(x2 - x, z2 - z); WLD.add(q); if (i % 3 === 0) { var bo = c.mesh(new T.CylinderGeometry(.35, .45, 1.1, 8), dark, true); bo.position.set(x, 1.1, z); WLD.add(bo); } }
    // houses on the outside: shops with lit windows and striped awnings, taller houses behind them
    var fac = ['#e2a06c', '#d98973', '#e8c48a', '#b7848f', '#8f9bb5', '#d6b59a'].map(function (b, k) { return c.facade(k + 21, b); }), roofs = [0x8e3f3a, 0x6b3f55, 0x4a4a72, 0xa5573a].map(function (h) { return L.mat({ color: h, roughness: .8 }); }), shop = glowMat(0xffcf8a, 1.5), awn = [['#e2553d', '#fff1dc'], ['#2f8f86', '#fff1dc'], ['#e9a93a', '#fff6e6']].map(function (k) { return L.mat({ map: c.canvasTex(128, 32, function (g, w, h) { for (var j = 0; j < 8; j++) { g.fillStyle = k[j % 2]; g.fillRect(j * 16, 0, 16, h); } }), roughness: .7, side: T.DoubleSide }); });
    var gable = function (w, h, d) { var s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath(); var g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
    var house = function (u, off, w, h, d, k, front) { var g = new T.Group(), b = c.mesh(new T.BoxGeometry(d, h, w), fac[k % fac.length], true); b.position.y = h / 2; g.add(b); var ro = c.mesh(gable(d + 1.2, 2.6 + (k % 3), w + .8), roofs[k % 4], true); ro.position.y = h; g.add(ro); if (front) { var sh = c.mesh(new T.BoxGeometry(.3, 2.7, w * .72), shop); sh.position.set(d / 2 + .1, 1.7, 0); g.add(sh); var aw = c.mesh(new T.BoxGeometry(2.4, .12, w * .84), awn[k % 3], true); aw.position.set(d / 2 + 1.1, 3.6, 0); aw.rotation.z = -.28; g.add(aw); var ch = c.mesh(new T.BoxGeometry(.9, 2.2, .9), roofs[(k + 1) % 4], true); ch.position.set(-1, h + 2.6, w * .2); g.add(ch); } c.place(g, u, off, 0); if (off < 0) g.rotation.y += Math.PI; if (c.nearTrack(g.position.x, g.position.z, E + d / 2 + 1)) return; WLD.add(g); };
    var hn = Math.floor(len / 13.5); for (i = 0; i < hn; i++) { var u = (i + .5) / hn; if (Math.abs(u - W.STANDS[1]) < .024) continue; var hh = 8 + rnd() * 7, k = Math.floor(rnd() * 12); house(u, outer * (E + 10.5 + rnd() * 2), 11 + rnd() * 2.2, hh, 9, k, true); if (!low) house(u + .4 / hn, outer * (E + 25 + rnd() * 6), 12, hh + 5 + rnd() * 9, 11, k + 3, false); }
    // strings of paper lanterns over the road, and their light on the wet street
    var strings = Math.floor(len / (low ? 74 : 46)), lan = [], streak = [], M = new T.Matrix4(), O = new T.Object3D(), pole = L.mat({ color: 0x3b3550, roughness: .5, metalness: .5 }), wire = [];
    W.lightAt = []; for (i = 0; i < strings; i++) { u = (i + .5) / strings; W.lightAt.push(u); [-1, 1].forEach(function (s) { var p = c.mesh(new T.CylinderGeometry(.16, .24, 10.5, 7), pole, true); c.place(p, u, s * (E + .9), 5.25); WLD.add(p); }); for (var j = 0; j < 9; j++) { var t = (j + .5) / 9 * 2 - 1, y = 7.6 + 2.5 * t * t; c.place(O, u, t * (E + .9), y); O.scale.set(1, .86, 1); O.updateMatrix(); lan.push([O.matrix.clone(), (i + j) % 3]); if (j % 2 === 0) { c.place(O, u, t * (E + .9) * .9, .09); streak.push(O.position.clone(), O.rotation.y); } wire.push(O.position.clone().setY(y + .75)); } }
    // a paper lantern: ribs, a brighter middle, dark caps
    var ribs = c.canvasTex(8, 64, function (g, w, h) { for (var y = 0; y < h; y++) { var e = Math.abs(y / h - .5) * 2, l = Math.round((1 - e * e * .62) * (y % 8 < 1.500 ? .55 : 1) * 255); g.fillStyle = e > .86 ? '#2a1a1a' : 'rgb(' + l + ',' + Math.round(l * .93) + ',' + Math.round(l * .84) + ')'; g.fillRect(0, y, w, 1); } }), LG = new T.SphereGeometry(.56, 14, 12); LG.scale(1, 1.12, 1);
    function paper(m) { m.map = ribs; m.emissiveMap = ribs; return m; }
    [[0xffa63d, 1.9], [0xff6a48, 1.7], [0xffd68a, 2]].forEach(function (g, k) { var L2 = lan.filter(function (l) { return l[1] === k; }), m = new T.InstancedMesh(LG, paper(glowMat(g[0], g[1])), L2.length); L2.forEach(function (l, i) { m.setMatrixAt(i, l[0]); }); m.userData.live = true; m.computeBoundingSphere(); WLD.add(m); });
    var sg = new T.PlaneGeometry(2.4, 11); sg.rotateX(-Math.PI / 2); var sm = new T.MeshBasicMaterial({ map: c.canvasTex(32, 128, function (g, w, h) { var q = g.createRadialGradient(16, 64, 0, 16, 64, 62); q.addColorStop(0, 'rgba(255,176,92,.9)'); q.addColorStop(1, 'rgba(255,140,60,0)'); g.scale(1, 1); g.fillStyle = q; g.save(); g.translate(16, 0); g.scale(.25, 1); g.translate(-16, 0); g.fillRect(-60, 0, 160, h); g.restore(); }), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), si = new T.InstancedMesh(sg, sm, streak.length / 2); for (i = 0; i < streak.length; i += 2) { O.position.copy(streak[i]); O.rotation.set(0, streak[i + 1], 0); O.scale.set(1, 1, 1); O.updateMatrix(); si.setMatrixAt(i / 2, O.matrix); } si.userData.live = true; si.renderOrder = 3; si.computeBoundingSphere(); WLD.add(si); now.streak = sm;
    // boats, the lighthouse and its turning light
    now.boats = []; for (i = 0; i < (low ? 4 : 9); i++) { a = i / 9 * 6.28 + rnd(); r = (c.radius(a) - 54) * (.55 + rnd() * .42); var g = new T.Group(), hu = c.mesh(L.rbox(3, 1.5, 8, .7), [coral, cream, L.mat({ color: 0x2f7f8f })][i % 3], true); hu.position.y = .6; g.add(hu); var ca = c.mesh(L.rbox(2, 1.5, 2.6, .3), cream, true); ca.position.set(0, 1.9, -1.2); g.add(ca); var ma = c.mesh(new T.CylinderGeometry(.09, .12, 8, 6), wood, true); ma.position.set(0, 5, .8); g.add(ma); var la = c.mesh(new T.SphereGeometry(.4, 8, 6), gl); la.position.set(0, 7, .8); g.add(la); g.position.set(Math.cos(a) * r * 1.25, 0, Math.sin(a) * r); g.rotation.y = rnd() * 6; g.userData = { live: true, p: rnd() * 6 }; L.merge(g, 1e4); now.boats.push(g); WLD.add(g); }
    var lh = new T.Group(), rk = c.mesh(L.lump(9, 3, 2), L.mat({ color: 0x5a5570 }), true); rk.scale.y = .35; lh.add(rk); for (i = 0; i < 5; i++) { var se = c.mesh(new T.CylinderGeometry(2.7 - (i + 1) * .24, 2.7 - i * .24, 4.4, 18), i % 2 ? coral : cream, true); se.position.y = 4 + i * 4.4; lh.add(se); } var gal = c.mesh(new T.CylinderGeometry(2.3, 2.3, .4, 18), dark, true); gal.position.y = 24.4; lh.add(gal); var lam = c.mesh(new T.CylinderGeometry(1.1, 1.1, 2.4, 12), glowMat(0xffe2a0, 4)); lam.position.y = 25.8; lh.add(lam); var cap = c.mesh(new T.ConeGeometry(1.7, 1.8, 16), coral, true); cap.position.y = 27.9; lh.add(cap); WLD.add(lh);
    var bg = new T.ConeGeometry(9, 120, 20, 1, true); bg.translate(0, -60, 0); bg.rotateX(-Math.PI / 2); var bmat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'varying float d;void main(){d=clamp(length(position)/120.,0.,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float d;void main(){gl_FragColor=vec4(1.,.86,.6,.13*pow(1.-d,1.6));}' }); now.beam = new T.Mesh(bg, bmat); now.beam.position.y = 25.8; now.beam.userData.live = true; now.beam.frustumCulled = false; WLD.add(now.beam);
    // windows of the far town on the hills
    var pt = []; for (i = 0; i < (high ? 900 : 420); i++) { a = rnd() * 6.283; r = 430 + rnd() * 120; pt.push(Math.cos(a) * r, 3 + Math.pow(rnd(), 1.7) * 26, Math.sin(a) * r); } var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pt, 3)); var ps = new T.Points(pg, new T.PointsMaterial({ color: 0xffcf8a, size: 2.6, fog: false, transparent: true, opacity: .8 })); ps.userData.live = true; WLD.add(ps);
    now.air = fall(low ? 500 : high ? 2200 : 1300, { line: true, box: '56.,30.,56.', color: 0xbfd2ff }); WLD.add(now.air.mesh);
    now.warm = low ? null : new T.PointLight(0xffa860, 0, 46, 1.6); if (now.warm) WLD.add(now.warm);
  }

  /* ---------- Golden Valley ---------- */
  function valley(c) {
    var E = c.ROAD_W / 2 + 7.6, rnd = c.mulberry(c.seed * 53), WLD = c.WORLD, i, j, low = c.q === 'low', len = c.TRACK.len;
    basin(c, 46, 0x5f9fb8, .3);
    var gold = L.mat({ color: 0xe0b44c, roughness: .95 }), gold2 = L.mat({ color: 0xc8963a, roughness: .95 }), green = L.mat({ color: 0x7f9a4a, roughness: .95 }), white = L.mat({ color: 0xfff6e4, roughness: .7 }), red = L.mat({ color: 0xb5452f, roughness: .75 }), wood = L.mat({ color: 0x8a5c36 }), cyp = L.mat({ color: 0x3f6a45, roughness: .95 }), hay = L.mat({ color: 0xe9c566, roughness: 1 });
    // stepped fields on the outside
    for (i = 0; i < 22; i++) { var u = (i + rnd() * .5) / 22, off = -(E + 46 + rnd() * 36), g = new T.Group(), R = 26 + rnd() * 12; for (j = 0; j < 5; j++) { var st = c.mesh(new T.CylinderGeometry(R * (1 - j * .17), R * (1 - j * .17) + 1.2, 2.6, 26), [gold, green, gold2][(i + j) % 3], true); st.position.set(-j * 2.2, 1.2 + j * 2.5, 0); g.add(st); } c.place(g, u, off, 0); g.scale.z = 1.35; if (c.nearTrack(g.position.x, g.position.z, R * 1.35 + E + 3)) continue; WLD.add(g); if (i % 3 === 0) mill(g.position.x, 13.6, g.position.z, g.rotation.y); }
    function mill(x, y, z, ry) { var m = new T.Group(), b = c.mesh(new T.CylinderGeometry(2, 3, 11, 12), white, true); b.position.y = 5.5; m.add(b); var ro = c.mesh(new T.ConeGeometry(2.7, 3.2, 12), red, true); ro.position.y = 12.5; m.add(ro); m.position.set(x, y, z); m.rotation.y = ry; WLD.add(m); var s = new T.Group(); for (var k = 0; k < 4; k++) { var bl = new T.Group(), ar = c.mesh(new T.BoxGeometry(.24, 7, .2), wood, true); ar.position.y = 3.5; bl.add(ar); var sl = c.mesh(new T.BoxGeometry(1.5, 5.2, .08), white, true); sl.position.set(.75, 4.2, 0); bl.add(sl); bl.rotation.z = k * Math.PI / 2; s.add(bl); } L.merge(s, 1e4); s.position.set(x, y + 10.4, z); s.rotation.order = 'YXZ'; s.rotation.y = Math.atan2(-x, -z); s.translateZ(3.1); s.userData = { live: true, spin: .4 + rnd() * .3 }; now.mills.push(s); WLD.add(s); }
    // farmhouses, hay and rows of cypress by the road
    for (i = 0; i < 9; i++) { g = new T.Group(); var b = c.mesh(L.rbox(9, 6, 13, .3), white, true); b.position.y = 3; g.add(b); var s2 = new T.Shape(); s2.moveTo(-5.4, 0); s2.lineTo(0, 4); s2.lineTo(5.4, 0); var ex = new T.ExtrudeGeometry(s2, { depth: 14.4, bevelEnabled: false }); ex.translate(0, 5.9, -7.2); g.add(c.mesh(ex, red, true)); for (j = -1; j < 2; j++) { var wi = c.mesh(new T.BoxGeometry(.2, 1.7, 1.4), L.mat({ color: 0x4a6d8a, roughness: .3 })); wi.position.set(4.55, 3.2, j * 3.6); g.add(wi); } c.place(g, (i + .35) / 9, (i % 2 ? 1 : -1) * (E + 15), 0); if (i % 2 === 0) g.rotation.y += Math.PI; if (!c.nearTrack(g.position.x, g.position.z, E + 8) && !W.STANDS.some(function (s) { return Math.abs(s - (i + .35) / 9) < .045; })) WLD.add(g); }
    var HB = new T.CylinderGeometry(1.5, 1.5, 2, 16); HB.rotateZ(Math.PI / 2); for (i = 0; i < 60; i++) { var h = c.mesh(HB, hay, true); u = rnd(); if (W.STANDS.some(function (s) { return Math.abs(s - u) < .04; })) continue; c.place(h, u, (rnd() < .5 ? -1 : 1) * (E + 5 + rnd() * 16), 1.5); h.rotation.y += rnd() * 3; WLD.add(h); }
    var CG = new T.SphereGeometry(1, 10, 8); CG.scale(1.25, 5.4, 1.25); var cn = Math.floor(len / 17); for (i = 0; i < cn; i++) { if (Math.sin(i * .5) < -.1 || W.STANDS.some(function (s) { return Math.abs(s - i / cn) < .045; })) continue; [-1, 1].forEach(function (s) { var t = c.mesh(CG, cyp, true); c.place(t, i / cn, s * (E + 4.4), 5.2); t.scale.setScalar(.85 + rnd() * .3); WLD.add(t); }); }
    now.air = fall(low ? 120 : 420, { box: '60.,26.,60.', color: 0xe88a2e, color2: 0xf6c944 }); WLD.add(now.air.mesh);
    // birds
    var bgm = new T.BufferGeometry(); bgm.setAttribute('position', new T.Float32BufferAttribute([0, 0, .5, -1.6, .35, -.2, 0, 0, -.3, 0, 0, .5, 0, 0, -.3, 1.6, .35, -.2], 3)); bgm.computeVertexNormals(); var bm = new T.MeshBasicMaterial({ color: 0x4a4038, side: T.DoubleSide }); now.birds = new T.Group(); for (i = 0; i < 13; i++) { var bi = new T.Mesh(bgm, bm); bi.position.set((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 3.2, Math.random(), -Math.ceil(i / 2) * 2.6); now.birds.add(bi); } now.birds.userData.live = true; WLD.add(now.birds);
  }

  W.build = function (id, c) { now = { id: id, lamps: c.LAMPS, mills: [], boats: [] }; W.lightAt = null; if (id === 'harbour') harbour(c); else if (id === 'valley') valley(c); };
  W.start = function (id) { var s = SKY[id]; return s ? s.from : 0; };
  /* once per frame. k: how much of the race is done, 0 to 1. o: camera, me (place), u (where on the road), road (material), scene, cheer 0..1 */
  W.tick = function (dt, k, o) {
    uMe.value.copy(o.me); uAll.value += ((o.cheer || 0) - uAll.value) * Math.min(1, dt * 3); if (!now) return; var t = L.time.value, s = SKY[now.id];
    if (s) o.look.want = s.from + (s.to - s.from) * Math.min(1, k * 1.15);
    if (now.id === 'harbour') {
      var wet = W.wet = o.menu ? .75 : Math.min(1, Math.max(0, (k - .1) / .3)), rain = o.menu ? .5 : Math.min(1, Math.max(0, (k - .16) / .3)); if (o.road) { o.road.roughness = .8 - .62 * wet; o.road.envMapIntensity = .5 + .9 * wet; o.road.color.setScalar(1 - .34 * wet); } if (now.streak) now.streak.opacity = .16 + .5 * wet; now.air.tick(o.camera.position, o.calm ? rain * .5 : rain);
      now.beam.rotation.y = t * .35; now.boats.forEach(function (b) { b.position.y = Math.sin(t * .9 + b.userData.p) * .25; b.rotation.z = Math.sin(t * .8 + b.userData.p) * .05; });
      if (now.warm) { var best = 1; W.lightAt.forEach(function (u) { var d = Math.abs(u - o.u); best = Math.min(best, d, 1 - d); }); now.warm.position.copy(o.me); now.warm.position.y = 7; now.warm.intensity = 60 + 240 * Math.max(0, 1 - best * 140); }
      o.scene.fog.near = 90; o.scene.fog.far = 560 - 170 * rain;
    } else if (now.id === 'valley') {
      W.wet = 0; var m = o.menu ? .45 : 1 - Math.min(1, k * 2.4); o.scene.fog.near = 150 - 128 * m; o.scene.fog.far = 640 - 330 * m; now.air.tick(o.camera.position, o.menu ? .8 : Math.min(1, .25 + k)); now.mills.forEach(function (w) { w.rotation.z += dt * w.userData.spin; });
      now.birds.position.set(Math.cos(t * .05) * 170, 46, Math.sin(t * .05) * 150); now.birds.rotation.y = -t * .05; now.birds.children.forEach(function (b, i) { b.scale.y = Math.sin(t * 7 + i) * 1.3; });
    } else W.wet = 0;
  };

  /* ---------- looks for the player's own kart: earned with stars, no effect on speed ---------- */
  W.LOOKS = {
    paint: [['own', 'Own colour', 0], ['teal', 'Lagoon', 0, 0x17a398], ['coral', 'Coral', 0, 0xf2603f], ['night', 'Midnight', 2, 0x232a63], ['lime', 'Lime', 4, 0x9ccc2e], ['rose', 'Rose', 7, 0xe5679a], ['gold', 'Gold', 11, 0xe7ae2f]],
    rim: [['steel', 'Steel', 0, 0xd9dee6], ['cream', 'Cream', 1, 0xfff0d2], ['red', 'Red', 3, 0xd9402f], ['blue', 'Blue', 5, 0x2f7fe0], ['brass', 'Brass', 9, 0xd9a441]],
    hat: [['none', 'No hat', 0], ['flag', 'Little flag', 0], ['prop', 'Propeller', 3], ['pine', 'Pineapple', 6], ['star', 'Star', 10], ['crown', 'Crown', 14]],
    trail: [['fire', 'Fire', 0, 0xff8a1e, 0xfff2b0], ['ice', 'Ice', 2, 0x3da9ff, 0xe6f7ff], ['leaf', 'Leaf', 5, 0x4bc24a, 0xf0ffd0], ['violet', 'Violet', 8, 0xa060ff, 0xffe0ff]]
  };
  W.look = function (slot, id) { return W.LOOKS[slot].filter(function (l) { return l[0] === id; })[0] || W.LOOKS[slot][0]; };
  W.hat = function (id, add) {   // add(geometry, material, x, y, z): on top of the helmet
    var gold = L.mat({ color: 0xf0b93a, roughness: .28, metalness: .75 }), red = L.mat({ color: 0xe0452f }), i, m;
    if (id === 'flag') { add(new T.CylinderGeometry(.04, .04, 1.5, 6), L.mat({ color: 0xd9dee6, metalness: .6, roughness: .3 }), 0, 5.6, .1); add(new T.BoxGeometry(.9, .5, .04), L.mat({ color: 0xffc24b }), .47, 6.08, .1); }
    if (id === 'prop') { add(new T.SphereGeometry(.2, 12, 8), red, 0, 5.05, .06); add(new T.CylinderGeometry(.05, .05, .5, 6), gold, 0, 5.3, .06); for (i = 0; i < 2; i++) { m = add(new T.CapsuleGeometry(.12, 1.1, 3, 8), i ? L.mat({ color: 0x2f7fe0 }) : gold, 0, 5.56, .06); m.rotation.z = Math.PI / 2; m.rotation.y = i * Math.PI / 2; m.scale.z = .5; } }
    if (id === 'pine') { m = add(new T.SphereGeometry(.42, 14, 10), L.mat({ color: 0xf0a82e, roughness: .9 }), 0, 5.35, .06); m.scale.y = 1.25; for (i = 0; i < 7; i++) { m = add(new T.ConeGeometry(.13, .75, 5), L.mat({ color: 0x3f9a4a }), Math.cos(i) * .12, 6.05, .06 + Math.sin(i) * .12); m.rotation.set(Math.sin(i) * .5, 0, -Math.cos(i) * .5); } }
    if (id === 'star') { var s = new T.Shape(); for (i = 0; i < 10; i++) { var a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .28 : .62; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } var g = new T.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }); add(g, gold, 0, 5.7, 0); }
    if (id === 'crown') { m = add(new T.CylinderGeometry(.62, .56, .42, 16, 1, true), gold, 0, 5.15, .06); m.material.side = T.DoubleSide; for (i = 0; i < 8; i++) { var b = i * Math.PI / 4; add(new T.ConeGeometry(.15, .42, 6), gold, Math.cos(b) * .6, 5.52, .06 + Math.sin(b) * .6); add(new T.SphereGeometry(.07, 8, 6), i % 2 ? red : L.mat({ color: 0x3da9ff }), Math.cos(b) * .6, 5.78, .06 + Math.sin(b) * .6); } }
  };
  return W;
})();
