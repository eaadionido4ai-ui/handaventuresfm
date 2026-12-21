/* Checks the five stories without opening a browser: no dead ends, no missing scenes, no choice without a tip. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STORIES } from '../src/js/stories.js';
import { DEFAULT_BAG_ITEMS, ITEMS, findItem } from '../src/js/story/items.js';
import {
  applyBag,
  applyChoice,
  isValidRun,
  newRun,
  sceneChoices,
  sceneText,
  shuffledChoices,
} from '../src/js/story/run.js';

const KINDS = ['good', 'meh', 'bad'];

for (const { id, story, film } of STORIES) {
  test(`${id}: can be played to the end, whatever the player picks`, () => {
    const seen = new Set();
    const reached = new Set();
    const visit = (run) => {
      const key = JSON.stringify([run.at, run.path, run.flags, run.bag]);
      if (seen.has(key)) return;
      seen.add(key);
      reached.add(run.at);
      const scene = story.scenes[run.at];
      const shot = film.scenes[run.at];
      assert.ok(scene, `the story has no scene "${run.at}"`);
      assert.ok(shot, `the film has no scene "${run.at}"`);
      assert.ok(sceneText(scene, run).length, `${run.at} has no lines`);
      const outcomes = [];
      if (scene.type === 'bag') {
        // Once with the best things in the bag, and once with the worst.
        const items = (scene.items ?? DEFAULT_BAG_ITEMS).map((itemId) => findItem(itemId));
        const bestFirst = items.toSorted((a, b) => (b.kind === 'good') - (a.kind === 'good')).map((item) => item.id);
        for (const picks of [bestFirst.slice(0, scene.pick), bestFirst.slice(-scene.pick)]) {
          const after = structuredClone(run);
          outcomes.push([after, applyBag(after, scene, picks, ITEMS)]);
        }
      } else {
        const choices = sceneChoices(scene, run);
        assert.deepEqual([...shuffledChoices(scene, run)].sort(), [...choices.keys()], `${run.at} loses a choice`);
        assert.ok(
          // Not always a "good" one: without a flashlight in the bag, the brownout has no perfect answer.
          choices.some((choice) => choice.kind !== 'bad'),
          `${run.at} has only unsafe choices`,
        );
        choices.forEach((choice, i) => {
          assert.ok(KINDS.includes(choice.kind), `${run.at}: unknown kind ${choice.kind}`);
          assert.ok(
            shot.way ? shot.ways[shot.way(choice, i, run)] : shot.ways[i],
            `${run.at}: choice ${i} is not acted`,
          );
          const after = structuredClone(run);
          outcomes.push([after, applyChoice(after, choice)]);
        });
      }
      for (const [after, { tip, next }] of outcomes) {
        assert.ok(tip, `${run.at} has an outcome without a safety tip`);
        if (next !== 'END') visit({ ...after, at: next });
      }
    };
    visit(newRun(story, 'Tala', 'ate'));
    assert.deepEqual(
      Object.keys(story.scenes).filter((at) => !reached.has(at)),
      [],
      'scenes nobody can reach',
    );
  });

  test(`${id}: has four endings and a valid start`, () => {
    assert.equal(Object.keys(story.endings).length, 4);
    assert.ok(story.endings[story.special.ending]);
    assert.ok(isValidRun(newRun(story, '', 'kuya'), story));
  });
}
