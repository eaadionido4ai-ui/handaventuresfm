import { shared } from '../engine/toon.js';
import { hasItem } from '../story/run.js';
import { PI, bagLayout, putFlashlight, putRadio, sin, storm, talkTo } from './helpers.js';
const bag = bagLayout({
  flashlight: [-0.5, -0.12, 0.6],
  candle: [-0.3, -0.13, 0],
  water: [0.31, -0.13, 0],
  console: [0.5, -0.11, -0.2],
  firstaid: [-0.46, 0.15, 0.15],
  toy: [-0.22, 0.17, 0.1],
  whistle: [0.2, 0.19, 0.4],
  powerbank: [0.44, 0.16, -0.15],
});
const putRoofSheet = (director) => director.put('yero', -2.32, 0.36, -0.95, 0.35, 0.95, 0.12);
const tieKiteString = (director) => {
  const t = director.s.thing('string');
  t.visible = true;
  t.position.set(0, 0, 0);
  const n = t.children[0];
  const i = director.s.thing('kite');
  director.s.free.line = () => {
    const o = director.A('you').handPos('R');
    n.userData.span(o, i.position, 0.12);
  };
};
const FAMILY_SPOTS = {
  you: [-0.3, 0.15, 0.1],
  migo: [0.18, 0.42, -0.1],
  mama: [0.62, -0.1, -0.25],
  papa: [-0.92, -0.15, 0.3],
  lola: [1.16, 0.02, -0.4],
};
export const typhoonFilm = {
  cover(director) {
    director.s.place('yard');
    director.sky('gusty');
    director.s.leaves.kT = director.s.leaves.k = 0.75;
    director.on({
      ...FAMILY_SPOTS,
      you: [-0.34, 0.15, 0.12, { mood: 'sure' }],
      migo: [0.14, 0.34, -0.05, { mood: 'worried' }],
      mama: [0.6, -0.15, -0.3, { mood: 'worried' }],
      papa: [-0.94, -0.15, 0.32, { mood: 'sure' }],
      lola: [1.14, -0.05, -0.45, { mood: 'worried' }],
    });
    director.put('bag', -0.62, 0, 0.62, 0.25);
    const t = director.V(-3.2, 4.2, 1);
    for (const n of ['papa', 'mama', 'lola']) {
      director.look(n, t);
    }
    director.look('you', 'cam');
    director.look('migo', 'you');
    director.cam(director.wide(0.08, 0, { w: 2.75, h: 1.75, y: 0.8, up: 0, push: 0.03 }));
  },
  scenes: {
    morning: {
      near: 'mama',
      set(director) {
        director.s.place('sala');
        director.sky('sunny', 0, 'day');
        director.music('play');
        director.s.W.table.position.set(0.98, 0, -0.8);
        director.s.W.chairs[1].position.set(2, 0, -0.1);
        director.s.W.chairs[0].position.set(-2.1, 0, 0.75);
        putRadio(director, 0.72, 0.612, -0.74, -0.25);
        director.put('mug', 1.14, 0.612, -0.66);
        director.on({
          you: [0.06, -0.42, 0.95],
          lola: [-1.74, -0.86, 0.75, { low: ['sit', { h: 0.4 }], y: 0 }],
          mama: [2, 0.75, -1.2],
        });
        director.look('you', director.V(0.72, 0.72, -0.6));
        director.look('lola', director.V(0.5, 0.75, -0.74));
        director.cam(director.on3('radio', { w: 0.86, h: 0.8, up: 0.16, ang: -0.1, push: 0.08 }));
      },
      cues: [
        async (director, t) => {
          director.sfx('static');
          const n = t({ shot: null });
          await director.wait(3.1);
          director.cam(
            director.free([0.22, 1.12, 3.5], [0.36, 0.86, -0.5], 29, {
              to: [
                [0.12, 1.1, 3.1],
                [0.34, 0.86, -0.5],
              ],
              sec: 7,
            }),
          );
          director.act('you', 'nod');
          await n;
        },
        async (director, t) => {
          director.music('soft');
          director.look('you', null);
          const n = director.to('you', -0.95, -1.58, { v: 1.5, face: PI, open: false });
          director.cam(
            director.free([-0.35, 1.3, 1.9], [-0.95, 1.22, -2], 36, {
              to: [
                [-0.55, 1.34, 0.75],
                [-1, 1.4, -2.2],
              ],
              sec: 4.5,
            }),
          );
          await n;
          director.look('you', director.V(-1.2, 2.6, -7));
          await t({ shot: null, act: 'reach', of: 'you', ao: { at: [-1.1, 1.1, -2.1], dur: 2.4 } });
        },
        async (director, t) => {
          director.to('you', -0.72, -0.98, { v: 1.5, face: 0.35 });
          director.look('you', null);
          director.cam(director.free([-0.45, 1.05, 2.3], [-0.74, 0.92, -1.1], 27), 0.3);
          await director.wait(0.45);
          await t({ shot: null });
        },
        async (director, t) => {
          const n = director.to('mama', 0.1, -0.92, { v: 1.5, face: 'you' });
          director.look('you', 'mama');
          director.face('you', 'mama');
          director.cam(director.free([-0.15, 1.2, 3.2], [-0.3, 0.95, -0.95], 33), 0.5);
          await n;
          director.music('play');
          await t({ shot: director.two('you', 'mama', { pad: 0.8, h: 1.45, y: 0.9 }), act: 'talkB' });
        },
      ],
      hold(director) {
        director.mood('mama', 'happy');
        director.cam(director.two('you', 'mama', { pad: 0.8, h: 1.35, y: 0.95 }), 0.5);
      },
      ways: [
        {
          like: /help|tulong|ready|prepare|handa|pack|\byes\b|\boo\b|opo/,
          bond: { mama: 1 },
          you: { act: 'yay', mood: 'grin' },
          cues: [
            async (director, t) => {
              director.mood('mama', 'joy');
              director.act('mama', 'pat', { with: 'you' });
              await t({ shot: director.two('you', 'mama', { pad: 0.8, h: 1.4, y: 0.95 }), act: null });
            },
          ],
        },
        {
          like: /play|laro|outside|labas|later|mamaya|\bball\b|friend|tonton/,
          bond: { mama: -1 },
          async go(director) {
            director.mood('you', 'joy');
          },
          you: async (director, t) => {
            const n = t({ shot: director.cu('you'), act: 'hop' });
            await director.wait(1.3);
            director.s.W.doorT = 1;
            director.sfx('door');
            await n;
          },
          cues: [
            async (director, t) => {
              director.to('you', 1.42, -1.72, { v: 2.5, face: 'mama', open: false });
              director.face('mama', 1.2);
              director.mood('mama', 'worried');
              director.cam(director.group(['mama', 'you'], { pad: 0.62, h: 1.75, y: 0.95, max: 2.2 }), 0.4);
              await director.wait(1.1);
              director.cam(director.free([0.55, 1.2, 4.1], [0.78, 0.98, -1.4], 33));
              director.act('you', 'wave');
              await t({ shot: null, act: 'talkR' });
              director.to('you', 1.5, -3, { v: 2.5 });
              await director.wait(0.7);
              director.cam(director.cu('mama', { w: 1.05 }));
              await director.wait(0.5);
            },
          ],
        },
      ],
    },
    play: {
      near: 'tonton',
      set(director) {
        director.s.place('yard');
        director.sky('sunny');
        director.music('play');
        director.put('can', 2.86, 0, 1.55);
        director.on({ you: [1.95, 1.3, 1.45, { open: false }], tonton: [3.62, 1.15, 'you'] });
        director.give('slip', 'you', { hand: 'R', off: [0, -0.02, 0.05] });
        director.look('you', director.V(2.86, 0.1, 1.55));
        director.look('tonton', 'you');
        director.cam(director.wide(2.8, 1.2, { w: 2.5, h: 1.6, y: 0.72, up: 0.1 }));
        putRadio(director, -0.3, 0.13, -2.1, 0.1);
      },
      cues: [
        async (director, t) => {
          director.act('you', 'throw');
          await director.wait(0.48);
          director.toss('slip', [2.8, 0.05, 1.55], 0.42, { arc: 0.35, spin: [9, 2, 0] });
          director.sfx('whoosh');
          await director.wait(0.42);
          director.sfx('can');
          director.toss('can', [3.3, 0.06, 2.15], 0.5, { arc: 0.22, spin: [2, 0, 7.8] });
          director.mood('you', 'joy');
          director.mood('tonton', 'joy');
          director.act('you', 'cheer');
          director.act('tonton', 'clap');
          const n = t({ shot: null });
          await director.wait(1.5);
          director.sky('cloudy', 4);
          director.s.leaves.kT = 0.5;
          director.music('tense');
          director.cam(
            director.free([2.6, 1, 5.2], [1.6, 2.4, -2], 44, {
              to: [
                [2.9, 1.1, 5.4],
                [4.2, 3, -2],
              ],
              sec: 6,
            }),
            0.9,
          );
          director.mood('you', 'surprised');
          director.mood('tonton', 'surprised');
          const i = director.V(1.4, 4.5, -3);
          director.look('you', i);
          director.look('tonton', i);
          await n;
        },
        async (e, t) => {
          await t({ shot: e.on3('radio', { w: 0.92, h: 0.95, up: 0.12, dy: 0.14, dx: 0.05, ang: 0.2 }) });
        },
        async (director, t) => {
          director.s.drop('kite');
          director.on({ tonton: [2.92, 1.12, -0.5] });
          director.give('kite', 'tonton', { hand: 'R', x: -0.28, y: 0.98, z: 0.16, off: [0, 0.1, 0.03] });
          director.A('you').look = director.A('tonton');
          await t({ shot: director.full('tonton', { w: 1.45, h: 1.45, abs: -0.15 }), mood: 'joy', act: null });
        },
        async (director, t) => {
          director.s.W.doorT = 1;
          director.sfx('door');
          director.on({ mama: [0.05, -1.98, 0.55, { mood: 'worried' }] });
          director.look('mama', 'you');
          director.face('you', 'mama', false);
          director.look('you', 'mama');
          await t({ shot: director.full('mama', { w: 1.7, h: 1.9, abs: 0.35 }), act: 'wave' });
        },
      ],
      hold(director) {
        director.face('you', 0.15);
        director.look('you', 'mama');
        director.face('tonton', -0.45);
        director.look('tonton', 'you');
        director.cam(director.two('you', 'tonton', { pad: 0.72, h: 1.5, y: 0.72, up: 0.06 }), 0.5);
      },
      ways: [
        {
          like: /home|uwi|bahay|mama|bye|sorry|go back|inside|loob/,
          bond: { mama: 1 },
          you: async (director, t) => {
            director.face('you', 'tonton');
            director.look('you', 'tonton');
            await t({ shot: director.two('you', 'tonton', { pad: 0.8, h: 1.45 }), act: 'wave' });
          },
          cues: [
            async (director, t) => {
              director.to('mama', -0.22, -1.62, { v: 1.5, face: 0.6 });
              const n = director.to('you', 0.52, -1.36, { v: 2.5, face: -0.75 });
              director.cam(director.free([-0.5, 1.1, 2.9], [0.35, 0.9, -1.4], 36), 0.6);
              director.act('tonton', 'wave');
              await t({ shot: null });
              await n;
            },
            async (director, t) => {
              director.look('you', 'mama');
              director.act('mama', 'pat', { with: 'you' });
              await t({ shot: director.two('you', 'mama', { pad: 0.74, h: 1.6, y: 0.95 }), act: null });
            },
          ],
        },
        {
          like: /kite|fly|saranggola|play|laro|five|minute|sandali|stay/,
          bond: { tonton: 1, mama: -1 },
          you: { act: 'cheer', mood: 'joy' },
          cues: [
            async (director, t) => {
              const n = director.s.thing('kite');
              director.s.drop('kite');
              director.to('you', 2.55, 1.5, { v: 1.5, face: 0.7 });
              const i = n.position.clone();
              const o = director.V(3.5, 3.2, -0.3);
              director.each(1.6, (s) => {
                n.position.lerpVectors(i, o, s * s * (3 - 2 * s));
                n.rotation.set(-0.3, 0.2, 0.25 * sin(s * 12));
              });
              director.s.W.doorT = 1;
              director.sky('gusty', 2.5);
              director.s.leaves.kT = 0.9;
              director.cam(director.free([2.4, 0.7, 5.2], [3, 1.9, 0], 46), 0.4);
              await t({ c: '#1a74c9' });
              tieKiteString(director);
            },
            async (director, t) => {
              director.A('you').holdR = null;
              director.act('you', 'tug', { hold: true });
              director.mood('you', 'afraid');
              director.look('you', director.s.thing('kite').position);
              const n = director.s.thing('kite');
              let i = 0;
              director.s.free.kite = (o) => {
                i += o;
                n.position.x = director.X + 3.5 + 0.3 * sin(i * 2.3);
                n.position.y = 3.25 + 0.25 * sin(i * 3.1);
                n.rotation.z = 0.5 * sin(i * 4.4);
              };
              await t({
                shot: director.free([1.6, 0.75, 4.3], [2.9, 1.7, 0.4], 44, {
                  to: [
                    [1.9, 0.7, 4],
                    [2.9, 1.8, 0.4],
                  ],
                  sec: 5,
                }),
              });
            },
          ],
        },
      ],
    },
    kite: {
      near: 'tonton',
      set(director) {
        director.s.place('yard');
        director.sky('gusty');
        director.music('tense');
        director.s.leaves.kT = director.s.leaves.k = 0.9;
        director.on({ you: [2.35, 1.62, 0.55, { mood: 'afraid' }], tonton: [1.7, 1.45, 0.75, { mood: 'worried' }] });
        const t = director.put('kite', 3.15, 3.1, -0.3, 0.2);
        tieKiteString(director);
        director.act('you', 'tug', { hold: true });
        director.A('you').look = t;
        director.A('tonton').look = t;
        director.cam(director.free([1.2, 0.65, 4.9], [2.9, 2.4, 0.2], 48));
      },
      cues: [
        async (director, t) => {
          const n = director.s.thing('kite');
          const i = n.position.clone();
          const o = director.V(3.42, 4.28, 0.36);
          const s = director.each(1.9, (r) => {
            const l = r * r * (3 - 2 * r);
            n.position.lerpVectors(i, o, l);
            n.position.x += 0.35 * sin(r * 9) * (1 - r);
            n.rotation.set(0.1, 0.1, 0.9 * sin(r * 8) * (1 - r) - 0.5 * r);
          });
          director.sfx('flap');
          director.cam(
            director.free([1.5, 0.75, 4.6], [3.2, 3.5, 0.2], 46, {
              to: [
                [1.7, 0.9, 4.2],
                [3.4, 3.9, 0.2],
              ],
              sec: 3,
            }),
            0.5,
          );
          const a = t({ shot: null });
          await s;
          director.sfx('zap');
          director.s.env.flash();
          director.act('you', 'stumble');
          await a;
        },
        async (director, t) => {
          const n = director.put('frond', 5.55, 3.75, -1, 0.4, 0, 0.5);
          director.s.gust = 0.5;
          director.cam(director.free([4.3, 0.9, 4.6], [5.55, 3.15, -1.2], 48));
          await t({ sec: 0.85, c: '#8a5a2b' });
          n.visible = true;
          const i = n.position.clone();
          const o = director.V(2.75, 0.05, 2.15);
          director
            .each(0.85, (s) => {
              n.position.lerpVectors(i, o, s);
              n.position.y = i.y + (o.y - i.y) * s * s;
              n.rotation.set(0.3 * sin(s * 7), 0.4 + s * 1.2, 0.5 * (1 - s));
            })
            .then(() => {
              director.sfx('thud');
              director.shake(1.1);
              for (const s of ['you', 'tonton']) {
                director.mood(s, 'surprised');
                director.act(s, 'wobble');
              }
            });
          director.cam(director.free([2.1, 1.75, 5.6], [2.2, 0.72, 1.6], 36), 0.25);
          await director.wait(0.9);
        },
        { shot: undefined },
        async (director, t) => {
          director.s.gust = 0;
          director.face('tonton', 0.9);
          director.A('tonton').look = director.A('you');
          await t({ shot: director.cu('tonton', { abs: 0.15, w: 1 }), act: 'point', ao: { at: [3.3, 2.4, 0.4] } });
        },
        async (director, t) => {
          director.look('you', director.s.thing('kite').position);
          director.sfx('zap');
          await t({ shot: director.free([2, 0.55, 3.5], [2.55, 1.7, 1.2], 44), mood: 'afraid', act: null });
        },
      ],
      hold(director) {
        director.cam(director.free([1.3, 0.75, 5.4], [2.6, 1.95, 0.6], 48), 0.6);
      },
      ways: [
        {
          like: /let go|let it go|bitaw|drop|leave|iwan|home|uwi|run|takbo|safe|away/,
          bond: { tonton: 1, mama: 1 },
          async go(director) {
            director.A('you').release('tug');
            delete director.s.free.line;
            const t = director.s.thing('string').children[0];
            const n = director.A('you').handPos('R');
            const i = director.s.thing('kite').position;
            director.each(0.8, (o) => {
              const s = n.clone();
              s.y = Math.max(0.04, n.y * (1 - o * o));
              s.x += o * 0.4;
              t.userData.span(s, i, 0.12 + o * 0.5);
            });
          },
          you: async (director, t) => {
            director.face('you', 'tonton');
            director.look('you', 'tonton');
            await t({ shot: director.two('you', 'tonton', { pad: 0.75, h: 1.4 }), act: 'shake' });
          },
          cues: [
            async (director, t) => {
              director.hands('you', 'tonton');
              director.s.W.doorT = 1;
              director.on({ mama: [-0.25, -1.62, 0.6, { mood: 'worried' }] });
              director.handsEnd();
              director.to('you', 0.42, -1.36, { v: 2.5, face: -0.8 });
              director.wait(0.5).then(() => director.to('tonton', 1.06, -1.15, { v: 2.5, face: -0.7 }));
              director.cam(director.free([-0.2, 1.1, 4], [0.55, 0.85, -1.1], 36), 0.5);
              await t({ shot: null });
              await director.until(() => !director.A('you').moving && !director.A('tonton').moving, 4);
            },
            async (director, t) => {
              director.look('you', 'mama');
              director.look('tonton', 'mama');
              await t({ shot: director.group(['you', 'mama', 'tonton'], { pad: 0.66, h: 1.6, y: 0.9 }), act: 'heart' });
              director.act('mama', 'pat', { with: 'you' });
              await director.wait(0.6);
            },
          ],
        },
        {
          like: /pull|hila|tug|free|get it|kunin|climb|akyat|stick/,
          bond: { tonton: 0 },
          you: { mood: 'sure', act: null },
          cues: [
            async (director, t) => {
              director.A('you').release('tug');
              director.act('you', 'tug', { hold: true });
              director.sfx('zap');
              director.s.env.flash();
              director.on({ kuya: [-0.9, 1.9, 1.4, { mood: 'afraid', open: false }] });
              const n = director.to('kuya', 1.62, 2.02, { v: 3.2, face: 'you', open: 1.2 });
              director
                .to('tonton', 2.55, 0.92, { v: 2.5 })
                .then(() => director.to('tonton', 3.15, 1.15, { v: 2.5, face: 'you' }));
              director.cam(director.free([1.5, 1, 5.6], [2.05, 1, 1.6], 37), 0.3);
              await n;
              director.look('you', 'kuya');
              await t({ shot: director.cu('kuya', { abs: 0.2, w: 1.1 }), act: 'open' });
            },
            async (director, t) => {
              director.A('you').release('tug');
              delete director.s.free.line;
              director.s.thing('string').visible = false;
              director.mood('you', 'worried');
              director.s.W.doorT = 1;
              director.on({ mama: [-0.28, -1.62, 0.6, { mood: 'worried' }] });
              director.to('you', 0.38, -1.38, { v: 2.5, face: -0.7 });
              director.wait(0.45).then(() => director.to('tonton', 0.92, -1.15, { v: 2.5, face: -0.6 }));
              director.wait(0.95).then(() => director.to('kuya', 1.52, -1.3, { v: 2.8, face: -0.6 }));
              director.cam(director.free([0.3, 1.15, 4.8], [0.62, 0.92, -1.2], 36), 0.6);
              await t({ shot: null });
              await director.until(() => !director.A('you').moving, 4);
            },
          ],
        },
      ],
    },
    gobag: {
      near: 'mama',
      ...bag.acts,
      set(director) {
        director.s.place('sala');
        director.sky('sunny', 0, 'day');
        director.music('play');
        bag.lay(director);
        director.on({ you: [-0.4, -0.52, 0.25], mama: [0.42, -0.58, -0.25], migo: [-0.98, -0.18, 0.75] });
        director.cam(director.wide(0, -0.2, { w: 1.75, h: 1.65, y: 0.88, up: 0.14 }));
        director.look('you', director.s.thing('bag').position);
        director.look('migo', director.s.thing('bag').position);
      },
      cues: [
        async (director, t) => {
          director.act('mama', 'pat', {});
          await t({ shot: director.wide(0, -0.2, { w: 1.6, h: 1.5, y: 0.9, up: 0.14 }), act: 'talkR' });
        },
        { act: 'talkB', shot: undefined },
        async (director, t) => {
          director.look('you', director.V(0, 0.65, 0.2));
          await t({ shot: director.cu('you', { abs: 0.1, w: 0.95 }) });
        },
      ],
    },
    quickbag: {
      near: 'mama',
      ...bag.acts,
      set(director) {
        director.s.place('sala');
        director.sky('gusty', 0, 'grey');
        director.music('tense');
        director.s.leaves.kT = 0;
        bag.lay(director);
        director.on({
          you: [-0.4, -0.52, 0.25],
          mama: [0.42, -0.58, -0.25, { mood: 'worried' }],
          papa: [1.45, -0.9, -0.9],
        });
        director.act('papa', 'reach', { at: [1.5, 1.3, -2.1], hold: true });
        director.cam(director.wide(0.1, -0.2, { w: 1.9, h: 1.7, y: 0.88, up: 0.14 }));
      },
      cues: [
        { act: 'talkB' },
        async (e, t) => {
          await t({ shot: e.wide(0, -0.2, { w: 1.5, h: 1.45, y: 0.9, up: 0.16 }), act: 'talkR' });
        },
      ],
    },
    yard: {
      near: 'papa',
      set(director) {
        director.s.place('yard');
        director.sky('sunny');
        director.music('tense');
        director.s.W.loose.visible = false;
        director.put('pot', -0.62, 0, -0.78);
        director.put('pot2', 1.2, 0, -1.72);
        director.put('bike', -1.95, 0, -1.72, 0.06, 0.1);
        director.put('ball', 0.3, 0, 0.18);
        director.put('truck', -1.12, 0, -0.3, 0.7);
        director.put('ladder', 2.34, 0, -1.4, 0, -0.262);
        putRadio(director, -0.42, 0.13, -2.1, 0.15);
        director.on({ you: [0.46, -0.46, 0.35], migo: [0.92, -0.24, 0.1], papa: [1.72, -0.95, -0.5] });
        director.give('rope', 'papa', { hand: 'L', off: [0, -0.06, 0.04], rx: 1.2 });
        director.cam(director.on3('radio', { w: 1.15, h: 1.05, up: 0.1, dy: 0.18, dx: 0.02, ang: -0.12 }));
        director.s.W.doorT = director.s.W.doorK = 1;
        director.s.W.glow.visible = false;
      },
      cues: [
        { shot: null },
        async (director, t) => {
          director.sky('cloudy', 2.5);
          director.s.leaves.kT = 0.55;
          director.s.gust = 0.25;
          const n = director.V(-3.2, 3.8, -1.6);
          director.look('you', n);
          director.look('migo', n);
          director.look('papa', n);
          await t({
            shot: director.free([-0.2, 0.9, 4.6], [-2.4, 2.2, -1.6], 46, {
              to: [
                [-0.8, 1, 4.3],
                [-2.9, 3, -1.6],
              ],
              sec: 5,
            }),
          });
        },
        async (director, t) => {
          director.s.gust = 0;
          await t({
            shot: director.full('papa', { w: 1.55, h: 1.95, abs: 0.05, dx: 0.12 }),
            act: 'point',
            ao: { at: [2, 2.7, -2.2] },
          });
        },
        { act: 'hop', mood: 'joy' },
      ],
      hold(director) {
        director.look('you', 'papa');
        director.look('papa', 'you');
        director.cam(director.group(['you', 'migo', 'papa'], { pad: 0.66, h: 1.75, y: 0.92 }), 0.6);
      },
      ways: [
        {
          like: /bring|pot|plant|toy|bike|laruan|halaman|loose|inside|carry|buhat|pasok|ligpit/,
          bond: { papa: 1, migo: 1 },
          you: async (e, t) => {
            e.face('you', 'migo');
            await t({ shot: e.two('you', 'migo', { pad: 0.72, h: 1.3, y: 0.62 }), act: 'wave' });
          },
          cues: [
            async (director, t) => {
              director.cam(director.free([0.25, 1.35, 4.9], [0.12, 0.74, -1.1], 37), 0.5);
              const n = t({ shot: null });
              director.to('migo', 0.36, 0.06, { v: 1.5, face: -0.4 }).then(async () => {
                await director.act('migo', 'pick', { dur: 0.7 });
                director.give('ball', 'migo', { both: true, gap: 0.1, off: [0, -0.1, 0.05] });
                director.to('migo', 0.22, -1.95, { v: 1.5 });
              });
              await director.to('you', -0.42, -0.62, { v: 2.5, face: -0.9 });
              await director.act('you', 'pick', { dur: 0.7 });
              director.give('pot', 'you', { both: true, gap: 0.12, y: 0.5, off: [0, -0.12, 0.06] });
              director.sfx('pick');
              await director.to('you', -0.1, -1.98, { v: 1.35 });
              director.hide('pot', 'ball', 'truck', 'pot2', 'bike');
              director.off('you', 'migo');
              director.sfx('tap');
              await director.wait(0.5);
              director.on({ you: [-0.06, -1.95, 0.2, { mood: 'joy' }], migo: [0.36, -2, 0.1, { mood: 'joy' }] });
              director.to('you', 0.42, -0.62, { v: 1.5, face: 'papa' });
              director.to('migo', 0.96, -0.44, { v: 1.5, face: 'papa' });
              await n;
              await director.wait(0.5);
            },
            async (director, t) => {
              director.mood('papa', 'grin');
              director.face('papa', -0.55);
              await t({ shot: director.group(['you', 'migo', 'papa'], { pad: 0.62, h: 1.75, y: 0.9 }), act: 'yay' });
              director.act('migo', 'cheer');
              director.act('you', 'clap');
            },
          ],
        },
        {
          like: /climb|ladder|hagdan|akyat|roof|bubong|up there/,
          bond: { papa: -1 },
          you: async (director, t) => {
            await t({ shot: director.cu('you'), act: 'yay' });
          },
          cues: [
            async (director, t) => {
              director.cam(director.free([2.9, 1.25, 3], [2.05, 1.02, -1.3], 38));
              await director.to('you', 2.34, -1.02, { v: 2.5, face: PI, open: false });
              director.act('you', 'reach', {
                at: [2.47, 1.3, -1.75],
                both: true,
                at2: director.V(2.21, 1.2, -1.72),
                hold: true,
              });
              await director.each(0.9, (n) => {
                director.A('you').pos.y = 0.62 * n;
                director.A('you').pos.z = -1.02 - 0.12 * n;
              });
              director.s.gust = 1.1;
              director.s.leaves.kT = 1;
              director.sfx('whoosh2');
              director.act('you', 'stumble', { dur: 1.6 });
              director.mood('you', 'afraid');
              director.mood('papa', 'afraid');
              director.to('papa', 1.62, -0.98, { v: 2.4, face: 'you', open: 1.2 });
              await director.wait(0.9);
              director.A('you').release();
              await director.each(0.5, (n) => {
                director.A('you').pos.y = 0.62 * (1 - n);
                director.A('you').pos.z = -1.14 + 0.32 * n;
              });
              director.s.gust = 0;
              director.face('you', -0.7);
              director.look('you', 'papa');
              director.mood('you', 'worried');
              await t({ shot: director.two('papa', 'you', { pad: 0.85, h: 1.8, y: 0.92, ang: 0.1 }), act: 'shake' });
            },
          ],
        },
      ],
    },
    evening: {
      near: 'migo',
      set(director, t) {
        director.s.place('sala');
        director.sky('night', 0, 'lit');
        director.music('storm');
        director.s.W.table.position.set(0.55, 0, -0.95);
        director.s.W.chairs[1].position.set(1.75, 0, -0.6);
        director.glow('a', { p: [0, 1.75, -0.3], c: '#ffdca0', i: 3.2, d: 7 });
        putRadio(director, 0.46, 0.612, -0.92, -0.2);
        director.put('bag', -0.78, 0, -0.18, 0.35);
        director.put('truck', 0.3, 0.02, 0.52, 0.4);
        director.on({
          you: [-0.26, 0.1, 0.35],
          migo: [0.28, 0.22, -0.1, { low: ['sit', { h: 0.02 }] }],
          lola: [-1.74, -0.86, 0.75, { low: ['sit', { h: 0.4 }] }],
          mama: [0.98, -0.42, -0.45],
          papa: [1.45, 0.05, -0.65],
        });
        storm(director, 7);
        director.cam(director.wide(0.2, 0, { w: 2.5, h: 1.9, y: 0.98, up: 0.05 }));
      },
      cues: [
        { act: 'talkR', shot: undefined },
        async (director, t) => {
          const n = t({ shot: director.on3('radio', { w: 1.05, h: 0.9, up: 0.22, ang: 0.28 }) });
          await director.wait(3.2);
          director.cam(director.wide(0.35, -0.1, { w: 2.2, h: 1.8, y: 0.95, up: 0.05 }));
          director.eyes(director.V(0.46, 0.75, -0.92));
          director.mood('mama', 'worried');
          await n;
        },
        async (director, t) => {
          director.s.env.flash();
          director.sfx('thunder');
          director.s.gust = 0.5;
          const n = director.V(-1, 1.7, -2.4);
          director.eyes(n);
          await t({
            shot: director.free([-0.55, 1.35, 1.3], [-1.02, 1.55, -2.2], 38, {
              to: [
                [-0.75, 1.42, 0.35],
                [-1.05, 1.6, -2.2],
              ],
              sec: 5,
            }),
          });
          director.cam(director.wide(0.15, 0.05, { w: 1.9, h: 1.7, y: 0.92, up: 0.04 }));
          await director.wait(0.5);
        },
        async (director, t) => {
          shared.power.value = 0;
          director.sky('night', 0, 'dark');
          director.s.light.a = null;
          director.s.env.lampA.intensity = 0;
          director.music('hush');
          for (const n of ['you', 'migo', 'mama', 'papa', 'lola']) {
            director.mood(n, 'surprised');
          }
          await t({ shot: null, c: '#1b2a4a' });
        },
        { shot: null },
        async (director, t) => {
          director.A('migo').low(null);
          director.s.hide('truck');
          await director.to('migo', 0.16, 0.16, { v: 2.5, face: 'you' });
          director.face('you', 'migo');
          director.mood('you', 'worried');
          if ((director.run.bond.migo ?? 1) >= 2) {
            director.act('migo', 'hug', { with: 'you', dur: 4 });
          } else {
            director.act('migo', 'shiver', { dur: 3 });
          }
          director.music('storm');
          await t({ shot: director.two('you', 'migo', { pad: 0.78, h: 1.3, y: 0.66 }), act: null });
        },
        async (director, t) => {
          await director.to('you', -0.52, 0.02, { v: 1.5, face: -0.9 });
          director.s.thing('bag').userData.openT = 1;
          director.act('you', 'pick', { dur: 2.6 });
          director.look('you', director.s.thing('bag').position);
          await t({ shot: director.free([-0.2, 0.95, 2.9], [-0.55, 0.55, -0.1], 32), act: null });
          director.mood('you', 'sad');
          director.look('you', 'migo');
          director.face('you', 'migo');
        },
      ],
      hold(director) {
        director.cam(director.two('you', 'migo', { pad: 0.85, h: 1.35, y: 0.68 }), 0.5);
        director.look('you', 'migo');
      },
      way: (e) => e.light,
      ways: {
        flash: {
          like: /flash ?light|torch|go bag|\bbag\b|ilaw/,
          bond: { migo: 1 },
          async go(director, t) {
            director.s.thing('bag').userData.openT = 1;
            director.look('you', director.s.thing('bag').position);
            await director.act('you', 'pick', { dur: 0.9 });
            director.give('flashlight', 'you', { hand: 'R', y: 0.6, z: 0.22 });
            director.used('flashlight', 'Lit up the room in the brownout.');
          },
          you: { act: null, mood: 'happy' },
          cues: [
            async (director, t) => {
              director.torch('flashlight', [-0.15, 2.3, -2.1]);
              director.glow('a', { p: [-0.05, 1.5, 0.75], c: '#ffe8b8', i: 4.6, d: 6.5 });
              director.music('soft');
              await t({ shot: director.free([0.1, 0.95, 4.3], [-0.05, 1.1, -0.2], 34), c: '#ffc400' });
            },
            async (director, t) => {
              director.eyes(director.V(-0.15, 2.1, -2.1));
              for (const n of ['migo', 'mama', 'papa', 'lola']) {
                director.mood(n, 'happy');
              }
              await t({ shot: director.wide(0.1, 0, { w: 2.5, h: 1.9, y: 1, up: 0.03 }) });
            },
            async (director, t) => {
              director.look('migo', 'you');
              await t({ shot: director.two('you', 'migo', { pad: 0.8, h: 1.35, y: 0.68 }), mood: 'joy', act: 'cheer' });
            },
          ],
        },
        candle: {
          like: /candle|kandila|match|posporo|sindi/,
          bond: { migo: 0 },
          async go(director) {
            const t = director.to('you', -0.58, -1.62, { v: 1.5, face: PI, open: false });
            director.cam(director.free([0.35, 1.35, 1.2], [-0.45, 1.08, -1.9], 36), 0.5);
            await t;
            director.put('candle', -0.66, 0.992, -2.1);
            director.act('you', 'reach', { at: [-0.66, 1.12, -2.08], dur: 1.2 });
            await director.wait(0.5);
            director.sfx('match');
            director.s.thing('candle').userData.lit(true);
            director.glow('b', { p: [-0.66, 1.25, -1.8], c: '#ffa64a', i: 3.6, d: 4.5, flick: 1 });
          },
          you: async (e, t) => {
            e.face('you', 0.5);
            await t({ shot: null, act: null });
          },
          cues: [
            async (director, t) => {
              director.sfx('whoosh');
              director.s.gust = 0.8;
              director.mood('you', 'surprised');
              director.to('you', -1.18, -1.5, { v: 1.5, face: 1.15 });
              director.look('you', director.s.thing('candle').position);
              await t({
                shot: director.free([-0.1, 1.22, -0.1], [-0.72, 1.16, -2], 38, {
                  to: [
                    [-0.22, 1.2, -0.45],
                    [-0.72, 1.16, -2],
                  ],
                  sec: 5,
                }),
              });
            },
            async (director, t) => {
              director.cam(director.free([0.25, 1.3, 1.5], [-0.75, 1.02, -1.7], 36), 0.4);
              director.to('you', -1.25, -1.15, { v: 1.5, face: 0.9 });
              await director.to('mama', -0.48, -1.42, { v: 2.5, face: PI, open: false });
              director.act('mama', 'bow', { dur: 1.3 });
              director.sfx('blow');
              await director.wait(0.5);
              director.s.thing('candle').userData.lit(false);
              director.s.light.b = null;
              director.face('mama', -0.35);
              await t({ shot: director.two('you', 'mama', { pad: 0.85, h: 1.55, y: 0.95 }), act: 'shake' });
            },
            async (director, t) => {
              director.to('mama', 0.1, -1.45, { v: 1.5, face: 0.2 }).then(() => {
                director.give('flashlight', 'mama', { hand: 'R', z: 0.22 });
                director.torch('flashlight', [0.2, 2.3, -2.1]);
                director.glow('a', { p: [0, 1.5, 0.4], c: '#ffe8b8', i: 4.4, d: 6.5 });
                director.sfx('click');
              });
              await t({ shot: director.wide(-0.2, -0.6, { w: 2.3, h: 1.8, y: 1, up: 0.04 }) });
            },
          ],
        },
        phone: {
          like: /phone|cellphone|cell|selpon|\bcp\b|screen|mobile/,
          bond: { mama: 0 },
          async go(director) {
            director.give('phone', 'mama', { hand: 'R', z: 0.24 });
            director.s.thing('phone').userData.lit(true);
            director.glow('b', { on: 'mama', c: '#cfe8ff', i: 2.4, d: 4.5, y: 0.1 });
            director.look('you', 'mama');
            await director.to('you', 0.42, -0.44, { v: 1.5, face: 'mama' });
          },
          you: async (e, t) => {
            await t({ shot: e.two('you', 'mama', { pad: 0.85, h: 1.55, y: 0.92 }), act: 'talkR' });
          },
          cues: [
            async (director, t) => {
              director.s.hold(director.A('you'), 'phone', { hand: 'R', y: 0.62, z: 0.24 });
              director.glow('b', { on: 'you', c: '#cfe8ff', i: 3, d: 5, y: 0.15 });
              await t({ shot: director.cu('mama', { w: 1.05 }), act: 'talkL' });
            },
            async (director, t) => {
              director.to('papa', 0.55, -1.42, { v: 1.5, face: 0.1 }).then(() => {
                director.give('flashlight', 'papa', { hand: 'R', z: 0.24 });
                director.torch('flashlight', [0.3, 2.3, -2.1]);
                director.glow('a', { p: [0.1, 1.5, 0.4], c: '#ffe8b8', i: 4.4, d: 6.5 });
                director.sfx('click');
              });
              await t({ shot: director.wide(0.35, -0.5, { w: 2.4, h: 1.85, y: 1, up: 0.04 }) });
            },
          ],
        },
      },
    },
    bang: {
      near: 'migo',
      set(director, t) {
        director.s.place('sala');
        shared.power.value = 0;
        director.sky('night', 0, 'dark');
        director.music('storm');
        director.s.W.table.position.set(0.55, 0, -0.95);
        director.s.W.chairs[1].position.set(1.75, 0, -0.6);
        putFlashlight(director, 0.45, -0.85);
        director.on({
          you: [-0.36, 0.14, 0.35, { low: ['sit', { h: 0.02 }] }],
          migo: [0.14, 0.24, -0.1, { low: ['sit', { h: 0.02 }] }],
          mama: [0.72, -0.36, -0.35],
          papa: [1.28, -0.28, -0.6],
        });
        director.put('bag', -0.95, 0, -0.25, 0.4);
        if (hasItem(t, 'powerbank')) {
          director.give('phone', 'mama', { hand: 'R', z: 0.26, y: 0.84 });
          director.s.thing('phone').userData.lit(true);
        }
        if (hasItem(t, 'toy')) {
          director.give('toy', 'migo', { both: true, gap: 0.07, y: 0.3, z: 0.17, off: [0, -0.05, 0] });
        }
        storm(director, 5);
        director.cam(director.wide(0.25, 0, { w: 2.2, h: 1.75, y: 0.82, up: 0.06 }));
      },
      cues: [
        async (director, t) => {
          director.used('powerbank', 'Kept Mama’s phone charged for the barangay’s text alerts.');
          director.look('mama', 'you');
          await t({ shot: director.cu('mama', { w: 1.05, h: 0.95, dy: -0.12 }), act: null });
        },
        async (director, t) => {
          director.s.gust = 0.8;
          director.s.W.curt.forEach((n) => (n.visible = true));
          director.eyes(director.V(-1, 1.8, -2.4));
          await t({
            shot: director.free([0, 1, 3.7], [-0.45, 1.15, -1.4], 36, {
              to: [
                [-0.2, 1.05, 3],
                [-0.6, 1.25, -1.6],
              ],
              sec: 5,
            }),
          });
        },
        async (director, t) => {
          director.s.env.flash();
          director.s.rattle = 1;
          const n = director.s.W.lampG;
          director.each(1.2, (i) => {
            n.position.x = 0.04 * sin(i * 40) * (1 - i);
          });
          for (const i of ['you', 'migo', 'mama', 'papa']) {
            director.mood(i, 'surprised');
          }
          director.act('you', 'cheeks');
          if (!director.A('mama').holdR) {
            director.act('mama', 'open');
          }
          director.act('papa', 'open');
          await t({ shot: director.wide(0.2, 0, { w: 2.3, h: 1.8, y: 0.85, up: 0.05, push: 0.16 }), sec: 1.5 });
        },
        async (e, t) => {
          e.eyes(e.V(-2.6, 1.6, -1.6));
          await t({ shot: e.group(['you', 'migo'], { pad: 0.9, h: 1.25, y: 0.52 }) });
        },
        async (director, t) => {
          director.A('migo').low(null);
          director.A('you').low(null);
          if (director.s.holds.some((i) => i.id === 'toy')) {
            director.s.hide('toy');
          }
          await director.wait(0.5);
          await director.to('migo', -0.3, -0.52, { v: 2.5, face: 0.2 });
          director.look('migo', 'you');
          director.face('you', 'migo', false);
          director.look('you', 'migo');
          await t({
            shot: director.free([0.25, 1, 2.5], [-0.42, 0.85, -0.9], 36),
            act: 'point',
            ao: { at: [-1, 1.4, -2.1] },
          });
        },
      ],
      hold(director) {
        director.face('you', 0.25);
        director.look('you', 'migo');
        director.cam(director.free([0.3, 1.1, 3.6], [-0.4, 0.88, -0.6], 35), 0.5);
      },
      ways: [
        {
          like: /room|kwarto|away|layo|middle|gitna|hide|safe|lola|inside|stay/,
          bond: { migo: 1, lola: 1 },
          you: async (director, t) => {
            director.to('migo', -0.02, -0.4, { v: 1.2, face: -0.8 });
            await director.to('you', -0.62, -0.24, { v: 1.5, face: 0.9 });
            director.look('migo', 'you');
            await t({ shot: director.two('you', 'migo', { pad: 0.78, h: 1.3, y: 0.66 }), act: 'shake' });
          },
          cues: [
            async (director, t) => {
              director.hands('you', 'migo');
              director.to('you', -2.1, -0.88, { v: 1.2 });
              director.to('migo', -1.75, -0.8, { v: 1.2 });
              director.cam(director.free([-0.2, 1.1, 3], [-1.5, 0.85, -0.9], 36), 0.5);
              await director.wait(1.5);
              director.handsEnd();
              const n = hasItem(director.run, 'toy');
              director.jump('room', 'night', 'dark', {
                you: [-0.24, 0.3, 0.35, { low: ['sit', { h: 0.02 }] }],
                migo: [0.22, 0.42, -0.1, { low: ['sit', { h: 0.02 }] }],
                lola: [0.62, 0, -0.45, { low: ['sit', { h: 0.13 }] }],
              });
              shared.power.value = 0;
              director.put('flashlight', -0.62, 0.05, 0.15, 0, -PI / 2);
              director.s.thing('flashlight').userData.lit(true);
              director.glow('a', { p: [-0.15, 1.35, 0.75], c: '#ffe2a8', i: 4.6, d: 5.5 });
              if (n) {
                director.give('toy', 'migo', { both: true, gap: 0.07, y: 0.3, z: 0.17, off: [0, -0.05, 0] });
                director.used('toy', 'Kept Migo company in the small room.');
              }
              director.music('soft');
              await t({ shot: director.group(['you', 'migo', 'lola'], { pad: 0.8, h: 1.35, y: 0.5 }) });
            },
            async (director, t) => {
              director.mood('migo', 'happy');
              director.mood('you', 'happy');
              await t({ shot: director.cu('lola', { abs: -0.1, w: 1.05 }), act: 'talkL' });
              director.cam(director.group(['you', 'migo', 'lola'], { pad: 0.8, h: 1.35, y: 0.5 }), 0.6);
            },
          ],
        },
        {
          like: /peek|look|window|silip|tingin|bintana|see|check/,
          bond: { migo: 0, mama: -1 },
          you: { act: 'nod', mood: 'surprised' },
          cues: [
            async (director, t) => {
              director.hands('you', 'migo');
              director.to('you', -1.15, -1.62, { v: 1.5, face: PI, open: false });
              await director.to('migo', -0.68, -1.6, { v: 1.5, face: PI, open: false });
              director.handsEnd();
              director.cam(director.free([-0.9, 1.15, 0.9], [-0.95, 1.3, -2.2], 40), 0.4);
              await director.wait(0.5);
              const n = director.put('yero', 1.6, 1.9, -4.2, 0.4, 0.3, 0.2);
              const i = n.position.clone();
              const o = director.V(-2.2, 1.35, -2.75);
              director.s.env.flash();
              director.sfx('whoosh2');
              await director.each(0.75, (s) => {
                n.position.lerpVectors(i, o, s);
                n.rotation.set(0.3 + s * 5, 0.4 + s * 2, 0.2 + s * 6);
              });
              director.sfx('bang');
              director.shake(1.4);
              director.ui.burst('BANG!', { a: 5 });
              for (const s of ['you', 'migo']) {
                director.mood(s, 'afraid');
                director.act(s, 'stumble');
              }
              await director.wait(0.5);
              await director.to('mama', -0.35, -0.85, { v: 3, face: -1 });
              director.to('you', -1.02, -0.72, { v: 2.5, face: 0.5 });
              director.to('migo', -0.66, -0.42, { v: 2.5, face: 0.2 });
              await t({ shot: director.group(['you', 'migo', 'mama'], { pad: 0.72, h: 1.6, y: 0.88 }), act: 'open' });
            },
            async (director, t) => {
              director.jump('yard', 'morning', null, {});
              director.s.W.debris.visible = true;
              director.s.W.loose.visible = false;
              director.music('soft');
              putRoofSheet(director);
              director.on({
                you: [-1.42, -0.62, -1.1, { mood: 'surprised' }],
                papa: [-0.78, -0.8, -1.2, { mood: 'worried' }],
              });
              director.eyes(director.V(-2.35, 0.4, -0.9));
              await t({
                shot: director.free([-1.2, 1.15, 3.9], [-1.62, 0.78, -0.8], 34, {
                  to: [
                    [-1.35, 1.1, 3.5],
                    [-1.68, 0.76, -0.8],
                  ],
                  sec: 6,
                }),
              });
            },
          ],
        },
      ],
    },
    eye: {
      near: 'lola',
      set(director) {
        director.s.place('yard');
        shared.power.value = 0;
        director.sky('eye');
        director.music('hush');
        director.s.W.loose.visible = false;
        director.s.W.debris.visible = true;
        director.s.W.debris.children[0].children.at(-1);
        director.cam(
          director.free([-1.9, 0.9, 5.6], [-1.2, 2.2, -2.2], 46, {
            to: [
              [0.6, 1.1, 5.4],
              [0.2, 2.5, -2.2],
            ],
            sec: 9,
          }),
        );
      },
      cues: [
        { shot: null },
        async (director, t) => {
          director.jump('sala', 'eye', 'hush', {
            you: [-0.92, -1.52, PI, { open: false }],
            lola: [-1.74, -0.8, 0.75, { low: ['sit', { h: 0.4 }], mood: 'sleepy' }],
            migo: [1.02, -0.02, -0.5, { low: ['sit', { h: 0.02 }], mood: 'sleepy' }],
            mama: [1.5, -0.2, -0.6, { low: ['sit', { h: 0.02 }], mood: 'sleepy' }],
          });
          director.s.W.chairs[0].position.set(-2.3, 0, 0.9);
          director.s.W.chairs[1].position.set(2.35, 0, 0.6);
          shared.power.value = 0;
          director.s.W.table.position.set(0.75, 0, -1.3);
          putFlashlight(director, 1.02, -1.25);
          director.s.light.a.i = 2.6;
          putRadio(director, 0.56, 0.612, -1.16, -0.2);
          director.look('you', director.V(-1.2, 3.2, -7));
          director.cam(
            director.free([-0.5, 1.3, 1], [-1, 1.45, -2.2], 38, {
              to: [
                [-0.7, 1.35, 0.3],
                [-1.05, 1.6, -2.2],
              ],
              sec: 5,
            }),
          );
          await director.wait(1.2);
          await t({ shot: null, act: null });
          director.face('you', 0.4);
          director.look('you', null);
        },
        async (director, t) => {
          director.sfx('vibe');
          director.give('phone', 'you', { hand: 'R', y: 0.64, z: 0.22, rx: -0.5 });
          director.s.thing('phone').userData.lit(true);
          director.glow('b', { on: 'you', c: '#cfe8ff', i: 2.2, d: 3.5 });
          await t({
            shot: director.cu('you', { abs: 0.2, w: 1.15, h: 1, dy: -0.14 }),
            sound: null,
            sec: 1,
            c: '#1a74c9',
          });
        },
        async (director, t) => {
          director.look('you', director.s.thing('phone').position);
          director.mood('you', 'surprised');
          await t({ shot: null });
        },
      ],
      async hold(director) {
        director.s.hide('phone');
        director.s.light.b = null;
        director.to('you', 0.22, -0.72, { v: 1.3, face: 0.25 });
        director.look('you', director.V(1.5, 1.2, -2.2));
        director.cam(director.free([0.55, 1.35, 4.2], [0.72, 0.8, -0.9], 35), 0.6);
      },
      ways: [
        {
          like: /stay|wait|radio|listen|hintay|antay|inside|loob|pagasa|check/,
          bond: { tonton: 1, mama: 1 },
          you: { act: 'talkR' },
          cues: [
            async (director, t) => {
              await director.to('you', 0.12, -0.92, { v: 1.5, face: 0.85 });
              director.look('you', director.s.thing('radio').position);
              director.act('you', 'reach', { at: [0.5, 0.72, -1.1], dur: 1.4 });
              director.sfx('static');
              for (const i of ['mama', 'migo', 'lola']) {
                director.mood(i, 'surprised');
              }
              const n = t({ shot: director.on3('radio', { w: 0.95, h: 0.85, up: 0.16 }) });
              await director.wait(3);
              director.cam(director.free([0.35, 1.2, 4], [0.72, 0.78, -0.8], 33));
              director.mood('you', 'surprised');
              await n;
            },
            async (director, t) => {
              director.sky('night', 0.8, 'dark');
              director.s.gust = 1;
              director.music('storm');
              director.s.env.flash();
              director.eyes(director.V(-1, 1.7, -2.4));
              await t({ shot: director.free([-0.1, 1.25, 1.8], [-0.95, 1.5, -2.2], 40), c: '#1a74c9' });
            },
            async (director, t) => {
              director.A('mama').low(null);
              director.A('migo').low(null);
              director.to('migo', 0.56, -0.5, { v: 1.5, face: 'you' });
              director.to('mama', 1.05, -0.62, { v: 1.2, face: -0.5 });
              director.face('you', 0.3);
              director.mood('you', 'proud');
              director.mood('mama', 'happy');
              director.look('you', 'migo');
              await t({ shot: director.wide(0.56, -0.5, { w: 1.9, h: 1.65, y: 0.86, up: 0.05 }) });
            },
          ],
        },
        {
          like: /outside|labas|go|run|see|look|tingin|takbo|door|pinto/,
          bond: { papa: -1 },
          async go(director) {
            director.mood('you', 'joy');
          },
          you: async (director, t) => {
            const n = t({ shot: null, act: 'hop' });
            await director.wait(0.8);
            director.s.W.doorT = 1;
            director.sfx('door');
            director.to('you', 1.5, -2.6, { v: 2.5 });
            await n;
          },
          cues: [
            async (director, t) => {
              director.jump('yard', 'eye', null, { you: [0, -1.9, 0.1, { mood: 'surprised' }] });
              shared.power.value = 0;
              director.s.W.loose.visible = false;
              director.s.W.debris.visible = true;
              director.s.W.doorT = director.s.W.doorK = 1;
              director.music('hush');
              director.look('you', director.V(1, 5, 4));
              director.to('you', 0.05, -0.15, { v: 0.9, face: 0.2 });
              await t({
                shot: director.free([0.9, 1, 4.9], [0.1, 1.3, -1.6], 42, {
                  to: [
                    [0.7, 0.9, 4],
                    [0.1, 1.2, -1.6],
                  ],
                  sec: 5,
                }),
              });
            },
            async (director, t) => {
              director.sky('night', 1.2);
              director.s.gust = -1.5;
              director.s.leaves.kT = 1;
              director.music('storm');
              director.s.env.flash();
              director.mood('you', 'afraid');
              director.act('you', 'stumble', { dur: 2.4 });
              await t({ c: '#1a74c9', shot: null, shake: 1.2, sec: 1.4 });
            },
            async (director, t) => {
              storm(director, 4);
              director.act('you', 'shiver', { hold: true });
              director.mood('you', 'afraid');
              director.look('you', null);
              await t({ shot: director.free([-0.8, 0.7, 4.1], [-0.6, 1.6, -1.4], 46) });
            },
            async (director, t) => {
              director.on({ papa: [0, -2.05, 0.1, { mood: 'afraid' }] });
              director.face('you', 0.6);
              const n = director.to('papa', 0.34, -0.55, { v: 3.2, face: 'you', open: 1.3 });
              director.cam(director.free([0.9, 1, 3.6], [0.2, 0.95, -0.7], 37), 0.3);
              await n;
              director.A('you').release();
              director.look('you', 'papa');
              await t({ shot: director.two('you', 'papa', { pad: 0.95, h: 1.8, y: 0.92 }), act: 'open' });
            },
            async (director, t) => {
              director.arms('papa', 'you');
              await director.wait(0.5);
              const n = director.to('papa', 0, -2.05, { v: 1.7 });
              const i = t({ shot: director.free([0.6, 1, 3.9], [0.1, 1, -1.4], 36) });
              await n;
              director.armsEnd('papa', 'you');
              director.off('papa', 'you');
              director.s.W.doorT = 0;
              director.sfx('slam');
              await i;
              director.jump('sala', 'night', 'dark', {
                you: [-0.15, 0.1, 0.35, { mood: 'worried' }],
                papa: [0.42, -0.1, -0.35, { mood: 'worried' }],
                migo: [-0.62, 0.15, 0.6, { mood: 'worried' }],
              });
              shared.power.value = 0;
              putFlashlight(director, 0.1, -0.4);
              director.act('you', 'hug', { with: 'papa', hold: true });
              director.cam(director.group(['you', 'papa', 'migo'], { pad: 0.7, h: 1.7, y: 0.88 }));
            },
          ],
        },
      ],
    },
    after: {
      near: 'migo',
      set(director, run) {
        director.s.place('yard');
        director.sky('morning');
        director.music('soft');
        const n = director.s.W;
        n.loose.visible = false;
        n.debris.visible = true;
        n.wireUp.visible = false;
        n.wireDown.visible = n.spark.visible = true;
        n.doorT = n.doorK = 1;
        if (run.log.some((i) => /plant pots/.test(i.label) && i.kind === 'good') || run.path === 'B') {
          director.put('pot', -0.98, 0, -1.95);
          director.put('pot2', 1.02, 0, -1.95);
        } else {
          director.put('pot2', 1.3, 0.1, -0.62, 0.6, 0, 1.45);
        }
        putRadio(director, 0.46, 0.13, -2.1, -0.15);
        director.on({
          you: [-0.18, -0.62, 0.25],
          migo: [0.3, -0.42, 0],
          mama: [0.72, -1.15, -0.2],
          lola: [-0.82, -1.12, 0.3],
          papa: [-1.55, -0.15, 0.6],
          dog: [1.62, 1.72, 1.35],
        });
        putRoofSheet(director);
        director.act('papa', 'pick', { hold: true });
        director.A('dog').lowT = director.A('dog').low = 0.35;
        if (hasItem(run, 'water')) {
          director.give('water', 'mama', { hand: 'R', y: 0.86, z: 0.26, off: [0, -0.07, 0.02] });
        }
        director.cam(
          director.free([0.4, 1.5, 7.6], [0.1, 1.7, -2], 42, {
            to: [
              [0.2, 1.2, 5.2],
              [0.1, 1.15, -2],
            ],
            sec: 8,
          }),
        );
      },
      cues: [
        async (director, t) => {
          director.sfx('rooster');
          await director.wait(0.8);
          await t({ shot: null });
        },
        async (e, t) => {
          if (hasItem(e.run, 'water')) {
            e.used('water', 'Clean water to drink when the tap ran dry.');
          }
          await t({ act: hasItem(e.run, 'water') ? null : 'talkB' });
        },
        async (director, t) => {
          const n = t({
            shot: director.free([-1.6, 1.3, 5], [-0.8, 0.5, 0.4], 40, {
              to: [
                [2, 1.2, 5],
                [3.2, 1.6, 0.6],
              ],
              sec: 5.5,
            }),
          });
          await director.wait(3.4);
          director.sfx('zap');
          director.cam(director.free([1.2, 1, 5.3], [2.95, 1.25, 0.9], 44), 0.9);
          await n;
        },
        async (director, t) => {
          director.face('migo', 0.9);
          const n = director.A('dog');
          director.look('migo', n);
          director.look('you', n);
          director.sfx('whine');
          director.cam(director.free([1.15, 0.62, 4.1], [1.92, 0.34, 1.4], 36));
          await director.wait(1.9);
          await t({
            shot: director.two('you', 'migo', { pad: 0.74, h: 1.3, y: 0.66 }),
            act: 'point',
            ao: { at: [1.9, 0.5, 1.6] },
          });
        },
      ],
      hold(director) {
        director.look('you', 'dog');
        director.look('migo', 'dog');
        director.cam(director.group(['you', 'migo', 'dog'], { pad: 0.62, h: 1.5, y: 0.62, up: 0.16, max: 3.2 }), 0.7);
      },
      ways: [
        {
          like: /papa|tell|sabihin|sumbong|report|barangay|call|tawag|far|layo|stay away|grown/,
          bond: { papa: 1, migo: 1 },
          async go(director) {
            director.A('papa').release();
          },
          you: async (e, t) => {
            e.to('you', -0.98, -0.3, { v: 2.5, face: 'papa' });
            e.cam(e.free([-0.9, 1.1, 3.9], [-1.15, 0.9, -0.2], 34), 0.4);
            await e.wait(0.8);
            e.face('papa', 'you');
            await t({ shot: null, act: 'point', ao: { at: [2.3, 0.6, 1.4] } });
          },
          cues: [
            async (director, t) => {
              director.give('phone', 'papa', { hand: 'L', x: 0.21, y: 1.24, z: 0.08 });
              await t({ shot: director.two('you', 'papa', { pad: 0.9, h: 1.8, y: 0.95 }), act: 'nod' });
            },
            async (director, t) => {
              director.on({ neighbor: [-0.85, 2.35, 1.1, { mood: 'happy' }] });
              const n = director.A('dog');
              director.look('neighbor', n);
              director.act('neighbor', 'wave');
              director.look('dog', 'neighbor');
              n.lowT = 0;
              director.cam(
                director.group(['neighbor', 'dog'], { pad: 0.75, h: 1.75, y: 0.8, ang: 0.22, up: 0.08, max: 3.6 }),
              );
              await director.wait(0.7);
              n.go(director.X - 0.28, 2.55, 2);
              director.sfx('bark');
              await t({ shot: null });
              director.act('neighbor', 'pat', {});
              n.sitT = 1;
              director.mood('migo', 'joy');
            },
          ],
        },
        {
          like: /stick|push|tulak|kahoy|patpat|move|save|dog|aso|touch/,
          bond: { papa: -1 },
          async go(director) {
            director.give('stick', 'you', { hand: 'R', y: 0.48, z: 0.2, rx: 0.1 });
            director.sfx('pick');
          },
          you: { act: null, mood: 'sure' },
          cues: [
            async (director, t) => {
              const n = director.to('you', 1.28, 0.92, { v: 1.3, face: 0.95 });
              director.cam(director.free([0.7, 0.9, 4.6], [1.6, 0.7, 1.1], 36), 0.5);
              await director.wait(0.9);
              director.A('papa').release();
              director.mood('papa', 'afraid');
              director.to('papa', 0.78, 0.72, { v: 3.4, face: 'you', open: 1.5 });
              await n;
              director.sfx('zap');
              director.act('papa', 'reach', { at: [1.15, 0.75, 0.95], dur: 2.2 });
              director.mood('you', 'afraid');
              director.face('you', 0.2);
              director.look('you', 'papa');
              await t({ shot: director.two('papa', 'you', { pad: 1, h: 1.8, y: 0.92 }), act: null });
            },
            async (director, t) => {
              director.s.drop('stick');
              const n = director.s.thing('stick');
              director.toss('stick', [1.05, 0.02, 1.25], 0.35, { arc: 0.02 });
              director.sfx('tap');
              director.to('you', 0.35, 0.3, { v: 1.3, face: 0.4 });
              director
                .to('papa', -0.18, 0.18, { v: 1.3, face: 0.4 })
                .then(() => director.give('phone', 'papa', { hand: 'L', x: 0.21, y: 1.24, z: 0.08 }));
              director.on({ neighbor: [-1.05, 2.45, 1.1, { mood: 'happy' }] });
              director.act('neighbor', 'wave');
              const i = director.A('dog');
              i.lowT = 0;
              director.look('dog', 'neighbor');
              director.look('neighbor', i);
              await director.wait(0.6);
              i.go(director.X - 0.48, 2.65, 2);
              director.sfx('bark');
              await t({
                shot: director.group(['neighbor', 'dog', 'you'], {
                  pad: 0.7,
                  h: 1.75,
                  y: 0.82,
                  ang: 0.22,
                  up: 0.08,
                  max: 3.4,
                }),
              });
              i.sitT = 1;
            },
          ],
        },
      ],
    },
  },
  ending(director, t, n) {
    director.s.place('yard');
    director.sky('morning');
    const i = director.s.W;
    i.debris.visible = false;
    i.wireUp.visible = true;
    i.doorT = i.doorK = 1;
    director.music('warm');
    const o = n === 'hero' || n === 'safe';
    const s = o ? 'grin' : 'worried';
    director.on({
      you: [-0.18, 0.22, 0.05, { mood: n === 'hero' ? 'proud' : o ? 'happy' : 'worried' }],
      migo: [0.26, 0.4, -0.1, { mood: o ? 'joy' : 'worried' }],
      mama: [n === 'lucky' ? 1.02 : 0.6, -0.12, -0.35, { mood: s }],
      papa: [-0.66, -0.12, 0.35, { mood: s }],
      lola: [n === 'lucky' ? 0.62 : 1.02, -0.02, -0.5, { mood: s }],
      dog: [-0.86, 0.52, 0.5],
    });
    director.A('dog').sitT = director.A('dog').sit = 1;
    director.put('bag', 0.8, 0, 0.62, -0.2);
    director.eyes('you');
    director.look('you', 'cam');
    director.cam(director.group(['you', 'migo', 'mama', 'papa', 'lola'], { pad: 0.62, h: 1.75, y: 0.9 }));
    if (o) {
      let a = 0;
      director.s.free.joy = (r) => {
        a -= r;
        if (a < 0) {
          a = 2.2;
          const l = ['migo', 'papa', 'mama', 'lola'][Math.floor(Math.random() * 4)];
          director.act(l, l === 'migo' ? 'cheer' : 'clap');
        }
      };
    }
  },
  endCue: async (e, t, n, i) => {
    await e.wait(0.6);
    await t(talkTo(e, i.who));
    e.cam(e.group(['you', 'migo', 'mama', 'papa', 'lola'], { pad: 0.62, h: 1.75, y: 0.9 }), 0.8);
    await e.wait(1.2);
  },
};
