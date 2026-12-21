export const clone = (value) => JSON.parse(JSON.stringify(value));
export const cleanName = (raw) => {
  const name = String(raw ?? '')
    .replace(/[^\p{L}\p{M}' .-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);
  return name ? name[0].toUpperCase() + name.slice(1) : '';
};
export const hasItem = (run, itemId) => run.bag.includes(itemId);
export function newRun(story, name, hero) {
  return {
    v: 1,
    story: story.id,
    name: cleanName(name) || (hero === 'kuya' ? 'Luis' : 'Tala'),
    hero: hero === 'kuya' ? 'kuya' : 'ate',
    at: story.start,
    n: 1,
    stars: 0,
    scored: 0,
    log: [],
    bag: [],
    used: {},
    path: 'A',
    flags: {},
    bond: {},
    met: [],
    own: [],
    mix: Math.floor(Math.random() * 1e6),
  };
}
export const isValidRun = (run, story) =>
  !!(
    run &&
    run.v === 1 &&
    run.story === story.id &&
    story.scenes[run.at] &&
    Array.isArray(run.log) &&
    Array.isArray(run.bag) &&
    run.flags &&
    run.bond &&
    typeof run.name === 'string'
  );
export const sceneText = (scene, run) => (typeof scene.text === 'function' ? scene.text(run) : scene.text);
export const sceneChoices = (scene, run) => (typeof scene.choices === 'function' ? scene.choices(run) : scene.choices);
export function shuffledChoices(scene, run) {
  const count = sceneChoices(scene, run).length;
  const order = Array.from({ length: count }, (_, i) => i);
  let seed = (run.mix + run.n * 7919) >>> 0;
  for (let i = count - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = (seed >>> 8) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
export function applyChoice(run, choice) {
  run.scored++;
  if (choice.kind === 'good') {
    run.stars++;
  }
  if (choice.path) {
    run.path = choice.path;
  }
  if (choice.flag) {
    [].concat(choice.flag).forEach((flag) => {
      run.flags[flag] = true;
    });
  }
  run.log.push({ label: choice.label, kind: choice.kind, tip: choice.tip });
  return {
    kind: choice.kind,
    head: choice.head,
    tip: choice.tip,
    next: typeof choice.next === 'function' ? choice.next(run) : choice.next,
  };
}
export function applyBag(run, scene, picks, allItems) {
  run.bag = picks.slice();
  const packed = picks.map((id) => allItems.find((item) => item.id === id));
  const safe = !packed.some((item) => item.kind === 'bad');
  run.scored++;
  if (safe) {
    run.stars++;
  }
  run.log.push({
    label: 'Packed: ' + packed.map((item) => item.name).join(', '),
    kind: safe ? 'good' : 'bad',
    tip: scene.tip,
  });
  return {
    bag: true,
    kind: safe ? 'good' : 'bad',
    head: safe ? 'Great packing!' : 'Let’s check your bag',
    line: safe ? scene.goodLine : scene.badLine,
    tip: scene.tip,
    next: scene.next,
  };
}
export function endingFor(run, story) {
  if (story.special && run.flags[story.special.flag]) {
    return story.special.ending;
  }
  const safeShare = run.scored ? run.stars / run.scored : 0;
  return safeShare >= 0.85 ? 'hero' : safeShare >= 0.55 ? 'safe' : 'lucky';
}
export const changeBond = (run, who, change) => {
  run.bond[who] = Math.max(0, Math.min(5, (run.bond[who] ?? 1) + change));
};
