import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { shared, toonMaterial } from '../engine/toon.js';
import {
  capsule,
  clamp,
  latheProfile,
  lerp,
  mergeGeometries,
  roundedBox,
  seededRandom,
  smooth,
} from '../engine/geometry.js';
import { MeshBuilder } from '../engine/mesh-builder.js';
import { canvasTexture } from '../engine/canvas-texture.js';
import { starGeometry } from '../characters/cast.js';
import { WaterJet } from './fire.js';
import { fireTruck, rescueTruck } from './trucks.js';
import { ballM, bike, toyTruck } from './sets.js';
const PI = Math.PI;
const sin = Math.sin;
const cos = Math.cos;
const vec3 = (e = 0, t = 0, n = 0) => new Vector3(e, t, n);
const propMesh = (e, t, n = {}) => {
  const i = new Mesh(e, typeof t === 'string' ? toonMaterial({ color: t, rim: 0.9, ...n }) : t);
  i.castShadow = true;
  i.receiveShadow = true;
  return i;
};
const group = (...e) => {
  const t = new Group();
  t.add(...e);
  return t;
};
const buildDynamic = (e) => {
  const t = e.build({});
  t.traverse((n) => {
    n.matrixAutoUpdate = true;
  });
  return t;
};
const flatMaterial = (e, t = 1) =>
  new MeshBasicMaterial({ color: e, transparent: t < 1, opacity: t, toneMapped: false });
const teardropFlame = () => {
  const e = new Group();
  const t = new SphereGeometry(0.5, 12, 12);
  const n = t.attributes.position;
  for (let s = 0; s < n.count; s++) {
    const a = n.getY(s);
    if (a > 0) {
      const r = 1 - smooth(0, 0.5, a) * 0.92;
      n.setX(s, n.getX(s) * r);
      n.setZ(s, n.getZ(s) * r);
      n.setY(s, a * 1.9);
    }
  }
  const i = new Mesh(t, flatMaterial('#ffab2e', 0.92));
  const o = new Mesh(t, flatMaterial('#fff4b8'));
  o.scale.setScalar(0.55);
  o.position.y = -0.06;
  e.add(i, o);
  return e;
};
export const PROPS = {
  radio() {
    const e = new MeshBuilder(1);
    e.box(0, 0, 0, 0.36, 0.22, 0.13, '#e2463a', { r: 0.03, seg: 3 });
    e.box(0, 0.218, 0, 0.22, 0.02, 0.03, '#2d2932', { r: 0.008 });
    for (const o of [-1, 1]) {
      e.box(o * 0.1, 0.19, 0, 0.02, 0.04, 0.03, '#2d2932');
    }
    e.cyl(0.09, 0.158, 0.062, 0.001, 0, 0.001, '#fff');
    e.box(0.075, 0.125, 0.064, 0.145, 0.055, 0.012, '#fff0c2', { flat: true });
    for (let o = 0; o < 7; o++) {
      e.box(0.015 + o * 0.02, 0.13, 0.072, 0.003, 0.025, 0.004, '#8a5436', { flat: true });
    }
    e.box(0.092, 0.128, 0.073, 0.005, 0.046, 0.004, '#e4473a', { flat: true });
    for (const o of [0.03, 0.12]) {
      e.cyl(o, 0.065, 0.062, 0.026, 0.024, 0.022, '#ffc93c', { rx: PI / 2, n: 16 });
    }
    e.tube(
      [
        [0.15, 0.22, -0.03],
        [0.21, 0.36, -0.03],
        [0.25, 0.46, -0.03],
      ],
      0.005,
      '#cfd4da',
      { k: 5 },
    );
    e.ball(0.25, 0.465, -0.03, 0.011, '#cfd4da');
    const t = buildDynamic(e);
    const n = new Group();
    n.position.set(-0.092, 0.11, 0.066);
    n.add(
      propMesh(new CylinderGeometry(0.074, 0.074, 0.016, 24).rotateX(PI / 2), '#2d2932'),
      propMesh(new ConeGeometry(0.055, 0.03, 20, 1, true).rotateX(-PI / 2), '#7d7a86', { side: DoubleSide }),
      propMesh(new SphereGeometry(0.02, 12, 8), '#c9c4d2'),
    );
    t.add(n);
    const i = [];
    for (let o = 0; o < 3; o++) {
      const s = new Mesh(new TorusGeometry(0.085 + o * 0.05, 0.0065, 6, 20, PI * 0.5), flatMaterial('#fff3c4', 0.9));
      s.rotation.z = PI * 0.25 - 0.15;
      s.position.set(0.25, 0.465, -0.03);
      s.rotation.z -= PI * 0.25;
      t.add(s);
      i.push(s);
    }
    t.userData.tick = (o, s) => {
      const a = t.userData.on ? 1 : 0;
      n.scale.setScalar(1 + 0.07 * a * Math.abs(sin(s * 23) * sin(s * 7)));
      i.forEach((r, l) => {
        r.visible = !!a;
        r.material.opacity = 0.9 * clamp(sin(s * 5 - l * 0.9));
      });
    };
    return t;
  },
  bag() {
    const e = '#ff7a1a';
    const t = '#d95a08';
    const n = new Group();
    const i = roundedBox(0.34, 0.36, 0.2, 0.07, 4);
    i.translate(0, 0.18, 0);
    n.add(propMesh(i, e));
    const o = roundedBox(0.25, 0.15, 0.07, 0.03, 3);
    o.translate(0, 0.11, 0.115);
    n.add(propMesh(o, t));
    const s = roundedBox(0.345, 0.03, 0.205, 0.012);
    s.translate(0, 0.235, 0);
    const a = roundedBox(0.2, 0.026, 0.075, 0.008);
    a.translate(0, 0.135, 0.118);
    n.add(
      propMesh(mergeGeometries([s, a]), toonMaterial({ color: '#fff3a0', emissive: '#fff3a0', ei: 0.25, rim: 1.5 })),
    );
    const r = propMesh(roundedBox(0.085, 0.065, 0.012, 0.006), '#1f9c5c');
    r.position.set(0, 0.075, 0.155);
    const l = propMesh(new BoxGeometry(0.014, 0.042, 0.006), '#ffffff');
    const c = propMesh(new BoxGeometry(0.042, 0.014, 0.006), '#ffffff');
    l.position.z = c.position.z = 0.008;
    r.add(l, c);
    n.add(r);
    for (const d of [-1, 1]) {
      n.add(
        propMesh(
          new TubeGeometry(
            new CatmullRomCurve3([
              vec3(d * 0.08, 0.34, -0.09),
              vec3(d * 0.13, 0.26, -0.15),
              vec3(d * 0.13, 0.12, -0.15),
              vec3(d * 0.1, 0.03, -0.09),
            ]),
            14,
            0.013,
            7,
          ),
          t,
        ),
      );
    }
    const h = new Group();
    h.position.set(0, 0.335, -0.085);
    const u = roundedBox(0.3, 0.055, 0.19, 0.026, 3);
    u.translate(0, 0.012, 0.085);
    h.add(propMesh(u, t));
    const p = new TorusGeometry(0.045, 0.011, 8, 16, PI);
    p.translate(0, 0.036, 0.02);
    h.add(propMesh(p, t));
    n.add(h);
    const f = propMesh(new BoxGeometry(0.25, 0.01, 0.13), '#4a2a1c');
    f.position.y = 0.352;
    n.add(f);
    n.userData.open = 0;
    n.userData.openT = 0;
    n.userData.tick = (d) => {
      const m = n.userData;
      m.open += (m.openT - m.open) * Math.min(1, d * 9);
      h.rotation.x = -1.9 * m.open;
      f.visible = m.open > 0.1;
    };
    return n;
  },
  flashlight() {
    const e = new Group();
    const t = new CylinderGeometry(0.019, 0.019, 0.12, 16).rotateX(PI / 2);
    const n = new CylinderGeometry(0.034, 0.021, 0.05, 18).rotateX(PI / 2);
    n.translate(0, 0, 0.082);
    e.add(propMesh(t, '#ffc93c'), propMesh(n, '#2d4a7c'));
    const i = propMesh(new BoxGeometry(0.014, 0.008, 0.026), '#e4473a');
    i.position.set(0, 0.021, 0.02);
    e.add(i);
    const o = new Mesh(new CircleGeometry(0.03, 18), flatMaterial('#8fa3b0'));
    o.position.z = 0.108;
    e.add(o);
    e.userData.lit = (s) => o.material.color.set(s ? '#fffbe0' : '#8fa3b0');
    return e;
  },
  candle() {
    const e = new Group();
    for (const [n, i, o] of [
      [0, 0, 0.13],
      [0.036, 0.012, 0.11],
      [-0.034, 0.016, 0.12],
    ]) {
      const s = propMesh(new CylinderGeometry(0.014, 0.015, o, 12), '#fff3df');
      s.position.set(n, o / 2, i);
      e.add(s);
      const a = propMesh(new CylinderGeometry(0.002, 0.002, 0.014, 5), '#3b2a24');
      a.position.set(n, o + 0.006, i);
      e.add(a);
    }
    const t = teardropFlame();
    t.scale.setScalar(0.03);
    t.position.y = 0.158;
    t.visible = false;
    e.add(t);
    e.userData.f = t;
    e.userData.lit = (n) => (t.visible = n);
    e.userData.tick = (n, i) => {
      t.scale.set(0.03 + 0.004 * sin(i * 13), 0.034 + 0.007 * sin(i * 9.3) + 0.004 * sin(i * 23), 0.03);
      t.rotation.z = 0.22 * sin(i * 4.1) * Math.min(1.5, shared.wind.value * 0.4);
    };
    return e;
  },
  water() {
    const e = new Group();
    const t = latheProfile(
      [
        [0, 0],
        [0.034, 0.003],
        [0.036, 0.02],
        [0.033, 0.07],
        [0.036, 0.11],
        [0.02, 0.145],
        [0.013, 0.152],
        [0.013, 0.168],
      ],
      { seg: 18 },
    );
    e.add(propMesh(t, toonMaterial({ color: '#9bdcf5', transparent: true, opacity: 0.8, rim: 2 })));
    const n = propMesh(new CylinderGeometry(0.0365, 0.0365, 0.04, 18, 1, true), '#2f7fd0');
    n.position.y = 0.085;
    e.add(n);
    const i = propMesh(new CylinderGeometry(0.015, 0.015, 0.018, 14), '#2f7fd0');
    i.position.y = 0.176;
    e.add(i);
    return e;
  },
  console() {
    const e = new Group();
    const t = roundedBox(0.19, 0.085, 0.022, 0.01, 3);
    t.translate(0, 0.043, 0);
    e.add(propMesh(t, '#e4473a'));
    const n = propMesh(new PlaneGeometry(0.095, 0.058), flatMaterial('#7fe0c0'));
    n.position.set(0, 0.043, 0.0125);
    e.add(n);
    for (const i of [-0.072, 0.072]) {
      const o = propMesh(new SphereGeometry(0.011, 10, 8), '#2d2932');
      o.position.set(i, 0.052, 0.012);
      e.add(o);
    }
    return e;
  },
  firstaid() {
    const e = new Group();
    const t = roundedBox(0.2, 0.13, 0.075, 0.018, 3);
    t.translate(0, 0.066, 0);
    e.add(propMesh(t, '#1f9c5c'));
    const n = new TorusGeometry(0.03, 0.008, 8, 16, PI);
    n.translate(0, 0.128, 0);
    e.add(propMesh(n, '#0f6b3e'));
    const i = new BoxGeometry(0.02, 0.07, 0.006);
    const o = new BoxGeometry(0.07, 0.02, 0.006);
    const s = propMesh(mergeGeometries([i, o]), '#ffffff');
    s.position.set(0, 0.064, 0.039);
    e.add(s);
    return e;
  },
  toy() {
    const e = new Group();
    const t = '#c98a4c';
    const n = '#f3d6a4';
    const i = (s, a, r, l, c, h = [1, 1, 1]) => {
      const u = propMesh(new SphereGeometry(l, 14, 12), c);
      u.position.set(s, a, r);
      u.scale.set(...h);
      e.add(u);
    };
    i(0, 0.055, 0, 0.052, t, [1, 1.05, 0.9]);
    i(0, 0.055, 0.03, 0.03, n);
    i(0, 0.14, 0, 0.046, t);
    i(0, 0.13, 0.036, 0.019, n);
    i(0, 0.137, 0.054, 0.007, '#2d2932');
    for (const s of [-1, 1]) {
      i(s * 0.034, 0.178, 0, 0.017, t);
      i(s * 0.018, 0.15, 0.04, 0.0055, '#2d2932');
      i(s * 0.054, 0.076, 0.012, 0.019, t, [1, 1.5, 1]);
      i(s * 0.03, 0.016, 0.024, 0.021, t, [1, 0.9, 1.3]);
    }
    const o = propMesh(new TorusGeometry(0.03, 0.007, 6, 18).rotateX(PI / 2), '#e4473a');
    o.position.y = 0.1;
    e.add(o);
    return e;
  },
  whistle() {
    const e = new Group();
    const t = propMesh(new CylinderGeometry(0.03, 0.03, 0.034, 18).rotateX(PI / 2), '#ff8a1f');
    const n = propMesh(roundedBox(0.066, 0.022, 0.03, 0.006), '#ff8a1f');
    t.position.set(0, 0.03, 0);
    n.position.set(0.044, 0.048, 0);
    const i = propMesh(new CylinderGeometry(0.01, 0.01, 0.036, 10).rotateX(PI / 2), '#3b2a24');
    i.position.set(0, 0.03, 0);
    const o = propMesh(new TorusGeometry(0.052, 0.0035, 6, 24), '#2f7fd0');
    o.position.set(-0.055, 0.018, 0);
    o.rotation.x = 1.35;
    e.add(t, n, i, o);
    return e;
  },
  powerbank() {
    const e = new Group();
    const t = roundedBox(0.072, 0.135, 0.022, 0.01, 3);
    t.translate(0, 0.068, 0);
    e.add(propMesh(t, '#f4f4f0'));
    for (let o = 0; o < 4; o++) {
      const s = new Mesh(new CircleGeometry(0.005, 10), flatMaterial('#3fd07a'));
      s.position.set(-0.018 + o * 0.012, 0.112, 0.0118);
      e.add(s);
    }
    const n = starGeometry(0.02, 0.002, 0.4);
    const i = propMesh(n, '#ffb01f');
    i.position.set(0, 0.06, 0.0115);
    e.add(i);
    return e;
  },
  papers() {
    const e = new Group();
    for (let i = 0; i < 3; i++) {
      const o = propMesh(new BoxGeometry(0.13, 0.165, 0.004), ['#fffdf6', '#ffe9b8', '#fffdf6'][i]);
      o.position.set(0.006 * (i - 1), 0.086 + 0.004 * i, -0.005 + i * 0.005);
      o.rotation.z = 0.05 * (i - 1);
      e.add(o);
    }
    for (let i = 0; i < 4; i++) {
      const o = propMesh(new BoxGeometry(0.085, 0.006, 0.002), '#8fa3b0');
      o.position.set(0, 0.125 - i * 0.022, 0.0095);
      e.add(o);
    }
    const t = propMesh(
      roundedBox(0.175, 0.21, 0.026, 0.01),
      toonMaterial({ color: '#cfeeff', transparent: true, opacity: 0.38, rim: 2.5 }),
    );
    t.position.y = 0.1;
    e.add(t);
    const n = propMesh(new BoxGeometry(0.175, 0.012, 0.028), '#2f7fd0');
    n.position.y = 0.2;
    e.add(n);
    return e;
  },
  medicine() {
    const e = new Group();
    const t = propMesh(new CylinderGeometry(0.034, 0.034, 0.085, 18), '#ffb35a');
    t.position.y = 0.043;
    const n = propMesh(new CylinderGeometry(0.037, 0.037, 0.026, 18), '#ffffff');
    n.position.y = 0.098;
    const i = propMesh(new CylinderGeometry(0.0347, 0.0347, 0.046, 18, 1, true), '#ffffff');
    i.position.y = 0.042;
    const o = propMesh(new BoxGeometry(0.008, 0.026, 0.004), '#1f9c5c');
    const s = propMesh(new BoxGeometry(0.026, 0.008, 0.004), '#1f9c5c');
    o.position.set(0, 0.042, 0.035);
    s.position.copy(o.position);
    e.add(t, n, i, o, s);
    return e;
  },
  clothes() {
    const e = new Group();
    ['#2f7fd0', '#ffc93c', '#e8577e'].forEach((n, i) => {
      const o = propMesh(roundedBox(0.19, 0.036, 0.14, 0.014), n);
      o.position.y = 0.02 + i * 0.036;
      e.add(o);
    });
    const t = propMesh(
      roundedBox(0.215, 0.125, 0.165, 0.02),
      toonMaterial({ color: '#d8f1ff', transparent: true, opacity: 0.34, rim: 2.5 }),
    );
    t.position.y = 0.058;
    e.add(t);
    return e;
  },
  phone() {
    const e = new Group();
    const t = roundedBox(0.072, 0.142, 0.012, 0.005, 3);
    e.add(propMesh(t, '#23262f'));
    const n = new Mesh(new PlaneGeometry(0.062, 0.126), flatMaterial('#2d3a52'));
    n.position.z = 0.0066;
    e.add(n);
    e.userData.lit = (i, o = '#d8f0ff') => n.material.color.set(i ? o : '#2d3a52');
    return e;
  },
  kite() {
    const e = new Group();
    const t = new Shape();
    t.moveTo(0, 0.34);
    t.lineTo(0.27, 0.06);
    t.lineTo(0, -0.4);
    t.lineTo(-0.27, 0.06);
    t.closePath();
    const n = new ShapeGeometry(t);
    const i = n.attributes.position;
    e.add(propMesh(n, toonMaterial({ color: '#e4473a', side: DoubleSide, rim: 1 })));
    const o = (r, l) => {
      const c = new Shape();
      c.moveTo(...r[0]);
      c.lineTo(...r[1]);
      c.lineTo(...r[2]);
      c.closePath();
      const h = propMesh(new ShapeGeometry(c), toonMaterial({ color: l, side: DoubleSide, rim: 1 }));
      h.position.z = 0.003;
      e.add(h);
    };
    o(
      [
        [0, 0.06],
        [0.27, 0.06],
        [0, 0.34],
      ],
      '#ffc93c',
    );
    o(
      [
        [0, 0.06],
        [-0.27, 0.06],
        [0, -0.4],
      ],
      '#ffc93c',
    );
    const s = propMesh(
      mergeGeometries([
        capsule(0.006, 0.006, 0.74, 6).translate(0, -0.4, 0.008),
        capsule(0.006, 0.006, 0.54, 6)
          .rotateZ(PI / 2)
          .translate(0.27, 0.06, 0.008),
      ]),
      '#9a5f3a',
    );
    e.add(s);
    const a = [];
    for (let r = 0; r < 6; r++) {
      const l = propMesh(
        new PlaneGeometry(0.1, 0.05),
        toonMaterial({ color: ['#2a9d8f', '#ffc93c', '#2f7fd0'][r % 3], side: DoubleSide }),
      );
      e.add(l);
      a.push(l);
    }
    e.userData.tick = (r, l) =>
      a.forEach((c, h) => {
        const u = (h + 1) * 0.11;
        c.position.set(
          0.1 * sin(l * 4 - h * 0.8) * (h + 1) * 0.22 + shared.wind.value * 0.02 * h,
          -0.4 - u,
          0.03 * cos(l * 3 - h),
        );
        c.rotation.z = 0.6 * sin(l * 5 - h);
      });
    return e;
  },
  string() {
    const e = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Float32Array(75), 3));
    const t = new Line(e, new LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
    t.frustumCulled = false;
    t.userData.span = (n, i, o = 0.2) => {
      const s = e.attributes.position;
      for (let a = 0; a < 25; a++) {
        const r = a / 24;
        s.setXYZ(a, lerp(n.x, i.x, r), lerp(n.y, i.y, r) - o * 4 * r * (1 - r), lerp(n.z, i.z, r));
      }
      s.needsUpdate = true;
    };
    return group(t);
  },
  can() {
    const e = new Group();
    const t = propMesh(new CylinderGeometry(0.055, 0.055, 0.145, 20), '#cfd6dd');
    t.position.y = 0.073;
    const n = propMesh(new CylinderGeometry(0.0565, 0.0565, 0.085, 20, 1, true), '#2f7fd0');
    n.position.y = 0.073;
    e.add(t, n);
    return e;
  },
  slip() {
    const e = new Group();
    const t = propMesh(roundedBox(0.085, 0.02, 0.185, 0.01), '#ffc93c');
    t.position.y = 0.012;
    const n = new TorusGeometry(0.036, 0.0085, 8, 14, PI);
    n.rotateX(-0.5);
    n.translate(0, 0.02, 0.03);
    e.add(t, propMesh(n, '#e4473a'));
    return e;
  },
  ladder() {
    const e = new MeshBuilder(1);
    for (const t of [-1, 1]) {
      e.box(t * 0.2, 0, 0, 0.055, 2.75, 0.045, '#d9a860', { r: 0.01 });
    }
    for (let t = 0; t < 9; t++) {
      e.box(0, 0.2 + t * 0.3, 0, 0.4, 0.04, 0.035, '#c08a48');
    }
    return buildDynamic(e);
  },
  rope() {
    const e = new Group();
    for (let t = 0; t < 4; t++) {
      const n = propMesh(new TorusGeometry(0.085 + 0.006 * (t % 2), 0.012, 7, 24).rotateX(PI / 2), '#e3c48f');
      n.position.y = 0.014 + t * 0.022;
      e.add(n);
    }
    return e;
  },
  pot() {
    const e = new MeshBuilder(12);
    e.pot(0, 0, 0, 1.25, { c: '#c8593f', fl: '#ffd44f' });
    return buildDynamic(e);
  },
  pot2() {
    const e = new MeshBuilder(14);
    e.pot(0, 0, 0, 1.15, { c: '#4f86b8', fl: '#f0559a' });
    return buildDynamic(e);
  },
  frond() {
    const e = new MeshBuilder(3);
    const t = (o) => [lerp(-0.85, 0.85, o), 0.1 * sin(o * PI) + 0.03, 0.1 * sin(o * 2.4)];
    e.tube([0, 0.25, 0.5, 0.75, 1].map(t), 0.02, '#8fae4a', { k: 6 });
    const n = [];
    for (let o = 1; o < 22; o++) {
      const s = o / 22;
      const a = t(s);
      const r = 0.46 * sin(PI * (0.12 + 0.8 * s));
      for (const l of [-1, 1]) {
        const c = [a[0] + r * 0.5, a[1] - 0.03 + 0.05 * sin(o * 2), a[2] + l * r * 0.85];
        const h = [(a[0] + c[0]) / 2, a[1] + 0.03, (a[2] + c[2]) / 2];
        for (const u of [
          [a[0] - 0.03, a[1], a[2]],
          [a[0] + 0.03, a[1], a[2]],
          [h[0] + 0.025, h[1], h[2]],
          [a[0] - 0.03, a[1], a[2]],
          [h[0] + 0.025, h[1], h[2]],
          [h[0] - 0.025, h[1], h[2]],
          [h[0] - 0.025, h[1], h[2]],
          [h[0] + 0.025, h[1], h[2]],
          c,
        ]) {
          n.push(...u);
        }
      }
    }
    const i = new BufferGeometry();
    i.setAttribute('position', new Float32BufferAttribute(n, 3));
    i.computeVertexNormals();
    e.sway(i, '#4fa04c', 0.2);
    return buildDynamic(e);
  },
  yero() {
    const e = new BoxGeometry(1.15, 0.02, 0.8, 46, 1, 1);
    const t = e.attributes.position;
    for (let n = 0; n < t.count; n++) {
      t.setY(n, t.getY(n) + sin((t.getX(n) * PI * 2) / 0.15) * 0.018 + 0.1 * (t.getZ(n) * t.getZ(n)));
    }
    e.computeVertexNormals();
    return group(propMesh(e, '#9fb0bd'));
  },
  stick() {
    const e = new MeshBuilder(2);
    e.tube(
      [
        [0, 0, -0.1],
        [0.012, 0.01, 0.35],
        [-0.01, 0, 0.8],
        [0.015, 0.012, 1.15],
      ],
      0.014,
      '#8a6244',
      { k: 6 },
    );
    return buildDynamic(e);
  },
  rtruck: () => rescueTruck(),
  ftruck: () => fireTruck(),
  jet() {
    const e = new Group();
    const t = new WaterJet();
    e.add(t.o);
    e.userData.span = (n, i, o) => {
      e.position.set(0, 0, 0);
      t.span(n, i, o);
    };
    return e;
  },
  hose() {
    const e = new Group();
    let t = null;
    const n = toonMaterial({ color: '#f3e2b4', rim: 0.8 });
    e.userData.lay = (i) => {
      if (t) {
        e.remove(t);
        t.geometry.dispose();
      }
      e.position.set(0, 0, 0);
      t = new Mesh(new TubeGeometry(new CatmullRomCurve3(i.map((o) => vec3(...o))), 60, 0.032, 8), n);
      t.castShadow = true;
      e.add(t);
    };
    return e;
  },
  nozzle() {
    const e = new Group();
    const t = new CylinderGeometry(0.022, 0.036, 0.24, 16).rotateX(PI / 2);
    t.translate(0, 0, 0.08);
    e.add(propMesh(t, '#c9d1d8'));
    const n = new TorusGeometry(0.036, 0.01, 8, 18);
    n.translate(0, 0, -0.04);
    e.add(propMesh(n, '#d8301f'));
    return e;
  },
  cooker() {
    const e = new Group();
    const t = latheProfile(
      [
        [0, 0],
        [0.115, 0.004],
        [0.128, 0.03],
        [0.13, 0.12],
        [0.122, 0.15],
      ],
      { seg: 26 },
    );
    e.add(propMesh(t, '#fffaf0'));
    const n = latheProfile(
      [
        [0.124, 0.15],
        [0.118, 0.172],
        [0.07, 0.192],
        [0, 0.196],
      ],
      { seg: 26 },
    );
    e.add(propMesh(n, '#e4473a'));
    const i = propMesh(new SphereGeometry(0.018, 12, 10), '#2d2932');
    i.position.y = 0.205;
    e.add(i);
    const o = propMesh(roundedBox(0.05, 0.034, 0.012, 0.005), '#2d2932');
    o.position.set(0, 0.052, 0.128);
    e.add(o);
    const s = new Mesh(new CircleGeometry(0.006, 10), flatMaterial('#ff6a3a'));
    s.position.set(0, 0.058, 0.1345);
    e.add(s);
    return e;
  },
  plug() {
    const e = new Group();
    e.add(propMesh(roundedBox(0.05, 0.055, 0.05, 0.01), '#fffaf0'));
    for (const n of [-1, 1]) {
      const i = propMesh(new BoxGeometry(0.007, 0.028, 0.012), '#c9d1d8');
      i.position.set(n * 0.012, -0.038, 0);
      e.add(i);
    }
    const t = new TubeGeometry(
      new CatmullRomCurve3([vec3(0, 0.02, 0), vec3(0.01, 0.1, 0.02), vec3(0.1, 0.12, 0.06), vec3(0.22, 0.02, 0.1)]),
      18,
      0.0075,
      6,
    );
    e.add(propMesh(t, '#fffaf0'));
    return e;
  },
  spark() {
    const e = new Group();
    const t = starGeometry(0.11, 0.002, 0.35);
    const n = new Mesh(t, flatMaterial('#ffe36b'));
    const i = new Mesh(t, flatMaterial('#ffffff'));
    i.scale.setScalar(0.55);
    i.position.z = 0.01;
    e.add(n, i);
    e.userData.tick = (o, s) => {
      const a = 0.6 + 0.9 * Math.abs(sin(s * 31) * sin(s * 17));
      n.scale.setScalar(a);
      i.scale.setScalar(a * 0.55);
      n.rotation.z = Math.floor(s * 18) * 0.7;
      i.rotation.z = -n.rotation.z;
    };
    return e;
  },
  plan() {
    const e = new Group();
    const t = canvasTexture(320, 240, (i, o, s) => {
      i.fillStyle = '#fffdf6';
      i.fillRect(0, 0, o, s);
      i.strokeStyle = '#1b2a4a';
      i.lineWidth = 6;
      i.lineJoin = i.lineCap = 'round';
      i.strokeRect(34, 44, 150, 130);
      i.beginPath();
      i.moveTo(110, 44);
      i.lineTo(110, 112);
      i.moveTo(34, 112);
      i.lineTo(92, 112);
      i.stroke();
      i.fillStyle = '#3fbf7a';
      i.beginPath();
      i.arc(264, 98, 30, 0, 7);
      i.fill();
      i.fillStyle = '#a8693f';
      i.fillRect(258, 124, 12, 40);
      i.strokeStyle = '#e23d28';
      i.lineWidth = 8;
      i.setLineDash([14, 12]);
      i.beginPath();
      i.moveTo(66, 82);
      i.lineTo(140, 92);
      i.lineTo(146, 192);
      i.lineTo(250, 190);
      i.stroke();
      i.setLineDash([]);
      i.beginPath();
      i.moveTo(236, 178);
      i.lineTo(252, 190);
      i.lineTo(236, 202);
      i.stroke();
    });
    const n = propMesh(new PlaneGeometry(0.34, 0.255), toonMaterial({ map: t, side: DoubleSide, rim: 0.2 }));
    e.add(n);
    return e;
  },
  mega() {
    const e = new Group();
    const t = new CylinderGeometry(0.115, 0.034, 0.24, 24, 1, true).rotateX(PI / 2);
    t.translate(0, 0, 0.16);
    e.add(propMesh(t, toonMaterial({ color: '#fffaf0', side: DoubleSide, rim: 1 })));
    const n = new TorusGeometry(0.115, 0.01, 8, 26);
    n.translate(0, 0, 0.28);
    e.add(propMesh(n, '#e23d28'));
    const i = new CylinderGeometry(0.042, 0.042, 0.1, 18).rotateX(PI / 2);
    i.translate(0, 0, -0.005);
    e.add(propMesh(i, '#e23d28'));
    const o = roundedBox(0.028, 0.11, 0.036, 0.01);
    o.translate(0, -0.075, 0);
    e.add(propMesh(o, '#2b3342'));
    return e;
  },
  drawing() {
    const e = new Group();
    const t = canvasTexture(256, 192, (i, o, s) => {
      i.fillStyle = '#fffdf6';
      i.fillRect(0, 0, o, s);
      i.lineWidth = 7;
      i.lineJoin = i.lineCap = 'round';
      i.strokeStyle = '#e23d28';
      i.fillStyle = '#ff6a55';
      i.beginPath();
      i.rect(128, 66, 66, 62);
      i.fill();
      i.stroke();
      i.strokeStyle = '#1a74c9';
      i.strokeRect(46, 84, 80, 44);
      i.strokeStyle = '#1b2a4a';
      for (const a of [76, 164]) {
        i.beginPath();
        i.arc(a, 138, 15, 0, 7);
        i.stroke();
      }
      i.strokeStyle = '#ffb400';
      i.beginPath();
      i.arc(38, 36, 15, 0, 7);
      i.stroke();
    });
    const n = propMesh(new PlaneGeometry(0.24, 0.18), toonMaterial({ map: t, side: DoubleSide, rim: 0.2 }));
    e.add(n);
    return e;
  },
  stool() {
    const e = new MeshBuilder(2);
    e.cyl(0, 0.26, 0, 0.17, 0.17, 0.04, '#c98a4c', { n: 24 });
    for (let t = 0; t < 4; t++) {
      const n = (t * PI) / 2 + PI / 4;
      e.box(cos(n) * 0.11, 0, sin(n) * 0.11, 0.035, 0.27, 0.035, '#a8693f');
    }
    return buildDynamic(e);
  },
  clip() {
    const e = new Group();
    const t = roundedBox(0.17, 0.23, 0.01, 0.005);
    e.add(propMesh(t, '#a8693f'));
    const n = canvasTexture(170, 230, (s, a, r) => {
      s.fillStyle = '#fffdf6';
      s.fillRect(0, 0, a, r);
      for (let l = 0; l < 7; l++) {
        s.fillStyle = '#8fa3b0';
        s.fillRect(40, 34 + l * 26, 70 + 24 * sin(l * 2.3), 7);
        s.strokeStyle = '#127a4b';
        s.lineWidth = 5;
        if (l < 5) {
          s.beginPath();
          s.moveTo(16, 36 + l * 26);
          s.lineTo(22, 43 + l * 26);
          s.lineTo(32, 28 + l * 26);
          s.stroke();
        }
      }
    });
    const i = propMesh(new PlaneGeometry(0.15, 0.2), toonMaterial({ map: n, rim: 0.1 }));
    i.position.set(0, -0.006, 0.0062);
    e.add(i);
    const o = propMesh(roundedBox(0.07, 0.022, 0.016, 0.005), '#c9d1d8');
    o.position.set(0, 0.104, 0.006);
    e.add(o);
    return e;
  },
  sbag() {
    const e = new Group();
    e.add(
      propMesh(
        (() => {
          const i = roundedBox(0.28, 0.34, 0.16, 0.06, 4);
          i.translate(0, 0.17, 0);
          return i;
        })(),
        '#2f7fd0',
      ),
    );
    const t = roundedBox(0.2, 0.13, 0.05, 0.02, 3);
    t.translate(0, 0.1, 0.095);
    e.add(propMesh(t, '#1f5fa8'));
    const n = new TorusGeometry(0.04, 0.01, 8, 16, PI);
    n.translate(0, 0.335, 0);
    e.add(propMesh(n, '#1f5fa8'));
    return e;
  },
  crayons() {
    const e = new Group();
    ['#e4473a', '#2f7fd0', '#ffc93c', '#3fbf7a'].forEach((t, n) => {
      const i = propMesh(new CylinderGeometry(0.01, 0.01, 0.085, 8).rotateZ(PI / 2), t);
      i.position.set(0.03 * sin(n * 3), 0.01, n * 0.034 - 0.05);
      i.rotation.y = 0.5 * sin(n * 5);
      e.add(i);
    });
    return e;
  },
  sore() {
    const e = new Group();
    const t = new SphereGeometry(0.03, 14, 10);
    t.scale(1.1, 0.42, 1.25);
    e.add(propMesh(t, '#d9604a'));
    for (let n = 0; n < 3; n++) {
      const i = propMesh(new CylinderGeometry(0.0022, 0.0022, 0.034, 5).rotateX(PI / 2), '#8f2f22');
      i.position.set(-0.01 + n * 0.01, 0.0125, 0.002 * n);
      i.rotation.y = 0.3;
      e.add(i);
    }
    return e;
  },
  bike: () => bike(),
  truck: () => toyTruck(),
  ball() {
    const e = new Mesh(new SphereGeometry(0.115, 22, 16), ballM());
    e.castShadow = true;
    e.position.y = 0.115;
    return group(e);
  },
  mug() {
    const e = new Group();
    const t = propMesh(new CylinderGeometry(0.036, 0.032, 0.075, 18), '#fffaf0');
    t.position.y = 0.038;
    const n = propMesh(new TorusGeometry(0.022, 0.006, 8, 14), '#fffaf0');
    n.position.set(0.04, 0.038, 0);
    e.add(t, n);
    return e;
  },
};
export class LightBeam {
  constructor() {
    const t = new CylinderGeometry(0.03, 0.62, 2.6, 28, 1, true);
    t.translate(0, -1.3, 0);
    t.rotateX(-PI / 2);
    const n = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
      uniforms: { k: { value: 0 } },
      vertexShader:
        'varying float d; varying vec3 n; varying vec3 v; void main(){ d=position.z/2.6; n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.0); v=normalize(-q.xyz); gl_Position=projectionMatrix*q; }',
      fragmentShader:
        'varying float d; varying vec3 n; varying vec3 v; uniform float k; void main(){ float e=pow(abs(dot(n,v)),1.6); gl_FragColor=vec4(vec3(1.0,0.95,0.74)*k*e*0.34*pow(1.0-clamp(d,0.0,1.0),1.4),1.0); }',
    });
    this.o = new Mesh(t, n);
    this.o.frustumCulled = false;
    this.o.visible = false;
    this.o.renderOrder = 7;
    this.m = n;
  }
  set(t) {
    this.m.uniforms.k.value = t;
    this.o.visible = t > 0.01;
  }
}
export class KiteString {
  constructor() {
    const t = (this.n = 64);
    const n = new PlaneGeometry(0.13, 0.065, 2, 1);
    const i = n.attributes.position;
    for (let a = 0; a < i.count; a++) {
      i.setZ(a, 0.02 * (1 - Math.abs(i.getX(a)) / 0.065));
    }
    n.computeVertexNormals();
    this.o = new InstancedMesh(n, toonMaterial({ color: '#ffffff', side: DoubleSide, rim: 0.6 }), t);
    this.o.frustumCulled = false;
    const o = seededRandom(4);
    const s = new Color();
    this.a = Array.from({ length: t }, (a, r) => {
      this.o.setColorAt(r, s.set(['#6fa548', '#9aa544', '#c79a3e', '#4d8a44', '#b5713a'][r % 5]));
      return { x: o() * 12, y: o() * 3.2, z: o() * 7, s: 0.7 + o() * 0.8, r: o() * 6, v: 0.7 + o() * 0.6, w: o() * 6 };
    });
    this.k = this.kT = 0;
    this.q = new Object3D();
    this.o.visible = false;
  }
  update(t, n, i) {
    this.k += (this.kT - this.k) * Math.min(1, t * 1.2);
    const o = this.k > 0.02;
    this.o.visible = o;
    if (!o) {
      return;
    }
    const s = this.q;
    const a = shared.wind.value;
    this.a.forEach((r, l) => {
      r.x += t * r.v * a * 1.9;
      if (r.x > 12) {
        r.x -= 12;
      }
      const c = r.y + 0.5 * sin(n * 1.9 * r.v + r.w) + 0.2 * sin(n * 4.3 + r.w);
      s.position.set(i.x - 6 + r.x, Math.max(0.05, c), i.z - 3.4 + r.z * 0.9);
      s.rotation.set(r.r + n * 5 * r.v, r.w + n * 3.1, n * 4 * r.v);
      s.scale.setScalar(l / this.n < this.k ? r.s : 1e-4);
      s.updateMatrix();
      this.o.setMatrixAt(l, s.matrix);
    });
    this.o.instanceMatrix.needsUpdate = true;
  }
}
export class Ripples {
  constructor() {
    this.o = new Group();
    this.l = [];
    for (let t = 0; t < 14; t++) {
      const n = new Mesh(
        new RingGeometry(0.8, 1, 30).rotateX(-PI / 2),
        new MeshBasicMaterial({ color: '#f2fbff', transparent: true, opacity: 0, depthWrite: false }),
      );
      n.visible = false;
      this.o.add(n);
      this.l.push({ m: n, t: 9 });
    }
    this.i = 0;
  }
  add(t, n, i, o = 0.34) {
    const s = this.l[this.i++ % this.l.length];
    s.t = 0;
    s.s = o;
    s.m.position.set(t, n, i);
    s.m.visible = true;
  }
  update(t) {
    for (const n of this.l) {
      if (n.m.visible) {
        n.t += t;
        const i = n.t / 0.9;
        if (i >= 1) {
          n.m.visible = false;
          continue;
        }
        n.m.scale.setScalar(0.06 + n.s * Math.sqrt(i));
        n.m.material.opacity = 0.55 * (1 - i);
      }
    }
  }
}
