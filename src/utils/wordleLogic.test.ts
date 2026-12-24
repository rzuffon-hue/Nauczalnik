import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WORDLE_LEVELS,
  evaluateWordleGuess,
  getDailyWordleLevel,
  getKeyboardLetterStates,
} from './wordleLogic.ts';

test('WORDLE_LEVELS has 38 unique 5-letter uppercase Italian words covering all 12 modules', () => {
  assert.equal(WORDLE_LEVELS.length, 38);
  const seen = new Set<string>();
  const seenWords = new Set<string>();
  const moduleIds = new Set<string>();
  for (const lvl of WORDLE_LEVELS) {
    assert.ok(!seen.has(lvl.id), `Duplicate id ${lvl.id}`);
    seen.add(lvl.id);
    assert.ok(!seenWords.has(lvl.word), `Duplicate word ${lvl.word}`);
    seenWords.add(lvl.word);
    assert.match(lvl.moduleId, /^mod-([1-9]|1[0-2])$/, `Invalid moduleId ${lvl.moduleId} on ${lvl.id}`);
    moduleIds.add(lvl.moduleId);
    assert.match(lvl.word, /^[A-Z]{5}$/, `Invalid 5-letter word: ${lvl.word}`);
    assert.ok(lvl.cluePl.length >= 10);
    assert.ok(lvl.translationPl.length >= 2);
  }
  assert.equal(moduleIds.size, 12, 'All 12 course modules should have Wordle levels');
});

test('evaluateWordleGuess handles exact matches and duplicate letters properly', () => {
  // Target LATTE: T at idx 2,3
  // Guess TORTA: T(0) present, O(1) absent, R(2) absent, T(3) correct, A(4) present
  assert.deepEqual(evaluateWordleGuess('LATTE', 'TORTA'), [
    'present',
    'absent',
    'absent',
    'correct',
    'present',
  ]);

  // Guess NONNO against PASTA: all absent
  assert.deepEqual(evaluateWordleGuess('PASTA', 'NONNO'), [
    'absent',
    'absent',
    'absent',
    'absent',
    'absent',
  ]);

  // Duplicate excess in guess (three T's when target has two T's in LATTE)
  // Guess TTTTT -> only indices 2 and 3 are correct, none present
  assert.deepEqual(evaluateWordleGuess('LATTE', 'TTTTT'), [
    'absent',
    'absent',
    'correct',
    'correct',
    'absent',
  ]);
});

test('getKeyboardLetterStates upgrades keys monotonically (correct > present > absent)', () => {
  const states = getKeyboardLetterStates(['TRENO', 'CAFFE'], 'CAFFE');
  assert.equal(states['C'], 'correct');
  assert.equal(states['A'], 'correct');
  assert.equal(states['F'], 'correct');
  assert.equal(states['E'], 'correct');
  assert.equal(states['T'], 'absent');
});

test('getDailyWordleLevel is deterministic for a given ISO date', () => {
  const a = getDailyWordleLevel('2026-12-17');
  const b = getDailyWordleLevel('2026-12-17');
  assert.equal(a.id, b.id);
});
