import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSave } from '../src/js/save.js';

const EMPTY = { name: '', hero: 'ate', age: '', ends: {}, runs: {}, last: {}, set: {}, at: 0 };

test('a new player, or a save that is not JSON, starts empty', () => {
  for (const text of [null, '', '{', 'null', '5', '[]', '"x"']) assert.deepEqual(parseSave(text), EMPTY);
});

test('damaged parts are dropped and the rest is kept', () => {
  const damaged = {
    name: 'Ana',
    hero: 'x',
    ends: { typhoon: ['hero'], flood: 7 },
    runs: null,
    last: 3,
    set: [],
    at: -3,
  };
  assert.deepEqual(parseSave(JSON.stringify(damaged)), { ...EMPTY, name: 'Ana', ends: { typhoon: ['hero'] } });
});

test('a good save comes back unchanged', () => {
  const good = {
    ...EMPTY,
    name: 'Ana',
    hero: 'kuya',
    age: '7-9',
    at: 2,
    toured: 1,
    help: { pace: 'auto', tts: false },
  };
  assert.deepEqual(parseSave(JSON.stringify(good)), good);
});
