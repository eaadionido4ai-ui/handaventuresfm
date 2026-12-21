import { Group, Matrix4, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { capsule, headSurface, latheProfile, lerp, placeGeometry, seededRandom, smooth } from '../engine/geometry.js';
import { MeshBuilder } from '../engine/mesh-builder.js';
const PI = Math.PI;
const sin = Math.sin;
const cos = Math.cos;
const vec3 = (e = 0, t = 0, n = 0) => new Vector3(e, t, n);
const UP = vec3(0, 1, 0);
const SKIN_COLORS = ['#cf9970', '#b67c50', '#a86d44', '#c58a5f', '#d9a67c'];
const SHIRT_COLORS = [
  '#2e6fd0',
  '#ffc93c',
  '#3fbf7a',
  '#e8577e',
  '#f4f1e8',
  '#8262b0',
  '#f2793a',
  '#5fb7e8',
  '#2a9d8f',
  '#e4473a',
];
const PANTS_COLORS = ['#35609f', '#3a3f58', '#c8a468', '#2f8f6b', '#5c4d3f', '#33384f'];
const HAIR_COLORS = ['#231a1b', '#2b1d18', '#1d1a22'];
const HEAD_SHAPE = { w: 1, h: 0.96, d: 0.95, jaw: 0.06, cheek: 0.08, chin: 0.01 };
const limb = (e, t, n, i) => {
  const o = t.clone().sub(e);
  const s = o.length();
  const a = capsule(n, i, s, 10);
  a.applyQuaternion(new Quaternion().setFromUnitVectors(UP, o.normalize()));
  a.translate(e.x, e.y, e.z);
  return a;
};
function crowdPerson(e = {}) {
  const t = seededRandom((e.seed ?? 1) * 97 + 5);
  const n = !!e.adult;
  const i = (I) => I[Math.floor(t() * I.length)];
  const o = new MeshBuilder(e.seed ?? 1);
  const s = e.pose ?? 'stand';
  const a = n
    ? { ph: 0.69, tl: 0.45, sw: 0.155, hr: 0.212, ar: 0.045, lr: 0.058 }
    : { ph: 0.45, tl: 0.3, sw: 0.112, hr: 0.244, ar: 0.038, lr: 0.047 };
  const r = e.skin ?? i(SKIN_COLORS);
  const l = e.top ?? i(SHIRT_COLORS);
  const c = e.bottom ?? i(PANTS_COLORS);
  const h = e.hair ?? i(HAIR_COLORS);
  const u = e.girl ?? t() < 0.5;
  const p = (I, B) => o.add(I, B, { flat: true, j: 0 });
  const f = i(['#f4f1e8', '#3a3f58', '#e4473a', '#2b59c3']);
  const d = { stand: a.ph, cover: a.ph, chair: 0.4, sit: 0.11, duck: 0.2 }[s];
  const m = s === 'duck' ? -0.1 : 0;
  const g = { stand: 0.02, cover: 0.06, chair: 0.05, sit: 0.1, duck: 1.12 }[s];
  const y = (I) => placeGeometry(I, 0, d, m, g, 0, 0);
  const x = new Matrix4().makeRotationX(g).setPosition(0, d, m);
  const b = (I, B, O) => vec3(I, B, O).applyMatrix4(x);
  p(
    y(
      latheProfile(
        [
          [0, -0.2],
          [0.94, -0.17],
          [1.2, 0.07],
          [1.16, 0.4],
          [1.1, 0.66],
          [0.92, 0.84],
          [0.4, 1],
        ].map(([I, B]) => [I * a.sw, B * a.tl]),
        { sx: 1.05, sz: 0.88, seg: 16, smoothN: 14 },
      ),
    ),
    l,
  );
  {
    const I = new SphereGeometry(a.sw * 1.14, 14, 10);
    I.scale(1.05, 0.8, 0.9);
    I.translate(0, -a.tl * 0.06, 0);
    p(y(I), c);
  }
  const w = a.tl + a.hr * 0.88;
  const T = s === 'duck' ? -0.35 : s === 'sit' ? -0.08 : 0;
  const S = (I) => {
    placeGeometry(I, 0, 0, 0, T, 0, 0);
    I.translate(0, w, 0);
    return y(I);
  };
  {
    const I = new SphereGeometry(1, 24, 18);
    const B = I.attributes.position;
    const O = vec3();
    const q = vec3();
    for (let H = 0; H < B.count; H++) {
      O.fromBufferAttribute(B, H).normalize();
      headSurface(O, HEAD_SHAPE, q);
      B.setXYZ(H, q.x * a.hr, q.y * a.hr, q.z * a.hr);
    }
    I.computeVertexNormals();
    p(S(I), r);
  }
  {
    const I = new SphereGeometry(1, 34, 24);
    const B = I.attributes.position;
    const O = vec3();
    const q = vec3();
    const H = u ? 1 : 0;
    for (let j = 0; j < B.count; j++) {
      O.fromBufferAttribute(B, j).normalize();
      const et = Math.atan2(O.x, O.z);
      const yt = Math.asin(Math.max(-1, Math.min(1, O.y)));
      const zt = Math.abs(et);
      headSurface(O, HEAD_SHAPE, q);
      const se = smooth(0.08, -0.08, yt - (0.5 - 0.1 * zt * zt + 0.05 * cos(et * 7))) * smooth(0.08, -0.08, zt - 1.06);
      let pe = lerp(1.07, 0.84, se);
      pe = lerp(pe, 0.9, smooth(-0.1 - H * 0.45, -0.34 - H * 0.5, yt));
      B.setXYZ(j, q.x * a.hr * pe, q.y * a.hr * pe, q.z * a.hr * pe);
    }
    I.computeVertexNormals();
    p(S(I), h);
    if (u) {
      for (const j of t() < 0.5 ? [-1, 1] : [0]) {
        const et = new SphereGeometry(a.hr * 0.36, 12, 9);
        et.scale(0.8, 1.35, 0.8);
        et.translate(j * a.hr * 1.02, j ? -a.hr * 0.1 : -a.hr * 0.25, j ? -a.hr * 0.12 : -a.hr * 1.1);
        p(S(et), h);
      }
    }
  }
  for (const I of [-1, 1]) {
    const B = (zt, se, pe) => vec3(sin(zt) * cos(se), sin(se), cos(zt) * cos(se)).multiplyScalar(a.hr * pe);
    const O = new SphereGeometry(a.hr * 0.155, 12, 10);
    O.scale(0.84, 1.18, 0.34);
    O.rotateY(I * 0.34);
    const q = B(I * 0.35, -0.04, 0.975);
    O.translate(q.x, q.y * 0.96, q.z * 0.96);
    p(S(O), '#2c1a14');
    const H = new SphereGeometry(a.hr * 0.05, 7, 6);
    const j = B(I * 0.35 - 0.055, 0.045, 1.015);
    H.translate(j.x, j.y, j.z * 0.985);
    p(S(H), '#ffffff');
    const et = capsule(a.hr * 0.02, a.hr * 0.016, a.hr * 0.2, 6);
    {
      const zt = I * (e.mood === 'worried' ? -0.34 : -0.1);
      et.translate(0, -a.hr * 0.1, 0);
      et.rotateZ(PI / 2 + zt);
    }
    const yt = B(I * 0.35, 0.29, 0.99);
    et.translate(yt.x, yt.y * 0.97, yt.z * 0.965);
    p(S(et), h);
  }
  {
    const I = new TorusGeometry(a.hr * 0.12, a.hr * 0.018, 6, 12, PI * 0.8);
    I.rotateZ(PI + PI * 0.1);
    if (e.mood === 'worried') {
      I.rotateZ(PI);
    }
    I.rotateX(0.35);
    I.translate(0, -a.hr * (e.mood === 'worried' ? 0.52 : 0.4), a.hr * 0.865);
    p(S(I), '#7a352c');
  }
  const E = (I, B, O) => {
    const q = b(I * a.sw * 1.02, a.tl * 0.8, 0);
    p(limb(q, B, a.ar, a.ar * 0.9), r);
    p(limb(B, O, a.ar * 0.9, a.ar * 0.78), r);
    const H = new SphereGeometry(a.ar * 1.22, 10, 8);
    H.translate(O.x, O.y, O.z);
    p(H, r);
    const j = q.clone().lerp(B, 0.48);
    p(limb(q, j, a.ar * 1.45, a.ar * 1.5), l);
  };
  const R = (I, B, O, q) => {
    p(limb(B, O, a.lr * 1.02, a.lr * 0.9), s === 'stand' && n ? c : r);
    p(limb(O, q, a.lr * 0.88, a.lr * 0.66), n ? c : r);
    p(limb(B, B.clone().lerp(O, n ? 1 : 0.62), a.lr * 1.42, a.lr * (n ? 1.2 : 1.46)), c);
    const H = new SphereGeometry(0.5, 12, 9);
    H.scale(a.lr * 1.9, a.lr * 1.5, a.lr * 3.7);
    H.translate(q.x, Math.max(0.028, q.y), q.z + a.lr * 0.75);
    p(H, f);
  };
  const v = a.sw;
  const _ = a.ph;
  const L = n ? 0.25 : 0.152;
  for (const I of [-1, 1]) {
    if (s === 'stand') {
      E(I, vec3(I * (v + 0.06), _ + a.tl * 0.8 - L, 0.01), vec3(I * (v + 0.07), _ + a.tl * 0.8 - L * 1.95, 0.05));
      R(I, vec3(I * v * 0.55, _ * 0.96, 0), vec3(I * v * 0.58, _ * 0.52, 0.015), vec3(I * v * 0.6, 0.05, 0));
    } else if (s === 'cover') {
      const B = b(0, w + a.hr * 0.98, -0.02);
      E(I, vec3(I * (a.hr * 1.1), _ + a.tl * 0.95, 0.1), vec3(I * a.hr * 0.4, B.y, B.z));
      R(I, vec3(I * v * 0.55, _ * 0.96, 0), vec3(I * v * 0.58, _ * 0.52, 0.015), vec3(I * v * 0.6, 0.05, 0));
    } else if (s === 'chair') {
      E(I, vec3(I * (v + 0.05), d + a.tl * 0.42, 0.06), vec3(I * v * 0.75, d + a.tl * 0.46, 0.24));
      R(I, vec3(I * v * 0.6, d - 0.01, 0.03), vec3(I * v * 0.72, d, 0.235), vec3(I * v * 0.72, 0.05, 0.25));
    } else if (s === 'sit') {
      E(I, vec3(I * (v + 0.07), d + a.tl * 0.4, 0.12), vec3(I * 0.045, d + 0.15, 0.29));
      R(I, vec3(I * v * 0.6, d, 0.04), vec3(I * v * 0.8, d + 0.22, 0.22), vec3(I * v * 0.8, 0.05, 0.33));
    } else {
      const B = b(0, w + a.hr * 0.75, -a.hr * 0.55);
      E(I, vec3(I * (a.hr * 0.98), B.y - 0.14, B.z - 0.1), vec3(I * a.hr * 0.34, B.y + 0.03, B.z));
      R(I, vec3(I * v * 0.62, d, m + 0.02), vec3(I * v * 0.95, 0.075, m + 0.19), vec3(I * v * 0.85, 0.05, m - 0.1));
    }
  }
  const k = new Group();
  const U = o.build({});
  U.traverse((I) => {
    I.matrixAutoUpdate = true;
  });
  k.add(U);
  k.scale.setScalar(e.s ?? 1);
  return k;
}
export function crowd(e) {
  const t = new Group();
  for (const [n, i, o, s] of e) {
    const a = crowdPerson(s);
    a.position.set(n, s.y ?? 0, i);
    a.rotation.y = o;
    a.userData.y = o;
    t.add(a);
  }
  t.userData.move = (n, i = 1) =>
    t.children.forEach((o, s) => {
      o.rotation.z = 0.016 * i * sin(n * (1 + 0.13 * (s % 5)) + s * 1.9);
      o.rotation.y = o.userData.y + 0.05 * sin(n * 0.43 + s * 2.3);
      o.scale.y = o.scale.x * (1 + 0.007 * sin(n * 2.2 + s * 1.3));
    });
  return t;
}
