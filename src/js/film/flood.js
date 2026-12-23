import { PI, bagLayout, celebrate, putRadio, rideAlong, sin, slideThing, storm, talkTo } from './helpers.js';
const ROOF_SPOTS = [
  ['you', 0.02, -0.62],
  ['migo', 0.46, -0.42],
  ['papa', -0.66, -0.8],
  ['mama', 1.02, -0.92],
  ['lola', -1.28, -0.4],
];
const FAMILY = ['you', 'migo', 'mama', 'papa', 'lola'];
const CAPE_AND_BOOTS = { cape: true, boots: true };
const BOOTS = { boots: true };
const bag = bagLayout({
  papers: [-0.5, -0.13, 0.15],
  candle: [-0.29, -0.13, 0],
  water: [0.3, -0.13, 0],
  clothes: [0.5, -0.12, -0.1],
  medicine: [-0.46, 0.14, 0.2],
  console: [-0.21, 0.17, 0.1],
  whistle: [0.2, 0.19, 0.4],
  flashlight: [0.45, 0.16, -0.7],
});
const salaScene = (director, t = 'rainy', n = 'grey') => {
  director.s.place('sala');
  director.sky(t, 0, n);
  director.s.W.brown.visible = true;
};
const yardScene = (director, t, n) => {
  director.s.place('yard');
  director.sky(t);
  director.flood(n);
  director.s.W.loose.visible = false;
};
const TRUCK_SEATS = [
  ['you', -0.3, 0.3],
  ['tonton', -0.28, -0.42],
  ['migo', 0.22, 0.34],
  ['lola', 0.74, 0.28],
  ['mama', 1.28, 0.26],
  ['papa', 1.3, -0.42],
];
const boardTruck = (director) => {
  const t = {};
  for (const [i] of TRUCK_SEATS) {
    t[i] = [0, 0, 0, { y: 0.7, low: ['sit', { h: 0.32 }], mood: 'happy' }];
  }
  director.on(t);
  rideAlong(director, TRUCK_SEATS, 'rtruck');
  director.on({ tanod: [0, 0, 0, { y: 0.7, mood: 'happy' }] });
  const n = director.s.free.ride;
  director.s.free.ride = (i) => {
    n(i);
    const o = director.s.thing('rtruck').position;
    const s = director.A('tanod');
    s.pos.x = o.x + 1.86;
    s.pos.z = o.z - 0.05;
  };
  director.s.free.ride(0);
};
export const floodFilm = {
  cover(director) {
    yardScene(director, 'rainy', 2);
    director.wear(FAMILY, CAPE_AND_BOOTS);
    director.on({
      you: [-0.36, 0.22, 0.12, { mood: 'sure' }],
      migo: [0.13, 0.36, -0.05, { mood: 'worried' }],
      mama: [0.6, -0.1, -0.3, { mood: 'worried' }],
      papa: [-0.94, -0.1, 0.32, { mood: 'sure' }],
      lola: [1.13, 0, -0.45, { mood: 'worried' }],
    });
    const t = director.V(2.2, 0.3, 4);
    for (const n of ['papa', 'mama', 'lola', 'migo']) {
      director.look(n, t);
    }
    director.look('you', 'cam');
    director.cam(director.wide(0.08, 0, { w: 2.75, h: 1.75, y: 0.8, push: 0.03 }));
  },
  scenes: {
    f_rain: {
      near: 'migo',
      set(director) {
        salaScene(director);
        director.music('soft');
        director.s.W.table.position.set(0.98, 0, -0.8);
        director.s.W.chairs[1].position.set(2, 0, -0.1);
        director.s.W.chairs[0].position.set(-2.1, 0, 0.75);
        putRadio(director, 0.72, 0.612, -0.74, -0.25);
        director.on({
          you: [-0.72, -1.56, PI, { open: false }],
          migo: [-1.22, -1.58, PI, { open: false }],
          lola: [-1.74, -0.6, 0.9, { low: ['sit', { h: 0.4 }] }],
        });
        director.s.W.rocker.position.set(-1.75, 0, -0.69);
        director.cam(director.on3('radio', { w: 0.86, h: 0.8, up: 0.16, ang: -0.1, push: 0.08 }));
      },
      cues: [
        async (director, t) => {
          director.sfx('static');
          const n = t({ shot: null });
          await director.wait(3.2);
          director.cam(
            director.free([-0.35, 1.35, 2.2], [-0.95, 1.05, -2], 36, {
              to: [
                [-0.5, 1.35, 1.5],
                [-0.98, 1.15, -2.2],
              ],
              sec: 6,
            }),
          );
          await n;
        },
        async (director, t) => {
          director.jump('yard', 'rainy', null, {});
          director.s.W.loose.visible = false;
          director.flood(1);
          await t({
            shot: director.free([3.2, 0.7, 6.2], [1.6, 0.75, 0], 44, {
              to: [
                [1.4, 0.85, 5.9],
                [0.5, 0.85, -0.6],
              ],
              sec: 6,
            }),
          });
        },
        async (director, t) => {
          director.s.W.doorT = 1;
          director.sfx('door');
          director.on({ migo: [0.18, -1.96, 0.15, { mood: 'joy' }], you: [-0.24, -1.98, 0.1] });
          await director.wait(0.35);
          director.to('migo', 0.36, -1.28, { v: 1.5, face: 0.5, open: false });
          director.to('you', -0.2, -1.4, { v: 1.5, face: 0.35 });
          director.look('you', director.V(1.6, 0.2, 2));
          await t({ shot: director.group(['you', 'migo'], { pad: 0.8, h: 1.45, y: 0.7 }), act: 'hop', mood: 'joy' });
          director.act('migo', 'point', { at: [1.4, 0.4, 2.2] });
        },
        async (director, t) => {
          await t({ shot: director.cu('you', { abs: 0.22, w: 0.95 }) });
        },
      ],
      hold(director) {
        director.look('migo', 'you');
        director.look('you', 'migo');
        director.cam(director.two('you', 'migo', { pad: 0.82, h: 1.4, y: 0.68 }), 0.5);
      },
      ways: [
        {
          like: /inside|loob|stay|dirty|marumi|\bno\b|huwag|safe|not play|don't play|keep|out of/,
          bond: { mama: 1, migo: 1 },
          you: async (e, t) => {
            e.face('you', 'migo');
            await t({ shot: e.two('you', 'migo', { pad: 0.78, h: 1.35, y: 0.68 }), act: 'shake' });
          },
          cues: [
            async (director, t) => {
              director.mood('migo', 'happy');
              director.on({ mama: [0, -2.05, 0.2, { mood: 'happy' }] });
              director.to('you', -0.46, -1.22, { v: 1.5, face: 0.85 });
              director.to('migo', 0.58, -1.1, { v: 1.5, face: -0.75 });
              director.look('mama', 'you');
              director.look('you', 'mama');
              director.look('migo', 'mama');
              director.cam(director.free([0.15, 1.45, 3.1], [0.05, 0.98, -1.5], 36), 0.5);
              await director.to('mama', 0.05, -1.7, { v: 1, face: -0.1 });
              await t({ shot: null, act: 'heart' });
            },
          ],
        },
        {
          like: /play|laro|water|swim|langoy|splash|few minutes|puddle|tubig|sige/,
          bond: { migo: 1, mama: -1 },
          you: async (director, t) => {
            await t({ shot: director.cu('you', { w: 0.95 }), act: 'hop' });
          },
          cues: [
            async (director, t) => {
              director.to('you', 0.6, 1.75, { v: 2.5, face: 0.1 });
              director.to('migo', 1.32, 1.95, { v: 2.5, face: -0.3 });
              director.cam(director.free([0.9, 0.85, 6.1], [0.95, 0.6, 1], 36), 0.7);
              await director.wait(1.5);
              for (const i of ['you', 'migo']) {
                director.A(i).pos.y = -0.04;
                director.mood(i, 'joy');
                director.act(i, 'hop');
              }
              director.sfx('splash2');
              for (let i = 0; i < 4; i++) {
                director.s.rings.add(director.X + 0.6 + i * 0.22, 0.07, 1.9 + 0.1 * sin(i * 4), 0.5);
              }
              const n = t({ shot: null });
              await director.wait(1.2);
              director.act('migo', 'cheer');
              director.act('you', 'dance', { dur: 1.6 });
              director.sfx('splash');
              await n;
            },
            async (director, t) => {
              director.A('you').release();
              director.mood('you', 'ouch');
              director.act('you', 'stumble', { dur: 1.3 });
              await t({ shot: director.cu('you', { w: 1 }), c: '#e23d28' });
            },
            async (director, t) => {
              director.act('you', 'knee', { hold: true });
              director.look('you', director.V(0.6, 0.1, 2));
              director.mood('migo', 'worried');
              director.look('migo', 'you');
              await t({ shot: director.two('you', 'migo', { pad: 0.85, h: 1.35, y: 0.55 }) });
            },
            async (director, t) => {
              director.s.W.doorT = 1;
              director.on({ mama: [0, -1.95, 0.3, { mood: 'worried' }] });
              director.look('mama', 'you');
              director.A('you').release();
              director.look('you', 'mama');
              director.look('migo', 'mama');
              await t({ shot: director.free([-1.3, 1.2, 2.2], [-0.02, 1.1, -2], 36), act: 'open' });
              director.A('you').pos.y = director.A('migo').pos.y = 0;
              director.to('you', 0.16, -1.18, { v: 2.5, face: 0.5 });
              director.to('migo', 0.62, -1.02, { v: 2.5, face: -0.3 });
              director.cam(director.free([0.6, 1.1, 4.6], [0.28, 0.82, -1.2], 36), 0.5);
              await director.wait(1.3);
            },
          ],
        },
      ],
    },
    f_moveup: {
      near: 'papa',
      set(director) {
        salaScene(director);
        director.music('tense');
        const t = director.s.W;
        t.tvOn.visible = true;
        t.table.position.set(1.55, 0, -0.35);
        t.chairs[0].position.set(-1, 0, -1.2);
        t.chairs[1].position.set(-2.2, 0, 0.4);
        putRadio(director, 1.25, 0.612, -0.3, -0.25);
        director.put('papers', 1.62, 0.612, -0.2, 0.2);
        director.put('medicine', 1.86, 0.612, -0.24);
        director.on({
          you: [0.28, -0.35, 3, { low: ['sit', { h: 0.02 }], open: false }],
          migo: [-0.2, -0.22, 2.9, { low: ['sit', { h: 0.02 }], open: false }],
          papa: [1.6, -1.05, -0.2],
        });
        director.act('papa', 'reach', { at: [2.4, 1.5, -1], hold: true });
        director.cam(director.on3('radio', { w: 0.9, h: 0.85, up: 0.16, ang: -0.15, push: 0.08 }));
      },
      cues: [
        async (e, t) => {
          const n = t({ shot: null });
          await e.wait(3.1);
          e.cam(e.free([-0.7, 1.15, 3.9], [0.1, 0.72, -1.2], 34));
          await n;
        },
        async (director, t) => {
          director.jump('yard', 'rainy', null, {});
          director.s.W.loose.visible = false;
          director.flood(1);
          director.s.W.flood.u.uShore.value = 0.1;
          director.s.W.flood.y = director.s.W.flood.yT = 0.075;
          let n = 0;
          director.s.free.rise = (i) => {
            n += i;
            director.s.W.flood.u.uShore.value = 0.1 - n * 0.16;
          };
          await t({
            shot: director.free([-1.6, 0.42, 4.9], [0.2, 0.55, -1.2], 46, {
              to: [
                [-0.4, 0.42, 4.6],
                [0.4, 0.55, -1.6],
              ],
              sec: 5,
            }),
          });
        },
        async (director, t) => {
          darkSala(director);
          director.act('papa', 'reach', { at: [2.4, 1.5, -1], dur: 1.2 });
          await t({ shot: director.full('papa', { w: 1.6, h: 1.95, abs: -0.1 }), act: 'talkB' });
        },
      ],
      hold(director) {
        director.A('you').low(null);
        director.to('you', 0.62, -0.42, { v: 1.5, face: 'papa' });
        director.look('you', 'papa');
        director.face('papa', 'you');
        director.look('papa', 'you');
        director.cam(director.free([0.55, 1.3, 4.6], [1.05, 0.92, -0.7], 35), 0.5);
      },
      ways: [
        {
          like: /help|tulong|carry|buhat|paper|medicine|gamot|shelf|food|high|taas|move|lipat|akyat/,
          bond: { papa: 1 },
          you: { act: 'yay' },
          cues: [
            async (director, t) => {
              await director.to('you', 1.16, 0.12, { v: 1.5, face: 0.9 });
              director.act('you', 'reach', { at: [1.6, 0.7, -0.2], dur: 0.8 });
              await director.wait(0.4);
              director.give('papers', 'you', { both: true, gap: 0.07, off: [0, -0.06, 0.04] });
              director.sfx('pick');
              director.cam(director.free([0.35, 1.35, 4.4], [1.75, 1.02, -0.6], 36), 0.6);
              await director.to('papa', 2.06, -0.62, { v: 1.5, face: 'you' });
              await director.to('you', 1.48, 0.2, { v: 1.5, face: 'papa' });
              director.look('papa', 'you');
              director.give('papers', 'papa', { hand: 'R', y: 1.1, z: 0.3, off: [0, -0.08, 0.03] });
              await director.wait(0.5);
              director.face('papa', 1.5, false);
              director.act('papa', 'reach', { at: [2.55, 1.6, -0.85], dur: 1.2 });
              await director.wait(0.4);
              director.s.drop('papers');
              director.toss('papers', [2.62, 1.49, -0.82], 0.4, { arc: 0.05 });
              director.toss('medicine', [2.62, 1.49, -1.22], 0.5, { arc: 0.25 });
              director.sfx('tap');
              await director.wait(0.6);
              director.face('papa', 'you');
              director.mood('you', 'proud');
              await t({ shot: director.two('you', 'papa', { pad: 0.85, h: 1.8, y: 0.95, ang: -0.25 }), act: 'yay' });
            },
          ],
        },
        {
          like: /tv|watch|nood|show|later|mamaya|finish/,
          bond: { papa: -1 },
          async go(director) {
            director.A('you').low('sit', { h: 0.02 });
          },
          you: async (director, t) => {
            director.face('you', 2.6, false);
            director.look('you', director.V(0.36, 0.7, -2));
            await t({ shot: director.free([-0.5, 0.95, 2.6], [0.52, 0.55, -0.8], 34), act: null });
          },
          cues: [
            async (director, t) => {
              director.A('you').low(null);
              director.face('papa', 'you');
              director.face('you', 'papa');
              await t({ shot: director.two('you', 'papa', { pad: 0.95, h: 1.85, y: 0.95 }), act: 'talkB' });
            },
            async (director, t) => {
              const n = director.s.W;
              n.wet.visible = true;
              n.wet.material.opacity = 0;
              director.each(2.5, (i) => {
                n.wet.material.opacity = 0.62 * i;
              });
              director.sfx('splash');
              director.put('papers', 0.95, 0.03, 0.35, 0.4, -PI / 2);
              director.mood('you', 'sad');
              await director.to('you', 0.62, 0.22, { v: 1.5, face: 1.2 });
              director.act('you', 'pick', { dur: 0.9 });
              await director.wait(0.5);
              director.give('papers', 'you', { both: true, gap: 0.07, off: [0, -0.06, 0.04] });
              director.look('you', director.s.thing('papers').position);
              director.s.water = 0.02;
              director.to('papa', 1.35, -0.25, { v: 1.5, face: 'you' });
              await t({ shot: director.free([0.15, 1.1, 4], [0.95, 0.8, -0.1], 34) });
            },
          ],
        },
      ],
    },
    f_bag: {
      near: 'mama',
      ...bag.acts,
      set(director) {
        salaScene(director);
        director.music('tense');
        bag.lay(director);
        director.on({
          you: [-0.4, -0.52, 0.25],
          mama: [0.42, -0.58, -0.25],
          migo: [-0.98, -0.18, 0.75],
          papa: [1.6, -1.05, 1.2],
        });
        director.act('papa', 'reach', { at: [2.55, 1.5, -1], hold: true });
        director.look('you', 'mama');
        director.cam(director.wide(0.05, -0.2, { w: 1.8, h: 1.65, y: 0.88, up: 0.14 }));
      },
      cues: [
        { act: 'talkB', shot: null },
        async (e, t) => {
          await t({ shot: e.wide(0, -0.2, { w: 1.5, h: 1.45, y: 0.9, up: 0.16 }), act: 'talkR' });
        },
        async (director, t) => {
          director.look('you', director.V(0, 0.65, 0.2));
          await t({ shot: director.cu('you', { abs: 0.1, w: 0.95 }) });
        },
      ],
    },
    f_evac: {
      near: 'lola',
      set(director) {
        salaScene(director, 'dusk', 'lit');
        director.music('storm');
        const t = director.s.W;
        t.table.position.set(-0.42, 0, -1.62);
        t.chairs[0].position.set(-2.3, 0, 0.9);
        t.chairs[1].position.set(2.3, 0, 0.5);
        director.glow('a', { p: [0, 1.75, -0.3], c: '#ffdca0', i: 3.2, d: 7 });
        putRadio(director, -0.52, 0.612, -1.52, 0.1);
        director.put('bag', 0.02, 0, 0.35, 0.2);
        director.wear(['you', 'migo', 'mama', 'papa'], CAPE_AND_BOOTS);
        director.on({
          you: [0.1, -0.4, 0.1],
          migo: [0.5, -0.16, -0.1],
          mama: [0.86, -0.62, -0.4],
          papa: [2.15, -0.5, -0.9],
          lola: [-1.74, -0.86, 0.75, { low: ['sit', { h: 0.4 }] }],
        });
        director.eyes(director.V(-0.52, 0.75, -1.52));
        storm(director, 8);
        director.cam(director.on3('radio', { w: 0.95, h: 0.9, up: 0.18, ang: -0.12 }));
      },
      cues: [
        async (director, t) => {
          const n = t({ shot: null });
          await director.wait(3);
          director.cam(director.wide(0.75, -0.3, { w: 2.3, h: 1.9, y: 0.96, up: 0.05, ang: 0.1 }));
          for (const i of ['mama', 'papa', 'you']) {
            director.mood(i, 'worried');
          }
          await n;
        },
        async (director, t) => {
          let n = 0;
          director.s.free.siren = (i) => {
            n += i;
            director.glow('b', { p: [-0.9, 1.5, -1.5], c: '#ffb01f', i: 2.6 * Math.max(0, sin(n * 7)), d: 5 });
          };
          director.eyes(director.V(1.5, 1.2, -2.2));
          for (const i of ['you', 'migo', 'mama']) {
            director.mood(i, 'surprised');
          }
          await t({ shot: director.group(['you', 'migo', 'mama'], { pad: 0.66, h: 1.6, y: 0.9 }), c: '#1a74c9' });
        },
        async (director, t) => {
          const n = director.s.W;
          n.doorT = 1;
          director.sfx('door');
          director.on({ tanod: [1.5, -2.75, 0] });
          director.give('mega', 'tanod', { hand: 'R', x: -0.13, y: 1.27, z: 0.3 });
          await director.to('tanod', 1.5, -2.02, { v: 1.3, face: -0.2 });
          director.eyes('tanod');
          await t({ shot: director.free([1.02, 1.3, 1.4], [1.46, 1.16, -2], 34), act: null, sound: null });
        },
        async (director, t) => {
          director.s.hide('mega');
          director.eyes('lola');
          director.face('you', 'lola');
          director.mood('lola', 'worried');
          await t({ shot: director.full('lola', { w: 1.5, h: 1.45, abs: 0.35 }), act: 'shake' });
        },
      ],
      hold(director) {
        director.to('you', -1.06, -0.5, { v: 1.5, face: 'lola' });
        director.look('you', 'lola');
        director.look('lola', 'you');
        director.cam(director.free([-0.75, 1.15, 3.5], [-1.28, 0.78, -0.7], 35), 0.5);
      },
      ways: [
        {
          like: /help|tulong|lola|walk|go|carry|bag|evacuat|ready|together|sama|tara|lakad/,
          bond: { lola: 2 },
          you: async (e, t) => {
            await t({ shot: null, act: 'talkB' });
          },
          cues: [
            async (director, t) => {
              director.mood('lola', 'tender');
              await t({ shot: director.two('lola', 'you', { pad: 0.78, h: 1.35, y: 0.78 }), act: 'nod' });
              director.A('lola').low(null);
              director.wear('lola', CAPE_AND_BOOTS);
              director.A('lola').pos.set(director.X - 1.44, 0, -0.44);
              director.A('you').pos.set(director.X - 0.86, 0, -0.42);
              director.give('bag', 'you', { hand: 'L', y: 0.34, off: [0.02, -0.34, 0.02] });
              director.sfx('cloth');
              director.hands('lola', 'you');
              director.to('you', -0.08, -0.46, { v: 0.95, face: 0.5 });
              director.to('lola', -0.62, -0.44, { v: 0.95, face: 0.5 });
              director.eyes('lola');
              director.cam(
                director.free([-0.3, 1.25, 4.1], [-0.4, 0.86, -0.6], 37, {
                  to: [
                    [-0.3, 1.25, 4.1],
                    [-0.12, 0.86, -0.6],
                  ],
                  sec: 1.8,
                }),
              );
              await director.wait(1.9);
              director.handsEnd();
            },
          ],
        },
        {
          like: /stay|home|bahay|dito|knee|deep|later|fine|hintay/,
          bond: { lola: 0, papa: -1 },
          you: { act: 'hug', ao: { with: 'lola' } },
          cues: [
            async (director, t) => {
              director.A('you').release();
              await director.to('papa', -0.36, -0.42, { v: 1.5, face: 'you' });
              director.look('you', 'papa');
              await t({ shot: director.group(['lola', 'you', 'papa'], { pad: 0.7, h: 1.75, y: 0.92 }), act: 'talkB' });
            },
            async (director, t) => {
              const n = director.A('lola');
              n.low(null);
              director.wear('lola', CAPE_AND_BOOTS);
              n.pos.set(director.X - 1.36, 0, -0.5);
              director.to('tanod', -0.92, -0.55, { v: 1.5, face: -0.8 });
              director.give('bag', 'you', { hand: 'L', y: 0.34, off: [0.02, -0.34, 0.02] });
              director.to('you', 0.92, -0.1, { v: 1.5, face: -0.6 });
              director.to('migo', 1.3, -0.42, { v: 1.5, face: -0.6 });
              await director.wait(1);
              director.hands('lola', 'papa');
              director.to('papa', 0.28, -0.8, { v: 0.9, face: 0.5 });
              director.to('lola', -0.24, -0.66, { v: 0.9, face: 0.5 });
              director.mood('lola', 'happy');
              await t({
                shot: director.group(['tanod', 'lola', 'papa', 'you'], { pad: 0.55, h: 1.8, y: 0.9, max: 2.4 }),
              });
              director.handsEnd();
            },
          ],
        },
      ],
    },
    f_walk: {
      tone: 'tense',
      near: 'tonton',
      set(director) {
        yardScene(director, 'dusk', 2);
        director.music('storm');
        const t = director.s.W;
        t.doorT = t.doorK = 1;
        t.glow.visible = true;
        director.wear([...FAMILY, 'tonton'], CAPE_AND_BOOTS);
        director.on({
          you: [-0.1, -0.55, 0.2],
          migo: [0.34, -0.36, 0],
          mama: [0.74, -0.98, -0.2],
          papa: [-0.62, -0.98, 0.3],
          lola: [-1.1, -0.52, 0.4],
          tanod: [-1.75, 0.2, 0.8],
        });
        director.give('bag', 'papa', { hand: 'L', y: 0.5, off: [0.03, -0.34, 0.02] });
        director.hands('you', 'migo');
        storm(director, 7);
        director.cam(
          director.free([0.2, 1.3, 8.6], [0.05, 1.15, -0.6], 40, {
            to: [
              [0.1, 1.15, 6.8],
              [0, 0.95, -0.6],
            ],
            sec: 8,
          }),
        );
      },
      cues: [
        async (e, t) => {
          const n = t({ shot: null });
          await e.wait(2.6);
          e.cam(
            e.free([-2.2, 0.5, 4.6], [1.6, 0.35, 0.8], 44, {
              to: [
                [-1.4, 0.5, 4.6],
                [2.2, 0.35, 0.8],
              ],
              sec: 4,
            }),
          );
          await n;
        },
        async (director, t) => {
          director.on({ tonton: [4.2, 1.55, -1.4] });
          director.handsEnd('you', 'migo');
          director.eyes('tonton');
          director.to('tonton', 1.62, 0.72, { v: 1.6, face: 'you' });
          director.cam(director.free([1, 1.1, 6.2], [1.15, 0.8, 0.2], 37), 0.4);
          await director.wait(1);
          await t({ act: 'wave', shot: null });
          director.act('tonton', 'point', { at: [5.2, 0.8, 2.2] });
        },
        async (e, t) => {
          e.eyes('tanod');
          await t({ shot: e.full('tanod', { w: 1.6, h: 1.7, abs: 0.2, y: 0.95 }), act: 'open' });
        },
      ],
      hold(director) {
        director.look('you', 'tonton');
        director.look('tonton', 'you');
        director.face('you', 'tonton');
        director.cam(director.group(['you', 'migo', 'tonton'], { pad: 0.62, h: 1.55, y: 0.8, up: 0.05 }), 0.6);
      },
      ways: [
        {
          like: /wait|hintay|truck|family|tanod|stay|together|rescue|safe/,
          bond: { tonton: 1, papa: 1 },
          you: async (e, t) => {
            await t({ shot: e.two('you', 'tonton', { pad: 0.8, h: 1.5, y: 0.76 }), act: 'shake' });
          },
          cues: [
            async (director, t) => {
              const n = director.put('rtruck', 12.5, 0, 2.35);
              n.userData.on = true;
              director.cam(director.free([0.7, 1.35, 8.6], [1.35, 1, 0.4], 38), 0.5);
              director.eyes(n.position);
              slideThing(director, 'rtruck', 2.55, 2.7);
              await t({ c: '#1a74c9' });
              for (const i of [...FAMILY, 'tonton']) {
                director.mood(i, 'happy');
              }
              director.act('migo', 'cheer');
              await director.wait(1.4);
            },
            async (director, t) => {
              const n = t({
                shot: director.free([2.4, 1.75, 8.6], [2.95, 1.4, 1.6], 38, {
                  to: [
                    [-0.5, 1.65, 8.8],
                    [0.15, 1.35, 1.6],
                  ],
                  sec: 6.4,
                }),
              });
              director.s.hide('bag');
              boardTruck(director);
              await director.wait(1);
              slideThing(director, 'rtruck', -0.35, 5.4, { out: true });
              await n;
              await director.wait(1.8);
            },
          ],
        },
        {
          like: /shortcut|short cut|fast|bilis|faster|tonton|lot|water|tubig|run|takbo/,
          bond: { tonton: 1, papa: -1 },
          you: { act: 'yay', mood: 'sure' },
          cues: [
            async (director, t) => {
              director.to('you', 3.35, 1.45, { v: 1.7, face: 0.4 });
              director.to('tonton', 4.05, 1.75, { v: 1.9, face: 0.2 });
              director.cam(director.group(['you', 'tonton'], { pad: 0.78, h: 1.6, y: 0.78, up: 0.06 }), 0.8);
              await director.wait(1.4);
              director.flood(3, 2.2);
              director.sfx('splash2');
              const n = t({ shot: null });
              await director.wait(1);
              for (const i of ['you', 'tonton']) {
                director.mood(i, 'afraid');
                director.act(i, 'stumble', { dur: 3.4 });
              }
              director.shake(0.5);
              await n;
            },
            async (director, t) => {
              director.to('tanod', 2.3, 1.35, { v: 2.8, face: 'you', open: 1.2 });
              director.look('you', 'tanod');
              await t({ shot: director.free([2.3, 1.2, 6.2], [2.85, 1, 1.2], 37), act: 'open' });
            },
            async (director, t) => {
              director.flood(2, 2);
              director.hands('tanod', 'you');
              director.to('tanod', 1.62, 0.22, { v: 1.4, face: -0.3 });
              director.to('you', 1.1, 0.08, { v: 1.6, face: 0.1 });
              director.to('tonton', 2.14, -0.02, { v: 1.7, face: -0.2 });
              director.eyes('you');
              director.cam(director.free([1.55, 1.25, 7.4], [1.32, 0.95, -0.2], 38), 0.8);
              const n = t({ shot: null });
              await director.wait(1.6);
              director.handsEnd();
              const i = director.put('rtruck', 12.5, 0, 2.35);
              i.userData.on = true;
              director.sfx('honk');
              await slideThing(director, 'rtruck', 2.55, 2.3);
              director.cam(
                director.free([2.4, 1.75, 8.6], [2.95, 1.4, 1.6], 38, {
                  to: [
                    [-0.3, 1.65, 8.8],
                    [0.35, 1.35, 1.6],
                  ],
                  sec: 5.6,
                }),
              );
              director.s.hide('bag');
              boardTruck(director);
              for (const o of ['you', 'tonton']) {
                director.mood(o, 'worried');
              }
              await director.wait(0.8);
              slideThing(director, 'rtruck', -0.15, 4.8, { out: true });
              await n;
              await director.wait(1.8);
            },
          ],
        },
      ],
    },
    f_center: {
      aside: [
        [
          /\b(buy|new one|new truck|new toy|bili|bibili|bibilhan|bagong)\b/,
          'Really, {sib}? Thank you. But I’m still sad now.',
        ],
      ],
      near: 'migo',
      set(director) {
        evacuationCourt(director);
        director.cam(
          director.free([0.2, 1.7, 8.8], [0, 1.75, -1], 42, {
            to: [
              [0.1, 1.35, 6.6],
              [0, 1, -0.6],
            ],
            sec: 7,
          }),
        );
      },
      cues: [
        { shot: null },
        async (e, t) => {
          e.eyes('mama', 'you', 'migo', 'tonton');
          await t({ shot: e.full('mama', { w: 1.6, h: 1.75, abs: -0.1 }), act: 'talkB' });
        },
        async (director, t) => {
          director.look('migo', 'you');
          director.look('you', 'migo');
          await t({ shot: director.cu('migo', { w: 1 }), act: 'open', mood: 'sad' });
        },
        async (director, t) => {
          await director.to('tonton', -0.92, 0.95, { v: 1.5, face: 'you' });
          director.look('you', 'tonton');
          await t({ shot: director.two('tonton', 'you', { pad: 0.8, h: 1.45, y: 0.74 }), act: 'talkR' });
        },
      ],
      hold(director) {
        director.cam(director.group(['tonton', 'you', 'migo'], { pad: 0.66, h: 1.5, y: 0.74 }), 0.5);
      },
      ways: [
        {
          like: /stay|comfort|draw|drawing|guhit|hug|yakap|no|can't|wait|center|here|dito/,
          bond: { migo: 2, mama: 1 },
          you: async (director, t) => {
            director.face('you', 'migo');
            director.look('you', 'migo');
            await t({
              shot: director.two('you', 'migo', { pad: 0.76, h: 1.3, y: 0.68 }),
              act: 'hug',
              ao: { with: 'migo', dur: 3 },
            });
          },
          cues: [
            async (director, t) => {
              director.A('you').release();
              for (const [n, i, o, s] of [
                ['you', -0.26, 0.42, 0.45],
                ['migo', 0.3, 0.46, -0.45],
              ]) {
                const a = director.A(n);
                a.pos.set(director.X + i, 0, o);
                a.yaw = a.yawT = s;
                a.low('sit', { h: 0.02 }, true);
              }
              director.put('crayons', 0.02, 0.03, 0.8);
              director.put('drawing', 0.02, 0.035, 0.62, 0, -PI / 2);
              director.look('you', director.s.thing('drawing').position);
              director.act('you', 'reach', { at: [0, 0.08, 0.66], dur: 2.2 });
              director.mood('migo', 'happy');
              director.music('warm');
              await t({ shot: director.wide(0.02, 0.45, { w: 1.35, h: 1.15, y: 0.5, up: 0.2 }), act: null });
            },
            async (director, t) => {
              director.give('drawing', 'migo', {
                both: true,
                gap: 0.11,
                y: 0.42,
                z: 0.24,
                off: [0, 0.02, 0],
                rx: -0.25,
              });
              director.mood('migo', 'joy');
              director.to('mama', 0.82, 0.22, { v: 1.2, face: -0.9 });
              director.look('mama', 'you');
              await t({ shot: director.group(['you', 'migo', 'mama'], { pad: 0.72, h: 1.65, y: 0.8 }), act: 'heart' });
            },
          ],
        },
        {
          like: /sneak|go back|balik|get|kunin|run|takbo|quick|home|truck|toy|tonton/,
          bond: { tonton: 1, mama: -1 },
          you: async (e, t) => {
            await t({ shot: e.two('tonton', 'you', { pad: 0.76, h: 1.4, y: 0.74 }), act: 'shh' });
            e.to('you', -4.4, 1.9, { v: 2.5 });
            e.to('tonton', -4.9, 1.6, { v: 2.5 });
            await e.wait(0.9);
          },
          cues: [
            async (director, t) => {
              director.jump('yard', 'night', null, {
                you: [2.5, 1.35, -1.3, { open: false, mood: 'worried' }],
                tonton: [3.2, 1.65, -1.3, { open: false, mood: 'worried' }],
              });
              director.s.W.loose.visible = false;
              director.flood(2);
              director.music('tense');
              director.wear(['you', 'tonton'], { cape: true, boots: true });
              director.to('you', 0.35, 1.35, { v: 0.85, face: 0.2 });
              director.to('tonton', 1.1, 1.65, { v: 0.85, face: -0.1 });
              await t({
                shot: director.free([1.6, 1, 6.8], [1.5, 0.85, 0.6], 38, {
                  to: [
                    [0.9, 0.95, 6.2],
                    [0.9, 0.8, 0.6],
                  ],
                  sec: 5,
                }),
              });
            },
            async (director, t) => {
              director.flood(3, 0.5);
              for (const n of ['you', 'tonton']) {
                director.mood(n, 'afraid');
                director.act(n, 'stumble', { dur: 3 });
              }
              for (let n = 0; n < 5; n++) {
                director.s.rings.add(director.X + 0.2 + n * 0.25, 0.44, 1.5 + 0.2 * sin(n * 3), 0.8);
              }
              await t({ shot: director.free([0.8, 0.95, 5], [0.72, 0.75, 1], 37), c: '#1a74c9' });
            },
            async (e, t) => {
              storm(e, 5);
              await t({ shot: null });
            },
            async (director, t) => {
              director.on({ tanod: [-2.5, 0.6, 1.2, { mood: 'worried' }] });
              director.give('flashlight', 'tanod', { hand: 'R', z: 0.26 });
              const n = director.V(0.4, 0.9, 1.4);
              director.torch('flashlight', () => n);
              director.glow('a', { p: [0.2, 1.9, 3.4], c: '#ffe8b8', i: 1.7, d: 5 });
              director.s.light.torch.i = 5;
              director.to('tanod', -0.55, 1.05, { v: 1.8, face: 'you' });
              director.look('you', 'tanod');
              director.look('tonton', 'tanod');
              await t({ shot: director.group(['tanod', 'you', 'tonton'], { pad: 0.7, h: 1.5, y: 0.98 }), act: 'open' });
            },
            async (director, t) => {
              evacuationCourt(director, true);
              director.on({
                you: [-0.3, 0.95, 0.3, { mood: 'sad' }],
                tonton: [-0.86, 0.8, 0.4, { mood: 'sad' }],
                tanod: [-1.42, 0.3, 0.6],
                migo: [0.3, 0.55, -0.5, { mood: 'worried' }],
                mama: [0.88, 0.1, -0.6, { mood: 'worried' }],
              });
              director.wear(['you', 'tonton'], {});
              director.music('soft');
              director.look('mama', 'you');
              director.look('migo', 'you');
              await t({
                shot: director.group(['tanod', 'tonton', 'you', 'mama'], { pad: 0.66, h: 1.75, y: 0.9, max: 3 }),
              });
            },
            async (director, t) => {
              await director.to('mama', 0.22, 0.62, { v: 2.5, face: 'you' });
              director.face('you', 'mama');
              director.act('mama', 'hug', { with: 'you', dur: 3.5 });
              await t({ shot: director.two('you', 'mama', { pad: 0.8, h: 1.65, y: 0.9 }), act: null });
            },
          ],
        },
      ],
    },
    f_home: {
      near: 'papa',
      set(director) {
        director.s.place('yard');
        director.sky('sunny');
        director.music('play');
        const t = director.s.W;
        t.loose.visible = false;
        t.debris.visible = true;
        t.mud(true);
        director.on({
          you: [0.1, 2.45, PI, { open: false }],
          migo: [0.62, 2.65, PI, { open: false }],
          papa: [-0.5, 2.85, PI, { open: false }],
          mama: [1.15, 2.95, PI, { open: false }],
          lola: [-1.05, 2.65, PI, { open: false }],
        });
        director.give('radio', 'papa', { hand: 'L', x: 0.3, y: 0.52, off: [0.02, -0.28, 0.02], ry: PI / 2 });
        director.s.thing('radio').userData.on = true;
        director.cam(
          director.free([0.2, 1.5, 8.8], [0.1, 1.35, -1], 42, {
            to: [
              [0.1, 1.3, 7.6],
              [0, 1.05, -1.6],
            ],
            sec: 8,
          }),
        );
      },
      cues: [
        async (e, t) => {
          for (const [n, i, o] of ROOF_SPOTS) {
            e.to(n, i, o, { v: n === 'lola' ? 0.9 : 1, face: 0.2 * -Math.sign(i) });
          }
          await t({ shot: null });
        },
        async (director, t) => {
          const n = t({
            shot: director.free([-2.3, 0.95, 2.9], [-1.5, 0.42, -2.2], 36, {
              to: [
                [1.3, 0.95, 3.1],
                [1, 0.55, -2.3],
              ],
              sec: 5.5,
            }),
          });
          director.eyes(director.V(1.4, 0.4, -2.3));
          for (const i of ['papa', 'mama', 'lola']) {
            director.mood(i, 'worried');
          }
          await n;
        },
        async (director, t) => {
          director.look('migo', 'you');
          director.look('you', 'migo');
          await t({ shot: director.two('you', 'migo', { pad: 0.8, h: 1.35, y: 0.66 }), act: 'hop' });
        },
      ],
      hold(director) {
        director.look('you', director.V(0, 1, -2.3));
        director.cam(director.group(['papa', 'you', 'migo'], { pad: 0.7, h: 1.75, y: 0.92 }), 0.5);
      },
      ways: [
        {
          like: /wait|hintay|papa|check|electric|kuryente|outside|labas|safe|boots/,
          bond: { papa: 1, migo: 1 },
          you: async (e, t) => {
            e.face('you', 'migo');
            await t({ shot: e.two('you', 'migo', { pad: 0.76, h: 1.3, y: 0.66 }), act: 'shake' });
          },
          cues: [
            async (director, t) => {
              director.wear(FAMILY, BOOTS);
              director.s.hide('radio');
              director.face('papa', 0.5);
              director.eyes('papa');
              await t({ shot: director.group(['papa', 'you', 'migo'], { pad: 0.66, h: 1.75, y: 0.92 }), act: 'yay' });
            },
          ],
        },
        {
          like: /run|takbo|race|inside|loob|light|ilaw|switch|barefoot|paa|room/,
          bond: { papa: -1 },
          you: async (director, t) => {
            director.s.W.doorT = 1;
            director.to('you', 0.02, -2.3, { v: 3 });
            director.to('migo', 0.14, -1.9, { v: 2.6 });
            await t({ shot: director.free([0.9, 1, 3.9], [0.15, 0.85, -1.6], 37), act: null });
          },
          cues: [
            async (director, t) => {
              director.jump('sala', 'sunny', 'grey', {
                you: [0.82, -1.52, PI, { open: false }],
                migo: [1.42, -1.62, -0.6],
              });
              const n = director.s.W;
              n.mudG.visible = true;
              n.doorT = n.doorK = 1;
              n.table.position.set(-0.9, 0, -0.2);
              n.chairs[0].position.set(-1.9, 0, 0.3);
              n.chairs[0].rotation.set(0, 0.5, 1.4);
              n.chairs[0].position.y = 0.2;
              n.chairs[1].position.set(2.2, 0, 0.7);
              director.act('you', 'reach', { at: [0.92, 1.16, -2.08], hold: true });
              director.cam(director.free([0.1, 1.2, 2.5], [0.95, 1, -1.9], 35));
              await director.wait(0.8);
              director.on({ papa: [1.5, -2.5, 0, { mood: 'afraid', open: false }] });
              director.sfx('gasp');
              director.to('papa', 1.22, -1.28, { v: 2.6, face: 'you', open: 1.4 });
              director.to('migo', 1.95, -1.15, { v: 2.5, face: -0.7 });
              await director.wait(0.4);
              director.A('you').release();
              director.mood('you', 'surprised');
              director.face('you', 0.6);
              director.look('you', 'papa');
              await t({ shot: director.free([0.5, 1.3, 2.9], [1.12, 1, -1.5], 36), act: 'open' });
            },
            async (director, t) => {
              director.jump('yard', 'sunny', null, {
                you: [-0.02, -0.62, 0.2, { mood: 'worried' }],
                migo: [0.46, -0.42, -0.1],
                papa: [-0.66, -0.8, 0.4],
                mama: [1.02, -0.92, -0.3],
                lola: [-1.28, -0.4, 0.5],
              });
              const n = director.s.W;
              n.loose.visible = false;
              n.debris.visible = true;
              n.mud(true);
              director.wear(FAMILY, BOOTS);
              director.look('papa', 'you');
              await t({ shot: director.wide(-0.1, -0.5, { w: 2.5, h: 1.8, y: 0.88, up: 0.04 }) });
            },
          ],
        },
      ],
    },
    f_scratch: {
      near: 'mama',
      set(director) {
        director.s.place('yard');
        director.sky('sunny');
        director.music('soft');
        const t = director.s.W;
        t.loose.visible = false;
        t.debris.visible = true;
        t.mud(true);
        t.doorT = t.doorK = 1;
        director.wear(['mama', 'papa', 'migo'], BOOTS);
        director.on({
          you: [-0.05, -1.92, 0.1, { low: ['sit', { h: 0.15 }], mood: 'worried' }],
          mama: [1.55, -0.55, 0.6],
          migo: [2.05, -0.1, -0.4],
        });
        director.act('mama', 'pick', { hold: true });
        showSore(director);
        director.cam(
          director.free([0.35, 0.75, 2.2], [-0.03, 0.42, -1.6], 34, {
            to: [
              [0.25, 0.62, 1.3],
              [-0.05, 0.32, -1.6],
            ],
            sec: 6,
          }),
        );
      },
      cues: [
        { shot: null },
        async (director, t) => {
          const n = director.s.thing('sore').position;
          director.look('you', n.clone());
          await t({ shot: director.free([0.75, 0.85, 1.1], [-0.02, 0.58, -1.75], 34), act: null });
        },
      ],
      hold(director) {
        director.A('mama').release();
        director.face('mama', -0.9);
        director.cam(director.free([0.7, 1.05, 3.6], [0.55, 0.72, -1.3], 36), 0.6);
      },
      ways: [
        {
          like: /tell|mama|sabihin|sumbong|honest|scratch|doctor|doktor|totoo/,
          bond: { mama: 2 },
          you: async (director, t) => {
            director.to('mama', 0.72, -1.15, { v: 2.5, face: 'you' });
            director.look('you', 'mama');
            await director.wait(0.5);
            await t({ shot: director.two('you', 'mama', { pad: 0.85, h: 1.65, y: 0.82 }), act: 'talkR' });
          },
          cues: [
            async (director, t) => {
              director.act('mama', 'pat', { with: 'you' });
              await t({ shot: null, act: null });
            },
            async (director, t) => {
              clinic(director);
              director.mood('you', 'happy');
              await t({ shot: director.group(['mama', 'you', 'doctor'], { pad: 0.66, h: 1.7, y: 0.9 }) });
            },
          ],
        },
        {
          like: /secret|hide|tago|lihim|quiet|nothing|wala|don't tell|not tell/,
          bond: { mama: -1 },
          you: async (director, t) => {
            await t({ shot: director.cu('you', { abs: 0.2, w: 1 }), act: null });
            director.mood('you', 'sad');
            director.look('you', director.V(-2, 0.4, 1));
            await director.wait(0.5);
          },
          cues: [
            async (director, t) => {
              director.jump('room', 'sunny', 'day', {
                you: [-1.02, 0.12, 0.5, { low: ['sit', { h: 0.68 }], mood: 'sleepy' }],
              });
              director.s.W.bedroom(true);
              director.act('you', 'shiver', { hold: true });
              await t({ shot: director.free([0.1, 1.05, 3.1], [-0.95, 0.78, -0.3], 35) });
            },
            async (director, t) => {
              director.on({ mama: [-0.05, 0.2, -1.1, { mood: 'worried' }] });
              director.A('you').release();
              director.look('you', 'mama');
              director.act('mama', 'pat', { with: 'you' });
              await t({ shot: director.two('you', 'mama', { pad: 0.8, h: 1.65, y: 0.86 }), act: null });
            },
            async (director, t) => {
              clinic(director);
              director.mood('you', 'tender');
              director.mood('mama', 'tender');
              await t({ shot: director.group(['mama', 'you', 'doctor'], { pad: 0.66, h: 1.7, y: 0.9 }) });
            },
          ],
        },
      ],
    },
  },
  ending(director, t, n) {
    director.s.place('yard');
    director.sky('sunny');
    const i = director.s.W;
    i.loose.visible = false;
    i.mud(true);
    i.doorT = i.doorK = 1;
    director.music('warm');
    director.wear(FAMILY, BOOTS);
    const o = n === 'hero' || n === 'safe';
    const s = o ? 'grin' : 'worried';
    director.on({
      you: [-0.18, 0.22, 0.05, { mood: n === 'hero' ? 'proud' : o ? 'happy' : 'worried' }],
      migo: [0.26, 0.4, -0.1, { mood: o ? 'joy' : 'worried' }],
      mama: [n === 'lucky' ? 1.02 : 0.6, -0.12, -0.35, { mood: s }],
      papa: [n === 'back' ? -1.18 : -0.66, -0.12, 0.35, { mood: s }],
      lola: [n === 'lucky' ? 0.62 : 1.02, -0.02, -0.5, { mood: s }],
    });
    if (n === 'back') {
      director.on({ tanod: [-0.72, 0.06, 0.4, { mood: 'worried' }] });
    }
    director.eyes('you');
    director.look('you', 'cam');
    director.cam(
      director.group(
        n === 'back' ? ['tanod', 'you', 'migo', 'mama', 'papa'] : ['you', 'migo', 'mama', 'papa', 'lola'],
        { pad: 0.62, h: 1.75, y: 0.9 },
      ),
    );
    if (o) {
      celebrate(director, ['migo', 'papa', 'mama', 'lola']);
    }
  },
  endCue: async (director, t, n, i) => {
    const o = director.A('tanod').root.visible;
    await director.wait(0.6);
    await t(talkTo(director, i.who));
    director.cam(
      director.group(o ? ['papa', 'you', 'migo', 'mama', 'tanod'] : ['you', 'migo', 'mama', 'papa', 'lola'], {
        pad: 0.62,
        h: 1.75,
        y: 0.9,
      }),
      0.8,
    );
    await director.wait(1.2);
  },
};
function darkSala(director) {
  director.s.place('sala');
  director.s.water = null;
  delete director.s.free.rise;
  director.sky('rainy', 0, 'grey');
  const t = director.s.W;
  t.brown.visible = t.tvOn.visible = true;
  t.table.position.set(1.55, 0, -0.35);
  t.chairs[0].position.set(-1, 0, -1.2);
  t.chairs[1].position.set(-2.2, 0, 0.4);
  putRadio(director, 1.25, 0.612, -0.3, -0.25);
  director.put('papers', 1.62, 0.612, -0.2, 0.2);
  director.put('medicine', 1.86, 0.612, -0.24);
  director.on({
    you: [0.28, -0.35, 3, { low: ['sit', { h: 0.02 }], open: false }],
    migo: [-0.2, -0.22, 2.9, { low: ['sit', { h: 0.02 }], open: false }],
    papa: [1.6, -1.05, -0.2],
  });
}
function evacuationCourt(director, t) {
  const n = t ? (director.jump('field', 'night', 'court', {}), director.s.W) : director.s.place('field');
  n.rainZ = -6;
  n.court.visible = n.evac.visible = true;
  n.flag.visible = false;
  n.people('families');
  director.sky('night', 0, 'court');
  director.glow('a', { p: [0, 3.2, 2.2], c: '#fff0cc', i: 4.5, d: 9 });
  if (!t) {
    director.music('soft');
    director.on({
      you: [-0.32, 0.92, 0.25],
      migo: [0.24, 1.02, -0.2],
      mama: [0.86, 0.42, -0.4],
      papa: [-1.36, -0.1, 0.5],
      lola: [0.02, -0.02, 0.1, { low: ['sit', { h: 0.04 }] }],
      tonton: [-1.75, 1.1, 0.9],
    });
    director.put('bag', 0.62, 0.02, -0.05, -0.3);
    director.act('lola', 'heart', { dur: 3 });
  }
}
function showSore(director) {
  const t = director.put('sore', 0, 0, 0);
  director.s.free.sore = () => {
    const n = director.A('you');
    const i = n.lR.foot;
    i.updateWorldMatrix(true, false);
    t.position.set(0, 0.026, 0.085).applyMatrix4(i.matrixWorld);
    t.quaternion.setFromRotationMatrix(i.matrixWorld);
  };
}
function clinic(director) {
  director.jump('room', 'sunny', 'day', {
    mama: [-0.46, -0.3, 0.6],
    you: [0.1, -0.1, 0.35, { low: ['sit', { h: 0.3 }] }],
    doctor: [0.72, 0.02, -0.75, { mood: 'happy' }],
  });
  const t = director.s.W;
  t.blank.visible = true;
  director.put('stool', 0.1, 0, -0.12);
  director.put('firstaid', 1.46, 0, 0.35, -0.5);
  director.give('medicine', 'doctor', { hand: 'R', y: 0.92, z: 0.3, off: [0, -0.05, 0.02] });
  director.look('you', 'doctor');
  director.look('doctor', 'you');
  director.look('mama', 'doctor');
}
