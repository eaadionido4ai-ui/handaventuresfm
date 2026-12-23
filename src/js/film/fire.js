import { shared } from '../engine/toon.js';
import { celebrate, sin, slideThing, talkTo } from './helpers.js';
const CRAWL = ['crawl', {}];
const CRAWL_FLAT = ['crawl', { flat: true }];
const smokyRoom = (director, t = 0.9) => {
  const n = director.s.place('room');
  director.sky('clear', 0, 'smoke');
  shared.power.value = 0;
  n.bedroom(true);
  n.ring = true;
  n.smoke.set(t, true);
  let i = 1.2;
  director.s.free.ring = (o) => {
    i -= o;
    if (i < 0) {
      i = 2.4;
      director.sfx('alarm', 0.45);
    }
  };
  director.glow('a', { p: [0.2, 0.75, 2.4], c: '#9fb4ff', i: 1.9, d: 6 });
  return n;
};
const burningYard = (director, t = 1) => {
  const n = director.s.place('yard');
  director.sky('clear');
  shared.power.value = 0;
  n.loose.visible = false;
  director.blaze(t, true);
  let i = 0;
  director.s.free.fire = (o) => {
    i += o;
    const s = 0.86 + 0.1 * sin(i * 11) * sin(i * 5.3) + 0.05 * sin(i * 23);
    director.glow('a', { p: [5.4, 2.3, 1.4], c: '#ff8a3a', i: 15 * s * (director.s.W.fire?.big.kV ?? 0), d: 15 });
  };
  director.s.free.fire(0);
  return n;
};
const MEETING_SPOTS = {
  you: [-2.72, 6.05, 0.2],
  migo: [-2.24, 6.25, -0.1],
  mama: [-1.72, 5.8, -0.4],
  papa: [-3.42, 5.8, 0.5],
  lola: [-1.12, 6.05, -0.6],
};
const MEETING_FRAME = { pad: 0.62, h: 1.8, y: 0.92 };
const fireTruckArrives = (director, t = 2.8) => {
  const n = director.put('ftruck', 17, 0, 2.35);
  n.userData.on = true;
  let i = 0;
  director.s.free.lights = (o) => {
    i += o;
    director.glow('b', {
      p: [Math.min(9, n.position.x - 2.4), 2.2, 2.9],
      c: sin(i * 9) > 0 ? '#ff5a3a' : '#5a9cff',
      i: 5,
      d: 9,
    });
  };
  return slideThing(director, 'ftruck', 1, t);
};
const parkedFireTruck = (director) => {
  director.put('ftruck', 1, 0, 2.35).userData.on = true;
  let t = 0;
  director.s.free.lights = (n) => {
    t += n;
    director.glow('b', { p: [-0.9, 2.2, 3.6], c: sin(t * 9) > 0 ? '#ff5a3a' : '#5a9cff', i: 3.2, d: 8 });
  };
};
const hoseTeam = (director) => {
  director.on({ firefighter2: [5.05, 0.6, 2.35, { open: false }] });
  director.give('nozzle', 'firefighter2', { both: true, gap: 0.05, y: 0.98, z: 0.36, off: [0, 0.02, 0.04] });
  director.put('hose', 0, 0, 0).userData.lay([
    [director.X + 3.6, 0.7, 1.75],
    [director.X + 3.85, 0.1, 1.55],
    [director.X + 4.2, 0.04, 1.75],
    [director.X + 4.62, 0.04, 1.45],
    [director.X + 4.72, 0.35, 0.98],
    [director.X + 5.02, 0.94, 0.66],
  ]);
  const t = director.put('jet', 0, 0, 0);
  let n = 0;
  director.s.free.jet = (o) => {
    n += o;
    const s = director.s.thing('nozzle').position;
    t.userData.span(
      { x: s.x + 0.16, y: s.y + 0.03, z: s.z - 0.14 },
      { x: director.X + 7.3 + 0.5 * sin(n * 0.9), y: 2.15 + 0.35 * sin(n * 1.3), z: -2.5 },
      1.3,
    );
  };
  director.sfx('spray');
  let i = 1.6;
  director.s.free.spray = (o) => {
    i -= o;
    if (i < 0) {
      i = 1.9;
      director.sfx('spray', 0.5);
    }
  };
};
const stopHose = (director) => {
  delete director.s.free.jet;
  delete director.s.free.spray;
  director.s.hide('jet');
};
const carryDog = (director) => {
  const t = director.A('firefighter');
  const n = director.A('bantay');
  t.holdR = { tag: 'dog', x: -0.12, y: 0.84, z: 0.3 };
  t.holdL = { tag: 'dog', x: 0.14, y: 0.88, z: 0.3 };
  n.root.visible = true;
  n.sitT = n.sit = 0.5;
  director.s.free.dog = () => {
    n.path = null;
    n.yaw = n.yawT = t.yaw + 0.9;
    n.pos.set(t.pos.x + sin(t.yaw) * 0.32, 0.7, t.pos.z + Math.cos(t.yaw) * 0.32);
  };
  director.s.free.dog();
};
export const fireFilm = {
  cover(director) {
    burningYard(director, 1);
    director.s.free.fire(0);
    director.on({
      you: [-0.34, 0.15, 0.2, { mood: 'sure' }],
      migo: [0.14, 0.34, 0.1, { mood: 'worried' }],
      mama: [0.6, -0.15, 0.4, { mood: 'worried' }],
      papa: [-0.94, -0.15, 0.4, { mood: 'worried' }],
      lola: [1.14, -0.05, 0.5, { mood: 'worried' }],
    });
    director.s.W.doorT = director.s.W.doorK = 1;
    const t = director.V(7, 2.2, -1.5);
    for (const n of ['papa', 'mama', 'lola', 'migo']) {
      director.look(n, t);
    }
    director.look('you', 'cam');
    director.s.W.gush.set(0.5, true);
    director.cam(director.wide(0.08, 0, { w: 2.75, h: 1.75, y: 0.8, push: 0.03 }));
  },
  scenes: {
    r_cord: {
      near: 'papa',
      set(director) {
        const t = director.s.place('sala');
        director.sky('clear', 0, 'lit');
        director.music('play');
        t.octo.visible = t.tvOn.visible = true;
        t.table.visible = false;
        t.chairs[0].position.set(-2.4, 0, 0.6);
        t.chairs[1].visible = false;
        director.glow('a', { p: [0, 1.75, -0.3], c: '#ffdca0', i: 3.2, d: 7 });
        director.on({
          you: [0.36, 0.12, 0.3],
          migo: [-0.3, -0.1, 2.9, { low: ['sit', { h: 0.02 }], open: false }],
          lola: [-1.74, -0.86, 0.95, { low: ['sit', { h: 0.4 }] }],
          papa: [1.18, 0.1, -0.5],
          mama: [-0.95, 0.15, 0.4],
        });
        director.give('phone', 'mama', { hand: 'R', z: 0.26, y: 0.84 });
        director.s.thing('phone').userData.lit(true);
        director.look('mama', director.s.thing('phone').position);
        director.give('cooker', 'papa', { both: true, gap: 0.14, off: [0, -0.08, 0.1] });
        director.look('papa', 'you');
        director.cam(
          director.free([0.1, 1.45, 7], [0.12, 1.15, -0.6], 39, {
            to: [
              [0.1, 1.3, 5.8],
              [0.15, 1, -0.5],
            ],
            sec: 6,
          }),
        );
      },
      cues: [
        { shot: null },
        async (director, t) => {
          director.look('you', 'papa');
          director.face('you', 'papa');
          const n = t({ shot: director.two('you', 'papa', { pad: 0.8, h: 1.85, y: 0.95 }), act: null });
          await director.wait(2.2);
          director.give('cooker', 'you', { both: true, gap: 0.13, off: [0, -0.1, 0.08] });
          director.sfx('pick');
          await n;
          director.to('papa', 2.05, 0.55, { v: 1.6, face: -0.7 });
        },
        async (e, t) => {
          const n = e.to('you', 1.36, -0.92, { v: 1.5, face: -2.4, open: false });
          e.cam(e.free([1.25, 1.25, 2.1], [0.95, 0.35, -1.5], 36));
          await e.wait(0.9);
          e.cam(e.free([1.32, 0.78, -0.35], [0.92, 0.06, -1.52], 34), 0.8);
          await t({ shot: null });
          await n;
        },
        async (director, t) => {
          director.put('cooker', 1.56, 0, -1.02, 0.2);
          director.face('you', -0.75);
          director.look('you', director.V(0.95, 0.1, -1.48));
          await t({ shot: director.free([0.75, 0.95, 2], [1.22, 0.78, -1], 32) });
        },
      ],
      hold(director) {
        director.put('plug', 1.21, 0.07, -1.38, -0.3);
        director.cam(director.free([0.95, 1.15, 2.7], [1.1, 0.62, -1.2], 36), 0.5);
      },
      ways: [
        {
          like: /tell|papa|sabihin|full|puno|warm|init|mainit|hot|danger|delikado|stop|unplug|tanggal|remove|take out|turn off|pull out/,
          bond: { papa: 1 },
          you: async (director, t) => {
            director.A('papa').go(director.X + 0.62, -0.62, 2.2);
            await director.until(() => !director.A('papa').moving, 3);
            director.face('papa', 'you');
            director.face('you', -0.6);
            director.look('you', 'papa');
            await t({
              shot: director.two('papa', 'you', { pad: 0.85, h: 1.85, y: 0.95 }),
              act: 'point',
              ao: { at: [0.95, 0.1, -1.4] },
            });
          },
          cues: [
            async (director, t) => {
              director.mood('you', 'proud');
              director.s.hide('plug');
              const n = t({ act: 'yay' });
              await director.wait(3);
              director.give('cooker', 'papa', { both: true, gap: 0.14, off: [0, -0.08, 0.1] });
              director.sfx('pick');
              await n;
              director.to('papa', 1.88, -0.92, { v: 1.5, face: 1.3, open: false });
              director.cam(director.free([0.55, 1.35, 3], [1.95, 0.98, -0.9], 38), 0.7);
              await director.wait(1.2);
              director.put('cooker', 2.46, 0.85, -0.62, -0.9);
              director.sfx('tap');
              director.act('papa', 'reach', { at: [2.4, 1, -0.65], dur: 0.9 });
              await director.wait(0.9);
              director.face('papa', 'you');
              director.mood('papa', 'happy');
              await director.wait(0.4);
            },
          ],
        },
        {
          like: /squeeze|plug|saksak|more|one more|isa pa|fit|kasya|in it|push/,
          bond: { papa: -1 },
          you: async (director, t) => {
            const n = t({ shot: director.free([1.05, 0.95, 1.7], [1.12, 0.6, -1.2], 34), act: null });
            director.act('you', 'pick', { dur: 2.2 });
            await director.wait(0.8);
            director.s.hide('plug');
            director.sfx('click');
            await n;
          },
          cues: [
            async (director, t) => {
              director.put('spark', 1.1, 0.11, -1.4);
              director.glow('b', { p: [1.1, 0.35, -1.1], c: '#ffe36b', i: 7, d: 3, flick: 1 });
              director.act('you', 'stumble', { dur: 1.2 });
              director.mood('you', 'afraid');
              director.shake(0.4);
              await t({ shot: director.free([1.35, 0.85, 0.4], [1.08, 0.16, -1.42], 34), c: '#ffb400', sound: 'zap' });
            },
            async (director, t) => {
              director.to('you', 1.42, -0.42, { v: 2.5, face: -0.9 });
              const n = t({ shot: null });
              await director.wait(1);
              director.s.hide('spark');
              director.s.light.b = null;
              director.s.W.tvOn.visible = false;
              await n;
            },
            async (director, t) => {
              await director.to('papa', 0.56, -0.5, { v: 2.5, face: 0.7 });
              director.look('you', 'papa');
              await t({ shot: director.two('papa', 'you', { pad: 0.85, h: 1.85, y: 0.92 }), act: 'open' });
            },
            async (director, t) => {
              const n = t({ shot: director.free([0.4, 1.3, 3.3], [1.45, 0.85, -1], 38) });
              director.face('papa', 1.9, false);
              director.act('papa', 'pick', { dur: 1.4 });
              await director.wait(0.9);
              director.s.W.octo.visible = false;
              director.sfx('click');
              director.put('cooker', 2.46, 0.85, -0.62, -0.9);
              director.s.W.tvOn.visible = false;
              await director.to('papa', 1.86, -0.92, { v: 1.5, face: 1.3, open: false });
              director.act('papa', 'reach', { at: [2.4, 1, -0.65], dur: 1.2 });
              director.mood('you', 'sad');
              await n;
            },
          ],
        },
      ],
    },
    r_alarm: {
      tone: 'tense',
      near: 'migo',
      still: 2.2,
      set(director) {
        const t = smokyRoom(director, 0.35);
        director.music('hush');
        t.sink = -0.45;
        t.smoke.u.drop.value = -0.45;
        director.on({
          you: [-1.02, -0.02, 0.7, { low: ['sit', { h: 0.68 }], mood: 'sleepy' }],
          migo: [0.22, 0.3, 0, { low: ['sit', { h: 0.03 }], mood: 'sleepy' }],
        });
        director.cam(director.free([0.7, 1.62, -0.35], [0.9, 2.02, -1.7], 36));
      },
      cues: [
        async (director, t) => {
          director.s.W.smoke.set(0.9);
          await t({ shot: null, c: '#e23d28', y: 0.62 });
        },
        async (director, t) => {
          director.music('tense');
          director.s.W.sink = -0.36;
          director.mood('you', 'sleepy');
          director.act('you', 'wipe', { dur: 1.6 });
          const n = t({ shot: director.free([-0.35, 1.15, 3], [-0.98, 0.95, -0.2], 35) });
          await director.wait(2);
          director.mood('you', 'surprised');
          director.look('you', director.V(0.9, 2.1, -1.7));
          await n;
        },
        async (director, t) => {
          director.mood('migo', 'afraid');
          director.look('migo', 'you');
          director.look('you', 'migo');
          await t({ shot: director.free([0, 0.85, 2.9], [0.2, 0.52, 0.2], 35), act: 'shiver' });
        },
      ],
      hold(director) {
        const t = director.A('you');
        if (t.pose === 'sit') {
          t.low(null);
          t.pos.set(director.X - 0.55, 0, 0.34);
          director.face('you', 0.5);
        }
        director.look('you', 'migo');
        director.mood('you', 'worried');
        director.s.W.sink = -0.16;
        director.cam(director.group(['you', 'migo'], { pad: 0.85, h: 1.35, y: 0.62 }), 0.5);
      },
      ways: [
        {
          like: /crawl|low|gapang|baba|down|door|pinto|get out|labas|wake|knees|yuko/,
          bond: { migo: 1 },
          you: async (e, t) => {
            await t({ shot: null, act: 'shake' });
          },
          cues: [
            async (director, t) => {
              const n = director.s.W;
              n.sink = 0.1;
              for (const [i, o, s, a] of [
                ['you', -0.1, 0.55, 1.2],
                ['migo', -0.72, 0.78, 1.2],
              ]) {
                const r = director.A(i);
                r.low(...CRAWL);
                r.pos.x = director.X + o;
                r.pos.z = s;
                r.yawT = a;
              }
              await director.wait(0.5);
              director.to('you', 0.42, 0.22, { v: 0.36 });
              director.to('migo', -0.18, 0.5, { v: 0.36 });
              await t({ shot: director.group(['migo', 'you'], { pad: 1.02, h: 1, y: 0.5, dx: 0.22, up: 0.05 }) });
            },
            async (director, t) => {
              director.look('you', director.V(0.91, 0.8, -1.7));
              director.look('migo', director.V(0.91, 0.8, -1.7));
              await t({ shot: director.free([1.25, 0.95, 1.9], [0.9, 0.88, -1.7], 36), act: null });
            },
          ],
        },
        {
          like: /hide|tago|under|ilalim|bed|kama/,
          bond: { migo: 1, papa: -1 },
          you: { act: null },
          cues: [
            async (director, t) => {
              const n = director.s.W;
              for (const [i, o, s, a] of [
                ['you', -1.6, -0.5, 0.12],
                ['migo', -0.98, -0.42, -0.05],
              ]) {
                const r = director.A(i);
                r.pos.set(director.X + o, 0, s);
                r.yaw = r.yawT = a;
                r.low(...CRAWL_FLAT, true);
                director.mood(i, 'afraid');
              }
              director.look('you', 'cam');
              director.look('migo', 'cam');
              n.sink = 0.16;
              director.glow('a', { p: [-0.9, 0.5, 1.9], c: '#9fb4ff', i: 1.5, d: 4 });
              await t({
                shot: director.free([-1, 0.5, 3.7], [-1.26, 0.48, -0.4], 43, {
                  to: [
                    [-1.1, 0.46, 3.2],
                    [-1.27, 0.45, -0.4],
                  ],
                  sec: 5,
                }),
              });
            },
            async (director, t) => {
              const n = director.s.W;
              n.doorT = 1;
              director.sfx('door');
              director.on({ papa: [0.88, -1.15, -0.6, { mood: 'afraid', low: ['crawl', {}] }] });
              director.s.W.sink = 0.02;
              director.look('you', 'papa');
              director.look('migo', 'papa');
              director.look('papa', director.V(-1.2, 0.4, -0.4));
              await t({ shot: director.free([0.15, 0.78, 2.5], [0.66, 0.6, -0.9], 37), act: null });
            },
            async (director, t) => {
              director.to('papa', -0.16, -0.26, { v: 0.9, face: -0.9 });
              await director.wait(0.9);
              for (const [n, i, o] of [
                ['you', -0.86, 0.66],
                ['migo', -0.34, 0.86],
              ]) {
                const s = director.A(n);
                s.low(...CRAWL);
                s.go(director.X + i, o, 0.9);
              }
              director.act('papa', 'reach', { at: [-0.9, 0.4, 0.4], dur: 2 });
              await t({ shot: director.free([0.15, 0.8, 3.7], [-0.55, 0.55, 0.2], 37) });
              director.face('you', 0.7);
              director.face('migo', 0.3);
              director.look('you', 'papa');
              director.look('migo', 'papa');
            },
          ],
        },
      ],
    },
    r_door: {
      tone: 'tense',
      frame: (director) => director.free([1.15, 0.95, 2.9], [0.52, 0.66, -0.8], 37),
      aside: [[/\b(window|bintana)\b/, 'That could be another way out. But what about this door?']],
      near: 'migo',
      set(director) {
        const t = smokyRoom(director, 1);
        director.music('tense');
        t.sink = 0.04;
        t.smoke.u.drop.value = 0.04;
        t.hall.material.color.set('#3a2a2c');
        director.on({
          you: [0.18, 0.3, 2.3, { low: CRAWL, mood: 'worried', open: false }],
          migo: [-0.46, 0.66, 2.1, { low: CRAWL, mood: 'worried', open: false }],
        });
        director.cam(director.free([0.15, 0.95, 4.2], [0.4, 0.74, -0.6], 37));
      },
      cues: [
        async (e, t) => {
          e.to('you', 0.74, -0.82, { v: 0.55, face: 1.9, open: false });
          e.to('migo', 0.02, -0.46, { v: 0.55, face: 1.6, open: false });
          await t({ shot: null });
        },
        async (director, t) => {
          director.A('you').yawT = 1.05;
          director.look('you', director.V(1.2, 0.9, -1.2));
          await t({ shot: director.free([0.95, 0.7, 2.5], [0.92, 0.58, -0.7], 33) });
        },
      ],
      hold(director) {
        director.cam(director.free([1.15, 0.95, 2.9], [0.52, 0.66, -0.8], 37), 0.5);
      },
      ways: [
        {
          like: /touch|hawak|feel|salat|back of|hand|kamay|check|hot|first|init/,
          bond: { migo: 1 },
          you: async (director, t) => {
            const n = director.A('you');
            n.low(null);
            n.pos.set(director.X + 0.4, 0, -1.28);
            n.yawT = 1.45;
            director.act('you', 'crouch', { hold: true });
            director.act('you', 'reach', { at: [0.86, 0.74, -1.62], hold: true });
            director.look('you', director.V(0.95, 0.8, -1.6));
            director.A('migo').go(director.X - 0.15, -0.3, 1);
            director.A('migo').go(director.X - 0.75, -0.1, 1);
            await t({ shot: director.free([0.72, 0.88, 1.5], [0.66, 0.7, -1.4], 34), act: null });
          },
          cues: [
            async (director, t) => {
              const n = director.s.W;
              const i = t({ shot: null });
              await director.wait(1.7);
              director.A('you').release();
              n.doorT = 0.75;
              director.sfx('creak');
              n.puff.set(0.5);
              director.A('you').low(...CRAWL);
              director.A('you').pos.set(director.X - 0.22, 0, -0.72);
              director.A('you').yawT = 1.8;
              director.cam(director.free([1.15, 0.92, 2.2], [0.86, 0.8, -1.5], 38), 0.6);
              await i;
            },
            async (director, t) => {
              director.on({ papa: [0.9, -2.18, 0, { low: CRAWL, mood: 'worried' }] });
              director.look('papa', 'you');
              director.look('you', 'papa');
              director.look('migo', 'papa');
              director.act('papa', 'wave', { dur: 2.4 });
              director.mood('you', 'sure');
              await t({ shot: director.free([1.05, 0.76, 1.9], [0.9, 0.62, -1.9], 34), act: null });
              await director.wait(0.4);
            },
          ],
        },
        {
          like: /pull|hila|open|buksan|fast|bilis|quick|yank|out|run/,
          bond: { migo: 0 },
          you: async (director, t) => {
            const n = director.A('you');
            n.low(null);
            n.pos.set(director.X + 0.62, 0, -1.1);
            n.yawT = 1.9;
            director.act('you', 'reach', { at: [1.18, 0.86, -1.6], hold: true });
            director.A('migo').go(director.X - 0.2, -0.2, 1);
            await t({ shot: director.free([1.35, 1, 1.9], [0.74, 0.76, -1.3], 38), act: null });
          },
          cues: [
            async (director, t) => {
              const n = director.s.W;
              n.doorT = 1.05;
              director.sfx('slam');
              director.A('you').release();
              n.puff.set(1, true);
              director.shake(0.5);
              director.act('you', 'stumble', { dur: 2 });
              director.mood('you', 'afraid');
              director.to('you', 0.36, -0.62, { v: 1.6, face: 1.6, open: false });
              await t({ shot: null });
            },
            async (director, t) => {
              director.act('you', 'cough', { dur: 2.6 });
              director.act('migo', 'cough', { dur: 2.6 });
              await t({ shot: director.group(['migo', 'you'], { pad: 0.95, h: 1.4, y: 0.62 }), c: '#5b6f94' });
            },
            async (director, t) => {
              director.s.W.puff.set(0.5);
              director.A('you').low(...CRAWL);
              director.on({ papa: [0.9, -2.18, 0, { low: CRAWL, mood: 'worried' }] });
              director.look('papa', 'you');
              director.look('you', 'papa');
              director.look('migo', 'papa');
              director.act('papa', 'wave', { dur: 3 });
              director.A('you').pos.set(director.X + 0.02, 0, -0.92);
              director.A('you').path = null;
              director.A('you').yawT = 1.75;
              director.A('migo').pos.set(director.X - 0.55, 0, -0.45);
              director.A('migo').low(...CRAWL);
              director.A('migo').yawT = 1.6;
              director.cam(director.free([1.3, 0.9, 2.3], [0.72, 0.62, -1.6], 40));
              director.to('you', 0.16, -0.95, { v: 0.35 });
              await t({ shot: null });
              await director.wait(0.3);
            },
          ],
        },
      ],
    },
    r_out: {
      tone: 'tense',
      near: 'papa',
      set(director) {
        const t = burningYard(director);
        director.music('storm');
        t.doorT = t.doorK = 1;
        t.gush.set(0.45, true);
        director.on({
          you: [-0.02, -1.62, 0.2, { mood: 'worried' }],
          migo: [0.22, -2.16, 0.2, { mood: 'afraid' }],
          mama: [0.05, -2.75, 0.2, { mood: 'worried' }],
          lola: [0.12, -3.35, 0.1, { mood: 'worried' }],
          papa: [0.12, -4.05, 0.1, { mood: 'worried' }],
        });
        director.cam(director.free([1.4, 1.35, 8.6], [1, 1.55, -1], 42));
      },
      cues: [
        async (e, t) => {
          for (const [i, o, s, a, r] of [
            ['you', 0.12, 0.1, 0.5, 2],
            ['migo', 0.58, 0.22, 0.3, 2],
            ['mama', 1.02, -0.3, 0.2, 2],
            ['lola', -0.98, -0.02, 0.6, 1.7],
            ['papa', -0.5, -0.26, 0.6, 2.1],
          ]) {
            e.to(i, o, s, { v: r, face: a });
          }
          const n = t({ shot: null });
          await e.wait(3.3);
          e.eyes(e.V(8, 2.4, -2));
          e.cam(
            e.free([3.4, 1.45, 7.4], [6.2, 2, -2.4], 46, {
              to: [
                [3.8, 1.45, 7],
                [7.4, 2.2, -2.6],
              ],
              sec: 4,
            }),
            0.8,
          );
          await n;
        },
        async (e, t) => {
          e.eyes('papa');
          await t({ shot: e.full('papa', { w: 1.6, h: 1.9, abs: 0.15 }), act: 'point', ao: { at: [-4.4, 1.2, 5.6] } });
        },
        async (director, t) => {
          director.look('migo', 'you');
          director.look('you', 'migo');
          await t({ shot: director.cu('migo', { w: 1.1 }), act: 'open' });
        },
      ],
      hold(director) {
        director.look('you', director.V(0, 1, -2.3));
        director.cam(director.group(['papa', 'you', 'migo'], { pad: 0.7, h: 1.8, y: 0.92 }), 0.5);
      },
      ways: [
        {
          sure: /\b(firefighters?|firem[ae]n|bumbero|911)\b/,
          like: /meeting|tree|mango|puno|tell|papa|sabihin|firefighter|bumbero|stay out|across/,
          bond: { papa: 1, migo: 1 },
          you: async (director, t) => {
            for (const [n, i, o] of [
              ['papa', -2.4, 3],
              ['mama', -1.2, 3.2],
              ['lola', -1.9, 2.4],
            ]) {
              director.to(n, i, o, { v: 1.9 });
            }
            director.face('you', 'papa');
            director.look('you', 'papa');
            director.on(MEETING_SPOTS);
            director.s.W.gush.set(0);
            director.look('you', 'papa');
            director.look('migo', 'papa');
            director.look('papa', 'you');
            await t({ shot: director.group(['papa', 'you', 'migo'], MEETING_FRAME), act: 'open' });
          },
          cues: [
            async (director, t) => {
              await t({ shot: director.two('papa', 'you', { pad: 0.85, h: 1.85, y: 0.95 }), act: 'nod' });
              director.act('papa', 'hug', { with: 'you', dur: 2.4 });
              await director.wait(0.7);
            },
          ],
        },
        {
          like: /run|back|balik|inside|loob|get|kunin|bantay|dog|aso|save|rescue|kitchen/,
          bond: { papa: -1 },
          you: async (director, t) => {
            const n = t({ shot: director.cu('you', { abs: -0.5, w: 1.05 }), act: null });
            await director.wait(0.8);
            director.to('you', 0.05, -1.35, { v: 2.8, face: 2.9, open: false });
            await n;
          },
          cues: [
            async (director, t) => {
              director.s.W.gush.set(1, true);
              director.mood('you', 'afraid');
              director.act('you', 'stumble', { dur: 2.5 });
              director.sfx('whoosh2');
              director.A('migo').go(director.X + 0.95, 0.35, 1.5);
              director.to('you', 0.2, -0.78, { v: 1.2, face: 0.2 });
              await t({ shot: director.free([0.6, 1.1, 3.6], [0.16, 0.95, -1.6], 38) });
            },
            async (director, t) => {
              director.act('you', 'cough', { dur: 2.4 });
              await t({ shot: null, c: '#5b6f94' });
            },
            async (e, t) => {
              e.to('papa', -0.18, -0.45, { v: 2.8, face: 'you' });
              await t({ shot: e.group(['papa', 'you'], { pad: 0.9, h: 1.85, y: 0.95 }), act: 'open' });
            },
            async (e, t) => {
              e.arms('papa', 'you');
              e.to('papa', -0.6, 1.2, { v: 1.8, face: 0.1 });
              const n = t({ shot: e.free([0.1, 1.25, 6.8], [-0.3, 1.05, -0.2], 38) });
              await e.wait(2.2);
              e.armsEnd('papa', 'you');
              await n;
            },
          ],
        },
      ],
    },
    r_call: {
      tone: 'tense',
      near: 'mama',
      set(director) {
        burningYard(director);
        director.music('storm');
        director.on(MEETING_SPOTS);
        for (const t of ['you', 'mama', 'papa', 'lola']) {
          director.mood(t, 'worried');
        }
        director.mood('migo', 'afraid');
        director.act('mama', 'look');
        director.cam(director.group(['papa', 'you', 'migo', 'mama', 'lola'], { pad: 0.7, h: 1.9, y: 1, max: 2.9 }));
      },
      cues: [
        async (e, t) => {
          await t({ shot: e.full('mama', { w: 1.6, h: 1.85, abs: -0.1 }), act: 'shrug' });
        },
        async (director, t) => {
          director.cam(director.free([-1.9, 1.15, 11], [-2.1, 0.95, 5.9], 36));
          director.on({ neighbor: [0.9, 6.3, -1.2, { mood: 'worried' }] });
          director.give('phone', 'neighbor', { hand: 'R', z: 0.3 });
          director.s.thing('phone').userData.lit(true);
          director.to('lola', -0.72, 5.35, { v: 0.9, face: -0.7 });
          director.to('mama', -1.22, 5.25, { v: 1.2, face: -0.6 });
          await director.to('neighbor', -1.6, 6.24, { v: 1.9, face: -0.9 });
          director.eyes('neighbor');
          director.face('you', 0.9);
          await t({ shot: director.group(['you', 'migo', 'neighbor'], { pad: 0.7, h: 1.8, y: 0.92 }), act: null });
        },
        async (director, t) => {
          director.give('phone', 'you', { both: true, gap: 0.06, y: 0.66, z: 0.22, rx: -0.5 });
          director.s.thing('phone').userData.lit(true);
          director.look('you', director.s.thing('phone').position);
          await t({ shot: director.cu('you', { abs: 0.1, w: 1.05, h: 0.9, dy: -0.1 }) });
        },
      ],
      hold(director) {
        director.cam(director.group(['you', 'migo', 'neighbor'], { pad: 0.7, h: 1.75, y: 0.88 }), 0.5);
      },
      ways: [
        {
          like: /911|call|tawag|fire|sunog|help|tulong|emergency|hotline|bumbero/,
          bond: { mama: 1 },
          you: async (director, t) => {
            director.give('phone', 'you', { hand: 'R', x: -0.235, y: 0.96, z: 0.05 });
            director.look('you', director.V(6, 1.6, -2));
            director.face('you', 0.4);
            await t({ shot: director.cu('you', { abs: 0.1, w: 1.1, h: 0.95 }), act: null });
          },
          cues: [
            async (e, t) => {
              fireTruckArrives(e, 2.3);
              e.eyes(e.V(6, 1.2, 2.3));
              await t({ shot: e.free([1.5, 1.5, 12.2], [2.5, 1.45, 2.2], 42), c: '#e23d28' });
            },
            async (director, t) => {
              for (const i of ['you', 'migo', 'mama', 'papa', 'lola', 'neighbor']) {
                director.mood(i, 'happy');
              }
              const n = t({ shot: null });
              await director.wait(2.1);
              director.act('migo', 'cheer');
              director.act('mama', 'heart');
              director.cam(director.group(['papa', 'you', 'migo', 'neighbor'], MEETING_FRAME));
              await n;
              await director.wait(0.6);
            },
          ],
        },
        {
          like: /video|film|post|record|facebook|tiktok|upload|picture|photo|online/,
          bond: { mama: -1 },
          you: async (director, t) => {
            director.give('phone', 'you', { both: true, gap: 0.05, y: 0.92, z: 0.3, off: [0, 0.05, 0] });
            director.look('you', director.s.thing('phone').position);
            director.face('you', 0.5);
            await t({ shot: director.cu('you', { abs: 0, w: 1.15, h: 0.95 }), act: null });
          },
          cues: [
            async (director, t) => {
              director.to('mama', -2.06, 5.62, { v: 2.5, face: 'you' });
              director.to('migo', -1.52, 6.4, { v: 1.5, face: -0.8 });
              await director.wait(0.4);
              director.look('you', 'mama');
              director.mood('you', 'sad');
              await t({ shot: director.two('you', 'mama', { pad: 0.85, h: 1.8, y: 0.95 }), act: 'open' });
            },
            async (director, t) => {
              director.give('phone', 'neighbor', { hand: 'R', x: -0.2, y: 1.2, z: 0.06 });
              director.look('neighbor', director.V(6, 1.6, -2));
              director.face('neighbor', 0.3);
              const n = t({ shot: director.group(['you', 'neighbor'], { pad: 0.85, h: 1.8, y: 0.95 }) });
              await director.wait(1.8);
              director.sfx('siren');
              fireTruckArrives(director, 3);
              director.eyes(director.V(6, 1.2, 2.3));
              director.cam(director.free([1.5, 1.5, 12.2], [2.5, 1.45, 2.2], 42), 0.8);
              await n;
              await director.wait(1);
            },
          ],
        },
      ],
    },
    r_fire: {
      tone: 'tense',
      near: 'migo',
      set(director) {
        const t = burningYard(director, 0.9);
        director.music('tense');
        t.crowd(true);
        parkedFireTruck(director);
        hoseTeam(director);
        director.on({ ...MEETING_SPOTS, firefighter: [2.9, 3.8, -1.3, { open: false }] });
        director.eyes(director.V(6, 1.6, -1));
        director.cam(
          director.free([4.5, 1.5, 8.8], [5.7, 1.65, -0.6], 42, {
            to: [
              [4.9, 1.45, 7.4],
              [6.2, 1.8, -1.4],
            ],
            sec: 6,
          }),
        );
      },
      cues: [
        { shot: null },
        async (director, t) => {
          director.A('firefighter').pos.set(director.X - 0.3, 0, 5);
          director.to('mama', -1.02, 5.3, { v: 1.6, face: -0.6 });
          director.to('lola', -0.5, 5.45, { v: 0.9, face: -0.7 });
          await director.to('firefighter', -1.58, 6.12, { v: 2.2, face: -0.8 });
          director.eyes('firefighter');
          await t({
            shot: director.group(['papa', 'you', 'migo', 'firefighter'], { pad: 0.62, h: 1.9, y: 0.98 }),
            act: 'talkB',
          });
        },
        async (director, t) => {
          director.look('firefighter', 'papa');
          director.look('papa', 'firefighter');
          const n = t({
            shot: director.full('papa', { w: 1.6, h: 1.9, abs: 0.1 }),
            act: 'point',
            ao: { at: [0, 1, -2.3] },
          });
          await director.wait(2.2);
          director.act('firefighter', 'nod');
          director.to('firefighter', 0.2, 3.2, { v: 2.6 });
          await n;
        },
        async (director, t) => {
          director.look('migo', director.V(4, 1.2, 2.3));
          director.look('you', 'migo');
          await t({ shot: director.two('you', 'migo', { pad: 0.8, h: 1.35, y: 0.66 }), act: 'hop' });
        },
      ],
      hold(director) {
        director.look('migo', 'you');
        director.cam(director.two('you', 'migo', { pad: 0.82, h: 1.4, y: 0.68 }), 0.5);
      },
      ways: [
        {
          like: /stay|dito|here|back|family|layo|far|space|let them|work|wait/,
          bond: { migo: 2 },
          you: async (e, t) => {
            e.hands('you', 'migo');
            await t({ shot: e.two('you', 'migo', { pad: 0.78, h: 1.35, y: 0.66 }), act: 'shake' });
            e.handsEnd();
          },
          cues: [
            async (director, t) => {
              director.blaze(0.12);
              const n = t({ shot: director.free([4.9, 1.45, 7.6], [6.2, 1.8, -1.4], 42) });
              await director.wait(2.4);
              stopHose(director);
              director.blaze(0);
              director.s.W.gush.set(0.45, true);
              const i = director.A('firefighter');
              i.pos.set(director.X, 0, -2);
              i.yaw = i.yawT = 0;
              carryDog(director);
              director.music('soft');
              director.to('firefighter', 0.04, -0.98, { v: 0.42 });
              director.cam(director.free([0.4, 1.14, 1.3], [0.02, 1.04, -1.9], 47));
              await director.wait(3.4);
              for (const o of ['you', 'migo', 'mama', 'papa', 'lola']) {
                director.mood(o, 'joy');
              }
              director.eyes(director.V(0, 1.2, 0));
              director.cam(director.group(['papa', 'you', 'migo', 'mama'], MEETING_FRAME));
              director.act('migo', 'hop');
              await n;
              await director.wait(0.5);
            },
            async (director, t) => {
              director.s.W.gush.set(0.2);
              director.A('firefighter').pos.set(director.X - 1.3, 0, 4.9);
              await director.to('firefighter', -1.52, 6.12, { v: 1.8, face: -0.55 });
              director.eyes('bantay');
              for (const i of ['you', 'migo', 'mama', 'papa', 'lola']) {
                director.mood(i, 'joy');
              }
              await t({
                shot: director.group(['you', 'migo', 'firefighter'], { pad: 0.7, h: 1.9, y: 0.95 }),
                act: null,
              });
            },
            async (director, t) => {
              const n = director.A('bantay');
              const i = director.A('firefighter');
              delete director.s.free.dog;
              i.holdR = i.holdL = null;
              n.pos.y = 0;
              n.sitT = 0;
              n.pos.x = director.X - 1.8;
              n.pos.z = 6.7;
              n.go(director.X - 1.92, 6.78, 1.5);
              director.act('bantay', 'bark', { n: 3 });
              director.music('warm');
              director.face('migo', 'bantay');
              director.act('migo', 'crouch', { hold: true });
              director.look('bantay', 'migo');
              director.act('you', 'clap');
              await t({ shot: director.free([-2.1, 0.85, 10], [-2.18, 0.6, 6.4], 34), act: null });
              await director.wait(0.6);
            },
          ],
        },
        {
          like: /closer|lapit|watch|hose|truck|go see|tingin|cool|panood/,
          bond: { migo: 1 },
          you: async (e, t) => {
            const n = t({ shot: e.two('you', 'migo', { pad: 0.8, h: 1.35, y: 0.66 }), act: 'hop' });
            await e.wait(1.2);
            e.cam(e.free([-1.55, 1.2, 11.2], [-1.75, 0.84, 6.2], 38));
            e.to('you', 1.4, 6.35, { v: 2.5 });
            e.to('migo', 1.1, 6.55, { v: 2.3 });
            await n;
          },
          cues: [
            async (director, t) => {
              director.A('you').pos.set(director.X + 3.1, 0, 3.9);
              director.A('migo').pos.set(director.X + 2.6, 0, 4.1);
              director.to('you', 3.72, 3.05, { v: 1.6, face: 0.9 });
              director.to('migo', 3.26, 3.25, { v: 1.6, face: 0.9 });
              director.A('firefighter').pos.set(director.X + 5.2, 0, 2.4);
              director.cam(director.free([3.7, 1.25, 8.8], [4.05, 1.02, 2.6], 38));
              await director.wait(0.7);
              director.to('firefighter', 4.48, 2.75, { v: 2, face: -0.9 });
              director.mood('you', 'surprised');
              director.mood('migo', 'surprised');
              director.look('you', 'firefighter');
              director.look('migo', 'firefighter');
              await t({ shot: null, act: 'open' });
            },
            async (director, t) => {
              director.on({ you: MEETING_SPOTS.you, migo: MEETING_SPOTS.migo });
              director.mood('you', 'sad');
              const n = t({ shot: director.group(['papa', 'you', 'migo', 'mama'], MEETING_FRAME) });
              await director.wait(2.1);
              director.blaze(0);
              stopHose(director);
              director.A('firefighter').pos.set(director.X - 1.2, 0, 4.8);
              carryDog(director);
              director.music('warm');
              director.to('mama', -1.02, 5.3, { v: 1.6, face: -0.6 });
              director.to('firefighter', -1.52, 6.12, { v: 1.6, face: -0.55 });
              director.eyes('bantay');
              for (const o of ['you', 'migo', 'mama', 'papa', 'lola']) {
                director.mood(o, 'joy');
              }
              director.cam(director.group(['you', 'migo', 'firefighter'], { pad: 0.75, h: 1.9, y: 0.95 }), 0.7);
              await n;
              await director.wait(0.8);
            },
          ],
        },
      ],
    },
    r_after: {
      near: 'lola',
      set(director) {
        const t = director.s.place('yard');
        director.sky('morning');
        director.music('soft');
        t.loose.visible = false;
        t.burn(true);
        t.doorT = t.doorK = 1;
        director.on({
          you: [-0.05, -1.92, 0.15, { low: ['sit', { h: 0.15 }], mood: 'sad' }],
          bantay: [0.52, -1.35, 0.1],
          lola: [-1.55, -0.95, 0.8],
          mama: [-2.15, -0.55, 0.7],
          papa: [2.9, -0.9, 0.9],
        });
        director.A('bantay').sitT = director.A('bantay').sit = 1;
        director.act('papa', 'look', { dur: 4 });
        director.cam(
          director.free([5.2, 1.6, 8.6], [6.4, 1.7, -2], 46, {
            to: [
              [2.2, 1.4, 7.4],
              [1.5, 1.25, -2],
            ],
            sec: 6.5,
          }),
        );
      },
      cues: [
        { shot: null },
        async (director, t) => {
          director.look('bantay', 'you');
          await t({ shot: director.free([0.45, 0.85, 1.9], [0.06, 0.62, -1.7], 34) });
        },
        async (director, t) => {
          director.mood('lola', 'tender');
          await director.to('lola', -0.66, -1.3, { v: 0.9, face: 0.8 });
          director.look('lola', 'you');
          director.look('you', 'lola');
          await t({ shot: director.free([-0.1, 1.15, 2.9], [-0.32, 0.8, -1.5], 36), act: null });
        },
      ],
      hold(director) {
        director.cam(director.free([0, 1.1, 3.1], [-0.24, 0.74, -1.5], 36), 0.5);
      },
      ways: [
        {
          like: /tell|sabihin|share|talk|feel|scared|takot|lola|mama|say/,
          bond: { lola: 1, mama: 1 },
          you: async (director, t) => {
            await t({ shot: director.cu('you', { abs: -0.1, w: 1.05 }), act: null });
          },
          cues: [
            async (director, t) => {
              director.act('lola', 'pat', { with: 'you', dur: 3 });
              await t({ shot: director.free([-0.1, 1.15, 2.9], [-0.32, 0.82, -1.5], 36), act: null });
            },
            async (director, t) => {
              director.A('mama').pos.set(director.X + 1.5, 0, -0.9);
              await director.to('mama', 0.72, -1.46, { v: 1.4, face: -0.4 });
              director.A('bantay').go(director.X + 0.3, -0.95, 1);
              director.give('plan', 'mama', { both: true, gap: 0.15, y: 1, z: 0.3, off: [0, 0.02, 0], rx: -0.15 });
              director.look('you', director.s.thing('plan').position);
              director.mood('you', 'happy');
              director.music('warm');
              director.A('bantay').sitT = 1;
              await t({ shot: director.group(['lola', 'you', 'mama'], { pad: 0.7, h: 1.75, y: 0.9 }), act: null });
            },
          ],
        },
        {
          like: /keep|myself|inside|secret|sarili|tago|hide|nothing|wala|quiet/,
          bond: { lola: 0 },
          you: async (director, t) => {
            await t({ shot: director.cu('you', { abs: 0.1, w: 1.05 }), act: null });
          },
          cues: [
            async (director, t) => {
              director.jump('room', 'clear', 'hush', {
                you: [-1.02, 0.02, 0.6, { low: ['sit', { h: 0.68 }], mood: 'sad' }],
                bantay: [-0.25, 0.3, 0.1],
              });
              shared.power.value = 0;
              director.s.W.bedroom(true);
              director.A('bantay').lowT = director.A('bantay').low = 1;
              director.glow('a', { p: [-0.6, 1.5, 1.6], c: '#9fb4ff', i: 1.6, d: 5 });
              await t({
                shot: director.free([0.05, 1.15, 3.4], [-0.82, 0.92, -0.3], 36, {
                  to: [
                    [-0.15, 1.1, 2.9],
                    [-0.9, 0.95, -0.3],
                  ],
                  sec: 5,
                }),
              });
            },
            async (director, t) => {
              director.s.W.doorT = 1;
              director.on({ lola: [0.62, -1.15, -0.8, { mood: 'tender' }] });
              director.look('lola', 'you');
              director.look('you', 'lola');
              await director.to('lola', -0.22, 0.02, { v: 0.9, face: -0.9 });
              await t({ shot: director.two('you', 'lola', { pad: 0.85, h: 1.5, y: 0.95 }), act: 'heart' });
              director.mood('you', 'tender');
              await director.wait(0.4);
            },
          ],
        },
      ],
    },
  },
  ending(director, t, n) {
    const i = director.s.place('yard');
    director.sky('morning');
    i.loose.visible = false;
    i.burn(true);
    i.doorT = i.doorK = 1;
    director.music('warm');
    const o = n === 'hero' || n === 'safe';
    const s = o ? 'grin' : 'worried';
    const a = n === 'hero' || n === 'back';
    director.on({
      you: [-0.18, 0.22, 0.05, { mood: n === 'hero' ? 'proud' : o ? 'happy' : 'worried' }],
      migo: [0.26, 0.4, -0.1, { mood: o ? 'joy' : 'worried' }],
      mama: [n === 'lucky' ? 1.04 : 0.6, -0.12, -0.35, { mood: s }],
      lola: [n === 'lucky' ? 0.64 : 1.04, 0.02, -0.5, { mood: s }],
      papa: a ? [-1.2, -0.12, 0.4, { mood: s }] : [-0.7, -0.08, 0.35, { mood: s }],
      bantay: [0.62, 0.72, 0],
    });
    director.A('bantay').sitT = director.A('bantay').sit = 1;
    if (a) {
      director.on({ firefighter: [-0.74, 0.04, 0.4, { mood: s }] });
    }
    director.eyes('you');
    director.look('you', 'cam');
    director.cam(director.group(['papa', 'you', 'migo', 'mama', 'lola'], { pad: 0.6, h: 1.8, y: 0.9 }));
    if (o) {
      celebrate(director, ['migo', 'papa', 'mama', 'lola']);
    }
  },
  endCue: async (e, t, n, i) => {
    const o = ['papa', 'you', 'migo', 'mama', 'lola'];
    await e.wait(0.6);
    await t(talkTo(e, i.who));
    e.cam(e.group(o, { pad: 0.6, h: 1.8, y: 0.9 }), 0.8);
    await e.wait(1.2);
  },
};
