import { Vector3 } from 'three';
import { wearGear } from '../characters/cast.js';
import { SHOTS } from './camera.js';
import { CHARACTER_NAMES } from '../ui/portraits.js';
import { changeBond } from '../story/run.js';
export const CUT = { cut: true };
const vec3 = (e = 0, t = 0, n = 0) => new Vector3(e, t, n);
const sin = Math.sin;
const cos = Math.cos;
const PI = Math.PI;
const pickRandom = (e) => e[Math.floor(Math.random() * e.length)];
const wrapAngle = (e) => Math.atan2(sin(e), cos(e));
const clamp = (e, t, n) => Math.min(n, Math.max(t, e));
const RESTING_MOODS = {
  calm: ['neutral'],
  happy: ['happy', 'grin'],
  worried: ['worried'],
  shock: ['surprised', 'afraid'],
};
const BURST_SOUNDS = {
  'WHOOSH!': ['whoosh2', 0.5],
  'CRACK!': ['crack', 0.7],
  'CLICK!': ['click', 0],
  'BANG!': ['bang', 1.6],
  'BZZT!': ['buzz', 0],
  'OUCH!': ['ouch', 0.3],
  'WEE-OO!': ['siren', 0],
  'BEEP BEEP!': ['honk', 0],
  'SPLASH!': ['splash2', 0.3],
  'RUMBLE!': ['rumble', 1.4],
  'THUD!': ['thud', 1],
  'CRASH!': ['crash', 1],
  'BEEP! BEEP!': ['alarm', 0],
  'COUGH! COUGH!': ['cough', 0],
  'BZZ BZZ': ['vibe', 0],
  'KNOCK! KNOCK!': ['knock', 0.2],
};
export class Director {
  constructor(t, n, i, o) {
    this.s = t;
    this.ui = n;
    this.a = i;
    this.run = o;
    this.q = [];
    this.dead = false;
    this.fast = false;
    this.eye = { position: t.camera.position };
    this.last = null;
    this.prev = null;
    this.cuts = 0;
    this.seen = 0;
  }
  sub(t) {
    return String(t)
      .replace(/\{sib\}/g, this.run.hero === 'kuya' ? 'Kuya' : 'Ate')
      .replace(/\{name\}/g, this.run.name);
  }
  kill() {
    this.dead = true;
    for (const t of this.q.splice(0)) {
      t.rej(CUT);
    }
  }
  skip() {
    if (!this.dead) {
      this.fast = true;
      for (const t of this.q.splice(0)) {
        t.res();
      }
      for (const t of this.s.cast) {
        if (t.path) {
          const n = t.path;
          t.pos.x = n.x;
          t.pos.z = n.z;
          t.path = null;
        }
      }
      this.ui.hush();
    }
  }
  ok() {
    if (this.dead) {
      throw CUT;
    }
  }
  tap() {
    const t = this.q.find((n) => n.tap && n.age > 0.25);
    return t ? (this.q.splice(this.q.indexOf(t), 1), t.res(), true) : false;
  }
  update(t) {
    if (!this.dead) {
      for (let n = this.q.length - 1; n >= 0; n--) {
        const i = this.q[n];
        if (i) {
          i.age += t;
          if (i.f ? i.f() || i.age > i.t : i.age >= i.t) {
            this.q.splice(n, 1);
            i.res();
          }
        }
      }
    }
  }
  hold(t, n = {}) {
    return this.dead
      ? this.mute(Promise.reject(CUT))
      : this.fast
        ? Promise.resolve()
        : this.mute(new Promise((i, o) => this.q.push({ t, age: 0, res: i, rej: o, ...n })));
  }
  mute(t) {
    t.catch(() => {});
    return t;
  }
  wait(t) {
    return this.hold(t);
  }
  until(t, n = 12) {
    return this.hold(n, { f: t });
  }
  all(...t) {
    return this.mute(Promise.all(t));
  }
  get X() {
    return this.s.W.x;
  }
  A(t) {
    return typeof t === 'string' ? this.s.who(t) : t;
  }
  V(t, n, i) {
    return vec3(this.X + t, n, i);
  }
  cam(t, n = 0) {
    this.ok();
    if (t) {
      this.s.cam.aim(t, this.fast ? 0 : n);
      this.seen = 0;
    }
  }
  cu(t, n) {
    const i = this.A(t);
    return SHOTS.cu(i, { ...n, abs: n?.abs ?? this.clear(i, n?.ang ?? 0) });
  }
  full(t, n) {
    return SHOTS.full(this.A(t), n);
  }
  two(t, n, i) {
    return SHOTS.all([this.A(t), this.A(n)], i);
  }
  group(t, n) {
    return SHOTS.all(
      t.map((i) => this.A(i)),
      n,
    );
  }
  ots(t, n, i) {
    return SHOTS.ots(this.A(t), this.A(n), i);
  }
  on3(t, n) {
    return SHOTS.thing(typeof t === 'string' ? this.s.thing(t) : t, n);
  }
  free(t, n, i, o = {}) {
    const s = (a) => [this.X + a[0], a[1], a[2]];
    return SHOTS.free(s(t), s(n), i, o.to ? { ...o, to: o.to.map(s) } : o);
  }
  wide(t, n, i) {
    return SHOTS.wide(this.X + t, n, i);
  }
  clear(t, n) {
    const i = clamp(wrapAngle(t.yawT ?? 0), -0.72, 0.72) * 0.75 + n;
    const o = t.headPos(vec3());
    const s = this.s.cast.filter((a) => a !== t && a.headPos);
    for (const a of [0, 0.28, -0.28, 0.55, -0.55, 0.85, -0.85]) {
      const r = clamp(i + a, -1.05, 1.05);
      const l = sin(r);
      const c = cos(r);
      if (
        !s.some((h) => {
          const u = h.headPos(vec3());
          const p = u.x - o.x;
          const f = u.z - o.z;
          return p * l + f * c > 0.12 && Math.abs(p * c - f * l) < 0.3 && u.y > o.y - 0.42;
        })
      ) {
        return r;
      }
    }
    return i;
  }
  sfx(t, n) {
    if (!this.fast) {
      this.a.sfx(t, n);
    }
  }
  music(t) {
    this.a.setMood(t);
  }
  sky(t, n = 0, i = null) {
    this.s.env.set(t, this.fast ? 0 : n, i, this.s.W);
    this.a.setAmb(t, !!i);
  }
  shake(t) {
    if (!this.fast) {
      this.s.cam.shake(t);
    }
  }
  on(t) {
    const n = [];
    for (const i in t) {
      const [o, s, a, r = {}] = t[i];
      const l = this.A(i);
      l.root.visible = true;
      l.place(this.X + o, s, 0, r.y ?? 0);
      if (r.low) {
        l.low(...[].concat(r.low), true);
      }
      if (r.mood) {
        this.mood(i, r.mood);
      }
      n.push([l, a, r]);
    }
    for (const [i, o, s] of n) {
      if (o != null) {
        this.face(i, o, s.open);
        i.yaw = i.yawT;
        i.root.rotation.y = i.yaw;
      }
    }
  }
  jump(t, n, i, o) {
    for (const s of this.s.cast) {
      this.off(s.id);
    }
    for (const s in this.s.props) {
      this.s.hide(s);
    }
    this.s.light = {};
    this.s.free = {};
    this.s.gust = 0;
    this.ui.quiet();
    this.a.bed();
    this.s.water = null;
    this.s.place(t);
    this.sky(n, 0, i);
    this.on(o ?? {});
    this.last = null;
    this.prev = null;
  }
  wear(t, n) {
    for (const i of [].concat(t)) {
      wearGear(this.A(i), n);
    }
  }
  flood(t, n = 0) {
    const i = this.s.W.flood?.set(t, n);
    this.s.water = i;
    this.a.bed({ water: [0, 0.4, 0.8, 1.2][t] });
  }
  blaze(t, n) {
    this.s.W.blaze(t, n);
    this.a.bed({ fire: t });
  }
  off(...t) {
    for (const n of t) {
      const i = this.A(n);
      i.root.visible = false;
      i.place(-90, 0, 0);
    }
  }
  face(t, n, i = 1) {
    const o = this.A(t);
    if (typeof n === 'number') {
      o.yawT = n;
    } else {
      const s = n?.isVector3 ? n : this.A(n).root.position;
      let a = Math.atan2(s.x - o.pos.x, s.z - o.pos.z);
      if (i !== false) {
        a = clamp(a, -i, i);
      }
      o.yawT = a;
    }
    if (this.fast) {
      o.yaw = o.yawT;
    }
  }
  look(t, n) {
    this.A(t).lookAt(n === 'cam' ? this.eye : n == null ? null : typeof n === 'string' ? this.A(n) : n);
  }
  eyes(t, ...n) {
    for (const i of n.length ? n.map((o) => this.A(o)) : this.s.cast) {
      const o = typeof t === 'string' ? this.A(t) : t;
      if (i !== o) {
        i.lookAt(o);
      }
    }
  }
  mood(t, n) {
    this.A(t)?.face?.set?.(n);
  }
  act(t, n, i = {}) {
    const o = this.A(t);
    if (!o) {
      return Promise.resolve();
    }
    if (!o.H) {
      if (n === 'bark') {
        o.bark(i.n ?? 2);
        this.sfx('bark');
      }
      if (n === 'sit') {
        o.sitT = 1;
      }
      if (n === 'up') {
        o.sitT = 0;
      }
      if (n === 'low') {
        o.lowT = i.k ?? 1;
      }
      return this.hold(0.6);
    }
    if (typeof i.with === 'string') {
      i = { ...i, with: this.A(i.with) };
    }
    if (Array.isArray(i.at)) {
      i = { ...i, at: this.V(...i.at) };
    }
    if (this.fast && !i.hold) {
      return Promise.resolve();
    }
    const s = o.act(n, i);
    return this.hold(i.hold ? 0.3 : s);
  }
  rest(t, n) {
    this.A(t).release(n);
  }
  pose(t, n, i) {
    this.A(t).low(n, i, this.fast);
    return this.hold(0.5);
  }
  to(t, n, i, o = {}) {
    const s = this.A(t);
    this.ok();
    s.root.visible = true;
    const a = () => {
      if (o.face != null) {
        this.face(s, o.face, o.open);
      }
    };
    return this.fast
      ? ((s.pos.x = this.X + n), (s.pos.z = i), (s.path = null), a(), (s.yaw = s.yawT), Promise.resolve())
      : (s.go(this.X + n, i, o.v),
        this.mute(
          this.until(() => !s.moving, 30).then(() => {
            if (!this.dead) {
              a();
            }
          }),
        ));
  }
  each(t, n) {
    if (this.fast) {
      n(1);
      return Promise.resolve();
    }
    let i = 0;
    const o = 'e' + Math.random();
    return this.mute(
      new Promise((s, a) => {
        this.s.free[o] = (r) => {
          if (this.dead) {
            delete this.s.free[o];
            a(CUT);
            return;
          }
          i += r;
          const l = this.fast ? 1 : Math.min(1, i / t);
          n(l, r);
          if (l >= 1) {
            delete this.s.free[o];
            s();
          }
        };
      }),
    );
  }
  put(t, n, i, o, s, a, r) {
    return this.s.set(t, n, i, o, s, a, r);
  }
  give(t, n, i) {
    const o = this.s.hold(this.A(n), t, i);
    if (this.fast) {
      this.s.holds.at(-1).t = 9;
    }
    return o;
  }
  hide(...t) {
    for (const n of t) {
      this.s.hide(n);
    }
  }
  toss(t, n, i, o = {}) {
    const s = this.s.thing(t);
    this.s.drop(t);
    s.visible = true;
    const a = s.position.clone();
    const r = this.V(...n);
    const l = s.rotation.clone();
    return this.each(i, (c) => {
      s.position.lerpVectors(a, r, c);
      s.position.y += (o.arc ?? 0.4) * 4 * c * (1 - c);
      if (o.spin) {
        s.rotation.set(l.x + o.spin[0] * c, l.y + o.spin[1] * c, l.z + o.spin[2] * c);
      }
    });
  }
  torch(t, n) {
    this.s.light.torch = { id: t, at: (i) => i.copy(typeof n === 'function' ? n() : this.V(...n)) };
    this.s.thing(t).userData.lit?.(true);
  }
  glow(t, n) {
    if (n?.on) {
      const i = this.A(n.on);
      const o = n.y ?? 0;
      n.follow = (s) => {
        i.handPos(n.hand ?? 'R', s);
        s.y += 0.1 + o;
        s.x += sin(i.yaw) * 0.16;
        s.z += cos(i.yaw) * 0.16 + 0.1;
      };
    } else {
      if (n?.p) {
        n.p = [this.X + n.p[0], n.p[1], n.p[2]];
      }
    }
    this.s.light[t] = n;
  }
  arms(t, n) {
    const i = this.A(t);
    const o = this.A(n);
    i.holdR = { tag: 'arm', x: -0.13, y: i.H.shY - 0.26, z: 0.3 };
    i.holdL = { tag: 'arm', x: 0.13, y: i.H.shY - 0.18, z: 0.3 };
    o.acts.length = 0;
    this.s.free.arms = () => {
      o.path = null;
      o.yaw = o.yawT = i.yaw + PI + 0.5;
      o.pos.set(
        i.pos.x + sin(i.yaw) * 0.27,
        i.pos.y + 0.4 + 0.02 * Math.abs(sin(i.phase * PI)) * i.walkW,
        i.pos.z + cos(i.yaw) * 0.27,
      );
    };
    o.act('hug', { with: i, hold: true, hy: 0.92, lean: 0.1, side: 0.35 });
  }
  armsEnd(t, n) {
    delete this.s.free.arms;
    const i = this.A(t);
    const o = this.A(n);
    i.holdR = i.holdL = null;
    o.release();
    o.pos.y = 0;
  }
  hands(t, n) {
    const i = this.A(t);
    const o = this.A(n);
    if (!n) {
      return;
    }
    const s = (r) => {
      r.copy(i.pos).add(o.pos).multiplyScalar(0.5);
      r.y = Math.min(i.H.shY, o.H.shY) * 0.8;
      return r;
    };
    const a = i.pos.x < o.pos.x;
    i[a ? 'holdL' : 'holdR'] = { tag: 'hh', world: s };
    o[a ? 'holdR' : 'holdL'] = { tag: 'hh', world: s };
  }
  handsEnd() {
    for (const t of this.s.cast) {
      if (t.H) {
        for (const n of ['holdR', 'holdL']) {
          if (t[n]?.tag === 'hh') {
            t[n] = null;
          }
        }
      }
    }
  }
  async scene(t, n = []) {
    for (let i = 0; i < t.length; i++) {
      const o = t[i];
      if (o) {
        await this.perform(o, n[i]);
      }
      this.ok();
    }
  }
  async perform(t, n) {
    this.ok();
    if (typeof n === 'function') {
      let i = false;
      await n(
        this,
        (o) => {
          i = true;
          return this.say(t, o);
        },
        this.run,
        t,
      );
      if (!i) {
        await this.say(t);
      }
    } else {
      await this.say(t, n);
    }
  }
  say(t, n = {}) {
    return this.mute(this.line(t, n));
  }
  async line(t, n) {
    this.ok();
    const i =
      typeof t === 'string'
        ? 'narr'
        : t.sfx
          ? 'sfx'
          : t.think
            ? 'think'
            : t.via === 'text'
              ? 'sms'
              : t.whisper
                ? 'whisper'
                : t.who === 'radio' || t.who === 'pa'
                  ? 'radio'
                  : 'say';
    if (i === 'sfx') {
      const p = BURST_SOUNDS[t.sfx] ?? ['pop', 0];
      if (n.shot) {
        this.cam(n.shot, n.ease ?? 0);
      }
      if (!this.fast) {
        if (n.sound !== null) {
          this.sfx(n.sound ?? p[0]);
        }
        this.shake(n.shake ?? p[1]);
        this.ui.burst(t.sfx, n);
        if (p[1] > 0.6) {
          this.ui.buzz(p[1] * 60);
        }
      }
      await this.wait(n.sec ?? 1.25);
      return;
    }
    const o = this.sub(t.think ?? t.say ?? t);
    const s = t.who;
    const a = s && s !== 'radio' && s !== 'pa' && s !== 'door' ? this.A(s) : null;
    const r = a?.root.visible && i !== 'sms' ? a : null;
    if (r) {
      const p = n.to
        ? this.A(n.to)
        : this.last && this.last !== r && this.last.root.visible
          ? this.last
          : this.nearest(r);
      if (n.look !== undefined) {
        this.look(r, n.look);
      } else if (p && i !== 'think') {
        r.lookAt(p);
      }
      for (const f of this.s.cast) {
        if (f !== r && !f.busy) {
          f.lookAt(r);
        }
      }
    }
    if (n.shot !== undefined) {
      this.cam(n.shot, n.ease ?? 0);
    } else {
      this.cam(this.auto(r, t, i));
    }
    this.seen++;
    if (r) {
      this.mood(r, n.mood ?? pickRandom(RESTING_MOODS[t.mood ?? 'calm']));
    }
    if (this.fast) {
      if (r) {
        this.last = r;
        if (s !== 'you' && !this.run.met.includes(s)) {
          this.run.met.push(s);
        }
      }
      return;
    }
    this.ui.balloon({
      kind: i,
      who: s,
      text: o,
      name: i === 'narr' ? '' : this.label(t, i),
      of: r ?? (s === 'radio' && this.s.props.radio?.visible ? this.s.props.radio : null),
    });
    const l = o.length;
    const c = i === 'narr' && !this.ui.set.tts ? null : this.ui.voice?.(i === 'narr' ? 'n' : s, o);
    const h = Math.min(8, 0.35 + l * 0.054);
    if (s === 'radio' && this.s.props.radio) {
      this.s.props.radio.userData.on = true;
    }
    if (i !== 'think' && i !== 'narr' && i !== 'sms' && !c) {
      this.a.voice(r?.id ?? s, o, h, i === 'whisper');
    }
    if (r && i !== 'think') {
      r.face.speak(o, h);
      if (n.act !== null) {
        this.gesture(r, t, o, n);
      }
    } else if (r && i === 'think') {
      if (n.act !== null && !r.acts.length) {
        r.act(n.act ?? (t.mood === 'shock' ? 'cheeks' : 'think'));
      }
    } else if (n.act && n.of) {
      this.act(n.of, n.act, n.ao);
    }
    const u = this.ui.readTime(o);
    if (c) {
      await Promise.race([this.hold(60, { tap: true }), this.mute(c.then(() => this.hold(0.3)))]);
    } else {
      await this.hold(u, { tap: true });
    }
    this.ok();
    if (c) {
      this.ui.hushVoice?.();
    }
    if (s === 'radio' && this.s.props.radio) {
      this.s.props.radio.userData.on = false;
    }
    if (r) {
      this.last = r;
      if (s !== 'you' && !this.run.met.includes(s)) {
        this.run.met.push(s);
      }
    }
    if (n.after) {
      await this.wait(n.after);
    }
  }
  label(t, n) {
    const i = t.who === 'you' ? this.run.name : (CHARACTER_NAMES[t.who] ?? '');
    return n === 'think'
      ? i + ' thinks'
      : t.who === 'radio'
        ? (this.ui.story?.radioLabel ?? 'Radio')
        : t.who === 'pa'
          ? 'Principal, on the speaker'
          : n === 'sms'
            ? 'Text from ' + i
            : n === 'whisper'
              ? i + ', whispering'
              : i;
  }
  nearest(t) {
    let n = null;
    let i = 9;
    for (const o of this.s.cast) {
      if (o !== t && o.H) {
        const s = Math.hypot(o.pos.x - t.pos.x, o.pos.z - t.pos.z);
        if (s < i) {
          i = s;
          n = o;
        }
      }
    }
    return n;
  }
  auto(t, n, i) {
    if (!t) {
      return i === 'narr' && this.s.cam.goal?.name === 'cu' ? SHOTS.all(this.near(this.s.cam.goal.of)) : null;
    }
    const o = this.s.cam.goal;
    if (n.mood === 'shock') {
      return this.cu(t, { push: 0.14 });
    }
    if (o?.name === 'cu' && o.of === t) {
      return null;
    }
    if (this.prev !== t) {
      this.cuts++;
    }
    this.prev = t;
    const s = this.last && this.last !== t && this.last.root.visible ? this.last : this.nearest(t);
    return s && this.cuts % 3 === 1 && Math.hypot(s.pos.x - t.pos.x, s.pos.z - t.pos.z) < 1.7
      ? SHOTS.all([t, s])
      : this.cu(t);
  }
  near(t) {
    return this.s.cast.filter((n) => n.H && Math.hypot(n.pos.x - t.pos.x, n.pos.z - t.pos.z) < 1.5).slice(0, 4);
  }
  gesture(t, n, i, o) {
    if (o.act) {
      this.act(t, o.act, o.ao ?? {});
      return;
    }
    if (t.acts.length || t.lowK.crawl > 0.3 || t.lowK.duck > 0.3) {
      return;
    }
    const s = !t.holdR;
    const a = !t.holdL;
    if (!s || !a) {
      t.act(s ? 'talkR' : a ? 'talkL' : 'nod');
      return;
    }
    const r =
      n.mood === 'shock'
        ? ['open', 'talkB', 'cheeks']
        : n.mood === 'worried'
          ? ['heart', 'talkR', 'talkB']
          : /\?$/.test(i)
            ? ['shrug', 'talkB', 'talkL']
            : n.mood === 'happy'
              ? ['talkB', 'clap', 'nod', 'yay']
              : ['talkB', 'talkL', 'talkR', 'nod'];
    t.act(pickRandom(r));
  }
  bond(t) {
    for (const n in t ?? {}) {
      changeBond(this.run, n, t[n]);
    }
  }
}
