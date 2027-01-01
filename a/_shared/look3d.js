/* IF Look 3D: one shared visual layer for the academy's Three.js r160 games (IF Kart, Block Quest).
   It only draws: sky with moving clouds, light that changes with the player's progress, physically based materials,
   rounded shapes, water, hills, and automatic detail for slower phones. No game rules live here.
   Everything is made in code: no downloaded pictures, models or fonts. */
window.IFLook = (function () {
  'use strict';
  var T = window.THREE, C = function (c) { return new T.Color(c); }, uTime = { value: 0 };
  function canvas(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
  function tex(w, h, draw, o) { o = o || {}; var t = new T.CanvasTexture(canvas(w, h, draw)); if (!o.data) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (o.pixel) t.magFilter = T.NearestFilter; if (o.repeat) t.repeat.set(o.repeat[0], o.repeat[1]); return t; }

  /* ---------- materials: the same options as before, drawn with real light and soft reflections ---------- */
  function mat(o) { o = Object.assign({ roughness: 0.78, metalness: 0, envMapIntensity: 0.5 }, o); return new T.MeshStandardMaterial(o); }
  function paint(color) { return new T.MeshPhysicalMaterial({ color: color, roughness: 0.32, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.75 }); }

  /* ---------- shapes ---------- */
  var RB = {};
  function rbox(w, h, d, r, s) {   // a box with rounded edges
    r = Math.min(r, w / 2, h / 2, d / 2); s = s || 3; var k = [w, h, d, r, s].join(); if (RB[k]) return RB[k];
    var n = s * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, N = g.attributes.normal, hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, v = new T.Vector3(), c = new T.Vector3();
    var map = function (t, half) { var i = Math.round((t + 0.5) * n); return i <= s ? -half - r * Math.cos(i / s * Math.PI / 2) * 1 : half + r * Math.sin((i - s - 1) / s * Math.PI / 2); };
    for (var i = 0; i < p.count; i++) { v.set(map(p.getX(i), hx), map(p.getY(i), hy), map(p.getZ(i), hz)); c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z))); v.sub(c); if (v.lengthSq() < 1e-9) v.fromBufferAttribute(N, i); v.normalize(); N.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); }
    return (RB[k] = g);
  }
  function lump(r, seed, detail) {   // a soft, uneven ball: tree crowns, bushes, rocks
    var g = new T.IcosahedronGeometry(r, detail == null ? 2 : detail), p = g.attributes.position, v = new T.Vector3();
    for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var u = v.clone().normalize(), k = 1 + 0.13 * Math.sin(u.x * 5 + seed) * Math.cos(u.y * 4 + seed * 2) + 0.09 * Math.sin(u.z * 9 + seed * 3); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); if (detail == null || detail > 1) { var N = g.attributes.normal, w = new T.Vector3(); for (i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); w.fromBufferAttribute(N, i).multiplyScalar(0.25).add(v).normalize(); N.setXYZ(i, w.x, w.y, w.z); } } return g;
  }
  /* Join still objects into a few big ones, by area: far fewer draw calls, so phones stay smooth. */
  function merge(group, cell) {
    cell = cell || 160; group.updateMatrixWorld(true); var B = {}, inv = group.matrixWorld.clone().invert(), gone = [], nm = new T.Matrix3(), M = new T.Matrix4(), v = new T.Vector3(), plain = mat({ color: 0xffffff, vertexColors: true });
    group.children.slice().forEach(function (top) {
      if (top.userData.live) return; var ok = true; top.traverse(function (m) { if (m.isInstancedMesh || (m.isMesh && (Array.isArray(m.material) || m.material.transparent || !m.geometry.attributes.uv))) ok = false; }); if (!ok) return;
      top.traverse(function (m) {
        if (!m.isMesh) return; var c = m.material, flat = !c.map && c.metalness < 0.1 && c.roughness > 0.5 && !c.emissiveIntensity0 && c.isMeshStandardMaterial && !c.isMeshPhysicalMaterial && c.emissive.getHex() === 0; M.multiplyMatrices(inv, m.matrixWorld); v.setFromMatrixPosition(M); var k = (flat ? 'flat' : c.uuid) + '|' + Math.floor(v.x / cell) + '|' + Math.floor(v.z / cell) + '|' + (m.castShadow ? 1 : 0), b = B[k] || (B[k] = { m: flat ? plain : c, s: m.castShadow, p: [], n: [], u: [], c: [], i: [], flat: flat });
        var g = m.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, base = b.p.length / 3, i; nm.getNormalMatrix(M);
        for (i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(U.getX(i), U.getY(i)); if (flat) b.c.push(c.color.r, c.color.g, c.color.b); }
        if (g.index) for (i = 0; i < g.index.count; i++) b.i.push(base + g.index.getX(i)); else for (i = 0; i < P.count; i++) b.i.push(base + i);
      }); gone.push(top);
    });
    gone.forEach(function (o) { group.remove(o); });
    Object.keys(B).forEach(function (k) { var b = B[k], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); if (b.flat) g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); g.setIndex(b.i); var m = new T.Mesh(g, b.m); m.castShadow = b.s; m.receiveShadow = true; m.userData.merged = true; group.add(m); });
  }

  /* ---------- sky ---------- */
  var SKY_F = 'varying vec3 vD;uniform vec3 uTop,uHor,uSunC,uGr,uSun;uniform float uT,uCl,uNight;' +
    'float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}' +
    'float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}' +
    'void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(h,.48));float sd=max(dot(d,uSun),0.);c+=uSunC*(pow(sd,7.)*.16+pow(sd,90.)*.35);' +
    'if(uNight>.01&&d.y>.05){vec2 q=d.xz/(d.y+.3)*60.;float s=h2(floor(q));c+=step(.985,s)*uNight*smoothstep(.45,.0,length(fract(q)-.5))*1.2;}' +
    'c+=uSunC*smoothstep(.9993,.9997,sd)*8.;if(d.y>.01){vec2 u=d.xz/(d.y+.16)*.95+vec2(uT*.006,uT*.002);float f=fb(u),g=fb(u+uSun.xz*.18);float k=smoothstep(.62-uCl*.3,.9-uCl*.25,f)*smoothstep(.01,.16,d.y);vec3 lit=mix(uHor*.82,vec3(1.06)*mix(vec3(1.),uSunC,.45),clamp(.62+(f-g)*2.6,0.,1.));c=mix(c,lit,k*.92);}' +
    'c=mix(c,uGr,smoothstep(.0,-.06,d.y));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
  function Look(renderer) {
    this.r = renderer; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; this.ratio = renderer.getPixelRatio(); this.avg = 16; this.n = 0; this.slow = 0; this.k = 0; this.want = 0; this.dir = new T.Vector3(0.4, 0.8, 0.3); this.pm = new T.PMREMGenerator(renderer);
  }
  /* p: { top, horizon, ground, clouds 0..1, fog: [near, far], range: half-width of the shadow area, az: sun direction, extent, mood: { gold, dusk } } */
  Look.prototype.sky = function (scene, p) {
    var self = this; if (this.dome) { this.dome.geometry.dispose(); this.dome.material.dispose(); }
    var mood = function (m) { return m && { top: C(m.top), hor: C(m.hor), sun: C(m.sun) }; }; this.gold = mood(p.mood && p.mood.gold); this.dusk0 = mood(p.mood && p.mood.dusk);   // a world may bring its own evening colours
    this.p = p; this.scene = scene; this.day = { top: C(p.top), hor: C(p.horizon), gr: C(p.ground) };
    var u = this.u = { uTop: { value: C(p.top) }, uHor: { value: C(p.horizon) }, uSunC: { value: C(0xffffff) }, uGr: { value: C(p.ground) }, uSun: { value: this.dir }, uT: uTime, uCl: { value: p.clouds == null ? 0.5 : p.clouds }, uNight: { value: 0 } };
    var m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=q.xyww;}', fragmentShader: SKY_F });
    this.dome = new T.Mesh(new T.SphereGeometry(10, 32, 20), m); this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome);
    scene.background = null; scene.fog = new T.Fog(p.horizon, p.fog[0], p.fog[1]);
    this.hemi = new T.HemisphereLight(0xffffff, p.ground, 0.55); scene.add(this.hemi);
    var s = this.sun = new T.DirectionalLight(0xffffff, 3), c = s.shadow.camera, R = p.range || 45; s.castShadow = !this.noShadow; s.shadow.mapSize.set(2048, 2048); c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 320; s.shadow.bias = -0.0004; s.shadow.normalBias = 0.05; scene.add(s); scene.add(s.target);
    this.envK = -9; this.k = this.want = 0; this.time(0); return this;
  };
  var GOLD0 = { top: C(0x4f86c9), hor: C(0xffc58a), sun: C(0xffc27c) }, DUSK0 = { top: C(0x27366f), hor: C(0xff9d86), sun: C(0xff8a55) }, NOON = C(0xfff3df);
  /* time of day: 0 = day, 0.6 = golden evening, 1 = dusk */
  Look.prototype.time = function (k) {
    this.k = k; var a = Math.min(1, k / 0.6), b = Math.max(0, (k - 0.6) / 0.4), u = this.u, D = this.day, GOLD = this.gold || GOLD0, DUSK = this.dusk0 || DUSK0, mix3 = function (o, x, y, z) { o.copy(x).lerp(y, a).lerp(z, b); };
    mix3(u.uTop.value, D.top, GOLD.top, DUSK.top); u.uTop.value.lerp(D.top, 0.25 * (1 - b)); mix3(u.uHor.value, D.hor, GOLD.hor, DUSK.hor); mix3(u.uSunC.value, NOON, GOLD.sun, DUSK.sun); u.uNight.value = Math.max(0, b * 1.3 - 0.3);
    var el = (52 - 34 * a - 11 * b) * Math.PI / 180, az = (this.p.az == null ? 0.7 : this.p.az) + a * 0.35; this.dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    this.sun.color.copy(u.uSunC.value); this.sun.intensity = 3.1 - 0.1 * a - 1.5 * b; this.hemi.intensity = 0.55 + 0.35 * a + 0.35 * b; this.hemi.color.copy(u.uTop.value).lerp(C(0xffffff), 0.6); this.scene.fog.color.copy(u.uHor.value); this.r.toneMappingExposure = 0.95 + 0.42 * a + 0.12 * b; this.dusk = b; this.lamps = Math.max(0, a * 0.35 + b);
    if (Math.abs(k - this.envK) > 0.12) this.env();
  };
  Look.prototype.env = function () {   // soft reflections of the current sky on every surface
    this.envK = this.k; var s = new T.Scene(), m = new T.Mesh(this.dome.geometry, this.dome.material); m.frustumCulled = false; s.add(m); var tm = this.r.toneMapping; this.r.toneMapping = T.NoToneMapping; var old = this.rt; this.rt = this.pm.fromScene(s, 0, 0.1, 100); this.r.toneMapping = tm; this.scene.environment = this.rt.texture; if (old) old.dispose();
  };
  /* once per frame: focus = where the player is */
  Look.prototype.tick = function (dt, focus) {
    if (!this.scene) return; uTime.value += dt; if (Math.abs(this.want - this.k) > 0.002) this.time(this.k + (this.want - this.k) * Math.min(1, dt * 0.35));
    var g = this.sun.target.position, st = (this.p.range || 45) / 512; g.set(Math.round(focus.x / st) * st, Math.round(focus.y / st) * st, Math.round(focus.z / st) * st); this.sun.position.copy(g).addScaledVector(this.dir, 140);
    // automatic detail: fewer pixels first, then no shadows
    var now = performance.now(), d = now - (this.last || now); this.last = now; if (d > 0 && d < 250 && !document.hidden) this.avg += (d - this.avg) * 0.04;
    if (++this.n % 100 === 0 && this.n > 200) { if (this.avg > 30) this.slow++; else this.slow = 0; if (this.slow >= 2) { this.slow = 0; if (this.ratio > 0.75) { this.ratio = Math.max(0.7, this.ratio * 0.8); this.r.setPixelRatio(this.ratio); if (this.onresize) this.onresize(); } else if (!this.noShadow) { this.noShadow = true; this.sun.castShadow = false; } } }
  };

  /* ---------- water: moving ripples that catch the sky ---------- */
  function water(size, color, rep) {
    var n = tex(256, 256, function (x, w, h) {
      var im = x.createImageData(w, h), H = function (i, j) { var a = i / w * 6.28318, b = j / h * 6.28318; return Math.sin(a * 3 + 2 * Math.sin(b * 2)) + Math.sin(b * 4 + 1.6 * Math.sin(a * 3)) + 0.6 * Math.sin(a * 7 + b * 5) + 0.5 * Math.sin(b * 9 - a * 4); };
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var dx = H(i + 1, j) - H(i - 1, j), dy = H(i, j + 1) - H(i, j - 1), k = (j * w + i) * 4; im.data[k] = 128 - dx * 170; im.data[k + 1] = 128 - dy * 170; im.data[k + 2] = 235; im.data[k + 3] = 255; } x.putImageData(im, 0, 0);
    }, { data: true, repeat: [rep, rep] });
    var m = new T.MeshStandardMaterial({ color: color, roughness: 0.12, metalness: 0.1, normalMap: n, normalScale: new T.Vector2(0.35, 0.35), transparent: true, opacity: 0.9, envMapIntensity: 1.3 });
    m.onBeforeCompile = function (s) { s.uniforms.uT = uTime; s.fragmentShader = 'uniform float uT;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>').replace('texture2D( normalMap, vNormalMapUv )', 'texture2D( normalMap, vNormalMapUv )'); var w = T.ShaderChunk.normal_fragment_maps.split('texture2D( normalMap, vNormalMapUv )').join('mix(texture2D(normalMap,vNormalMapUv+uT*vec2(.021,.013)),texture2D(normalMap,vNormalMapUv*.61-uT*vec2(.012,.019)),.5)'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', w); };
    var p = new T.Mesh(new T.PlaneGeometry(size, size), m); p.rotation.x = -Math.PI / 2; p.receiveShadow = true; return p;
  }

  /* ---------- a ring of hills or mountains on the horizon ---------- */
  function hills(R, height, colA, colB, seed, cx, cz) {
    var g = new T.BufferGeometry(), P = [], Cc = [], I = [], n = 160, rows = 9, a = C(colA), b = C(colB), c = new T.Color(); cx = cx || 0; cz = cz || 0;
    for (var j = 0; j <= rows; j++) for (var i = 0; i <= n; i++) { var t = i / n * Math.PI * 2, q = j / rows, e = Math.sin(q * Math.PI), h = height * Math.pow(e, 1.25) * (0.42 + 0.34 * Math.sin(t * 3 + seed) * Math.sin(t * 5 + seed * 2) + 0.2 * Math.abs(Math.sin(t * 11 + seed + q * 2)) + 0.12 * Math.sin(t * 23 + q * 7)), r = R + q * R * 0.75; P.push(cx + Math.cos(t) * r, Math.max(-2, h - 1), cz + Math.sin(t) * r); c.copy(a).lerp(b, Math.min(1, Math.max(0, h / height * 1.5 - 0.15 + 0.1 * Math.sin(i * 2.3 + j)))); Cc.push(c.r, c.g, c.b); if (i < n && j < rows) { var k = j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals(); var m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide, flatShading: true })); m.userData.live = true; return m;
  }
  /* grass blades or flowers: many small crossed cards in one draw call */
  function tufts(list, colors, size, flower) {
    var t = tex(64, 64, function (x, w, h) { if (flower) { x.strokeStyle = '#3f8a35'; x.lineWidth = 4; x.beginPath(); x.moveTo(32, 64); x.lineTo(32, 26); x.stroke(); x.fillStyle = '#fff'; for (var a = 0; a < 6; a++) { x.beginPath(); x.arc(32 + Math.cos(a * 1.047) * 10, 20 + Math.sin(a * 1.047) * 10, 7, 0, 7); x.fill(); } x.fillStyle = '#ffd24a'; x.beginPath(); x.arc(32, 20, 6, 0, 7); x.fill(); } else for (var i = 0; i < 15; i++) { var b = 4 + i * 4, l = 20 + (i * 37 % 34), g = 170 + (i * 53 % 80); x.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')'; x.beginPath(); x.moveTo(b - 2.6, h); x.quadraticCurveTo(b, h - l * 0.6, b + (i % 5 - 2) * 4, h - l); x.quadraticCurveTo(b + 2, h - l * 0.5, b + 2.6, h); x.fill(); } });
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping; var g = new T.BufferGeometry(), p = [], n = [], u = [], ix = []; [0, 1.05, 2.1].forEach(function (a, q) { var c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5; p.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s); for (var i = 0; i < 4; i++) n.push(0, 1, 0); u.push(0, 0, 1, 0, 1, 1, 0, 1); q *= 4; ix.push(q, q + 1, q + 2, q, q + 2, q + 3); });
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix);
    var m = new T.MeshStandardMaterial({ map: t, alphaTest: 0.45, side: T.DoubleSide, roughness: 1 }); m.onBeforeCompile = function (s) { s.uniforms.uT = uTime; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec4 w=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(uT*2.+w.x*.7+w.z)*.09*position.y;}'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
    var im = new T.InstancedMesh(g, m, list.length), M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), c = new T.Color(); list.forEach(function (o, i) { var s = size * (0.7 + (i * 31 % 10) / 14); im.setMatrixAt(i, M.compose(new T.Vector3(o[0], o[1], o[2]), q.setFromAxisAngle(Y, i * 1.7), new T.Vector3(s, s * (flower ? 1 : 0.8), s))); im.setColorAt(i, c.set(colors[i % colors.length])); }); im.receiveShadow = true; im.frustumCulled = false; im.userData.live = true; return im;
  }
  /* falling snow around the camera: moved on the graphics chip, amount 0..1 */
  function snow(n) {
    var g = new T.BufferGeometry(), p = new Float32Array(n * 3), i; for (i = 0; i < n * 3; i++) p[i] = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; g.setAttribute('position', new T.BufferAttribute(p, 3));
    var u = { uT: uTime, uC: { value: new T.Vector3() }, uA: { value: 0 } }, m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'uniform float uT;uniform vec3 uC;varying float vA;void main(){vec3 B=vec3(46.,28.,46.);vec3 q=position*B+vec3(sin(uT*.7+position.y*20.)*1.2,-uT*(3.+position.x*2.),cos(uT*.6+position.x*20.));q=uC+mod(q-uC+B*.5,B)-B*.5;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(14.,150./-v.z);vA=smoothstep(24.,12.,-v.z);}', fragmentShader: 'uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,smoothstep(.5,.1,d)*vA*uA*.9);}' }), o = new T.Points(g, m); o.frustumCulled = false; o.userData.live = true;
    return { mesh: o, tick: function (c, a) { u.uC.value.copy(c); u.uA.value = a; o.visible = a > 0.01; } };
  }
  return { snow: snow, Look: Look, mat: mat, paint: paint, rbox: rbox, lump: lump, merge: merge, water: water, hills: hills, tufts: tufts, tex: tex, time: uTime };
})();
