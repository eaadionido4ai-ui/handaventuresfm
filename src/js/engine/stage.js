import {
  NeutralToneMapping,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Scene,
  SpotLight,
  Vector3,
  WebGLRenderer,
} from 'three';
import { shared } from './toon.js';
import { clamp, damp } from './geometry.js';
import { uTreeBend } from './mesh-builder.js';
import { createActor, wearGear } from '../characters/cast.js';
import { Dog } from '../characters/dog.js';
import * as sets from '../world/sets.js';
import { Sky } from '../world/sky.js';
import { KiteString, LightBeam, PROPS, Ripples } from '../world/props.js';
import { CameraRig } from './camera.js';
const vec3 = (e = 0, t = 0, n = 0) => new Vector3(e, t, n);
const PI = Math.PI;
const sin = Math.sin;
const tmpA = vec3();
const tmpB = vec3();
export class Stage {
  constructor(t, n = {}) {
    this.o = n;
    const i = (this.r = new WebGLRenderer({
      canvas: t,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!n.keep,
    }));
    i.shadowMap.enabled = true;
    i.shadowMap.type = PCFSoftShadowMap;
    i.toneMapping = NeutralToneMapping;
    i.toneMappingExposure = 1.03;
    this.scene = new Scene();
    this.camera = new PerspectiveCamera(34, 1, 0.12, 220);
    this.cam = new CameraRig(this.camera);
    this.env = new Sky(this.scene, { shadow: n.shadow ?? 1024 });
    this.sets = {};
    this.people = {};
    this.props = {};
    this.W = null;
    this.look = 'ate';
    const o = (this.spot = new SpotLight('#fff0c0', 0, 9, 0.42, 0.55, 1.1));
    this.spotT = new Object3D();
    o.target = this.spotT;
    this.scene.add(o, this.spotT);
    this.beam = new LightBeam();
    this.leaves = new KiteString();
    this.rings = new Ripples();
    this.scene.add(this.beam.o, this.leaves.o, this.rings.o);
    this.holds = [];
    this.free = {};
    this.ts = this.tsT = 1;
    this.t = 0;
    this.focus = vec3();
    this.stepT = {};
    this.water = null;
    this.gust = 0;
    this.pr = Math.min(window.devicePixelRatio || 1, n.maxPR ?? 2);
    this.slow = 0;
    this.light = {};
    this.size();
    this.calm(false);
  }
  calm(t) {
    this.cam.calm = t;
    this.env.calm = t;
  }
  place(t) {
    if (!this.sets[t]) {
      this.sets[t] = sets[t](this.scene);
      this.sets[t].name = t;
    }
    for (const n in this.sets) {
      this.sets[n].g.visible = n === t;
    }
    this.W = this.sets[t];
    this.W.reset?.();
    return this.W;
  }
  who(t) {
    if (t === 'you') {
      t = this.look === 'kuya' ? 'kuyaYou' : 'ate';
    }
    if (!this.people[t]) {
      const n = t === 'dog' || t === 'bantay' ? new Dog() : createActor(t.replace(/\d$/, ''));
      n.id = t;
      this.people[t] = n;
      n.root.visible = false;
      n.place(-90, 0, 0);
      this.scene.add(n.root);
      const i = Object.values(this.people);
      for (const o of i) {
        o.mates = i;
      }
    }
    return this.people[t];
  }
  get cast() {
    return Object.values(this.people).filter((t) => t.root.visible);
  }
  thing(t) {
    if (!this.props[t]) {
      const n = PROPS[t.split('#')[0]]();
      n.visible = false;
      this.scene.add(n);
      this.props[t] = n;
    }
    return this.props[t];
  }
  set(t, n, i, o, s = 0, a = 0, r = 0) {
    const l = this.thing(t);
    this.drop(t);
    l.visible = true;
    l.position.set(this.W.x + n, i, o);
    l.rotation.set(a, s, r);
    l.scale.setScalar(1);
    return l;
  }
  hide(t) {
    this.drop(t);
    if (this.props[t]) {
      this.props[t].visible = false;
    }
  }
  hold(t, n, i = {}) {
    this.drop(n);
    const o = this.thing(n);
    const s = t.H;
    const a = o.visible ? o.position.clone() : null;
    o.visible = true;
    const r = 'p:' + n;
    const l = (u, p) => {
      const f = u === 'R' ? 'holdR' : 'holdL';
      t[f] = { tag: r, ...p };
    };
    const c = i.y ?? (i.both ? s.shY - s.al * 1.05 : s.shY - s.al * 1.25);
    const h = i.z ?? (i.both ? s.al * 1.35 + 0.02 : s.al * 1.1);
    if (i.both) {
      const u = i.gap ?? 0.12;
      l('R', { x: -u, y: c, z: h });
      l('L', { x: u, y: c, z: h });
    } else {
      const u = i.hand ?? 'R';
      const p = u === 'R' ? -1 : 1;
      l(u, { x: i.x ?? p * (s.sw + 0.04), y: c, z: h });
    }
    this.holds.push({ id: n, c: t, p: o, o: i, tag: r, t: 0, from: a });
    return o;
  }
  drop(t) {
    this.holds = this.holds.filter((n) => {
      if (n.id !== t) {
        return true;
      }
      for (const i of ['holdR', 'holdL']) {
        if (n.c[i]?.tag === n.tag) {
          n.c[i] = null;
        }
      }
      return false;
    });
  }
  carry(t) {
    for (const n of this.holds) {
      const { c: i, p: o, o: s } = n;
      n.t += t;
      if (s.both) {
        i.handPos('R', tmpA);
        i.handPos('L', tmpB);
        tmpA.add(tmpB).multiplyScalar(0.5);
      } else {
        i.handPos(s.hand ?? 'R', tmpA);
      }
      const a = s.off ?? [0, 0, 0];
      const r = i.yaw;
      const l = sin(r);
      const c = Math.cos(r);
      tmpB.set(tmpA.x + a[0] * c + a[2] * l, tmpA.y + a[1], tmpA.z - a[0] * l + a[2] * c);
      const h = n.from ? clamp(n.t / 0.32) : 1;
      if (h < 1) {
        const u = h * h * (3 - 2 * h);
        o.position.lerpVectors(n.from, tmpB, u);
        o.position.y += 0.06 * sin(u * PI);
      } else {
        o.position.copy(tmpB);
      }
      o.rotation.set(s.rx ?? 0, r + (s.ry ?? 0), s.rz ?? 0, 'YXZ');
    }
  }
  clear() {
    for (const t in this.people) {
      const n = this.people[t];
      n.root.visible = false;
      n.place(-90, 0, 0);
      n.look = null;
      if (n.H) {
        if (n.gear) {
          wearGear(n);
        }
        n.holdR = n.holdL = null;
        n.limp = n.tired = 0;
        n.low(null);
        n.face.set('neutral');
        n.face.tearT = n.face.tear = 0;
        n.face.hush();
      } else {
        n.sitT = n.sit = n.lowT = n.low = 0;
        n.wag = 1;
      }
    }
    this.holds = [];
    for (const t in this.props) {
      const n = this.props[t];
      n.visible = false;
      n.userData.lit?.(false);
      n.userData.on = false;
      n.userData.openT = n.userData.open = 0;
    }
    this.free = {};
    this.ts = this.tsT = 1;
    this.light = {};
    this.spot.intensity = 0;
    this.beam.set(0);
    this.env.lampA.intensity = this.env.lampB.intensity = 0;
    this.leaves.kT = this.leaves.k = 0;
    this.water = null;
    this.gust = 0;
    this.cam.rum = 0;
    this.cam.floor = 0.22;
    shared.power.value = 1;
  }
  size() {
    const t = innerWidth;
    const n = innerHeight;
    this.r.setPixelRatio(this.pr);
    this.r.setSize(t, n, false);
    this.cam.size(t, n);
  }
  head(t) {
    if (t.headPos) {
      t.headPos(tmpA);
    } else {
      t.getWorldPosition(tmpA);
      tmpA.y += 0.2;
    }
    tmpA.project(this.camera);
    return [tmpA.x * 0.5 + 0.5, 0.5 - tmpA.y * 0.5, tmpA.z < 1];
  }
  update(t) {
    this.ts = damp(this.ts, this.tsT, 9, t);
    const n = t * this.ts;
    shared.time.value += n;
    this.t += n;
    const i = this.t;
    shared.cam.value.copy(this.camera.position);
    for (const r in this.people) {
      const l = this.people[r];
      if (l.root.visible) {
        l.update(n);
      }
    }
    this.carry(n);
    for (const r in this.props) {
      const l = this.props[r];
      if (l.visible) {
        l.userData.tick?.(n, i);
      }
    }
    this.W?.update?.(n, i, this);
    for (const r in this.free) {
      this.free[r]?.(n);
    }
    const o = shared.wind.value;
    uTreeBend.value = damp(
      uTreeBend.value,
      o * 0.17 * (0.78 + 0.22 * sin(i * 0.9) + 0.16 * sin(i * 2.3 + 1)) + this.gust,
      3,
      n,
    );
    const s = this.env;
    const a = this.light;
    for (const [r, l] of [
      ['a', s.lampA],
      ['b', s.lampB],
    ]) {
      const c = a[r];
      if (c) {
        if (c.follow) {
          c.follow(tmpA);
          l.position.copy(tmpA);
        } else {
          l.position.set(...c.p);
        }
        l.color.set(c.c ?? '#ffcf8a');
        l.distance = c.d ?? 7;
        l.intensity = damp(
          l.intensity,
          c.i * (c.flick ? 0.86 + 0.14 * sin(i * 11) * sin(i * 5.3) + 0.06 * sin(i * 23) : 1),
          9,
          n,
        );
      } else {
        l.intensity = damp(l.intensity, 0, 12, n);
      }
    }
    if (a.torch) {
      const r = a.torch;
      const l = this.thing(r.id);
      l.getWorldPosition(tmpA);
      r.at(tmpB);
      if (!r.still) {
        l.lookAt(tmpB);
        tmpA.lerp(tmpB, 0.1 / Math.max(0.3, tmpA.distanceTo(tmpB)));
      }
      this.spot.position.copy(tmpA);
      this.spotT.position.copy(tmpB);
      this.spot.intensity = damp(this.spot.intensity, r.i ?? 16, 9, n);
      this.beam.o.position.copy(tmpA);
      this.beam.o.lookAt(tmpB);
      this.beam.set(damp(this.beam.m.uniforms.k.value, 1, 8, n));
    } else {
      this.spot.intensity = damp(this.spot.intensity, 0, 14, n);
      if (this.beam.o.visible) {
        this.beam.set(damp(this.beam.m.uniforms.k.value, 0, 12, n));
      }
    }
    for (const r of this.cast) {
      if (r.H && r.walkW > 0.6) {
        const l = Math.floor(r.phase);
        if (this.stepT[r.name] !== l) {
          this.stepT[r.name] = l;
          this.onStep?.(r);
          if (this.water != null && r.pos.y < this.water) {
            this.rings.add(r.pos.x, this.water + 0.012, r.pos.z, 0.34);
          }
        }
      }
    }
    this.rings.update(t);
    this.cam.update(t);
    this.focus.copy(this.cam.t3);
    this.leaves.update(n, i, this.focus);
    s.update(n, this.focus);
  }
  render() {
    this.r.render(this.scene, this.camera);
  }
  tune(t) {
    this.slow = this.slow * 0.97 + t * 0.03;
    if (this.slow > 26 && this.t - (this.tuned ?? -9) > 2.5) {
      if (this.pr > 1) {
        this.pr = Math.max(1, this.pr - 0.25);
        this.size();
      } else if (this.env.sun.castShadow && this.slow > 34) {
        this.env.sun.castShadow = false;
      } else {
        return;
      }
      this.tuned = this.t;
      this.slow = 18;
    }
  }
}
