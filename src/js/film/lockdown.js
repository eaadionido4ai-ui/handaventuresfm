import { celebrate, talkTo } from './helpers.js';
const ON_FLOOR = ['sit', { h: 0.02 }];
const CORNER_ANGLE = -0.72;
const CORNER_SPOTS = {
  you: [2.34, 1.28, -0.75, { low: ON_FLOOR }],
  tonton: [2.72, 1.7, -1, { low: ON_FLOOR }],
  teacher: [2.02, 0.66, -0.55, { low: ON_FLOOR }],
};
const lockRoom = (director, t) => {
  const n = director.s.W;
  n.lit(false);
  n.shutT = 1;
  if (t) {
    n.shut = 1;
  }
  n.doorT = 0;
  director.sky('sunny', t ? 0 : 1.2, 'hush');
};
const cornerScene = (director) => {
  const t = director.s.place('classroom');
  lockRoom(director, true);
  director.music('hush');
  t.kids('corner');
  director.on(CORNER_SPOTS);
  director.put('sbag', 1.52, 0, 1.62, -0.5);
  for (const n of ['you', 'teacher', 'tonton']) {
    director.mood(n, 'worried');
  }
};
const CORNER_WIDE = { pad: 0.95, h: 1.35, y: 0.52, ang: CORNER_ANGLE, up: 0.12 };
const CORNER_CLOSE = { pad: 0.82, h: 1.15, y: 0.52, ang: CORNER_ANGLE, up: 0.06 };
const doorShot = (e, t) => e.free([-0.95, 1.2, 1.5], [-2.3, 1.02, -2.5], 38, t);
const courtScene = (director) => {
  const t = director.s.place('field');
  t.court.visible = true;
  t.people('court');
  director.sky('sunny');
  director.music('soft');
  return t;
};
export const lockdownFilm = {
  cover(director) {
    const t = director.s.place('classroom');
    lockRoom(director, true);
    t.kids('corner');
    director.on({
      you: [1.72, 1.55, -0.62, { low: ON_FLOOR, mood: 'sure' }],
      tonton: [2.3, 1.8, -0.9, { low: ON_FLOOR, mood: 'worried' }],
      teacher: [1.62, 0.78, -0.55, { low: ON_FLOOR, mood: 'tender' }],
    });
    director.act('you', 'shh', { hold: true });
    director.look('you', 'cam');
    director.look('tonton', 'you');
    director.look('teacher', 'you');
    director.glow('a', { p: [0.6, 1.5, 3.2], c: '#ffe8c8', i: 3, d: 6 });
    director.cam(
      director.group(['you', 'tonton', 'teacher'], { pad: 1.05, h: 1.25, y: 0.5, ang: -0.66, up: 0.1, push: 0.03 }),
    );
  },
  scenes: {
    l_alert: {
      tone: 'quiet',
      aside: [
        [
          /\b(lock|barricade|block the door|kandado|isara|close the door)\b/,
          'I will lock the door. What should you do?',
        ],
      ],
      near: 'teacher',
      set(director) {
        const t = director.s.place('classroom');
        director.sky('sunny', 0, 'day');
        director.music('play');
        t.kids('chair');
        t.chairs[0].visible = t.chairs[1].visible = false;
        director.put('pot', 0.1, 0.665, 0.4);
        director.s.thing('pot').scale.setScalar(0.62);
        director.put('crayons', -0.22, 0.668, 0.46);
        director.put('papers', 1.08, 0.668, 0.4, 0.2);
        director.on({ you: [0.02, 0.98, 0.35], tonton: [0.82, 0.96, -0.5], teacher: [-1.5, -0.4, 0.9] });
        director.act('you', 'reach', { at: [0.08, 0.86, 0.56], dur: 3 });
        director.look('you', director.s.thing('pot').position);
        director.look('tonton', director.s.thing('pot').position);
        director.cam(
          director.free([0.75, 1.5, 7], [0.55, 1.08, -0.2], 38, {
            to: [
              [0.55, 1.3, 5.6],
              [0.45, 0.95, 0.1],
            ],
            sec: 6,
          }),
        );
      },
      cues: [
        { shot: null },
        async (director, t) => {
          director.music('hush');
          const n = director.V(0.45, 2.4, -2.4);
          for (const o of ['you', 'tonton', 'teacher']) {
            director.look(o, n);
            director.mood(o, 'surprised');
          }
          const i = t({ shot: director.free([0.55, 1.75, 0.8], [0.45, 2.22, -2.4], 36) });
          await director.wait(3.4);
          director.cam(director.two('you', 'tonton', { pad: 0.85, h: 1.55, y: 0.78 }));
          await i;
        },
        async (director, t) => {
          director.mood('teacher', 'sure');
          director.look('teacher', 'you');
          director.look('you', 'teacher');
          director.look('tonton', 'teacher');
          await t({
            shot: director.full('teacher', { w: 1.6, h: 1.85, abs: 0.15 }),
            act: 'point',
            ao: { at: [2.7, 0.9, 1.2] },
          });
        },
        async (director, t) => {
          director.look('tonton', director.V(1.2, 1.6, -2.4));
          director.look('you', 'tonton');
          await t({
            shot: director.two('you', 'tonton', { pad: 0.82, h: 1.5, y: 0.78 }),
            act: 'point',
            ao: { at: [1.2, 1.5, -2.4] },
          });
        },
      ],
      hold(director) {
        director.look('you', 'tonton');
        director.cam(director.two('you', 'tonton', { pad: 0.82, h: 1.5, y: 0.78 }), 0.5);
      },
      ways: [
        {
          like: /corner|sulok|quiet|tahimik|follow|teacher|class|go with|sit|hide|tago/,
          bond: { teacher: 1, tonton: 1 },
          you: async (e, t) => {
            e.face('you', 'tonton');
            await t({ shot: e.two('you', 'tonton', { pad: 0.78, h: 1.4, y: 0.8 }), act: 'shh' });
            e.hands('you', 'tonton');
            e.to('tonton', 2.2, 1.25, { v: 1 });
            e.to('you', 1.6, 1.28, { v: 1 });
            await e.wait(0.9);
            e.handsEnd();
          },
          cues: [
            async (director, t) => {
              const n = director.A('teacher');
              const i = director.s.W;
              director.off('you', 'tonton');
              i.kids(null);
              n.pos.set(director.X - 1.85, 0, -1.35);
              director.to('teacher', -2.02, -1.85, { v: 1, face: 2.6, open: false });
              director.cam(doorShot(director));
              const o = t({ shot: null });
              await director.wait(0.8);
              director.act('teacher', 'reach', { at: [-2.02, 0.98, -2.42], dur: 1 });
              await director.wait(0.4);
              director.sfx('lock');
              await director.wait(0.7);
              director.cam(director.free([0.6, 1.35, 4.6], [0.2, 1.4, -1.6], 40), 0.9);
              director.to('teacher', -0.4, -1.45, { v: 1.4, face: 2.9, open: false });
              await director.wait(0.7);
              director.sfx('click');
              lockRoom(director);
              director.sfx('cloth');
              await o;
              await director.wait(0.8);
            },
            async (director, t) => {
              cornerScene(director);
              director.look('teacher', 'you');
              director.look('you', 'teacher');
              director.look('tonton', 'teacher');
              await t({ shot: director.group(['teacher', 'you', 'tonton'], CORNER_WIDE), act: null });
            },
          ],
        },
        {
          like: /window|bintana|peek|silip|look|tingin|see|what's happening|curtain/,
          bond: { tonton: 1, teacher: -1 },
          you: async (director, t) => {
            const n = t({ shot: director.cu('you', { abs: 0.1, w: 1.15 }), act: 'nod' });
            await director.wait(1.1);
            director.cam(director.free([-0.75, 1.3, 5.6], [-0.62, 0.98, 0.4], 38));
            director.to('you', -1.15, 0.92, { v: 1.5, face: -2.6, open: false });
            await n;
          },
          cues: [
            async (director, t) => {
              const n = director.s.W;
              const i = director.A('you');
              n.kids('corner');
              director.s.hide('pot');
              director.off('tonton');
              i.pos.set(director.X + 0.26, 0, -1.94);
              i.path = null;
              i.yaw = i.yawT = 2.6;
              director.look('you', director.V(0.6, 1.5, -4));
              director.A('teacher').pos.set(director.X - 1.5, 0, -1.72);
              director.to('teacher', -0.42, -1.8, { v: 1.8, face: 1, open: false });
              director.cam(director.free([0.1, 1.28, 1.15], [-0.06, 1.05, -1.9], 42));
              await director.wait(1);
              director.face('you', -0.5);
              director.look('you', 'teacher');
              director.mood('you', 'surprised');
              await t({ shot: null, act: 'shh' });
            },
            async (director, t) => {
              const n = director.s.W;
              const i = t({ shot: director.free([0.9, 1.35, 4.8], [0.7, 1.15, -0.8], 40) });
              director.off('you');
              director.A('teacher').pos.set(director.X - 1.9, 0, -1.7);
              director.to('teacher', -0.5, -1.62, { v: 1.2 });
              director.sfx('lock');
              await director.wait(0.8);
              director.sfx('click');
              lockRoom(director);
              director.sfx('cloth');
              await director.wait(1.5);
              cornerScene(director);
              director.look('you', 'teacher');
              director.look('teacher', 'you');
              director.mood('you', 'sad');
              director.cam(director.group(['teacher', 'you', 'tonton'], CORNER_WIDE));
              await i;
              await director.wait(0.5);
            },
          ],
        },
      ],
    },
    l_phone: {
      tone: 'quiet',
      frame: (director) => director.group(['teacher', 'you', 'tonton'], CORNER_WIDE),
      near: 'teacher',
      set(director) {
        cornerScene(director);
        director.look('tonton', 'teacher');
        director.look('teacher', director.V(-2.3, 1, -2.4));
        director.cam(
          director.free([-1.4, 1.35, 5.4], [1.9, 0.75, 0.4], 38, {
            to: [
              [-0.7, 1.1, 4.6],
              [2.2, 0.6, 1],
            ],
            sec: 7,
          }),
        );
      },
      cues: [
        { shot: null },
        async (director, t) => {
          director.look('you', director.s.thing('sbag').position);
          director.mood('you', 'surprised');
          await t({ shot: director.free([0.35, 0.8, 3.25], [1.84, 0.42, 1.48], 36), c: '#5b6f94', y: 0.26 });
        },
        async (director, t) => {
          director.act('you', 'reach', { at: [1.62, 0.4, 1.62], dur: 1.2 });
          await director.wait(0.6);
          director.give('phone', 'you', { both: true, gap: 0.05, y: 0.42, z: 0.24, rx: -0.6 });
          director.s.thing('phone').userData.lit(true);
          director.glow('b', { on: 'you', c: '#cfe8ff', i: 0.13, d: 1.6 });
          director.look('you', director.s.thing('phone').position);
          await t({ shot: director.cu('you', { abs: CORNER_ANGLE, w: 1.2, h: 1, dy: -0.14 }) });
        },
        async (e, t) => {
          await t({ shot: null, act: null });
        },
      ],
      hold(director) {
        director.cam(director.group(['you', 'teacher'], CORNER_WIDE), 0.5);
      },
      ways: [
        {
          like: /silent|silence|ignore|turn off|patay|off|put away|tago|mute|quiet/,
          bond: { teacher: 1 },
          you: async (director, t) => {
            await t({ shot: director.cu('you', { abs: CORNER_ANGLE, w: 1.2, h: 1, dy: -0.12 }), act: null });
            director.s.thing('phone').userData.lit(false);
            director.s.light.b = null;
            director.sfx('click', 0.4);
            director.toss('phone', [1.52, 0.34, 1.62], 0.45, { arc: 0.08 }).then(() => director.s.hide('phone'));
            await director.wait(0.5);
          },
          cues: [
            async (director, t) => {
              director.look('teacher', 'you');
              director.look('you', 'teacher');
              director.mood('teacher', 'tender');
              await t({ shot: director.group(['teacher', 'you'], CORNER_WIDE), act: 'nod' });
            },
          ],
        },
        {
          like: /text|chat|message|reply|post|tell everyone|group|send|type|online/,
          bond: { teacher: -1 },
          you: async (director, t) => {
            await t({ shot: director.cu('you', { abs: CORNER_ANGLE, w: 1.2, h: 1, dy: -0.12 }), act: null });
          },
          cues: [
            async (director, t) => {
              let n = 0.5;
              director.s.free.ping = (o) => {
                n -= o;
                if (n < 0) {
                  n = 0.75;
                  director.sfx('vibe', 0.5);
                }
              };
              const i = t({
                shot: director.cu('you', { abs: CORNER_ANGLE + 0.5, w: 0.98, h: 0.86, dy: -0.15, push: 0.1 }),
              });
              await director.wait(2);
              director.mood('you', 'worried');
              await i;
              delete director.s.free.ping;
            },
            async (director, t) => {
              director.look('teacher', 'you');
              director.look('you', 'teacher');
              const n = t({ shot: director.group(['teacher', 'you'], CORNER_WIDE), act: 'shake' });
              await director.wait(1.5);
              director.s.hide('phone');
              director.s.light.b = null;
              director.mood('you', 'sad');
              await n;
            },
          ],
        },
      ],
    },
    l_calm: {
      tone: 'quiet',
      frame: (director) => director.group(['teacher', 'you', 'tonton'], CORNER_WIDE),
      near: 'teacher',
      set(director) {
        cornerScene(director);
        director.mood('tonton', 'sad');
        director.look('you', 'tonton');
        director.look('tonton', null);
        director.cam(director.two('you', 'tonton', CORNER_CLOSE));
      },
      cues: [
        async (director, t) => {
          await t({ shot: director.cu('tonton', { abs: CORNER_ANGLE, w: 1.15 }), act: 'shiver' });
        },
        async (director, t) => {
          director.act('tonton', 'wipe', { dur: 2.4 });
          director.A('tonton').face.tearT = 1;
          director.look('teacher', 'tonton');
          await t({ shot: director.two('you', 'tonton', CORNER_CLOSE) });
        },
      ],
      hold(director) {
        director.cam(director.two('you', 'tonton', CORNER_CLOSE), 0.5);
      },
      ways: [
        {
          like: /breath|shh|hush|hinga|hold|hand|hawak|kamay|calm|comfort|hug|yakap|okay|together|here for/,
          bond: { tonton: 2 },
          you: async (director, t) => {
            director.look('tonton', 'you');
            director.act('you', 'breathe', { dur: 5 });
            director.act('tonton', 'breathe', { dur: 5, hold: false });
            await t({ shot: director.two('you', 'tonton', CORNER_CLOSE), act: null });
            await director.wait(0.8);
          },
          cues: [
            async (director, t) => {
              director.A('tonton').face.tearT = 0;
              director.mood('tonton', 'tender');
              await t({ shot: director.cu('tonton', { abs: CORNER_ANGLE, w: 1.15 }), act: 'nod' });
            },
            async (director, t) => {
              director.look('teacher', 'you');
              director.look('you', 'teacher');
              director.mood('you', 'happy');
              await t({ shot: director.group(['teacher', 'you', 'tonton'], CORNER_WIDE), act: 'heart' });
            },
          ],
        },
        {
          sure: /\b(stop (being|crying)|shut up|annoying|iyakin|(?<!not )a baby|you baby|tigil)\b/,
          like: /baby|stop cry|iyakin|shut up|annoying|stop it|tigil/,
          bond: { tonton: -1 },
          you: async (director, t) => {
            director.look('tonton', 'you');
            await t({ shot: director.two('you', 'tonton', CORNER_CLOSE), act: null });
          },
          cues: [
            async (director, t) => {
              director.mood('tonton', 'lost');
              director.act('tonton', 'shiver', { dur: 3 });
              director.look('tonton', director.V(2, 0.1, 2.2));
              await t({ shot: director.cu('tonton', { abs: CORNER_ANGLE, w: 1.15 }) });
            },
            async (director, t) => {
              const n = director.A('teacher');
              n.low('crawl', {});
              await director.wait(0.3);
              director.to('teacher', 2.02, 1.72, { v: 0.6, face: 0.9, open: false });
              director.cam(director.group(['you', 'tonton'], { ...CORNER_WIDE, pad: 1.2 }));
              await director.wait(1.5);
              n.low(...ON_FLOOR);
              director.look('teacher', 'tonton');
              director.look('tonton', 'teacher');
              director.act('tonton', 'breathe', { dur: 4.4 });
              director.act('teacher', 'breathe', { dur: 4.4 });
              director.A('tonton').face.tearT = 0;
              director.mood('tonton', 'tender');
              director.mood('teacher', 'tender');
              director.mood('you', 'sad');
              await t({ shot: null });
              await director.wait(0.8);
            },
          ],
        },
      ],
    },
    l_knock: {
      tone: 'quiet',
      frame: (director) => director.group(['teacher', 'you', 'tonton'], CORNER_WIDE),
      aside: [[/\b(who|sino)\b/, 'We can’t be sure who it is. What should we do?']],
      near: 'teacher',
      still: 2.2,
      set(director) {
        cornerScene(director);
        director.look('you', 'tonton');
        director.cam(director.group(['teacher', 'you', 'tonton'], CORNER_WIDE));
      },
      cues: [
        async (director, t) => {
          const n = director.V(-2.3, 1, -2.4);
          for (const i of ['you', 'teacher', 'tonton']) {
            director.look(i, n);
          }
          await t({ shot: doorShot(director), c: '#5b6f94', y: 0.64, shake: 0 });
        },
        async (e, t) => {
          await t({
            shot: doorShot(e, {
              to: [
                [-1.15, 1.18, 1],
                [-2.32, 1.02, -2.5],
              ],
              sec: 5,
            }),
          });
        },
        async (director, t) => {
          await t({ shot: director.cu('you', { abs: CORNER_ANGLE, w: 1.15 }) });
        },
      ],
      hold(director) {
        director.cam(director.group(['teacher', 'you', 'tonton'], CORNER_WIDE), 0.5);
      },
      ways: [
        {
          like: /quiet|tahimik|teacher|ma'am|maam|joy|decide|stay|wait|don't open|not open|no/,
          bond: { teacher: 1 },
          you: async (director, t) => {
            director.look('you', 'teacher');
            director.look('teacher', 'you');
            await t({ shot: director.group(['teacher', 'you'], CORNER_WIDE), act: null });
          },
          cues: [
            async (e, t) => {
              await t({ shot: null, act: 'shake' });
            },
            async (director, t) => {
              director.look('teacher', director.V(-2.3, 1, -2.4));
              const n = t({ shot: doorShot(director) });
              await director.wait(2);
              director.cam(director.group(['teacher', 'you', 'tonton'], CORNER_WIDE), 0.9);
              for (const i of ['you', 'tonton', 'teacher']) {
                director.mood(i, 'tender');
              }
              await n;
              await director.wait(0.5);
            },
          ],
        },
        {
          like: /unlock|open|buksan|let him|papasok|door|pinto|jun|help him/,
          bond: { teacher: -1 },
          you: async (director, t) => {
            director.A('you').low(null);
            const n = t({ shot: director.cu('you', { abs: CORNER_ANGLE, w: 1.2 }), act: null });
            await director.wait(0.9);
            director.to('you', 1, 0.9, { v: 1.5 });
            await n;
          },
          cues: [
            async (director, t) => {
              director.A('you').pos.set(director.X - 1.05, 0, -0.9);
              director.to('you', -1.52, -1.96, { v: 1.5, face: -1.75, open: false });
              director.cam(director.free([-1.05, 1.15, 1.5], [-1.76, 0.95, -2.2], 38));
              const i = t({ shot: null });
              await director.wait(0.9);
              director.act('you', 'reach', { at: [-2, 0.95, -2.38], hold: true });
              director.look('you', director.V(-2.1, 1, -2.3));
              await i;
            },
            async (director, t) => {
              const n = director.A('teacher');
              n.low(null);
              n.pos.set(director.X + 0.1, 0, -1.78);
              n.yaw = n.yawT = -1.3;
              director.to('teacher', -0.86, -1.74, { v: 1.9, face: -0.75, open: false });
              director.cam(director.free([-0.85, 1.25, 1.9], [-1.2, 1.02, -1.9], 38));
              await director.wait(0.4);
              director.A('you').release();
              director.face('you', 0.75, false);
              director.look('you', 'teacher');
              director.mood('you', 'surprised');
              await t({ shot: null, act: 'open' });
            },
            async (director, t) => {
              director.A('you').release();
              director.hands('you', 'teacher');
              director.face('you', 0.7);
              director.face('teacher', -0.5);
              director.mood('teacher', 'tender');
              director.mood('you', 'sad');
              await t({ shot: director.two('you', 'teacher', { pad: 0.9, h: 1.8, y: 0.95 }) });
              director.handsEnd();
            },
          ],
        },
      ],
    },
    l_police: {
      tone: 'quiet',
      frame: (director) => director.group(['teacher', 'you', 'tonton'], CORNER_WIDE),
      near: 'teacher',
      still: 2,
      set(director) {
        cornerScene(director);
        director.cam(doorShot(director));
      },
      cues: [
        async (director, t) => {
          for (const n of ['you', 'tonton', 'teacher']) {
            director.look(n, director.V(-2.3, 1, -2.4));
          }
          await t({ shot: null, c: '#5b6f94', sound: 'lock', y: 0.64 });
        },
        async (director, t) => {
          const n = director.s.W;
          n.doorT = 0.9;
          director.sfx('door');
          director.music('soft');
          director.on({ police: [-2.36, -3.1, 0.2], police2: [-2.36, -3.6, 0.2] });
          director.to('police', -1.34, -1.22, { v: 1.1, face: 0.5 });
          await director.wait(0.9);
          director.to('police2', -2.16, -1.66, { v: 1, face: 0.5 });
          await t({ shot: director.free([-0.75, 1.35, 3.1], [-1.72, 1.1, -1.7], 38) });
        },
        async (director, t) => {
          director.look('police', 'you');
          director.look('police2', 'you');
          await t({ shot: director.two('police', 'police2', { pad: 0.78, h: 1.9, y: 1.02, ang: 0.15 }), act: 'open' });
        },
      ],
      hold(director) {
        director.look('you', 'police');
        director.cam(director.group(['teacher', 'you', 'tonton'], CORNER_WIDE), 0.5);
      },
      ways: [
        {
          like: /still|stay|hands|kamay|open|calm|listen|show|visible|don't move/,
          bond: { teacher: 1 },
          you: async (director, t) => {
            for (const n of ['you', 'tonton', 'teacher']) {
              director.act(n, 'open', { hold: true });
            }
            await t({ shot: director.group(['teacher', 'you', 'tonton'], CORNER_WIDE), act: null });
          },
          cues: [
            async (director, t) => {
              director.mood('police', 'happy');
              director.to('police', -0.98, 0.1, { v: 0.9, face: 0.6 });
              await t({ shot: director.full('police', { w: 1.5, h: 1.85, abs: 0.25 }), act: 'nod' });
              for (const n of ['you', 'tonton', 'teacher']) {
                director.A(n).release();
                director.mood(n, 'happy');
              }
              director.s.W.lit(true);
              director.sky('sunny', 1, 'day');
              director.sfx('click');
              director.cam(director.group(['teacher', 'you', 'tonton'], CORNER_WIDE), 0.8);
              await director.wait(1.2);
            },
          ],
        },
        {
          like: /run|takbo|jump|saved|officers|yakap|hug|go to|thank/,
          bond: { teacher: 0 },
          you: async (director, t) => {
            director.A('you').low(null);
            const i = t({ shot: director.cu('you', { abs: CORNER_ANGLE, w: 1.2 }), act: 'yay' });
            await director.wait(0.9);
            director.to('you', 1.25, 0.95, { v: 2.5 });
            await i;
          },
          cues: [
            async (director, t) => {
              director.A('you').go(director.X + 1, 0.92, 1.2);
              director.look('police', 'you');
              director.look('you', 'police');
              director.mood('you', 'surprised');
              await t({
                shot: director.two('police', 'police2', { pad: 0.78, h: 1.9, y: 1.02, ang: 0.15 }),
                act: 'open',
              });
            },
            async (director, t) => {
              const n = director.A('you');
              director.act('you', 'open', { dur: 2.2 });
              director.cam(director.free([-0.1, 1.15, 4.8], [1.35, 0.7, 0.9], 37));
              const i = t({ shot: null });
              await director.wait(1.7);
              director.to('you', 2.2, 1.28, { v: 1.4, face: -0.75 });
              await director.until(() => !n.moving, 2.5);
              n.low(...ON_FLOOR);
              await i;
            },
            async (director, t) => {
              director.look('teacher', 'you');
              director.look('you', 'teacher');
              director.mood('teacher', 'tender');
              await t({ shot: director.group(['teacher', 'you', 'tonton'], CORNER_WIDE), act: null });
              director.mood('you', 'tender');
              director.s.W.lit(true);
              director.sky('sunny', 1, 'day');
              director.sfx('click');
              await director.wait(1.2);
            },
          ],
        },
      ],
    },
    l_reunite: {
      near: 'teacher',
      set(director) {
        courtScene(director);
        director.on({ you: [-0.3, 1.6, 0.2], tonton: [0.36, 1.4, -0.1], teacher: [1.05, 0.7, -0.4] });
        director.give('clip', 'teacher', { hand: 'L', x: 0.1, y: 0.98, z: 0.22, rx: -0.5 });
        director.cam(
          director.free([0.4, 1.7, 9.8], [0.1, 2.3, -1.5], 44, {
            to: [
              [0.2, 1.35, 7.6],
              [0.1, 1.2, 0.2],
            ],
            sec: 7,
          }),
        );
      },
      cues: [
        async (e, t) => {
          for (const [n, i, o, s] of [
            ['you', -0.3, 0.75, 0.2],
            ['tonton', 0.36, 0.62, -0.1],
          ]) {
            e.to(n, i, o, { v: 0.6, face: s });
          }
          await t({ shot: null });
        },
        async (director, t) => {
          director.s.W.people('court', 'parents');
          director.eyes(director.V(7.6, 1.2, -4));
          const n = t({ shot: null });
          await director.wait(1.8);
          director.cam(
            director.free([7.45, 1.5, 2.3], [7.62, 1.42, -4.4], 42, {
              to: [
                [7.5, 1.45, 1.5],
                [7.62, 1.36, -4.4],
              ],
              sec: 5,
            }),
          );
          await n;
        },
        async (director, t) => {
          director.look('you', 'tonton');
          director.mood('tonton', 'joy');
          await t({
            shot: director.two('you', 'tonton', { pad: 0.8, h: 1.5, y: 0.76 }),
            act: 'point',
            ao: { at: [5, 1.1, -2.6] },
          });
        },
      ],
      hold(director) {
        director.cam(director.group(['you', 'tonton', 'teacher'], { pad: 0.66, h: 1.75, y: 0.88 }), 0.5);
      },
      ways: [
        {
          like: /wait|hintay|check|teacher|ma'am|maam|joy|mama|stay|court|list/,
          bond: { teacher: 1, tonton: 1 },
          you: async (e, t) => {
            e.face('you', 'tonton');
            await t({ shot: e.two('you', 'tonton', { pad: 0.78, h: 1.45, y: 0.76 }), act: 'shake' });
          },
          cues: [
            async (director, t) => {
              director.on({ mama: [4.4, 0.3, -1.2, { mood: 'worried' }] });
              director.to('mama', 1.95, 0.42, { v: 1.5, face: -0.8 });
              director.look('teacher', director.s.thing('clip').position);
              const n = t({ shot: director.free([1.6, 1.4, 5.4], [1.45, 1.05, 0.2], 37) });
              await director.wait(2);
              director.look('teacher', 'mama');
              director.act('teacher', 'nod');
              await n;
            },
            async (director, t) => {
              director.look('you', 'mama');
              director.mood('you', 'joy');
              director.mood('mama', 'joy');
              director.look('tonton', 'mama');
              director.to('teacher', 1.3, -0.25, { v: 1.2, face: -0.4 });
              director.to('tonton', -0.92, 0.35, { v: 1.4, face: 0.6 });
              director.cam(director.free([0.45, 1.3, 6], [0.42, 1, 0.7], 37));
              await director.to('mama', 0.3, 1, { v: 2.5, face: -1 });
              director.music('warm');
              director.face('you', 0.9);
              director.act('mama', 'hug', { with: 'you', hold: true });
              director.act('you', 'hug', { with: 'mama', hold: true });
              director.mood('mama', 'moved');
              await t({ shot: director.two('you', 'mama', { pad: 0.85, h: 1.65, y: 0.88 }), act: null });
            },
          ],
        },
        {
          like: /slip|sneak|gate|labas|go out|tonton|kuya|okay|let's go|run/,
          bond: { tonton: 1, teacher: -1 },
          you: async (e, t) => {
            const n = t({ shot: null, act: 'nod' });
            await e.wait(0.9);
            e.to('tonton', 3, 0.75, { v: 2.2 });
            e.to('you', 2.4, 0.85, { v: 2.2 });
            await n;
          },
          cues: [
            async (director, t) => {
              director.A('you').pos.set(director.X + 3.3, 0, 0.8);
              director.A('tonton').pos.set(director.X + 3.9, 0, 0.7);
              director.to('you', 4.02, 0.72, { v: 1.4, face: -0.7 });
              director.to('tonton', 4.56, 0.6, { v: 1.4, face: -0.7 });
              director.A('teacher').pos.set(director.X + 1.9, 0, 0.55);
              director.to('teacher', 3.18, 0.58, { v: 2.4, face: 0.8 });
              director.cam(director.free([3.7, 1.35, 6.6], [3.88, 1.02, 0.6], 38));
              await director.wait(0.8);
              director.look('you', 'teacher');
              director.look('tonton', 'teacher');
              director.mood('you', 'surprised');
              director.mood('tonton', 'surprised');
              await t({ shot: null, act: 'open' });
            },
            async (director, t) => {
              director.A('you').pos.set(director.X + 1.2, 0, 0.2);
              director.A('tonton').pos.set(director.X + 1.7, 0, 0);
              director.to('you', -0.3, 0.75, { v: 1.4, face: 0.4 });
              director.to('tonton', 0.3, 0.55, { v: 1.4, face: 0.2 });
              director.A('teacher').pos.set(director.X + 2.1, 0, -0.1);
              director.to('teacher', 0.96, 0.45, { v: 1.4, face: -0.4 });
              const n = t({ shot: director.free([0.5, 1.35, 6.6], [0.45, 0.98, 0.2], 38) });
              await director.wait(1.8);
              director.on({ mama: [3.6, 0.1, -1.2, { mood: 'happy' }] });
              director.to('mama', 1.62, 0.75, { v: 1.8, face: -0.9 });
              director.look('you', 'mama');
              director.mood('you', 'joy');
              director.cam(director.group(['you', 'tonton', 'teacher', 'mama'], { pad: 0.6, h: 1.8, y: 0.9 }), 0.8);
              await n;
              await director.wait(0.6);
            },
          ],
        },
      ],
    },
    l_feel: {
      near: 'migo',
      set(director) {
        const t = director.s.place('sala');
        director.sky('clear', 0, 'lit');
        director.music('soft');
        t.table.position.set(1.7, 0, -0.9);
        t.chairs[0].position.set(-2.3, 0, 0.7);
        t.chairs[1].position.set(2.4, 0, 0.1);
        director.glow('a', { p: [0, 1.75, -0.3], c: '#ffdca0', i: 3.2, d: 7 });
        director.on({
          you: [-0.3, 0.22, 0.2, { low: ON_FLOOR, mood: 'sad' }],
          migo: [1.15, -0.35, -0.7],
          mama: [-1.25, -0.55, 0.7],
          papa: [0.75, -0.95, -0.3],
        });
        director.put('truck', 0.2, 0.02, 0.6, 0.5);
        director.look('papa', 'mama');
        director.look('mama', 'papa');
        director.cam(
          director.free([-0.1, 1.35, 6.2], [-0.05, 1.02, -0.5], 38, {
            to: [
              [-0.25, 1.05, 4.4],
              [-0.22, 0.72, 0],
            ],
            sec: 6,
          }),
        );
      },
      cues: [
        { shot: null },
        async (director, t) => {
          await director.to('migo', 0.22, 0.1, { v: 1.1, face: 'you' });
          director.pose('migo', ...ON_FLOOR);
          director.look('migo', 'you');
          director.look('you', 'migo');
          await t({ shot: director.two('you', 'migo', { pad: 0.85, h: 1.15, y: 0.52 }), act: null });
        },
      ],
      hold(director) {
        director.cam(director.two('you', 'migo', { pad: 0.9, h: 1.2, y: 0.52 }), 0.5);
      },
      ways: [
        {
          like: /tell|sabihin|share|talk|mama|papa|feel|scared|takot/,
          bond: { mama: 1, papa: 1, migo: 1 },
          you: async (director, t) => {
            director.to('mama', -0.86, -0.05, { v: 1.2, face: 0.8 });
            director.to('papa', 0.62, -0.45, { v: 1.2, face: -0.5 });
            director.look('you', 'mama');
            director.look('mama', 'you');
            director.look('papa', 'you');
            await t({ shot: director.cu('you', { w: 1.1 }), act: null });
          },
          cues: [
            async (director, t) => {
              director.mood('mama', 'tender');
              director.pose('mama', ...ON_FLOOR);
              director.act('mama', 'heart', { dur: 3 });
              await t({ shot: director.group(['mama', 'you', 'migo'], { pad: 0.8, h: 1.5, y: 0.66 }), act: null });
            },
            async (director, t) => {
              director.mood('papa', 'tender');
              director.look('you', 'papa');
              director.mood('you', 'tender');
              director.music('warm');
              await t({
                shot: director.group(['mama', 'you', 'migo', 'papa'], { pad: 0.62, h: 1.8, y: 0.8 }),
                act: 'heart',
              });
            },
          ],
        },
        {
          like: /video|watch|online|youtube|search|look it up|phone|facebook|tiktok/,
          bond: { mama: 0 },
          you: async (director, t) => {
            director.give('phone', 'you', { both: true, gap: 0.05, y: 0.42, z: 0.24, rx: -0.6 });
            director.s.thing('phone').userData.lit(true);
            director.glow('b', { on: 'you', c: '#cfe8ff', i: 0.15, d: 1.6 });
            director.look('you', director.s.thing('phone').position);
            await t({ shot: director.cu('you', { w: 1.2, h: 1, dy: -0.12 }), act: null });
            director.glow('a', { p: [0, 1.75, -0.3], c: '#ffdca0', i: 1.2, d: 7 });
            await director.wait(1);
          },
          cues: [
            async (director, t) => {
              await director.to('mama', -0.88, -0.02, { v: 1.2, face: 0.8 });
              director.pose('mama', ...ON_FLOOR);
              director.look('mama', 'you');
              director.look('you', 'mama');
              const n = t({ shot: director.group(['mama', 'you', 'migo'], { pad: 0.8, h: 1.45, y: 0.62 }), act: null });
              await director.wait(3);
              director.s.thing('phone').userData.lit(false);
              director.s.hide('phone');
              director.s.light.b = null;
              director.glow('a', { p: [0, 1.75, -0.3], c: '#ffdca0', i: 3.2, d: 7 });
              director.mood('mama', 'tender');
              director.mood('you', 'tender');
              director.act('mama', 'hug', { with: 'you', dur: 2.5 });
              await n;
              await director.wait(0.6);
            },
          ],
        },
      ],
    },
  },
  ending(director, t, n) {
    const i = courtScene(director);
    director.music('warm');
    i.people('court');
    const o = n === 'hero' || n === 'safe';
    const s = o ? 'grin' : 'worried';
    const a = n === 'door';
    director.on({
      you: [-0.2, 0.8, 0.1, { mood: n === 'hero' ? 'proud' : o ? 'happy' : 'worried' }],
      tonton: [a ? -0.7 : 0.3, 0.66, a ? 0.2 : -0.1, { mood: o ? 'joy' : 'worried' }],
      teacher: [a ? -1.16 : -0.86, 0.3, 0.4, { mood: s }],
      mama: [a ? 0.98 : 0.86, 0.26, -0.4, { mood: s }],
    });
    if (a) {
      director.on({ police: [0.42, 0.3, -0.35, { mood: 'neutral' }] });
    }
    director.eyes('you');
    director.look('you', 'cam');
    director.cam(director.group(['teacher', 'you', 'tonton', 'mama'], { pad: 0.62, h: 1.8, y: 0.9 }));
    if (o) {
      celebrate(director, ['tonton', 'mama', 'teacher']);
    }
  },
  endCue: async (e, t, n, i) => {
    await e.wait(0.6);
    await t(talkTo(e, i.who));
    e.cam(e.group(['teacher', 'you', 'tonton', 'mama'], { pad: 0.62, h: 1.8, y: 0.9 }), 0.8);
    await e.wait(1.2);
  },
};
