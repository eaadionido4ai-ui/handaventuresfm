import {
  BoxGeometry,
  BufferAttribute,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { shared, toonMaterial } from './toon.js';
import { lerp, mergeGeometries, mergeVertices, placeGeometry, roundedBox, seededRandom, smooth } from './geometry.js';
const colorA = new Color();
const colorB = new Color();
export const uWetness = { value: 0 };
export const uMud = { value: 0 };
export const uSkyColor = { value: new Color('#ffd9a0') };
export const uTreeBend = { value: 0 };
const solidMaterial = toonMaterial({ vc: true, rim: 0.35 });
const clothMaterial = toonMaterial({ vc: true, rim: 0.6, wind: 0.05, side: DoubleSide });
const leafMaterial = toonMaterial({
  vc: true,
  rim: 0.75,
  wind: 0.05,
  hook: {
    key: 'leaf',
    vpars: `varying vec3 vLp; varying vec3 vLn;
`,
    vmain: `vLp = position; vLn = normal;
`,
    fpars: `varying vec3 vLp; varying vec3 vLn;
vec2 lh(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
float dabs(vec2 p){ vec2 i=floor(p), f=fract(p); float best=-1.0, sh=0.45; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)), h=lh(i+g); float a=h.x*6.283, c=cos(a), s=sin(a); vec2 q=f-g-0.5-(h-0.5)*0.75; q=mat2(c,-s,s,c)*q; float w=0.30*(1.0-smoothstep(0.1,0.62,abs(q.x))); float o=fract(h.x*7.3+h.y*3.1); if(abs(q.y)<w && o>best){ best=o; sh=h.y*0.75+0.25*smoothstep(-w,w,q.y); } } return sh; }
`,
    fcolor: `{ vec3 n=abs(vLn); vec2 p = n.z>n.x && n.z>n.y ? vLp.xy : n.x>n.y ? vLp.zy : vLp.xz; float d=dabs(p*5.2); diffuseColor.rgb *= 0.70+0.56*d; diffuseColor.rgb += vec3(0.05,0.06,0.0)*smoothstep(0.75,1.0,d); }
`,
  },
});
const glowMaterial = new MeshBasicMaterial({ vertexColors: true });
glowMaterial.onBeforeCompile = (e) => {
  e.uniforms.uNight = shared.night;
  e.uniforms.uPower = shared.power;
  e.uniforms.uTime = shared.time;
  e.vertexShader = e.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
attribute vec4 aN; varying vec4 vN; varying vec3 vWp;`,
    )
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
vN = aN; vWp = position;`,
    );
  e.fragmentShader = e.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
uniform float uNight; uniform float uPower; uniform float uTime; varying vec4 vN; varying vec3 vWp;`,
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
{ float on = smoothstep(vN.a, vN.a+0.12, uNight)*(vN.a<-0.5?1.0:uPower); float fl = 0.94+0.06*sin(uTime*3.0+vWp.x*9.0); diffuseColor.rgb = mix(diffuseColor.rgb*mix(1.0,0.20,uNight), vN.rgb*fl, on); }`,
    );
};
const groundMaterial = toonMaterial({
  vc: true,
  rim: 0,
  hook: {
    key: 'ground',
    uniforms: { uWet: uWetness, uSkyC: uSkyColor, uMud: uMud },
    vpars: `varying vec3 vW;
`,
    vmain: `vW = (modelMatrix*vec4(position,1.0)).xyz;
`,
    fpars: `varying vec3 vW; uniform float uWet; uniform float uMud; uniform vec3 uSkyC;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
`,
    fcolor: `float gn = vn(vW.xz*1.3)*0.6+vn(vW.xz*4.1)*0.4; diffuseColor.rgb *= 0.90+0.18*gn; float pud = smoothstep(0.50,0.64, gn+0.08*uWet); if(uMud>0.01){ float m = smoothstep(0.30,0.62, vn(vW.xz*0.9+3.0)*0.65+gn*0.35+0.22*uMud); vec3 mc = mix(vec3(0.200,0.118,0.062), vec3(0.330,0.215,0.125), vn(vW.xz*7.0)); diffuseColor.rgb = mix(diffuseColor.rgb, mc, m*uMud); } diffuseColor.rgb *= mix(1.0, mix(0.78,0.60,pud), uWet);
`,
    fend: `{ vec3 vd=normalize(vViewPosition); float fr = pow(1.0-clamp(dot(vd,normal),0.0,1.0),3.0); float rp = 0.0;
   if(uWet>0.02){ vec2 c=floor(vW.xz*5.0); for(int i=0;i<2;i++){ vec2 q=c+vec2(float(i)*0.37); float s=h21(q+floor(uTime*1.7+h21(q))); vec2 o=fract(vW.xz*5.0)-vec2(0.3+0.4*s,0.3+0.4*fract(s*7.0)); float a=fract(uTime*1.7+h21(q)); rp += smoothstep(0.05,0.0,abs(length(o)-a*0.30))*(1.0-a)*step(s,0.55);} }
   outgoingLight += uSkyC * uWet * (mix(0.06,0.60,pud)*(0.20+fr*1.1) + rp*0.22); }
`,
  },
});
export class MeshBuilder {
  constructor(t = 1) {
    this.s = [];
    this.w = [];
    this.l = [];
    this.g = [];
    this.gr = [];
    this.r = seededRandom(t);
    this.cut = [];
  }
  col(t, n, i = {}) {
    colorA.set(n);
    colorB.copy(colorA).multiplyScalar(i.lo ?? 0.8);
    const o = t.attributes.position;
    const s = o.count;
    const a = new Float32Array(s * 3);
    t.computeBoundingBox();
    const r = t.boundingBox;
    const l = Math.max(1e-4, r.max.y - r.min.y);
    const c = 1 + (this.r() - 0.5) * (i.j ?? 0.07);
    for (let h = 0; h < s; h++) {
      const u = i.flat ? 1 : smooth(0, 0.8, (o.getY(h) - r.min.y) / l);
      a[h * 3] = lerp(colorB.r, colorA.r, u) * c;
      a[h * 3 + 1] = lerp(colorB.g, colorA.g, u) * c;
      a[h * 3 + 2] = lerp(colorB.b, colorA.b, u) * c;
    }
    t.setAttribute('color', new BufferAttribute(a, 3));
    if (!t.attributes.normal) {
      t.computeVertexNormals();
    }
    if (t.index) {
      t = t.toNonIndexed();
    }
    t.deleteAttribute('uv');
    return t;
  }
  add(t, n, i) {
    this.s.push(this.col(t, n, i));
    return this;
  }
  ground(t, n, i) {
    this.gr.push(this.col(t, n, { flat: true, ...i }));
    return this;
  }
  box(t, n, i, o, s, a, r, l = {}) {
    const c = l.r ? roundedBox(o, s, a, l.r, l.seg ?? 2) : new BoxGeometry(o, s, a);
    placeGeometry(c, t, n + s / 2, i, l.rx ?? 0, l.ry ?? 0, l.rz ?? 0);
    return this.add(c, r, l);
  }
  cyl(t, n, i, o, s, a, r, l = {}) {
    const c = new CylinderGeometry(s, o, a, l.n ?? 10);
    c.translate(0, a / 2, 0);
    placeGeometry(c, t, n, i, l.rx ?? 0, l.ry ?? 0, l.rz ?? 0);
    return this.add(c, r, l);
  }
  ball(t, n, i, o, s, a = {}) {
    const r = new SphereGeometry(o, a.n ?? 12, a.m ?? 9);
    placeGeometry(r, t, n, i, 0, 0, 0, a.s ?? 1);
    return this.add(r, s, a);
  }
  tube(t, n, i, o = {}) {
    const s = new TubeGeometry(new CatmullRomCurve3(t.map((a) => new Vector3(...a))), o.n ?? 14, n, o.k ?? 5);
    return this.add(s, i, o);
  }
  wire(t, n, i, o = 0.012, s = '#2a2430') {
    const a = [];
    for (let r = 0; r <= 10; r++) {
      const l = r / 10;
      a.push([lerp(t[0], n[0], l), lerp(t[1], n[1], l) - i * 4 * l * (1 - l), lerp(t[2], n[2], l)]);
    }
    return this.tube(a, o, s, { n: 12, k: 4, flat: true });
  }
  sway(t, n, i, o) {
    t = this.col(t, n, o);
    const s = t.attributes.position;
    const a = new Float32Array(s.count);
    for (let r = 0; r < s.count; r++) {
      a[r] = typeof i === 'function' ? i(s.getX(r), s.getY(r), s.getZ(r)) : i;
    }
    t.setAttribute('aSway', new BufferAttribute(a, 1));
    (o?.leaf ? this.l : this.w).push(t);
    return this;
  }
  leaf(t, n, i, o, s, a = {}) {
    let r = new IcosahedronGeometry(o, a.d ?? 2);
    r.deleteAttribute('uv');
    r.deleteAttribute('normal');
    r = mergeVertices(r, 1e-4);
    const l = r.attributes.position;
    const c = this.r() * 50;
    const h = new Vector3();
    for (let u = 0; u < l.count; u++) {
      h.fromBufferAttribute(l, u);
      const p = h.clone().normalize();
      const f =
        1 + 0.075 * Math.sin(p.x * 5 + c) * Math.cos(p.y * 5 + c * 2) + 0.04 * Math.sin(p.z * 9 + c * 3 + p.x * 6);
      l.setXYZ(u, h.x * f, h.y * f * (a.fy ?? 0.82), h.z * f);
    }
    r.computeVertexNormals();
    r.translate(t, n, i);
    return this.sway(r, s, (u, p) => (a.sw ?? 1) * (0.5 + ((p - n) / o) * 0.4), { lo: 0.56, j: 0.12, leaf: true });
  }
  glow(t, n, i, o = 0.35) {
    if (t.index) {
      t = t.toNonIndexed();
    }
    t.deleteAttribute('uv');
    t.deleteAttribute('normal');
    const s = t.attributes.position.count;
    const a = new Float32Array(s * 3);
    const r = new Float32Array(s * 4);
    colorA.set(n);
    colorB.set(i);
    for (let l = 0; l < s; l++) {
      a.set([colorA.r, colorA.g, colorA.b], l * 3);
      r.set([colorB.r, colorB.g, colorB.b, o], l * 4);
    }
    t.setAttribute('color', new BufferAttribute(a, 3));
    t.setAttribute('aN', new BufferAttribute(r, 4));
    this.g.push(t);
    return this;
  }
  roof(t, n, i, o, s, a, r, l = {}) {
    const c = new BoxGeometry(o, 0.03, s, Math.round(o * 14), 1, 1);
    const h = c.attributes.position;
    for (let u = 0; u < h.count; u++) {
      h.setY(u, h.getY(u) + Math.sin((h.getX(u) * Math.PI * 2) / 0.16) * 0.018);
    }
    c.computeVertexNormals();
    placeGeometry(c, t, n, i, a, l.ry ?? 0, 0);
    return this.add(c, r, { lo: 0.9, ...l });
  }
  window(t, n, i, o, s, a = {}) {
    const r = a.c ?? '#f4ead6';
    const l = 0.045;
    const c = a.nx ?? 3;
    const h = a.ny ?? 3;
    const u = a.ry ?? 0;
    const p = (d) => {
      d.translate(0, 0, 0);
      return placeGeometry(d, t, n, i, 0, u, 0);
    };
    this.glow(p(new BoxGeometry(o, s, 0.02)), a.day ?? '#5d7f93', a.night ?? '#ffd27a', a.from ?? 0.35);
    const f = (d, m, g, y, x = 0.06) => {
      const b = new BoxGeometry(g, y, x);
      b.translate(d, m, 0.015);
      this.add(p(b), r, { flat: true });
    };
    f(0, s / 2, o + l * 2, l);
    f(0, -s / 2, o + l * 2.6, l * 1.2, 0.11);
    f(-o / 2, 0, l, s);
    f(o / 2, 0, l, s);
    for (let d = 1; d < c; d++) {
      f(-o / 2 + (o * d) / c, 0, 0.016, s, 0.035);
    }
    for (let d = 1; d < h; d++) {
      f(0, -s / 2 + (s * d) / h, o, 0.016, 0.035);
    }
    if (a.awn) {
      const d = new BoxGeometry(o + 0.3, 0.025, 0.34);
      d.rotateX(0.5);
      d.translate(0, s / 2 + 0.1, 0.16);
      this.add(p(d), a.awn);
    }
    return this;
  }
  door(t, n, i, o, s, a, r = {}) {
    this.box(t, n, i, o + 0.1, s + 0.05, 0.05, r.f ?? '#f4ead6');
    this.box(t, n, i + 0.02, o, s, 0.05, a);
    for (const l of [0.28, 0.7]) {
      this.box(t, n + s * l - s * 0.14, i + 0.045, o * 0.66, s * 0.28, 0.02, a, { lo: 0.6 });
    }
    this.ball(t + o * 0.36, n + s * 0.47, i + 0.07, 0.022, '#e8c25a');
    return this;
  }
  pot(t, n, i, o = 1, s = {}) {
    const a = this.r;
    const r = ['#c8593f', '#e0a13a', '#4f86b8', '#d9d2c0', '#7c5a44'];
    this.cyl(t, n, i, 0.085 * o, 0.115 * o, 0.17 * o, s.c ?? r[Math.floor(a() * r.length)], { n: 12 });
    const l = s.g ?? ['#4f9a4a', '#6cae48', '#3f8a5c'][Math.floor(a() * 3)];
    for (let c = 0; c < 7; c++) {
      const h = (c / 7) * 6.28 + a();
      const u = (0.22 + 0.14 * a()) * o;
      const p = new ConeGeometry(0.045 * o, u, 4);
      p.scale(1, 1, 0.35);
      p.translate(0, u / 2, 0);
      placeGeometry(p, t, n + 0.15 * o, i, 0.55 * Math.cos(h), h, 0.55 * Math.sin(h));
      this.sway(p, l, (f, d) => Math.max(0, d - n - 0.15 * o) * 1.6);
    }
    if (s.fl) {
      for (let c = 0; c < 5; c++) {
        const h = a() * 6.28;
        const u = new IcosahedronGeometry(0.034 * o, 0);
        u.translate(t + Math.cos(h) * 0.1 * o, n + (0.32 + 0.12 * a()) * o, i + Math.sin(h) * 0.1 * o);
        this.sway(u, s.fl, 0.5);
      }
    }
    return this;
  }
  post(t, n, i = 4.6) {
    this.cyl(t, 0, n, 0.095, 0.07, i, '#8d8794', { n: 10 });
    this.box(t, i - 0.55, n, 1, 0.07, 0.07, '#5b4a44');
    this.box(t, i - 0.95, n, 0.8, 0.07, 0.07, '#5b4a44');
    for (const o of [-0.42, -0.15, 0.15, 0.42]) {
      this.cyl(t + o, i - 0.48, n, 0.028, 0.018, 0.09, '#d9d4cc', { n: 6 });
    }
    this.cyl(t + 0.18, i - 1.55, n + 0.13, 0.13, 0.13, 0.42, '#9aa3ad', { n: 12 });
    return this;
  }
  lamp(t, n, i = 3.3, o = 1) {
    this.tube(
      [
        [t, i - 0.5, n],
        [t, i, n],
        [t, i + 0.16, n + 0.25 * o],
        [t, i + 0.14, n + 0.55 * o],
      ],
      0.028,
      '#6d6874',
    );
    this.cyl(t, i + 0.04, n + 0.62 * o, 0.13, 0.05, 0.1, '#4c4954', { n: 12 });
    const s = new SphereGeometry(0.075, 10, 8);
    s.translate(t, i + 0.035, n + 0.62 * o);
    this.glow(s, '#e9e3d2', '#ffe9ae', 0.3);
    return this;
  }
  shade(t) {
    const n = this.s[this.s.length - 1];
    const i = n.attributes.position;
    const o = n.attributes.color;
    for (let s = 0; s < i.count; s++) {
      const a = t(i.getX(s), i.getY(s), i.getZ(s));
      o.setXYZ(s, o.getX(s) * a, o.getY(s) * a, o.getZ(s) * a);
    }
    return this;
  }
  wall(t, n, i, o, s, a, r = {}) {
    const l = r.holes ?? [];
    const c = r.low ?? 0;
    const h = [i, o];
    const u = [0, s];
    if (c) {
      u.push(c);
    }
    for (const m of l) {
      h.push(m[0], m[1]);
      u.push(m[2], m[3]);
    }
    const p = (m) => [...new Set(m)].sort((g, y) => g - y);
    const f = p(h);
    const d = p(u);
    for (let m = 1; m < f.length; m++) {
      for (let g = 1; g < d.length; g++) {
        const y = (f[m] + f[m - 1]) / 2;
        const x = (d[g] + d[g - 1]) / 2;
        if (l.some((S) => y > S[0] && y < S[1] && x > S[2] && x < S[3])) {
          continue;
        }
        const b = f[m] - f[m - 1];
        const w = d[g] - d[g - 1];
        const T = new PlaneGeometry(b, w, Math.max(1, Math.ceil(b / 0.4)), Math.max(1, Math.ceil(w / 0.3)));
        T.translate(t === 'left' ? -y : y, x, 0);
        if (t === 'back') {
          T.translate(0, 0, n);
        } else {
          T.rotateY(t === 'left' ? Math.PI / 2 : -Math.PI / 2);
          T.translate(n, 0, 0);
        }
        this.add(T, x < c ? r.lowC : a, { flat: true, j: 0 });
        this.shade((S, E, R) => {
          const v = t === 'back' ? S : R;
          return (
            (0.86 + 0.14 * smooth(0, 0.7, Math.min(v - i, t === 'back' ? o - v : 9))) *
            (0.88 + 0.12 * smooth(0, 0.6, s - E)) *
            (0.9 + 0.1 * smooth(0, 0.5, E))
          );
        });
      }
    }
    if (c) {
      const m = new BoxGeometry(o - i, 0.05, 0.03);
      if (t === 'back') {
        m.translate((i + o) / 2, c, n + 0.012);
      } else {
        m.rotateY(Math.PI / 2);
        m.translate(n + (t === 'left' ? 0.012 : -0.012), c, (i + o) / 2);
      }
      if (!r.noRail) {
        this.add(m, r.rail ?? '#fff6e4', { flat: true });
      }
    }
    return this;
  }
  planks(t, n, i, o, s, a, r = 0) {
    {
      const c = new PlaneGeometry(n - t, o - i + 0.2).rotateX(-Math.PI / 2);
      c.translate((t + n) / 2, r - 0.016, (i + o) / 2);
      this.add(c, '#5c3f2a', { flat: true, j: 0 });
    }
    let l = 0;
    for (let c = i; c < o - 0.001; c += s, l++) {
      let h = t - this.r() * 1.2;
      for (; h < n;) {
        const u = 1.1 + this.r() * 0.9;
        const p = Math.max(t, h);
        const f = Math.min(n, h + u);
        if (f > p) {
          const d = new BoxGeometry(f - p - 0.012, 0.02, s - 0.01);
          d.translate((p + f) / 2, r - 0.01, c + s / 2);
          this.add(d, a[Math.floor(this.r() * a.length)], { flat: true, j: 0.1 });
        }
        h += u;
      }
    }
    return this;
  }
  build(t) {
    const n = new Group();
    const i = (o, s, a, r) => {
      if (!o.length) {
        return;
      }
      const l = mergeGeometries(o);
      l.computeBoundingSphere();
      const c = new Mesh(l, s);
      c.castShadow = a;
      c.receiveShadow = r;
      c.matrixAutoUpdate = false;
      n.add(c);
      return c;
    };
    for (const o of this.s) {
      const s = o.attributes.position;
      const a = o.attributes.color;
      for (let r = 0; r < s.count; r++) {
        const l = lerp(0.7, 1, smooth(-0.1, 0.55, s.getY(r)));
        a.setXYZ(r, a.getX(r) * l, a.getY(r) * l, a.getZ(r) * l);
      }
    }
    i(this.s, solidMaterial, true, true);
    i(this.w, clothMaterial, true, true);
    i(this.l, leafMaterial, true, true);
    i(this.g, glowMaterial, false, false);
    i(this.gr, groundMaterial, false, true);
    n.userData.zone = t;
    this.s = this.w = this.l = this.g = this.gr = null;
    return n;
  }
}
