import { PI, celebrate, putRadio, sin, talkTo } from './helpers.js';
const ARM_PITCH = -PI / 2 + 0.22;
const ON_CHAIR = ['sit', { h: 0.37 }];
const DUCK_AND_HOLD = ['duck', { deep: true, grip: true }];
const DUCK = ['duck', {}];
const setShaking = (director, t) => {
  const n = director.s.W;
  if (n.shake != null) {
    n.shake = t;
  }
  director.s.cam.rum = 0.42 * t;
  if (!t) {
    delete director.s.free.rumble;
    return;
  }
  let i = 2.6;
  director.s.free.rumble = (o) => {
    i -= o;
    if (i < 0) {
      i = 2.8;
      director.sfx('rumble', 0.7);
    }
  };
};
const classScene = (director, t = 'day') => {
  const n = director.s.place('classroom');
  director.sky('sunny', 0, t);
  return n;
};
const standUp = (director, ...t) => {
  for (const n of t) {
    director.A(n).low(null);
  }
};
const dropBox = (director) => {
  const t = director.s.W;
  const n = t.box;
  const i = n.position.clone();
  const o = [2.5, 0.02, -1.16];
  return director
    .each(0.62, (s) => {
      n.position.set(i.x + (o[0] - i.x) * s, i.y + (o[1] - i.y) * s * s, i.z + (o[2] - i.z) * s);
      n.rotation.set(1.1 * sin(s * PI), 0.08 + 0.47 * s, 0.5 * sin(s * PI));
    })
    .then(() => t.boxAt('fallen'));
};
export const quakeFilm = {
  cover(director) {
    const t = classScene(director);
    t.kids('chair');
    director.on({
      you: [-0.18, 1.32, 0.15, { mood: 'sure' }],
      tonton: [0.56, 1.22, -0.2, { mood: 'worried' }],
      teacher: [-0.92, 0.72, 0.4, { mood: 'worried' }],
      migo: [0.2, 1.62, -0.1, { mood: 'worried' }],
    });
    t.shake = t.swing = 0.5;
    const n = director.V(0.3, 2.8, 0);
    for (const i of ['tonton', 'teacher', 'migo']) {
      director.look(i, n);
    }
    director.look('you', 'cam');
    director.cam(director.wide(-0.1, 1.2, { w: 2.6, h: 1.75, y: 0.82, push: 0.03 }));
  },
  scenes: {
    q_class: {
      near: 'teacher',
      set(director) {
        const t = classScene(director);
        director.music('play');
        t.kids('chair');
        director.on({
          you: [0.54, 0.42, ARM_PITCH, { low: ON_CHAIR }],
          tonton: [1.7, 0.42, ARM_PITCH, { low: ON_CHAIR }],
          teacher: [-1.55, -0.5, 0.9],
        });
        director.look('you', 'teacher');
        director.look('tonton', 'teacher');
        director.cam(
          director.free([0.9, 1.75, 8.2], [0.75, 1.3, -0.8], 40, {
            to: [
              [0.6, 1.4, 6.2],
              [0.72, 1.02, -0.4],
            ],
            sec: 6,
          }),
        );
      },
      cues: [
        { shot: null },
        async (e, t) => {
          await t({ shot: e.full('teacher', { w: 1.7, h: 1.9, abs: 0.15 }), act: 'open' });
        },
        async (director, t) => {
          const n = t({ shot: director.cu('you', { abs: -0.35, w: 1 }), act: 'think' });
          await director.wait(1.2);
          director.look('you', director.V(-1.47, 2.36, -2.5));
          director.cam(director.free([-0.7, 1.75, 1], [-1.4, 2.3, -2.5], 34), 0.5);
          await director.wait(1.5);
          director.look('you', director.V(3.1, 0.9, -0.9));
          director.cam(director.free([2.35, 1.45, 1.5], [3.02, 0.82, -1], 38), 0.6);
          await director.wait(1.6);
          director.look('you', director.V(2.6, 2, -2.2));
          director.cam(director.free([1.5, 1.45, 1.6], [2.58, 1.92, -2.2], 34), 0.7);
          await n;
          await director.wait(0.7);
        },
      ],
      hold(director) {
        director.look('you', 'teacher');
        director.cam(director.group(['you', 'tonton'], { pad: 0.8, h: 1.5, y: 0.78, up: 0.05, ang: -0.12 }), 0.6);
      },
      ways: [
        {
          like: /box|kahon|cabinet|heavy|mabigat|point|turo|top|high|taas|fall/,
          bond: { teacher: 1 },
          you: async (director, t) => {
            standUp(director, 'you');
            director.A('you').pos.set(director.X + 0.52, 0, 0.92);
            director.face('you', 0.5);
            director.look('you', director.V(2.6, 2, -2.2));
            await t({
              shot: director.free([0.05, 1.15, 4.3], [1.05, 1.12, -0.4], 38),
              act: 'point',
              ao: { at: [2.6, 2.1, -2.2] },
            });
          },
          cues: [
            async (director, t) => {
              director.look('teacher', 'you');
              director.look('you', 'teacher');
              await t({ shot: director.full('teacher', { w: 1.5, h: 1.8, abs: 0.15 }), act: 'clap' });
            },
            async (director, t) => {
              const n = director.s.W;
              director.A('teacher').pos.set(director.X + 2.3, 0, -0.55);
              director.to('teacher', 2.22, -1.5, { v: 1.5, face: 2.7, open: false });
              director.cam(director.free([2.75, 1.45, 2.3], [2.35, 1.1, -1.9], 38));
              director.look('you', director.V(2.5, 1.2, -2));
              const o = t({ shot: null });
              await director.wait(0.8);
              director.act('teacher', 'reach', {
                at: [2.42, 1.95, -2],
                both: true,
                at2: director.V(2.72, 1.95, -2),
                dur: 2,
              });
              await director.wait(0.5);
              const s = n.box;
              const a = s.position.clone();
              director.sfx('pick');
              await director.each(0.9, (l) => {
                const c = l * l * (3 - 2 * l);
                s.position.set(a.x - 0.1 * c, a.y - 0.95 * c, a.z + 0.34 * c);
              });
              director.act('teacher', 'pick', { dur: 1.6 });
              const r = s.position.clone();
              await director.each(0.8, (l) => {
                const c = l * l;
                s.position.set(r.x + (2.62 - r.x) * c, r.y * (1 - c), r.z + (-1.64 - r.z) * c);
              });
              n.boxAt('floor');
              director.sfx('tap');
              director.face('teacher', 0.1);
              director.look('teacher', 'you');
              director.mood('teacher', 'happy');
              director.mood('you', 'proud');
              await o;
              await director.wait(0.5);
            },
          ],
        },
        {
          like: /fine|okay|ok lang|nothing|wala|good|maayos|safe/,
          bond: { teacher: 0 },
          you: async (director, t) => {
            await t({ shot: director.cu('you', { abs: -0.3, w: 1 }), act: 'nod' });
          },
          cues: [
            async (director, t) => {
              const n = t({
                shot: director.full('teacher', { w: 1.7, h: 1.9, abs: 0.2 }),
                act: 'point',
                ao: { at: [2.6, 2.1, -2.2] },
              });
              await director.wait(1.7);
              director.look('you', director.V(2.6, 2, -2.2));
              director.look('tonton', director.V(2.6, 2, -2.2));
              director.mood('you', 'surprised');
              director.cam(director.free([1.4, 1.35, 2], [2.55, 1.78, -2.2], 36), 0.6);
              await n;
            },
          ],
        },
      ],
    },
    q_shake: {
      tone: 'tense',
      near: 'teacher',
      still: 2.3,
      set(director, run) {
        const n = classScene(director);
        director.music('hush');
        n.kids('chair');
        n.boxAt(run.flags.boxMoved ? 'floor' : 'top');
        director.on({
          you: [0.54, 0.42, ARM_PITCH, { low: ON_CHAIR }],
          tonton: [1.7, 0.42, ARM_PITCH, { low: ON_CHAIR }],
          teacher: [-1.45, -0.3, 0.9],
        });
        director.act('teacher', 'talkB', { hold: true });
        director.look('you', 'teacher');
        director.look('tonton', 'teacher');
        director.cam(director.free([0.8, 1.45, 6.6], [0.78, 1.08, -0.4], 38));
      },
      cues: [
        async (director, t) => {
          setShaking(director, 1);
          director.A('teacher').release();
          for (const n of ['you', 'tonton', 'teacher']) {
            director.mood(n, 'surprised');
          }
          director.act('teacher', 'wobble', { hold: true });
          await t({ shot: null, c: '#8a5a2b', sec: 1.3 });
        },
        async (director, t) => {
          director.music('tense');
          const n = t({ shot: director.free([0.2, 1.45, 3.9], [0.2, 2.25, -1], 44) });
          for (const i of ['you', 'tonton']) {
            director.mood(i, 'afraid');
            director.act(i, 'wobble', { dur: 4 });
          }
          await director.wait(2.4);
          director.cam(director.group(['you', 'tonton'], { pad: 0.85, h: 1.6, y: 0.82, up: 0.05 }));
          await n;
        },
        async (director, t) => {
          director.cam(director.free([3, 1.55, 2.5], [2.52, 0.95, -1.7], 42));
          const n = dropBox(director);
          director.sfx('whoosh2');
          await director.wait(0.55);
          await t({ c: '#c4661a' });
          await n;
        },
        async (director, t) => {
          director.look('tonton', director.V(2.5, 0.2, -1.1));
          director.look('you', director.V(2.5, 0.2, -1.1));
          const n = t({ shot: null });
          await director.wait(2);
          director.cam(director.free([2.2, 1.05, 4.1], [1.95, 0.72, -0.2], 38));
          await n;
        },
        async (director, t) => {
          standUp(director, 'tonton');
          director.A('tonton').pos.set(director.X + 1.72, 0, 0.98);
          director.face('tonton', -0.6);
          director.act('tonton', 'wobble', { dur: 2 });
          director.look('you', 'tonton');
          await t({ shot: director.cu('tonton', { w: 1.15 }), act: 'point', ao: { at: [-2.3, 1, -2.4] } });
        },
        async (director, t) => {
          const n = director.A('teacher');
          n.release();
          n.low('duck', {});
          director.look('you', 'teacher');
          await t({ shot: director.free([-0.9, 1.05, 3.5], [-1.42, 0.72, -0.3], 38), act: null });
        },
      ],
      hold(director) {
        setShaking(director, 0.55);
        standUp(director, 'you');
        const t = director.A('you');
        if (t.pos.z < 0.7) {
          t.pos.set(director.X + 0.56, 0, 0.98);
        }
        director.face('you', -0.1);
        director.act('you', 'wobble', { dur: 2.5 });
        director.cam(director.group(['you', 'tonton'], { pad: 0.8, h: 1.55, y: 0.76, up: 0.05 }), 0.5);
      },
      ways: [
        {
          like: /duck|cover|hold|under|ilalim|desk|mesa|table|yuko|dapa|tago|hide|head|ulo/,
          bond: { teacher: 1, tonton: 1 },
          async go(director) {
            setShaking(director, 1);
          },
          you: async (e, t) => {
            const n = t({ shot: null, act: 'point', ao: { at: [0.2, 0.3, 0.5] } });
            await e.wait(1.2);
            e.to('you', 0.06, 0.86, { v: 2.5 });
            e.to('tonton', 1.2, 0.86, { v: 2.5 });
            await n;
          },
          cues: [
            async (director, t) => {
              const n = director.s.W;
              n.kids('duck');
              for (const [o, s, a] of [
                ['you', 0.02, 0.35],
                ['tonton', 1.16, -0.25],
              ]) {
                const r = director.A(o);
                r.go(r.pos.x, r.pos.z, 9);
                r.pos.set(director.X + s, 0, 0.2);
                r.yaw = r.yawT = a;
                r.low(...DUCK_AND_HOLD);
                director.mood(o, 'worried');
              }
              director.look('you', 'tonton');
              director.look('tonton', 'you');
              n.chairs[0].visible = false;
              n.chairs[1].position.x = 2.1;
              const i = t({ shot: director.free([0.55, 0.62, 6.3], [0.58, 0.46, 0.2], 34) });
              await director.wait(2.6);
              director.cam(director.free([0.34, 0.5, 4.3], [0.06, 0.42, 0.3], 34), 0.9);
              await i;
            },
            async (director, t) => {
              director.s.W.after(true);
              director.shake(0.8);
              await t({ shot: director.free([2.1, 1.15, 2.3], [2.95, 0.62, -1], 42), c: '#c4661a' });
            },
            async (director, t) => {
              const n = t({ shot: director.free([0.5, 1.45, 5.6], [0.75, 1, -0.4], 40) });
              await director.wait(2.2);
              setShaking(director, 0.35);
              await director.wait(1.5);
              setShaking(director, 0);
              director.music('soft');
              await n;
            },
            async (director, t) => {
              const n = director.A('teacher');
              n.low(null);
              n.pos.set(director.X - 0.86, 0, 0.62);
              n.yaw = n.yawT = 0.8;
              director.look('teacher', 'you');
              director.look('you', 'teacher');
              director.mood('you', 'happy');
              await t({ shot: director.group(['teacher', 'you'], { pad: 0.85, h: 1.8, y: 0.82 }), act: 'open' });
            },
          ],
        },
        {
          like: /run|takbo|door|pinto|outside|labas|exit|get out|escape|window|bintana/,
          bond: { tonton: 1, teacher: -1 },
          async go(director) {
            setShaking(director, 1);
          },
          you: async (e, t) => {
            e.to('you', -0.55, 0.95, { v: 2.5, face: -1.2, open: false });
            e.to('tonton', 0.35, 1.15, { v: 2.5, face: -1.2, open: false });
            await t({ shot: e.group(['you', 'tonton'], { pad: 0.85, h: 1.5, y: 0.75 }), act: null });
          },
          cues: [
            async (director, t) => {
              for (const i of ['you', 'tonton']) {
                director.act(i, 'stumble', { dur: 3.5 });
                director.mood(i, 'afraid');
              }
              director.s.W.swing = 1.5;
              const n = director.V(0.2, 2.5, 1.9);
              director.look('you', n);
              director.look('tonton', n);
              await t({ shot: director.free([-0.2, 0.55, 4.6], [-0.05, 1.55, 1.2], 46) });
            },
            async (e, t) => {
              await t({ shot: e.free([-0.7, 1.05, 3.6], [-1.45, 0.72, -0.3], 37), act: null });
            },
            async (director, t) => {
              const n = director.s.W;
              n.kids('duck');
              for (const [s, a, r, l] of [
                ['you', -1.66, -1.78, 0.15],
                ['tonton', -1.08, -1.62, -0.15],
              ]) {
                const c = director.A(s);
                c.release();
                c.go(c.pos.x, c.pos.z, 9);
                c.pos.set(director.X + a, 0, r);
                c.yaw = c.yawT = l;
                c.low(...DUCK);
                director.mood(s, 'worried');
              }
              const i = director.A('teacher');
              i.pos.set(director.X - 2.36, 0, -1.2);
              i.yaw = i.yawT = 0.6;
              const o = t({
                shot: director.group(['teacher', 'you', 'tonton'], { pad: 0.8, h: 1.45, y: 0.58, up: 0.1 }),
              });
              director.sfx('crash');
              n.after(true);
              await director.wait(2.6);
              setShaking(director, 0.3);
              await director.wait(1);
              setShaking(director, 0);
              director.music('soft');
              await o;
            },
          ],
        },
      ],
    },
    q_out: {
      near: 'teacher',
      set(director, run) {
        const n = classScene(director, 'grey');
        director.music('soft');
        n.kids('duck');
        n.after(true);
        n.boxAt(run.flags.boxMoved ? 'floor' : 'fallen');
        n.dustK = 0.5;
        director.on({
          you: [0.02, 0.2, 0.3, { low: DUCK_AND_HOLD }],
          tonton: [1.16, 0.2, -0.2, { low: DUCK_AND_HOLD }],
          teacher: [-1.2, -0.2, 0.7, { mood: 'worried' }],
        });
        n.chairs[0].visible = false;
        n.chairs[1].position.x = 2.1;
        director.put('sbag', 0.62, 0, 1.06, -0.3);
        director.cam(
          director.free([2.3, 1.1, 3.6], [2.3, 0.5, -0.9], 40, {
            to: [
              [1, 1.15, 5.8],
              [0.75, 0.8, -0.1],
            ],
            sec: 5,
          }),
        );
      },
      cues: [
        async (director, t) => {
          const n = t({ shot: null });
          await director.wait(2.4);
          standUp(director, 'you', 'tonton');
          director.A('you').pos.z = 0.95;
          director.A('tonton').pos.z = 0.98;
          director.act('you', 'look');
          director.mood('you', 'worried');
          director.mood('tonton', 'worried');
          await n;
        },
        async (e, t) => {
          const n = e.V(0.45, 2.4, -2.4);
          e.eyes(n);
          await t({ shot: e.free([0.55, 1.75, 0.8], [0.45, 2.22, -2.4], 36) });
        },
        async (director, t) => {
          director.look('teacher', 'you');
          director.look('you', 'teacher');
          director.look('tonton', 'teacher');
          await t({ shot: director.full('teacher', { w: 1.7, h: 1.9, abs: 0.15 }), act: 'cover', ease: 0 });
        },
      ],
      hold(director) {
        director.A('teacher').release();
        director.cam(director.group(['you', 'tonton'], { pad: 0.8, h: 1.55, y: 0.76, up: 0.05 }), 0.5);
      },
      ways: [
        {
          like: /line|pila|walk|lakad|quiet|tahimik|follow|sunod|teacher|class|calm|go out/,
          bond: { teacher: 1 },
          you: async (e, t) => {
            await t({ shot: e.two('you', 'tonton', { pad: 0.8, h: 1.5, y: 0.78 }), act: 'nod' });
          },
          cues: [
            async (director, t) => {
              const n = director.s.W;
              n.kids('cover');
              n.doorT = 1;
              director.sfx('door');
              director.A('you').pos.set(director.X - 0.1, 0, -0.34);
              director.A('tonton').pos.set(director.X + 0.62, 0, -0.36);
              director.act('you', 'cover', { hold: true });
              director.act('tonton', 'cover', { hold: true });
              director.A('teacher').pos.set(director.X - 1.72, 0, -0.82);
              director.face('teacher', 0.7);
              director.to('you', -0.92, -0.78, { v: 0.6, face: -1.2, open: false });
              director.to('tonton', -0.26, -0.66, { v: 0.6, face: -1.2, open: false });
              await t({ shot: director.free([-0.6, 1.3, 4.6], [-0.75, 0.95, -0.9], 38), act: 'talkR' });
            },
          ],
        },
        {
          like: /bag|phone|grab|kunin|things|gamit|stuff|back/,
          bond: { teacher: -1 },
          you: async (director, t) => {
            director.to('you', 0.4, 1.16, { v: 2.5, face: 0.9 });
            const n = t({ shot: director.cu('you', { w: 1.05 }), act: null });
            await director.wait(0.7);
            director.act('you', 'pick', { dur: 1 });
            await director.wait(0.4);
            director.give('sbag', 'you', { both: true, gap: 0.14, off: [0, -0.16, 0.08] });
            director.sfx('pick');
            await n;
          },
          cues: [
            async (director, t) => {
              await director.to('teacher', -0.48, 1.02, { v: 1.5, face: 'you' });
              director.look('you', 'teacher');
              await t({ shot: director.two('teacher', 'you', { pad: 0.85, h: 1.8, y: 0.92 }), act: 'open' });
            },
            async (director, t) => {
              const n = director.s.W;
              director.s.drop('sbag');
              director.toss('sbag', [0.62, 0, 1.2], 0.3, { arc: 0.02 });
              director.sfx('tap');
              n.kids('cover');
              n.doorT = 1;
              director.A('tonton').pos.set(director.X - 0.5, 0, -0.42);
              director.face('tonton', -1.2, false);
              director.act('tonton', 'cover', { hold: true });
              director.act('you', 'cover', { hold: true });
              director.cam(director.free([-0.2, 1.3, 4.9], [-0.25, 0.95, -0.6], 38), 0.4);
              director.A('you').pos.set(director.X + 0.55, 0, -0.36);
              director.to('you', 0.12, -0.38, { v: 0.8, face: -1.2, open: false });
              director.A('teacher').pos.set(director.X - 1.6, 0, -0.3);
              director.to('teacher', -1.22, -0.36, { v: 1.5, face: 0.6 });
              await t({ shot: null });
              await director.wait(0.4);
            },
          ],
        },
      ],
    },
    q_field: {
      near: 'tonton',
      set(director) {
        fieldScene(director);
        director.s.W.people('class');
        director.on({ you: [-0.3, 1.3, 0.2], tonton: [0.36, 1.1, -0.1], teacher: [1.05, 0.5, -0.4] });
        director.cam(
          director.free([0.4, 1.6, 9.6], [0, 2.1, -2], 42, {
            to: [
              [0.2, 1.25, 7.2],
              [0.1, 1.05, 0.2],
            ],
            sec: 6,
          }),
        );
      },
      cues: [
        async (director, t) => {
          director.to('you', -0.3, 0.55, { v: 0.7, face: 0.25 });
          director.to('tonton', 0.36, 0.42, { v: 0.7, face: -0.1 });
          const n = t({ shot: null });
          await director.wait(2);
          director.act('tonton', 'wipe');
          director.act('you', 'wipe');
          await n;
        },
        async (director, t) => {
          director.face('tonton', 'you');
          director.look('you', 'tonton');
          await t({
            shot: director.two('you', 'tonton', { pad: 0.8, h: 1.5, y: 0.76 }),
            act: 'point',
            ao: { at: [-1.4, 0.9, -5.4] },
          });
        },
        async (director, t) => {
          director.look('teacher', 'you');
          director.look('you', 'teacher');
          director.look('tonton', 'teacher');
          await t({ shot: director.full('teacher', { w: 1.6, h: 1.85, abs: -0.15 }), act: 'open' });
        },
      ],
      hold(director) {
        director.look('you', 'tonton');
        director.cam(director.group(['you', 'tonton', 'teacher'], { pad: 0.66, h: 1.75, y: 0.88 }), 0.5);
      },
      ways: [
        {
          like: /stay|field|open|class|teacher|dito|here|together|\bno\b|safe/,
          bond: { teacher: 1 },
          you: async (e, t) => {
            e.face('you', 'tonton');
            await t({ shot: e.two('you', 'tonton', { pad: 0.78, h: 1.45, y: 0.76 }), act: 'shake' });
          },
          cues: [
            async (director, t) => {
              director.look('you', 'teacher');
              director.look('tonton', 'teacher');
              await t({
                shot: director.group(['you', 'tonton', 'teacher'], { pad: 0.66, h: 1.75, y: 0.88 }),
                act: 'heart',
              });
            },
          ],
        },
        {
          like: /shade|lilim|wall|pader|building|cool|hot|init|silong/,
          bond: { tonton: 1, teacher: -1 },
          you: { act: 'yay' },
          cues: [
            async (director, t) => {
              const n = director.A('you');
              const i = director.A('tonton');
              n.pos.set(director.X - 1.05, 0, -3.8);
              i.pos.set(director.X - 0.35, 0, -3.7);
              director.to('you', -1.1, -5.25, { v: 1.5, face: 0.2 });
              director.to('tonton', -0.42, -5.2, { v: 1.5, face: -0.1 });
              director.A('teacher').pos.set(director.X + 1.2, 0, -1.2);
              director.cam(director.free([-0.2, 1.35, 0.6], [-0.65, 1.25, -5.2], 42));
              await director.wait(1.3);
              director.mood('tonton', 'happy');
              director.to('teacher', 0.42, -3.6, { v: 2.4, face: -2.4, open: false });
              await director.wait(0.5);
              director.look('you', 'teacher');
              director.look('tonton', 'teacher');
              director.mood('you', 'surprised');
              await t({ shot: director.free([0.1, 1.4, -0.2], [-0.35, 1.05, -4.6], 38), act: 'wave' });
            },
            async (director, t) => {
              director.A('teacher').pos.set(director.X + 1, 0, -0.6);
              director.A('you').pos.set(director.X - 0.6, 0, -1.8);
              director.A('tonton').pos.set(director.X + 0.1, 0, -2);
              director.A('teacher').go(director.X + 1, 0.3, 1);
              director.face('teacher', -0.5);
              director.to('you', -0.3, 0.55, { v: 2.5, face: 0.3 });
              director.to('tonton', 0.36, 0.42, { v: 2.5, face: 0.1 });
              await t({ shot: director.group(['you', 'tonton', 'teacher'], { pad: 0.7, h: 1.75, y: 0.88 }) });
            },
          ],
        },
      ],
    },
    q_after: {
      tone: 'tense',
      near: 'tonton',
      still: 2.3,
      set(director) {
        fieldScene(director);
        director.music('hush');
        director.s.W.people('tense');
        director.on({ you: [-0.3, 0.55, 0.3], tonton: [0.36, 0.42, -0.2], teacher: [1.12, -0.05, -0.4] });
        director.cam(director.group(['you', 'tonton', 'teacher'], { pad: 0.8, h: 1.9, y: 0.95 }));
      },
      cues: [
        async (director, t) => {
          setShaking(director, 1);
          for (const n of ['you', 'tonton', 'teacher']) {
            director.mood(n, 'surprised');
            director.act(n, 'wobble', { dur: 3.5 });
          }
          await t({ shot: null, c: '#8a5a2b', sec: 1.3 });
        },
        async (director, t) => {
          director.music('tense');
          const n = t({ shot: director.free([0.5, 1, 4.4], [-0.6, 2.2, -5], 46) });
          await director.wait(1.9);
          director.cam(director.group(['you', 'tonton'], { pad: 0.85, h: 1.55, y: 0.78 }));
          await n;
        },
        async (director, t) => {
          director.look('you', 'tonton');
          await t({ shot: director.cu('tonton', { w: 1.1 }), act: 'point', ao: { at: [-1.4, 1.4, -6] } });
        },
      ],
      hold(director) {
        setShaking(director, 0.5);
        director.cam(director.two('you', 'tonton', { pad: 0.82, h: 1.5, y: 0.76 }), 0.5);
      },
      ways: [
        {
          like: /drop|duck|cover|down|head|ulo|yuko|dapa|stay|open|crouch/,
          bond: { tonton: 1, teacher: 1 },
          async go(director) {
            setShaking(director, 1);
          },
          you: { act: 'open' },
          cues: [
            async (director, t) => {
              director.s.W.people('classDown');
              director.A('tonton').pos.x += 0.14;
              for (const i of ['you', 'tonton', 'teacher']) {
                director.A(i).release();
                director.A(i).low(...DUCK);
                director.mood(i, 'worried');
              }
              const n = t({ shot: director.free([0.2, 0.85, 5.6], [0.25, 0.48, 0.1], 37) });
              await director.wait(2.5);
              setShaking(director, 0.3);
              await director.wait(1.4);
              setShaking(director, 0);
              director.music('soft');
              await n;
            },
            async (director, t) => {
              standUp(director, 'teacher', 'you', 'tonton');
              director.look('teacher', 'you');
              director.look('you', 'teacher');
              director.look('tonton', 'teacher');
              director.mood('you', 'happy');
              director.mood('tonton', 'happy');
              director.s.W.people('class');
              await t({
                shot: director.group(['you', 'tonton', 'teacher'], { pad: 0.66, h: 1.75, y: 0.88 }),
                act: 'clap',
              });
            },
          ],
        },
        {
          like: /run|takbo|inside|loob|building|classroom|room|back in|bumalik/,
          bond: { teacher: -1 },
          async go(director) {
            setShaking(director, 1);
          },
          you: async (e, t) => {
            const n = t({ shot: null, act: null });
            await e.wait(1.6);
            e.cam(e.free([0.35, 1.25, 5.8], [0.06, 0.92, 0.2], 37));
            e.to('you', 0.1, -2.4, { v: 2.6 });
            e.to('tonton', 0.48, -1.6, { v: 2 });
            await n;
          },
          cues: [
            async (director, t) => {
              director.A('tonton').pos.set(director.X + 1.2, 0, -0.4);
              director.A('tonton').go(director.X + 1.2, -0.35, 1);
              director.A('you').pos.set(director.X - 1.05, 0, -3.9);
              director.to('you', -1.1, -6.35, { v: 2.1, face: 2.9, open: false });
              director.cam(director.free([0.1, 1.15, -1.2], [-0.95, 1.45, -5.8], 46));
              director.s.W.pot.visible = true;
              let n = 0;
              director.s.free.pot = (i) => {
                n += i;
                director.s.W.pot.rotation.z = 0.1 * sin(n * 22);
              };
              await t({ shot: null });
            },
            async (director, t) => {
              delete director.s.free.pot;
              const n = director.s.W;
              const i = n.pot;
              const o = i.position.clone();
              director.sfx('whoosh2');
              await director.each(0.62, (s) => {
                i.position.set(o.x + 0.1 * s, o.y * (1 - s * s) + 0.05 * s, o.z + 0.62 * s);
                i.rotation.set(1.9 * s, 0, 0.7 * s);
              });
              i.visible = false;
              n.shards.position.set(o.x + 0.1, 0, o.z + 0.62);
              n.shards.visible = true;
              director.A('you').go(director.A('you').pos.x, director.A('you').pos.z, 9);
              director.mood('you', 'afraid');
              director.act('you', 'stumble', { dur: 1.6 });
              director.shake(0.8);
              await t({ c: '#c4661a', shot: null });
            },
            async (director, t) => {
              director.face('you', 0.25);
              director.look('you', director.s.W.shards.position.clone().setX(director.X - 1.3));
              const n = t({ shot: director.free([-0.5, 1, -2.4], [-1.2, 0.68, -5.9], 38) });
              await director.wait(2);
              setShaking(director, 0);
              await n;
            },
            async (director, t) => {
              director.A('teacher').pos.set(director.X + 0.5, 0, -2.6);
              director.to('teacher', -0.42, -5.05, { v: 2.6, face: -2.2, open: false });
              director.look('you', 'teacher');
              await director.wait(0.7);
              await t({ shot: director.free([0.5, 1.3, -1.4], [-0.75, 1, -5.5], 38), act: 'open' });
            },
            async (director, t) => {
              director.music('soft');
              const n = director.A('teacher');
              const i = director.A('you');
              n.pos.set(director.X + 0.1, 0, -2);
              i.pos.set(director.X - 0.5, 0, -2);
              director.A('tonton').go(director.X + 0.9, 0.5, 2);
              director.hands('you', 'teacher');
              director.to('you', -0.42, 0.4, { v: 1.1, face: 0.3 });
              director.to('teacher', 0.16, 0.34, { v: 1.1, face: -0.2 });
              director.mood('you', 'sad');
              const o = t({ shot: director.free([0.1, 1.25, 6], [0.15, 0.92, 0.1], 37) });
              await director.wait(2.4);
              director.handsEnd();
              await o;
            },
          ],
        },
      ],
    },
    q_migo: {
      near: 'teacher',
      set(director) {
        fieldScene(director);
        director.s.W.people('class', 'small');
        director.on({
          you: [-0.3, 0.55, 0.1],
          tonton: [0.36, 0.42, -0.2],
          teacher: [1.2, -0.1, -0.7],
          migo: [-6.05, 0.62, 0.9],
        });
        director.give('clip', 'teacher', { hand: 'L', x: 0.1, y: 0.98, z: 0.22, rx: -0.5 });
        director.look('teacher', director.V(2, 0.9, -1));
        director.cam(
          director.free([-1.8, 1.7, 9.8], [-2.4, 1.3, -1.5], 44, {
            to: [
              [-0.2, 1.4, 8],
              [-0.3, 1.1, -0.8],
            ],
            sec: 6,
          }),
        );
      },
      cues: [
        async (director, t) => {
          director.act('teacher', 'point', { at: [1.9, 0.9, -1], dur: 3 });
          await t({ shot: null });
        },
        async (director, t) => {
          director.look('you', 'migo');
          director.face('you', -0.8);
          const n = t({ shot: director.cu('you', { abs: -0.1, w: 1 }), act: 'look' });
          await director.wait(2.2);
          director.cam(director.free([-3.2, 1.25, 5.4], [-6.35, 0.85, 0.2], 40));
          await n;
        },
        async (director, t) => {
          director.face('tonton', 'you');
          director.look('you', 'tonton');
          await t({ shot: director.two('you', 'tonton', { pad: 0.8, h: 1.45, y: 0.76 }), act: 'talkR' });
        },
      ],
      hold(director) {
        director.cam(director.group(['you', 'tonton', 'teacher'], { pad: 0.66, h: 1.75, y: 0.88 }), 0.5);
      },
      ways: [
        {
          like: /tell|teacher|ma'am|maam|ask|sabihin|tanong|stay|worried|joy/,
          bond: { teacher: 1, migo: 1 },
          you: async (director, t) => {
            director.face('you', 'teacher');
            director.look('you', 'teacher');
            director.look('teacher', 'you');
            director.face('teacher', 'you');
            await t({ shot: director.group(['you', 'teacher'], { pad: 0.66, h: 1.8, y: 0.92 }), act: 'talkB' });
          },
          cues: [
            { act: 'nod' },
            async (director, t) => {
              director.to('teacher', -2.6, -0.6, { v: 1.5 });
              director.cam(director.two('you', 'tonton', { pad: 0.85, h: 1.5, y: 0.76 }), 0.5);
              await director.wait(1.9);
              director.A('teacher').go(director.X + 0.98, 0.12, 2.6);
              const n = t({ shot: null });
              await director.until(() => !director.A('teacher').moving, 4);
              director.face('teacher', 'you');
              await n;
            },
            async (director, t) => {
              director.mood('you', 'joy');
              director.look('you', 'teacher');
              const n = t({ shot: director.group(['you', 'teacher'], { pad: 0.66, h: 1.8, y: 0.92 }), act: 'heart' });
              await director.wait(1.4);
              director.look('migo', 'cam');
              director.mood('migo', 'joy');
              director.act('migo', 'wave', { dur: 3 });
              director.cam(director.free([-4.4, 1, 4.6], [-6.15, 0.72, 0.4], 36));
              await n;
            },
          ],
        },
        {
          like: /sneak|find|look for|brother|kapatid|hanap|run|takbo|across|migo|go to|puntahan/,
          bond: { migo: 1, teacher: -1 },
          you: async (e, t) => {
            const n = t({ shot: null, act: null });
            await e.wait(0.5);
            e.to('you', -3.2, 0.9, { v: 2.8 });
            await n;
          },
          cues: [
            async (director, t) => {
              director.face('teacher', 0);
              director.act('teacher', 'look');
              director.look('tonton', 'teacher');
              director.mood('tonton', 'worried');
              await t({ shot: director.group(['tonton', 'teacher'], { pad: 0.8, h: 1.85, y: 0.95 }), act: 'open' });
            },
            async (director, t) => {
              director.A('you').pos.set(director.X - 5.42, 0, 0.82);
              director.face('you', 'migo');
              director.act('you', 'hug', { with: 'migo', dur: 2.2 });
              director.mood('migo', 'joy');
              director.A('teacher').pos.set(director.X - 2.9, 0, 0.5);
              director.to('teacher', -4.62, 0.55, { v: 1.9, face: 'you', open: false });
              director.s.hide('clip');
              const n = t({ shot: director.free([-4.4, 1.25, 6], [-5.35, 0.92, 0.4], 37) });
              await director.wait(1.9);
              director.A('you').release();
              director.face('you', 0.6);
              director.look('you', 'teacher');
              director.mood('you', 'sad');
              director.mood('teacher', 'worried');
              await n;
            },
          ],
        },
      ],
    },
    q_pickup: {
      near: 'teacher',
      set(director) {
        fieldScene(director);
        const t = director.s.W;
        t.people('parents');
        t.cracks.visible = true;
        director.put('stool', 5.55, 0, 0.55);
        putRadio(director, 5.55, 0.3, 0.55, 0.3);
        director.on({ you: [6.95, 0.75, 0.1], migo: [6.42, 0.92, 0.1], teacher: [5.95, -0.15, 0.4] });
        director.give('clip', 'teacher', { hand: 'L', x: 0.1, y: 0.98, z: 0.22, rx: -0.5 });
        director.cam(director.on3('radio', { w: 1.1, h: 1, up: 0.14, dy: 0.06 }));
      },
      cues: [
        async (e, t) => {
          const n = t({ shot: null });
          await e.wait(3.4);
          e.cam(
            e.free([4.6, 1.4, 5.8], [4, 1.9, -4.5], 44, {
              to: [
                [6.6, 1.4, 6.2],
                [6.6, 1.5, -2],
              ],
              sec: 5,
            }),
          );
          await n;
        },
        async (director, t) => {
          director.look('you', director.V(7.6, 1.2, -4.6));
          director.look('migo', director.V(7.6, 1.2, -4.6));
          await t({ shot: director.free([7.2, 1.45, 6.6], [7.1, 1.35, -2.4], 40) });
        },
        async (director, t) => {
          director.on({ neighbor: [7.75, -3.2, 0, { mood: 'happy' }] });
          director.look('neighbor', 'you');
          await director.to('neighbor', 7.72, 0.35, { v: 1.7, face: 'you' });
          director.look('you', 'neighbor');
          director.look('migo', 'neighbor');
          await t({ shot: director.group(['migo', 'you', 'neighbor'], { pad: 0.66, h: 1.75, y: 0.9 }), act: 'open' });
        },
      ],
      hold(director) {
        director.cam(director.group(['migo', 'you', 'neighbor'], { pad: 0.7, h: 1.75, y: 0.9 }), 0.5);
      },
      ways: [
        {
          like: /ask|tanong|teacher|ma'am|maam|joy|first|wait|hintay|tell|mama/,
          bond: { teacher: 1 },
          you: async (director, t) => {
            director.face('you', 'teacher');
            director.look('you', 'teacher');
            director.look('teacher', 'you');
            await t({
              shot: director.group(['teacher', 'you', 'neighbor'], { pad: 0.6, h: 1.8, y: 0.92 }),
              act: 'talkB',
            });
          },
          cues: [
            async (director, t) => {
              director.look('teacher', director.s.thing('clip').position);
              const n = t({ shot: director.full('teacher', { w: 1.5, h: 1.8, abs: 0.2 }), act: null });
              await director.wait(2);
              director.look('teacher', 'you');
              await n;
            },
            async (director, t) => {
              director.to('neighbor', 8.75, -0.6, { v: 1.2, face: -0.8 });
              director.on({ mama: [7.6, -3.4, 0, { mood: 'worried' }] });
              director.look('you', 'mama');
              director.look('migo', 'mama');
              director.mood('you', 'joy');
              director.mood('migo', 'joy');
              director.cam(director.free([7.1, 1.35, 6], [7.1, 1.05, -1.2], 38), 0.5);
              await director.to('mama', 7.32, 0.28, { v: 2.7, face: 'you' });
              director.music('warm');
              director.act('mama', 'hug', { with: 'you', hold: true });
              director.act('migo', 'hug', { with: 'mama', hold: true });
              director.act('you', 'hug', { with: 'mama', hold: true });
              await t({ shot: director.group(['migo', 'you', 'mama'], { pad: 0.72, h: 1.65, y: 0.86 }) });
            },
            async (director, t) => {
              director.mood('mama', 'moved');
              await t({ shot: director.cu('mama', { w: 1.15, h: 1 }), act: null });
            },
          ],
        },
        {
          like: /go with|tita|bing|sama|okay|let's go|home|uwi|right away/,
          bond: { teacher: -1 },
          you: async (e, t) => {
            const n = t({ shot: null, act: 'nod' });
            await e.wait(1);
            e.to('you', 7.45, -1.2, { v: 1.1 });
            e.to('migo', 7, -0.9, { v: 1.1 });
            e.to('neighbor', 8, -1.4, { v: 1.1 });
            await n;
          },
          cues: [
            async (director, t) => {
              director.s.hide('clip');
              director.to('teacher', 6.55, -0.25, { v: 2.8, face: 1.6, open: false });
              for (const n of ['you', 'migo', 'neighbor']) {
                const i = director.A(n);
                i.go(i.pos.x, i.pos.z, 9);
                director.look(n, 'teacher');
                director.mood(n, 'surprised');
              }
              director.face('you', -0.7);
              director.face('migo', -0.6);
              director.face('neighbor', -0.6);
              await t({
                shot: director.group(['teacher', 'migo', 'you', 'neighbor'], { pad: 0.6, h: 1.85, y: 0.95, max: 2.6 }),
                act: 'open',
              });
            },
            async (director, t) => {
              director.give('phone', 'teacher', { hand: 'R', x: -0.2, y: 1.22, z: 0.06 });
              director.face('teacher', 0.4);
              const n = t({ shot: null });
              await director.wait(2.3);
              director.s.hide('phone');
              director.on({ mama: [7.5, -4.2, 0] });
              director.to('mama', 7.75, -0.55, { v: 2, face: -0.6 });
              director.A('neighbor').go(director.X + 8.6, -0.9, 1.4);
              director.look('you', 'mama');
              director.look('migo', 'mama');
              director.mood('you', 'joy');
              director.mood('migo', 'joy');
              director.mood('teacher', 'happy');
              await n;
              await director.wait(0.6);
            },
          ],
        },
      ],
    },
  },
  ending(director, t, n) {
    fieldScene(director);
    director.music('warm');
    const i = n === 'hero' || n === 'safe';
    const o = i ? 'grin' : 'worried';
    director.s.W.people('class');
    director.on({
      you: [-0.22, 0.6, 0.1, { mood: n === 'hero' ? 'proud' : i ? 'happy' : 'worried' }],
      migo: [0.24, 0.8, -0.1, { mood: i ? 'joy' : 'worried' }],
      teacher: [-0.86, 0.22, 0.4, { mood: o }],
      mama: [0.66, 0.16, -0.35, { mood: o }],
      tonton: [1.14, 0.46, -0.5, { mood: i ? 'joy' : 'worried' }],
    });
    director.eyes('you');
    director.look('you', 'cam');
    director.cam(director.group(['teacher', 'you', 'migo', 'mama', 'tonton'], { pad: 0.6, h: 1.75, y: 0.9 }));
    if (i) {
      celebrate(director, ['migo', 'tonton', 'mama', 'teacher']);
    }
  },
  endCue: async (e, t, n, i) => {
    await e.wait(0.6);
    await t(talkTo(e, i.who));
    e.cam(e.group(['teacher', 'you', 'migo', 'mama', 'tonton'], { pad: 0.6, h: 1.75, y: 0.9 }), 0.8);
    await e.wait(1.2);
  },
};
function fieldScene(director) {
  director.s.place('field');
  director.sky('sunny');
  director.music('play');
}
