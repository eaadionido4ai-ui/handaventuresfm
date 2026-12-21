/* What the game remembers, kept only in this browser's localStorage. Nothing here is ever sent anywhere. */
const SAVE_KEY = 'handaventures:v1';

const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const recordOr = (value) => (isRecord(value) ? value : {});

/* Takes the stored text apart carefully: a damaged save must never stop the game from opening.
   Parts that make no sense are dropped, and the rest is kept. */
export function parseSave(text) {
  let stored;
  try {
    stored = recordOr(JSON.parse(text));
  } catch {
    stored = {};
  }
  return {
    ...stored,
    name: typeof stored.name === 'string' ? stored.name : '',
    hero: stored.hero === 'kuya' ? 'kuya' : 'ate',
    age: typeof stored.age === 'string' ? stored.age : '',
    ends: Object.fromEntries(Object.entries(recordOr(stored.ends)).filter(([, found]) => Array.isArray(found))),
    runs: recordOr(stored.runs),
    last: recordOr(stored.last),
    set: recordOr(stored.set),
    at: Number.isInteger(stored.at) && stored.at >= 0 ? stored.at : 0,
  };
}

function readSave() {
  try {
    return localStorage.getItem(SAVE_KEY);
  } catch {
    return null; // storage is blocked: play without saving
  }
}

export const save = parseSave(readSave());

export function writeSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // storage is full or blocked: play on without saving
  }
}

export function eraseSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // storage is blocked, so there is nothing to erase
  }
}
