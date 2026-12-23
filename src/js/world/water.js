import { CircleGeometry, CylinderGeometry, DoubleSide, Group, Mesh, PlaneGeometry, RepeatWrapping } from 'three';
import { toonMaterial } from '../engine/toon.js';
import { damp, roundedBox, seededRandom } from '../engine/geometry.js';
import { uSkyColor } from '../engine/mesh-builder.js';
import { canvasTexture } from '../engine/canvas-texture.js';
const PI = Math.PI;
const sin = Math.sin;
const NOISE_GLSL = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
`;
const FLOOD_LEVELS = [
  null,
  { y: 0.045, shore: 0.6, flow: 0.5 },
  { y: 0.205, shore: -99, flow: 0.8 },
  { y: 0.43, shore: -99, flow: 1.5 },
];
export class Flood {
  constructor(t = 54, n = 26) {
    const i = (this.u = { uShore: { value: -99 }, uFlow: { value: 0.6 }, uRainy: { value: 1 }, uSkyC: uSkyColor });
    const o = new PlaneGeometry(t, n, 90, 44).rotateX(-PI / 2);
    const s = toonMaterial({
      color: '#ffffff',
      transparent: true,
      rim: 0,
      hook: {
        key: 'flood',
        uniforms: i,
        vpars: `varying vec3 vW;
`,
        vmain: `transformed.y += 0.011*sin(position.x*2.1+uTime*2.2)+0.008*sin(position.z*3.1+position.x*1.3+uTime*3.1);
vW = (modelMatrix*vec4(transformed,1.0)).xyz;
`,
        fpars:
          `varying vec3 vW; uniform float uShore; uniform float uFlow; uniform float uRainy; uniform vec3 uSkyC;
` + NOISE_GLSL,
        fcolor: `vec2 q = vec2(vW.x*0.55 - uTime*uFlow*0.50, vW.z*1.6); float fa = vn(q*1.3 + vn(q*0.7+vec2(uTime*0.15,0.0))*1.7); float fb = vn(vec2(vW.x*1.5 - uTime*uFlow*1.4, vW.z*5.2 + fa*2.2)); vec3 wc = mix(vec3(0.215,0.128,0.064), vec3(0.430,0.295,0.165), fa*0.72+fb*0.28); float foam = smoothstep(0.66,0.80,fb)*smoothstep(0.42,0.72,fa);
      wc = mix(wc, vec3(0.78,0.66,0.49), foam*0.55); float edge = vW.z - uShore + 0.34*(vn(vW.xz*1.6+vec2(uTime*0.10,0.0))-0.5); float sh = uShore < -50.0 ? 1.0 : smoothstep(0.0,0.16,edge); float rimf = uShore < -50.0 ? 0.0 : smoothstep(0.0,0.10,edge)*(1.0-smoothstep(0.16,0.34,edge)); wc = mix(wc, vec3(0.80,0.70,0.54), rimf*0.6); diffuseColor.rgb = wc; diffuseColor.a = sh*0.93;
`,
        fend: `{ vec3 vd = normalize(vViewPosition); float fr = pow(1.0-clamp(dot(vd,normal),0.0,1.0),3.0), rp = 0.0; if(uRainy>0.02){ vec2 c=floor(vW.xz*4.2); for(int i=0;i<2;i++){ vec2 k=c+vec2(float(i)*0.37); float s=h21(k+floor(uTime*1.5+h21(k))); vec2 o=fract(vW.xz*4.2)-vec2(0.3+0.4*s,0.3+0.4*fract(s*7.0)); float a=fract(uTime*1.5+h21(k)); rp += smoothstep(0.045,0.0,abs(length(o)-a*0.32))*(1.0-a)*step(s,0.62); } }
      outgoingLight += uSkyC*((0.05+fr*0.85)*(0.55+0.6*fb) + rp*0.42*uRainy); }
`,
      },
    });
    this.o = new Group();
    this.p = new Mesh(o, s);
    this.p.receiveShadow = true;
    this.p.renderOrder = 2;
    this.p.frustumCulled = false;
    this.o.add(this.p);
    this.y = this.yT = 0;
    this.o.visible = false;
    this.k = 0;
    const a = (c, h) => {
      const u = new Mesh(c, toonMaterial({ color: h, rim: 0.8, side: DoubleSide }));
      u.castShadow = true;
      return u;
    };
    const r = seededRandom(5);
    this.d = [];
    const l = (c, h = 0) => {
      this.o.add(c);
      this.d.push({ o: c, x: r() * 19, z: -1.6 + r() * 5.4, r: r() * 6, v: 0.8 + r() * 0.4, y: h });
    };
    for (let c = 0; c < 9; c++) {
      const h = new PlaneGeometry(0.17, 0.08, 2, 1).rotateX(-PI / 2);
      l(a(h, ['#6fa548', '#9aa544', '#c79a3e', '#4d8a44'][c % 4]), 0.014);
    }
    l(a(roundedBox(0.1, 0.028, 0.21, 0.012), '#36a0e0'), 0.016);
    {
      const c = new CylinderGeometry(0.2, 0.15, 0.1, 22, 1, true);
      const h = new Group();
      const u = new CircleGeometry(0.152, 22).rotateX(-PI / 2);
      u.translate(0, -0.048, 0);
      h.add(a(c, '#e8577e'), a(u, '#c9416a'));
      l(h, 0.03);
    }
    {
      const c = new CylinderGeometry(0.034, 0.034, 0.17, 12).rotateZ(PI / 2);
      l(a(c, '#9bdcf5'), 0.012);
    }
    l(a(roundedBox(0.62, 0.03, 0.12, 0.008), '#a77a52'), 0.012);
  }
  set(t, n = 0) {
    const i = FLOOD_LEVELS[t];
    this.n = t;
    return i
      ? ((this.o.visible = true),
        (this.yT = i.y),
        n || (this.y = i.y),
        (this.k = n ? 2.2 / n : 9),
        (this.u.uShore.value = i.shore),
        (this.u.uFlow.value = i.flow),
        i.y)
      : ((this.o.visible = false), (this.y = this.yT = 0), null);
  }
  update(t, n, i = 1) {
    if (this.o.visible) {
      this.y = damp(this.y, this.yT, this.k, t);
      this.p.position.y = this.y;
      this.u.uRainy.value = i;
      for (const o of this.d) {
        const s = this.u.uShore.value;
        const a = s < -50 ? o.z : 1 + (o.z + 1.6) * 0.5;
        o.x = (o.x + t * this.u.uFlow.value * 0.62 * o.v) % 19;
        o.o.position.set(o.x - 7.5, this.y + o.y + 0.011 * sin(o.x * 2.1 + n * 2.2), a + 0.1 * sin(n * 0.6 + o.r));
        o.o.rotation.set(0.08 * sin(n * 1.7 + o.r), o.r + n * 0.12 * o.v, 0.08 * sin(n * 2.1 + o.r * 2));
      }
    }
  }
}
let streakTexture = null;
export function addMudLine(e, t, n = {}) {
  streakTexture ??
    (streakTexture = canvasTexture(1024, 160, (s, a, r) => {
      const l = seededRandom(12);
      const c = (u) => 22 + 7 * sin(u * 0.021) + 4 * sin(u * 0.063 + 1) + 2.5 * sin(u * 0.17);
      const h = s.createLinearGradient(0, 14, 0, r);
      h.addColorStop(0, 'rgba(96,66,40,.62)');
      h.addColorStop(0.35, 'rgba(112,80,50,.50)');
      h.addColorStop(1, 'rgba(88,60,36,.92)');
      s.beginPath();
      s.moveTo(0, r);
      for (let u = 0; u <= a; u += 4) {
        s.lineTo(u, c(u));
      }
      s.lineTo(a, r);
      s.closePath();
      s.fillStyle = h;
      s.fill();
      s.lineJoin = 'round';
      for (const [u, p, f] of [
        [0, 6, 'rgba(62,41,24,.85)'],
        [16, 3, 'rgba(70,47,28,.42)'],
        [34, 3, 'rgba(70,47,28,.30)'],
      ]) {
        s.beginPath();
        for (let d = 0; d <= a; d += 4) {
          s[d ? 'lineTo' : 'moveTo'](d, c(d) + u + 2 * sin(d * 0.05 + u));
        }
        s.lineWidth = p;
        s.strokeStyle = f;
        s.stroke();
      }
      for (let u = 0; u < 150; u++) {
        s.fillStyle = `rgba(66,44,26,${0.1 + l() * 0.3})`;
        s.beginPath();
        s.ellipse(l() * a, 30 + l() * (r - 30), 2 + l() * 9, 1.5 + l() * 5, l() * 3, 0, 7);
        s.fill();
      }
    }));
  const i = streakTexture.clone();
  i.wrapS = RepeatWrapping;
  i.repeat.set(Math.max(0.2, e / 4.6), 1);
  i.needsUpdate = true;
  const o = new Mesh(new PlaneGeometry(e, t), toonMaterial({ map: i, transparent: true, rim: 0 }));
  o.receiveShadow = true;
  o.material.depthWrite = false;
  o.renderOrder = 1;
  if (n.ry) {
    o.rotation.y = n.ry;
  }
  return o;
}
export function mudPatch(e, t) {
  const n = canvasTexture(512, 512, (o, s, a) => {
    const r = seededRandom(31);
    o.fillStyle = 'rgba(104,72,44,.60)';
    o.fillRect(0, 0, s, a);
    for (let l = 0; l < 260; l++) {
      const c = r();
      o.fillStyle = c < 0.5 ? `rgba(78,52,30,${0.1 + r() * 0.35})` : `rgba(142,104,68,${0.1 + r() * 0.25})`;
      o.beginPath();
      o.ellipse(r() * s, r() * a, 6 + r() * 46, 4 + r() * 22, r() * 3, 0, 7);
      o.fill();
    }
  });
  const i = new Mesh(new PlaneGeometry(e, t).rotateX(-PI / 2), toonMaterial({ map: n, transparent: true, rim: 0.25 }));
  i.receiveShadow = true;
  i.material.depthWrite = false;
  i.renderOrder = 1;
  return i;
}
