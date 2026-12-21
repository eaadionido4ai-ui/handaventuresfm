import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
} from 'three';
import { toonMaterial } from '../engine/toon.js';
import { damp, lerp, seededRandom } from '../engine/geometry.js';
import { MeshBuilder } from '../engine/mesh-builder.js';
import { crowd } from './crowd.js';
import { AT, curtain, decal, frame, glass, outside, part, put, quiet } from './sets.js';
export const PI = Math.PI;
export const sin = Math.sin;
export const cos = Math.cos;
export const wallCrack = (e, t, n, i, o, s = 1, a = {}) => {
  const r = seededRandom(s);
  let l = t;
  let c = n;
  let h = a.a ?? -1.2;
  for (let u = 0; u < o; u++) {
    const p = 0.09 + r() * 0.1;
    const f = l + cos(h) * p;
    const d = c + sin(h) * p;
    e.tube(
      [
        [l, c, i],
        [(l + f) / 2 + 0.008, (c + d) / 2, i],
        [f, d, i],
      ],
      0.0075 * (1 - (u / o) * 0.6),
      '#5d5048',
      { k: 4, n: 3, flat: true },
    );
    if (u % 3 === 1) {
      const m = h + (r() < 0.5 ? 0.9 : -0.9);
      e.tube(
        [
          [f, d, i],
          [f + cos(m) * 0.05, d + sin(m) * 0.05, i],
          [f + cos(m) * 0.11, d + sin(m) * 0.1, i],
        ],
        0.005,
        '#5d5048',
        { k: 4, n: 3, flat: true },
      );
    }
    l = f;
    c = d;
    h += (r() - 0.5) * 1.1;
  }
};
export function classroom(e) {
  const t = AT.classroom;
  const n = { x: t, r: 8, g: new Group(), rainZ: -7.6 };
  n.g.position.x = t;
  e.add(n.g);
  const i = new MeshBuilder(71);
  const o = 3.3;
  const s = 2.9;
  const a = -2.5;
  const r = [-2.8, -1.92, 0, 1.98];
  const l = [
    [-1.02, 0.28],
    [0.62, 1.92],
  ];
  i.planks(-o, o, a, 6, 0.24, ['#c9a273', '#c19a6b', '#d2ad80', '#bb9262']);
  i.wall('back', a, -o, o, s, '#fdf0cf', {
    low: 0.94,
    lowC: '#86c2dc',
    holes: [r, ...l.map(([d, m]) => [d, m, 1.02, 2.14])],
  });
  i.wall('left', -o, a, 6, s, '#f8e8c2', { low: 0.94, lowC: '#7bb8d3' });
  i.wall('right', o, a, 6, s, '#f8e8c2', { low: 0.94, lowC: '#7bb8d3' });
  {
    const d = new PlaneGeometry(o * 2, 8.6, 8, 10).rotateX(PI / 2);
    d.translate(0, s, 1.7);
    i.add(d, '#efe6d2', { flat: true, j: 0 });
    for (let m = 0; m < 4; m++) {
      i.box(0, s - 0.1, a + 0.7 + m * 1.9, o * 2, 0.1, 0.12, '#d8c9a8', { flat: true });
    }
  }
  frame(i, -2.36, 0.99, a, 0.88, 1.98, '#fffaf0', 1, 1);
  i.box(-2.36, -0.005, a, 0.94, 0.02, 0.2, '#8a7a66');
  for (const [d, m] of l) {
    frame(i, (d + m) / 2, 1.58, a, m - d, 1.12, '#fffaf0', 3, 2);
  }
  i.box(-o + 0.03, 0.92, -0.62, 0.05, 1.16, 2.72, '#a8693f');
  i.box(-o + 0.085, 0.9, -0.62, 0.09, 0.035, 2.6, '#c98a4c');
  for (let d = 0; d < 3; d++) {
    i.box(-o + 0.1, 0.935, -1.2 + d * 0.16, 0.02, 0.018, 0.08, ['#fffdf6', '#ffd44f', '#8fd0f5'][d], { flat: true });
  }
  {
    const d = decal(2.56, 1.02, 1024, 408, (m, g, y) => {
      m.fillStyle = '#2f5f4c';
      m.fillRect(0, 0, g, y);
      const x = seededRandom(3);
      for (let b = 0; b < 26; b++) {
        m.strokeStyle = `rgba(255,255,255,${0.02 + x() * 0.04})`;
        m.lineWidth = 14 + x() * 40;
        m.beginPath();
        m.moveTo(x() * g, x() * y);
        m.lineTo(x() * g, x() * y);
        m.stroke();
      }
      m.lineCap = m.lineJoin = 'round';
      m.fillStyle = '#fdfdf4';
      m.font = '700 84px "Playpen Sans", sans-serif';
      m.fillText('Science', 60, 104);
      m.strokeStyle = '#fdfdf4';
      m.lineWidth = 5;
      m.beginPath();
      m.moveTo(62, 126);
      m.lineTo(380, 122);
      m.stroke();
      m.font = '500 50px "Playpen Sans", sans-serif';
      m.fillText('How plants grow', 62, 196);
      m.strokeStyle = '#ffd95e';
      m.lineWidth = 7;
      m.beginPath();
      m.arc(880, 96, 42, 0, 7);
      m.stroke();
      for (let b = 0; b < 8; b++) {
        const w = (b * PI) / 4;
        m.beginPath();
        m.moveTo(880 + cos(w) * 58, 96 + sin(w) * 58);
        m.lineTo(880 + cos(w) * 78, 96 + sin(w) * 78);
        m.stroke();
      }
      m.strokeStyle = '#8fe08a';
      m.lineWidth = 8;
      m.beginPath();
      m.moveTo(690, 350);
      m.quadraticCurveTo(684, 250, 700, 170);
      m.stroke();
      for (const [b, w, T] of [
        [690, 270, 1],
        [692, 230, -1],
        [698, 200, 1],
      ]) {
        m.beginPath();
        m.ellipse(b + T * 34, w - 12, 34, 14, -T * 0.5, 0, 7);
        m.stroke();
      }
      m.strokeStyle = '#d9a86a';
      m.lineWidth = 6;
      m.beginPath();
      m.moveTo(560, 352);
      m.lineTo(830, 352);
      m.stroke();
      m.strokeStyle = '#8fd0f5';
      for (let b = 0; b < 4; b++) {
        m.beginPath();
        m.moveTo(560 + b * 26, 180 + b * 10);
        m.lineTo(552 + b * 26, 206 + b * 10);
        m.stroke();
      }
    });
    put(d, -o + 0.062, 1.5, -0.62, PI / 2);
    n.g.add(d);
  }
  i.box(-2.62, 0.64, 0.98, 0.62, 0.05, 1.1, '#b9774a', { r: 0.015 });
  for (const d of [-2.86, -2.38]) {
    for (const m of [0.5, 1.46]) {
      i.box(d, 0, m, 0.06, 0.64, 0.06, '#8a5436');
    }
  }
  i.box(-2.4, 0.3, 0.98, 0.03, 0.34, 0.96, '#a8693f');
  for (let d = 0; d < 3; d++) {
    i.box(-2.64, 0.69 + d * 0.035, 1.26, 0.24, 0.033, 0.18, ['#e4473a', '#2a9d8f', '#ffc93c'][d], { ry: 0.1 * d });
  }
  i.cyl(-2.6, 0.69, 0.7, 0.036, 0.04, 0.09, '#2f7fd0', { n: 14 });
  for (let d = 0; d < 3; d++) {
    i.cyl(-2.6 + d * 0.012 - 0.012, 0.74, 0.7, 0.006, 0.006, 0.12, ['#ffc93c', '#e4473a', '#3fbf7a'][d], {
      rz: 0.15 * (d - 1),
    });
  }
  i.cyl(-1.47, 2.36, a + 0.03, 0.17, 0.17, 0.04, '#fffaf0', { rx: PI / 2, n: 26 });
  i.cyl(-1.47, 2.36, a + 0.02, 0.19, 0.19, 0.04, '#2d4a7c', { rx: PI / 2, n: 26 });
  i.box(-1.47, 2.35, a + 0.078, 0.014, 0.12, 0.008, '#2d2932', { flat: true });
  i.box(-1.43, 2.35, a + 0.078, 0.09, 0.014, 0.008, '#2d2932', { flat: true });
  i.box(0.45, 2.3, a + 0.07, 0.34, 0.24, 0.14, '#f4f1e8', { r: 0.02 });
  for (let d = 0; d < 5; d++) {
    i.box(0.45, 2.345 + d * 0.034, a + 0.146, 0.26, 0.012, 0.006, '#8f98a3', { flat: true });
  }
  {
    const d = decal(0.62, 0.8, 400, 516, (m, g, y) => {
      m.fillStyle = '#1d2f5e';
      m.fillRect(0, 0, g, y);
      m.fillStyle = '#ffc400';
      m.font = '700 46px "Playpen Sans", sans-serif';
      m.textAlign = 'center';
      m.fillText('Our planets', g / 2, 62);
      ['#f5b62e', '#b5a89a', '#e8a35c', '#4fa3e0', '#d9573c', '#d8a878', '#e6cf95'].forEach((b, w) => {
        const T = w * 0.92;
        const S = w ? 44 + w * 25 : 0;
        m.strokeStyle = 'rgba(255,255,255,.28)';
        m.lineWidth = 2;
        if (w) {
          m.beginPath();
          m.arc(200, 296, S, 0, 7);
          m.stroke();
        }
        m.fillStyle = b;
        m.beginPath();
        m.arc(200 + cos(T) * S, 296 + sin(T) * S, w ? 9 + (w % 3) * 5 : 34, 0, 7);
        m.fill();
      });
    });
    put(d, -1.47, 1.58, a + 0.022);
    n.g.add(d);
  }
  n.cab = new Group();
  {
    const d = new MeshBuilder(72);
    d.box(0, 0.04, 0, 0.86, 1.8, 0.46, '#b9774a', { lo: 0.9 });
    d.box(0, 0, 0.01, 0.8, 0.05, 0.4, '#8a5436');
    for (const m of [-1, 1]) {
      d.box(m * 0.21, 0.1, 0.235, 0.39, 1.68, 0.02, '#cf8d58', { flat: true });
      d.box(m * 0.21, 0.2, 0.248, 0.29, 0.66, 0.012, '#b9774a', { flat: true });
      d.box(m * 0.21, 1.02, 0.248, 0.29, 0.66, 0.012, '#b9774a', { flat: true });
      d.ball(m * 0.045, 0.94, 0.262, 0.022, '#f0cd62');
    }
    n.cab.add(part(d));
    put(n.cab, 2.6, 0, a + 0.27);
  }
  n.g.add(n.cab);
  n.box = new Group();
  {
    const d = new MeshBuilder(73);
    d.box(0, 0, 0, 0.58, 0.4, 0.4, '#d9a860', { lo: 0.9 });
    d.box(0, 0.401, 0, 0.58, 0.006, 0.1, '#f3dba8', { flat: true });
    d.box(0, 0.14, 0.201, 0.1, 0.262, 0.004, '#f3dba8', { flat: true });
    d.box(0.16, 0.09, 0.202, 0.16, 0.1, 0.004, '#fffdf6', { flat: true });
    for (let m = 0; m < 2; m++) {
      d.box(0.16, 0.115 + m * 0.035, 0.205, 0.11, 0.01, 0.003, '#5d5048', { flat: true });
    }
    n.box.add(part(d));
  }
  n.g.add(n.box);
  i.box(3.1, 0, -0.95, 0.34, 0.06, 1.5, '#8a5436');
  for (const d of [0.06, 0.48, 0.9]) {
    i.box(3.1, d, -0.95, 0.34, 0.035, 1.5, '#c98a4c');
  }
  for (const d of [-1.69, -0.21]) {
    i.box(3.1, 0, d, 0.35, 1.28, 0.04, '#b9774a');
  }
  i.box(3.26, 0.04, -0.95, 0.03, 1.22, 1.46, '#a8693f');
  i.box(3.1, 1.27, -0.95, 0.36, 0.035, 1.54, '#c98a4c');
  const c = (d, m, g) => {
    const y = new MeshBuilder(m);
    const x = seededRandom(m);
    g(y, x, ['#e4473a', '#2f7fd0', '#ffc93c', '#2a9d8f', '#8262b0', '#f2793a', '#e8577e', '#5fb7e8']);
    return part(y);
  };
  n.books = c(0, 8, (d, m, g) => {
    for (const y of [0.515, 0.935]) {
      let x = -1.62;
      for (; x < -0.34;) {
        const b = 0.045 + m() * 0.035;
        const w = 0.22 + m() * 0.08;
        d.box(3.06, y, x + b / 2, 0.2, w, b - 0.004, g[Math.floor(m() * 8)], { flat: true });
        x += b;
      }
    }
    for (let y = 0; y < 3; y++) {
      d.box(3.06, 0.1 + y * 0.05, -1.3, 0.22, 0.046, 0.3, g[y + 2], { flat: true });
    }
  });
  n.fallen = c(0, 9, (d, m, g) => {
    for (let y = 0; y < 13; y++) {
      d.box(2.42 + m() * 0.5, 0 + (y % 3) * 0.028, -1.75 + m() * 1.55, 0.2, 0.045, 0.26, g[y % 8], {
        flat: true,
        ry: m() * 3,
        rz: (m() - 0.5) * 0.3,
      });
    }
    for (let y = 0; y < 5; y++) {
      d.box(3.04, 0.935, -1.55 + y * 0.09, 0.2, 0.24, 0.05, g[y], { flat: true, rx: 0.3 });
    }
  });
  n.g.add(n.books, n.fallen);
  n.g.add(quiet(i.build({})));
  {
    const d = new MeshBuilder(74);
    wallCrack(d, 0.36, 1, a + 0.012, 11, 4, { a: -2 });
    wallCrack(d, 1.98, 2.16, a + 0.012, 9, 7, { a: 0.9 });
    wallCrack(d, -1.8, 2.05, a + 0.012, 8, 12, { a: 1.1 });
    d.box(0.3, 0, a + 0.16, 0.1, 0.03, 0.07, '#f3e6c8', { ry: 0.5 });
    d.box(0.5, 0, a + 0.22, 0.06, 0.02, 0.06, '#f3e6c8', { ry: 1.1 });
    d.box(1.8, 0, a + 0.2, 0.08, 0.025, 0.06, '#f3e6c8', { ry: 0.2 });
    n.cracks = part(d);
    n.g.add(n.cracks);
  }
  n.out = outside(0, a, { px: 1.6 });
  n.out.position.y = -1.15;
  n.g.add(n.out);
  {
    const d = new MeshBuilder(75);
    d.box(0, -0.06, a - 0.75, 9, 0.06, 1.4, '#cbbca6');
    d.box(0, 0.86, a - 1.42, 9, 0.07, 0.1, '#2f8f6b');
    for (let m = 0; m < 26; m++) {
      d.box(-4.4 + m * 0.35, 0, a - 1.42, 0.05, 0.88, 0.05, '#2f8f6b');
    }
    n.g.add(part(d));
  }
  n.winG = [];
  for (const [d, m] of l) {
    const g = glass(m - d, 1.12);
    put(g, (d + m) / 2, 1.58, a - 0.03);
    n.g.add(g);
    n.winG.push(g);
  }
  n.curt = [];
  for (const [d, m] of l) {
    for (const g of [-1, 1]) {
      const y = curtain((m - d) / 2 + 0.1, 1.34, '#5b8fd0', '#ffd98a', { sw: 0.5 });
      y.position.set(0, 2.24, a + 0.13);
      n.g.add(y);
      n.curt.push({ m: y, s: g, e: g < 0 ? d - 0.06 : m + 0.06, hw: ((m - d) / 2 + 0.1) / 2 });
    }
  }
  for (const [d, m] of l) {
    const g = new Mesh(
      new CylinderGeometry(0.015, 0.015, m - d + 0.34, 8).rotateZ(PI / 2),
      toonMaterial({ color: '#a8693f' }),
    );
    put(g, (d + m) / 2, 2.26, a + 0.13);
    n.g.add(g);
  }
  n.shut = n.shutT = 0;
  n.doorG = new Group();
  {
    const d = new MeshBuilder(3);
    d.box(0.43, 0.01, 0, 0.86, 1.95, 0.05, '#3f8f86');
    for (const m of [0.24, 0.7]) {
      d.box(0.43, 1.95 * m - 0.28, 0.028, 0.58, 0.58, 0.02, '#347a72', { flat: true });
    }
    d.box(0.77, 0.86, 0.035, 0.07, 0.17, 0.02, '#d7dde4', { flat: true });
    d.ball(0.77, 0.96, 0.06, 0.028, '#f0cd62');
    n.doorG.add(part(d));
    put(n.doorG, -2.79, 0, a + 0.02);
  }
  n.g.add(n.doorG);
  n.doorT = n.doorK = 0;
  n.lampM = new MeshBasicMaterial({ color: '#fffbe6', toneMapped: false });
  n.lamps = [];
  for (const [d, m] of [
    [-0.9, -0.5],
    [1.25, -0.5],
    [0.2, 1.9],
  ]) {
    const g = new Group();
    const y = new MeshBuilder(5);
    for (const b of [-1, 1]) {
      y.cyl(b * 0.42, -0.46, 0, 0.006, 0.006, 0.46, '#6b6670', { n: 5 });
    }
    y.box(0, -0.52, 0, 1.16, 0.06, 0.16, '#f4f1e8');
    g.add(part(y));
    const x = new Mesh(new CylinderGeometry(0.024, 0.024, 1.06, 12).rotateZ(PI / 2), n.lampM);
    x.position.y = -0.545;
    g.add(x);
    put(g, d, s, m);
    n.g.add(g);
    n.lamps.push(g);
  }
  n.swing = 0;
  const h = () => {
    const d = new MeshBuilder(76);
    d.box(0, 0.625, 0, 0.78, 0.04, 0.52, '#e0a860', { r: 0.014 });
    d.box(0, 0.54, 0, 0.66, 0.085, 0.42, '#c98a4c');
    for (const m of [-0.34, 0.34]) {
      for (const g of [-0.2, 0.2]) {
        d.box(m, 0, g, 0.04, 0.62, 0.04, '#5b7fa6');
      }
    }
    for (const m of [-0.34, 0.34]) {
      d.box(m, 0.1, 0, 0.03, 0.03, 0.4, '#5b7fa6');
    }
    return part(d);
  };
  const u = (d) => {
    const m = new MeshBuilder(77);
    m.box(0, 0.36, 0, 0.38, 0.035, 0.36, d, { r: 0.012 });
    for (const g of [-0.16, 0.16]) {
      for (const y of [-0.15, 0.15]) {
        m.box(g, 0, y, 0.03, 0.36, 0.03, '#5b7fa6');
      }
    }
    for (const g of [-0.14, 0.14]) {
      m.box(0.17, 0.38, g, 0.03, 0.4, 0.03, '#5b7fa6');
    }
    m.box(0.17, 0.58, 0, 0.025, 0.17, 0.34, d, { r: 0.01 });
    return part(m);
  };
  n.D = [
    [0, 0.42],
    [1.16, 0.42],
    [-0.62, -1.1],
    [0.54, -1.1],
    [1.62, -1.1],
  ];
  n.desks = n.D.map(([d, m], g) => {
    const y = put(h(), d, 0, m);
    n.g.add(y);
    return y;
  });
  n.chairs = n.D.map(([d, m], g) => {
    const y = put(u(['#ffc93c', '#e4473a', '#2a9d8f', '#f2793a', '#5fb7e8'][g]), d + 0.52, 0, m);
    n.g.add(y);
    return y;
  });
  {
    const d = new MeshBuilder(78);
    for (const [m, g, y] of [
      [-0.1, 0.4, '#2f7fd0'],
      [1.06, 0.44, '#e8577e'],
      [-0.68, -1.08, '#ffc93c'],
      [0.48, -1.14, '#2a9d8f'],
      [1.58, -1.08, '#8262b0'],
    ]) {
      d.box(m, 0.666, g, 0.24, 0.018, 0.18, y, { flat: true, ry: 0.15 });
      d.box(m + 0.02, 0.685, g, 0.21, 0.004, 0.16, '#fffdf6', { flat: true, ry: 0.15 });
      d.cyl(m - 0.2, 0.672, g - 0.06, 0.006, 0.006, 0.15, '#ffc93c', { rx: PI / 2, ry: 0.6, n: 6 });
    }
    n.notes = part(d);
    n.g.add(n.notes);
  }
  n.bags = new Group();
  {
    const d = new MeshBuilder(79);
    for (const [m, g, y] of [
      [2.16, 0.1, '#f2793a'],
      [0.1, -1.5, '#e8577e'],
      [1.2, -1.52, '#3fbf7a'],
    ]) {
      d.box(m, 0, g, 0.26, 0.3, 0.16, y, { r: 0.05 });
      d.box(m, 0.04, g + 0.085, 0.18, 0.12, 0.04, y, { r: 0.02, lo: 0.7 });
    }
    n.bags.add(part(d));
    n.g.add(n.bags);
  }
  const p = {};
  const f = {
    chair: [
      [-0.1, -1.1, -1.35, { seed: 3, pose: 'chair' }],
      [1.06, -1.1, -1.35, { seed: 4, pose: 'chair' }],
    ],
    duck: [
      [-0.62, -1.12, 0.4, { seed: 3, pose: 'duck', mood: 'worried' }],
      [0.54, -1.12, 0.1, { seed: 4, pose: 'duck', mood: 'worried' }],
    ],
    cover: [
      [-0.62, -1.62, -1.3, { seed: 3, pose: 'cover', mood: 'worried' }],
      [0.02, -1.66, -1.3, { seed: 4, pose: 'cover', mood: 'worried' }],
      [0.66, -1.62, -1.3, { seed: 8, pose: 'cover', mood: 'worried' }],
    ],
    corner: [
      [3.02, 0.42, -1.1, { seed: 3, pose: 'sit', mood: 'worried' }],
      [2.98, 1, -1.3, { seed: 4, pose: 'sit', mood: 'worried' }],
      [2.46, 0.36, -0.7, { seed: 8, pose: 'sit', mood: 'worried' }],
      [3, 2.15, -1.5, { seed: 11, pose: 'sit', mood: 'worried' }],
    ],
  };
  n.kids = (d) => {
    for (const m in p) {
      p[m].visible = m === d;
    }
    if (d && !p[d]) {
      p[d] = crowd(f[d]);
      n.g.add(p[d]);
    }
  };
  {
    const m = new BufferGeometry();
    const g = new Float32Array(360);
    const y = seededRandom(6);
    for (let x = 0; x < 120; x++) {
      g.set([(y() - 0.5) * 6, y() * s, -2.3 + y() * 4.6], x * 3);
    }
    m.setAttribute('position', new BufferAttribute(g, 3));
    n.dust = new Points(
      m,
      new PointsMaterial({ color: '#fff6e0', size: 0.028, transparent: true, opacity: 0.75, depthWrite: false }),
    );
    n.dust.frustumCulled = false;
    n.dustV = Array.from({ length: 120 }, () => 0.5 + y() * 0.9);
    n.g.add(n.dust);
  }
  n.shake = 0;
  n.update = (d, m) => {
    n.doorK = damp(n.doorK, n.doorT, 5, d);
    n.doorG.rotation.y = -n.doorK * 1.6;
    n.shut = damp(n.shut, n.shutT, 3, d);
    for (const y of n.curt) {
      const x = lerp(0.3, 1, n.shut);
      y.m.scale.x = x;
      y.m.position.x = y.e - y.s * y.hw * x;
    }
    const g = n.shake;
    n.swing = damp(n.swing, g, g > n.swing ? 3 : 0.5, d);
    n.lamps.forEach((y, x) => {
      y.rotation.z = n.swing * 0.42 * sin(m * 3.4 + x);
      y.rotation.x = n.swing * 0.2 * sin(m * 2.7 + x * 2);
    });
    n.desks.forEach((y, x) => {
      y.position.x = n.D[x][0] + g * 0.012 * sin(m * 47 + x);
      y.rotation.y = g * 0.01 * sin(m * 39 + x * 2);
    });
    n.cab.rotation.z = g * 0.016 * sin(m * 31);
    n.cab.position.x = 2.6 + g * 0.01 * sin(m * 43);
    n.dust.visible = g > 0.2 || n.dustK > 0.02;
    n.dustK = damp(n.dustK ?? 0, g > 0.2 ? 0.75 : 0, 1.2, d);
    n.dust.material.opacity = n.dustK;
    if (n.dust.visible) {
      const y = n.dust.geometry.attributes.position;
      for (let x = 0; x < y.count; x++) {
        let b = y.getY(x) - d * n.dustV[x];
        if (b < 0) {
          b += s;
        }
        y.setY(x, b);
      }
      y.needsUpdate = true;
    }
    for (const y in p) {
      if (p[y].visible) {
        p[y].userData.move(m, y === 'duck' && g ? 3 : 1);
      }
    }
  };
  n.lit = (d) => n.lampM.color.set(d ? '#fffbe6' : '#8d98ab');
  n.boxAt = (d) => {
    n.boxIs = d;
    if (d === 'top') {
      n.box.position.set(2.6, 1.84, a + 0.28);
      n.box.rotation.set(0, 0.08, 0);
    } else if (d === 'floor') {
      n.box.position.set(2.62, 0, a + 0.86);
      n.box.rotation.set(0, -0.15, 0);
    } else {
      n.box.position.set(2.5, 0.02, -1.16);
      n.box.rotation.set(0, 0.55, 0);
    }
  };
  n.after = (d) => {
    n.books.visible = !d;
    n.fallen.visible = n.cracks.visible = !!d;
    if (d) {
      n.chairs[4].rotation.set(0, 0.5, 1.45);
      n.chairs[4].position.set(2.02, 0.17, -0.62);
    }
  };
  n.reset = () => {
    n.doorT = n.doorK = 0;
    n.shut = n.shutT = 0;
    n.shake = n.swing = 0;
    n.dustK = 0;
    n.lit(true);
    n.boxAt('top');
    n.desks.forEach((d, m) => {
      d.visible = true;
      put(d, n.D[m][0], 0, n.D[m][1]);
    });
    n.chairs.forEach((d, m) => {
      d.visible = true;
      d.rotation.set(0, 0, 0);
      d.position.set(n.D[m][0] + 0.52, 0, n.D[m][1]);
    });
    n.notes.visible = n.bags.visible = true;
    n.after(false);
    n.kids(null);
  };
  n.reset();
  return n;
}
