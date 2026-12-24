import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ICE_BRIDGE_LEVELS,
  ICE_BRIDGE_MAX_CRACKS,
  advanceIceBridge,
  answerIceBridge,
  calculateIceBridgeXp,
  createIceBridgeState,
  getActiveIceBridgeQuestion,
} from './iceBridgeLogic';

test('ICE_BRIDGE_LEVELS defines 12 unique module-linked levels with 4 unique options per question', () => {
  assert.equal(ICE_BRIDGE_LEVELS.length, 12);
  const ids = new Set<string>();
  const moduleIds = new Set<string>();

  for (const level of ICE_BRIDGE_LEVELS) {
    assert.ok(!ids.has(level.id), `Duplicate level id: ${level.id}`);
    ids.add(level.id);
    moduleIds.add(level.moduleId);
    assert.ok(level.planksCount >= 6 && level.planksCount <= 8);
    assert.ok(
      level.questions.length >= level.planksCount,
      `Level ${level.id} must have at least as many questions as planks`
    );

    for (const q of level.questions) {
      assert.equal(q.options.length, 4, `Expected 4 options in ${q.id}`);
      assert.ok(
        q.correctIndex >= 0 && q.correctIndex < q.options.length,
        `Invalid correctIndex in ${q.id}`
      );
      const unique = new Set(q.options.map((o) => o.trim().toLowerCase()));
      assert.equal(unique.size, 4, `Duplicate option text found in ${q.id}: ${q.options.join(', ')}`);
    }
  }

  assert.equal(moduleIds.size, 12, 'Expected all 12 course modules to be represented');
});

test('correct answers build planks sequentially and advance to victory after final plank', () => {
  const level = ICE_BRIDGE_LEVELS[0];
  let state = createIceBridgeState(level);
  assert.equal(state.phase, 'playing');
  assert.equal(state.planksBuilt, 0);
  assert.equal(state.slotStates.length, level.planksCount);

  for (let i = 0; i < level.planksCount; i += 1) {
    const q = getActiveIceBridgeQuestion(level, state);
    state = answerIceBridge(level, state, q.correctIndex);
    assert.equal(state.feedback?.isCorrect, true);
    assert.equal(state.planksBuilt, i + 1);
    assert.equal(state.slotStates[i], 'built');
    assert.equal(state.streak, i + 1);
    state = advanceIceBridge(level, state);
  }

  assert.equal(state.phase, 'victory');
  assert.equal(state.planksBuilt, level.planksCount);
  assert.equal(state.cracks, 0);
  assert.equal(state.bestStreak, level.planksCount);
  assert.ok(calculateIceBridgeXp(level, state, false) > level.xpReward);
});

test('wrong answers crack ice under next slot and trigger gameover at ICE_BRIDGE_MAX_CRACKS', () => {
  const level = ICE_BRIDGE_LEVELS[1];
  let state = createIceBridgeState(level);

  for (let i = 0; i < ICE_BRIDGE_MAX_CRACKS; i += 1) {
    const q = getActiveIceBridgeQuestion(level, state);
    const wrongIdx = (q.correctIndex + 1) % q.options.length;
    state = answerIceBridge(level, state, wrongIdx);
    assert.equal(state.feedback?.isCorrect, false);
    assert.equal(state.cracks, i + 1);
    assert.equal(state.slotStates[0], 'cracked');
    assert.equal(state.streak, 0);
    state = advanceIceBridge(level, state);
  }

  assert.equal(state.phase, 'gameover');
  assert.equal(calculateIceBridgeXp(level, state, false), 0);
});

test('answering right after a crack repairs that cracked slot with a solid plank', () => {
  const level = ICE_BRIDGE_LEVELS[2];
  let state = createIceBridgeState(level);

  const q1 = getActiveIceBridgeQuestion(level, state);
  state = answerIceBridge(level, state, (q1.correctIndex + 1) % 4);
  assert.equal(state.slotStates[0], 'cracked');
  state = advanceIceBridge(level, state);
  assert.equal(state.phase, 'playing');

  const q2 = getActiveIceBridgeQuestion(level, state);
  state = answerIceBridge(level, state, q2.correctIndex);
  assert.equal(state.slotStates[0], 'built');
  assert.equal(state.planksBuilt, 1);
  assert.equal(state.cracks, 1);
});

test('calculateIceBridgeXp discounts replay XP cleanly and guards double answering', () => {
  const level = ICE_BRIDGE_LEVELS[0];
  let state = createIceBridgeState(level);
  const q = getActiveIceBridgeQuestion(level, state);
  state = answerIceBridge(level, state, q.correctIndex);
  const afterDouble = answerIceBridge(level, state, (q.correctIndex + 1) % 4);
  assert.deepEqual(afterDouble, state);

  for (let i = 1; i < level.planksCount; i += 1) {
    state = advanceIceBridge(level, state);
    const nextQ = getActiveIceBridgeQuestion(level, state);
    state = answerIceBridge(level, state, nextQ.correctIndex);
  }
  state = advanceIceBridge(level, state);
  assert.equal(state.phase, 'victory');

  const firstXp = calculateIceBridgeXp(level, state, false);
  const replayXp = calculateIceBridgeXp(level, state, true);
  assert.ok(replayXp > 0 && replayXp < firstXp);
});
