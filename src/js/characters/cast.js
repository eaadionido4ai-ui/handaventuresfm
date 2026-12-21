import {
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  Shape,
  SphereGeometry,
  SplineCurve,
  TorusGeometry,
  TubeGeometry,
  Vector2,
} from 'three';
import { toonMaterial } from '../engine/toon.js';
import {
  capsule,
  hairShell,
  headSurface,
  latheProfile,
  lerp,
  mergeGeometries,
  placeGeometry,
  roundedBox,
  smooth,
} from '../engine/geometry.js';
import { Actor, shadowMesh, vec3 } from './actor.js';
import { PI, canvasTexture, cos, sin } from '../engine/canvas-texture.js';
const KID_BODY = {
  ph: 0.425,
  tl: 0.285,
  neck: 0.012,
  hr: 0.232,
  sw: 0.104,
  shY: 0.651,
  hw: 0.058,
  ul: 0.195,
  ll: 0.185,
  ank: 0.048,
  al: 0.15,
  fl: 0.142,
  ar: 0.036,
  lr: 0.044,
  hd: 0.046,
  step: 0.36,
  speed: 1,
  lift: 0.085,
  fz: 0,
  off: 1.3,
};
const MAN_BODY = {
  ph: 0.72,
  tl: 0.46,
  neck: 0.03,
  hr: 0.212,
  sw: 0.168,
  shY: 1.104,
  hw: 0.084,
  ul: 0.335,
  ll: 0.325,
  ank: 0.054,
  al: 0.256,
  fl: 0.234,
  ar: 0.051,
  lr: 0.061,
  hd: 0.056,
  step: 0.56,
  speed: 1.25,
  lift: 0.08,
  stoop: 0.02,
  fz: 0,
  off: 3.1,
};
const WOMAN_BODY = {
  ph: 0.68,
  tl: 0.43,
  neck: 0.03,
  hr: 0.212,
  sw: 0.14,
  shY: 1.036,
  hw: 0.076,
  ul: 0.315,
  ll: 0.308,
  ank: 0.052,
  al: 0.238,
  fl: 0.216,
  ar: 0.042,
  lr: 0.054,
  hd: 0.05,
  step: 0.5,
  speed: 1.2,
  lift: 0.07,
  stoop: 0.015,
  fz: 0,
  off: 0.7,
};
const TEEN_BODY = {
  ph: 0.635,
  tl: 0.405,
  neck: 0.024,
  hr: 0.216,
  sw: 0.142,
  shY: 0.97,
  hw: 0.073,
  ul: 0.293,
  ll: 0.286,
  ank: 0.052,
  al: 0.222,
  fl: 0.205,
  ar: 0.044,
  lr: 0.053,
  hd: 0.052,
  step: 0.5,
  speed: 1.35,
  lift: 0.085,
  stoop: 0.03,
  fz: 0,
  off: 2.1,
};
const LOLA_BODY = {
  ph: 0.52,
  tl: 0.375,
  neck: 0.03,
  hr: 0.22,
  sw: 0.128,
  shY: 0.818,
  hw: 0.07,
  ul: 0.235,
  ll: 0.225,
  ank: 0.05,
  al: 0.186,
  fl: 0.172,
  ar: 0.043,
  lr: 0.048,
  hd: 0.05,
  step: 0.25,
  speed: 0.75,
  lift: 0.035,
  stoop: 0.21,
  waddle: 0.02,
  fz: 0,
  off: 0.2,
  toe: 0.22,
};
const UNSCALED_KEYS = new Set(['stoop', 'waddle', 'off', 'toe']);
const scaleBody = (e, t, n = {}) => {
  const i = {};
  for (const o in e) {
    i[o] = UNSCALED_KEYS.has(o) ? e[o] : e[o] * t;
  }
  return { ...i, ...n };
};
const TORSO_PROFILES = {
  kid: [
    [0, -0.21],
    [0.96, -0.18],
    [1.21, 0.07],
    [1.17, 0.386],
    [1.125, 0.65],
    [0.94, 0.835],
    [0.56, 0.94],
    [0.35, 1],
  ],
  man: [
    [0, -0.19],
    [0.92, -0.17],
    [1.06, 0],
    [1.04, 0.3],
    [1.1, 0.6],
    [1.04, 0.82],
    [0.63, 0.936],
    [0.37, 0.985],
  ],
  woman: [
    [0, -0.26],
    [1.02, -0.24],
    [1.14, -0.1],
    [0.96, 0.22],
    [1.07, 0.56],
    [1, 0.81],
    [0.62, 0.935],
    [0.35, 0.99],
  ],
  gran: [
    [0, -0.13],
    [1.13, -0.12],
    [1.34, 0.08],
    [1.33, 0.35],
    [1.28, 0.59],
    [1.17, 0.78],
    [0.74, 0.923],
    [0.33, 0.997],
  ],
};
const HIP_PROFILES = {
  kid: [
    [0, -0.3],
    [0.91, -0.26],
    [1.23, -0.14],
    [1.22, 0],
    [1.13, 0.12],
  ],
  man: [
    [0, -0.26],
    [0.62, -0.24],
    [0.92, -0.13],
    [0.97, 0],
    [0.94, 0.07],
  ],
  woman: [
    [0, -0.28],
    [0.72, -0.25],
    [1.06, -0.13],
    [1.06, 0],
    [0.98, 0.08],
  ],
};
const bodyLathe = (e, t, n = {}) =>
  latheProfile(
    t.map(([i, o]) => [i * e.H.sw, o * e.H.tl]),
    { sx: 1.05, sz: 0.88, seg: 34, ...n },
  );
const addTorso = (e, t, n, i) => {
  const o = shadowMesh(bodyLathe(e, TORSO_PROFILES[t], i), typeof n === 'string' ? e.cloth(n) : n);
  e.spine.add(o);
  return o;
};
const addHips = (e, t, n, i) => {
  const o = shadowMesh(bodyLathe(e, HIP_PROFILES[t], i), typeof n === 'string' ? e.cloth(n) : n);
  e.pelvis.add(o);
  return o;
};
const patternMaterial = (e, t, n, i = {}) =>
  toonMaterial({
    color: e,
    rim: 0.8,
    hook: {
      key: t,
      vpars: `varying vec3 vPp;
`,
      vmain: `vPp = position;
`,
      fpars:
        `varying vec3 vPp;
` + (i.pars ?? ''),
      fcolor: n,
    },
  });
const glslColor = (e) => {
  const t = new Color(e);
  return `vec3(${t.r.toFixed(4)},${t.g.toFixed(4)},${t.b.toFixed(4)})`;
};
const stripedCloth = (e, t, n, i = 0.36) =>
  patternMaterial(
    e,
    'st' + t + n,
    `{ float f = fract(vPp.y*${n.toFixed(1)}); float e = fwidth(vPp.y)*${n.toFixed(1)}; diffuseColor.rgb = mix(diffuseColor.rgb, ${glslColor(t)}, smoothstep(0.0,e,f)*smoothstep(${i}+e,${i},f)); }
`,
  );
const dottedCloth = (e, t, n, i = 0.24) =>
  patternMaterial(
    e,
    'dt' + t + n,
    `{ vec2 q = vec2(atan(vPp.x,vPp.z)*0.17, vPp.y)*${n.toFixed(1)}; q.x += 0.5*floor(q.y); vec2 f = fract(q)-0.5; float d = length(f), e = fwidth(d)+0.001; diffuseColor.rgb = mix(diffuseColor.rgb, ${glslColor(t)}, smoothstep(${i}+e,${i}-e,d)); }
`,
  );
const floralCloth = (e, t, n, i) =>
  patternMaterial(
    e,
    'pt' + t + i,
    `{ vec2 q = vec2(atan(vPp.x,vPp.z)*0.19, vPp.y)*${i.toFixed(1)}; q.x += 0.5*floor(q.y); vec2 f = fract(q)-0.5; float an = atan(f.y,f.x)+floor(q.x)*1.3, d = length(f); float rr = 0.26*(0.72+0.28*cos(an*5.0)); float e = fwidth(d)+0.001; diffuseColor.rgb = mix(diffuseColor.rgb, ${glslColor(t)}, smoothstep(rr+e,rr-e,d)); diffuseColor.rgb = mix(diffuseColor.rgb, ${glslColor(n)}, smoothstep(0.08+e,0.08-e,d)); }
`,
  );
const slipper = (e, t, n) => (i, o) => {
  const s = new Group();
  const a = o.H.lr / 0.055;
  const r = roundedBox(0.1 * a, 0.024, n, 0.012);
  r.translate(0, -0.03, n * 0.2);
  s.add(shadowMesh(r, o.cloth(t)));
  const l = new SphereGeometry(0.5, 16, 12);
  l.scale(0.088 * a, 0.06, n * 0.86);
  l.translate(0, -0.002, n * 0.18);
  s.add(shadowMesh(l, o.skin));
  const c = new TorusGeometry(0.047 * a, 0.0115, 8, 14, PI);
  c.rotateX(-0.45);
  c.translate(0, -0.012, n * 0.36);
  s.add(shadowMesh(c, o.cloth(e)));
  return s;
};
const shoe =
  (e, t, n, i = 1) =>
  (o, s) => {
    const a = new Group();
    const r = new SphereGeometry(0.5, 18, 14);
    r.scale(0.104 * i, 0.088 * i, n);
    r.translate(0, 0.004, n * 0.18);
    const l = r.attributes.position;
    for (let h = 0; h < l.count; h++) {
      if (l.getY(h) < -0.028) {
        l.setY(h, -0.028);
      }
    }
    r.computeVertexNormals();
    a.add(shadowMesh(r, s.cloth(e)));
    const c = roundedBox(0.104 * i, 0.022, n * 0.98, 0.011);
    c.translate(0, -0.034, n * 0.18);
    a.add(shadowMesh(c, s.cloth(t)));
    return a;
  };
const hairBand = (e, t, n, i, o = 0.06) => smooth(o, -o, t - n) * smooth(o, -o, Math.abs(e) - i);
const addHair = (e, t, n, i = {}) => {
  const o = (e.hairM = toonMaterial({ color: t, rim: i.rim ?? 1.4 }));
  const s = shadowMesh(hairShell(e.H.hr, e.o.head, n, i.w ?? 104, i.h ?? 66), o);
  e.head.add(s);
  return o;
};
const attachToHead = (e, t, n, i, o) => {
  const s = e.H.hr;
  t.position.set(n * s, i * s, o * s);
  e.head.add(t);
  return t;
};
const addTuft = (e, t, n, i = 0, o = 1, s = -0.15) => {
  e.tuft = attachToHead(e, new Group(), i, o, s);
  for (const [a, r, l, c] of n) {
    const h = capsule(c ?? 0.015, 0.003, l, 8);
    h.rotateZ(r);
    h.translate(a, 0, 0);
    e.tuft.add(shadowMesh(h, t));
  }
};
const HAIR_COLORS = { k: '#2a1c1b', g: '#a9a3a6' };
const HAIR_BLACK = '#231a1b';
const faceShape = (e) => ({
  ex: 0.335,
  ey: -0.02,
  ew: 0.16,
  eh: 0.19,
  ir: 0.88,
  lash: 0.13,
  by: 0.295,
  bc: 0.22,
  bt: 0.032,
  bl: 0.168,
  my: -0.44,
  ms: 0.258,
  blush: 0.32,
  blushC: '#ea7560',
  iris: '#432413',
  brow: HAIR_COLORS.k,
  lip: '#7a352c',
  blink: 3.4,
  ...e,
});
const kidFaceShape = (e) =>
  faceShape({
    ex: 0.345,
    ey: -0.035,
    ew: 0.178,
    eh: 0.222,
    ir: 0.9,
    lash: 0.12,
    by: 0.285,
    bc: 0.24,
    bt: 0.03,
    bl: 0.165,
    my: -0.43,
    ms: 0.265,
    blush: 0.46,
    iris: '#4a2614',
    blink: 3.2,
    ...e,
  });
const CAST = {
  ate: () => ({
    H: scaleBody(KID_BODY, 1.07),
    skin: '#cf9970',
    head: { w: 1, h: 0.96, d: 0.95, jaw: 0.07, cheek: 0.085, chin: 0.015 },
    nose: 0.088,
    sleeve: 'short',
    top: '#e4473a',
    bottom: '#35609f',
    legs: 'short',
    shoe: slipper('#ffc93c', '#f5f1e6', 0.18),
    face: kidFaceShape({ lash: 0.15 }),
    dress(e) {
      addTorso(e, 'kid', '#e4473a');
      addHips(e, 'kid', '#35609f');
      addNeckline(e, '#ffe9d8', 0.4, 0.955, 0.0085);
      const t = addHair(e, HAIR_BLACK, (n, i) => {
        const o = Math.abs(n);
        const s = 0.46 + 0.1 * Math.exp(-(n * n) / 0.05) + 0.03 * cos(n * 7) - 0.15 * o * o;
        const a = 1.06 + 0.12 * smooth(0.1, -0.6, i);
        let r = lerp(1.08 + 0.01 * cos(n * 24) * smooth(1.2, 0.5, i), 0.86, hairBand(n, i, s, a));
        r += 0.025 * smooth(0.2, 1.1, i);
        const l = Math.exp(-(n * n) / 0.003) * smooth(0.62, 0.95, i);
        return lerp(r - 0.018 * l, 0.93, smooth(-0.5, -0.8, i));
      });
      e.buns = [];
      for (const n of [-1, 1]) {
        const i = new Group();
        const o = new SphereGeometry(e.H.hr * 0.46, 26, 20);
        const s = o.attributes.position;
        for (let r = 0; r < s.count; r++) {
          const l = s.getX(r);
          const c = s.getY(r);
          const h = s.getZ(r);
          const u = 1 + 0.035 * cos(Math.atan2(c, h) * 5 + l * 40);
          s.setXYZ(r, l * u, c * u, h * u);
        }
        o.computeVertexNormals();
        o.translate(n * e.H.hr * 0.36, e.H.hr * 0.1, 0);
        i.add(shadowMesh(o, t));
        const a = new TorusGeometry(e.H.hr * 0.17, 0.017, 10, 20);
        a.rotateY(PI / 2);
        a.rotateZ(n * 0.25);
        i.add(shadowMesh(a, e.cloth('#2f7ae0')));
        attachToHead(e, i, n * 0.94, 0.5, -0.1);
        e.buns.push(i);
      }
    },
    loose(e) {
      const t = e.sway;
      e.buns.forEach((n, i) => n.rotation.set(t.z * 0.7, 0, t.x * 0.8 + (i ? 1 : -1) * t.y * 0.8));
    },
  }),
  kuyaYou: () => ({
    H: scaleBody(KID_BODY, 1.09),
    skin: '#b67c50',
    head: { w: 1, h: 0.97, d: 0.95, jaw: 0.07, cheek: 0.075, chin: 0.02 },
    nose: 0.092,
    sleeve: 'short',
    top: '#2e6fd0',
    bottom: '#c8a468',
    legs: 'short',
    shoe: shoe('#f4f1e8', '#e4473a', 0.18),
    face: kidFaceShape({ by: 0.3, bt: 0.034 }),
    dress(e) {
      addTorso(e, 'kid', '#2e6fd0');
      addHips(e, 'kid', '#c8a468');
      addNeckline(e, '#ffffff', 0.4, 0.955, 0.009);
      const t = bodyLathe(
        e,
        [
          [1.195, 0.4],
          [1.185, 0.44],
          [1.165, 0.52],
          [1.145, 0.56],
        ],
        { seg: 34, smoothN: 8 },
      );
      e.spine.add(shadowMesh(t, e.cloth('#ffffff')));
      const n = (o) => Math.abs((((o % 1) + 1) % 1) - 0.5) * 2;
      const i = addHair(e, HAIR_BLACK, (o, s) => {
        const a = Math.abs(o);
        const r = 0.43 + 0.2 * n(o * 1.55 + 0.3) - 0.06 * a;
        const l = 1.1 + 0.28 * smooth(0.05, -0.15, s);
        let c = lerp(1.062 + 0.012 * cos(o * 18 + s * 4) * smooth(1.3, 0.6, s), 0.86, hairBand(o, s, r, l, 0.045));
        c += 0.055 * smooth(0.3, 1.1, s);
        return lerp(c, 0.93, smooth(-0.16, -0.36, s) * smooth(0.9, 1.3, a));
      });
      addTuft(e, i, [
        [-0.016, 0.45, 0.062],
        [0.006, -0.05, 0.08],
        [0.026, -0.5, 0.058],
      ]);
    },
    loose: swayTuft,
  }),
  migo: () => ({
    H: scaleBody(KID_BODY, 0.82, { hr: 0.206 }),
    skin: '#cf9970',
    head: { w: 1.02, h: 0.95, d: 0.95, jaw: 0.05, cheek: 0.1, chin: 0.01 },
    nose: 0.085,
    sleeve: 'short',
    top: '#f7b90a',
    bottom: '#2f8f6b',
    legs: 'short',
    shoe: slipper('#e4473a', '#2b3a55', 0.15),
    face: kidFaceShape({ ew: 0.185, eh: 0.235, ms: 0.25, blush: 0.55 }),
    dress(e) {
      addTorso(e, 'kid', stripedCloth('#f7b90a', '#e2760a', 21));
      addHips(e, 'kid', '#2f8f6b');
      addNeckline(e, '#e2760a', 0.42, 0.95, 0.009);
      const t = addHair(e, HAIR_BLACK, (n, i) => {
        const o = Math.abs(n);
        const s = 0.6 + 0.02 * cos(n * 11) - 0.14 * o * o;
        let r = lerp(1.052 + 0.008 * cos(n * 20), 0.86, hairBand(n, i, s, 1.13));
        r += 0.03 * smooth(0.4, 1.1, i);
        return lerp(r, 0.93, smooth(-0.1, -0.3, i));
      });
      addTuft(
        e,
        t,
        [
          [0, -0.62, 0.085, 0.017],
          [0.006, -0.95, 0.06, 0.013],
        ],
        0,
        1,
        0.05,
      );
    },
    loose: swayTuft,
  }),
  tonton: () => ({
    H: scaleBody(KID_BODY, 1.05),
    skin: '#a86d44',
    head: { w: 1.03, h: 0.95, d: 0.96, jaw: 0.04, cheek: 0.1, chin: 0.015 },
    nose: 0.098,
    sleeve: 'short',
    top: '#f2793a',
    bottom: '#3a3f58',
    legs: 'short',
    shoe: slipper('#36a0e0', '#f5f1e6', 0.182),
    face: kidFaceShape({ blush: 0.34, by: 0.275 }),
    dress(e) {
      addTorso(e, 'kid', '#f2793a', { sx: 1.1 });
      addHips(e, 'kid', '#3a3f58', { sx: 1.1 });
      addNeckline(e, '#fff3df', 0.42, 0.955, 0.009);
      const t = starGeometry(0.04, 0.006);
      t.translate(0, 0.15, 0.107);
      e.spine.add(shadowMesh(t, e.cloth('#fff3df')));
      addHair(
        e,
        HAIR_BLACK,
        (n, i) => {
          const o = Math.abs(n);
          let s = lerp(1.045, 0.86, hairBand(n, i, 0.62, 1.14));
          s = lerp(s, 0.95, smooth(0.3, 0.5, i));
          return lerp(s, 0.93, smooth(-0.08, -0.26, i));
        },
        { w: 72, h: 48 },
      );
      addCap(e, '#2b59c3', '#1e3f8f', { side: -0.95, up: 0.34 });
    },
  }),
  mama: () => ({
    H: scaleBody(WOMAN_BODY, 1),
    skin: '#c58a5f',
    head: { w: 0.98, h: 1, d: 0.95, jaw: 0.07, cheek: 0.05, chin: 0.03 },
    nose: 0.1,
    sleeve: 'short',
    top: '#2a9d8f',
    bottom: '#3d4c70',
    legs: 'long',
    shoe: slipper('#f2c14e', '#7a4a34', 0.225),
    face: faceShape({ lash: 0.17, bt: 0.024, blush: 0.36 }),
    dress(e) {
      addTorso(e, 'woman', '#2a9d8f');
      addHips(e, 'woman', '#3d4c70');
      const t = new TorusGeometry(0.062, 0.013, 8, 26);
      t.scale(1, 1, 0.9);
      t.rotateX(PI / 2 - 0.28);
      t.translate(0, e.H.tl * 0.955, 0.01);
      e.spine.add(shadowMesh(t, e.cloth('#1f7c71')));
      const n = addHair(e, HAIR_BLACK, (i, o) => {
        const s = Math.abs(i + 0.1);
        const a = i + 0.42;
        const r = 0.64 - 0.52 * smooth(0, 1.5, Math.abs(a)) ** 1.4 * (a > 0 ? 1 : 1.5);
        const l = 1.02 + 0.05 * smooth(0.1, -0.5, o);
        let c = lerp(1.066 + 0.01 * cos(i * 16 + 1) * smooth(1.2, 0.5, o), 0.86, hairBand(i, o, r, l));
        c += 0.03 * smooth(0.3, 1.1, o);
        const h = Math.exp(-((i + 0.42) ** 2) / 0.004) * smooth(0.6, 0.85, o);
        return c - 0.02 * h + 0.05 * smooth(-0.1, -0.9, o) * smooth(1, 1.4, s);
      });
      longHair(e, n, 1.02, 1.62, 0.6);
      addEarrings(e, '#f4b400', 0.018);
    },
    loose: swayLongHair,
  }),
  papa: () => ({
    H: scaleBody(MAN_BODY, 1, { sw: 0.174 }),
    skin: '#a76f48',
    head: { w: 1, h: 1, d: 0.95, jaw: 0.02, cheek: 0.04, chin: 0.05 },
    nose: 0.125,
    sleeve: 'short',
    top: '#3e8a55',
    bottom: '#5c4d3f',
    legs: 'long',
    shoe: shoe('#4a3a30', '#2d2420', 0.245, 1.1),
    face: faceShape({
      ex: 0.315,
      ew: 0.134,
      eh: 0.152,
      bt: 0.04,
      bc: 0.18,
      blush: 0.16,
      my: -0.52,
      ms: 0.23,
      age: 0.18,
    }),
    dress(e) {
      addTorso(e, 'man', '#3e8a55');
      addHips(e, 'man', '#5c4d3f');
      addCollar(e, '#2a5f3a', 0.076, 0.975);
      const t = addHair(
        e,
        HAIR_BLACK,
        (n, i) => {
          const o = Math.abs(n);
          const s = 0.6 - 0.1 * o * o + 0.03 * sin(n * 4);
          let r = lerp(1.046 + 0.008 * cos(n * 22 + i * 5), 0.86, hairBand(n, i, s, 1.16));
          r += 0.045 * smooth(0.35, 1, i) * (1 - 0.3 * n);
          return lerp(r, 0.93, smooth(-0.14, -0.34, i));
        },
        { w: 88, h: 56 },
      );
      addMoustache(e, t, 0.021, 0.072);
    },
  }),
  lola: () => ({
    H: scaleBody(LOLA_BODY, 1),
    skin: '#c48b62',
    head: { w: 1, h: 0.97, d: 0.95, jaw: 0.035, cheek: 0.075, chin: 0.04 },
    nose: 0.115,
    sleeve: 'short',
    top: '#8262b0',
    bottom: '#8262b0',
    legs: 'bare',
    shoe: slipper('#f2b632', '#6b3a5c', 0.205),
    face: faceShape({
      ey: 0,
      ew: 0.142,
      eh: 0.15,
      by: 0.325,
      bc: 0.3,
      bt: 0.021,
      my: -0.45,
      ms: 0.25,
      blush: 0.4,
      iris: '#4b2c1b',
      brow: '#a5a0a4',
      lip: '#8a3a3a',
      age: 0.85,
      blink: 4,
      eyeMax: 1.1,
    }),
    dress(e) {
      const t = floralCloth('#8262b0', '#f3d9f2', '#ffd166', 13);
      addTorso(e, 'gran', t, { sz: 0.92 });
      e.skirt = shadowMesh(
        latheProfile(
          [
            [0.15, -0.34],
            [0.222, -0.355],
            [0.226, -0.345],
            [0.206, -0.21],
            [0.19, -0.09],
            [0.17, 0],
            [0.15, 0.065],
          ],
          { sx: 1.04, sz: 0.96, seg: 40, smoothN: 40 },
        ),
        t,
      );
      e.pelvis.add(e.skirt);
      const n = new TorusGeometry(0.07, 0.012, 8, 26);
      n.rotateX(PI / 2 - 0.2);
      n.translate(0, e.H.tl * 0.93, 0.006);
      e.spine.add(shadowMesh(n, e.cloth('#f3d9f2')));
      const i = '#d9d7dc';
      const o = addHair(
        e,
        i,
        (c, h) => {
          const u = Math.abs(c);
          const p = 0.7 * Math.sqrt(Math.max(0, 1 - (u / 1.16) ** 2.3)) + 0.02;
          const f = 1.14 + 0.22 * smooth(0, -0.3, h);
          let d = lerp(1.052 + 0.012 * cos(c * 12) * smooth(1.3, 0.5, h), 0.86, hairBand(c, h, p, f));
          d += 0.02 * smooth(0.4, 1.1, h);
          return lerp(d, 0.93, smooth(-0.3, -0.52, h));
        },
        { rim: 1 },
      );
      const s = new SphereGeometry(e.H.hr * 0.42, 26, 20);
      const a = s.attributes.position;
      for (let c = 0; c < a.count; c++) {
        const h = a.getX(c);
        const u = a.getY(c);
        const p = a.getZ(c);
        const f = 1 + 0.045 * cos(Math.atan2(h, p) * 4 + u * 55);
        a.setXYZ(c, h * f, u * 0.84, p * f);
      }
      s.computeVertexNormals();
      const r = attachToHead(e, new Group(), 0, 1.2, -0.22);
      r.add(shadowMesh(s, o));
      const l = new TorusGeometry(e.H.hr * 0.27, 0.012, 8, 22);
      l.rotateX(PI / 2);
      l.translate(0, -0.045, 0);
      r.add(shadowMesh(l, e.cloth('#f2b632')));
      addGlasses(e, '#6b4a34');
    },
    loose(e) {
      const t = e.sway;
      e.skirt.rotation.set(t.z * 0.3 - e.P.torso.x * 0.12, 0, t.x * 0.3);
    },
  }),
  kuya: () => ({
    H: scaleBody(TEEN_BODY, 1),
    skin: '#b67c50',
    head: { w: 0.98, h: 0.99, d: 0.95, jaw: 0.05, cheek: 0.05, chin: 0.04 },
    nose: 0.105,
    sleeve: 'short',
    top: '#6557d6',
    bottom: '#4a5f86',
    legs: 'long',
    shoe: shoe('#f4f1e8', '#b9b4a8', 0.23, 1.08),
    face: faceShape({ bt: 0.036, blush: 0.2, eh: 0.175 }),
    dress(e) {
      addTorso(e, 'man', '#6557d6');
      addHips(e, 'man', '#4a5f86');
      addNeckline(e, '#dcd8ff', 0.4, 0.965, 0.01);
      const t = addHair(e, HAIR_BLACK, (n, i) => {
        const o = 0.44 + 0.16 * sin(n * 1.5 + 1.2);
        let a = lerp(1.07 + 0.018 * cos(n * 12 + i * 7) * smooth(1.35, 0.5, i), 0.86, hairBand(n, i, o, 1.1, 0.05));
        a += 0.085 * smooth(0.3, 1, i);
        return lerp(a, 0.93, smooth(-0.12, -0.34, i));
      });
      addTuft(e, t, [
        [-0.03, 0.75, 0.075],
        [0, 0.25, 0.095],
        [0.03, -0.25, 0.08],
      ]);
    },
    loose: swayTuft,
  }),
  teacher: () => ({
    H: scaleBody(WOMAN_BODY, 1.02),
    skin: '#c58a5f',
    head: { w: 0.98, h: 0.99, d: 0.95, jaw: 0.07, cheek: 0.055, chin: 0.025 },
    nose: 0.098,
    sleeve: 'short',
    top: '#a03a63',
    bottom: '#33384f',
    legs: 'bare',
    shoe: shoe('#33384f', '#1d2030', 0.205, 0.92),
    face: faceShape({ lash: 0.18, bt: 0.024, blush: 0.34 }),
    dress(e) {
      addTorso(e, 'woman', '#a03a63');
      const t = new TorusGeometry(0.066, 0.016, 8, 26);
      t.rotateX(PI / 2 - 0.35);
      t.translate(0, e.H.tl * 0.95, 0.012);
      e.spine.add(shadowMesh(t, e.cloth('#fbeef3')));
      e.skirt = shadowMesh(
        latheProfile(
          [
            [0.1, -0.31],
            [0.15, -0.325],
            [0.155, -0.315],
            [0.158, -0.15],
            [0.152, -0.05],
            [0.14, 0.05],
          ],
          { sx: 1.05, sz: 0.88, seg: 36 },
        ),
        e.cloth('#33384f'),
      );
      e.pelvis.add(e.skirt);
      addLace(e, '#2e6fd0');
      const n = addHair(e, HAIR_BLACK, (i, o) => {
        const s = Math.abs(i);
        const a = 0.58 - 0.34 * smooth(0, 1.3, Math.abs(i - 0.3)) ** 1.5;
        let l = lerp(1.075 + 0.01 * cos(i * 14) * smooth(1.2, 0.5, o), 0.86, hairBand(i, o, a, 1));
        l += 0.03 * smooth(0.3, 1.1, o) + 0.05 * smooth(0.1, -0.7, o) * smooth(0.95, 1.3, s);
        return l;
      });
      longHair(e, n, 1.04, 1.14, 0.66);
      addEarrings(e, '#f5efe0', 0.015);
    },
    loose(e, t) {
      swayLongHair(e, t);
      e.skirt.rotation.set(e.sway.z * 0.22 - e.P.torso.x * 0.1, 0, e.sway.x * 0.22);
      e.lace.rotation.set(e.sway.z * 0.8 + e.P.torso.x * 0.5, 0, e.sway.x * 0.8);
    },
  }),
  tanod: () => ({
    H: scaleBody(MAN_BODY, 0.98, { sw: 0.18 }),
    skin: '#a76f48',
    head: { w: 1.03, h: 0.98, d: 0.95, jaw: 0, cheek: 0.065, chin: 0.05 },
    nose: 0.13,
    sleeve: 'short',
    top: '#27457a',
    bottom: '#2b3550',
    legs: 'long',
    shoe: shoe('#22262f', '#15181e', 0.25, 1.14),
    sock: '#22262f',
    sockK: 1,
    sockL: 0.4,
    face: faceShape({ ex: 0.315, ew: 0.13, eh: 0.148, bt: 0.04, blush: 0.2, age: 0.35, my: -0.5 }),
    dress(e) {
      addTorso(e, 'man', '#27457a');
      addHips(e, 'man', '#2b3550');
      addVest(e, '#ff8a1f', '#ffe766');
      addHair(
        e,
        '#2b2426',
        (t, n) => {
          let i = lerp(1.04, 0.86, hairBand(t, n, 0.62, 1.2));
          i = lerp(i, 0.94, smooth(0.28, 0.46, n));
          return lerp(i, 0.93, smooth(-0.2, -0.4, n));
        },
        { w: 72, h: 48 },
      );
      addCap(e, '#27457a', '#16294a', { text: 'TANOD' });
    },
  }),
  firefighter: () => ({
    H: scaleBody(MAN_BODY, 1.03, { sw: 0.19, ar: 0.06, lr: 0.07 }),
    skin: '#b67c50',
    head: { w: 1, h: 1, d: 0.95, jaw: 0.03, cheek: 0.045, chin: 0.05 },
    nose: 0.12,
    sleeve: 'long',
    top: '#d3a552',
    cuff: '#e9ecef',
    bottom: '#b98a3c',
    legs: 'long',
    shoe: shoe('#2a2c33', '#ffd23c', 0.27, 1.26),
    sock: '#2a2c33',
    sockK: 1.02,
    sockL: 0.46,
    face: faceShape({ ex: 0.315, ew: 0.134, eh: 0.155, bt: 0.038, blush: 0.2 }),
    dress(e) {
      addTorso(e, 'man', '#d3a552', { sx: 1.08, sz: 0.94 });
      addHips(e, 'man', '#b98a3c', { sx: 1.1, sz: 0.96 });
      for (const n of [0.1, 0.48]) {
        const i = torsoRadius(e, n, 0.095, 1.015);
        e.spine.add(shadowMesh(i, e.cloth('#eef2f4')));
        const o = torsoRadius(e, n + 0.028, 0.035, 1.03);
        e.spine.add(shadowMesh(o, e.cloth('#ffe14d')));
      }
      const t = new TorusGeometry(0.088, 0.028, 10, 26);
      t.rotateX(PI / 2 - 0.1);
      t.translate(0, e.H.tl * 0.97, 0.004);
      e.spine.add(shadowMesh(t, e.cloth('#a97b2f')));
      addHelmet(e);
    },
  }),
  police: () => ({
    H: scaleBody(MAN_BODY, 1.01, { sw: 0.176 }),
    skin: '#c58a5f',
    head: { w: 0.99, h: 1, d: 0.95, jaw: 0.03, cheek: 0.04, chin: 0.05 },
    nose: 0.115,
    sleeve: 'short',
    top: '#35599c',
    bottom: '#22305a',
    legs: 'long',
    shoe: shoe('#1b1d26', '#0f1016', 0.25, 1.1),
    face: faceShape({ ex: 0.315, ew: 0.134, eh: 0.155, bt: 0.036, blush: 0.2 }),
    dress(e) {
      addTorso(e, 'man', '#35599c');
      addHips(e, 'man', '#22305a');
      addCollar(e, '#22305a', 0.076, 0.975);
      addBelt(e, '#14161f', '#e8c04a');
      addBadge(e);
      addHair(
        e,
        '#2b2426',
        (t, n) => {
          let i = lerp(1.035, 0.86, hairBand(t, n, 0.62, 1.2));
          i = lerp(i, 0.94, smooth(0.28, 0.46, n));
          return lerp(i, 0.93, smooth(-0.18, -0.36, n));
        },
        { w: 72, h: 48 },
      );
      addCap(e, '#22305a', '#10162c', { peak: true });
    },
  }),
  doctor: () => ({
    H: scaleBody(WOMAN_BODY, 1),
    skin: '#cf9970',
    head: { w: 0.98, h: 1, d: 0.95, jaw: 0.06, cheek: 0.05, chin: 0.03 },
    nose: 0.098,
    sleeve: 'long',
    top: '#fbfdff',
    cuff: '#e3ebf2',
    bottom: '#2a9d8f',
    legs: 'long',
    shoe: shoe('#f4f1e8', '#b9b4a8', 0.215, 0.96),
    face: faceShape({ lash: 0.15, bt: 0.024, blush: 0.34 }),
    dress(e) {
      addTorso(e, 'woman', '#fbfdff', { sx: 1.12, sz: 0.94 });
      const t = shadowMesh(
        latheProfile(
          [
            [0.12, -0.27],
            [0.172, -0.285],
            [0.176, -0.275],
            [0.166, -0.1],
            [0.152, 0.05],
          ],
          { sx: 1.05, sz: 0.88, seg: 34 },
        ),
        e.cloth('#fbfdff'),
      );
      e.pelvis.add(t);
      const n = roundedBox(0.072, 0.17, 0.012, 0.005);
      placeGeometry(n, 0, e.H.tl * 0.74, e.H.sw * 0.985, -0.1);
      e.spine.add(shadowMesh(n, e.cloth('#2a9d8f')));
      const i = new TorusGeometry(0.082, 0.0085, 8, 28, PI * 1.15);
      i.rotateZ(PI * 0.925);
      i.rotateX(-0.22);
      i.translate(0, e.H.tl * 0.84, 0.098);
      e.spine.add(shadowMesh(i, e.cloth('#2b3342')));
      const o = new CylinderGeometry(0.02, 0.02, 0.012, 16).rotateX(PI / 2);
      o.translate(0.02, e.H.tl * 0.6, e.H.sw * 1.04);
      e.spine.add(shadowMesh(o, e.cloth('#c9d1d8')));
      const s = addHair(e, HAIR_BLACK, (r, l) => {
        const c = 0.6 - 0.42 * smooth(0, 1.4, Math.abs(r + 0.15)) ** 1.5;
        const h = lerp(1.055, 0.86, hairBand(r, l, c, 1.06));
        return lerp(h, 0.93, smooth(-0.32, -0.54, l));
      });
      const a = new SphereGeometry(e.H.hr * 0.36, 20, 16);
      attachToHead(e, new Group(), 0, 0.62, -0.92).add(shadowMesh(a, s));
      addEarrings(e, '#f5efe0', 0.014);
    },
  }),
  neighbor: () => ({
    H: scaleBody(WOMAN_BODY, 0.98, { sw: 0.15 }),
    skin: '#cf9970',
    head: { w: 1.03, h: 0.96, d: 0.95, jaw: 0.03, cheek: 0.085, chin: 0.02 },
    nose: 0.105,
    sleeve: 'short',
    top: '#e76f51',
    bottom: '#5a6c45',
    legs: 'long',
    shoe: slipper('#ffffff', '#b5543c', 0.22),
    face: faceShape({ lash: 0.16, blush: 0.45, bt: 0.026 }),
    dress(e) {
      addTorso(e, 'woman', dottedCloth('#e76f51', '#fff4e6', 24, 0.2), { sx: 1.1 });
      addHips(e, 'woman', '#5a6c45', { sx: 1.1 });
      addNeckline(e, '#fff4e6', 0.4, 0.955, 0.011);
      const t = addHair(
        e,
        '#2a1c19',
        (i, o) => lerp(1.1 + 0.05 * cos(i * 9) * cos(o * 8), 0.86, hairBand(i, o, 0.5 + 0.05 * cos(i * 9), 1.02)),
        {},
      );
      const n = [];
      for (let i = 0; i < 30; i++) {
        const o = i * 2.399;
        const s = 1 - ((i + 0.5) / 30) * 1.45;
        const a = Math.sqrt(Math.max(0, 1 - s * s));
        const r = sin(o) * a;
        const l = cos(o) * a;
        if (l > 0.55 && s < 0.72) {
          continue;
        }
        const c = new SphereGeometry(e.H.hr * (0.23 + 0.07 * sin(i * 5)), 12, 10);
        c.translate(r * e.H.hr * 1.05, s * e.H.hr * 1.02 + 0.01, l * e.H.hr * 1.05);
        n.push(c);
      }
      e.curls = new Group();
      e.curls.add(shadowMesh(mergeGeometries(n), t));
      e.head.add(e.curls);
      addEarrings(e, '#ffd166', 0.017);
    },
    loose(e) {
      e.curls.rotation.set(e.sway.z * 0.16, 0, e.sway.x * 0.16);
    },
  }),
};
function swayTuft(e) {
  if (e.tuft) {
    e.tuft.rotation.set(e.sway.z * 1.1, 0, e.sway.x * 1.1);
  }
}
function longHair(e, t, n, i, o) {
  const s = e.H.hr;
  const a = latheProfile(
    [
      [0.02, -i],
      [0.62, -i * 0.985],
      [0.86, -i * 0.86],
      [0.98, -i * 0.55],
      [1, -0.2],
      [0.92, 0.25],
      [0.5, 0.55],
    ].map(([l, c]) => [l * s * n, c * s]),
    { seg: 40, sx: 1, sz: o, smoothN: 30 },
  );
  const r = a.attributes.position;
  for (let l = 0; l < r.count; l++) {
    const c = Math.atan2(r.getX(l), r.getZ(l));
    const h = r.getY(l);
    const u = 1 + 0.018 * cos(c * 14) * smooth(0, -s, h);
    let p = r.getZ(l) * u;
    if (p > 0) {
      p *= 0.35;
    }
    r.setXYZ(l, r.getX(l) * u, h, p);
  }
  a.computeVertexNormals();
  e.long = attachToHead(e, new Group(), 0, 0.05, -0.42);
  e.long.add(shadowMesh(a, t));
}
function swayLongHair(e) {
  e.long.rotation.set(e.sway.z * 0.3 - e.P.head.x * 0.55 - e.P.torso.x * 0.3, 0, e.sway.x * 0.35);
}
function addNeckline(e, t, n, i, o) {
  const s = new TorusGeometry(e.H.sw * n * 1.12, o, 8, 26);
  s.scale(1.08, 1, 1);
  s.rotateX(PI / 2 - 0.18);
  s.translate(0, e.H.tl * i, 0.004);
  e.spine.add(shadowMesh(s, e.cloth(t)));
}
function addCollar(e, t, n, i) {
  const o = [];
  for (const r of [-1, 1]) {
    const l = roundedBox(0.082, 0.016, 0.062, 0.007);
    placeGeometry(l, r * 0.05, e.H.tl * 0.945, 0.078, 0.66, r * 0.46, -r * 0.46);
    o.push(l);
  }
  const s = new TorusGeometry(n, 0.018, 8, 26, PI * 1.5);
  s.rotateZ(PI * 0.75 + PI / 2);
  s.rotateX(PI / 2);
  s.translate(0, e.H.tl * i, -0.002);
  o.push((s.toNonIndexed, s));
  const a = roundedBox(0.022, 0.1, 0.01, 0.004);
  a.translate(0, e.H.tl * 0.8, e.H.sw * 0.9);
  for (const r of o) {
    r.deleteAttribute('uv');
  }
  a.deleteAttribute('uv');
  e.spine.add(shadowMesh(mergeGeometries([...o, a]), e.cloth(t)));
}
function addBelt(e, t, n) {
  const i = bodyLathe(
    e,
    [
      [1.06, -0.005],
      [1.085, 0],
      [1.085, 0.075],
      [1.06, 0.08],
    ],
    { sz: 0.885, smoothN: 8 },
  );
  e.pelvis.add(shadowMesh(i, e.cloth(t)));
  const o = roundedBox(0.042, 0.032, 0.012, 0.004);
  o.translate(0, e.H.tl * 0.038, e.H.sw * 0.965);
  e.pelvis.add(shadowMesh(o, e.cloth(n)));
}
const torsoRadius = (e, t, n, i) => {
  const o = (s) => {
    const a = TORSO_PROFILES.man;
    for (let r = 1; r < a.length; r++) {
      if (a[r][1] >= s) {
        const l = a[r - 1];
        const c = a[r];
        const h = (s - l[1]) / (c[1] - l[1]);
        return lerp(l[0], c[0], h);
      }
    }
    return 0.5;
  };
  return bodyLathe(
    e,
    [0, 0.33, 0.66, 1].map((s) => [o(t + n * s) * i + 0.012, t + n * s]),
    { sx: 1.08, sz: 0.94, smoothN: 8 },
  );
};
function addVest(e, t, n) {
  const i = (r, l, c, h, u = 1) => {
    const p = new LatheGeometry(
      new SplineCurve(r.map(([f, d]) => new Vector2(f * e.H.sw * u, d * e.H.tl))).getPoints(16),
      34,
      l,
      c - l,
    );
    p.scale(1.07, 1, 0.92);
    p.computeVertexNormals();
    e.spine.add(shadowMesh(p, h));
  };
  const o = [
    [1.07, -0.14],
    [1.1, 0],
    [1.085, 0.3],
    [1.145, 0.6],
    [1.085, 0.82],
    [0.7, 0.935],
  ];
  const s = toonMaterial({ color: t, side: DoubleSide, rim: 0.9 });
  const a = toonMaterial({ color: n, side: DoubleSide, rim: 1.2, emissive: n, ei: 0.16 });
  i(o, 0.26, PI * 2 - 0.26, s, 1.02);
  for (const r of [0.08, 0.4]) {
    const l = [0, 0.5, 1].map((c) => {
      const h = r + c * 0.085;
      for (let u = 1; u < o.length; u++) {
        if (o[u][1] >= h) {
          const p = o[u - 1];
          const f = o[u];
          return [lerp(p[0], f[0], (h - p[1]) / (f[1] - p[1])), h];
        }
      }
      return o[0];
    });
    i(l, 0.27, PI * 2 - 0.27, a, 1.045);
  }
}
function addLace(e, t) {
  e.lace = new Group();
  e.lace.position.set(0, e.H.tl * 0.92, 0.04);
  const n = [];
  for (const s of [-1, 1]) {
    n.push(
      new TubeGeometry(
        new CatmullRomCurve3([vec3(s * 0.062, 0, 0), vec3(s * 0.055, -0.06, 0.085), vec3(s * 0.012, -0.175, 0.112)]),
        12,
        0.0055,
        6,
      ),
    );
  }
  e.lace.add(shadowMesh(mergeGeometries(n), e.cloth(t)));
  const i = roundedBox(0.06, 0.08, 0.008, 0.005);
  i.translate(0, -0.215, 0.116);
  e.lace.add(shadowMesh(i, e.cloth('#ffffff')));
  const o = roundedBox(0.03, 0.034, 0.004, 0.003);
  o.translate(0, -0.205, 0.122);
  e.lace.add(shadowMesh(o, e.cloth(t)));
  e.spine.add(e.lace);
}
function addBadge(e) {
  const t = starGeometry(0.03, 0.006, 0.62);
  t.translate(0.07, e.H.tl * 0.66, e.H.sw * 0.925);
  e.spine.add(shadowMesh(t, e.cloth('#ffd24a')));
  const n = roundedBox(0.06, 0.016, 0.005, 0.002);
  n.translate(-0.068, e.H.tl * 0.66, e.H.sw * 0.935);
  e.spine.add(shadowMesh(n, e.cloth('#f3f4f8')));
}
function addEarrings(e, t, n) {
  const i = [];
  for (const o of [-1, 1]) {
    const s = new SphereGeometry(n, 12, 10);
    s.translate(o * e.H.hr * 1.02, -e.H.hr * 0.3, 0);
    i.push(s);
  }
  e.head.add(shadowMesh(mergeGeometries(i), toonMaterial({ color: t, rim: 2 })));
}
function addMoustache(e, t, n, i) {
  const o = [];
  for (const s of [-1, 1]) {
    const a = capsule(n, 0.0065, i, 10);
    a.rotateZ(-s * (PI / 2 + 0.26));
    a.translate(s * 0.004, -e.H.hr * 0.265, e.H.hr * 0.955);
    o.push(a);
  }
  e.head.add(shadowMesh(mergeGeometries(o), t));
}
function addGlasses(e, t) {
  const n = e.H;
  const i = vec3();
  const o = [];
  const s = n.hr * 0.262;
  for (const l of [-1, 1]) {
    const c = new TorusGeometry(s, 0.0068, 10, 40);
    headSurface(vec3(l * sin(0.345), 0, cos(0.345)), e.o.head, i);
    c.rotateY(l * 0.27);
    c.translate(i.x * n.hr * 1.03, -0.004, i.z * n.hr * 1.085);
    o.push(c);
    o.push(
      new TubeGeometry(
        new CatmullRomCurve3([
          vec3(l * (Math.abs(i.x) * n.hr + s * 0.98), 0.008, n.hr * 0.8),
          vec3(l * n.hr * 1.03, 0.018, n.hr * 0.35),
          vec3(l * n.hr * 1.06, 0.01, -n.hr * 0.06),
        ]),
        10,
        0.0052,
        6,
      ),
    );
  }
  const a = new TorusGeometry(0.02, 0.006, 8, 14, PI);
  a.translate(0, 0.004, n.hr * 1.045);
  o.push(a);
  e.head.add(shadowMesh(mergeGeometries(o), toonMaterial({ color: t, rim: 2 }), false));
  const r = new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.07, depthWrite: false });
  for (const l of [-1, 1]) {
    const c = new CircleGeometry(s, 28);
    headSurface(vec3(l * sin(0.345), 0, cos(0.345)), e.o.head, i);
    c.rotateY(l * 0.27);
    c.translate(i.x * n.hr * 1.03, -0.004, i.z * n.hr * 1.085);
    e.head.add(new Mesh(c, r));
  }
}
function addCap(e, t, n, i = {}) {
  const o = e.H.hr;
  const s = new Group();
  const a = latheProfile(
    [
      [1.025, -0.13],
      [1.04, 0],
      [0.98, 0.26],
      [0.66, 0.54],
      [0, 0.64],
    ].map(([h, u]) => [h * o, u * o * (i.peak ? 0.72 : 1)]),
    { seg: 40, sz: 0.97 },
  );
  s.add(shadowMesh(a, e.cloth(t)));
  const r = new SphereGeometry(o * 0.065, 10, 8);
  r.translate(0, o * 0.64 * (i.peak ? 0.72 : 1), 0);
  s.add(shadowMesh(r, e.cloth(n)));
  const l = new SphereGeometry(0.5, 28, 10, 0, PI * 2, 0, PI / 2);
  l.scale(o * 1.42, o * 0.19, o * 1.02);
  l.rotateX(i.peak ? 0.3 : 0.1);
  l.translate(0, -o * 0.02, o * (i.peak ? 0.82 : 0.96));
  const c = new Group();
  c.add(shadowMesh(l, toonMaterial({ color: n, side: DoubleSide })));
  c.rotation.y = i.side ?? 0;
  s.add(c);
  if (i.peak) {
    const h = starGeometry(o * 0.15, 0.008);
    h.translate(0, o * 0.12, o * 1);
    s.add(shadowMesh(h, e.cloth('#ffd24a')));
    const u = latheProfile(
      [
        [1.02, 0.18],
        [1.2, 0.3],
        [1.18, 0.42],
        [0.6, 0.5],
        [0, 0.52],
      ].map(([p, f]) => [p * o, f * o]),
      { seg: 40 },
    );
    s.add(shadowMesh(u, e.cloth(t)));
  }
  if (i.text) {
    const h = new Mesh(
      new CylinderGeometry(o * 1.045, o * 1.05, o * 0.3, 24, 1, true, -0.62, 1.24),
      toonMaterial({
        map: canvasTexture(256, 64, (u, p, f) => {
          u.fillStyle = t;
          u.fillRect(0, 0, p, f);
          u.fillStyle = '#ffe766';
          u.font = '400 46px "Bowlby One", sans-serif';
          u.textAlign = 'center';
          u.fillText(i.text, p / 2, 49);
        }),
        rim: 0,
      }),
    );
    h.position.y = o * 0.12;
    s.add(h);
  }
  s.rotation.x = -0.1;
  attachToHead(e, s, 0, i.up ?? 0.4, -0.02);
}
function addHelmet(e) {
  const t = e.H.hr;
  const n = new Group();
  const i = e.cloth('#e0332c');
  const o = e.cloth('#a61b1b');
  n.add(
    shadowMesh(
      latheProfile(
        [
          [1.1, -0.1],
          [1.11, 0.05],
          [1, 0.4],
          [0.62, 0.68],
          [0, 0.78],
        ].map(([u, p]) => [u * t, p * t]),
        { seg: 40 },
      ),
      i,
    ),
  );
  const s = latheProfile(
    [
      [1.08, -0.02],
      [1.36, -0.1],
      [1.4, -0.085],
      [1.12, 0.03],
    ].map(([u, p]) => [u * t, p * t]),
    { seg: 44, sz: 1.14, smoothN: 12 },
  );
  n.add(shadowMesh(s, toonMaterial({ color: '#c62822', side: DoubleSide })));
  const a = roundedBox(t * 0.16, t * 0.82, t * 1.9, t * 0.07);
  a.translate(0, t * 0.4, 0);
  const r = a.attributes.position;
  for (let u = 0; u < r.count; u++) {
    const p = r.getZ(u) / t;
    r.setY(u, Math.min(r.getY(u), t * 0.86 * Math.sqrt(Math.max(0, 1 - (p / 1.12) ** 2))));
  }
  a.computeVertexNormals();
  n.add(shadowMesh(a, o));
  const l = roundedBox(t * 0.46, t * 0.52, t * 0.06, t * 0.03);
  l.rotateX(-0.22);
  l.translate(0, t * 0.3, t * 1.08);
  n.add(shadowMesh(l, e.cloth('#ffd23c')));
  const c = starGeometry(t * 0.15, 0.006);
  c.rotateX(-0.22);
  c.translate(0, t * 0.3, t * 1.12);
  n.add(shadowMesh(c, o));
  const h = new TorusGeometry(t * 0.98, 0.008, 6, 26, PI);
  h.rotateZ(PI);
  h.translate(0, -t * 0.02, t * 0.12);
  n.add(shadowMesh(h, e.cloth('#2a2c33')));
  addHair(e, '#231a1b', (u, p) => lerp(lerp(1.03, 0.86, hairBand(u, p, 0.5, 1.2)), 0.93, smooth(-0.2, -0.4, p)), {
    w: 64,
    h: 40,
  });
  n.rotation.x = -0.06;
  attachToHead(e, n, 0, 0.36, -0.02);
}
export function starGeometry(e, t, n = 0.46) {
  const i = new Shape();
  for (let o = 0; o < 10; o++) {
    const s = PI / 2 + (o * PI) / 5;
    const a = o % 2 ? e * n : e;
    i[o ? 'lineTo' : 'moveTo'](cos(s) * a, sin(s) * a);
  }
  return new ExtrudeGeometry(i, { depth: t, bevelEnabled: false });
}
const CAST_NAMES = Object.keys(CAST);
const GEAR_COLORS = {
  ate: ['#ffc400', '#e23d28'],
  kuyaYou: ['#ffc400', '#2b59c3'],
  migo: ['#3fbf7a', '#ffc400'],
  tonton: ['#2f8fe0', '#e23d28'],
  mama: ['#f0609a', '#127a4b'],
  papa: ['#3577b8', '#2b3a55'],
  lola: ['#8fd0f5', '#c2477f'],
  kuya: ['#ff8a1f', '#2b3a55'],
  neighbor: ['#b88ae0', '#127a4b'],
  teacher: ['#8fd0f5', '#a03a63'],
};
export function wearGear(e, t = {}) {
  if (!e.H) {
    return;
  }
  const n = e.gear ?? (e.gear = {});
  const [i, o] = GEAR_COLORS[e.name] ?? ['#ffc400', '#e23d28'];
  const s = e.H;
  if (t.cape && !n.cape) {
    const a = (n.cape = new Group());
    const r = toonMaterial({ color: i, side: DoubleSide, rim: 1.5 });
    a.add(
      shadowMesh(
        bodyLathe(
          e,
          [
            [2.02, -0.1],
            [2.14, -0.04],
            [2.04, 0.26],
            [1.88, 0.55],
            [1.62, 0.79],
            [1.02, 0.94],
            [0.44, 1],
          ],
          { sx: 1.02, sz: 0.94, smoothN: 40 },
        ),
        r,
      ),
    );
    const l = new TorusGeometry(s.sw * 0.64, s.sw * 0.2, 10, 26);
    l.scale(1.05, 1, 1);
    l.rotateX(PI / 2 - 0.42);
    l.translate(0, s.tl * 0.985, -s.sw * 0.12);
    a.add(shadowMesh(l, r));
    const c = new SphereGeometry(s.sw * 0.1, 10, 8);
    c.translate(0, s.tl * 0.8, s.sw * 1.52);
    a.add(shadowMesh(c, e.cloth('#fffdf6')));
    e.spine.add(a);
  }
  if (t.boots && !n.boots) {
    n.boots = [];
    for (const a of [e.lR, e.lL]) {
      const r = s.lr / 0.055;
      const l = new Group();
      const c = new Group();
      const h = e.cloth(o);
      const u = capsule(s.lr * 1.3, s.lr * 1.2, s.ll * 0.46);
      u.translate(0, s.ll * 0.56, 0);
      l.add(shadowMesh(u, h));
      const p = new TorusGeometry(s.lr * 1.24, s.lr * 0.16, 8, 20);
      p.rotateX(PI / 2);
      p.translate(0, s.ll * 0.55, 0);
      l.add(shadowMesh(p, e.cloth('#fffdf6')));
      const f = s.lr * 4.5;
      const d = new SphereGeometry(0.5, 18, 14);
      d.scale(0.122 * r, 0.108 * r, f);
      d.translate(0, 0.006, f * 0.17);
      const m = d.attributes.position;
      for (let y = 0; y < m.count; y++) {
        if (m.getY(y) < -0.03) {
          m.setY(y, -0.03);
        }
      }
      d.computeVertexNormals();
      c.add(shadowMesh(d, h));
      const g = roundedBox(0.112 * r, 0.02, f * 0.94, 0.009);
      g.translate(0, -0.036, f * 0.17);
      c.add(shadowMesh(g, e.cloth('#2b3342')));
      a.lo.add(l);
      a.foot.add(c);
      n.boots.push([l, c, a.foot.children[0]]);
    }
  }
  if (n.cape) {
    n.cape.visible = !!t.cape;
  }
  if (n.boots) {
    for (const [a, r, l] of n.boots) {
      a.visible = r.visible = !!t.boots;
      l.visible = !t.boots;
    }
  }
}
export function createActor(e) {
  const t = new Actor({ name: e, ...CAST[e]() });
  t.who = e;
  return t;
}
