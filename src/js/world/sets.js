import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { toonMaterial } from '../engine/toon.js';
import { clamp, damp, lerp, mergeGeometries, placeGeometry, seededRandom, smooth } from '../engine/geometry.js';
import { MeshBuilder, uMud, uTreeBend } from '../engine/mesh-builder.js';
import { canvasTexture } from '../engine/canvas-texture.js';
import { Flood, addMudLine, mudPatch } from './water.js';
import { Embers, Flames, SmokePlume } from './fire.js';
import { crowd } from './crowd.js';
export { field } from './field.js';
export { classroom } from './classroom.js';
const PI = Math.PI;
const sin = Math.sin;
const cos = Math.cos;
const vec3 = (e, t, n) => new Vector3(e, t, n);
export const decal = (e, t, n, i, o, s = {}) => {
  const a = new Mesh(
    new PlaneGeometry(e, t),
    toonMaterial({ map: canvasTexture(n, i, o), rim: 0, transparent: !!s.tr, side: s.side }),
  );
  a.receiveShadow = !s.tr;
  return a;
};
export const part = (e, t = 0) => {
  const n = e.build(t);
  n.traverse((i) => {
    i.matrixAutoUpdate = true;
  });
  return n;
};
export const put = (e, t, n, i, o = 0) => {
  e.position.set(t, n, i);
  e.rotation.y = o;
  return e;
};
export const AT = { yard: 0, sala: 60, room: 80, classroom: 110, field: 150 };
const palmMaterial = toonMaterial({
  vc: true,
  rim: 0.7,
  side: DoubleSide,
  hook: {
    key: 'palm',
    uniforms: { uBend: uTreeBend },
    vpars: `attribute vec2 aB; uniform float uBend;
`,
    vmain: `{ float b = aB.x*aB.x*uBend; transformed.x += b; transformed.y -= b*b*0.10; float f = aB.y*(0.35+uWind); transformed.x += f*0.050*sin(uTime*5.1+position.z*5.0+position.y*3.0); transformed.y += f*0.060*sin(uTime*6.3+position.x*4.0+position.z*2.0); transformed.x += aB.y*uBend*0.32; transformed.y -= aB.y*uBend*0.10; }
`,
  },
});
export function palm(e, t, n = {}) {
  const i = seededRandom(n.seed ?? 3);
  const o = new Color();
  const s = [];
  const a = (d, m, g) => {
    if (d.index) {
      d = d.toNonIndexed();
    }
    d.deleteAttribute('uv');
    const y = d.attributes.position;
    const x = y.count;
    const b = new Float32Array(x * 3);
    const w = new Float32Array(x * 2);
    for (let T = 0; T < x; T++) {
      const S = y.getX(T);
      const E = y.getY(T);
      const R = y.getZ(T);
      m(S, E, R);
      b.set([o.r, o.g, o.b], T * 3);
      w.set([clamp(E / e, 0, 1.15), g ? g(S, E, R) : 0], T * 2);
    }
    d.setAttribute('color', new BufferAttribute(b, 3));
    d.setAttribute('aB', new BufferAttribute(w, 2));
    if (!d.attributes.normal) {
      d.computeVertexNormals();
    }
    s.push(d);
  };
  const r = vec3(t, e, 0);
  const l = new CatmullRomCurve3([vec3(0, -0.1, 0), vec3(t * 0.12, e * 0.3, 0.02), vec3(t * 0.45, e * 0.66, 0), r]);
  const c = new TubeGeometry(l, 26, 0.1, 9);
  {
    const d = c.attributes.position;
    for (let m = 0; m < d.count; m++) {
      const g = clamp(d.getY(m) / e);
      const y = l.getPoint(g);
      const x = lerp(1.55, 0.78, smooth(0, 0.35, g)) * (1 + 0.06 * sin(d.getY(m) * 26));
      d.setXYZ(m, y.x + (d.getX(m) - y.x) * x, d.getY(m), y.z + (d.getZ(m) - y.z) * x);
    }
    c.computeVertexNormals();
  }
  a(c, (d, m) => {
    o.set('#9a7350').multiplyScalar(0.74 + 0.2 * smooth(0, 0.5, m) + 0.12 * Math.sign(sin(m * 22)));
  });
  const h = n.n ?? 11;
  const u = n.R ?? 1.55;
  const p = ['#3f9a4c', '#58b351', '#2f8446', '#4ba64c'];
  for (let d = 0; d < h; d++) {
    const m = (d / h) * PI * 2 + i() * 0.35;
    const g = 0.42 + i() * 0.62;
    const y = vec3(cos(m), 0, sin(m));
    const x = vec3(-sin(m), 0, cos(m));
    const b = p[d % 4];
    const w = (_) => vec3(r.x + y.x * u * _, r.y + 0.05 + g * _ - (g + 0.62 + 0.2 * i()) * _ * _, r.z + y.z * u * _);
    const T = [];
    const S = 0.62 + 0.2 * i();
    const E = (_) =>
      vec3(r.x + y.x * u * _ * (1 - 0.1 * _), r.y + 0.05 + g * _ - (g + S) * _ * _, r.z + y.z * u * _ * (1 - 0.1 * _));
    for (let _ = 0; _ <= 8; _++) {
      T.push(E(_ / 8));
    }
    a(
      new TubeGeometry(new CatmullRomCurve3(T), 10, 0.014, 4),
      () => o.set('#8fae4a'),
      (_, L, k) => Math.hypot(_ - r.x, k - r.z) / u,
    );
    const R = [];
    for (let _ = 1; _ < 19; _++) {
      const L = _ / 19;
      const k = E(L);
      const U = 0.46 * sin(PI * (0.1 + 0.84 * L));
      for (const I of [-1, 1]) {
        const B = k
          .clone()
          .addScaledVector(x, I * U * 0.8)
          .addScaledVector(y, U * 0.5);
        B.y -= U * 0.48;
        const O = y.clone().multiplyScalar(0.034);
        const q = k.clone().sub(O);
        const H = k.clone().add(O);
        const j = k.clone().lerp(B, 0.55).addScaledVector(y, 0.03);
        const et = k.clone().lerp(B, 0.55).addScaledVector(y, -0.03);
        j.y += 0.02;
        et.y += 0.02;
        for (const yt of [q, H, j, q, j, et, et, j, B]) {
          R.push(yt.x, yt.y, yt.z);
        }
      }
    }
    const v = new BufferGeometry();
    v.setAttribute('position', new Float32BufferAttribute(R, 3));
    v.computeVertexNormals();
    a(
      v,
      (_, L) => {
        o.set(b).multiplyScalar(0.8 + 0.3 * smooth(r.y - 0.9, r.y + 0.2, L));
      },
      (_, L, k) => Math.hypot(_ - r.x, k - r.z) / u,
    );
  }
  for (let d = 0; d < 5; d++) {
    const m = d * 1.3;
    const g = new SphereGeometry(0.095, 12, 10);
    g.translate(r.x + cos(m) * 0.14, r.y - 0.1, r.z + sin(m) * 0.14);
    a(g, () => o.set(d % 2 ? '#8a9a3c' : '#a8753f'));
  }
  const f = new Mesh(mergeGeometries(s), palmMaterial);
  f.castShadow = f.receiveShadow = true;
  f.frustumCulled = false;
  return f;
}
export function hills(e, t, n, i = {}) {
  const o = seededRandom(i.seed ?? 8);
  const s = [];
  for (let r = 0; r < 3; r++) {
    for (let l = 0; l < 6; l++) {
      const c = 7 + o() * 8;
      const h = (2.6 + o() * 2.2) * (1 + r * 0.42);
      const u = new SphereGeometry(1, 22, 12, 0, PI * 2, 0, PI / 2);
      u.scale(c, h, 4);
      u.translate(lerp(e, t, (l + o() * 0.7) / 6), -0.4, n - r * 6);
      const p = new Color(['#8fc07a', '#79b184', '#7fb0a4'][r]).multiplyScalar(0.94 + o() * 0.12);
      const f = u.attributes.position.count;
      const d = new Float32Array(f * 3);
      for (let m = 0; m < f; m++) {
        d.set([p.r, p.g, p.b], m * 3);
      }
      u.setAttribute('color', new BufferAttribute(d, 3));
      u.deleteAttribute('uv');
      s.push(u);
    }
  }
  const a = new Mesh(mergeGeometries(s), new MeshLambertMaterial({ vertexColors: true }));
  a.frustumCulled = false;
  return a;
}
export const grass = (e, t, n, i, o, s, a = 60, r = 0) => {
  const l = new PlaneGeometry(n - t, o - i, 12, 8).rotateX(-PI / 2);
  l.translate((t + n) / 2, r, (i + o) / 2);
  e.ground(l, s, { j: 0 });
  const c = e.r;
  for (let h = 0; h < a; h++) {
    const u = lerp(t, n, c());
    const p = lerp(i, o, c());
    if (!isPath(u, p)) {
      for (let f = 0; f < 3; f++) {
        const d = new ConeGeometry(0.022, 0.13 + c() * 0.12, 3);
        d.scale(1, 1, 0.4);
        d.translate(0, 0.06, 0);
        placeGeometry(d, u + (f - 1) * 0.045, r, p + c() * 0.04, 0, c() * 3, (f - 1) * 0.35);
        e.sway(d, ['#5d9c43', '#6fb04c', '#87bd55'][f], (m, g) => g * 3);
      }
    }
  }
};
let isPath = () => false;
export function gable(e, t) {
  const { x: n, z: i, w: o, h: s, d: a, c: r, c2: l, rf: c, rh: h = 1.05 } = t;
  e.box(n, 0, i - a / 2, o, s, a, r, { lo: 0.88 });
  e.box(n, 0, i - a / 2, o + 0.05, 0.5, a + 0.05, l, { lo: 0.84 });
  const u = new Shape();
  u.moveTo(-o / 2, 0);
  u.lineTo(o / 2, 0);
  u.lineTo(0, h);
  const p = new ExtrudeGeometry(u, { depth: a, bevelEnabled: false });
  p.translate(n, s, i - a);
  e.add(p, r, { lo: 0.94 });
  const f = Math.hypot(o / 2 + 0.38, (h * (o / 2 + 0.38)) / (o / 2));
  const d = Math.atan2(h, o / 2);
  for (const m of [-1, 1]) {
    const g = Math.round((a + 0.7) * 13);
    const y = new BoxGeometry(f, 0.035, a + 0.7, 1, 1, g);
    const x = y.attributes.position;
    for (let w = 0; w < x.count; w++) {
      x.setY(w, x.getY(w) + sin((x.getZ(w) * PI * 2) / 0.17) * 0.02);
    }
    y.computeVertexNormals();
    y.translate((m * f) / 2, 0, 0);
    placeGeometry(y, n, s + h + 0.05, i - a / 2 + 0.06, 0, 0, -m * d);
    e.add(y, c, { lo: 0.86, j: 0.02 });
    const b = new BoxGeometry(f, 0.09, 0.05);
    b.translate((m * f) / 2, -0.05, 0);
    placeGeometry(b, n, s + h + 0.05, i + 0.42, 0, 0, -m * d);
    e.add(b, '#7a5640', { flat: true });
  }
}
export function yard(e) {
  const t = AT.yard;
  const n = { x: t, r: 16, g: new Group() };
  e.add(n.g);
  const i = new MeshBuilder(11);
  isPath = (l, c) => Math.abs(l) < 0.62 && c > -2.4 && c < 1;
  grass(i, -24, 26, -16, 0.75, '#86bb5c', 150);
  grass(i, -24, 26, 4.35, 16, '#7db355', 120);
  {
    const l = new PlaneGeometry(50, 3.7, 50, 4).rotateX(-PI / 2);
    l.translate(1, -0.05, 2.55);
    i.ground(l, '#938f9c', { j: 0 });
    for (let c = -22; c < 25; c += 1.7) {
      const h = new PlaneGeometry(0.85, 0.1).rotateX(-PI / 2);
      h.translate(c, -0.044, 2.55);
      i.ground(h, '#f3ead2');
    }
    for (const c of [0.72, 4.38]) {
      const h = new BoxGeometry(50, 0.1, 0.12);
      h.translate(1, -0.01, c);
      i.ground(h, '#cfc6b8', { j: 0 });
    }
  }
  {
    const l = new PlaneGeometry(1.1, 3, 4, 8).rotateX(-PI / 2);
    l.translate(0, 0.006, -0.8);
    i.ground(l, '#d8c9ae', { j: 0 });
    const c = new PlaneGeometry(5.2, 0.7, 8, 2).rotateX(-PI / 2);
    c.translate(0, 0.01, -2.05);
    i.ground(c, '#cfc0a8', { j: 0 });
  }
  gable(i, { x: 0, z: -2.4, w: 4.7, h: 2.4, d: 3.6, c: '#f7deac', c2: '#e0a86a', rf: '#a9b6c2', rh: 1.12 });
  i.box(0, 0, -2.16, 1.25, 0.13, 0.5, '#cbbca6');
  i.box(0, 0.13, -2.385, 0.98, 1.86, 0.06, '#fff4dc');
  i.box(0, 0.13, -2.37, 0.8, 1.74, 0.06, '#3b2a24', { flat: true });
  for (const l of [-1, 1]) {
    i.window(l * 1.42, 1.36, -2.36, 0.98, 0.92, {
      nx: 2,
      ny: 2,
      c: '#fffaf0',
      day: '#a9d8ea',
      night: '#ffd27a',
      from: 0.3,
    });
  }
  i.window(0, 2.86, -2.37, 0.46, 0.36, { nx: 2, ny: 1, c: '#fffaf0', day: '#8fc0d4', night: '#ffcf7a', from: 0.35 });
  i.lamp(0.72, -2.36, 2.12, 0.42);
  for (const l of [-1, 1]) {
    i.box(l * 1.42, 0.8, -2.28, 1.12, 0.1, 0.16, '#b9774a');
    for (let c = 0; c < 5; c++) {
      i.leaf(l * 1.42 - 0.42 + c * 0.21, 0.98, -2.26, 0.1, c % 2 ? '#e8577e' : '#4fa04c', { d: 1, sw: 0.6 });
    }
  }
  i.post(4.25, 0.35, 4.9);
  for (const l of [0.05, 0.35, 0.65]) {
    i.wire([-14, 4.45, l], [4.25, 4.42, l], 0.55);
    i.wire([4.25, 4.42, l], [24, 4.45, l], 0.6);
  }
  i.post(-14, 0.35, 4.9);
  i.post(24, 0.35, 4.9);
  const o = (l) => {
    const c = new MeshBuilder(14);
    gable(c, {
      x: 8.2,
      z: -2.7,
      w: 4,
      h: 2.25,
      d: 3.2,
      c: l ? '#6a6062' : '#bfe0d2',
      c2: l ? '#3d363a' : '#5fa596',
      rf: l ? '#4b4548' : '#c7685a',
      rh: 0.95,
    });
    if (l) {
      c.box(8.2, 0.02, -2.68, 0.84, 1.7, 0.06, '#1d1a1e', { flat: true });
      for (const h of [-1, 1]) {
        c.box(8.2 + h * 1.25, 0.86, -2.675, 0.88, 0.9, 0.05, '#1d1a1e', { flat: true });
        for (const [u, p, f, d, m] of [
          [0, 0.84, 1, 0.05, 0],
          [-0.46, 0.86, 0.05, 0.92, 0.1],
          [0.05, 0.86, 0.03, 0.55, 0.25],
        ]) {
          c.box(8.2 + h * 1.25 + u, p, -2.63, f, d, 0.05, '#2b2529', { flat: true, rz: m * 0.5 });
        }
      }
      for (let h = 0; h < 9; h++) {
        c.box(6.5 + h * 0.42, 0, -2.2 + 0.25 * sin(h * 4), 0.1, 0.07, 0.8, '#2b2529', {
          ry: h * 1.3,
          rz: 0.1 * sin(h * 3),
          flat: true,
        });
      }
      for (let h = 0; h < 5; h++) {
        c.box(7.2 + h * 0.5, 2.75 + 0.25 * sin(h * 2), -2.6, 0.07, 0.9, 0.07, '#2b2529', {
          rz: 0.5 * sin(h * 5),
          flat: true,
        });
      }
    } else {
      c.door(8.2, 0.02, -2.68, 0.78, 1.66, '#a65a3c');
      for (const h of [-1, 1]) {
        c.window(8.2 + h * 1.25, 1.3, -2.66, 0.84, 0.84, {
          nx: 2,
          ny: 2,
          c: '#fffaf0',
          day: '#a9d8ea',
          night: '#ffd27a',
          from: 0.55,
        });
      }
    }
    return c.build({});
  };
  n.next = o(false);
  n.g.add(n.next);
  gable(i, { x: -9.4, z: -3.1, w: 4.2, h: 2.2, d: 3.2, c: '#f3b9a0', c2: '#c9745c', rf: '#7f95ab', rh: 1 });
  i.door(-9.4, 0.02, -3.08, 0.78, 1.66, '#5f7f9c');
  for (const l of [-1, 1]) {
    i.window(-9.4 + l * 1.3, 1.28, -3.06, 0.84, 0.8, { nx: 2, ny: 2, c: '#fffaf0', from: 0.5 });
  }
  gable(i, { x: 15.2, z: -3.3, w: 4.4, h: 2.3, d: 3, c: '#f5e6b8', c2: '#c9a24c', rf: '#8fa1b3', rh: 1 });
  for (let l = 0; l < 13; l++) {
    i.box(3 + l * 0.235, 0, -2.75, 0.17, 0.92 + 0.05 * (l % 2), 0.05, l % 3 ? '#e9d3a4' : '#dcc08a');
  }
  for (let l = 0; l < 16; l++) {
    i.box(-6.7 + l * 0.26, 0, -2.95, 0.18, 0.9 + 0.05 * (l % 2), 0.05, l % 3 ? '#e9d3a4' : '#dcc08a');
  }
  for (const [l, c, h, u] of [
    [-2.9, -2.35, 0.42, '#4d9d4a'],
    [-3.35, -2.6, 0.34, '#63ad4d'],
    [2.85, -2.35, 0.36, '#57a44a'],
    [6, -2.6, 0.4, '#4d9d4a'],
    [10.7, -2.4, 0.5, '#63ad4d'],
    [-6.9, -2.7, 0.46, '#57a44a'],
    [12.4, -2.9, 0.6, '#4d9d4a'],
  ]) {
    i.leaf(l, h * 0.8, c, h, u, { d: 3 });
    i.leaf(l + h * 0.7, h * 0.62, c + 0.1, h * 0.72, u, { d: 2 });
  }
  {
    i.tube(
      [
        [-4.6, -0.1, 5.8],
        [-4.6 + 0.08, 0.9, 5.8 + 0.03],
        [-4.6 - 0.05, 1.8, 5.8],
        [-4.6, 2.5, 5.8],
      ],
      0.24,
      '#7c5a44',
      { k: 10, n: 12 },
    );
    for (const [h, u] of [
      [0.6, 1],
      [2.5, 0.9],
      [4.2, 1],
    ]) {
      i.tube(
        [
          [-4.6, 1.7, 5.8],
          [-4.6 + cos(h) * u * 0.5, 2.3, 5.8 + sin(h) * u * 0.4],
          [-4.6 + cos(h) * u, 2.9, 5.8 + sin(h) * u * 0.7],
        ],
        0.09,
        '#7c5a44',
        { k: 7 },
      );
    }
    for (let h = 0; h < 22; h++) {
      const u = i.r() * 6.28;
      const p = Math.sqrt(i.r()) * 1.7;
      i.leaf(
        -4.6 + cos(u) * p,
        2.95 + (i.r() - 0.3) * 1,
        5.8 + sin(u) * p * 0.8,
        0.52 + 0.28 * i.r(),
        ['#2f8446', '#3f9a4c', '#57a84c', '#2a7a44'][h % 4],
        { sw: 1.2, d: 3 },
      );
    }
    for (let h = 0; h < 9; h++) {
      const u = i.r() * 6.28;
      const p = new SphereGeometry(0.075, 10, 8);
      p.scale(0.8, 1.15, 0.8);
      p.translate(-4.6 + cos(u) * 1.2, 2.28 + i.r() * 0.3, 5.8 + sin(u));
      i.sway(p, '#f5b62e', 0.8);
    }
  }
  n.g.add(i.build({}));
  n.hills = hills(-34, 40, -24);
  n.g.add(n.hills);
  n.palm = palm(4.5, 0.55, { seed: 4 });
  put(n.palm, -3.75, 0, -1.65);
  n.palm2 = palm(3.9, -0.45, { seed: 9, n: 10 });
  put(n.palm2, 6.15, 0, -1.35);
  const s = palm(5.4, 0.5, { seed: 2, n: 10 });
  put(s, -12.2, 0, -5.4);
  const a = palm(5, 0.4, { seed: 6, n: 10 });
  put(a, 12.6, 0, -6.2);
  n.g.add(n.palm, n.palm2, s, a);
  n.door = new Group();
  put(n.door, -0.39, 0.13, -2.325);
  {
    const l = new MeshBuilder(3);
    l.box(0.39, 0, 0, 0.78, 1.73, 0.05, '#9a5f3a');
    for (const c of [0.24, 0.68]) {
      l.box(0.39, 1.73 * c - 0.24, 0.028, 0.54, 0.5, 0.02, '#7d4a2c', { flat: true });
    }
    l.ball(0.7, 0.84, 0.05, 0.026, '#f0cd62');
    n.door.add(part(l));
  }
  n.g.add(n.door);
  n.doorT = n.doorK = 0;
  {
    const l = new PlaneGeometry(0.8, 1.74);
    const c = new Mesh(l, new MeshBasicMaterial({ color: '#ffcf86' }));
    c.position.set(0, 1, -2.335);
    n.glow = c;
    c.visible = false;
    n.g.add(c);
  }
  n.loose = new Group();
  {
    const l = new MeshBuilder(5);
    l.pot(-0.86, 0, -1.86, 1.25, { c: '#c8593f', fl: '#ffd44f' });
    l.pot(0.92, 0, -1.88, 1.15, { c: '#4f86b8', fl: '#f0559a' });
    l.pot(1.36, 0, -1.8, 0.95, { c: '#e0a13a' });
    n.loose.add(l.build({}));
  }
  n.bike = bike();
  put(n.bike, -1.95, 0, -1.72, 0.06);
  n.ball = new Mesh(new SphereGeometry(0.115, 22, 16), ballM());
  n.ball.castShadow = true;
  n.ball.position.set(1.15, 0.115, -0.45);
  n.truck = toyTruck();
  put(n.truck, -0.92, 0, -0.42, 0.7);
  n.loose.add(n.bike, n.ball, n.truck);
  n.g.add(n.loose);
  const r = (l, c = 0.013) => {
    const h = new Mesh(
      new TubeGeometry(new CatmullRomCurve3(l.map((u) => vec3(...u))), 34, c, 5),
      toonMaterial({ color: '#2a2430' }),
    );
    h.castShadow = true;
    return h;
  };
  n.wireUp = r([
    [4.25, 4.1, 0.3],
    [3.1, 3.2, -0.9],
    [1.98, 2.6, -1.98],
  ]);
  n.wireDown = r(
    [
      [4.1, 4.1, 0.32],
      [3.95, 2.6, 0.75],
      [3.6, 0.9, 1.15],
      [3.1, 0.03, 1.35],
      [2.62, 0.02, 1.3],
      [2.3, 0.02, 1.52],
    ],
    0.016,
  );
  n.wireDown.visible = false;
  n.spark = new Points(
    new BufferGeometry().setAttribute(
      'position',
      new Float32BufferAttribute(
        Array.from({ length: 42 }, () => 0),
        3,
      ),
    ),
    new PointsMaterial({
      color: '#fff1a0',
      size: 0.05,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  n.spark.frustumCulled = false;
  n.spark.visible = false;
  n.g.add(n.wireUp, n.wireDown, n.spark);
  n.debris = new Group();
  {
    const l = new MeshBuilder(17);
    for (let c = 0; c < 46; c++) {
      const h = -5 + l.r() * 11;
      const u = -2 + l.r() * 5;
      const p = new PlaneGeometry(0.15, 0.07).rotateX(-PI / 2);
      p.rotateY(l.r() * 6);
      p.translate(h, 0.018 + l.r() * 0.01, u);
      l.add(p, ['#5d9c43', '#8aa844', '#b98f3e', '#4d8a44'][c % 4], { flat: true });
    }
    for (const [c, h, u, p] of [
      [-1.9, 0.2, 0.5, 1.3],
      [1.5, -0.9, -0.7, 1],
      [-0.4, 2.1, 1.3, 1.2],
    ]) {
      const f = (d, m = 0) => [
        c + cos(u) * p * (d - 0.5) - sin(u) * m,
        0.05 + 0.03 * sin(d * 9),
        h + sin(u) * p * (d - 0.5) + cos(u) * m,
      ];
      l.tube([f(0), f(0.3), f(0.7), f(1)], 0.028, '#7c5a44', { k: 6 });
      l.tube([f(0.45), f(0.62, 0.2), f(0.75, 0.42)], 0.016, '#7c5a44', { k: 5 });
      l.tube([f(0.3), f(0.45, -0.16), f(0.55, -0.34)], 0.015, '#7c5a44', { k: 5 });
      for (const [d, m] of [
        [0.78, 0.44],
        [0.95, 0.05],
        [0.57, -0.36],
        [0.85, 0.2],
      ]) {
        const g = f(d, m);
        l.leaf(g[0], 0.08, g[2], 0.11, '#5d9c43', { d: 1, sw: 0.2 });
      }
    }
    n.debris.add(l.build({}));
  }
  n.debris.visible = false;
  n.g.add(n.debris);
  {
    const l = canvasTexture(256, 256, (c, h, u) => {
      const p = seededRandom(44);
      const f = c.createLinearGradient(0, 0, h, 0);
      f.addColorStop(0, 'rgba(30,25,28,0)');
      f.addColorStop(0.55, 'rgba(30,25,28,.38)');
      f.addColorStop(1, 'rgba(24,20,23,.88)');
      c.fillStyle = f;
      c.fillRect(0, 0, h, u);
      for (let d = 0; d < 70; d++) {
        const m = h * (0.3 + 0.7 * Math.sqrt(p()));
        c.fillStyle = `rgba(24,20,23,${0.06 + 0.22 * p() * (m / h)})`;
        c.beginPath();
        c.ellipse(m, p() * u, 8 + p() * 30, 12 + p() * 46, 0.2 * (p() - 0.5), 0, 7);
        c.fill();
      }
    });
    n.soot = new Mesh(new PlaneGeometry(1.25, 2.4), toonMaterial({ map: l, transparent: true, rim: 0 }));
    n.soot.material.depthWrite = false;
    n.soot.renderOrder = 1;
    n.soot.position.set(1.74, 1.2, -2.16);
    n.g.add(n.soot);
  }
  n.burn = (l) => {
    if (l && !n.nextB) {
      n.nextB = o(true);
      n.g.add(n.nextB);
    }
    n.next.visible = !l;
    if (n.nextB) {
      n.nextB.visible = !!l;
    }
    n.soot.visible = !!l;
  };
  n.blaze = (l, c) => {
    if (!n.fire) {
      if (!l) {
        return;
      }
      const u = (n.fire = {
        big: new Flames([
          [6.95, 0.85, -2.6, 1.15, 2],
          [9.45, 0.85, -2.6, 1.15, 1.9],
          [8.2, 0, -2.58, 1.1, 2.3],
          [7.25, 2.3, -2.15, 1.7, 2.1],
          [8.35, 2.85, -2.35, 2, 2.7],
          [9.35, 2.3, -2.15, 1.7, 2],
          [6.15, 0.2, -2.95, 1.2, 2.2],
        ]),
        near: new Flames([
          [5.65, 0.35, -2.62, 0.95, 1.25],
          [4.95, 0.35, -2.64, 0.8, 0.95],
          [4.3, 0.3, -2.62, 0.66, 0.75],
        ]),
        smoke: new SmokePlume(
          [
            { p: [8.2, 3.6, -3.3], v: [-0.62, 0.95, 0.04], s: [0.75, 3.1], life: 7, n: 26, w: [1.7, 0.3, 0.8] },
            { p: [4.4, 1.1, -3], v: [-0.34, 0.6, 0.05], s: [0.35, 1.5], life: 4.6, n: 12, w: [0.9, 0.2, 0.2] },
          ],
          { c1: '#26232e', c2: '#69646f', glow: '#6b2a0c' },
        ),
        embers: new Embers(7.9, 2, -2.2, 3.6),
      });
      n.g.add(u.big.o, u.near.o, u.smoke.o, u.embers.o);
    }
    const h = n.fire;
    h.big.set(l, c);
    h.near.set(l, c);
    h.smoke.set(l ? Math.max(0.75, l) : 0, c);
    h.embers.o.visible = l > 0;
  };
  n.gush = new SmokePlume(
    [{ p: [0, 1.05, -2.15], v: [0.06, 0.3, 0.55], s: [0.3, 1.05], life: 3.2, n: 14, w: [0.24, 0.5, 0.06] }],
    { c1: '#35313c', c2: '#7d7782', glow: '#5a2408' },
  );
  n.g.add(n.gush.o);
  n.crowd = (l) => {
    if (l && !n.folk) {
      n.folk = crowd([
        [0.9, 5.2, 2.3, { seed: 31, adult: true, girl: true }],
        [1.5, 5, 2.4, { seed: 32, adult: true, girl: false }],
        [2.2, 5.3, 2.5, { seed: 8 }],
        [2.7, 4.95, 2.6, { seed: 37, adult: true, girl: false }],
        [0.2, 5.5, 2.2, { seed: 4 }],
      ]);
      n.g.add(n.folk);
    }
    if (n.folk) {
      n.folk.visible = !!l;
    }
  };
  n.flood = new Flood();
  n.flood.o.position.set(1, 0, 3.2);
  n.g.add(n.flood.o);
  n.line = new Group();
  n.g.add(n.line);
  n.line.add(put(addMudLine(4.74, 0.5), 0, 0.5 / 2, -2.366));
  n.line.add(put(addMudLine(4.04, 0.5), 8.2, 0.5 / 2, -2.664));
  n.doorMud = put(addMudLine(0.78, 0.5 - 0.12), 0.39, (0.5 - 0.12) / 2, 0.034);
  n.door.add(n.doorMud);
  n.update = (l, c, h) => {
    n.flood.update(l, c, h?.env.cur.rain ?? 1);
    n.gush.update(l);
    if (n.folk?.visible) {
      n.folk.userData.move(c);
    }
    if (n.fire) {
      n.fire.big.update(l);
      n.fire.near.update(l);
      n.fire.smoke.update(l);
    }
    n.doorK = damp(n.doorK, n.doorT, 5, l);
    n.door.rotation.y = -n.doorK * 1.75;
    const u = n.spark;
    if (u.visible) {
      const p = u.geometry.attributes.position;
      const f = sin(c * 2.1) + sin(c * 5.3) > 0.55;
      for (let d = 0; d < 14; d++) {
        if (!f) {
          p.setXYZ(d, 2.3, -1, 1.52);
          continue;
        }
        const m = (c * 2.4 + d * 0.37) % 1;
        const g = d * 2.4;
        p.setXYZ(d, 2.3 + cos(g) * 0.34 * m, 0.05 + 0.42 * m - 0.55 * m * m, 1.52 + sin(g) * 0.34 * m);
      }
      p.needsUpdate = true;
    }
  };
  n.reset = () => {
    n.doorT = n.doorK = 0;
    n.glow.visible = false;
    n.loose.visible = true;
    n.wireUp.visible = true;
    n.wireDown.visible = n.spark.visible = n.debris.visible = false;
    n.flood.set(0);
    n.mud(false);
    n.burn(false);
    n.blaze(0, true);
    n.gush.set(0, true);
    n.crowd(false);
  };
  n.mud = (l) => {
    uMud.value = l ? 1 : 0;
    n.line.visible = n.doorMud.visible = !!l;
  };
  n.reset();
  return n;
}
export function ballM() {
  return toonMaterial({
    color: '#ffffff',
    rim: 1,
    hook: {
      key: 'ball',
      vpars: `varying vec3 vB;
`,
      vmain: `vB = position;
`,
      fpars: `varying vec3 vB;
`,
      fcolor: `{ float a = atan(vB.z,vB.x)/6.2832+0.5; float k = floor(a*6.0); vec3 c = mod(k,3.0)<0.5 ? vec3(0.83,0.05,0.07) : mod(k,3.0)<1.5 ? vec3(1.0,0.60,0.04) : vec3(0.02,0.22,0.65); diffuseColor.rgb = abs(vB.y)>0.098 ? vec3(1.0) : c; }
`,
    },
  });
}
export function bike() {
  const e = new MeshBuilder(2);
  const t = '#e23d4b';
  const n = '#2d2932';
  for (const s of [-0.33, 0.33]) {
    const a = new TorusGeometry(0.205, 0.022, 8, 28);
    a.translate(s, 0.225, 0);
    e.add(a, n);
    for (let r = 0; r < 4; r++) {
      e.tube(
        [
          [s - cos((r * PI) / 4) * 0.19, 0.225 - sin((r * PI) / 4) * 0.19, 0],
          [s, 0.225, 0.004],
          [s + cos((r * PI) / 4) * 0.19, 0.225 + sin((r * PI) / 4) * 0.19, 0],
        ],
        0.004,
        '#cfd4da',
        { k: 3, n: 2 },
      );
    }
  }
  const i = (s, a) =>
    e.tube(
      [
        [...s, 0],
        [(s[0] + a[0]) / 2, (s[1] + a[1]) / 2, 0.001],
        [...a, 0],
      ],
      0.017,
      t,
      { k: 7, n: 2 },
    );
  i([-0.33, 0.225], [-0.04, 0.22]);
  i([-0.04, 0.22], [0.24, 0.5]);
  i([-0.1, 0.5], [0.24, 0.5]);
  i([-0.04, 0.22], [-0.12, 0.56]);
  i([-0.33, 0.225], [-0.1, 0.5]);
  i([0.33, 0.225], [0.22, 0.6]);
  e.tube(
    [
      [0.22, 0.6, -0.16],
      [0.16, 0.63, 0],
      [0.22, 0.6, 0.16],
    ],
    0.014,
    n,
    { k: 6 },
  );
  e.box(-0.13, 0.56, 0, 0.2, 0.04, 0.1, n, { r: 0.018 });
  e.cyl(-0.04, 0.22, -0.03, 0.05, 0.05, 0.06, '#cfd4da', { rx: PI / 2 });
  const o = part(e);
  o.rotation.x = 0.1;
  return o;
}
export function toyTruck() {
  const e = new MeshBuilder(2);
  const t = '#e4473a';
  e.box(0, 0.05, 0, 0.3, 0.055, 0.14, '#2d4a7c', { r: 0.01 });
  e.box(0.095, 0.1, 0, 0.11, 0.1, 0.135, t, { r: 0.018 });
  e.box(-0.055, 0.1, 0, 0.18, 0.075, 0.14, '#ffc93c', { r: 0.01 });
  e.box(0.118, 0.135, 0, 0.07, 0.045, 0.138, '#a9d8ea');
  for (const n of [-0.09, 0.09]) {
    for (const i of [-0.07, 0.07]) {
      e.cyl(n, 0.045, i - 0.015, 0.042, 0.042, 0.03, '#2d2932', { rx: PI / 2, n: 14 });
    }
  }
  return part(e);
}
export function quiet(e) {
  e.traverse((t) => {
    if (t.isMesh) {
      t.castShadow = false;
    }
  });
  return e;
}
export function curtain(e, t, n, i, o = {}) {
  const s = new PlaneGeometry(e, t, 18, 8);
  const a = s.attributes.position;
  const r = new Float32Array(a.count);
  const l = new Float32Array(a.count * 3);
  const c = new Color();
  for (let u = 0; u < a.count; u++) {
    const p = a.getX(u);
    const f = a.getY(u) - t / 2;
    a.setXYZ(u, p * (1 + 0.1 * (-f / t)), f, 0.028 * sin((p / e) * 34));
    r[u] = (-f / t) * (o.sw ?? 1.2);
    c.set(f > -0.07 || f < -t + 0.1 ? i : n).multiplyScalar(0.86 + 0.16 * cos((p / e) * 34));
    l.set([c.r, c.g, c.b], u * 3);
  }
  s.setAttribute('aSway', new BufferAttribute(r, 1));
  s.setAttribute('color', new BufferAttribute(l, 3));
  s.computeVertexNormals();
  s.deleteAttribute('uv');
  const h = new Mesh(s, toonMaterial({ vc: true, side: DoubleSide, wind: 0.022, rim: 0.6 }));
  h.castShadow = true;
  h.receiveShadow = true;
  return h;
}
export const frame = (e, t, n, i, o, s, a = '#fffaf0', r = 2, l = 2) => {
  e.box(t, n + s / 2, i, o + 0.055 * 2, 0.055, 0.1, a, { flat: true });
  e.box(t, n - s / 2 - 0.055, i, o + 0.055 * 3, 0.055, 0.16, a, { flat: true });
  for (const h of [-1, 1]) {
    e.box(t + h * (o / 2 + 0.055 / 2), n - s / 2, i, 0.055, s, 0.1, a, { flat: true });
  }
  for (let h = 1; h < r; h++) {
    e.box(t - o / 2 + (o * h) / r, n - s / 2, i - 0.02, 0.026, s, 0.03, a, { flat: true });
  }
  for (let h = 1; h < l; h++) {
    e.box(t, n - s / 2 + (s * h) / l - 0.013, i - 0.02, o, 0.026, 0.03, a, { flat: true });
  }
};
const glassMaterial = new MeshBasicMaterial({
  color: '#d6efff',
  transparent: true,
  opacity: 0.12,
  depthWrite: false,
  fog: false,
});
export const pane = (e, t) => {
  glassMaterial.color.set(e);
  glassMaterial.opacity = t;
};
export const glass = (e, t) => {
  const n = new Mesh(new PlaneGeometry(e, t), glassMaterial);
  n.renderOrder = 6;
  return n;
};
export function outside(e, t, n = {}) {
  const i = new Group();
  const o = new MeshBuilder(31);
  const s = new PlaneGeometry(26, 14).rotateX(-PI / 2);
  s.translate(0, -0.14, -8.2);
  o.ground(s, '#7fae58', { j: 0 });
  for (let l = 0; l < 40; l++) {
    o.box(-5 + l * 0.26, -0.14, -4.2, 0.18, 0.9 + 0.05 * (l % 2), 0.05, l % 3 ? '#e9d3a4' : '#dcc08a');
  }
  o.leaf(-3.2, 0.4, -3.9, 0.6, '#4d9d4a', { d: 3 });
  o.leaf(2.6, 0.35, -3.8, 0.55, '#57a44a', { d: 3 });
  i.add(o.build({}));
  const a = palm(4.4, 0.5, { seed: 4 });
  put(a, n.px ?? -2, -0.14, -5.2);
  i.add(a);
  const r = hills(-18, 18, -20, { seed: 5 });
  i.add(r);
  put(i, e, 0, t);
  return i;
}
export function sala(e) {
  const t = AT.sala;
  const n = { x: t, r: 7, g: new Group(), rainZ: -7.2 };
  n.g.position.x = t;
  e.add(n.g);
  const i = new MeshBuilder(41);
  const o = 2.7;
  const s = -2.2;
  const a = 2.8;
  i.planks(-a, a, s, 5.4, 0.22, ['#c79562', '#bd8a58', '#cf9f6c', '#b98552']);
  i.wall('back', s, -a, a, o, '#fbe7c2', {
    low: 0.92,
    lowC: '#8fcdb6',
    holes: [
      [-1.65, -0.35, 0.98, 2.1],
      [1.05, 1.95, 0, 1.96],
    ],
  });
  i.wall('left', -a, s, 5.4, o, '#f6dfb8', { low: 0.92, lowC: '#84c3ac', holes: [[-1.45, -0.6, 0, 1.96]] });
  i.wall('right', a, s, 5.4, o, '#f3dbb2', { low: 0.92, lowC: '#84c3ac' });
  {
    const h = new PlaneGeometry(a * 2, 7.6, 8, 10).rotateX(PI / 2);
    h.translate(0, o, 1.6);
    i.add(h, '#e9d8b6', { flat: true, j: 0 });
    for (let u = 0; u < 5; u++) {
      i.box(0, o - 0.09, s + 0.5 + u * 1.3, a * 2, 0.09, 0.1, '#a77a52', { flat: true });
    }
  }
  frame(i, -1, 1.54, s, 1.3, 1.12);
  frame(i, 1.5, 0.98, s, 0.9, 1.96, '#fffaf0', 1, 1);
  i.box(1.5, -0.005, s, 0.95, 0.02, 0.18, '#a77a52');
  for (const h of [-1.49, -0.56]) {
    i.box(-a + 0.02, 0, h, 0.1, 2, 0.08, '#fffaf0', { flat: true });
  }
  i.box(-a + 0.02, 1.98, -1.025, 0.1, 0.07, 1.01, '#fffaf0', { flat: true });
  {
    const h = new PlaneGeometry(0.9, 2);
    h.rotateY(PI / 2);
    h.translate(-a - 0.35, 1, -1.02);
    i.add(h, '#3c4668', { flat: true });
  }
  i.box(0.36, 0, s + 0.21, 1.02, 0.46, 0.38, '#a8693f', { r: 0.02 });
  for (const h of [-1, 1]) {
    i.box(0.36 + h * 0.25, 0.06, s + 0.405, 0.46, 0.34, 0.02, '#bf7c4b', { flat: true });
    i.ball(0.36 + h * 0.06, 0.24, s + 0.43, 0.018, '#f0cd62');
  }
  for (const [h, u, p, f] of [
    [0.1, 1.72, 0.3, '#b9774a'],
    [0.5, 1.8, 0.36, '#fff4dc'],
    [0.1, 1.34, 0.22, '#d9a441'],
  ]) {
    i.box(h, u - p * 0.4, s + 0.02, p, p * 0.8, 0.03, f, { flat: true });
    i.box(h, u - p * 0.32, s + 0.036, p * 0.78, p * 0.62, 0.01, '#bfe3ee', { flat: true });
    for (let d = 0; d < 3; d++) {
      i.ball(
        h + (d - 1) * p * 0.2,
        u + 0.01 - (d === 1 ? 0 : 0.015),
        s + 0.045,
        p * 0.075,
        ['#c58a5f', '#a76f48', '#cf9970'][d],
        { s: [1, 1, 0.3] },
      );
      i.box(
        h + (d - 1) * p * 0.2,
        u - p * 0.3,
        s + 0.044,
        p * 0.17,
        p * 0.24,
        0.006,
        ['#2a9d8f', '#3e8a55', '#e4473a'][d],
        { flat: true },
      );
    }
  }
  i.cyl(2.35, 2, s + 0.03, 0.16, 0.16, 0.04, '#fffaf0', { rx: PI / 2, n: 26 });
  i.cyl(2.35, 2, s + 0.02, 0.18, 0.18, 0.04, '#e4473a', { rx: PI / 2, n: 26 });
  i.box(2.35, 1.99, s + 0.076, 0.014, 0.11, 0.008, '#2d2932', { flat: true });
  i.box(2.39, 1.99, s + 0.076, 0.08, 0.014, 0.008, '#2d2932', { flat: true });
  i.box(2.35, 1.05, s + 0.015, 0.34, 0.46, 0.02, '#fffdf6', { flat: true });
  i.box(2.35, 1.4, s + 0.022, 0.34, 0.11, 0.02, '#e4473a', { flat: true });
  for (let h = 0; h < 4; h++) {
    for (let u = 0; u < 6; u++) {
      i.box(
        2.23 + u * 0.048,
        1.1 + h * 0.065,
        s + 0.028,
        0.026,
        0.026,
        0.006,
        (h * 6 + u) % 7 ? '#8fa3b0' : '#e4473a',
        { flat: true },
      );
    }
  }
  i.box(0.9, 1.2, s + 0.015, 0.09, 0.13, 0.02, '#fffdf6', { flat: true });
  i.box(a - 0.3, 0, -0.95, 0.6, 0.8, 2.2, '#e9a24f', { lo: 0.86 });
  i.box(a - 0.31, 0.8, -0.95, 0.66, 0.05, 2.26, '#f7efe0');
  for (let h = 0; h < 4; h++) {
    i.box(a - 0.605, 0.1, -1.78 + h * 0.54, 0.02, 0.6, 0.48, '#f4b668', { flat: true });
    i.ball(a - 0.63, 0.58, -1.62 + h * 0.54, 0.018, '#7a4a2c');
  }
  i.box(a - 0.3, 0.85, -1.62, 0.42, 0.09, 0.4, '#5b6470', { r: 0.015 });
  for (const h of [-1.72, -1.52]) {
    i.cyl(a - 0.3, 0.94, h, 0.075, 0.075, 0.02, '#2d2932', { n: 16 });
  }
  i.cyl(a - 0.3, 0.96, -1.72, 0.115, 0.125, 0.15, '#c9d1d8', { n: 18 });
  i.cyl(a - 0.3, 1.11, -1.72, 0.125, 0.02, 0.04, '#9aa5af', { n: 18 });
  i.box(a - 0.16, 1.45, -1, 0.28, 0.04, 1.5, '#a8693f');
  for (let h = 0; h < 6; h++) {
    i.cyl(
      a - 0.17,
      1.49,
      -1.6 + h * 0.22,
      0.05,
      0.06,
      0.12 + 0.03 * (h % 3),
      ['#e4473a', '#fffaf0', '#2a9d8f', '#ffc93c'][h % 4],
      { n: 12 },
    );
  }
  for (let h = 0; h < 4; h++) {
    i.cyl(a - 0.1, 0.86, -0.55 + h * 0.05, 0.11, 0.11, 0.012, '#fffaf0', { rx: PI / 2 - 0.15, n: 18 });
  }
  i.cyl(2.28, 0, 0.62, 0.23, 0.25, 0.62, '#2f7fc4', { n: 22 });
  for (const h of [0.18, 0.4]) {
    i.cyl(2.28, h, 0.62, 0.262, 0.262, 0.03, '#256aa6', { n: 22 });
  }
  i.cyl(2.28, 0.62, 0.62, 0.255, 0.255, 0.035, '#dfe9f0', { n: 22 });
  i.cyl(1.94, 0, 0.98, 0.12, 0.155, 0.27, '#e4473a', { n: 18 });
  i.cyl(1.94, 0.26, 0.98, 0.14, 0.14, 0.012, '#bfe3ee', { n: 18 });
  for (let h = 7; h > 0; h--) {
    const u = new CylinderGeometry(0.16 * h, 0.16 * h, 0.012 + 0.001 * (7 - h), 40);
    u.translate(0, 0.006, 0.12);
    i.add(u, ['#e4473a', '#fff0cf', '#2a9d8f', '#ffc93c', '#fff0cf', '#e4473a', '#2d4a7c'][h - 1], {
      flat: true,
      j: 0,
    });
  }
  i.cyl(-2.42, 0, -1.86, 0.16, 0.14, 0.03, '#5b8fb0', { n: 20 });
  i.cyl(-2.42, 0.03, -1.86, 0.018, 0.018, 0.92, '#dfe6ea');
  i.cyl(-2.42, 1.08, -1.82, 0.19, 0.19, 0.07, '#5b8fb0', { rx: PI / 2, n: 24 });
  i.cyl(-2.42, 1.08, -1.79, 0.165, 0.165, 0.05, '#dfe6ea', { rx: PI / 2, n: 24 });
  n.g.add(quiet(i.build({})));
  n.out = outside(0, s);
  n.g.add(n.out);
  const r = glass(1.3, 1.12);
  put(r, -1, 1.54, s - 0.03);
  n.g.add(r);
  n.curt = [];
  for (const [h, u] of [
    [-1.6, 0.46],
    [-0.4, 0.46],
  ]) {
    const p = curtain(u, 1.32, '#ff8a5c', '#ffd98a');
    put(p, h, 2.2, s + 0.135);
    n.g.add(p);
    n.curt.push(p);
  }
  {
    const h = new Mesh(new CylinderGeometry(0.016, 0.016, 1.8, 8).rotateZ(PI / 2), toonMaterial({ color: '#a8693f' }));
    put(h, -1, 2.22, s + 0.135);
    n.g.add(h);
  }
  const l = curtain(0.86, 1.9, '#6f9fd8', '#fff0cf', { sw: 0.5 });
  put(l, -a + 0.06, 1.95, -1.02, PI / 2);
  n.g.add(l);
  n.drape = l;
  {
    const h = new MeshBuilder(4);
    h.box(0, 0.55, 0, 1.22, 0.05, 0.66, '#b9774a', { r: 0.02 });
    h.box(0, 0.48, 0, 1.06, 0.07, 0.52, '#9a5f3a');
    for (const u of [-0.52, 0.52]) {
      for (const p of [-0.24, 0.24]) {
        h.box(u, 0, p, 0.06, 0.5, 0.06, '#9a5f3a');
      }
    }
    h.box(0, 0.602, 0, 0.62, 0.006, 0.4, '#fff0cf', { flat: true });
    h.box(0, 0.605, 0, 0.5, 0.005, 0.3, '#e4473a', { flat: true });
    h.box(0, 0.608, 0, 0.44, 0.005, 0.24, '#fff0cf', { flat: true });
    n.table = part(h);
    n.g.add(n.table);
  }
  const c = (h, u = {}) => {
    const p = new MeshBuilder(6);
    const f = u.s ?? 1;
    p.box(0, 0.3 * f, 0, 0.4 * f, 0.045, 0.38 * f, h, { r: 0.015 });
    for (const d of [-1, 1]) {
      for (const m of [-1, 1]) {
        p.box(d * 0.17 * f, 0, m * 0.16 * f, 0.045, 0.3 * f, 0.045, '#8a5436');
      }
    }
    for (const d of [-1, 1]) {
      p.box(d * 0.17 * f, 0.34 * f, -0.17 * f, 0.045, 0.46 * f, 0.04, '#8a5436');
    }
    for (const d of [0.5, 0.66]) {
      p.box(0, d * f, -0.17 * f, 0.32 * f, 0.09, 0.025, h);
    }
    return part(p);
  };
  n.chairs = [c('#ffc93c'), c('#2a9d8f')];
  for (const h of n.chairs) {
    n.g.add(h);
  }
  {
    const h = new MeshBuilder(7);
    h.box(0, 0.3, 0.02, 0.58, 0.08, 0.5, '#c98a4c', { r: 0.03 });
    h.box(0, 0.36, 0.03, 0.5, 0.07, 0.44, '#8262b0', { r: 0.03 });
    h.box(0, 0.4, -0.24, 0.58, 0.62, 0.06, '#c98a4c', { r: 0.03, rx: -0.12 });
    h.box(0, 0.46, -0.2, 0.46, 0.46, 0.05, '#8262b0', { r: 0.025, rx: -0.12 });
    for (const u of [-1, 1]) {
      h.box(u * 0.29, 0.54, 0, 0.07, 0.05, 0.52, '#a86f3a', { r: 0.02 });
      h.box(u * 0.29, 0.04, 0.2, 0.05, 0.52, 0.05, '#a86f3a');
      h.box(u * 0.29, 0.04, -0.2, 0.05, 0.52, 0.05, '#a86f3a');
      h.tube(
        [
          [u * 0.29, 0.09, -0.4],
          [u * 0.29, 0.025, -0.15],
          [u * 0.29, 0.025, 0.15],
          [u * 0.29, 0.09, 0.4],
        ],
        0.022,
        '#a86f3a',
        { k: 6 },
      );
    }
    n.rocker = part(h);
    n.g.add(n.rocker);
  }
  {
    const h = new MeshBuilder(8);
    h.wire([0, 2.7, -0.55], [0, 2.2, -0.55], 0, 0.008);
    h.cyl(0, 2.1, -0.55, 0.24, 0.05, 0.13, '#e4473a', { n: 26 });
    const u = new SphereGeometry(0.075, 14, 10);
    u.translate(0, 2.08, -0.55);
    h.glow(u, '#f4efe2', '#fff0c2', 0.5);
    n.lampG = part(h);
    n.g.add(n.lampG);
    n.lampAt = [t, 1.95, -0.5];
  }
  {
    const h = new MeshBuilder(9);
    h.box(0, 0, 0, 0.62, 0.4, 0.07, '#23262f', { r: 0.02 });
    h.box(0, -0.02, 0, 0.2, 0.03, 0.16, '#23262f');
    n.tv = part(h);
    n.tvOn = new Mesh(new PlaneGeometry(0.55, 0.32), new MeshBasicMaterial({ color: '#8fd3ff' }));
    n.tvOn.position.set(0, 0.2, 0.038);
    n.tv.add(n.tvOn);
    put(n.tv, 0.36, 0.48, s + 0.2);
    n.g.add(n.tv);
  }
  n.doorG = new Group();
  {
    const h = new MeshBuilder(3);
    h.box(0.44, 0.01, 0, 0.88, 1.93, 0.05, '#9a5f3a');
    for (const u of [0.24, 0.7]) {
      h.box(0.44, 1.93 * u - 0.28, 0.028, 0.6, 0.58, 0.02, '#7d4a2c', { flat: true });
    }
    h.ball(0.79, 0.94, 0.05, 0.028, '#f0cd62');
    n.doorG.add(part(h));
    put(n.doorG, 1.06, 0, s + 0.02);
  }
  n.g.add(n.doorG);
  n.doorT = n.doorK = 0;
  {
    const h = new MeshBuilder(43);
    const u = 0.02;
    h.box(0.98, 0, -1.48, 0.46, 0.045, 0.085, '#fffdf6', { r: 0.012 });
    h.box(0.79, 0.045, -1.48, 0.03, 0.012, 0.03, '#e23d28', { flat: true });
    for (let f = 0; f < 4; f++) {
      const d = 0.85 + f * 0.085;
      h.box(d, 0.044, -1.48, 0.052, 0.055, 0.052, f % 2 ? '#2d2932' : '#5b6470', { r: 0.01 });
    }
    const p = (f, d) => h.tube(f, 0.0085, d, { k: 5, n: 26, flat: true });
    p(
      [
        [0.85, 0.1, -1.48],
        [0.8, 0.14, -1.6],
        [0.62, u, -1.7],
        [0.45, u, -1.78],
        [0.36, 0.3, -2],
      ],
      '#2d2932',
    );
    p(
      [
        [0.935, 0.1, -1.48],
        [0.92, 0.13, -1.36],
        [0.4, u, -1.26],
        [-0.6, u, -1.44],
        [-1.7, u, -1.6],
        [-2.36, 0.05, -1.82],
      ],
      '#5b6470',
    );
    p(
      [
        [1.02, 0.1, -1.48],
        [1.02, 0.15, -1.62],
        [0.9, u, -1.72],
        [0.72, 0.2, -1.86],
        [0.66, 0.475, -1.94],
      ],
      '#fffdf6',
    );
    p(
      [
        [1.105, 0.1, -1.48],
        [1.12, 0.14, -1.6],
        [1, u, -1.8],
        [0.84, 0.24, -1.88],
        [0.8, 0.475, -1.96],
      ],
      '#2d2932',
    );
    p(
      [
        [0.75, 0.02, -1.48],
        [0.66, u, -1.4],
        [0.7, u, -1.62],
        [0.95, u, -2],
        [0.93, 0.3, -2.17],
      ],
      '#fffdf6',
    );
    h.box(0.93, 0.28, -2.185, 0.1, 0.13, 0.02, '#fffdf6', { r: 0.008 });
    for (const [f, d] of [
      [0.66, '#2d2932'],
      [0.82, '#3a6fb0'],
    ]) {
      h.box(f, 0.462, -1.99, 0.072, 0.012, 0.135, d, { r: 0.004 });
      h.box(f, 0.475, -1.99, 0.06, 0.002, 0.118, '#9fe0ff', { flat: true });
    }
    n.octo = part(h);
    n.g.add(n.octo);
  }
  n.mudG = new Group();
  {
    const h = mudPatch(a * 2, 7.4);
    h.position.set(0, 0.016, 1.5);
    n.mudG.add(
      h,
      put(addMudLine(2.7, 0.46), -1.42, 0.23, s + 0.03),
      put(addMudLine(0.8, 0.46), 2.38, 0.23, s + 0.03),
      put(addMudLine(0.95, 0.46), 0.5, 0.23, s + 0.025),
    );
    const u = addMudLine(7, 0.46);
    put(u, -a + 0.02, 0.23, 1.5, PI / 2);
    n.mudG.add(u);
  }
  n.g.add(n.mudG);
  n.wet = new Mesh(
    new PlaneGeometry(a * 2, 7.6).rotateX(-PI / 2),
    toonMaterial({ color: '#8a6a48', transparent: true, opacity: 0.6, rim: 1.2 }),
  );
  n.wet.position.set(0, 0.022, 1.6);
  n.wet.material.depthWrite = false;
  n.wet.renderOrder = 1;
  n.g.add(n.wet);
  n.brown = new Mesh(new PlaneGeometry(26, 12, 26, 8).rotateX(-PI / 2), toonMaterial({ color: '#8a6540', rim: 0.6 }));
  n.brown.position.set(0, 0.08, s - 6.4);
  n.g.add(n.brown);
  n.update = (h, u) => {
    n.doorK = damp(n.doorK, n.doorT, 5, h);
    n.doorG.rotation.y = n.doorK * 1.75;
    n.lampG.rotation.z = 0;
    if (n.tvOn.visible) {
      n.tvOn.material.color.setHSL(
        0.55 + 0.08 * sin(u * 1.7) + 0.06 * sin(u * 4.1),
        0.75,
        0.66 + 0.1 * sin(u * 7.3) * sin(u * 2.1),
      );
    }
  };
  n.reset = () => {
    n.doorT = n.doorK = 0;
    put(n.table, 0, 0, -0.35);
    n.table.visible = true;
    put(n.chairs[0], -0.95, 0, -0.75, 0.9);
    put(n.chairs[1], 0.98, 0, -0.8, -0.9);
    put(n.rocker, -1.75, 0, -0.95, 0.75);
    n.tv.visible = true;
    n.tvOn.visible = false;
    n.octo.visible = n.mudG.visible = n.brown.visible = n.wet.visible = false;
    n.curt.forEach((h) => (h.visible = true));
  };
  n.reset();
  return n;
}
export function room(e) {
  const t = AT.room;
  const n = { x: t, r: 6, g: new Group(), rainZ: -7.2 };
  n.g.position.x = t;
  e.add(n.g);
  const i = new MeshBuilder(51);
  const o = 2.4;
  const s = -1.7;
  const a = 1.95;
  const r = [0.52, 1.3, 0, 1.84];
  i.planks(-a, a, s, 5, 0.22, ['#b98a5c', '#c19365', '#ad7e52']);
  i.wall('back', s, -a, a, o, '#cfe4ee', { low: 0.8, lowC: '#7fb2cf', holes: [r, [-1.45, -0.55, 1.05, 1.95]] });
  i.wall('left', -a, s, 5, o, '#c3dae6', { low: 0.8, lowC: '#75a8c5' });
  i.wall('right', a, s, 5, o, '#c3dae6', { low: 0.8, lowC: '#75a8c5' });
  {
    const l = new PlaneGeometry(a * 2, 6.8, 6, 8).rotateX(PI / 2);
    l.translate(0, o, 1.7);
    i.add(l, '#dcd2bd', { flat: true, j: 0 });
  }
  frame(i, 0.91, 0.92, s, 0.78, 1.84, '#fffaf0', 1, 1);
  {
    const l = new MeshBuilder(54);
    for (const [c, h] of [
      [-1.86, -1.6],
      [-0.74, -1.6],
      [-1.86, 0.02],
      [-0.74, 0.02],
    ]) {
      l.box(c, 0, h, 0.07, h < -1 ? 1 : 0.74, 0.07, '#a8693f');
    }
    l.box(-1.3, 0.52, -0.79, 1.14, 0.07, 1.66, '#b9774a');
    l.box(-1.3, 0.59, -0.79, 1.08, 0.11, 1.58, '#fff6e6', { r: 0.04 });
    l.box(-1.3, 0.64, -0.52, 1.12, 0.09, 1.08, '#ffc93c', { r: 0.04 });
    for (let c = 0; c < 4; c++) {
      l.box(-1.3, 0.675, -0.92 + c * 0.27, 1.125, 0.06, 0.07, '#e4473a', { r: 0.02 });
    }
    l.box(-1.3, 0.66, -1.42, 0.62, 0.13, 0.3, '#a9d8ea', { r: 0.06 });
    l.box(-1.3, 0.72, -1.63, 1.12, 0.22, 0.05, '#b9774a');
    n.bed = part(l);
    n.g.add(n.bed);
  }
  for (let l = 0; l < 12; l++) {
    i.box(
      -0.02 + l * 0.112 - 0.45,
      0.002,
      0.2,
      0.108,
      0.012,
      1.05,
      ['#f3e2b4', '#e8577e', '#f3e2b4', '#2a9d8f', '#f3e2b4', '#8262b0'][l % 6],
      { flat: true, j: 0 },
    );
  }
  for (let l = 0; l < 8; l++) {
    i.box(0.165, 0.004, -0.27 + l * 0.134, 1.34, 0.012, 0.036, '#ffc93c', { flat: true, j: 0 });
  }
  i.box(0.62, 0.02, -0.14, 0.4, 0.12, 0.26, '#fff6e6', { r: 0.055, ry: -0.2 });
  i.box(-0.22, 0.02, -0.16, 0.4, 0.12, 0.26, '#f6b0a0', { r: 0.055, ry: 0.15 });
  i.box(1.7, 0, -1.1, 0.42, 1.15, 0.85, '#c98a4c', { lo: 0.85 });
  for (let l = 0; l < 3; l++) {
    i.box(1.482, 0.08 + l * 0.36, -1.1, 0.02, 0.3, 0.74, '#dba268', { flat: true });
    i.ball(1.46, 0.23 + l * 0.36, -1.1, 0.02, '#7a4a2c');
  }
  for (let l = 0; l < 4; l++) {
    i.box(1.7, 1.15 + l * 0.055, -1.22, 0.32, 0.05, 0.4, ['#e4473a', '#fff6e6', '#2a9d8f', '#ffc93c'][l], { r: 0.02 });
  }
  i.box(0.1, 1.28, s + 0.015, 0.4, 0.3, 0.012, '#fffdf6', { flat: true });
  i.cyl(0.2, 1.5, s + 0.026, 0.035, 0.035, 0.006, '#ffc93c', { rx: PI / 2, n: 16 });
  i.box(0.04, 1.32, s + 0.026, 0.12, 0.1, 0.006, '#e4473a', { flat: true });
  i.box(0.1, 1.29, s + 0.026, 0.36, 0.035, 0.006, '#58b351', { flat: true });
  n.g.add(quiet(i.build({})));
  {
    const l = new MeshBuilder(52);
    frame(l, -1, 1.5, s, 0.9, 0.9);
    n.win = new Group();
    n.win.add(part(l));
    const c = glass(0.9, 0.9);
    put(c, -1, 1.5, s - 0.03);
    n.win.add(c);
    for (const h of [-1.42, -0.58]) {
      const u = curtain(0.34, 1.12, '#8262b0', '#f3d9f2');
      put(u, h, 2.05, s + 0.13);
      n.win.add(u);
    }
    n.out = outside(0, s, { px: -1.6 });
    n.win.add(n.out);
    n.g.add(n.win);
  }
  {
    const l = new PlaneGeometry(0.96, 0.96);
    n.blank = new Mesh(l, toonMaterial({ color: '#cfe4ee', rim: 0 }));
    put(n.blank, -1, 1.5, s - 0.004);
    n.g.add(n.blank);
    const c = new Mesh(new BoxGeometry(0.62, 0.46, 0.03), toonMaterial({ color: '#b9774a' }));
    put(c, -1, 1.5, s + 0.02);
    const h = new Mesh(new PlaneGeometry(0.54, 0.38), toonMaterial({ color: '#ffe9b8' }));
    h.position.z = 0.018;
    c.add(h);
    n.pic = c;
    n.g.add(c);
  }
  {
    const l = new MeshBuilder(53);
    l.cyl(0.91, 2.12, s + 0.005, 0.1, 0.09, 0.06, '#f4f4f0', { rx: PI / 2, n: 24 });
    n.alarm = part(l);
    n.led = new Mesh(new SphereGeometry(0.018, 8, 6), new MeshBasicMaterial({ color: '#ff3b30' }));
    n.led.position.set(0.95, 2.14, s + 0.075);
    n.alarm.add(n.led);
    n.g.add(n.alarm);
  }
  n.smoke = new SmokePlume(
    [{ p: [0, 1.86, 0.1], v: [0.05, 0, 0.04], s: [0.42, 0.72], life: 9, n: 52, w: [1.75, 0.22, 1.5] }],
    { c1: '#4b4650', c2: '#8a848d', glow: '#241008' },
  );
  n.puff = new SmokePlume(
    [{ p: [0.91, 1.52, -1.95], v: [0, 0.1, 0.42], s: [0.26, 0.7], life: 3.6, n: 16, w: [0.28, 0.28, 0.1] }],
    { c1: '#4b4650', c2: '#8a848d', glow: '#3a1a0a' },
  );
  n.g.add(n.smoke.o, n.puff.o);
  n.hall = new Mesh(new PlaneGeometry(1.6, 2.4), new MeshBasicMaterial({ color: '#2a2632' }));
  put(n.hall, 0.91, 1.1, s - 0.9);
  n.g.add(n.hall);
  n.doorG = new Group();
  {
    const l = new MeshBuilder(3);
    l.box(0.385, 0.01, 0, 0.77, 1.82, 0.05, '#f0d9b0', { lo: 0.95 });
    for (const c of [0.24, 0.7]) {
      l.box(0.385, 1.82 * c - 0.26, 0.028, 0.52, 0.54, 0.02, '#e3c48f', { flat: true });
    }
    l.ball(0.69, 0.86, 0.05, 0.03, '#c98a2f');
    n.doorG.add(part(l));
    put(n.doorG, 0.525, 0, s + 0.02);
  }
  n.g.add(n.doorG);
  n.doorT = n.doorK = 0;
  n.bedroom = (l) => {
    n.win.visible = l;
    n.blank.visible = n.pic.visible = !l;
    n.alarm.visible = l;
  };
  n.update = (l, c) => {
    n.smoke.update(l);
    n.puff.update(l);
    n.smoke.u.drop.value = damp(n.smoke.u.drop.value, n.sink ?? 0, 0.8, l);
    n.doorK = damp(n.doorK, n.doorT, 5, l);
    n.doorG.rotation.y = -n.doorK * 1.5;
    n.led.material.color.setRGB(sin(c * 14) > 0 && n.ring ? 1 : 0.35, 0.05, 0.04);
  };
  n.reset = () => {
    n.doorT = n.doorK = 0;
    n.ring = false;
    n.sink = 0;
    n.smoke.set(0, true);
    n.puff.set(0, true);
    n.bedroom(false);
    n.hall.material.color.set('#2a2632');
  };
  n.reset();
  return n;
}
