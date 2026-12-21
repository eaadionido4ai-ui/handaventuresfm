import {
  DataTexture,
  Group,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  SphereGeometry,
  Vector3,
} from 'three';
import { shared, toonMaterial } from '../engine/toon.js';
import { capsule, clamp, damp, headGeometry, headSurface, lerp, mergeGeometries, smooth } from '../engine/geometry.js';
import { Face, faceShader, faceUniforms } from './face.js';
export const vec3 = (e = 0, t = 0, n = 0) => new Vector3(e, t, n);
const UP = vec3(0, 1, 0);
const tmpDir = vec3();
const tmpBend = vec3();
const tmpLimb = vec3();
const tmpTarget = vec3();
const tmpPole = vec3();
const tmpQuat = new Quaternion();
const tmpMatrix = new Matrix4();
function solveLimb(e, t, n, i, o, s, a) {
  tmpDir.copy(t).sub(e);
  let r = tmpDir.length();
  const l = (n + i) * 0.998;
  if (r < 1e-4) {
    tmpDir.set(0, -1, 0);
    r = 1e-4;
  } else {
    tmpDir.divideScalar(r);
  }
  r = clamp(r, Math.abs(n - i) + 0.01, l);
  const c = (n * n - i * i + r * r) / (2 * r);
  const h = Math.sqrt(Math.max(0, n * n - c * c));
  tmpBend.copy(o).addScaledVector(tmpDir, -o.dot(tmpDir));
  if (tmpBend.lengthSq() < 1e-6) {
    tmpBend.set(0, 0, 1);
  }
  tmpBend.normalize();
  s.copy(e).addScaledVector(tmpDir, c).addScaledVector(tmpBend, h);
  a.copy(e).addScaledVector(tmpDir, r);
}
function placeLimb(e, t, n) {
  e.position.copy(t);
  tmpLimb.copy(n).sub(t).normalize();
  e.quaternion.setFromUnitVectors(UP, tmpLimb);
}
export const shadowMesh = (e, t, n = true) => {
  const i = new Mesh(e, t);
  i.castShadow = n;
  i.receiveShadow = true;
  return i;
};
const sin = Math.sin;
const PI = Math.PI;
let handLift = 0;
let handReach = 0;
const moveHand = (e, t, n, i, o, s) => {
  e[t].lerp(tmpTarget.set(n, i > 0.2 ? i + handLift : i, o + (i > 0.2 ? handReach : 0)), s);
};
const moveHandLocal = (e, t, n, i, o) => {
  e.toLocal(i, tmpTarget);
  t[n].lerp(tmpTarget, o);
};
const GESTURES = {
  nod: [
    0.9,
    (e, t, n, i, o) => {
      o.head.x += 0.24 * sin(t * 11) * i;
    },
  ],
  shake: [
    1,
    (e, t, n, i, o) => {
      o.head.y += 0.36 * sin(t * 12) * i;
    },
  ],
  wave: [
    1.8,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -s.sw - s.al * 0.55 + 0.07 * sin(t * 11), s.shY + s.al * 0.88, 0.12, i);
      o.torso.z += 0.05 * i;
      o.head.z += 0.07 * sin(t * 5) * i;
    },
  ],
  point: [
    1.8,
    (e, t, n, i, o, s) => {
      const a = e.H;
      if (s.at) {
        e.toLocal(s.at, tmpDir);
        tmpDir.y = clamp(tmpDir.y, a.shY - 0.1, a.shY + 0.5);
        tmpBend.set(tmpDir.x < 0 ? -a.sw : a.sw, a.shY, 0);
        tmpDir
          .sub(tmpBend)
          .normalize()
          .multiplyScalar((a.al + a.fl) * 0.96)
          .add(tmpBend);
        o[tmpBend.x < 0 ? 'R' : 'L'].lerp(tmpDir.clone(), i);
      } else {
        moveHand(o, 'R', -a.sw * 0.9, a.shY + 0.02, (a.al + a.fl) * 0.95, i);
      }
      o.torso.x += 0.04 * i;
    },
  ],
  think: [
    2.2,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -0.03, s.chinY - 0.02, s.chinZ + 0.03, i);
      moveHand(o, 'L', -s.sw * 0.4, s.shY - s.al * 0.9, 0.17, i);
      o.head.z += 0.13 * i;
      o.head.x -= 0.05 * i;
    },
  ],
  shrug: [
    1.3,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -s.sw - 0.17, s.shY - 0.05, 0.16, i);
      moveHand(o, 'L', s.sw + 0.17, s.shY - 0.05, 0.16, i);
      o.shr += 0.035 * i;
      o.head.z += 0.12 * i;
    },
  ],
  clap: [
    1.7,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = 0.035 + 0.06 * Math.abs(sin(t * 13));
      moveHand(o, 'R', -a, s.shY - 0.02, 0.24, i);
      moveHand(o, 'L', a, s.shY - 0.02, 0.24, i);
      o.y += 0.012 * Math.abs(sin(t * 13)) * i;
    },
  ],
  laugh: [
    1.8,
    (e, t, n, i, o) => {
      const s = e.H;
      o.torso.x += (-0.05 + 0.035 * sin(t * 19)) * i;
      o.head.x += (-0.12 + 0.04 * sin(t * 19)) * i;
      o.shr += 0.016 * (1 + sin(t * 19)) * i;
      moveHand(o, 'R', -0.07, s.shY - s.al * 0.95, 0.19, i * 0.9);
    },
  ],
  cheeks: [
    1.8,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -s.cheekX, s.chinY + 0.055, s.chinZ - 0.02, i);
      moveHand(o, 'L', s.cheekX, s.chinY + 0.055, s.chinZ - 0.02, i);
      o.torso.x -= 0.05 * i;
    },
  ],
  heart: [
    1.9,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -0.02, s.shY - 0.07, 0.17, i);
      moveHand(o, 'L', 0.045, s.shY - 0.1, 0.18, i);
      o.head.z += 0.09 * i;
      o.head.x += 0.05 * i;
    },
  ],
  hop: [
    0.75,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = Math.abs(sin(n * PI * 2));
      o.y += 0.16 * a;
      o.sq += 0.5 * (1 - a) * i;
      moveHand(o, 'R', -s.sw - 0.16, s.shY + 0.16 * a, 0.08, i);
      moveHand(o, 'L', s.sw + 0.16, s.shY + 0.16 * a, 0.08, i);
    },
  ],
  cheer: [
    1.5,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = Math.abs(sin(n * PI * 3));
      o.y += 0.12 * a;
      moveHand(o, 'R', -s.sw - 0.06, s.shY + (s.al + s.fl) * 0.92, 0.05, i);
      moveHand(o, 'L', s.sw + 0.06, s.shY + (s.al + s.fl) * 0.92, 0.05, i);
      o.head.x -= 0.16 * i;
    },
  ],
  dance: [
    3,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = sin(t * 6.4);
      const r = sin(t * 12.8);
      o.x += 0.06 * a * i;
      o.torso.z += 0.14 * a * i;
      o.torso.y += 0.3 * a * i;
      o.y += 0.035 * Math.abs(a) * i;
      o.head.z -= 0.14 * a * i;
      moveHand(o, 'R', -s.sw - 0.14, s.shY - 0.02 + 0.13 * a, 0.14, i);
      moveHand(o, 'L', s.sw + 0.14, s.shY - 0.02 - 0.13 * a, 0.14, i);
      o.fl = Math.max(0, r) * 0.07 * i;
      o.fr = Math.max(0, -r) * 0.07 * i;
    },
  ],
  spin: [
    1.3,
    (e, t, n, i, o) => {
      const s = e.H;
      o.spin = smooth(0, 1, n) * PI * 2;
      o.y += 0.08 * sin(n * PI);
      moveHand(o, 'R', -s.sw - 0.24, s.shY - 0.03, 0, i);
      moveHand(o, 'L', s.sw + 0.24, s.shY - 0.03, 0, i);
    },
  ],
  sing: [
    3.2,
    (e, t, n, i, o) => {
      const s = e.H;
      o.head.x -= 0.14 * i;
      o.head.z += 0.1 * sin(t * 3) * i;
      o.torso.z += 0.05 * sin(t * 3) * i;
      moveHand(o, 'R', -s.sw - 0.16 - 0.05 * sin(t * 3), s.shY + 0.06, 0.19, i);
      moveHand(o, 'L', 0.02, s.shY - 0.08, 0.17, i);
    },
  ],
  crouch: [
    1.5,
    (e, t, n, i, o) => {
      const s = e.H;
      o.y -= s.ph * 0.46 * i;
      o.z -= 0.05 * i;
      o.torso.x += 0.5 * i;
      o.head.x -= 0.3 * i;
      moveHand(o, 'R', -0.09, 0.07, s.ph * 0.5 + 0.12, i);
      moveHand(o, 'L', 0.09, 0.08, s.ph * 0.5 + 0.12, i);
    },
  ],
  pick: [
    1.4,
    (e, t, n, i, o, s) => {
      const a = e.H;
      o.y -= a.ph * 0.4 * i;
      o.z -= 0.06 * i;
      o.torso.x += 0.62 * i;
      o.head.x -= 0.22 * i;
      moveHand(o, 'R', -0.07, 0.08, a.ph * 0.55 + 0.14, i);
    },
  ],
  reach: [
    1.6,
    (e, t, n, i, o, s) => {
      const a = e.H;
      if (s.at) {
        moveHandLocal(e, o, 'R', s.at, i);
        if (s.both) {
          moveHandLocal(e, o, 'L', s.at2 ?? s.at, i);
        }
      }
      o.torso.x += (s.lean ?? 0.12) * i;
      o.tip += (s.tip ?? 0) * i;
    },
  ],
  hug: [
    2.4,
    (e, t, n, i, o, s) => {
      const a = e.H;
      const r = s.with;
      if (r) {
        tmpDir.copy(r.root.position);
        tmpDir.y += s.hy ?? r.H.shY * 0.8;
        e.toLocal(tmpDir, tmpBend);
        const l = tmpBend.z + 0.05;
        const c = tmpBend.y;
        moveHand(o, 'R', -0.115, c, l, i);
        moveHand(o, 'L', 0.115, c + 0.06, l, i);
      }
      o.torso.x += (s.lean ?? 0.16) * i;
      o.head.z += (s.side ?? 0.22) * i;
      o.head.x += 0.06 * i;
      o.torso.z += 0.03 * sin(t * 2.4) * i;
    },
  ],
  pat: [
    1.9,
    (e, t, n, i, o, s) => {
      const a = s.with;
      if (a) {
        a.headTop(tmpDir);
        tmpDir.y += 0.015 + 0.025 * Math.abs(sin(t * 7));
        moveHandLocal(e, o, 'R', tmpDir, i);
      }
      o.torso.x += 0.05 * i;
      o.head.z += 0.08 * i;
    },
  ],
  mano: [
    2.3,
    (e, t, n, i, o, s) => {
      const a = e.H;
      o.torso.x += 0.36 * i;
      o.head.x += 0.26 * i;
      o.y -= 0.02 * i;
      if (s.at) {
        moveHandLocal(e, o, 'R', s.at, i);
        moveHandLocal(e, o, 'L', s.at, i);
      }
    },
  ],
  wipe: [
    2,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -s.cheekX * 0.72, s.chinY + 0.125 + 0.008 * sin(t * 9), s.chinZ + 0.02, i);
      o.head.x += 0.12 * i;
    },
  ],
  wobble: [
    1.5,
    (e, t, n, i, o) => {
      const s = e.H;
      o.torso.z += 0.22 * sin(t * 7) * i;
      o.torso.x += 0.14 * sin(t * 5 + 1) * i;
      o.x += 0.05 * sin(t * 7) * i;
      moveHand(o, 'R', -s.sw - 0.24, s.shY + 0.05 + 0.12 * sin(t * 9), 0.05, i);
      moveHand(o, 'L', s.sw + 0.24, s.shY + 0.05 - 0.12 * sin(t * 9), 0.05, i);
    },
  ],
  knee: [
    2,
    (e, t, n, i, o) => {
      const s = e.H;
      o.torso.x += 0.42 * i;
      o.y -= 0.03 * i;
      moveHand(o, 'L', s.hw + 0.03, s.ph * 0.52 + 0.015 * sin(t * 8), 0.12, i);
      o.head.x -= 0.18 * i;
    },
  ],
  look: [
    1.6,
    (e, t, n, i, o) => {
      o.head.y += 0.75 * sin(n * PI * 2) * i;
      o.torso.y += 0.15 * sin(n * PI * 2) * i;
    },
  ],
  yay: [
    1.2,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -s.sw - 0.1, s.shY + 0.1, 0.16, i);
      o.y += 0.03 * Math.abs(sin(n * PI * 2));
      o.head.x -= 0.08 * i;
    },
  ],
  talkL: [
    1.5,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'L', s.sw + 0.09, s.shY - s.al * 0.62 + 0.03 * sin(t * 6), 0.23, i * 0.9);
    },
  ],
  talkR: [
    1.5,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -s.sw - 0.09, s.shY - s.al * 0.62 + 0.03 * sin(t * 6), 0.23, i * 0.9);
    },
  ],
  talkB: [
    1.7,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = 0.02 * sin(t * 6);
      moveHand(o, 'R', -s.sw - 0.1, s.shY - s.al * 0.55 + a, 0.22, i * 0.9);
      moveHand(o, 'L', s.sw + 0.1, s.shY - s.al * 0.55 + a, 0.22, i * 0.9);
    },
  ],
  shiver: [
    1.4,
    (e, t, n, i, o) => {
      const s = e.H;
      o.x += 0.006 * sin(t * 52) * i;
      moveHand(o, 'R', 0.07, s.shY - 0.11, 0.15, i);
      moveHand(o, 'L', -0.07, s.shY - 0.13, 0.16, i);
      o.shr += 0.03 * i;
      o.torso.x += 0.1 * i;
    },
  ],
  bow: [
    1.4,
    (e, t, n, i, o) => {
      o.torso.x += 0.45 * i;
      o.head.x += 0.2 * i;
    },
  ],
  shh: [
    2,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -0.012, s.chinY + 0.055, s.chinZ + 0.035, i);
      o.head.x += 0.05 * i;
      o.torso.x += 0.06 * i;
    },
  ],
  open: [
    2.6,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = 0.006 * sin(t * 5);
      moveHand(o, 'R', -s.sw - 0.1, s.shY + 0.1 + a, 0.17, i);
      moveHand(o, 'L', s.sw + 0.1, s.shY + 0.1 - a, 0.17, i);
    },
  ],
  cover: [
    2.4,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = s.al + s.fl < s.hr * 1.6;
      const r = s.hr * (a ? 0.99 : 0.42);
      const l = s.chinY + s.hr * (a ? 0.72 : 1.72);
      const c = a ? 0.035 : -0.02;
      moveHand(o, 'R', -r, l, c, i);
      moveHand(o, 'L', r, l, c, i);
      o.torso.x += (a ? 0.08 : 0.16) * i;
      o.head.x += (a ? 0.1 : 0.18) * i;
    },
  ],
  cough: [
    1.7,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = Math.max(0, sin(t * 9)) ** 2;
      moveHand(o, 'R', -0.02, s.chinY + 0.04, s.chinZ + 0.03, i);
      o.torso.x += (0.16 + 0.12 * a) * i;
      o.head.x += 0.16 * a * i;
      o.shr += 0.02 * a * i;
    },
  ],
  tug: [
    2,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = sin(t * 5.5);
      moveHand(o, 'R', -0.1, s.shY + 0.22 + 0.1 * a, 0.16, i);
      moveHand(o, 'L', 0.07, s.shY + 0.05 - 0.08 * a, 0.22, i);
      o.torso.x -= (0.12 + 0.07 * a) * i;
      o.head.x -= 0.26 * i;
      o.y -= 0.03 * i;
    },
  ],
  fly: [
    3,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = sin(t * 3.1);
      moveHand(o, 'R', -s.sw - 0.03, s.shY + (s.al + s.fl) * 0.78 + 0.03 * a, 0.12, i);
      moveHand(o, 'L', 0.02, s.shY - 0.02 + 0.03 * a, 0.2, i);
      o.torso.x -= 0.08 * i;
      o.head.x -= 0.34 * i;
    },
  ],
  call: [
    3,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -s.hr * 1.08, s.chinY + s.hr * 0.62, 0.05, i);
      o.head.z -= 0.06 * i;
    },
  ],
  film: [
    3,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -0.05, s.chinY - 0.02, (s.al + s.fl) * 0.82, i);
      moveHand(o, 'L', 0.05, s.chinY - 0.02, (s.al + s.fl) * 0.82, i);
    },
  ],
  throw: [
    0.9,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = smooth(0.25, 0.62, n);
      moveHand(o, 'R', -s.sw - 0.05, s.shY + lerp(0.1, -0.16, a), lerp(-0.2, 0.26, a), i);
      o.torso.y += lerp(0.5, -0.4, a) * i;
      o.torso.x += lerp(-0.06, 0.22, a) * i;
    },
  ],
  stumble: [
    1.5,
    (e, t, n, i, o) => {
      const s = e.H;
      o.torso.z += 0.3 * sin(t * 8) * i;
      o.torso.x += (0.26 + 0.12 * sin(t * 6 + 1)) * i;
      o.x += 0.07 * sin(t * 8) * i;
      moveHand(o, 'R', -s.sw - 0.26, s.shY + 0.02 + 0.13 * sin(t * 10), 0.12, i);
      moveHand(o, 'L', s.sw + 0.26, s.shY + 0.02 - 0.13 * sin(t * 10), 0.12, i);
    },
  ],
  pull: [
    1.4,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -0.05, s.shY - 0.1, 0.26, i);
      moveHand(o, 'L', 0.06, s.shY - 0.08, 0.26, i);
      o.torso.x -= 0.16 * sin(n * PI) * i;
    },
  ],
  knock: [
    1.2,
    (e, t, n, i, o) => {
      const s = e.H;
      moveHand(o, 'R', -0.06, s.shY + 0.04, 0.22 + 0.05 * sin(t * 16), i);
    },
  ],
  breathe: [
    4.6,
    (e, t, n, i, o) => {
      const s = e.H;
      const a = 0.5 - 0.5 * Math.cos(t * 2.75);
      o.shr += 0.032 * a * i;
      o.torso.x -= 0.07 * a * i;
      o.head.x -= 0.06 * a * i;
      moveHand(o, 'R', -0.05, s.shY - 0.09 + 0.03 * a, 0.16, i);
    },
  ],
  run0: [0.4, () => {}],
};
export class Actor {
  constructor(t) {
    this.o = t;
    this.name = t.name;
    this.H = t.H;
    const n = t.H;
    const i = n.ph + n.tl + n.neck;
    const o = sin((n.stoop ?? 0) * 0.8);
    n.chinY ?? (n.chinY = i + n.hr * 0.3);
    n.chinZ ?? (n.chinZ = n.hr * 0.86 + (n.tl + n.neck) * o);
    n.cheekX ?? (n.cheekX = n.hr * 0.66);
    this.tall = i + n.hr * 1.9;
    this.root = new Group();
    this.pelvis = new Group();
    this.spine = new Group();
    this.neck = new Group();
    this.head = new Group();
    this.root.add(this.pelvis);
    this.pelvis.add(this.spine);
    this.spine.add(this.neck);
    this.neck.add(this.head);
    this.head.position.y = n.neck + n.hr * 0.86;
    this.neck.position.y = n.tl;
    this.yaw = 0;
    this.yawT = 0;
    this.pos = this.root.position;
    this.walkW = 0;
    this.phase = 0;
    this.speed = 0;
    this.path = null;
    this.look = null;
    this.lookY = 0;
    this.lookX = 0;
    this.acts = [];
    this.holdR = null;
    this.holdL = null;
    this.limp = 0;
    this.stoop = n.stoop ?? 0;
    this.t = Math.random() * 9;
    this.pose = null;
    this.po = {};
    this.seat = 0;
    this.lowK = { sit: 0, crawl: 0, duck: 0 };
    this.snap = false;
    this.hy = 0;
    this.mats = {};
    this.sway = vec3();
    this.swV = vec3();
    this.lastP = vec3();
    this.lean = 0;
    this.tired = 0;
    this.shadowK = 1;
    const s = (this.P = {
      R: vec3(),
      L: vec3(),
      torso: vec3(),
      head: vec3(),
      x: 0,
      y: 0,
      z: 0,
      shr: 0,
      fl: 0,
      fr: 0,
      spin: 0,
      sq: 0,
      tip: 0,
    });
    this.fu = faceUniforms(t.face);
    this.face = new Face(this.fu, t.face);
    const a = (this.skin = toonMaterial({ color: t.skin, rim: 0.9 }));
    const r = toonMaterial({ color: t.skin, rim: 0.9, hook: { key: 'face', uniforms: this.fu, ...faceShader } });
    this.headMesh = shadowMesh(headGeometry(n.hr, t.head), r);
    this.head.add(this.headMesh);
    const l = [];
    const c = new SphereGeometry(n.hr * (t.nose ?? 0.1), 14, 12);
    c.scale(1.15, 0.86, 1);
    headSurface(vec3(0, sin(-0.12), Math.cos(-0.12)), t.head, tmpDir);
    c.translate(tmpDir.x * n.hr, tmpDir.y * n.hr, tmpDir.z * n.hr * 1.01);
    l.push(c);
    for (const d of [-1, 1]) {
      const m = new SphereGeometry(n.hr * 0.185, 14, 12);
      m.scale(0.55, 1, 0.8);
      headSurface(vec3(d * 0.995, -0.06, -0.06).normalize(), t.head, tmpDir);
      m.rotateY(-d * 0.35);
      m.translate(tmpDir.x * n.hr * 1.02, tmpDir.y * n.hr, tmpDir.z * n.hr);
      l.push(m);
    }
    this.head.add(shadowMesh(mergeGeometries(l), a));
    const h = capsule(n.hr * 0.3, n.hr * 0.28, n.neck + n.hr * 0.3);
    h.translate(0, -0.02, 0);
    this.neck.add(shadowMesh(h, a));
    const u = (d) => {
      const m = { up: new Group(), lo: new Group(), hand: new Group(), B: vec3(), C: vec3(), A: vec3() };
      m.up.add(shadowMesh(capsule(n.ar, n.ar * 0.88, n.al), t.sleeve === 'long' ? this.cloth(t.top) : a));
      if (t.sleeve === 'short') {
        const x = capsule(n.ar * 1.42, n.ar * 1.55, n.al * 0.52);
        m.up.add(shadowMesh(x, this.cloth(t.top)));
      }
      m.lo.add(shadowMesh(capsule(n.ar * 0.88, n.ar * 0.76, n.fl), t.sleeve === 'long' ? this.cloth(t.top) : a));
      if (t.sleeve === 'long') {
        const x = capsule(n.ar * 0.98, n.ar * 0.98, 0.012);
        x.translate(0, n.fl * 0.86, 0);
        m.lo.add(shadowMesh(x, this.cloth(t.cuff ?? t.top)));
      }
      const g = new SphereGeometry(n.hd, 14, 12);
      g.scale(0.86, 1.08, 0.72);
      const y = capsule(n.hd * 0.34, n.hd * 0.3, n.hd * 0.5);
      y.rotateZ(-d * 0.7);
      y.translate(-d * n.hd * 0.55, n.hd * 0.1, n.hd * 0.25);
      m.hand.add(shadowMesh(mergeGeometries([g, y]), a));
      this.root.add(m.up, m.lo, m.hand);
      return m;
    };
    this.aR = u(-1);
    this.aL = u(1);
    const p = (d) => {
      const m = {
        up: new Group(),
        lo: new Group(),
        foot: new Group(),
        A: vec3(),
        B: vec3(),
        C: vec3(),
        T: vec3(d * n.hw, 0, 0),
      };
      m.up.add(shadowMesh(capsule(n.lr, n.lr * 0.86, n.ul), t.legs === 'long' ? this.cloth(t.bottom) : a));
      if (t.legs === 'short') {
        m.up.add(shadowMesh(capsule(n.lr * 1.42, n.lr * 1.52, n.ul * 0.72), this.cloth(t.bottom)));
      }
      m.lo.add(shadowMesh(capsule(n.lr * 0.86, n.lr * 0.66, n.ll), t.legs === 'long' ? this.cloth(t.bottom) : a));
      if (t.sock) {
        const g = t.sockK ?? 0.8;
        const y = capsule(n.lr * g, n.lr * g * 0.96, n.ll * (t.sockL ?? 0.36));
        y.translate(0, n.ll * (0.98 - (t.sockL ?? 0.36)), 0);
        m.lo.add(shadowMesh(y, this.cloth(t.sock)));
      }
      m.foot.add(t.shoe(d, this));
      this.root.add(m.up, m.lo, m.foot);
      return m;
    };
    this.lR = p(-1);
    this.lL = p(1);
    this.sockR = new Group();
    this.sockL = new Group();
    this.root.add(this.sockR, this.sockL);
    t.dress?.(this);
    const f = (this.blob = new Mesh(new PlaneGeometry(n.sw * 5.4, n.sw * 4.6).rotateX(-PI / 2), blobShadowTexture()));
    f.position.y = 0.012;
    f.renderOrder = 1;
    this.root.add(f);
  }
  cloth(t) {
    var n;
    return (n = this.mats)[t] ?? (n[t] = toonMaterial({ color: t, rim: 0.8 }));
  }
  toLocal(t, n) {
    n.copy(t).sub(this.root.position);
    const i = -this.root.rotation.y;
    const o = n.x * Math.cos(i) + n.z * Math.sin(i);
    const s = -n.x * Math.sin(i) + n.z * Math.cos(i);
    return n.set(o, n.y - 0, s);
  }
  toWorld(t, n) {
    const i = this.root.rotation.y;
    n.set(t.x * Math.cos(i) + t.z * Math.sin(i), t.y, -t.x * Math.sin(i) + t.z * Math.cos(i));
    return n.add(this.root.position);
  }
  headPos(t = vec3()) {
    this.head.updateWorldMatrix(true, false);
    return t.setFromMatrixPosition(this.head.matrixWorld);
  }
  headTop(t = vec3()) {
    this.headPos(t);
    t.y += this.H.hr * 1.12;
    return t;
  }
  handPos(t, n = vec3()) {
    return this.toWorld((t === 'R' ? this.aR : this.aL).C, n);
  }
  place(t, n, i, o = 0) {
    this.root.position.set(t, o, n);
    if (i != null) {
      this.yaw = this.yawT = i;
      this.root.rotation.y = i;
    }
    this.path = null;
    this.speed = 0;
    this.walkW = 0;
    this.acts.length = 0;
    this.pose = null;
    this.snap = true;
    this.lastP.copy(this.root.position);
    this.sway.set(0, 0, 0);
    this.swV.set(0, 0, 0);
  }
  face2(t) {
    const n = t.root ? t.root.position : t;
    this.yawT = Math.atan2(n.x - this.pos.x, n.z - this.pos.z);
  }
  lookAt(t) {
    this.look = t;
  }
  low(t, n = {}, i = false) {
    this.pose = t;
    this.po = n;
    if (t === 'sit') {
      this.seat = n.h ?? 0;
    }
    if (i) {
      this.snap = true;
    }
    return this;
  }
  act(t, n = {}) {
    const i = GESTURES[t];
    if (!i) {
      return 0;
    }
    const o = n.dur ?? i[0];
    this.acts.push({ f: i[1], t: 0, d: o, o: n, name: t, hold: !!n.hold });
    if (t === 'laugh') {
      this.face.laugh = o * 0.8;
    }
    return o;
  }
  release(t) {
    for (const n of this.acts) {
      if (n.hold && (!t || n.name === t)) {
        n.hold = false;
        n.d = n.t + 0.35;
      }
    }
  }
  go(t, n, i) {
    this.path = { x: t, z: n };
    this.vmax = i ?? this.H.speed;
  }
  get moving() {
    return !!this.path;
  }
  update(t) {
    const n = this.H;
    const i = this.P;
    this.t += t;
    const o = this.t;
    if (this.path) {
      const k = this.path.x - this.pos.x;
      const U = this.path.z - this.pos.z;
      const I = Math.hypot(k, U);
      const B = Math.min(this.vmax, Math.max(0.12, I * 3.2));
      this.speed = damp(this.speed, B, 7, t);
      const O = this.speed * t;
      if (I <= Math.max(O, 0.012)) {
        this.pos.x = this.path.x;
        this.pos.z = this.path.z;
        this.path = null;
      } else {
        const q = k / I;
        const H = U / I;
        this.pos.x += q * O;
        this.pos.z += H * O;
        if (I > 0.06) {
          this.yawT = Math.atan2(q, H);
        }
        this.phase += O / n.step;
        const j = smooth(0.22, 0.75, I);
        if (j > 0 && !/^(hh|arm)$/.test(this.holdL?.tag ?? this.holdR?.tag ?? '')) {
          for (const et of this.mates ?? []) {
            if (et === this || !et.H || !et.root.visible || Math.abs(et.pos.y - this.pos.y) > 0.5) {
              continue;
            }
            const yt = this.pos.x - et.pos.x;
            const zt = this.pos.z - et.pos.z;
            const se = yt * q + zt * H;
            const pe = (n.hr + et.H.hr) * 0.98;
            if (se > 0.12 || se < -(pe + 0.55)) {
              continue;
            }
            const Te = yt * H - zt * q;
            if (Math.abs(Te) >= pe) {
              continue;
            }
            const K = (pe - Math.abs(Te)) * (Te < 0 ? -1 : 1) * (1 - Math.exp(-(1.6 + this.speed * 2.2) * t)) * j;
            this.pos.x += H * K;
            this.pos.z -= q * K;
          }
        }
      }
    } else {
      this.speed = damp(this.speed, 0, 12, t);
    }
    this.walkW = damp(this.walkW, this.path ? 1 : 0, this.path ? 9 : 8, t);
    let s = this.yawT - this.yaw;
    s = Math.atan2(sin(s), Math.cos(s));
    this.yaw += s * (1 - Math.exp(-7.5 * t));
    this.yaw = Math.atan2(sin(this.yaw), Math.cos(this.yaw));
    const a = Math.min(1, Math.abs(s) * 1.6);
    if (!this.path && a > 0.12) {
      this.phase += t * 2.2;
    }
    const r = Math.max(this.walkW, this.path ? 0 : smooth(0.12, 0.5, a) * 0.55);
    const l = clamp((this.speed - n.speed * 1.25) / (n.speed * 1.2));
    const c = sin(o * 1.55 + (n.off ?? 0));
    const h = sin(o * 0.62 + (n.off ?? 0) * 2);
    const u = this.phase * PI;
    const p = this.limp * r * Math.max(0, sin(u));
    i.x = 0.01 * h * (1 - r) + (n.waddle ?? 0.012) * sin(u) * r;
    i.y = -0.004 * (1 + c) - 0.014 * r + (0.022 + 0.03 * l) * Math.abs(sin(u)) * r - 0.034 * p;
    i.z = 0;
    i.spin = 0;
    i.sq = 0;
    i.fl = i.fr = 0;
    i.tip = 0;
    i.shr = 0.005 * c;
    i.torso.set(
      this.stoop + 0.012 * c + 0.05 * r + 0.24 * l + 0.1 * this.tired + 0.1 * p,
      -0.1 * sin(u) * r * (1 + l),
      0.018 * h * (1 - r) + 0.03 * sin(u) * r + 0.05 * p,
    );
    i.head.set(
      -this.stoop * 0.78 - 0.03 * r - 0.17 * l + 0.01 * sin(o * 1.1) + 0.06 * this.tired,
      0.07 * sin(u) * r,
      -0.016 * h - 0.02 * sin(u) * r,
    );
    let f = 0;
    let d = 0;
    let m = 0;
    let g = 0;
    if (this.look) {
      const k = this.look.headPos
        ? this.look.headPos(tmpDir)
        : this.look.isVector3
          ? tmpDir.copy(this.look)
          : tmpDir.copy(this.look.position);
      const U = this.headPos(tmpBend);
      tmpLimb.copy(k).sub(U);
      let I = Math.atan2(tmpLimb.x, tmpLimb.z) - this.yaw;
      I = Math.atan2(sin(I), Math.cos(I));
      const B = Math.atan2(tmpLimb.y, Math.hypot(tmpLimb.x, tmpLimb.z));
      let O = Math.atan2(shared.cam.value.x - this.pos.x, shared.cam.value.z - this.pos.z) - this.yaw;
      O = Math.atan2(sin(O), Math.cos(O));
      const q = Math.abs(O) < 1.45 ? clamp(I, O - 1, O + 1) : I;
      m = clamp(q, -1.05, 1.05) * 0.86;
      g = clamp(-B, -0.55, 0.55) * 0.8;
      f = clamp((I - this.lookY) * 1.5, -1, 1);
      d = clamp((B + this.lookX) * 1.6, -1, 1);
      if (Math.abs(I) > 1.7) {
        m *= 0.5;
        f *= 0.5;
      }
    }
    this.lookY = damp(this.lookY, m, 5.5, t);
    this.lookX = damp(this.lookX, g, 5.5, t);
    this.face.gaze(f, d);
    i.head.y += this.lookY * 0.82;
    i.torso.y += this.lookY * 0.18;
    i.head.x += this.lookX;
    if (this.face.talk) {
      const k = this.face.vo;
      i.head.x += -0.045 * k + 0.02 * sin(o * 5.1);
      i.head.z += 0.03 * sin(o * 3.3);
      i.y += 0.003 * k;
    }
    const y = n.al + n.fl;
    const x = sin(u) * r * (0.11 + 0.1 * l) * y * 2.6;
    i.R.set(-n.sw - n.ar * 1 - 0.018, n.shY - y * (0.955 - 0.3 * l) + 0.004 * c, 0.035 + 0.03 * r + x + 0.12 * l);
    i.L.set(n.sw + n.ar * 1 + 0.018, i.R.y, 0.035 + 0.03 * r - x + 0.1 * l);
    const b = (k, U) => {
      if (!k) {
        return;
      }
      const I = (k.k = damp(k.k ?? 0, 1, 9, t));
      if (k.world) {
        k.world(tmpDir);
        this.toLocal(tmpDir, tmpTarget);
        i[U].lerp(tmpTarget, I);
      } else {
        tmpTarget.set(k.x, k.y + (k.sway ?? 0) * Math.abs(sin(u)) * r, k.z);
        i[U].lerp(tmpTarget, I);
      }
      if (k.shr) {
        i.shr -= k.shr * I * 1 * 0.5;
      }
      if (k.tilt) {
        i.torso.z += k.tilt * I;
      }
    };
    const w = this.lowK;
    for (const k in w) {
      const U = this.pose === k ? 1 : 0;
      w[k] = this.snap ? U : damp(w[k], U, 6.5, t);
      if (w[k] < 0.001) {
        w[k] = 0;
      }
    }
    this.snap = false;
    handLift = handReach = 0;
    if (w.sit) {
      const k = w.sit;
      const U = this.seat + n.lr * 1.15 - n.ph;
      const I = this.seat + n.lr * 2.6;
      i.y = lerp(i.y, U + 0.003 * c, k);
      i.torso.x = lerp(i.torso.x, 0.05 + this.stoop * 0.6 + 0.012 * c, k);
      const B = n.ul * 0.62;
      i.R.lerp(tmpTarget.set(-n.hw * 1.5, I, B), k);
      i.L.lerp(tmpTarget.set(n.hw * 1.5, I, B), k);
      handLift += U * k;
    }
    if (w.crawl && this.po.flat) {
      const k = w.crawl;
      i.y = lerp(i.y, n.lr * 1.9 - n.ph, k);
      i.torso.x = lerp(i.torso.x, 1.46, k);
      i.head.x = lerp(i.head.x, -0.86 + this.lookX * 0.3, k);
      i.R.lerp(tmpTarget.set(-n.sw * 0.9, 0.05, n.tl * 1.25 + n.hr * 0.7), k);
      i.L.lerp(tmpTarget.set(n.sw * 0.9, 0.05, n.tl * 1.25 + n.hr * 0.7), k);
      handLift += (n.lr * 1.9 - n.ph - n.tl) * k;
      handReach += n.tl * k;
    } else if (w.crawl) {
      const k = w.crawl;
      const U = n.ul * 0.98 - n.ph;
      const I = 0.06 * sin(u) * r;
      i.y = lerp(i.y, U + 0.012 * Math.abs(sin(u)) * r, k);
      i.torso.x = lerp(i.torso.x, 1.26, k);
      i.torso.y = lerp(i.torso.y, 0.1 * sin(u) * r, k);
      i.torso.z = lerp(i.torso.z, 0.05 * sin(u) * r, k);
      i.head.x = lerp(i.head.x, -1.02 + this.lookX * 0.4, k);
      const B = n.tl * 0.9;
      i.R.lerp(tmpTarget.set(-n.sw * 1.05, 0.045 + 0.03 * Math.max(0, sin(u)) * r, B + I), k);
      i.L.lerp(tmpTarget.set(n.sw * 1.05, 0.045 + 0.03 * Math.max(0, -sin(u)) * r, B - I), k);
      handLift += (U - n.tl * 0.55) * k;
      handReach += n.tl * 0.85 * k;
    }
    if (w.duck) {
      const k = this.po;
      const U = w.duck;
      const I = n.ul * (k.deep ? 0.66 : 0.92) - n.ph;
      i.y = lerp(i.y, I, U);
      i.torso.x = lerp(i.torso.x, (k.deep ? 1.2 : 0.92) + 0.02 * c, U);
      i.head.x = lerp(i.head.x, k.deep ? -0.66 + this.lookX * 0.3 : 0.2, U);
      this.toLocal(this.headPos(tmpLimb), tmpBend);
      const B = n.al + n.fl < n.hr * 1.6;
      const O = tmpBend.y + n.hr * (B ? 0.42 : 0.96);
      const q = tmpBend.z - n.hr * (B ? 0.1 : 0.52);
      const H = n.hr * (B ? 0.93 : 0.34);
      i.R.lerp(tmpTarget.set(-H, O, q), U);
      if (k.grip) {
        i.L.lerp(tmpTarget.set(n.sw + 0.13, 0.22, n.tl * 1.15), U);
      } else {
        i.L.lerp(tmpTarget.set(H, O, q), U);
      }
      handLift += (I - n.tl * 0.35) * U;
      handReach += n.tl * 0.55 * U;
    }
    b(this.holdR, 'R');
    b(this.holdL, 'L');
    for (let k = this.acts.length - 1; k >= 0; k--) {
      const U = this.acts[k];
      U.t += t;
      if (U.t >= U.d && !U.hold) {
        this.acts.splice(k, 1);
        continue;
      }
      const I = 0.22;
      const B = U.hold ? smooth(0, I * 1.4, U.t) : smooth(0, I, U.t) * smooth(0, U.o.out ?? 0.28, U.d - U.t);
      U.f(this, U.t, clamp(U.t / U.d), B, i, U.o);
    }
    this.root.rotation.y = this.yaw + i.spin;
    const T = n.ph + i.y - i.sq * 0.05 + i.tip;
    this.pelvis.position.set(i.x, T, i.z);
    this.pelvis.rotation.set(i.torso.x * 0.22, i.torso.y * 0.3 - 0.08 * sin(u) * r, i.torso.z * 0.5);
    this.spine.rotation.set(i.torso.x * 0.78, i.torso.y * 0.7, i.torso.z * 0.5);
    this.neck.rotation.set(i.head.x * 0.35, i.head.y * 0.35, i.head.z * 0.35);
    this.head.rotation.set(i.head.x * 0.65, i.head.y * 0.65, i.head.z * 0.65);
    this.pelvis.updateMatrix();
    this.spine.updateMatrix();
    tmpMatrix.multiplyMatrices(this.pelvis.matrix, this.spine.matrix);
    for (const [k, U, I] of [
      [this.aR, -1, 'R'],
      [this.aL, 1, 'L'],
    ]) {
      k.A.set(U * n.sw, n.shY - n.ph + i.shr, 0).applyMatrix4(tmpMatrix);
      const B = i[I];
      tmpDir.set(U * 0.55, -0.35, -0.75);
      if (B.y > n.shY) {
        tmpDir.set(U * 1, -0.4, -0.2);
      }
      const O = tmpQuat && tmpDir.clone();
      solveLimb(k.A, B, n.al, n.fl, O, k.B, k.C);
      placeLimb(k.up, k.A, k.B);
      placeLimb(k.lo, k.B, k.C);
      k.hand.position.copy(k.C);
      k.hand.quaternion.copy(k.lo.quaternion);
      (I === 'R' ? this.sockR : this.sockL).position.copy(k.C);
    }
    const S = n.step * (1 + 0.5 * l) * r;
    for (const [k, U, I, B] of [
      [this.lR, -1, 0, i.fr],
      [this.lL, 1, 1, i.fl],
    ]) {
      const O = (((this.phase + I) % 2) + 2) % 2;
      let q;
      let H = 0;
      let j = 0;
      if (O < 1) {
        q = S * (0.5 - O);
        j = smooth(0.72, 1, O) * 0.55 * r;
        H = smooth(0.72, 1, O) * 0.03 * r;
      } else {
        const et = O - 1;
        q = S * (-0.5 + smooth(0, 1, et));
        H = (n.lift + 0.06 * l) * sin(et * PI) * r;
        j = (0.45 * (1 - et) - 0.28 * smooth(0.6, 1, et)) * r;
      }
      k.T.set(U * n.hw + i.x * 0.2, n.ank + H + B + Math.max(0, i.y - 0.03) * 0.95 + i.tip * 0.9, q + n.fz);
      if (i.y > 0.03) {
        j += 0.35;
      }
      j += i.tip > 0.01 ? 0.5 : 0;
      tmpPole.set(U * 0.12, 0, 1);
      if (w.sit) {
        const et = w.sit;
        const yt = this.seat < 0.14;
        const zt = yt && (this.po.legs ?? 'cross') === 'cross';
        if (zt) {
          tmpTarget.set(-U * 0.035, n.ank * 0.85, n.ul * 0.8 + (U > 0 ? 0.05 : 0));
        } else if (yt) {
          tmpTarget.set(U * n.hw * 1.1, n.ank, (n.ul + n.ll) * 0.66);
        } else {
          tmpTarget.set(U * n.hw * 1.25, Math.max(n.ank, this.seat - n.ll * 0.92), n.ul * 0.96);
        }
        k.T.lerp(tmpTarget, et);
        tmpPole.lerp(
          zt ? tmpTarget.set(U, 0.55, 0.35) : yt ? tmpTarget.set(U * 0.25, 1, 0.25) : tmpTarget.set(U * 0.2, 0.35, 1),
          et,
        );
        j *= 1 - et;
      }
      if (w.crawl) {
        const et = w.crawl;
        const yt = U < 0 ? -1 : 1;
        const zt = this.po.flat;
        k.T.lerp(
          tmpTarget.set(U * n.hw * 1.15, 0.045, zt ? -(n.ul + n.ll) * 0.96 : -n.ll * 0.94 + 0.06 * sin(u) * r * yt),
          et,
        );
        tmpPole.lerp(tmpTarget.set(0, -0.5, 1), et);
        j = lerp(j, 1.35, et);
      }
      if (w.duck) {
        const et = w.duck;
        k.T.lerp(tmpTarget.set(U * n.hw * 1.35, 0.045, -n.ll * 0.62), et);
        tmpPole.lerp(tmpTarget.set(U * 0.1, -0.35, 1), et);
        j = lerp(j, 1.15, et);
      }
      k.A.set(U * n.hw * 0.86, -0.01, 0).applyMatrix4(this.pelvis.matrix);
      solveLimb(k.A, k.T, n.ul, n.ll, tmpPole, k.B, k.C);
      placeLimb(k.up, k.A, k.B);
      placeLimb(k.lo, k.B, k.C);
      k.foot.position.copy(k.C);
      k.foot.rotation.set(j, U * (n.toe ?? 0.16), 0, 'YXZ');
    }
    tmpDir.copy(this.root.position).sub(this.lastP).divideScalar(Math.max(t, 0.001));
    this.lastP.copy(this.root.position);
    const E = Math.cos(-this.yaw);
    const R = sin(-this.yaw);
    const v = tmpDir.x * E + tmpDir.z * R;
    const _ = -tmpDir.x * R + tmpDir.z * E;
    const L = (k, U) => {
      const I = (U - this.sway[k]) * 90 - this.swV[k] * 9;
      this.swV[k] += I * t;
      this.sway[k] = clamp(this.sway[k] + this.swV[k] * t, -0.9, 0.9);
    };
    L('z', -_ * 0.16 - i.head.x * 0.35);
    L('x', -v * 0.16 - i.head.z * 0.5 - 0.1 * sin(u) * r - this.P.torso.z * 0.3);
    L('y', clamp((i.y - (this.py ?? i.y)) / Math.max(t, 0.001), -2, 2) * 0.12);
    this.py = i.y;
    this.o.loose?.(this, t);
    this.blob.material.opacity = 0.42 * (1 - clamp(i.y * 2.4));
    this.blob.scale.setScalar(1 - clamp(i.y, 0, 0.3));
    this.face.update(t);
  }
}
let blobTexture;
export function blobShadowTexture() {
  if (!blobTexture) {
    const t = new Uint8Array(16384);
    for (let n = 0; n < 64; n++) {
      for (let i = 0; i < 64; i++) {
        const o = Math.hypot(i - 31.5, n - 31.5) / 32;
        const s = (n * 64 + i) * 4;
        t[s] = 30;
        t[s + 1] = 18;
        t[s + 2] = 48;
        t[s + 3] = 255 * (1 - smooth(0.1, 1, o)) ** 1.4;
      }
    }
    blobTexture = new DataTexture(t, 64, 64);
    blobTexture.magFilter = blobTexture.minFilter = LinearFilter;
    blobTexture.colorSpace = SRGBColorSpace;
    blobTexture.needsUpdate = true;
  }
  return new MeshBasicMaterial({
    map: blobTexture,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    toneMapped: false,
  });
}
