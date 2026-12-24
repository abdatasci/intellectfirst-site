/* IF World · vehicle physics (cannon-es). No graphics here, so the tests can drive the car in Node.
   A box chassis on four spring-and-damper wheels, with arcade help: extra grip, air control and automatic righting. */
import * as C from 'cannon-es';
import { BOUNDS, SOLIDS, BARRIERS, RAMPS, LOOSE, PARK, height } from './world.js';

export const STEP = 1 / 60;
const LOOSE_SHAPE = { cone: { h: 0.7, m: 4 }, crate: { h: 1, m: 24 }, barrel: { h: 1, m: 18 } };

export class Drive {
  constructor(opts = {}) {
    const w = this.world = new C.World({ gravity: new C.Vec3(0, -13, 0) });
    w.broadphase = new C.NaiveBroadphase(); w.allowSleep = true;
    w.defaultContactMaterial.friction = 0.25; w.defaultContactMaterial.restitution = 0.12;
    this.solidGroup();
    this.loose = [];
    if (opts.loose !== false) LOOSE.forEach(o => this.addLoose(o));
    this.car = this.makeCar();
    this.input = { throttle: 0, brake: 0, steer: 0 };
    this.steer = 0; this.time = 0; this.acc = 0; this.flip = 0; this.air = 0; this.events = [];
    this.body.addEventListener('collide', e => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 2.5) this.events.push({ t: 'hit', v }); });
  }
  static(shape, x, y, z, q) { const b = new C.Body({ mass: 0, shape, position: new C.Vec3(x, y, z) }); if (q) b.quaternion.copy(q); this.world.addBody(b); return b; }
  solidGroup() {
    const yq = a => new C.Quaternion().setFromAxisAngle(new C.Vec3(0, 1, 0), a);
    this.static(new C.Box(new C.Vec3(400, 5, 400)), 0, -5, 0);   // a thick slab: more reliable for wheel rays than an infinite plane
    for (const s of SOLIDS) this.static(new C.Box(new C.Vec3(s.w / 2, s.h / 2, s.d / 2)), s.x, (s.y || 0) + s.h / 2, s.z, yq(s.yaw || 0));
    for (const [x0, z0, x1, z1] of BARRIERS) this.static(new C.Box(new C.Vec3(Math.abs(x1 - x0) / 2 + 0.3, 0.45, Math.abs(z1 - z0) / 2 + 0.3)), (x0 + x1) / 2, 0.45, (z0 + z1) / 2);
    for (const r of RAMPS) {   // a wedge as a convex solid: low edge at the start, lip at the end
      const a = r.w / 2, b = r.l / 2, h = r.h;
      const v = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-a, h, b], [a, h, b]].map(p => new C.Vec3(...p));
      this.static(new C.ConvexPolyhedron({ vertices: v, faces: [[0, 1, 2, 3], [3, 2, 5, 4], [1, 0, 4, 5], [0, 3, 4], [1, 5, 2]] }), r.x, 0, r.z, yq(r.yaw));
    }
    // hill: rows along x, columns along -z (cannon's heightfield lies in its own xy plane)
    const e = 2, nx = Math.round((PARK.x1 - PARK.x0) / e), nz = Math.round((PARK.z1 - PARK.z0) / e), data = [];
    for (let i = 0; i <= nx; i++) { const row = []; for (let j = 0; j <= nz; j++) row.push(height(PARK.x0 + i * e, PARK.z1 - j * e) - 0.02); data.push(row); }
    const hf = new C.Body({ mass: 0, shape: new C.Heightfield(data, { elementSize: e }) });
    hf.position.set(PARK.x0, 0, PARK.z1); hf.quaternion.setFromEuler(-Math.PI / 2, 0, 0); this.world.addBody(hf);
    // edges of the world
    const { x0, x1, z0, z1 } = BOUNDS, W = x1 - x0, D = z1 - z0;
    [[x0 - 1, 0, 1, D], [x1 + 1, 0, 1, D], [0, z0 - 1, W, 1], [0, z1 + 1, W, 1]].forEach(b => this.static(new C.Box(new C.Vec3(b[2] / 2 + 1, 12, b[3] / 2 + 1)), b[0], 12, b[1]));
  }
  addLoose(o) {
    const s = LOOSE_SHAPE[o.k], shape = o.k === 'crate' ? new C.Box(new C.Vec3(0.5, 0.5, 0.5)) : new C.Cylinder(o.k === 'cone' ? 0.08 : 0.32, o.k === 'cone' ? 0.24 : 0.32, s.h, 8);
    const b = new C.Body({ mass: s.m, shape, position: new C.Vec3(o.x, s.h / 2 + 0.01, o.z), angularDamping: 0.35, linearDamping: 0.12, sleepSpeedLimit: 0.3, sleepTimeLimit: 0.4 });
    b.home = { x: o.x, y: s.h / 2 + 0.01, z: o.z }; b.kind = o.k; b.allowSleep = true; this.world.addBody(b); b.sleep(); this.loose.push(b);
  }
  makeCar() {
    const b = this.body = new C.Body({ mass: 1100, angularDamping: 0.32, linearDamping: 0.02, allowSleep: false });
    b.addShape(new C.Box(new C.Vec3(0.92, 0.29, 1.96)), new C.Vec3(0, 0.51, 0));
    b.addShape(new C.Box(new C.Vec3(0.74, 0.32, 1.1)), new C.Vec3(0, 1.05, -0.35));
    const v = new C.RaycastVehicle({ chassisBody: b, indexRightAxis: 0, indexUpAxis: 1, indexForwardAxis: 2 });
    const o = { radius: 0.43, directionLocal: new C.Vec3(0, -1, 0), axleLocal: new C.Vec3(-1, 0, 0), suspensionStiffness: 42, suspensionRestLength: 0.42, maxSuspensionTravel: 0.36, dampingRelaxation: 3.2, dampingCompression: 4.2, maxSuspensionForce: 60000, frictionSlip: 2.6, rollInfluence: 0.12, useCustomSlidingRotationalSpeed: true, customSlidingRotationalSpeed: -30 };
    for (const [x, z] of [[0.83, 1.3], [-0.83, 1.3], [0.83, -1.28], [-0.83, -1.28]]) v.addWheel({ ...o, chassisConnectionPointLocal: new C.Vec3(x, 0.3, z) });
    v.addToWorld(this.world);
    return v;
  }
  place(x, z, yaw) {
    const b = this.body; b.position.set(x, height(x, z) + 0.85, z); b.quaternion.setFromAxisAngle(new C.Vec3(0, 1, 0), yaw);
    b.velocity.setZero(); b.angularVelocity.setZero(); b.interpolatedPosition.copy(b.position); b.interpolatedQuaternion.copy(b.quaternion);
    this.steer = 0; this.flip = 0; this.air = 0;
  }
  resetLoose() { for (const b of this.loose) { b.position.set(b.home.x, b.home.y, b.home.z); b.quaternion.set(0, 0, 0, 1); b.velocity.setZero(); b.angularVelocity.setZero(); b.sleep(); } }
  get forward() { return this.body.quaternion.vmult(new C.Vec3(0, 0, 1)); }
  get up() { return this.body.quaternion.vmult(new C.Vec3(0, 1, 0)); }
  state() {
    const b = this.body, f = this.forward, u = this.up;
    return { x: b.position.x, y: b.position.y, z: b.position.z, yaw: Math.atan2(f.x, f.z), speed: b.velocity.x * f.x + b.velocity.y * f.y + b.velocity.z * f.z, upright: u.y > 0.5, grounded: this.grounded };
  }
  get grounded() { return this.car.wheelInfos.reduce((n, w) => n + (w.isInContact ? 1 : 0), 0); }

  tick() {   // one fixed step
    const { throttle, brake, steer } = this.input, b = this.body, v = this.car, s = this.state(), sp = s.speed, MAX = 23;
    // steering: quick at low speed, gentler when fast
    const lim = 0.56 / (1 + Math.max(0, Math.abs(sp) - 4) * 0.105);
    this.steer += (steer * lim - this.steer) * 0.16;
    v.setSteeringValue(this.steer, 0); v.setSteeringValue(this.steer, 1);
    let force = 0, stop = 0;
    if (throttle > 0) { if (sp < -0.6) stop = 60; else force = throttle * 6400 * Math.max(0, 1 - Math.pow(Math.max(0, sp) / MAX, 2)); }
    if (brake > 0) { if (sp > 0.8) stop = 85 * brake; else force = -4200 * brake * Math.max(0, 1 - Math.pow(Math.abs(Math.min(0, sp)) / 8, 2)); }
    if (!throttle && !brake) { stop = Math.abs(sp) < 1.2 ? 30 : 5; }
    for (let i = 0; i < 4; i++) { v.applyEngineForce(i < 2 ? -force * 0.4 : -force * 0.6, i); v.setBrake(stop, i); }
    const g = this.grounded;
    if (g === 0) {
      if (this.air === 0 && sp > 8 && RAMPS.some(r => Math.hypot(s.x - r.x, s.z - r.z) < r.l * 0.75 + 1.5)) b.velocity.y += 2.6;   // a generous kick off the ramps
      this.air += STEP;
      if (s.upright || b.position.y > height(s.x, s.z) + 1.6) {   // a little air control and self-levelling keep jumps playful, not frustrating
        const u = this.up, k = 5.2;
        b.torque.x += -u.z * -k * 220; b.torque.z += -u.x * k * 220; b.torque.y += steer * 900;
      }
    } else { if (this.air > 0.45) this.events.push({ t: 'land', air: this.air }); this.air = 0; if (g >= 3) b.applyLocalForce(new C.Vec3(0, -Math.abs(sp) * 95, 0), new C.Vec3(0, 0, 0)); }
    // on its side or roof and nearly still: put it back on its wheels
    if (!s.upright && b.velocity.length() < 2.2) { this.flip += STEP; if (this.flip > 1.1) { const y = s.yaw; this.place(s.x, s.z, y); this.events.push({ t: 'righted' }); } } else this.flip = 0;
    this.world.step(STEP); this.time += STEP;
    if (b.position.y < -3) this.events.push({ t: 'lost' });
  }
  advance(dt) { this.acc = Math.min(this.acc + dt, 0.12); let n = 0; while (this.acc >= STEP) { this.tick(); this.acc -= STEP; n++; } return n; }
}
