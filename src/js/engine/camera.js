import { Vector3 } from 'three';
import { clamp, damp, lerp, smooth } from './geometry.js';
const vec3 = (e = 0, t = 0, n = 0) => new Vector3(e, t, n);
const sin = Math.sin;
const cos = Math.cos;
const PI = Math.PI;
const tmpA = vec3();
const tmpB = vec3();
const wrapAngle = (e) => Math.atan2(sin(e), cos(e));
const facingAngle = (e, t = 0.72) => clamp(wrapAngle(e.yawT ?? 0), -t, t);
const headPosition = (e, t) => (e.headPos ? e.headPos(t) : e.getWorldPosition(t));
const offsetAround = (e, t, n, i, o) => e.set(t.x + sin(n) * o, t.y + i * o, t.z + cos(n) * o);
export const SHOTS = {
  cu(e, t = {}) {
    const n = t.abs ?? facingAngle(e) * 0.75 + (t.ang ?? 0);
    const i = e.H ? e.H.hr / 0.232 : 0.6;
    return {
      name: 'cu',
      of: e,
      w: (t.w ?? 0.86) * i,
      h: (t.h ?? 0.72) * i,
      fov: t.fov ?? 28,
      push: t.push ?? 0.05,
      fn: (o, s, a) => {
        headPosition(e, s);
        s.y += (t.dy ?? -0.055) * i;
        s.x += cos(n) * (t.side ?? 0);
        s.z -= sin(n) * (t.side ?? 0);
        offsetAround(o, s, n, t.up ?? 0.02, a);
      },
    };
  },
  full(e, t = {}) {
    const n = t.abs ?? facingAngle(e) * 0.6 + (t.ang ?? 0);
    return {
      name: 'full',
      of: e,
      w: t.w ?? 1.2,
      h: t.h ?? (e.tall ?? 1) * 1.28,
      fov: t.fov ?? 32,
      push: t.push ?? 0.04,
      fn: (i, o, s) => {
        o.copy(e.root.position);
        o.y += t.y ?? (e.tall ?? 1) * 0.52;
        o.x += t.dx ?? 0;
        offsetAround(i, o, n, t.up ?? 0.04, s);
      },
    };
  },
  all(e, t = {}) {
    const n = t.ang ?? 0;
    const i = cos(n);
    const o = -sin(n);
    const s = () => {
      let a = 1e9;
      let r = -1e9;
      for (const l of e) {
        const c = l.root ? l.root.position : l.position;
        const h = c.x * i + c.z * o;
        a = Math.min(a, h);
        r = Math.max(r, h);
      }
      return [a, r];
    };
    return {
      name: 'all',
      w: null,
      need: () => {
        const [a, r] = s();
        return Math.min(t.max ?? 2.7, r - a + (t.pad ?? 0.74));
      },
      h: t.h ?? 1.5,
      fov: t.fov ?? 31,
      push: t.push ?? 0.04,
      fn: (a, r, l) => {
        r.set(0, 0, 0);
        let c = 0;
        for (const d of e) {
          const m = d.root ? d.root.position : d.position;
          r.add(m);
          c = Math.max(c, m.y + (d.tall ?? 0.5));
        }
        r.multiplyScalar(1 / e.length);
        const [h, u] = s();
        const p = r.x * i + r.z * o;
        const f = (h + u) / 2 - p;
        r.x += i * (f + (t.dx ?? 0));
        r.z += o * (f + (t.dx ?? 0));
        r.y = t.y ?? c * 0.56;
        offsetAround(a, r, n, t.up ?? 0.03, l);
      },
    };
  },
  ots(e, t, n = {}) {
    const i = n.side ?? 1;
    return {
      name: 'ots',
      of: e,
      w: 0,
      h: 0,
      fov: n.fov ?? 33,
      push: 0,
      fn: (o, s) => {
        headPosition(e, s);
        headPosition(t, tmpA);
        s.y -= 0.05;
        tmpB.copy(tmpA).sub(s);
        tmpB.y = 0;
        tmpB.normalize();
        o.copy(tmpA).addScaledVector(tmpB, n.back ?? 0.62);
        o.x += -tmpB.z * i * (n.off ?? 0.34);
        o.z += tmpB.x * i * (n.off ?? 0.34);
        o.y = Math.max(tmpA.y + (n.up ?? 0.1), 0.4);
      },
    };
  },
  thing(e, t = {}) {
    return {
      name: 'thing',
      w: t.w ?? 0.8,
      h: t.h ?? 0.8,
      fov: t.fov ?? 30,
      push: t.push ?? 0.05,
      fn: (n, i, o) => {
        e.getWorldPosition(i);
        i.y += t.dy ?? 0;
        i.x += t.dx ?? 0;
        offsetAround(n, i, t.ang ?? 0, t.up ?? 0.1, o);
      },
    };
  },
  free(e, t, n = 34, i = {}) {
    return {
      name: 'free',
      w: 0,
      h: 0,
      fov: n,
      push: 0,
      fn: (o, s, a, r) => {
        const l = i.to ? smooth(0, 1, clamp(r.t / (i.sec ?? 6))) : 0;
        o.set(...e);
        s.set(...t);
        if (i.to) {
          o.lerp(tmpA.set(...i.to[0]), l);
          s.lerp(tmpB.set(...i.to[1]), l);
        }
      },
    };
  },
  wide(e, t, n = {}) {
    const i = n.ang ?? 0;
    return {
      name: 'wide',
      w: n.w ?? 3,
      h: n.h ?? 2.2,
      fov: n.fov ?? 34,
      push: n.push ?? 0.05,
      fn: (o, s, a) => {
        s.set(e, n.y ?? 0.95, t);
        offsetAround(o, s, i, n.up ?? 0.05, a);
      },
    };
  },
};
export class CameraRig {
  constructor(t) {
    this.c = t;
    this.p = vec3(0, 1, 6);
    this.t3 = vec3(0, 1, 0);
    this.gp = vec3();
    this.gt = vec3();
    this.lt = vec3();
    this.fov = 34;
    this.f = 34;
    this.t = 0;
    this.goal = null;
    this.ez = null;
    this.top = 0.08;
    this.bot = 0.14;
    this.topT = 0.08;
    this.botT = 0.14;
    this.rt = 0;
    this.rtT = 0;
    this.first = true;
    this.shk = 0;
    this.rum = 0;
    this.calm = false;
    this.W = 1;
    this.H = 1;
    this.n = 0;
    this.floor = 0.22;
  }
  size(t, n) {
    this.W = t;
    this.H = n;
    this.c.aspect = t / n;
    this.first = true;
  }
  safe(t, n, i = 0) {
    this.topT = t;
    this.botT = n;
    this.rtT = i;
  }
  snap() {
    this.top = this.topT;
    this.bot = this.botT;
    this.rt = this.rtT;
  }
  aim(t, n = 0) {
    if (t) {
      this.ez = n > 0 && this.goal ? { p: this.p.clone(), t: this.t3.clone(), f: this.f, k: 0, d: n } : null;
      this.goal = t;
      this.t = 0;
      this.first = true;
    }
  }
  shake(t) {
    if (!this.calm) {
      this.shk = Math.max(this.shk, t);
    }
  }
  update(t) {
    this.t += t;
    this.n += t;
    this.top = damp(this.top, this.topT, 5, t);
    this.bot = damp(this.bot, this.botT, 5, t);
    this.rt = damp(this.rt, this.rtT, 5, t);
    const n = this.goal;
    if (!n) {
      return;
    }
    const i = n.fov;
    const o = Math.tan((i * PI) / 360);
    const s = this.c.aspect * (1 - this.rt);
    const a = Math.max(0.3, 1 - this.top - this.bot);
    const r = n.w ?? n.need();
    let l = Math.max(r / 2 / (o * s), n.h / 2 / (o * a));
    l *= 1 - (this.calm ? 0 : n.push * smooth(0, 1, clamp(this.t / 7)));
    n.fn(this.gp, this.gt, l, this);
    if (this.first) {
      this.lt.copy(this.gt);
      this.first = false;
    } else {
      const m = 1 - Math.exp(-6 * t);
      tmpA.copy(this.gt).sub(this.lt);
      this.lt.addScaledVector(tmpA, m);
      tmpA.copy(this.gt).sub(this.lt);
      this.gp.sub(tmpA);
      this.gt.copy(this.lt);
    }
    if (this.gp.y < this.floor) {
      this.gp.y = this.floor;
    }
    if (this.ez) {
      const m = this.ez;
      m.k = Math.min(1, m.k + t / m.d);
      const g = smooth(0, 1, m.k);
      this.p.lerpVectors(m.p, this.gp, g);
      this.t3.lerpVectors(m.t, this.gt, g);
      this.f = lerp(m.f, i, g);
      if (m.k >= 1) {
        this.ez = null;
      }
    } else {
      this.p.copy(this.gp);
      this.t3.copy(this.gt);
      this.f = i;
    }
    this.shk = damp(this.shk, 0, 5, t);
    const c = this.shk + (this.calm ? 0 : this.rum);
    const h = this.n;
    const u = this.calm ? 0 : 0.0016 * this.p.distanceTo(this.t3);
    const p = this.c;
    p.position.copy(this.p);
    p.position.x += u * (sin(h * 0.71) + 0.5 * sin(h * 1.63)) + c * sin(h * 61) * 0.03;
    p.position.y += u * 0.7 * (sin(h * 0.93 + 2) + 0.5 * sin(h * 1.9)) + c * sin(h * 53) * 0.03;
    p.lookAt(this.t3);
    if (c > 0.01) {
      p.rotateZ(c * 0.01 * sin(h * 37));
    }
    p.fov = this.f;
    const d =
      (0.5 -
        smooth(4.2, 8, this.p.distanceTo(this.t3)) * 0.085 * (this.bot > 0.3 ? 0.4 : 1) -
        (this.top + (1 - this.top - this.bot) / 2)) *
      this.H;
    p.setViewOffset(this.W, this.H, (this.rt / 2) * this.W, d, this.W, this.H);
    p.updateProjectionMatrix();
  }
}
