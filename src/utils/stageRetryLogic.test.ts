import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceRetryToNextExercise,
  buildAnswerSignature,
  createStageRetryState,
  evaluateStageAttempt,
  getCorrectedMistakeSummary,
} from './stageRetryLogic';

test('correct first-try answers keep retry allowance untouched', () => {
  let state = createStageRetryState();
  const res = evaluateStageAttempt(state, true);

  assert.equal(res.outcome, 'correct');
  assert.equal(res.shouldPenalize, false);
  assert.equal(res.shouldAdvanceCorrectCount, true);
  assert.equal(res.nextState.remainingCorrections, 1);
  assert.equal(res.nextState.correctedMistakes, 0);

  state = advanceRetryToNextExercise(res.nextState);
  assert.equal(state.remainingCorrections, 1);
  assert.equal(state.usedRetryOnCurrentExercise, false);
});

test('first mistake offers one retry without penalty, and fixing it increments correctedMistakes', () => {
  const initial = createStageRetryState();

  const firstWrong = evaluateStageAttempt(initial, false);
  assert.equal(firstWrong.outcome, 'retry_offered');
  assert.equal(firstWrong.shouldPenalize, false);
  assert.equal(firstWrong.shouldAdvanceCorrectCount, false);
  assert.equal(firstWrong.nextState.remainingCorrections, 0);
  assert.equal(firstWrong.nextState.usedRetryOnCurrentExercise, true);

  const retryRight = evaluateStageAttempt(firstWrong.nextState, true);
  assert.equal(retryRight.outcome, 'corrected');
  assert.equal(retryRight.shouldPenalize, false);
  assert.equal(retryRight.shouldAdvanceCorrectCount, true);
  assert.equal(retryRight.nextState.correctedMistakes, 1);
  assert.equal(retryRight.nextState.remainingCorrections, 0);

  const nextExercise = advanceRetryToNextExercise(retryRight.nextState);
  assert.equal(nextExercise.usedRetryOnCurrentExercise, false);
  assert.equal(nextExercise.correctedMistakes, 1);
});

test('failing the retry attempt on the same exercise applies normal penalty', () => {
  const initial = createStageRetryState();
  const firstWrong = evaluateStageAttempt(initial, false);
  const secondWrong = evaluateStageAttempt(firstWrong.nextState, false);

  assert.equal(secondWrong.outcome, 'wrong');
  assert.equal(secondWrong.shouldPenalize, true);
  assert.equal(secondWrong.shouldAdvanceCorrectCount, false);
  assert.equal(secondWrong.nextState.correctedMistakes, 0);
  assert.equal(secondWrong.nextState.remainingCorrections, 0);
});

test('after consuming the stage retry, a later wrong answer on another exercise fails immediately', () => {
  const initial = createStageRetryState();
  const retry = evaluateStageAttempt(initial, false);
  const fixed = evaluateStageAttempt(retry.nextState, true);
  const nextExercise = advanceRetryToNextExercise(fixed.nextState);

  const laterWrong = evaluateStageAttempt(nextExercise, false);
  assert.equal(laterWrong.outcome, 'wrong');
  assert.equal(laterWrong.shouldPenalize, true);
  assert.equal(laterWrong.nextState.correctedMistakes, 1);
});

test('buildAnswerSignature distinguishes edited inputs and picks', () => {
  assert.notEqual(
    buildAnswerSignature({ selectedOptionIndex: 0 }),
    buildAnswerSignature({ selectedOptionIndex: 1 })
  );
  assert.notEqual(
    buildAnswerSignature({ selectedTokens: ['Un', 'caffè'] }),
    buildAnswerSignature({ selectedTokens: ['Un', 'tè'] })
  );
  assert.equal(
    buildAnswerSignature({ typedAnswer: '  Buongiorno ' }),
    buildAnswerSignature({ typedAnswer: 'buongiorno' })
  );
});

test('getCorrectedMistakeSummary returns Polish summary copy only when mistakes were corrected', () => {
  assert.equal(getCorrectedMistakeSummary(0), null);
  const one = getCorrectedMistakeSummary(1);
  assert.ok(one);
  assert.match(one.title, /Poprawiony błąd/i);
  assert.match(one.description, /1 błędną odpowiedź/i);
});
