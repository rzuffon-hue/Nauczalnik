import test from 'node:test';
import assert from 'node:assert/strict';
import { ITALIAN_COURSE } from '../data/italianCourse';
import {
  applyTimedAnswer,
  buildTimedChallengeDeck,
  createInitialTimedScore,
  getTimedChallengeRank,
  TIMED_CHALLENGE_DURATION_SEC,
  TIMED_COMBO_TIME_BONUS_SEC,
} from './timedChallengeLogic';

test('buildTimedChallengeDeck produces 4 unique options per question with valid correctIndex', () => {
  const deck = buildTimedChallengeDeck(ITALIAN_COURSE, 'module-1', 42, 20);
  assert.equal(deck.length, 20);
  for (const q of deck) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 4);
    assert.ok(q.sourcePhrase.length > 0);
    assert.ok(q.italianAudioText.length > 0);
  }
});

test('applyTimedAnswer awards combo bonus XP and +2s time bonus every 3rd streak answer', () => {
  let score = createInitialTimedScore();

  const r1 = applyTimedAnswer(score, true);
  score = r1.nextState;
  assert.equal(score.combo, 1);
  assert.equal(r1.xpDelta, 3);
  assert.equal(r1.timeBonusSec, 0);

  const r2 = applyTimedAnswer(score, true);
  score = r2.nextState;
  assert.equal(score.combo, 2);
  assert.equal(r2.timeBonusSec, 0);

  const r3 = applyTimedAnswer(score, true);
  score = r3.nextState;
  assert.equal(score.combo, 3);
  assert.equal(r3.xpDelta, 4);
  assert.equal(r3.timeBonusSec, TIMED_COMBO_TIME_BONUS_SEC);

  const miss = applyTimedAnswer(score, false);
  assert.equal(miss.nextState.combo, 0);
  assert.equal(miss.nextState.bestCombo, 3);
  assert.equal(miss.xpDelta, 0);
  assert.equal(miss.timeBonusSec, 0);
});

test('getTimedChallengeRank and duration constants are defined cleanly', () => {
  assert.equal(TIMED_CHALLENGE_DURATION_SEC, 60);
  assert.equal(getTimedChallengeRank(0).title, 'Wędrowiec Oazy');
  assert.equal(getTimedChallengeRank(7).title, 'Zwiadowca Wydm');
  assert.equal(getTimedChallengeRank(14).title, 'Jeździec Piasków');
  assert.equal(getTimedChallengeRank(20).title, 'Mistrz Przyprawy');
});
