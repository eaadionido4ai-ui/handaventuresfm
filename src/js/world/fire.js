import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  Points,
  ShaderMaterial,
} from 'three';
import { shared } from '../engine/toon.js';
import { damp, seededRandom } from '../engine/geometry.js';
const NOISE_GLSL = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return vn(p)*0.55+vn(p*2.1+3.7)*0.30+vn(p*4.3+9.1)*0.15; }
`;
export class SmokePlume {
  constructor(t, n = {}) {
    const i = seededRandom(n.seed ?? 7);
    const o = [];
    const s = [];
    const a = [];
    const r = [];
    const l = [];
    let c = 0;
    for (const p of t) {
      for (let f = 0; f < p.n; f++) {
        const d = p.w ?? [0.2, 0.1, 0.2];
        const m = [p.p[0] + (i() - 0.5) * 2 * d[0], p.p[1] + (i() - 0.5) * 2 * d[1], p.p[2] + (i() - 0.5) * 2 * d[2]];
        const g = f / p.n + i() * 0.1;
        const y = 0.8 + i() * 0.4;
        for (const [b, w] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          o.push(...m);
          s.push(b, w, g, p.life);
          a.push(p.v[0] * (0.8 + i() * 0), p.v[1], p.v[2]);
          r.push(p.s[0] * y, p.s[1] * y, i() * 0 + f * 1.7 + c);
        }
        const x = c * 4;
        l.push(x, x + 1, x + 2, x + 2, x + 1, x + 3);
        c++;
      }
    }
    const h = new BufferGeometry();
    h.setAttribute('position', new Float32BufferAttribute(o, 3));
    h.setAttribute('aA', new Float32BufferAttribute(s, 4));
    h.setAttribute('aV', new Float32BufferAttribute(a, 3));
    h.setAttribute('aQ', new Float32BufferAttribute(r, 3));
    h.setIndex(l);
    this.u = {
      uTime: shared.time,
      k: { value: 0 },
      c1: { value: new Color(n.c1 ?? '#4a4650') },
      c2: { value: new Color(n.c2 ?? '#8d8790') },
      glow: { value: new Color(n.glow ?? '#000000') },
      drop: { value: 0 },
    };
    const u = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: n.test ?? true,
      uniforms: this.u,
      vertexShader:
        'attribute vec4 aA; attribute vec3 aV; attribute vec3 aQ; uniform float uTime; uniform float drop; varying vec2 v; varying float a; varying float s; varying float f1; void main(){ float f=fract(aA.z+uTime/aA.w); f1=f; vec3 p=position+aV*f*aA.w; p.y-=drop; p.x+=0.12*sin(uTime*0.7+aQ.z)*aQ.y; p.z+=0.08*cos(uTime*0.5+aQ.z*2.0)*aQ.y; float z=mix(aQ.x,aQ.y,sqrt(f)); a=smoothstep(0.0,0.14,f)*(1.0-smoothstep(0.55,1.0,f)); float r=aQ.z*2.4+uTime*0.12; vec2 c=mat2(cos(r),-sin(r),sin(r),cos(r))*aA.xy; v=aA.xy; s=aQ.z; vec4 q=modelViewMatrix*vec4(p,1.0); q.xy+=c*z; gl_Position=projectionMatrix*q; }',
      fragmentShader:
        NOISE_GLSL +
        `varying vec2 v; varying float a; varying float s; varying float f1; uniform float k; uniform float uTime; uniform vec3 c1; uniform vec3 c2; uniform vec3 glow; void main(){ float n=fb(v*1.7+s*3.1+uTime*0.08); float r=length(v)+(n-0.5)*0.75; float m=smoothstep(1.0,0.30,r)*a*k; if(m<0.004) discard; vec3 c=mix(c1,c2,smoothstep(0.25,0.75,n+v.y*0.10)); c+=glow*(1.0-f1)*(0.5+0.5*n); gl_FragColor=vec4(c,m);
#include <colorspace_fragment>
}`,
    });
    this.o = new Mesh(h, u);
    this.o.frustumCulled = false;
    this.o.renderOrder = n.order ?? 4;
    this.kT = this.kV = 0;
    this.o.visible = false;
  }
  set(t, n) {
    this.kT = t;
    if (n) {
      this.kV = t;
    }
    this.o.visible = this.kV > 0.01 || t > 0.01;
    this.u.k.value = this.kV;
  }
  update(t) {
    if (!(this.kV === this.kT && !this.o.visible)) {
      this.kV = damp(this.kV, this.kT, 1.1, t);
      if (Math.abs(this.kV - this.kT) < 0.004) {
        this.kV = this.kT;
      }
      this.u.k.value = this.kV;
      this.o.visible = this.kV > 0.01;
    }
  }
}
export class Flames {
  constructor(t, n = {}) {
    const i = [];
    const o = [];
    const s = [];
    t.forEach(([l, c, h, u, p], f) => {
      const d = f * 4;
      i.push(l - u / 2, c, h, l + u / 2, c, h, l - u / 2, c + p, h, l + u / 2, c + p, h);
      for (const [m, g] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
        o.push(m, g, f * 3.7, p / u);
      }
      s.push(d, d + 1, d + 2, d + 2, d + 1, d + 3);
    });
    const a = new BufferGeometry();
    a.setAttribute('position', new Float32BufferAttribute(i, 3));
    a.setAttribute('aU', new Float32BufferAttribute(o, 4));
    a.setIndex(s);
    this.u = { uTime: shared.time, k: { value: 1 } };
    const r = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: this.u,
      vertexShader:
        'attribute vec4 aU; varying vec4 u; void main(){ u=aU; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:
        NOISE_GLSL +
        `varying vec4 u; uniform float uTime; uniform float k; void main(){ vec2 p=vec2((u.x-0.5)*2.0,u.y); float t=uTime*1.25+u.z; float n=fb(vec2(p.x*1.6+u.z,p.y*1.5*u.w-t*1.5)); float n2=vn(vec2(p.x*3.0+u.z*2.0,p.y*2.6*u.w-t*2.4)); float y=p.y/max(0.05,k); float e=1.0-y-abs(p.x)*(0.62+0.5*y)+(n-0.5)*1.25+(n2-0.5)*0.35; e-=smoothstep(0.16,0.0,u.y)*abs(p.x)*0.7; if(e<0.16) discard; vec3 c=e<0.34?vec3(0.93,0.20,0.05):e<0.60?vec3(1.0,0.48,0.05):e<0.92?vec3(1.0,0.76,0.16):vec3(1.0,0.95,0.62); gl_FragColor=vec4(c,smoothstep(0.16,0.20,e)*step(0.02,k));
#include <colorspace_fragment>
}`,
    });
    this.o = new Mesh(a, r);
    this.o.frustumCulled = false;
    this.o.renderOrder = 3;
    this.o.visible = false;
    this.kT = this.kV = 0;
  }
  set(t, n) {
    this.kT = t;
    if (n) {
      this.kV = t;
    }
    this.o.visible = this.kV > 0.01 || t > 0.01;
    this.u.k.value = this.kV;
  }
  update(t) {
    this.kV = damp(this.kV, this.kT, 0.9, t);
    if (Math.abs(this.kV - this.kT) < 0.004) {
      this.kV = this.kT;
    }
    this.u.k.value = this.kV;
    this.o.visible = this.kV > 0.02;
  }
}
export class Embers {
  constructor(t, n, i, o, s = 46) {
    const a = seededRandom(9);
    const r = new Float32Array(s * 3);
    const l = new Float32Array(s * 2);
    for (let h = 0; h < s; h++) {
      r.set([t + (a() - 0.5) * o, n, i + (a() - 0.5) * 1.2], h * 3);
      l.set([a(), 2.6 + a() * 2.6], h * 2);
    }
    const c = new BufferGeometry();
    c.setAttribute('position', new BufferAttribute(r, 3));
    c.setAttribute('aQ', new BufferAttribute(l, 2));
    this.u = { uTime: shared.time, k: { value: 1 } };
    this.o = new Points(
      c,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: this.u,
        vertexShader:
          'attribute vec2 aQ; uniform float uTime; varying float a; void main(){ float f=fract(aQ.x+uTime/aQ.y); vec3 p=position; p.y+=f*3.4; p.x-=f*f*1.6+0.22*sin(uTime*2.0+aQ.x*40.0); a=(1.0-f)*(0.6+0.4*sin(uTime*13.0+aQ.x*90.0)); vec4 q=modelViewMatrix*vec4(p,1.0); gl_PointSize=34.0/max(1.0,-q.z); gl_Position=projectionMatrix*q; }',
        fragmentShader:
          'varying float a; uniform float k; void main(){ float r=length(gl_PointCoord-0.5)*2.0; gl_FragColor=vec4(vec3(1.0,0.62,0.18)*a*k*smoothstep(1.0,0.2,r),1.0); }',
      }),
    );
    this.o.frustumCulled = false;
    this.o.renderOrder = 5;
  }
}
export class WaterJet {
  constructor() {
    this.u = { uTime: shared.time };
    const t = new BufferGeometry();
    this.n = 26;
    const n = [];
    for (let s = 0; s < this.n - 1; s++) {
      const a = s * 2;
      n.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
    t.setAttribute('position', new BufferAttribute(new Float32Array(this.n * 6), 3));
    const i = [];
    for (let s = 0; s < this.n; s++) {
      i.push(0, s / (this.n - 1), 1, s / (this.n - 1));
    }
    t.setAttribute('uv', new Float32BufferAttribute(i, 2));
    t.setIndex(n);
    const o = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      uniforms: this.u,
      vertexShader:
        'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:
        NOISE_GLSL +
        'varying vec2 u; uniform float uTime; void main(){ float x=abs(u.x-0.5)*2.0; float n=vn(vec2(u.x*5.0,u.y*9.0-uTime*9.0)); float e=1.0-x+(n-0.5)*(0.35+u.y*1.1); float a=smoothstep(0.10,0.42,e)*(1.0-smoothstep(0.82,1.0,u.y)); gl_FragColor=vec4(mix(vec3(0.56,0.80,0.95),vec3(1.0),smoothstep(0.45,0.8,n)),a*0.82); }',
    });
    this.o = new Mesh(t, o);
    this.o.frustumCulled = false;
    this.o.renderOrder = 5;
    this.o.visible = false;
  }
  span(t, n, i = 1.1) {
    const o = this.o.geometry.attributes.position;
    this.o.visible = true;
    const s = n.x - t.x;
    const a = n.z - t.z;
    const r = Math.hypot(s, a) || 1;
    for (let l = 0; l < this.n; l++) {
      const c = l / (this.n - 1);
      const h = t.x + s * c;
      const u = t.z + a * c;
      const p = t.y + (n.y - t.y) * c + i * 4 * c * (1 - c) * 0.5;
      const f = 0.022 + 0.17 * c;
      o.setXYZ(l * 2, h, p - f, u);
      o.setXYZ(l * 2 + 1, h, p + f, u);
    }
    o.needsUpdate = true;
  }
}
