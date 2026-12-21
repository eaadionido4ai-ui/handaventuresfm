export const sin = Math.sin;
export const PI = Math.PI;
const TABLE_Y = 0.612;
const TABLE_Z = 0.12;
export const putRadio = (director, t, n, i, o = 0) => director.put('radio', t, n, i, o);
export function bagLayout(e) {
  const t = (n) => (n === 'flashlight' ? 0.03 : n === 'whistle' ? 0.01 : 0);
  return {
    lay(director) {
      const i = director.s.W;
      const o = i.table;
      o.visible = true;
      o.position.set(0, 0, TABLE_Z);
      i.chairs[0].position.x = -1.7;
      i.chairs[1].position.x = 1.6;
      director.put('bag', 0, TABLE_Y, TABLE_Z - 0.06, 0);
      director.s.thing('bag').userData.openT = 1;
      for (const s in e) {
        const [a, r, l] = e[s];
        director.put(s, a, TABLE_Y + t(s), TABLE_Z + r, l);
      }
      if (e.whistle) {
        director.s.thing('whistle').rotation.x = -0.9;
      }
    },
    acts: {
      toggle(director, i, o, s) {
        const a = director.s.thing(o);
        const [r, l] = e[o] ?? [0, 0];
        a.visible = true;
        const c = director.A('you');
        c.acts.length = 0;
        c.act('reach', { at: director.V(s ? r * 0.7 : 0, TABLE_Y + 0.12, TABLE_Z + 0.05), dur: 0.7 });
        director.mood('you', 'happy');
        if (s) {
          director.toss(o, [0, TABLE_Y + 0.3, TABLE_Z - 0.07], 0.34, { arc: 0.16 }).then(() => {
            if (director.ui.picks?.includes(o) || !director.ui.asking) {
              a.visible = false;
            }
          });
        } else {
          a.position.set(director.X, TABLE_Y + 0.34, TABLE_Z - 0.07);
          director.toss(o, [r, TABLE_Y + t(o), TABLE_Z + l], 0.34, { arc: 0.16 });
        }
        director.look('you', a.position.clone());
        director.look('mama', a.position.clone());
      },
      async packed(director, run) {
        for (const s of run.bag) {
          director.s.hide(s);
        }
        const o = director.s.thing('bag').userData;
        o.openT = 0;
        director.sfx('zip');
        director.look('you', 'mama');
        await director.wait(0.5);
        director.act('you', 'pat', {});
        await director.wait(0.3);
      },
      after: async (director, i, o) => {
        director.look('mama', 'you');
        await i({
          shot: director.two('you', 'mama', { pad: 0.7, h: 1.35, y: 0.95 }),
          act: o.log.at(-1).kind === 'good' ? 'clap' : 'shake',
        });
      },
      hold(director) {
        director.look('you', director.V(0, 0.65, 0.25));
        director.look('mama', 'you');
        director.cam(director.wide(0, 0, { w: 1.48, h: 1.28, y: 0.86, up: 0.3, push: 0 }), 0.6);
      },
    },
  };
}
export const putFlashlight = (director, t = 0.1, n = -0.55) => {
  director.put('flashlight', t, 0.7, n, 0, -PI / 2);
  director.s.thing('flashlight').userData.lit(true);
  director.glow('a', { p: [t, 1.75, n + 0.25], c: '#ffe2a8', i: 5.2, d: 6.5 });
};
export const storm = (director, t = 6) => {
  let n = 2;
  director.s.free.storm = (i) => {
    n -= i;
    if (n < 0) {
      n = t * (0.6 + Math.random());
      director.s.env.flash();
      setTimeout(() => director.dead || director.sfx('thunder'), 500);
    }
  };
};
export const rideAlong = (director, t, n) => {
  director.s.free.ride = () => {
    const i = director.s.thing(n).position;
    for (const [o, s, a] of t) {
      const r = director.A(o);
      r.pos.x = i.x + s;
      r.pos.z = i.z + a;
    }
  };
};
export const slideThing = (director, t, n, i, o = {}) => {
  const s = director.s.thing(t);
  const a = s.position.x;
  const r = director.X + n;
  return director.each(i, (l) => {
    const c = o.out ? l * l : 1 - (1 - l) * (1 - l);
    s.position.x = a + (r - a) * c;
    s.position.y = 0.012 * sin(l * 40) * (1 - l);
  });
};
export const celebrate = (director, t) => {
  let n = 0;
  director.s.free.joy = (i) => {
    n -= i;
    if (n < 0) {
      n = 2.2;
      const o = t[Math.floor(Math.random() * t.length)];
      director.act(o, o === 'migo' ? 'cheer' : 'clap');
    }
  };
};
export const talkTo = (director, t) => {
  const n = director.A(t);
  const i = director.A('you');
  const o = Math.min(n.pos.x, i.pos.x) - 0.01;
  const s = Math.max(n.pos.x, i.pos.x) + 0.01;
  director.look('you', t);
  return {
    act: 'talkB',
    to: 'you',
    ...(t === 'firefighter' ? { look: director.V(0.05, 1.22, 1.5) } : {}),
    shot: director.group(
      director.s.cast.filter((a) => a.H && a.root.visible && a.pos.x >= o && a.pos.x <= s),
      { pad: 0.8, h: 1.75, y: 0.9 },
    ),
  };
};
