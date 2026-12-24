import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialProgress } from './courseLogic';
import { CHARACTER_IDS } from './characterLogic';
import {
  computeCharacterCodex,
  resolveValidCompanionId,
} from './characterCodexLogic';

test('computeCharacterCodex lists all 14 characters and unlocks starter cast immediately', () => {
  const progress = createInitialProgress();
  const codex = computeCharacterCodex(progress);

  assert.equal(codex.length, CHARACTER_IDS.length);
  const unlockedIds = codex.filter((c) => c.unlocked).map((c) => c.id);
  assert.ok(unlockedIds.includes('panda'));
  assert.ok(unlockedIds.includes('sofia'));
  assert.ok(unlockedIds.includes('orso'));
  assert.ok(unlockedIds.includes('marco'));
  assert.equal(codex.find((c) => c.id === 'stilgar')?.unlocked, false);
});

test('computeCharacterCodex unlocks progressive Dune cast with XP, steps, and legendary progress', () => {
  const progress = createInitialProgress();
  progress.xp = 150;
  progress.completedNodeIds = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
  progress.legendaryNodeIds = ['n1'];

  const codex = computeCharacterCodex(progress);
  assert.equal(codex.find((c) => c.id === 'stilgar')?.unlocked, true);
  assert.equal(codex.find((c) => c.id === 'dalia')?.unlocked, true);
  assert.equal(codex.find((c) => c.id === 'bram')?.unlocked, true);
  assert.equal(codex.find((c) => c.id === 'valeria')?.unlocked, false);
});

test('resolveValidCompanionId falls back cleanly to panda for invalid inputs', () => {
  assert.equal(resolveValidCompanionId('falcon'), 'falcon');
  assert.equal(resolveValidCompanionId('dalia'), 'dalia');
  assert.equal(resolveValidCompanionId('unknown'), 'panda');
  assert.equal(resolveValidCompanionId(undefined), 'panda');
});
