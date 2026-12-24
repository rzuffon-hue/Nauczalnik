import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLITZ_DURATION_SECONDS,
  BLITZ_LEVELS,
  BLITZ_WAVE_SIZE,
  calculateBlitzHitPoints,
  calculateBlitzXpReward,
  dealBlitzWave,
  getBlitzComboMultiplier,
  isBlitzLevelPassed,
} from './blitzPairsLogic';

test('BLITZ_LEVELS covers all 12 modules mod-1..mod-12 with unique IDs and >= 8 unique pairs', () => {
  assert.ok(BLITZ_LEVELS.length >= 24, 'Expected at least 24 Blitz levels');
  const seenIds = new Set<string>();
  const coveredModules = new Set<string>();

  for (const level of BLITZ_LEVELS) {
    assert.ok(!seenIds.has(level.id), `Duplicate Blitz level id: ${level.id}`);
    seenIds.add(level.id);
    coveredModules.add(level.moduleId);
    assert.ok(level.pairs.length >= 8, `Level ${level.id} must have at least 8 pairs`);
    assert.ok(level.targetPairs >= 8 && level.targetPairs <= level.pairs.length);

    const pairIds = new Set<string>();
    const itTexts = new Set<string>();
    for (const pair of level.pairs) {
      assert.ok(!pairIds.has(pair.id), `Duplicate pair id ${pair.id}`);
      assert.ok(!itTexts.has(pair.it.toLowerCase()), `Duplicate Italian term in ${level.id}: ${pair.it}`);
      pairIds.add(pair.id);
      itTexts.add(pair.it.toLowerCase());
    }
  }

  for (let m = 1; m <= 12; m++) {
    assert.ok(coveredModules.has(`mod-${m}`), `Missing Blitz coverage for mod-${m}`);
  }
});

test('Blitz combo multiplier and hit points scale properly with streak', () => {
  assert.equal(BLITZ_DURATION_SECONDS, 45);
  assert.equal(getBlitzComboMultiplier(1), 1);
  assert.equal(getBlitzComboMultiplier(2), 1);
  assert.equal(getBlitzComboMultiplier(3), 2);
  assert.equal(getBlitzComboMultiplier(6), 3);
  assert.equal(getBlitzComboMultiplier(9), 4);

  assert.equal(calculateBlitzHitPoints(1), 10);
  assert.equal(calculateBlitzHitPoints(3), 20);
  assert.equal(calculateBlitzHitPoints(6), 30);
  assert.equal(calculateBlitzHitPoints(10), 40);
});

test('dealBlitzWave deals distinct pairs and shuffles columns safely', () => {
  const level = BLITZ_LEVELS[0];
  const wave0 = dealBlitzWave(level.pairs, 0, BLITZ_WAVE_SIZE, 'test-seed');
  assert.equal(wave0.leftItalian.length, BLITZ_WAVE_SIZE);
  assert.equal(wave0.rightPolish.length, BLITZ_WAVE_SIZE);

  const leftIds = new Set(wave0.leftItalian.map((c) => c.pairId));
  const rightIds = new Set(wave0.rightPolish.map((c) => c.pairId));
  assert.equal(leftIds.size, BLITZ_WAVE_SIZE);
  assert.deepEqual([...leftIds].sort(), [...rightIds].sort());

  const wave1 = dealBlitzWave(level.pairs, 1, BLITZ_WAVE_SIZE, 'test-seed');
  const overlap = wave1.leftItalian.filter((c) => leftIds.has(c.pairId));
  assert.equal(overlap.length, 0, 'Wave 1 should deal fresh pairs when 10 pairs exist');
});

test('XP reward and pass check honor targetPairs and replay cap', () => {
  const lvl = BLITZ_LEVELS[0];
  assert.equal(isBlitzLevelPassed(lvl, 7), false);
  assert.equal(isBlitzLevelPassed(lvl, 8), true);

  assert.equal(calculateBlitzXpReward(lvl, 0, 0, false), 0);
  assert.equal(calculateBlitzXpReward(lvl, 5, 3, false), 5);
  assert.equal(calculateBlitzXpReward(lvl, 8, 5, false), lvl.xpReward + 3);
  assert.equal(calculateBlitzXpReward(lvl, 10, 9, false), lvl.xpReward + 5);
  assert.ok(calculateBlitzXpReward(lvl, 8, 4, true) < lvl.xpReward);
});
