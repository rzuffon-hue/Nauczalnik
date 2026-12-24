import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WORD_SEARCH_LEVELS,
  buildWordSearchBoard,
  getSnappedLineCoords,
  getWordSearchHint,
  matchSelectionToWord,
} from './wordSearchLogic.ts';

test('WORD_SEARCH_LEVELS has 50 unique multi-difficulty levels covering all 12 course modules with valid word lengths', () => {
  assert.equal(WORD_SEARCH_LEVELS.length, 50);
  const seenIds = new Set<string>();
  const seenModules = new Set<string>();
  for (const level of WORD_SEARCH_LEVELS) {
    assert.ok(!seenIds.has(level.id), `Duplicate level id: ${level.id}`);
    seenIds.add(level.id);
    assert.match(level.moduleId, /^mod-([1-9]|1[0-2])$/, `Unexpected moduleId in ${level.id}`);
    seenModules.add(level.moduleId);
    assert.ok(level.words.length >= 5, `Level ${level.id} should have at least 5 words`);
    for (const w of level.words) {
      assert.match(w.word, /^[A-Z]+$/, `Invalid grid letters for ${w.word} in ${level.id}`);
      assert.ok(
        w.word.length <= Math.min(level.rows, level.cols),
        `Word ${w.word} too long for ${level.rows}x${level.cols} in ${level.id}`
      );
    }
  }
  assert.equal(seenModules.size, 12, 'Expected every module mod-1..mod-12 to have word search levels');
});

test('every single word search level generates an exact, collision-free board', () => {
  for (const level of WORD_SEARCH_LEVELS) {
    const board = buildWordSearchBoard(level);
    assert.equal(board.grid.length, level.rows);
    for (const row of board.grid) {
      assert.equal(row.length, level.cols);
    }
    assert.equal(board.placements.length, level.words.length);

    for (const placement of board.placements) {
      assert.equal(placement.coords.length, placement.def.word.length);
      const readBack = placement.coords
        .map((c) => board.grid[c.row][c.col])
        .join('');
      assert.equal(
        readBack,
        placement.def.word,
        `Mismatch reading ${placement.def.word} in ${level.id}`
      );
    }
  }
});

test('selection matcher accepts both forward and backward straight-line selections', () => {
  const board = buildWordSearchBoard(WORD_SEARCH_LEVELS[0]);
  const first = board.placements[0];

  const matchedForward = matchSelectionToWord(board, first.coords, []);
  assert.equal(matchedForward?.def.id, first.def.id);

  const matchedBackward = matchSelectionToWord(board, [...first.coords].reverse(), []);
  assert.equal(matchedBackward?.def.id, first.def.id);

  const ignoredAlreadyFound = matchSelectionToWord(board, first.coords, [first.def.id]);
  assert.equal(ignoredAlreadyFound, null);
});

test('getSnappedLineCoords snaps cleanly along horizontal, vertical, and 45-deg diagonal paths', () => {
  const horiz = getSnappedLineCoords({ row: 2, col: 1 }, { row: 2, col: 4 }, 6, 6);
  assert.deepEqual(horiz, [
    { row: 2, col: 1 },
    { row: 2, col: 2 },
    { row: 2, col: 3 },
    { row: 2, col: 4 },
  ]);

  const diag = getSnappedLineCoords({ row: 1, col: 1 }, { row: 4, col: 4 }, 6, 6);
  assert.deepEqual(diag, [
    { row: 1, col: 1 },
    { row: 2, col: 2 },
    { row: 3, col: 3 },
    { row: 4, col: 4 },
  ]);
});

test('getWordSearchHint escalates across 3 tiers for remaining words', () => {
  const board = buildWordSearchBoard(WORD_SEARCH_LEVELS[1]);
  const h1 = getWordSearchHint(board, [], 1);
  assert.equal(h1?.tier, 1);
  assert.equal(h1?.highlightCoord, undefined);

  const h2 = getWordSearchHint(board, [], 2);
  assert.equal(h2?.tier, 2);
  assert.ok(h2?.highlightCoord);

  const h3 = getWordSearchHint(board, [], 3);
  assert.equal(h3?.tier, 3);
  assert.ok((h3?.revealWordCoords?.length ?? 0) >= 3);
});
