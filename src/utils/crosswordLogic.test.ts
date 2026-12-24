import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CROSSWORD_LEVELS,
  buildCrosswordBoard,
  coordKey,
  evaluateCrosswordAnswers,
} from './crosswordLogic.ts';

test('CROSSWORD_LEVELS has 30 unique multi-theme crossword puzzles covering all 12 modules', () => {
  assert.equal(CROSSWORD_LEVELS.length, 30);
  const seenIds = new Set<string>();
  const moduleIds = new Set<string>();
  for (const lvl of CROSSWORD_LEVELS) {
    assert.ok(!seenIds.has(lvl.id), `Duplicate crossword id ${lvl.id}`);
    seenIds.add(lvl.id);
    assert.match(lvl.moduleId, /^mod-([1-9]|1[0-2])$/, `Invalid moduleId ${lvl.moduleId} on ${lvl.id}`);
    moduleIds.add(lvl.moduleId);
    assert.ok(lvl.words.length >= 4, `${lvl.id} should have at least 4 intersecting words`);
  }
  assert.equal(moduleIds.size, 12, 'All 12 course modules should have crossword puzzles');
});

test('every single crossword level intersects cleanly with zero letter conflicts and valid connectivity', () => {
  for (const lvl of CROSSWORD_LEVELS) {
    const board = buildCrosswordBoard(lvl);
    assert.equal(board.numberedWords.length, lvl.words.length);

    // Verify no run-on before start or after end of any word along its axis
    for (const w of lvl.words) {
      const dr = w.dir === 'down' ? 1 : 0;
      const dc = w.dir === 'across' ? 1 : 0;
      const beforeR = w.row - dr;
      const beforeC = w.col - dc;
      if (beforeR >= 0 && beforeC >= 0) {
        assert.equal(
          board.cells[beforeR][beforeC],
          null,
          `Word ${w.word} in ${lvl.id} collides immediately before start at (${beforeR},${beforeC})`
        );
      }
      const afterR = w.row + dr * w.word.length;
      const afterC = w.col + dc * w.word.length;
      if (afterR < lvl.rows && afterC < lvl.cols) {
        assert.equal(
          board.cells[afterR][afterC],
          null,
          `Word ${w.word} in ${lvl.id} collides immediately after end at (${afterR},${afterC})`
        );
      }
    }

    // Verify every word connects to the shared graph of the puzzle
    const adj = new Map<string, Set<string>>();
    for (const w of lvl.words) adj.set(w.id, new Set());
    for (let r = 0; r < lvl.rows; r += 1) {
      for (let c = 0; c < lvl.cols; c += 1) {
        const cell = board.cells[r][c];
        if (cell && cell.wordIds.length > 1) {
          for (const a of cell.wordIds) {
            for (const b of cell.wordIds) {
              if (a !== b) adj.get(a)?.add(b);
            }
          }
        }
      }
    }

    const visited = new Set<string>([lvl.words[0].id]);
    const queue = [lvl.words[0].id];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const next of adj.get(curr) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    assert.equal(
      visited.size,
      lvl.words.length,
      `Crossword ${lvl.id} has disconnected words (${visited.size}/${lvl.words.length})`
    );
  }
});

test('evaluateCrosswordAnswers detects full solution and partial errors accurately', () => {
  const board = buildCrosswordBoard(CROSSWORD_LEVELS[0]);
  const perfectInputs: Record<string, string> = {};
  for (let r = 0; r < board.level.rows; r += 1) {
    for (let c = 0; c < board.level.cols; c += 1) {
      const cell = board.cells[r][c];
      if (cell) {
        perfectInputs[coordKey(r, c)] = cell.expectedLetter;
      }
    }
  }
  const resPerfect = evaluateCrosswordAnswers(board, perfectInputs);
  assert.equal(resPerfect.isCompleteAndCorrect, true);
  assert.equal(resPerfect.wrongCoords.length, 0);
  assert.equal(resPerfect.solvedWordIds.length, board.level.words.length);

  const flawedInputs = { ...perfectInputs, [coordKey(0, 0)]: 'X' };
  const resFlawed = evaluateCrosswordAnswers(board, flawedInputs);
  assert.equal(resFlawed.isCompleteAndCorrect, false);
  assert.deepEqual(resFlawed.wrongCoords, [coordKey(0, 0)]);
});
