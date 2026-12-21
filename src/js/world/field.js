import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  RingGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
} from 'three';
import { toonMaterial } from '../engine/toon.js';
import { seededRandom } from '../engine/geometry.js';
import { MeshBuilder } from '../engine/mesh-builder.js';
import { canvasTexture } from '../engine/canvas-texture.js';
import { crowd } from './crowd.js';
import { signPanel } from './trucks.js';
import { PI, cos, sin, wallCrack } from './classroom.js';
import { AT, grass, hills, part } from './sets.js';
const fieldTree = (e, t, n, i = 1) => {
  e.tube(
    [
      [t, -0.1, n],
      [t + 0.06, 0.9 * i, n],
      [t - 0.05, 1.9 * i, n],
      [t, 2.6 * i, n],
    ],
    0.2 * i,
    '#7c5a44',
    { k: 9, n: 10 },
  );
  for (let o = 0; o < 15; o++) {
    const s = e.r() * 6.28;
    const a = Math.sqrt(e.r()) * 1.5 * i;
    e.leaf(
      t + cos(s) * a,
      (3 + (e.r() - 0.3) * 1.1) * i,
      n + sin(s) * a * 0.8,
      (0.55 + 0.3 * e.r()) * i,
      ['#2f8446', '#3f9a4c', '#57a84c', '#2a7a44'][o % 4],
      { sw: 1.1, d: 2 },
    );
  }
};
export function field(e) {
  const t = AT.field;
  const n = { x: t, r: 16, g: new Group(), rainZ: null };
  n.g.position.x = t;
  e.add(n.g);
  const i = new MeshBuilder(61);
  grass(i, -26, 26, -5.6, 14, '#8cc162', 130);
  {
    const f = new PlaneGeometry(60, 10).rotateX(-PI / 2);
    f.translate(0, -0.02, -10.4);
    i.ground(f, '#a9a4a0', { j: 0 });
  }
  const o = -9.4;
  const s = 4;
  const a = (o + s) / 2;
  const r = s - o;
  const l = 2.25;
  const c = -7.2;
  const h = -5.9;
  for (const f of [0, 1]) {
    const d = f * l;
    i.box(a, d, c - 1.5, r, l, 3, f ? '#fff0cc' : '#fbe6b4', { flat: true });
    i.box(a, d, c - 1.49, r + 0.02, 0.72, 3.02, '#7fc3a8', { flat: true });
    for (let m = 0; m < 4; m++) {
      const g = o + 1.7 + m * 3.35;
      i.door(g - 1.1, d + 0.02, c + 0.02, 0.8, 1.72, '#a65a3c', { f: '#fffaf0' });
      i.window(g + 0.42, d + 1.34, c + 0.03, 1.6, 0.9, {
        nx: 4,
        ny: 3,
        c: '#fffaf0',
        day: '#a9d8ea',
        night: '#ffd27a',
        from: 0.45,
      });
    }
  }
  i.box(a, 0, (c + h) / 2, r, 0.08, h - c + 0.1, '#d8ccb6', { flat: true });
  i.box(a, l - 0.16, (c + h) / 2, r + 0.1, 0.16, h - c + 0.2, '#f4ead6', { flat: true });
  i.box(a, l - 0.24, h + 0.08, r + 0.16, 0.32, 0.08, '#2f8f6b', { flat: true });
  i.box(a, l + 0.66, h, r, 0.08, 0.16, '#fffaf0', { flat: true });
  for (let f = o + 0.15; f < s; f += 0.3) {
    i.box(f, l, h, 0.055, 0.68, 0.055, '#2f8f6b', { flat: true });
  }
  for (let f = 0; f < 5; f++) {
    i.box(o + (f * r) / 4, 0, h + 0.02, 0.24, 2 * l + 0.1, 0.24, '#fffaf0', { flat: true });
  }
  i.box(a, 2 * l, (c + h) / 2 - 0.9, r + 0.9, 0.14, 4.9, '#f4ead6', { flat: true });
  for (const f of [-1, 1]) {
    const m = new BoxGeometry(r + 1.1, 0.04, 2.95, 90, 1, 1);
    const g = m.attributes.position;
    for (let y = 0; y < g.count; y++) {
      g.setY(y, g.getY(y) + sin((g.getX(y) * PI * 2) / 0.24) * 0.022);
    }
    m.computeVertexNormals();
    m.rotateX(f * 0.42);
    m.translate(a, 2 * l + 0.74, c - 0.25 + f * 1.33);
    i.add(m, '#c9503f', { lo: 0.9, j: 0.02 });
  }
  {
    const f = new CylinderGeometry(0.01, 2.6, 1.15, 3, 1).rotateX(PI / 2);
  }
  for (const [f, d] of [
    [-8.2, '#e8577e'],
    [-6.9, '#ffd44f'],
    [-4.9, '#e8577e'],
    [-3.5, '#f2793a'],
    [2.1, '#ffd44f'],
    [3.2, '#e8577e'],
  ]) {
    i.pot(f, l + 0.74, h, 1.1, { fl: d });
  }
  for (const [f, d, m, g] of [
    [-9, -5.1, 0.4, '#4d9d4a'],
    [-7.8, -5.2, 0.34, '#63ad4d'],
    [-3.4, -5.2, 0.36, '#57a44a'],
    [-2.3, -5.2, 0.4, '#4d9d4a'],
    [2.6, -5.2, 0.36, '#63ad4d'],
  ]) {
    i.leaf(f, m * 0.8, d, m, g, { d: 2 });
    i.leaf(f + m * 0.8, m * 0.6, d + 0.06, m * 0.7, g, { d: 2 });
  }
  i.box(5.05, 0, -4.6, 2.2, 1.45, 0.18, '#f4ead6');
  i.box(5.05, 1.45, -4.6, 2.3, 0.1, 0.26, '#2f8f6b');
  i.box(12.6, 0, -4.6, 7, 1.45, 0.18, '#f4ead6');
  i.box(12.6, 1.45, -4.6, 7.1, 0.1, 0.26, '#2f8f6b');
  for (const f of [6.25, 9]) {
    i.box(f, 0, -4.6, 0.36, 2.6, 0.36, '#fffaf0');
    i.box(f, 2.6, -4.6, 0.46, 0.1, 0.46, '#2f8f6b');
  }
  i.box(7.625, 2.12, -4.6, 2.5, 0.46, 0.16, '#2f8f6b');
  for (const [f, d] of [
    [6.46, -1],
    [8.79, 1],
  ]) {
    for (let m = 0; m < 7; m++) {
      i.box(
        f + d * cos(1.15) * (0.08 + m * 0.17),
        0.1,
        -4.55 - sin(1.15) * (0.08 + m * 0.17),
        0.035,
        1.62,
        0.035,
        '#2f8f6b',
        { flat: true },
      );
    }
  }
  for (const [f, d] of [
    [6.46, -1],
    [8.79, 1],
  ]) {
    for (const m of [0.2, 0.95, 1.65]) {
      const g = new BoxGeometry(1.16, 0.045, 0.045);
      g.rotateY(d * 1.15 * -1 + (d < 0 ? PI : 0));
      g.translate(f + d * cos(1.15) * 0.58, m, -4.55 - sin(1.15) * 0.58);
      i.add(g, '#2f8f6b', { flat: true });
    }
  }
  fieldTree(i, -11.6, -3.4, 1.15);
  fieldTree(i, 11.6, -2.6, 1);
  fieldTree(i, 15, -6.4, 1.2);
  fieldTree(i, -15.2, -6.2, 1.2);
  n.g.add(i.build({}));
  n.hills = hills(-40, 40, -26, { seed: 12 });
  n.g.add(n.hills);
  {
    const f = signPanel('ELEMENTARY SCHOOL', 4.4, 0.34, '#fffaf0', '#1f6f52', { s: 0.8 });
    f.position.set(-0.2, l - 0.08, h + 0.17);
    n.g.add(f);
    const d = signPanel('WELCOME', 1.9, 0.36, '#2f8f6b', '#fffaf0', { s: 0.8 });
    d.position.set(7.625, 2.35, -4.51);
    n.g.add(d);
  }
  {
    const f = new MeshBuilder(62);
    f.cyl(-5.2, 0, -3.6, 0.045, 0.03, 5.4, '#eef2f4', { n: 12 });
    f.cyl(-5.2, 0, -3.6, 0.42, 0.36, 0.22, '#d8ccb6', { n: 18 });
    f.ball(-5.2, 5.44, -3.6, 0.065, '#f0cd62');
    n.pole = part(f);
    n.g.add(n.pole);
    const d = canvasTexture(512, 256, (g, y, x) => {
      g.fillStyle = '#0038a8';
      g.fillRect(0, 0, y, x / 2);
      g.fillStyle = '#ce1126';
      g.fillRect(0, x / 2, y, x / 2);
      const b = x * 0.866;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(b, x / 2);
      g.lineTo(0, x);
      g.closePath();
      g.fill();
      g.fillStyle = '#fcd116';
      const w = b / 3;
      const T = x / 2;
      g.beginPath();
      g.arc(w, T, x * 0.088, 0, 7);
      g.fill();
      for (let E = 0; E < 8; E++) {
        g.save();
        g.translate(w, T);
        g.rotate((E * PI) / 4);
        for (const [R, v] of [
          [0, 0.168],
          [-0.03, 0.15],
          [0.03, 0.15],
        ]) {
          g.beginPath();
          g.moveTo(x * (R - 0.011), -x * 0.096);
          g.lineTo(x * R, -x * v);
          g.lineTo(x * (R + 0.011), -x * 0.096);
          g.closePath();
          g.fill();
        }
        g.restore();
      }
      const S = (E, R, v, _) => {
        g.beginPath();
        for (let L = 0; L < 10; L++) {
          const k = _ + (L * PI) / 5;
          const U = L % 2 ? v * 0.4 : v;
          g[L ? 'lineTo' : 'moveTo'](E + cos(k) * U, R + sin(k) * U);
        }
        g.closePath();
        g.fill();
      };
      S(x * 0.075, x * 0.13, x * 0.04, 0.52);
      S(x * 0.075, x * 0.87, x * 0.04, -0.52);
      S(b * 0.86, T, x * 0.04, 0);
    });
    const m = new PlaneGeometry(1.5, 0.75, 22, 8);
    m.translate(0.75, 0, 0);
    n.flag = new Mesh(
      m,
      toonMaterial({
        map: d,
        side: DoubleSide,
        rim: 0.3,
        hook: {
          key: 'flag',
          vmain: `{ float k = position.x/1.5; transformed.z += k*0.12*sin(position.x*5.2-uTime*4.6); transformed.y += k*0.035*sin(position.x*3.8-uTime*3.9) - k*k*0.05; }
`,
        },
      }),
    );
    n.flag.position.set(-5.15, 4.92, -3.6);
    n.flag.castShadow = true;
    n.g.add(n.flag);
  }
  {
    const f = new MeshBuilder(12);
    f.pot(0, 0, 0, 1.15, { c: '#c8593f', fl: '#f0559a' });
    n.pot = new Group();
    n.pot.add(part(f));
    n.g.add(n.pot);
    const d = new MeshBuilder(13);
    const m = seededRandom(4);
    for (let g = 0; g < 12; g++) {
      d.box((m() - 0.5) * 0.62, 0, (m() - 0.5) * 0.5, 0.07 + m() * 0.07, 0.025, 0.06, '#c8593f', {
        ry: m() * 3,
        rz: (m() - 0.5) * 0.6,
        flat: true,
      });
    }
    d.ball(0.02, 0.01, 0, 0.13, '#6b4a34', { s: [1.5, 0.35, 1.2] });
    for (let g = 0; g < 4; g++) {
      d.leaf(-0.16 + g * 0.11, 0.06, 0.08 - g * 0.04, 0.07, '#4f9a4a', { d: 1, sw: 0.1 });
    }
    n.shards = part(d);
    n.g.add(n.shards);
    n.potHome = [-1.4, l + 0.74, h];
  }
  {
    const f = new MeshBuilder(63);
    wallCrack(f, o + (r / 4) * 2 + 0.6, 1.95, c + 0.04, 13, 3, { a: -1.9 });
    wallCrack(f, -1.9, 4.2, c + 0.04, 11, 8, { a: -1.1 });
    wallCrack(f, o + (r / 4) * 3, 1.6, h + 0.145, 8, 5, { a: -1.5 });
    wallCrack(f, 1, 1.1, c + 0.04, 9, 21, { a: 0.7 });
    n.cracks = part(f);
    n.g.add(n.cracks);
  }
  n.court = new Group();
  {
    const f = new MeshBuilder(64);
    const d = -3.6;
    const m = 6.2;
    const g = 6.2;
    const y = 4.1;
    const x = new PlaneGeometry(g * 2, m - d).rotateX(-PI / 2);
    x.translate(0, 0.012, (d + m) / 2);
    f.add(x, '#cdbb98', { flat: true, j: 0 });
    const b = (w, T, S, E, R = '#fffaf0') => {
      const v = new PlaneGeometry(S, E).rotateX(-PI / 2);
      v.translate(w, 0.018, T);
      f.add(v, R, { flat: true, j: 0 });
    };
    b(0, d + 0.4, 11.6, 0.07);
    b(0, 1.3, 11.6, 0.07);
    for (const w of [-5.8, 5.8]) {
      b(w, 1.3, 0.07, 9);
    }
    {
      const w = new RingGeometry(1.14, 1.21, 44).rotateX(-PI / 2);
      w.translate(0, 0.019, 1.3);
      f.add(w, '#fffaf0', { flat: true, j: 0 });
      const T = new PlaneGeometry(2.6, 2.4).rotateX(-PI / 2);
      T.translate(0, 0.016, d + 1.6);
      f.add(T, '#4f9fd0', { flat: true, j: 0 });
    }
    for (const w of [d, 1.3, m]) {
      for (const T of [-1, 1]) {
        f.box(T * g, 0, w, 0.2, y, 0.2, '#2f8f6b', { flat: true });
        f.box(T * g, 0, w, 0.44, 0.3, 0.44, '#d8ccb6', { flat: true });
      }
    }
    for (const w of [d, -1.15, 1.3, 3.75, m]) {
      const T = (S) =>
        Array.from({ length: 11 }, (E, R) => {
          const v = (R / 10) * 2 - 1;
          return [v * g, y + 1.05 * (1 - v * v) + S, w];
        });
      f.tube(T(0.28), 0.045, '#e8eef0', { k: 6, n: 30 });
      f.tube(T(0), 0.045, '#e8eef0', { k: 6, n: 30 });
      for (let S = 0; S < 10; S++) {
        const E = ((S + 0.5) / 10) * 2 - 1;
        const R = y + 1.05 * (1 - E * E);
        f.box(E * g, R + 0.02, w, 0.035, 0.26, 0.035, '#e8eef0', { flat: true, rz: S % 2 ? 0.7 : -0.7 });
      }
    }
    {
      const w = new PlaneGeometry(g * 2 + 0.8, m - d + 1.2, 60, 2).rotateX(-PI / 2);
      const T = w.attributes.position;
      for (let E = 0; E < T.count; E++) {
        const R = T.getX(E) / g;
        T.setY(E, y + 0.36 + 1.05 * (1 - R * R) + 0.02 * sin(T.getX(E) * 26));
      }
      w.computeVertexNormals();
      w.translate(0, 0, (d + m) / 2);
      const S = new Mesh(w, toonMaterial({ color: '#6f9cc4', side: DoubleSide, rim: 0.2 }));
      n.court.add(S);
    }
    n.court.add(part(f));
    n.courtM = new MeshBasicMaterial({ color: '#fff4cf', toneMapped: false });
    for (const w of [-2.4, 0.6, 3.6]) {
      for (const T of [-3, 0, 3]) {
        const S = new Mesh(new SphereGeometry(0.17, 16, 8, 0, 7, PI / 2, PI / 2), n.courtM);
        S.position.set(T, 4.35, w);
        n.court.add(S);
      }
    }
  }
  n.g.add(n.court);
  n.evac = new Group();
  {
    const f = new MeshBuilder(65);
    const d = (m, g, y, x, b) => {
      for (let v = 0; v < 4; v++) {
        const _ = (v * PI) / 2 + PI / 4 + b;
        const L = [];
        for (let k = 0; k <= 8; k++) {
          const U = k / 8;
          L.push([
            m + cos(_) * 1.02 * Math.cos((U * PI) / 2) ** 0.75,
            1.3 * sin((U * PI) / 2),
            g + sin(_) * 1.02 * Math.cos((U * PI) / 2) ** 0.75,
          ]);
        }
        f.tube(L, 0.022, '#e8eef0', { k: 5, n: 16 });
      }
      const T = new SphereGeometry(1, 4, 12, PI / 4 + b * -1, PI * 2, 0, PI / 2);
      const S = T.attributes.position;
      for (let v = 0; v < S.count; v++) {
        const _ = S.getY(v);
        const L = Math.hypot(S.getX(v), S.getZ(v)) || 1e-6;
        const k = 1.02 * 0.985 * Math.pow(Math.max(0, 1 - _ * _), 0.375);
        S.setXYZ(v, m + (S.getX(v) / L) * k, _ * 1.29, g + (S.getZ(v) / L) * k);
      }
      T.computeVertexNormals();
      f.add(T, y, { lo: 0.78, j: 0 });
      const E = new Shape();
      E.moveTo(-0.34, 0);
      E.lineTo(0.34, 0);
      E.quadraticCurveTo(0.36, 0.7, 0, 0.88);
      E.quadraticCurveTo(-0.36, 0.7, -0.34, 0);
      const R = new ShapeGeometry(E, 10);
      R.rotateX(-0.28);
      R.translate(0, 0.02, 1.02 * 0.735);
      R.rotateY(b);
      R.translate(m, 0, g);
      f.add(R, x, { flat: true });
    };
    d(-4.4, -2.2, '#2f8fe0', '#1c4f80', 0.15);
    d(-2.1, -2.5, '#ff8a1f', '#9a4a08', 0.05);
    d(2.2, -2.5, '#3fbf7a', '#1c6b42', -0.05);
    d(4.5, -2.1, '#ffc93c', '#9a7208', -0.15);
    d(-4.9, 0.9, '#e8577e', '#8a2746', 0.5);
    d(4.9, 1, '#2f8fe0', '#1c4f80', -0.5);
    d(0.05, -2.65, '#8262b0', '#45306a', 0);
    for (let m = 0; m < 11; m++) {
      f.box(
        -0.62 + m * 0.124,
        0.014,
        0.25,
        0.12,
        0.014,
        1.15,
        ['#f3e2b4', '#e8577e', '#f3e2b4', '#2a9d8f', '#f3e2b4', '#8262b0'][m % 6],
        { flat: true, j: 0 },
      );
    }
    for (let m = 0; m < 8; m++) {
      f.box(0, 0.018, -0.28 + m * 0.15, 1.36, 0.013, 0.038, '#ffc93c', { flat: true, j: 0 });
    }
    f.box(-0.44, 0.03, -0.18, 0.38, 0.12, 0.26, '#fff6e6', { r: 0.055, ry: 0.2 });
    f.box(0.4, 0.03, -0.2, 0.38, 0.12, 0.26, '#f6b0a0', { r: 0.055, ry: -0.15 });
    for (const [m, g, y, x] of [
      [1.65, 0, -1.15, 0.2],
      [2.12, 0, -1.02, -0.1],
      [1.86, 0.34, -1.1, 0.5],
    ]) {
      f.box(m, g, y, 0.46, 0.34, 0.36, '#d9a860', { ry: x });
      f.box(m, g + 0.342, y, 0.46, 0.006, 0.08, '#f3dba8', { ry: x, flat: true });
    }
    for (const m of [-1.6, -1.28]) {
      f.cyl(m, 0, -1.2, 0.15, 0.15, 0.4, '#8fd0f5', { n: 18 });
      f.cyl(m, 0.4, -1.2, 0.15, 0.05, 0.08, '#8fd0f5', { n: 18 });
      f.cyl(m, 0.48, -1.2, 0.05, 0.05, 0.05, '#2f7fd0', { n: 12 });
    }
    n.evac.add(part(f));
  }
  n.g.add(n.evac);
  const u = {};
  const p = {
    class: [
      [-1.55, -1.1, 0.3, { seed: 3 }],
      [-0.95, -1.45, 0.2, { seed: 4 }],
      [1.35, -1.3, -0.2, { seed: 8 }],
      [1.95, -1, -0.3, { seed: 11 }],
      [-2.15, -1.35, 0.4, { seed: 14 }],
      [2.55, -1.45, -0.4, { seed: 17 }],
    ],
    classDown: [
      [-1.55, -1.1, 0.3, { seed: 3, pose: 'duck', mood: 'worried' }],
      [-0.95, -1.45, 0.2, { seed: 4, pose: 'duck', mood: 'worried' }],
      [1.35, -1.3, -0.2, { seed: 8, pose: 'duck', mood: 'worried' }],
      [1.95, -1, -0.3, { seed: 11, pose: 'duck', mood: 'worried' }],
      [-2.15, -1.35, 0.4, { seed: 14, pose: 'duck', mood: 'worried' }],
      [2.55, -1.45, -0.4, { seed: 17, pose: 'duck', mood: 'worried' }],
    ],
    small: [
      [-6.6, 0.2, 0.9, { seed: 21, s: 0.82 }],
      [-6.1, -0.25, 0.8, { seed: 22, s: 0.8 }],
      [-7.2, -0.3, 0.9, { seed: 25, s: 0.82 }],
      [-6.8, -0.9, 0.8, { seed: 26, s: 0.8 }],
      [-7.9, 0.1, 1, { seed: 12, adult: true, girl: true, top: '#2a9d8f' }],
    ],
    parents: [
      [6.95, -4, 0.2, { seed: 31, adult: true, girl: true }],
      [7.55, -5.1, 0.1, { seed: 32, adult: true, girl: false }],
      [8.25, -4.2, -0.3, { seed: 35, adult: true, girl: true }],
      [8, -5.8, 0, { seed: 37, adult: true, girl: false }],
      [10.2, -2.6, -0.5, { seed: 38, adult: true, girl: true }],
      [9.85, -2.35, 0.9, { seed: 8 }],
    ],
    families: [
      [-3.1, -1, 0.7, { seed: 31, adult: true, girl: true, mood: 'worried' }],
      [-2.7, -0.75, 0.6, { seed: 22, s: 0.85 }],
      [3.2, -0.9, -0.6, { seed: 33, adult: true, girl: false }],
      [3.65, -0.5, -0.9, { seed: 25, s: 0.82 }],
      [-4, 0.2, 0.9, { seed: 11, pose: 'sit' }],
      [4, 0.6, -0.9, { seed: 17, pose: 'sit' }],
    ],
    court: [
      [-2.9, -1.2, 0.5, { seed: 3 }],
      [-2.3, -1.6, 0.4, { seed: 4 }],
      [-3.5, -0.9, 0.6, { seed: 8 }],
      [-3.2, -2.2, 0.5, { seed: 11 }],
      [2.9, -1.9, -0.5, { seed: 31, adult: true, girl: true }],
      [2.45, -1.6, -0.8, { seed: 14 }],
      [3.9, -1.2, -0.7, { seed: 32, adult: true, girl: false }],
      [3.45, -0.9, -0.9, { seed: 17 }],
    ],
  };
  p.tense = p.class.map(([f, d, m, g]) => [f, d, m, { ...g, mood: 'worried' }]);
  n.people = (...f) => {
    for (const d in u) {
      u[d].visible = f.includes(d);
    }
    for (const d of f) {
      if (d && !u[d]) {
        u[d] = crowd(p[d]);
        n.g.add(u[d]);
      }
    }
  };
  n.update = (f, d) => {
    for (const m in u) {
      if (u[m].visible) {
        u[m].userData.move(d);
      }
    }
  };
  n.reset = () => {
    n.court.visible = n.evac.visible = false;
    n.cracks.visible = n.shards.visible = false;
    n.flag.visible = true;
    n.pot.visible = true;
    n.pot.rotation.set(0, 0, 0);
    n.pot.position.set(...n.potHome);
    n.people(null);
    n.rainZ = null;
  };
  n.reset();
  return n;
}
