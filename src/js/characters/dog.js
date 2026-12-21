import {
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
} from 'three';
import { toonMaterial } from '../engine/toon.js';
import { capsule, clamp, damp, roundedBox } from '../engine/geometry.js';
import { blobShadowTexture, shadowMesh, vec3 } from './actor.js';
const sin = Math.sin;
const PI = Math.PI;
export class Dog {
  constructor() {
    const t = (this.fur = toonMaterial({ color: '#b5713a', rim: 1.2 }));
    const n = toonMaterial({ color: '#7a4626' });
    const i = toonMaterial({ color: '#f0d9b5' });
    const o = toonMaterial({ color: '#1d1517', rim: 2 });
    const s = new MeshBasicMaterial({ color: '#fff' });
    this.who = 'dog';
    this.root = new Group();
    this.pos = this.root.position;
    this.body = new Group();
    this.head = new Group();
    this.root.add(this.body);
    this.body.add(this.head);
    this.t = 0;
    this.phase = 0;
    this.yaw = this.yawT = 0;
    this.speed = 0;
    this.sit = 0;
    this.sitT = 0;
    this.wag = 1;
    this.low = 0;
    this.lowT = 0;
    this.barkT = 0;
    this.acts = [];
    const a = capsule(0.098, 0.088, 0.25, 18);
    a.rotateX(PI / 2);
    a.translate(0, 0, -0.14);
    this.torso = shadowMesh(a, t);
    this.body.add(this.torso);
    const r = new SphereGeometry(0.082, 16, 12);
    r.scale(0.9, 1, 0.8);
    r.translate(0, -0.022, 0.125);
    this.body.add(shadowMesh(r, i));
    const l = new SphereGeometry(0.105, 24, 18);
    l.scale(1, 0.94, 0.95);
    const c = capsule(0.056, 0.042, 0.07, 14);
    c.rotateX(PI / 2);
    c.translate(0, -0.03, 0.062);
    const h = new SphereGeometry(0.021, 12, 10);
    h.scale(1.2, 0.85, 0.8);
    h.translate(0, -0.012, 0.17);
    this.head.add(shadowMesh(l, t), shadowMesh(c, i), shadowMesh(h, o));
    this.jaw = new Group();
    this.jaw.position.set(0, -0.055, 0.055);
    const u = capsule(0.03, 0.026, 0.058, 12);
    u.rotateX(PI / 2);
    this.jaw.add(shadowMesh(u, i));
    const p = roundedBox(0.034, 0.01, 0.062, 0.005);
    p.translate(0, 0.012, 0.05);
    this.jaw.add(shadowMesh(p, toonMaterial({ color: '#f0808a' })));
    this.head.add(this.jaw);
    this.eyes = [];
    for (const x of [-1, 1]) {
      const b = new SphereGeometry(0.0185, 12, 10);
      const w = shadowMesh(b, o);
      w.position.set(x * 0.046, 0.022, 0.088);
      const T = new Mesh(new SphereGeometry(0.0055, 8, 6), s);
      T.position.set(-0.006, 0.008, 0.016);
      w.add(T);
      this.head.add(w);
      this.eyes.push(w);
    }
    this.ears = [];
    for (const x of [-1, 1]) {
      const b = new Group();
      b.position.set(x * 0.066, 0.07, -0.008);
      const w = capsule(0.038, 0.012, 0.088, 10);
      w.scale(1, 1, 0.45);
      w.rotateZ(-x * 0.45);
      b.add(shadowMesh(w, n));
      this.head.add(b);
      this.ears.push(b);
    }
    const f = new SphereGeometry(0.046, 12, 10);
    f.scale(1, 1, 0.3);
    f.translate(0.04, 0.03, 0.082);
    this.tail = new Group();
    this.tail.position.set(0, 0.055, -0.205);
    const d = new TubeGeometry(
      new CatmullRomCurve3([
        vec3(0, 0, 0),
        vec3(0, 0.07, -0.055),
        vec3(0, 0.135, -0.03),
        vec3(0, 0.15, 0.03),
        vec3(0, 0.115, 0.05),
      ]),
      18,
      0.0215,
      9,
    );
    this.tail.add(shadowMesh(d, t));
    const m = new SphereGeometry(0.0225, 10, 8);
    m.translate(0, 0.115, 0.05);
    this.tail.add(shadowMesh(m, i));
    this.body.add(this.tail);
    const g = new TorusGeometry(0.073, 0.0115, 8, 20);
    g.rotateX(-0.75);
    g.translate(0, 0.055, 0.135);
    this.body.add(shadowMesh(g, toonMaterial({ color: '#e23d4b' })));
    this.legs = [];
    for (const [x, b] of [
      [-0.058, 0.115],
      [0.058, 0.115],
      [-0.058, -0.125],
      [0.058, -0.125],
    ]) {
      const w = new Group();
      const T = capsule(0.032, 0.026, 0.135, 10);
      T.rotateX(PI);
      const S = new SphereGeometry(0.034, 12, 10);
      S.scale(0.95, 0.65, 1.25);
      S.translate(0, -0.146, 0.01);
      w.add(shadowMesh(T, t), shadowMesh(S, i));
      w.position.set(x, 0.168, b);
      this.root.add(w);
      this.legs.push(w);
    }
    const y = (this.blob = new Mesh(new PlaneGeometry(0.42, 0.62).rotateX(-PI / 2), blobShadowTexture()));
    y.position.y = 0.012;
    this.root.add(y);
    this.blink = 2;
    this.mouth = 0.2;
    this.look = null;
    this.ly = 0;
    this.lx = 0;
  }
  headPos(t = vec3()) {
    this.head.updateWorldMatrix(true, false);
    return t.setFromMatrixPosition(this.head.matrixWorld);
  }
  place(t, n, i) {
    this.pos.set(t, 0, n);
    this.yaw = this.yawT = i ?? 0;
    this.path = null;
    this.speed = 0;
  }
  go(t, n, i = 1.6) {
    this.path = { x: t, z: n };
    this.vmax = i;
    this.sitT = 0;
  }
  get moving() {
    return !!this.path;
  }
  face2(t) {
    const n = t.root ? t.root.position : t;
    this.yawT = Math.atan2(n.x - this.pos.x, n.z - this.pos.z);
  }
  lookAt(t) {
    this.look = t;
  }
  bark(t = 2) {
    this.barkT = 0.32 * t;
  }
  update(t) {
    this.t += t;
    const n = this.t;
    if (this.path) {
      const p = this.path.x - this.pos.x;
      const f = this.path.z - this.pos.z;
      const d = Math.hypot(p, f);
      this.speed = damp(this.speed, Math.min(this.vmax, Math.max(0.2, d * 4)), 8, t);
      const m = this.speed * t;
      if (d <= Math.max(m, 0.012)) {
        this.path = null;
      } else {
        this.pos.x += (p / d) * m;
        this.pos.z += (f / d) * m;
        this.yawT = Math.atan2(p, f);
        this.phase += m / 0.2;
      }
    } else {
      this.speed = damp(this.speed, 0, 12, t);
    }
    let i = this.yawT - this.yaw;
    i = Math.atan2(sin(i), Math.cos(i));
    this.yaw += i * (1 - Math.exp(-9 * t));
    this.yaw = Math.atan2(sin(this.yaw), Math.cos(this.yaw));
    this.root.rotation.y = this.yaw;
    const o = clamp(this.speed / 0.5);
    const s = this.phase * PI;
    this.sit = damp(this.sit, this.sitT, 7, t);
    this.low = damp(this.low, this.lowT, 6, t);
    this.barkT = Math.max(0, this.barkT - t);
    const a = this.barkT > 0 ? Math.max(0, sin((this.barkT * PI) / 0.16)) : 0;
    this.body.position.set(
      0,
      0.215 - 0.045 * this.sit - 0.105 * this.low + 0.014 * Math.abs(sin(s)) * o + 0.004 * sin(n * 3),
      -0.02 * this.sit,
    );
    this.body.rotation.set(-0.62 * this.sit - 0.03 * a, 0, 0.03 * sin(s) * o);
    let r = 0;
    let l = 0;
    if (this.look) {
      const p = this.look.headPos ? this.look.headPos(vec3()) : this.look.isVector3 ? this.look : this.look.position;
      const f = p.x - this.pos.x;
      const d = p.z - this.pos.z;
      r = Math.atan2(f, d) - this.yaw;
      r = clamp(Math.atan2(sin(r), Math.cos(r)), -1.1, 1.1);
      l = clamp(Math.atan2(p.y - 0.35, Math.hypot(f, d)), -0.3, 0.75);
    }
    this.ly = damp(this.ly, r, 6, t);
    this.lx = damp(this.lx, l, 6, t);
    this.head.position.set(0, 0.125 - 0.06 * this.low, 0.185 - 0.03 * this.sit);
    this.head.rotation.set(
      0.62 * this.sit - this.lx - 0.22 * a + 0.25 * this.low + 0.03 * sin(n * 1.7),
      this.ly,
      0.05 * sin(n * 0.9) + (this.tiltT ?? 0),
      'YXZ',
    );
    this.mouth = damp(this.mouth, a > 0.1 ? 0.75 : this.wag > 0.5 ? 0.24 + 0.07 * sin(n * 11) : 0.03, 16, t);
    this.jaw.rotation.x = this.mouth;
    this.tail.rotation.z = sin(n * (9 + 5 * this.wag)) * 0.55 * this.wag;
    this.tail.rotation.x = -0.35 * this.low - 0.55 * (1 - Math.min(1, this.wag * 2));
    this.ears[0].rotation.x = this.ears[1].rotation.x = -0.25 * o * sin(s * 2) - 0.5 * this.low - 0.4 * a;
    this.blink -= t;
    const c = this.blink < 0.12 ? 0.12 : 1;
    if (this.blink < 0) {
      this.blink = 2 + Math.random() * 3;
    }
    for (const p of this.eyes) {
      p.scale.y = c;
    }
    const h = 0.75 * o;
    const u = [0, PI, PI, 0];
    this.legs.forEach((p, f) => {
      const d = f < 2;
      p.position.y = 0.168 - 0.1 * this.low - (d ? 0 : 0.075 * this.sit);
      p.position.z = (d ? 0.115 : -0.125) + (d ? -0.015 : 0.035) * this.sit;
      p.rotation.x = -sin(s + u[f]) * h + (d ? 0.06 : -1.3) * this.sit - (d ? 1.05 : -1.05) * this.low;
      p.scale.y = 1 - 0.18 * (d ? 0 : this.sit);
    });
  }
}
