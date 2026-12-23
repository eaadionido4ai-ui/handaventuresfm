import {
  AdditiveBlending,
  Box3,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  ShaderMaterial,
} from 'three';
import { shared, toonMaterial } from '../engine/toon.js';
import { MeshBuilder } from '../engine/mesh-builder.js';
import { canvasTexture } from '../engine/canvas-texture.js';
const PI = Math.PI;
const sin = Math.sin;
const cos = Math.cos;
const buildDynamic = (e) => {
  const t = e.build({});
  t.traverse((n) => {
    n.matrixAutoUpdate = true;
  });
  return t;
};
export const signPanel = (e, t, n, i, o, s = {}) =>
  new Mesh(
    new PlaneGeometry(t, n),
    toonMaterial({
      map: canvasTexture(1024, Math.round((1024 * n) / t), (r, l, c) => {
        r.fillStyle = i;
        r.fillRect(0, 0, l, c);
        r.fillStyle = o;
        r.font = `400 ${Math.round(c * (s.s ?? 0.74))}px "Bowlby One", Impact, sans-serif`;
        r.textAlign = 'center';
        r.textBaseline = 'middle';
        r.fillText(e, l / 2, c * 0.55, l * 0.94);
      }),
      rim: 0.4,
    }),
  );
const wheel = (e, t) => {
  const n = new MeshBuilder(2);
  n.cyl(0, 0, -t / 2, e, e, t, '#23262f', { rx: PI / 2, n: 26 });
  n.cyl(0, 0, t / 2 - 0.004, e * 0.56, e * 0.56, 0.012, '#d7dde4', { rx: PI / 2, n: 20 });
  n.cyl(0, 0, t / 2, e * 0.2, e * 0.2, 0.03, '#8f98a3', { rx: PI / 2, n: 14 });
  for (let s = 0; s < 6; s++) {
    n.ball(cos((s * PI) / 3) * e * 0.4, sin((s * PI) / 3) * e * 0.4, t / 2 + 0.012, e * 0.05, '#8f98a3', {
      n: 6,
      m: 5,
    });
  }
  n.cyl(0, 0, -t / 2 - 0.008, e * 0.56, e * 0.56, 0.012, '#d7dde4', { rx: PI / 2, n: 20 });
  const i = buildDynamic(n);
  const o = new Group();
  o.add(i);
  return o;
};
const lampMaterial = (e) => new MeshBasicMaterial({ color: e, toneMapped: false });
function wireTruck(e, t, n, i) {
  const o = e.userData;
  o.roll = 0;
  let s = null;
  o.on = false;
  o.tick = (a, r) => {
    const l = e.position.x;
    if (s != null && Math.abs(l - s) < 3) {
      for (const c of t) {
        c.rotation.z += (l - s) / -c.userData.r;
      }
    }
    s = l;
    n.forEach((c, h) => {
      const u = o.on ? Math.max(0, sin(r * 9 + h * PI)) : 0.12;
      c.m.material.color.set(c.c).multiplyScalar(0.35 + 1.5 * u);
      c.h.material.opacity = 0.55 * u;
    });
    for (const c of i) {
      c.material.opacity = shared.night.value > 0.4 ? 0.8 : 0;
    }
  };
  return e;
}
const glowSprite = (e, t) => {
  const n = new Mesh(
    new PlaneGeometry(t, t),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { c: { value: new Color(e) }, opacity: { value: 0 } },
      vertexShader:
        'varying vec2 v; void main(){ v=uv*2.0-1.0; vec4 p=modelViewMatrix*vec4(0.0,0.0,0.0,1.0); p.xy+=position.xy; gl_Position=projectionMatrix*p; }',
      fragmentShader:
        'varying vec2 v; uniform vec3 c; uniform float opacity; void main(){ float r=length(v); gl_FragColor=vec4(c*opacity*pow(max(0.0,1.0-r),2.4),1.0); }',
    }),
  );
  Object.defineProperty(n.material, 'opacity', {
    get() {
      return this.uniforms.opacity.value;
    },
    set(i) {
      if (this.uniforms) {
        this.uniforms.opacity.value = i;
      }
    },
  });
  n.renderOrder = 6;
  n.frustumCulled = false;
  return n;
};
const beacon = (e, t, n, i, o, s = 0.07) => {
  const a = new Mesh(new CylinderGeometry(s * 0.86, s, s * 1.7, 18), lampMaterial(o));
  a.position.set(t, n, i);
  const r = glowSprite(o, 1.5);
  r.position.set(t, n, i + 0.06);
  e.add(a, r);
  return { m: a, h: r, c: o };
};
export function rescueTruck() {
  const e = new MeshBuilder(21);
  const t = '#ff8a1f';
  const n = '#3a3f4a';
  const i = '#fffaf0';
  e.box(0.05, 0.4, 0, 4.25, 0.15, 1.2, n);
  e.box(-2.16, 0.4, 0, 0.12, 0.2, 1.66, n, { r: 0.03 });
  e.box(-1.52, 0.5, 0, 1.22, 0.74, 1.64, t, { r: 0.07, seg: 3 });
  e.box(-1.42, 1.2, 0, 1.02, 0.66, 1.58, t, { r: 0.09, seg: 3 });
  e.box(-1.53, 0.82, 0, 1.235, 0.1, 1.655, i);
  e.box(-1.925, 1.27, 0, 0.03, 0.46, 1.34, '#a9d8ea', { flat: true });
  for (const l of [-1, 1]) {
    e.box(-1.4, 1.27, l * 0.785, 0.62, 0.42, 0.025, '#a9d8ea', { flat: true });
    e.box(-1.4, 0.62, l * 0.825, 0.66, 0.16, 0.012, '#e67410', { flat: true });
    e.box(-1.16, 0.98, l * 0.835, 0.12, 0.025, 0.02, n);
    e.box(-1.98, 1.22, l * 0.98, 0.05, 0.22, 0.12, n, { r: 0.015 });
    e.box(-1.92, 1.18, l * 0.9, 0.03, 0.03, 0.2, n);
    e.box(0.6, 0.98, l * 0.64, 2.6, 0.06, 0.28, '#b9774a');
    e.box(0.6, 0.7, l * 0.64, 2.5, 0.28, 0.05, '#8a5436');
  }
  e.box(-2.14, 0.74, 0, 0.03, 0.2, 0.86, n);
  for (let l = 0; l < 5; l++) {
    e.box(-2.155, 0.76 + l * 0.036, 0, 0.012, 0.016, 0.8, '#8f98a3', { flat: true });
  }
  e.box(0.62, 0.56, 0, 2.98, 0.12, 1.7, '#6b7280');
  for (const l of [-1, 1]) {
    e.box(0.62, 0.64, l * 0.835, 2.98, 0.36, 0.05, t);
    e.box(0.62, 1.3, l * 0.835, 2.98, 0.05, 0.04, i);
    for (let c = 0; c < 5; c++) {
      e.box(-0.82 + c * 0.72, 0.98, l * 0.835, 0.05, 1.5, 0.045, n);
    }
  }
  e.box(2.09, 0.64, 0, 0.05, 0.36, 1.66, t);
  for (const l of [-1, 1]) {
    for (const c of [-1.45, 0.72, 1.6]) {
      e.box(c, 0.66, l * 0.74, 0.86, 0.06, 0.3, n, { r: 0.03 });
    }
  }
  const o = buildDynamic(e);
  {
    const l = new CylinderGeometry(1, 1, 3.14, 26, 10, true, 0, PI);
    l.rotateZ(PI / 2);
    const c = l.attributes.position;
    for (let p = 0; p < c.count; p++) {
      const f = c.getY(p);
      const d = c.getZ(p);
      c.setXYZ(p, c.getX(p), f * 0.34 * (1 - 0.06 * Math.abs(sin(c.getX(p) * 4.36))), d * 0.88);
    }
    l.computeVertexNormals();
    const h = new Mesh(l, toonMaterial({ color: '#1a74c9', side: DoubleSide, rim: 1 }));
    h.position.set(0.62, 2.46, 0);
    h.castShadow = true;
    o.add(h);
    if (new Box3().setFromObject(h).max.y < 2.5) {
      h.rotation.x = PI;
    }
  }
  for (const l of [-1, 1]) {
    const c = signPanel('BARANGAY RESCUE', 2, 0.25, '#ff8a1f', '#fffaf0');
    c.position.set(0.62, 0.82, l * 0.868);
    if (l < 0) {
      c.rotation.y = PI;
    }
    o.add(c);
  }
  const s = [];
  for (const [l, c] of [
    [-1.45, 0.74],
    [0.72, 0.74],
    [1.6, 0.74],
    [-1.45, -0.74],
    [0.72, -0.74],
    [1.6, -0.74],
  ]) {
    const h = wheel(0.36, 0.24);
    h.userData.r = 0.36;
    h.position.set(l, 0.36, c);
    if (c < 0) {
      h.children[0].rotation.y = PI;
    }
    o.add(h);
    s.push(h);
  }
  const a = [beacon(o, -1.4, 1.93, 0.42, '#ffb01f'), beacon(o, -1.4, 1.93, -0.42, '#ffb01f')];
  const r = [];
  for (const l of [0.58, -0.58]) {
    const c = new Mesh(new CylinderGeometry(0.105, 0.105, 0.03, 20).rotateZ(PI / 2), lampMaterial('#fff6d8'));
    c.position.set(-2.14, 0.72, l);
    const h = glowSprite('#fff0c0', 2);
    h.position.set(-2.24, 0.72, l);
    o.add(c, h);
    r.push(h);
  }
  return wireTruck(o, s, a, r);
}
export function fireTruck() {
  const e = new MeshBuilder(22);
  const t = '#d8301f';
  const n = '#2b303a';
  const i = '#fffaf0';
  const o = '#c9d1d8';
  e.box(0.1, 0.4, 0, 5.1, 0.16, 1.3, n);
  e.box(-2.56, 0.4, 0, 0.14, 0.24, 1.84, o, { r: 0.03 });
  e.box(-1.78, 0.52, 0, 1.5, 0.82, 1.8, t, { r: 0.08, seg: 3 });
  e.box(-1.7, 1.3, 0, 1.3, 0.72, 1.74, t, { r: 0.1, seg: 3 });
  e.box(-2.345, 1.36, 0, 0.03, 0.5, 1.48, '#a9d8ea', { flat: true });
  for (const c of [-1, 1]) {
    for (const h of [-2.02, -1.38]) {
      e.box(h, 1.38, c * 0.865, 0.5, 0.44, 0.025, '#a9d8ea', { flat: true });
    }
    e.box(-2.42, 1.3, c * 1.06, 0.05, 0.24, 0.12, n, { r: 0.015 });
    e.box(-2.36, 1.26, c * 0.98, 0.03, 0.03, 0.2, n);
    e.box(0.05, 0.92, c * 0.905, 5, 0.13, 0.014, i, { flat: true });
    e.box(-1.7, 0.62, c * 0.905, 0.55, 0.22, 0.012, '#b32415', { flat: true });
  }
  e.box(-2.53, 0.78, 0, 0.03, 0.24, 1, o);
  for (let c = 0; c < 5; c++) {
    e.box(-2.55, 0.8 + c * 0.044, 0, 0.012, 0.02, 0.94, n, { flat: true });
  }
  e.box(0.92, 0.52, 0, 3.44, 1.34, 1.8, t, { r: 0.06, seg: 3 });
  for (const c of [-1, 1]) {
    for (let h = 0; h < 3; h++) {
      e.box(0.1 + h * 0.96, 1.1, c * 0.902, 0.84, 0.62, 0.02, o, { flat: true });
      for (let u = 0; u < 6; u++) {
        e.box(0.1 + h * 0.96, 1.14 + u * 0.092, c * 0.914, 0.82, 0.012, 0.008, '#9aa5af', { flat: true });
      }
    }
    e.cyl(-0.62, 0.8, c * 0.9, 0.17, 0.17, 0.04, '#ffc93c', { rx: (PI / 2) * c, n: 22 });
    e.cyl(-0.62, 0.8, c * 0.94, 0.08, 0.08, 0.04, n, { rx: (PI / 2) * c, n: 18 });
  }
  for (const c of [-0.36, 0.36]) {
    e.box(0.7, 2, c, 4, 0.07, 0.06, i);
  }
  for (let c = 0; c < 12; c++) {
    e.box(-1.12 + c * 0.33, 2.01, 0, 0.045, 0.045, 0.7, i);
  }
  for (const c of [-0.6, 2.2]) {
    e.box(c, 1.86, 0, 0.08, 0.14, 0.8, o);
  }
  for (const c of [-1, 1]) {
    for (const h of [-1.72, 1.62]) {
      e.box(h, 0.72, c * 0.83, 0.98, 0.07, 0.24, n, { r: 0.03 });
    }
  }
  const s = buildDynamic(e);
  for (const c of [-1, 1]) {
    const h = signPanel('BUMBERO', 1.45, 0.28, '#d8301f', '#fffaf0');
    h.position.set(0.4, 0.71, c * 0.912);
    if (c < 0) {
      h.rotation.y = PI;
    }
    s.add(h);
  }
  const a = [];
  for (const [c, h] of [
    [-1.72, 0.8],
    [1.62, 0.8],
    [-1.72, -0.8],
    [1.62, -0.8],
  ]) {
    const u = wheel(0.4, 0.26);
    u.userData.r = 0.4;
    u.position.set(c, 0.4, h);
    if (h < 0) {
      u.children[0].rotation.y = PI;
    }
    s.add(u);
    a.push(u);
  }
  const r = [beacon(s, -1.7, 2.1, 0.46, '#ff3b25', 0.085), beacon(s, -1.7, 2.1, -0.46, '#3f8cff', 0.085)];
  const l = [];
  for (const c of [0.66, -0.66]) {
    const h = new Mesh(new CylinderGeometry(0.11, 0.11, 0.03, 20).rotateZ(PI / 2), lampMaterial('#fff6d8'));
    h.position.set(-2.55, 0.72, c);
    const u = glowSprite('#fff0c0', 2);
    u.position.set(-2.66, 0.72, c);
    s.add(h, u);
    l.push(u);
  }
  return wireTruck(s, a, r, l);
}
