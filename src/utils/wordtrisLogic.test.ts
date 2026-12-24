import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ITALIAN_COURSE } from '../data/italianCourse.ts';
import { ENGLISH_COURSE } from '../data/englishCourse.ts';
import {
  FREE_ROWS,
  TARGET_ROWS,
  buildWordtrisDictionary,
  buildWordtrisFreeLevels,
  buildWordtrisReverseDictionary,
  buildWordtrisTargetLevels,
  clearBoardMatches,
  createEmptyBoard,
  evaluateTargetLanding,
  evaluateTargetTrash,
  extractWordtrisEntries,
  findBoardWords,
  findDropRow,
  getWordtrisPromptPair,
  normalizeWordtrisText,
  pickNextFreeLetter,
  pickNextTargetLetter,
  placeFreeTile,
} from './wordtrisLogic.ts';

describe('wordtrisLogic', () => {
  it('normalizes accented Italian and Polish characters cleanly', () => {
    assert.equal(normalizeWordtrisText('caffè'), 'CAFFE');
    assert.equal(normalizeWordtrisText('più!'), 'PIU');
    assert.equal(normalizeWordtrisText('tea'), 'TEA');
    assert.equal(normalizeWordtrisText('stół'), 'STOL');
    assert.equal(normalizeWordtrisText('mały'), 'MALY');
  });

  it('uses longer Tetris tunnels for better reaction time', () => {
    assert.ok(TARGET_ROWS >= 12, `TARGET_ROWS should be >= 12, got ${TARGET_ROWS}`);
    assert.ok(FREE_ROWS >= 14, `FREE_ROWS should be >= 14, got ${FREE_ROWS}`);
  });

  it('builds reverse Polish dictionary and bidirectional prompt pairs', () => {
    const itEntries = extractWordtrisEntries(ITALIAN_COURSE, 3, 7);
    const revDict = buildWordtrisReverseDictionary(itEntries);
    assert.equal(revDict.get('KAWA')?.display, 'KAWA');
    assert.equal(revDict.get('STOL')?.display, 'STÓŁ');

    const sample = itEntries.find((e) => Boolean(e.polishNormalized));
    assert.ok(sample, 'expected at least one word with single Polish word');
    const plToIt = getWordtrisPromptPair(sample, 'pl-to-target', 'it');
    assert.equal(plToIt.promptLabel, 'PL');
    assert.equal(plToIt.targetNormalized, sample.normalized);

    const itToPl = getWordtrisPromptPair(sample, 'target-to-pl', 'it');
    assert.equal(itToPl.promptLabel, 'WŁ');
    assert.equal(itToPl.targetNormalized, sample.polishNormalized);
  });

  it('builds 12 target levels and 12 free levels for both IT and EN courses', () => {
    const itTarget = buildWordtrisTargetLevels(ITALIAN_COURSE, 'it');
    const enTarget = buildWordtrisTargetLevels(ENGLISH_COURSE, 'en');
    const itFree = buildWordtrisFreeLevels(ITALIAN_COURSE, 'it');
    const enFree = buildWordtrisFreeLevels(ENGLISH_COURSE, 'en');

    assert.equal(itTarget.length, 12);
    assert.equal(enTarget.length, 12);
    assert.equal(itFree.length, 12);
    assert.equal(enFree.length, 12);

    for (const lvl of [...itTarget, ...enTarget]) {
      assert.ok(lvl.words.length >= 4, `${lvl.id} must have >= 4 words`);
      for (const w of lvl.words) {
        assert.ok(w.normalized.length >= 3 && w.normalized.length <= 7);
        assert.ok(w.polish.length > 0);
      }
    }
  });

  it('evaluates target slot landings for match, wrong column, and wrong letter', () => {
    const filled = [true, false, false, false, false];
    assert.deepEqual(evaluateTargetLanding('CAFFE', filled, 1, 'A'), {
      kind: 'match',
      col: 1,
      letter: 'A',
      wordComplete: false,
    });
    assert.deepEqual(evaluateTargetLanding('CAFFE', filled, 3, 'A'), {
      kind: 'wrong-column',
      col: 3,
      letter: 'A',
      suggestedCol: 1,
    });
    assert.deepEqual(evaluateTargetLanding('CAFFE', filled, 2, 'Z'), {
      kind: 'wrong-letter',
      col: 2,
      letter: 'Z',
    });

    const almostDone = [true, true, true, true, false];
    assert.deepEqual(evaluateTargetLanding('CAFFE', almostDone, 4, 'E'), {
      kind: 'match',
      col: 4,
      letter: 'E',
      wordComplete: true,
    });
  });

  it('evaluates trashing distractor letters vs accidentally trashing needed letters', () => {
    const filled = [true, false, false, false, false];
    assert.deepEqual(evaluateTargetTrash('CAFFE', filled, 'Z'), {
      kind: 'good-trash',
      letter: 'Z',
    });
    assert.deepEqual(evaluateTargetTrash('CAFFE', filled, 'C'), {
      // C is already filled at index 0, so another C is safe to discard!
      kind: 'good-trash',
      letter: 'C',
    });
    assert.deepEqual(evaluateTargetTrash('CAFFE', filled, 'A'), {
      kind: 'wasted-needed',
      letter: 'A',
      suggestedCol: 1,
    });
  });

  it('detects horizontal LTR, RTL, and vertical words and applies gravity after clearing', () => {
    const entries = extractWordtrisEntries(ENGLISH_COURSE, 3, 6);
    const dict = buildWordtrisDictionary(entries, 'en');
    let board = createEmptyBoard(6, 6);

    // Horizontal LTR: T-E-A on bottom row
    board = placeFreeTile(board, 0, 'T').board;
    board = placeFreeTile(board, 1, 'E').board;
    board = placeFreeTile(board, 2, 'A').board;
    // Extra tile above E to verify gravity drops it down to bottom row
    board = placeFreeTile(board, 1, 'X').board;

    const matches = findBoardWords(board, dict);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].normalized, 'TEA');
    assert.equal(matches[0].direction, 'row-ltr');

    const cleared = clearBoardMatches(board, matches);
    assert.equal(cleared.clearedCount, 3);
    assert.equal(cleared.board[5][1], 'X');
    assert.equal(cleared.board[4][1], null);

    // Horizontal RTL: P-U-C -> CUP
    let boardRtl = createEmptyBoard(5, 5);
    boardRtl = placeFreeTile(boardRtl, 0, 'P').board;
    boardRtl = placeFreeTile(boardRtl, 1, 'U').board;
    boardRtl = placeFreeTile(boardRtl, 2, 'C').board;
    const rtlMatches = findBoardWords(boardRtl, dict);
    assert.ok(rtlMatches.some((m) => m.normalized === 'CUP' && m.direction === 'row-rtl'));

    // Vertical TTB: B-A-R in Italian
    const itDict = buildWordtrisDictionary(extractWordtrisEntries(ITALIAN_COURSE, 3, 6), 'it');
    let boardVert = createEmptyBoard(5, 5);
    boardVert = placeFreeTile(boardVert, 2, 'R').board; // bottom row
    boardVert = placeFreeTile(boardVert, 2, 'A').board;
    boardVert = placeFreeTile(boardVert, 2, 'B').board; // top of stack
    const vertMatches = findBoardWords(boardVert, itDict);
    assert.ok(vertMatches.some((m) => m.normalized === 'BAR' && m.direction === 'col-ttb'));

    // Vertical BTT: T-E-A dropped from bottom to top in English
    let boardBtt = createEmptyBoard(5, 5);
    boardBtt = placeFreeTile(boardBtt, 1, 'T').board; // bottom row
    boardBtt = placeFreeTile(boardBtt, 1, 'E').board;
    boardBtt = placeFreeTile(boardBtt, 1, 'A').board; // top of stack
    const bttMatches = findBoardWords(boardBtt, dict);
    assert.ok(bttMatches.some((m) => m.normalized === 'TEA' && m.direction === 'col-btt'));
  });

  it('detects column overflow and spawns valid single uppercase letters', () => {
    let board = createEmptyBoard(2, 2);
    assert.equal(findDropRow(board, 0), 1);
    board = placeFreeTile(board, 0, 'A').board;
    board = placeFreeTile(board, 0, 'B').board;
    const over = placeFreeTile(board, 0, 'C');
    assert.equal(over.overflow, true);

    const enFree = buildWordtrisFreeLevels(ENGLISH_COURSE, 'en');
    const l1 = pickNextTargetLetter('COFFEE', [false, false, false, false, false, false], 42, 'en');
    const l2 = pickNextFreeLetter(enFree[0].featuredWords, 99, 'en');
    assert.match(l1, /^[A-Z]$/);
    assert.match(l2, /^[A-Z]$/);
  });
});
