import test from 'node:test';
import assert from 'node:assert/strict';
import { ITALIAN_COURSE } from '../data/italianCourse';
import { createInitialProgress } from './courseLogic';
import {
  MICRO_DRILL_PERFECT_BONUS_XP,
  MICRO_DRILL_QUESTION_COUNT,
  MICRO_DRILL_XP_PER_HIT,
  buildDailyMicroDrillDeck,
  calculateMicroDrillXp,
} from './microDrillLogic';
import { CHARACTER_IDS } from './characterLogic';

test('buildDailyMicroDrillDeck builds 3 deterministic questions with 4 unique options', () => {
  const progress = createInitialProgress();
  const deckA = buildDailyMicroDrillDeck(ITALIAN_COURSE, progress, '2026-12-17');
  const deckB = buildDailyMicroDrillDeck(ITALIAN_COURSE, progress, '2026-12-17');
  const deckNextDay = buildDailyMicroDrillDeck(ITALIAN_COURSE, progress, '2026-12-18');

  assert.equal(deckA.length, MICRO_DRILL_QUESTION_COUNT);
  assert.deepEqual(deckA, deckB);
  assert.notEqual(
    deckA.map((q) => q.sourcePhrase).join('|'),
    deckNextDay.map((q) => q.sourcePhrase).join('|')
  );

  for (const q of deckA) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 4);
    assert.ok(CHARACTER_IDS.includes(q.character));
  }
});

test('calculateMicroDrillXp awards base XP plus bonus for perfect 3/3', () => {
  assert.equal(calculateMicroDrillXp(0, 3), 0);
  assert.equal(calculateMicroDrillXp(2, 3), 2 * MICRO_DRILL_XP_PER_HIT);
  assert.equal(
    calculateMicroDrillXp(3, 3),
    3 * MICRO_DRILL_XP_PER_HIT + MICRO_DRILL_PERFECT_BONUS_XP
  );
});
