import { Stage } from './engine/stage.js';
import { DEFAULT_BAG_ITEMS, ITEMS } from './story/items.js';
import { CHARACTER_NAMES, portrait } from './ui/portraits.js';
import {
  applyBag,
  applyChoice,
  changeBond,
  cleanName,
  clone,
  endingFor,
  isValidRun,
  newRun,
  sceneChoices,
  sceneText,
  shuffledChoices,
} from './story/run.js';
import { CUT, Director } from './engine/director.js';
import { UI, byId, emblem, endingEmblem, escapeHtml, markIcon, starIcon } from './ui/ui.js';
import { Sound } from './engine/audio.js';
import { findAside, matchTypedItems, matchTypedMove, replyToTypedMove } from './story/typed-moves.js';
import { STORIES } from './stories.js';
import { REVIEWS, VERSION } from './about.js';
import { Tour } from './ui/tour.js';
const TEST_MODE = false;
const ui = new UI();
const sound = new Sound();
let stage;
let director = null;
let storyIndex = 0;
let sceneStart = null;
let playedScenes = [];
let playing = false;
let idleTime = 0;
let lastFrame = 0;
let changingStory = 0;
addEventListener('unhandledrejection', (e) => {
  if (e.reason === CUT) {
    e.preventDefault();
  }
});
const SAVE_KEY = 'handaventures:v1';
const save = { name: '', hero: 'ate', age: '', ends: {}, runs: {}, last: {}, set: {}, at: 0 };
try {
  Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY)) ?? {});
} catch {}
if (!save.last || typeof save.last !== 'object') {
  save.last = {};
}
const writeSave = () => {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {}
};
const savedRun = (storyId) => {
  const saved = save.runs[storyId];
  const entry = STORIES.find((item) => item.id === storyId);
  return saved && entry.film && isValidRun(saved.run, entry.story) ? saved : null;
};
const validHistory = (history, entry) =>
  Array.isArray(history) && history.every((run) => isValidRun(run, entry.story)) ? history : [];
const lastFinished = (storyId) => {
  const finished = save.last[storyId];
  const entry = STORIES.find((item) => item.id === storyId);
  return finished && entry.film && validHistory(finished.hist, entry).length && Array.isArray(finished.end?.log)
    ? finished
    : null;
};
const AGE_RANGES = [
  ['u6', '6 or younger'],
  ['7-9', '7 to 9'],
  ['10-12', '10 to 12'],
  ['13-17', '13 to 17'],
  ['adult', 'Grown-up'],
];
const needsGrownUp = () => save.age === 'u6' || save.age === '7-9';
const grownUpNote = () =>
  (save.age === 'u6'
    ? 'Handaventures is made for ages 7 to 12, so please play with a grown-up. '
    : 'Please play with a grown-up nearby. ') +
  (voice ? 'The lines will move slowly and be read aloud.' : 'The lines will move slowly.') +
  ' You can change this in Settings.';
function setReadingHelp(enabled) {
  if (enabled) {
    save.help = { pace: ui.set.pace, tts: ui.set.tts };
    ui.set.pace = 'slow';
    if (voice) {
      ui.set.tts = true;
    }
  } else if (save.help) {
    if (ui.set.pace === 'slow') {
      ui.set.pace = save.help.pace;
    }
    if (ui.set.tts) {
      ui.set.tts = save.help.tts;
    }
    delete save.help;
  }
  saveSettings();
}
let afterGrownUp = null;
let grownUpConfirmed = false;
function askForGrownUp(onReady) {
  if (!needsGrownUp() || grownUpConfirmed) {
    grownUpConfirmed = false;
    onReady();
    return;
  }
  afterGrownUp = onReady;
  ui.sheet(
    'Play with a grown-up',
    `<div class="hi">${portrait('mama', save.hero, 'happy')}<p>${save.age === 'u6' ? 'Handaventures is made for children 7 to 12. ' : ''}Ask a parent, a teacher or an older family member to play with you. Talk about each choice together.</p></div><button class="btn y big" data-a="withme">A grown-up is with me</button><button class="btn" data-a="later">I’ll ask a grown-up first</button>`,
  );
}
const nextFrame = () =>
  new Promise((resolve) => (TEST_MODE ? setTimeout(resolve, 0) : requestAnimationFrame(() => setTimeout(resolve, 0))));
const setLoadProgress = (percent) => {
  byId('load').querySelector('b').style.width = percent + '%';
};
async function boot() {
  Object.assign(ui.set, save.set);
  applySettings();
  await nextFrame();
  setLoadProgress(25);
  const fonts = document.fonts;
  if (fonts) {
    await Promise.race([
      Promise.all([
        fonts.load('400 40px "Bowlby One"'),
        fonts.load('500 18px "Playpen Sans"'),
        fonts.load('700 18px "Playpen Sans"'),
      ]).catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);
  }
  setLoadProgress(50);
  await nextFrame();
  try {
    const smallDevice = Math.min(screen.width, screen.height) < 360 || (navigator.deviceMemory ?? 8) <= 2;
    stage = new Stage(byId('stage'), {
      keep: !!TEST_MODE,
      shadow: smallDevice ? 768 : 1024,
      maxPR: smallDevice ? 1.5 : 1.75,
    });
  } catch (error) {
    console.error(error);
    byId('load').querySelector('p').textContent =
      'This browser cannot draw the 3D scenes. Try another browser on the same phone.';
    byId('load').querySelector('.bar').hidden = true;
    return;
  }
  stage.calm(ui.calm);
  stage.onStep = (mover) =>
    sound.sfx(
      stage.water != null ? 'wade' : stage.env.cur.wet > 0.5 && !stage.env.room ? 'splash' : 'step',
      mover.H.hr < 0.21 ? 0.7 : 1,
    );
  setLoadProgress(75);
  await nextFrame();
  bindInput();
  storyIndex = Math.min(STORIES.length - 1, save.at ?? 0);
  showShelf();
  stage.update(0.016);
  try {
    stage.r.compile(stage.scene, stage.camera);
  } catch {}
  stage.render();
  setLoadProgress(100);
  await nextFrame();
  byId('load').style.opacity = 0;
  setTimeout(() => byId('load')?.remove(), 420);
  ui.iris(true);
  if (TEST_MODE) {
    window.ready = 1;
  } else {
    requestAnimationFrame(onFrame);
  }
  if (!save.toured && (!TEST_MODE || window.__tour)) {
    setTimeout(offerTour, TEST_MODE ? 0 : 900);
  }
}
function onFrame(now) {
  requestAnimationFrame(onFrame);
  const dt = Math.min(0.05, (now - lastFrame) / 1e3 || 0.016);
  const elapsed = now - lastFrame;
  lastFrame = now;
  if (!document.hidden) {
    step(dt);
    stage.render();
    if (elapsed < 200) {
      stage.tune(elapsed);
    }
  }
}
function step(dt) {
  ui.update(dt, stage);
  if (!(ui.covered && playing)) {
    stage.cam.safe(...ui.safe());
    stage.update(dt);
    director?.update(dt * (ui.asking ? 1 : stage.ts));
    if (ui.asking || !playing) {
      idleGestures(dt);
    }
  }
}
function idleGestures(dt) {
  idleTime += dt;
  if (idleTime < 4.2) {
    return;
  }
  idleTime = -Math.random() * 2.5;
  const idle = stage.cast.filter(
    (member) => member.H && !member.acts.length && !member.busy && !member.lowK.crawl && !member.lowK.duck,
  );
  const actor = idle[Math.floor(Math.random() * idle.length)];
  if (!actor) {
    return;
  }
  const handsFree = !actor.holdL && !actor.holdR;
  actor.act(
    ['nod', 'look', handsFree ? 'heart' : 'nod', handsFree ? 'shrug' : 'look', handsFree ? 'think' : 'nod'][
      Math.floor(Math.random() * 5)
    ],
  );
}
const CHAPTERS_ICON =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M9.5 6H20M9.5 12H20M9.5 18H20"/><path d="M4 6h.5M4 12h.5M4 18h.5" stroke-width="3.6"/></svg>';
const LOCK_ICON =
  '<svg width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="2" y="8.5" width="14" height="10" rx="2.5"/><path d="M5.2 8.5V6a3.8 3.8 0 0 1 7.6 0v2.5"/></svg>';
const REDO_ICON =
  '<svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h8a4.500 4.500 0 0 1 0 9H8M4 8l4-4M4 8l4 4"/></svg>';
function showShelf() {
  playing = false;
  replay = null;
  byId('rep').hidden = true;
  director?.kill();
  ui.cancel();
  sceneStart = null;
  byId('top').hidden = byId('dock').hidden = true;
  byId('shelf').hidden = false;
  const entry = STORIES[storyIndex];
  ui.theme(entry);
  ui.story = entry.story;
  ui.hero = save.hero;
  director = new Director(stage, ui, sound, newRun(entry.story, save.name, save.hero));
  stage.look = save.hero;
  stage.clear();
  sound.bed();
  sound.setMood('play');
  director.fast = true;
  (entry.film ?? STORIES[0].film).cover(director);
  director.fast = false;
  for (let i = 0; i < 14; i++) {
    stage.update(0.033);
  }
  drawCard();
  stage.cam.safe(...ui.safe());
  stage.cam.snap();
}
function drawCard() {
  const entry = STORIES[storyIndex];
  const story = entry.story;
  const found = save.ends[entry.id] ?? [];
  const endings = Object.keys(story.endings);
  const saved = savedRun(entry.id);
  const chapterCount = chaptersFromSave(entry)?.hist.length ?? 0;
  byId('card').innerHTML =
    `<div class="tabs" role="tablist" aria-label="Stories">${STORIES.map((item, i) => `<button class="tab${(save.ends[item.id] ?? []).length === 4 ? ' all' : ''}" role="tab" aria-selected="${i === storyIndex}" aria-label="${item.name}" data-at="${i}">${emblem(item.icon, item.c)}</button>`).join('')}</div><h2>${entry.name}</h2><div class="ln"><span class="haz">${entry.hazard}</span>${entry.grown ? '<span class="grow">With a grown-up</span>' : ''}<span class="ends" style="margin-left:auto" role="img" aria-label="${found.length} of 4 endings found">${endings.map((ending) => endingEmblem(story, ending, found.includes(ending))).join('')}</span></div><p class="sh">${entry.short}</p><div class="two"><button class="btn y" id="bPlay"${entry.film ? '' : ' disabled'}>${entry.film ? (saved ? 'Go on' : 'Play') : 'Coming soon'}</button>${saved ? '<button class="btn" id="bOver">Start over</button>' : ''}</div>${chapterCount ? `<button class="lk chl" id="bChap">${CHAPTERS_ICON}<span>Chapters you played</span><b class="cnt">${chapterCount}</b></button>` : ''}<nav><button class="lk" id="bHow">How to play</button><button class="lk" id="bAbout">About</button><button class="lk" id="bSet">Settings</button></nav>`;
  byId('bPlay').onclick = () => {
    sound.start();
    if (saved) {
      askForGrownUp(() => beginRun(saved.run, saved.hist));
    } else {
      startNew();
    }
  };
  if (saved) {
    byId('bOver').onclick = () => {
      sound.start();
      startNew();
    };
  }
  if (chapterCount) {
    byId('bChap').onclick = () => {
      sound.start();
      sound.sfx('page');
      showChapters(chaptersFromSave(entry));
    };
  }
  byId('bHow').onclick = showHowToPlay;
  byId('bAbout').onclick = showAbout;
  byId('bSet').onclick = showSettings;
  for (const tab of byId('card').querySelectorAll('.tab')) {
    tab.onclick = () => goToStory(+tab.dataset.at);
  }
}
async function goToStory(index) {
  index = (index + STORIES.length) % STORIES.length;
  if (!(index === storyIndex || changingStory || tour.on)) {
    changingStory = 1;
    sound.start();
    sound.sfx('whoosh');
    ui.theme(STORIES[index]);
    await ui.iris(false);
    storyIndex = save.at = index;
    writeSave();
    showShelf();
    await ui.iris(true);
    changingStory = 0;
  }
}
function startNew() {
  grownUpConfirmed = false;
  const entry = STORIES[storyIndex];
  if (entry.grown) {
    ui.sheet(
      'For grown-ups first',
      `<p class="note o">${entry.story.contentNote.replace(/^<b>.*?<\/b>\s*/, '').replace(/^./, (first) => first.toUpperCase())}</p><button class="btn y big" data-a="grown">A grown-up is with me</button><button class="btn" data-close>Pick another story</button>`,
    );
    return;
  }
  showPlayerSheet();
}
function showPlayerSheet() {
  ui.sheet(
    'Who is playing?',
    `<div class="fld"><label for="plName">Your name or nickname</label><input id="plName" maxlength="14" autocomplete="off" value="${escapeHtml(save.name)}" placeholder="Tala"><small>It stays on this device.</small></div><div class="fld"><span id="ageL">How old are you?</span><div class="ages" role="group" aria-labelledby="ageL">${AGE_RANGES.map(([age, label]) => `<button type="button" data-a="age" data-age="${age}" aria-pressed="${save.age === age}">${label}</button>`).join('')}</div><p class="note o anote" id="ageNote" role="status"${needsGrownUp() ? '' : ' hidden'}>${needsGrownUp() ? grownUpNote() : ''}</p></div><div class="fld"><span>Play as</span><div class="heroes">${['ate', 'kuya'].map((hero) => `<button data-a="hero" data-h="${hero}" aria-pressed="${save.hero === hero}">${portrait('you', hero)}<span>${hero === 'ate' ? 'Ate' : 'Kuya'}<br><small>Migo’s big ${hero === 'ate' ? 'sister' : 'brother'}</small></span></button>`).join('')}</div></div><div class="fld"><span>How should the lines move on?</span><div class="seg">${paceButtons()}</div></div><button class="btn y big" data-a="go">Start the story</button>`,
  );
}
const paceButtons = () =>
  [
    ['auto', 'By themselves'],
    ['slow', 'Slowly'],
    ['tap', 'When I tap'],
  ]
    .map(
      ([pace, label]) =>
        `<button type="button" data-a="pace" data-v="${pace}" aria-pressed="${ui.set.pace === pace}">${label}</button>`,
    )
    .join('');
function beginRun(run, history = []) {
  playedScenes = history.map(clone);
  byId('shelf').hidden = true;
  byId('top').hidden = byId('dock').hidden = false;
  ui.close();
  playRun(clone(run));
}
function saveRun(run) {
  save.runs[run.story] = run ? { run, hist: playedScenes.slice(-12) } : undefined;
  writeSave();
}
async function playRun(run, watch = null) {
  director?.kill();
  ui.cancel();
  playing = true;
  if (!watch && replay) {
    replay = null;
    byId('rep').hidden = true;
  }
  const entry = STORIES.find((item) => item.id === run.story);
  const story = entry.story;
  const film = entry.film;
  storyIndex = STORIES.indexOf(entry);
  ui.theme(entry);
  ui.story = story;
  ui.hero = run.hero;
  stage.look = run.hero;
  const show = (director = new Director(stage, ui, sound, run));
  show.story = story;
  show.t = entry;
  ui.voice = speak;
  show.used = (itemId, note) => {
    if (run.bag.includes(itemId)) {
      run.used[itemId] = note;
    }
  };
  const watchFrom = watch ? clone(run) : null;
  try {
    if (run.at === 'END') {
      await playEnding(show, run, story, film);
      return;
    }
    for (;;) {
      const start = clone(run);
      if (!watch) {
        sceneStart = start;
        saveRun(start);
      }
      const scene = story.scenes[run.at];
      const shot = film.scenes[run.at];
      show.fast = false;
      show.last = null;
      show.prev = null;
      ui.hush();
      ui.quiet();
      sound.bed();
      ui.drawIris(0);
      ui.k = ui.kT = 0;
      stage.clear();
      show.fast = true;
      shot.set(show, run);
      show.fast = false;
      for (let i = 0; i < 14; i++) {
        stage.update(0.033);
      }
      ui.stars(run.stars);
      ui.status(scene.status, scene.time, scene.title);
      stage.cam.safe(...ui.safe());
      stage.cam.snap();
      ui.chapter(scene.title, watch ? 'Watching again' : scene.time);
      sound.sfx('iris');
      await ui.iris(true);
      await show.wait(shot.still ?? 1);
      show.ok();
      await show.scene(sceneText(scene, run), shot.cues);
      ui.hush();
      show.ok();
      let outcome;
      let way;
      let choices = null;
      let typed = null;
      if (watch) {
        show.fast = false;
        shot.hold?.(show, run);
        if (!shot.hold) {
          show.cam(show.group(show.near(show.A('you')).map((actor) => actor.id)), 0.5);
        }
        if (scene.type === 'bag') {
          const items = scene.items ?? DEFAULT_BAG_ITEMS;
          const picks = watch.how.picks.filter((id) => items.includes(id)).slice(0, scene.pick);
          ui.showBag(scene, items, []);
          await show.wait(0.6);
          show.ok();
          const shown = [];
          for (const id of picks) {
            shown.push(id);
            ui.showBag(scene, items, shown);
            sound.sfx('pick');
            shot.toggle?.(show, run, id, true);
            await show.wait(0.45);
            show.ok();
          }
          await show.wait(0.8);
          show.ok();
          ui.shut();
          outcome = applyBag(run, scene, picks, ITEMS);
        } else {
          choices = sceneChoices(scene, run);
          const ways = choices.map(
            (choice, i) => (shot.way ? shot.ways[shot.way(choice, i, run)] : shot.ways[i]) ?? {},
          );
          const index = Math.min(choices.length - 1, Math.max(0, watch.how.i));
          typed = watch.how.typed || null;
          ui.showPick(
            shuffledChoices(scene, run).map((i) => ({ i, label: choices[i].label })),
            index,
            typed,
          );
          await show.wait(1.8);
          show.ok();
          ui.shut();
          sound.sfx('pop');
          way = ways[index];
          const choice = choices[index];
          run.pick = index;
          outcome = { ...applyChoice(run, choice), c: choice };
          if (typed) {
            run.log.at(-1).own = typed;
          }
        }
      } else {
        for (;;) {
          show.fast = false;
          shot.hold?.(show, run);
          if (!shot.hold) {
            show.cam(show.group(show.near(show.A('you')).map((actor) => actor.id)), 0.5);
          }
          idleTime = 0;
          typed = null;
          if (scene.type === 'bag') {
            const items = scene.items ?? DEFAULT_BAG_ITEMS;
            const packed = await ui.bag(scene, items, {
              n: playedScenes.length,
              toggle: (id, added) => {
                sound.sfx(added ? 'pick' : 'tap');
                shot.toggle?.(show, run, id, added);
              },
            });
            show.ok();
            if (packed.picks) {
              outcome = applyBag(run, scene, packed.picks, ITEMS);
              break;
            }
            const typedItems = matchTypedItems(packed.typed, items).slice(0, scene.pick);
            if (typedItems.length === scene.pick) {
              for (const id of typedItems) {
                shot.toggle?.(show, run, id, true);
              }
              await show.wait(0.9);
              outcome = applyBag(run, scene, typedItems, ITEMS);
              break;
            }
            await answerTypedMove(
              show,
              shot,
              run,
              packed.typed,
              typedItems.length ? `Good thinking! Pick ${scene.pick} things for the bag.` : null,
            );
            continue;
          }
          choices = sceneChoices(scene, run);
          const ways = choices.map(
            (choice, i) => (shot.way ? shot.ways[shot.way(choice, i, run)] : shot.ways[i]) ?? {},
          );
          const picked = await ui.choose(
            shuffledChoices(scene, run).map((i) => ({ i, label: choices[i].label })),
            { n: playedScenes.length },
          );
          show.ok();
          sound.sfx('pop');
          let index = picked.i;
          if (picked.typed) {
            typed = picked.typed;
            index = matchTypedMove(typed, choices, ways, shot);
            if (index == null) {
              await answerTypedMove(show, shot, run, typed, findAside(typed, shot));
              continue;
            }
          }
          way = ways[index];
          const choice = choices[index];
          run.pick = index;
          outcome = { ...applyChoice(run, choice), c: choice };
          if (typed) {
            run.log.at(-1).own = typed;
          }
          break;
        }
      }
      ui.hush();
      sound.sfx('pop');
      if (outcome.bag) {
        await shot.packed?.(show, run, outcome);
        await show.perform(outcome.line, shot.after);
      } else {
        const choice = outcome.c;
        const line = typed
          ? { who: 'you', say: typed, mood: choice.mood }
          : choice.say
            ? { who: 'you', say: choice.say, mood: choice.mood, whisper: choice.whisper }
            : choice.think
              ? { who: 'you', think: choice.think, mood: choice.mood }
              : null;
        await way.go?.(show, run);
        if (line) {
          await show.perform(line, way.you);
        }
        await show.scene(choice.result, way.cues);
        await way.end?.(show, run);
      }
      ui.hush();
      show.ok();
      show.fast = false;
      ui.stars(run.stars, outcome.kind === 'good');
      sound.sfx(outcome.kind === 'good' ? 'stamp' : 'stampBad');
      (way?.still ?? shot.calm)?.(show, run);
      const bondChanges = outcome.bag ? { mama: outcome.kind === 'good' ? 1 : 0 } : way.bond;
      const bondBefore = clone(run.bond);
      for (const who in bondChanges ?? {}) {
        changeBond(run, who, bondChanges[who]);
      }
      const closer = Object.keys(bondChanges ?? {}).find((who) => (run.bond[who] ?? 1) > (bondBefore[who] ?? 1));
      if (closer) {
        ui.slip(
          `<span class="pf">${portrait(closer, run.hero)}</span>${escapeHtml(CHARACTER_NAMES[closer])} trusts you more.`,
        );
      }
      if (!watch) {
        ui.badge();
      }
      const answer = await ui.tip(outcome, run, watch ? (watch.ctx.end ? 'end' : 'story') : null);
      show.ok();
      if (watch) {
        watch.over = true;
        if (answer === 'again') {
          chooseAgain(watch.ctx, watch.k);
        } else {
          leaveReplay();
        }
        return;
      }
      if (answer === 'again') {
        Object.assign(run, clone(start));
        for (const key in run) {
          if (!(key in start)) {
            delete run[key];
          }
        }
        run.mix += 17;
        await ui.iris(false);
        show.ok();
        continue;
      }
      playedScenes.push(start);
      if (playedScenes.length > 12) {
        playedScenes.shift();
      }
      sound.sfx('iris');
      await ui.iris(false);
      show.ok();
      if (outcome.next === 'END') {
        await playEnding(show, run, story, film);
        return;
      }
      run.at = outcome.next;
      run.n++;
    }
  } catch (error) {
    if (error !== CUT) {
      console.error(error);
      window.__err = String(error?.stack ?? error);
      if (director === show) {
        ui.slip('Something tripped. Starting this scene again.');
        setTimeout(
          () =>
            director === show && (watch ? playRun(clone(watchFrom), watch) : sceneStart && playRun(clone(sceneStart))),
          1600,
        );
      }
    }
  }
}
async function answerTypedMove(show, shot, run, typed, hint) {
  const listener = typeof shot.near === 'function' ? shot.near(run) : shot.near;
  const reply = replyToTypedMove(typed, shot.tone, listener);
  const whisper = shot.tone === 'quiet';
  if (hint) {
    Object.assign(reply, { act: 'think', mood: 'think' });
  }
  if (reply.care) {
    ui.sheet(
      'Are you okay?',
      '<p class="note o">If you or someone you know is hurt, sad or in danger, please tell a grown-up you trust right now, like a parent, a teacher or a neighbor.</p><button class="btn y big" data-close>Okay</button>',
    );
    return;
  }
  run.own.push(typed);
  if (run.own.length > 12) {
    run.own.shift();
  }
  show.mood('you', reply.mood ?? 'happy');
  if (reply.act === 'hug' && listener && show.A(listener).H) {
    const you = show.A('you');
    const other = show.A(listener);
    if (Math.hypot(you.pos.x - other.pos.x, you.pos.z - other.pos.z) < 1.1) {
      show.act('you', 'hug', { with: listener });
    } else {
      show.act('you', 'heart');
    }
  } else {
    if (reply.act) {
      show.act('you', reply.act);
    }
  }
  if (reply.act === 'sing') {
    show.sfx('jingle');
  }
  await show.say(
    { who: 'you', say: typed, whisper },
    { shot: shot.frame?.(show) ?? show.cu('you', { w: 1.05, h: 0.95 }), act: null },
  );
  if (listener) {
    await show.say(
      { who: listener, say: hint ?? reply.say, whisper, mood: shot.tone ? 'worried' : 'happy' },
      shot.frame ? { shot: null } : {},
    );
  }
  ui.hush();
  show.ok();
}
async function playEnding(show, run, story, film) {
  const endingId = endingFor(run, story);
  const ending = story.endings[endingId];
  const found = (save.ends[story.id] ??= []);
  const isNew = !found.includes(endingId);
  if (isNew) {
    found.push(endingId);
  }
  delete save.runs[story.id];
  save.last[story.id] = { hist: playedScenes.slice(-12).map(clone), end: clone(run) };
  writeSave();
  sceneStart = null;
  stage.clear();
  sound.bed();
  ui.hush();
  ui.stars(run.stars);
  ui.status(story.endStatus, story.endChip, '');
  show.fast = true;
  film.ending(show, run, endingId);
  show.fast = false;
  for (let i = 0; i < 14; i++) {
    stage.update(0.033);
  }
  stage.cam.safe(...ui.safe());
  stage.cam.snap();
  sound.sfx(endingId === 'hero' ? 'star' : 'warm');
  await ui.iris(true);
  await show.wait(0.9);
  await show.perform(ending.line, film.endCue);
  ui.hush();
  show.ok();
  showEndSheet(run, story, endingId, isNew);
}
function showEndSheet(run, story, endingId, isNew) {
  const ending = story.endings[endingId];
  const found = save.ends[story.id] ?? [];
  const lessons = run.log
    .map(
      (entry) => `<li>${markIcon(entry.kind)}<div><b>${escapeHtml(entry.label)}</b>${escapeHtml(entry.tip)}</div></li>`,
    )
    .join('');
  ui.sheet(
    'The end',
    `<div class="fin">${endingEmblem(story, endingId, true)}<small>${isNew == null ? 'Your ending' : isNew ? 'You found a new ending' : 'You found this ending again'}</small><h2>${escapeHtml(ending.name)}</h2></div><p>${escapeHtml(ending.text)}</p><div class="srow" role="img" aria-label="${run.stars} of ${run.scored} safety stars">${Array.from(
      { length: run.scored },
      (_, i) => starIcon(i < run.stars, 30),
    ).join(
      '',
    )}</div><button class="btn y big" data-a="again">Play again</button><div class="two"><button class="btn" data-a="back1">Redo last scene</button><button class="btn" data-a="shelf">All stories</button></div><h3>Endings found: ${found.length} of 4</h3><div class="found">${Object.keys(
      story.endings,
    )
      .map(
        (id) =>
          `<div>${endingEmblem(story, id, found.includes(id))}${found.includes(id) ? escapeHtml(story.endings[id].name) : '???'}</div>`,
      )
      .join(
        '',
      )}</div><h3>What you learned</h3><ul class="li">${lessons}</ul><div class="two"><button class="btn" data-a="nb">Open the notebook</button><button class="btn" data-a="chap">${CHAPTERS_ICON}Chapters</button></div><p class="note">${escapeHtml(story.grownups)}</p>`,
    { locked: true },
  );
  director.done = run;
}
function redoScene() {
  if (replay) {
    const watch = replay;
    watch.over = false;
    ui.close();
    playRun(clone(watch.ctx.hist[watch.k]), watch);
    return;
  }
  ui.close();
  if (!sceneStart && !director?.done) {
    return;
  }
  const previous = playedScenes.pop();
  playRun(clone(previous ?? sceneStart));
}
let replay = null;
let openChapters = null;
function chaptersFromSave(entry) {
  const saved = savedRun(entry.id);
  if (saved) {
    const history = validHistory(saved.hist, entry);
    return history.length ? { t: entry, hist: history, now: saved.run, from: 'cover' } : null;
  }
  const finished = lastFinished(entry.id);
  return finished ? { t: entry, hist: finished.hist, end: finished.end, from: 'cover' } : null;
}
function currentChapters() {
  const entry = STORIES[storyIndex];
  return director?.done
    ? playedScenes.length
      ? { t: entry, hist: playedScenes.slice(), end: director.done, from: 'end' }
      : null
    : playing && sceneStart
      ? playedScenes.length
        ? { t: entry, hist: playedScenes.slice(), now: sceneStart, from: 'book' }
        : null
      : chaptersFromSave(entry);
}
const runAfter = (chapters, index) => chapters.hist[index + 1] ?? chapters.now ?? chapters.end;
function showChapters(chapters) {
  if (!chapters) {
    return;
  }
  openChapters = chapters;
  const story = chapters.t.story;
  const playedRows = chapters.hist
    .map((run, i) => {
      const scene = story.scenes[run.at];
      const decision = runAfter(chapters, i)?.log?.[run.log.length];
      return `<li><span class="cn">${i + 1}</span><div><b>${escapeHtml(scene.title)}</b><small>${escapeHtml(scene.time)}</small>${decision ? `<p class="pk">${markIcon(decision.kind)}<span>${decision.own ? `You typed: “${escapeHtml(decision.own)}”` : escapeHtml(decision.label)}</span></p>` : ''}</div><div class="two"><button class="btn" data-a="watch" data-k="${i}">Watch again</button><button class="btn" data-a="pick" data-k="${i}">Choose again</button></div></li>`;
    })
    .join('');
  const current = chapters.now && story.scenes[chapters.now.at];
  const currentRow = current
    ? `<li class="here"><span class="cn">${chapters.hist.length + 1}</span><div><b>${escapeHtml(current.title)}</b><small>${escapeHtml(current.time)}</small><p class="pk you">You are here</p>${chapters.from === 'cover' ? '<button class="btn y" data-a="goon">Go on</button>' : ''}</div></li>`
    : '';
  const endingId = chapters.end ? endingFor(chapters.end, story) : null;
  const endingRow = endingId
    ? `<li class="end"><span class="cn">${endingEmblem(story, endingId, true)}</span><div><small>Your ending</small><b>${escapeHtml(story.endings[endingId].name)}</b></div></li>`
    : '';
  ui.sheet(
    'Chapters',
    `<p class="chsub">${escapeHtml(chapters.t.name)}. Watch a chapter again, or choose again from it. Only the chapters you played are here.</p><ol class="chs">${playedRows}${currentRow}${endingRow}</ol>${chapters.end ? '' : `<p class="lock">${LOCK_ICON}The next chapters open as you play.</p>`}`,
  );
}
function watchChapter(chapters, index) {
  const run = chapters.hist[index];
  const after = runAfter(chapters, index);
  const scene = chapters.t.story.scenes[run.at];
  const decision = after?.log?.[run.log.length];
  if (!decision) {
    return;
  }
  let how;
  if (scene.type === 'bag') {
    how = { picks: (after.bag ?? []).slice() };
  } else {
    let choiceIndex = sceneChoices(scene, run).findIndex((choice) => choice.label === decision.label);
    if (choiceIndex < 0) {
      choiceIndex = after.pick ?? 0;
    }
    how = { i: choiceIndex, typed: decision.own ?? null };
  }
  replay = { ctx: chapters, k: index, how, over: false };
  byId('shelf').hidden = true;
  byId('top').hidden = byId('dock').hidden = false;
  byId('rep').hidden = false;
  ui.after = null;
  ui.close();
  sound.start();
  playRun(clone(run), replay);
}
function chooseAgain(chapters, index, confirmed) {
  if (chapters.now && index < chapters.hist.length - 1 && !confirmed) {
    openChapters = chapters;
    const scene = chapters.t.story.scenes[chapters.hist[index].at];
    const watchedToEnd = !!replay?.over;
    ui.sheet(
      'Choose again?',
      `<p class="note">You will play from chapter ${index + 1}, “${escapeHtml(scene.title)}.” The chapters after it start over. The endings you found stay.</p><button class="btn y big" data-a="pick2" data-k="${index}">Choose again</button><button class="btn" data-a="${watchedToEnd ? 'wback' : 'chback'}">${watchedToEnd ? 'Back to my story' : 'Cancel'}</button>`,
      { locked: watchedToEnd },
    );
    return;
  }
  replay = null;
  byId('rep').hidden = true;
  playedScenes = chapters.hist.slice(0, index).map(clone);
  const run = clone(chapters.hist[index]);
  byId('shelf').hidden = true;
  byId('top').hidden = byId('dock').hidden = false;
  ui.after = null;
  ui.close();
  sound.start();
  playRun(run);
}
function leaveReplay() {
  const watch = replay;
  replay = null;
  byId('rep').hidden = true;
  ui.after = null;
  ui.close();
  if (!watch) {
    return;
  }
  const chapters = watch.ctx;
  if (chapters.end) {
    returnToEnding(chapters);
  } else {
    beginRun(chapters.now, chapters.hist);
  }
}
async function returnToEnding(chapters) {
  director?.kill();
  ui.cancel();
  playing = true;
  sceneStart = null;
  playedScenes = chapters.hist.map(clone);
  const entry = chapters.t;
  const story = entry.story;
  const run = clone(chapters.end);
  const film = entry.film;
  const endingId = endingFor(run, story);
  storyIndex = STORIES.indexOf(entry);
  ui.theme(entry);
  ui.story = story;
  ui.hero = run.hero;
  stage.look = run.hero;
  const show = (director = new Director(stage, ui, sound, run));
  show.story = story;
  show.t = entry;
  ui.voice = speak;
  byId('shelf').hidden = true;
  byId('top').hidden = byId('dock').hidden = false;
  try {
    await ui.iris(false);
    show.ok();
    stage.clear();
    sound.bed();
    ui.hush();
    ui.stars(run.stars);
    ui.status(story.endStatus, story.endChip, '');
    show.fast = true;
    film.ending(show, run, endingId);
    show.fast = false;
    for (let i = 0; i < 14; i++) {
      stage.update(0.033);
    }
    stage.cam.safe(...ui.safe());
    stage.cam.snap();
    await ui.iris(true);
    show.ok();
    showEndSheet(run, story, endingId, null);
  } catch (error) {
    if (error !== CUT) {
      console.error(error);
    }
  }
}
const tour = new Tour({
  face: (e) => portrait('migo', save.hero, e),
  say: (e) => speak('migo', e),
  done: () => {
    ui.hushVoice?.();
    byId('bPlay')?.focus({ preventScroll: true });
  },
  pic: (e) => {
    if (e === 'choices') {
      const t = STORIES[0].story;
      return `<div class="tmini" aria-hidden="true"><b>What will you do?</b>${sceneChoices(
        t.scenes[t.start],
        newRun(t, '', save.hero),
      )
        .slice(0, 2)
        .map((i, o) => `<span class="ch"><i>${'AB'[o]}</i><span>${escapeHtml(i.label)}</span></span>`)
        .join('')}<span class="tin">Or type your own move</span></div>`;
    }
    return `<div class="ttools" aria-hidden="true"><span><i class="ib">${byId('bBook').querySelector('svg').outerHTML}</i>Notebook</span><span><i class="ib">${REDO_ICON}</i>Redo a scene</span><span><i class="ib">${CHAPTERS_ICON}</i>Chapters</span></div>`;
  },
});
function startTour() {
  if (!(playing || tour.on)) {
    if (save.toured !== 1) {
      save.toured = 1;
      writeSave();
    }
    sound.start();
    tour.start();
  }
}
function offerTour() {
  if (!(save.toured || playing || ui.covered || tour.on)) {
    save.toured = 1;
    writeSave();
    ui.sheet(
      'New here?',
      `<div class="hi">${portrait('migo', save.hero, 'happy')}<p>Migo can show you around the game in seven quick stops.</p></div><button class="btn y big" data-a="tour">Take the tour</button><button class="btn" data-close>Not now</button>`,
    );
  }
}
function showHowToPlay() {
  ui.sheet(
    'How to play',
    `<ul class="li"><li>${markIcon('good')}<div><b>Watch</b>The family acts out the story. Tap the picture or the balloon to move faster.</div></li><li>${markIcon('good')}<div><b>Choose</b>Pick what you would do, or type your own move and tap Go.</div></li><li>${markIcon('good')}<div><b>Learn</b>Every choice ends with a safety tip. Safe choices earn a star.</div></li><li>${markIcon('good')}<div><b>Remember</b>What you pack and decide comes back later. Your notebook keeps track of it.</div></li><li>${markIcon('good')}<div><b>Try again</b>Redo a scene any time, or open Chapters to watch one again. Each story has 4 endings to find.</div></li></ul><button class="btn y big" data-close>Got it</button><button class="lk tlk" data-a="tour">Take the app tour with Migo</button>`,
  );
}
const CAP_ICON =
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9.5L12 5l10 4.5L12 14z"/><path d="M6.5 11.8V16c1.6 1.4 3.4 2 5.5 2s3.9-.6 5.5-2v-4.2"/><path d="M22 9.5V15"/></svg>';
const reviewList = () =>
  `<h3>Checks and reviews</h3><p class="ver">Version ${VERSION.n}, ${VERSION.date}</p><ul class="rv">${REVIEWS.map((review) => `<li><div><b>${escapeHtml(review.name)}</b><small>${escapeHtml(review.what)}</small>${review.dated ? `<small>Review date: ${review.date ? escapeHtml(review.date) : 'pending'}</small>` : ''}${review.by ? `<small>${escapeHtml(review.by)}${review.date && !review.dated ? ', ' + escapeHtml(review.date) : ''}${review.version ? ', version ' + escapeHtml(review.version) : ''}</small>` : ''}</div><span class="st${review.by ? ' ok' : ''}">${review.by ? 'Done' : 'Pending'}</span></li>`).join('')}</ul><p class="sm">Each line stays Pending until its review is really done.</p>`;
function showAbout() {
  ui.sheet(
    'About',
    `<div class="ttl"><p class="sro">HANDAventures: Handling Adversities through Interactive Story Game Adventure</p><div aria-hidden="true"><p class="tlg">HANDA<i>ventures</i></p><p class="tnm"><span class="hlt">Hand</span>ling <span class="hlt">A</span>dversities through Interactive Story Game Ad<span class="hlt">venture</span></p></div></div><p class="note">Handaventures is a series of five choose-your-path stories about what to do before, during and after a disaster. “Handa” means ready. A child plays as Ate or Kuya, helps the family through a typhoon, a flood, an earthquake, a fire or a school lockdown, and sees what each choice leads to.</p><h3>Who made it</h3><ul class="li"><li><div><b>Celine Tatco</b>Concept. Senior Project Associate, UPRI</div></li><li><div><b>Edward Andrew A. Dionido<button class="cap" data-a="aff" aria-expanded="false" aria-controls="aff" aria-label="Affiliations of Edward Andrew A. Dionido">${CAP_ICON}</button></b>Developed with AI assistance. Science Research Specialist II, UPRI<span class="aff" id="aff" hidden><b>Affiliations</b>MS Environmental Science (Ongoing)<br>College of Professional and Graduate Studies, De La Salle University Dasmariñas</span></div></li></ul><p class="note o"><b>Subject for code and content validation.</b> The families, the school, the barangay and the storms in these stories are made up. The story titles are working names.</p>${reviewList()}<h3>For parents and teachers</h3><p>Made for children about 7 to 12 years old. Play together and talk about each choice. Lockdown at School should be previewed by a grown-up first. Players who pick an age of 9 or under get slower lines and a reminder to play with a grown-up.</p><h3>Privacy</h3><p>No account is needed, no AI answers the child, and nothing is sent anywhere. Once this page is open, it plays without internet. The name, the age range, the notebook and the endings stay on this device.</p><button class="btn" data-a="wipe">Forget everything on this device</button><h3>App tour</h3><p>Migo shows new players around the game in seven quick stops.</p><button class="btn" data-a="tour">Take the tour</button><h3>Also used</h3><p>three.js for the 3D pictures, and the Bowlby One and Playpen Sans typefaces. All three are free to share.</p>`,
  );
}
const switchRow = (action, label, hint, checked) =>
  `<button class="opt" role="switch" aria-checked="${checked}" data-a="${action}"><span>${label}<small>${hint}</small></span><span class="sw"></span></button>`;
function showSettings() {
  const settings = ui.set;
  const paused = playing;
  ui.sheet(
    paused ? 'Paused' : 'Settings',
    `<div>${switchRow('snd', 'Sound', 'Voices, music and weather', settings.snd)}${voice ? switchRow('tts', 'Read the lines aloud', 'Uses this device’s own voice', settings.tts) : ''}${switchRow('big', 'Bigger words', 'In balloons and choices', settings.big)}<div class="opt" style="display:grid;gap:8px;padding:12px 0"><span>Lines move on</span><div class="seg">${paceButtons()}</div></div></div>${paused ? `<button class="btn y big" data-close>Keep playing</button><div class="two">${replay ? '<button class="btn" data-a="wback">Back to my story</button>' : '<button class="btn" data-a="back1">Redo last scene</button>'}<button class="btn" data-a="shelf">All stories</button></div>` : ''}`,
  );
}
function onSheetAction(action, button) {
  if (action === 'grown') {
    grownUpConfirmed = true;
    showPlayerSheet();
    return;
  }
  if (action === 'hero') {
    save.hero = button.dataset.h;
    writeSave();
    for (const heroButton of byId('sheet').querySelectorAll('[data-h]')) {
      heroButton.setAttribute('aria-pressed', heroButton === button);
    }
    sound.sfx('pop');
    return;
  }
  if (action === 'pace') {
    ui.set.pace = button.dataset.v;
    for (const paceButton of button.parentNode.children) {
      paceButton.setAttribute('aria-pressed', paceButton === button);
    }
    saveSettings();
    return;
  }
  if (action === 'age') {
    const before = needsGrownUp();
    save.age = button.dataset.age;
    for (const ageButton of button.parentNode.children) {
      ageButton.setAttribute('aria-pressed', ageButton === button);
    }
    if (needsGrownUp() !== before) {
      setReadingHelp(needsGrownUp());
    }
    writeSave();
    const note = byId('ageNote');
    note.classList.remove('err');
    note.textContent = needsGrownUp() ? grownUpNote() : '';
    note.hidden = !needsGrownUp();
    const paces = byId('sheet').querySelector('.seg');
    if (paces) {
      paces.innerHTML = paceButtons();
    }
    sound.sfx('pop');
    return;
  }
  if (action === 'go') {
    if (!save.age) {
      const note = byId('ageNote');
      note.textContent = 'Tap how old you are first.';
      note.classList.add('err');
      note.hidden = false;
      byId('sheet').querySelector('[data-age]').focus();
      note.scrollIntoView?.({ block: 'nearest' });
      sound.sfx('tap');
      return;
    }
    save.name = cleanName(byId('plName').value);
    writeSave();
    const entry = STORIES[storyIndex];
    delete save.runs[entry.id];
    sound.start();
    askForGrownUp(() => beginRun(newRun(entry.story, save.name, save.hero)));
    return;
  }
  if (action === 'withme') {
    const onReady = afterGrownUp;
    afterGrownUp = null;
    grownUpConfirmed = false;
    ui.close();
    onReady?.();
    return;
  }
  if (action === 'later') {
    afterGrownUp = null;
    ui.close();
    return;
  }
  if (action === 'again') {
    ui.close();
    const entry = STORIES[storyIndex];
    beginRun(newRun(entry.story, save.name, save.hero));
    return;
  }
  if (action === 'back1') {
    redoScene();
    return;
  }
  if (action === 'shelf') {
    ui.after = null;
    ui.close();
    ui.drawIris(0);
    ui.k = ui.kT = 0;
    showShelf();
    ui.iris(true);
    return;
  }
  if (action === 'nb') {
    const endSheet = byId('sheet').innerHTML;
    ui.close();
    ui.book(director.done, STORIES[storyIndex].story);
    ui.after = () => {
      ui.sheet('The end', '', { locked: true });
      byId('sheet').innerHTML = endSheet;
    };
    return;
  }
  if (action === 'chap') {
    const chapters = currentChapters();
    if (!chapters) {
      return;
    }
    sound.sfx('page');
    if (chapters.from === 'end') {
      const endSheet = byId('sheet').innerHTML;
      ui.close();
      showChapters(chapters);
      ui.after = () => {
        ui.sheet('The end', '', { locked: true });
        byId('sheet').innerHTML = endSheet;
      };
    } else {
      showChapters(chapters);
    }
    return;
  }
  if (action === 'watch') {
    if (openChapters) {
      watchChapter(openChapters, +button.dataset.k);
    }
    return;
  }
  if (action === 'pick') {
    if (openChapters) {
      chooseAgain(openChapters, +button.dataset.k);
    }
    return;
  }
  if (action === 'pick2') {
    if (openChapters) {
      chooseAgain(openChapters, +button.dataset.k, true);
    }
    return;
  }
  if (action === 'chback') {
    showChapters(openChapters);
    return;
  }
  if (action === 'wback') {
    leaveReplay();
    return;
  }
  if (action === 'goon') {
    ui.after = null;
    ui.close();
    const saved = openChapters && savedRun(openChapters.t.id);
    if (saved) {
      askForGrownUp(() => beginRun(saved.run, saved.hist));
    }
    return;
  }
  if (action === 'tour') {
    ui.after = null;
    ui.close();
    startTour();
    return;
  }
  if (action === 'aff') {
    const details = document.getElementById('aff');
    details.hidden = !details.hidden;
    button.setAttribute('aria-expanded', String(!details.hidden));
    return;
  }
  if (action === 'wipe') {
    if (button.dataset.sure) {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch {}
      Object.assign(save, { name: '', hero: 'ate', age: '', ends: {}, runs: {}, last: {}, at: 0 });
      delete save.help;
      delete save.toured;
      ui.close();
      showShelf();
    } else {
      button.dataset.sure = 1;
      button.textContent = 'Tap again to forget the name, age, notebook and endings';
    }
    return;
  }
  if (['snd', 'tts', 'big'].includes(action)) {
    ui.set[action] = !ui.set[action];
    button.setAttribute('aria-checked', ui.set[action]);
    if (action === 'snd' && ui.set.snd) {
      sound.start();
    }
    saveSettings();
  }
}
const saveSettings = () => {
  save.set = { ...ui.set };
  writeSave();
  applySettings();
};
function applySettings() {
  document.documentElement.classList.toggle('lg', !!ui.set.big);
  sound.set(ui.set.snd);
}
let voice = null;
const VOICE_TUNING = {
  migo: [1.65, 1.05],
  ate: [1.45, 1],
  kuyaYou: [1.3, 1],
  tonton: [1.2, 1.02],
  mama: [1.15, 0.97],
  teacher: [1.2, 0.97],
  lola: [0.95, 0.85],
  papa: [0.7, 0.95],
  kuya: [0.95, 1.05],
  radio: [0.9, 1.02],
  pa: [0.85, 0.95],
  n: [1, 0.95],
};
function pickVoice() {
  try {
    const voices = speechSynthesis.getVoices();
    voice =
      voices.find((candidate) => /^en[-_]PH/i.test(candidate.lang)) ??
      voices.find((candidate) => /^en/i.test(candidate.lang) && candidate.localService) ??
      voices.find((candidate) => /^en/i.test(candidate.lang)) ??
      null;
  } catch {
    voice = null;
  }
}
function speak(who, text) {
  if (!voice || !ui.set.tts || !ui.set.snd) {
    return null;
  }
  try {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const tuning = VOICE_TUNING[who === 'you' ? (director?.run?.hero === 'kuya' ? 'kuyaYou' : 'ate') : who] ?? [1, 1];
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.pitch = tuning[0];
    utterance.rate = tuning[1];
    const finished = new Promise((resolve) => {
      utterance.onend = utterance.onerror = () => resolve();
      setTimeout(resolve, 2500 + text.length * 120);
    });
    speechSynthesis.speak(utterance);
    ui.hushVoice = () => {
      try {
        speechSynthesis.cancel();
      } catch {}
    };
    return finished;
  } catch {
    return null;
  }
}
function bindInput() {
  try {
    pickVoice();
    speechSynthesis.addEventListener('voiceschanged', pickVoice);
  } catch {}
  ui.onRedo = redoScene;
  ui.onSheetAct = onSheetAction;
  ui.onSheet = (open) => {
    if (playing) {
      sound.pause(open && ui.set.snd);
    }
  };
  byId('bMenu').onclick = showSettings;
  byId('bBook').onclick = () => {
    sound.sfx('page');
    ui.book(director?.run ?? sceneStart, ui.story, {
      chap: !replay && playing && sceneStart && playedScenes.length > 0 && !director?.done ? CHAPTERS_ICON : '',
    });
  };
  byId('bSkip').onclick = (event) => {
    event.stopPropagation();
    director?.skip();
  };
  const onTap = () => {
    sound.start();
    if (playing && !ui.asking) {
      director?.tap();
    }
  };
  byId('stage').addEventListener('click', onTap);
  byId('bal').addEventListener('click', onTap);
  let swipeStartX = null;
  byId('stage').addEventListener('pointerdown', (event) => {
    swipeStartX = event.clientX;
    sound.start();
  });
  addEventListener('pointerup', (event) => {
    if (swipeStartX != null && !playing && !ui.covered && !tour.on && Math.abs(event.clientX - swipeStartX) > 46) {
      goToStory(storyIndex + (event.clientX < swipeStartX ? 1 : -1));
    }
    swipeStartX = null;
  });
  addEventListener('keydown', (event) => {
    if (!tour.on) {
      if (event.key === 'Escape' && !ui.locked) {
        ui.close();
      }
      if (!(ui.covered || /INPUT|BUTTON/.test(document.activeElement?.tagName))) {
        if (!playing) {
          if (event.key === 'ArrowRight') {
            goToStory(storyIndex + 1);
          }
          if (event.key === 'ArrowLeft') {
            goToStory(storyIndex - 1);
          }
          return;
        }
        if (ui.asking) {
          byId('panel').querySelectorAll('.ch')[+event.key - 1]?.click();
        } else if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          director?.tap();
        }
      }
    }
  });
  addEventListener('resize', () => {
    stage.size();
    ui.drawIris(ui.k);
  });
  document.addEventListener('visibilitychange', () => sound.pause(document.hidden || (ui.covered && playing)));
  byId('stage').addEventListener('webglcontextlost', (event) => event.preventDefault());
  byId('stage').addEventListener('webglcontextrestored', () => stage.size());
}
boot();
