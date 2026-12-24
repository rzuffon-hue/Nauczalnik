import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ITALIAN_COURSE } from '../data/italianCourse.ts';
import { ITALIAN_PRE_SENTENCE_GLOSSARY } from '../data/italianVocabGlossary.ts';
import { ENGLISH_COURSE, ENGLISH_GRAMMAR_GUIDE, ENGLISH_ICE_BRIDGE_LEVELS } from '../data/englishCourse.ts';

function tokenizeItalian(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,!?;:"()«»„”[\]{}—–-]/g, ' ')
    .replace(/(?:l|un|d|c|s|m|t|v|n|all|dell|nell|sull|dall|quell|quest)['’]/g, ' ')
    .replace(/['’]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3);
}

describe('Italian pre-sentence word matching coverage', () => {
  it('ensures every glossary word in PL->IT sentence tasks is introduced beforehand', () => {
    const taught = new Set<string>();
    const misses: string[] = [];

    for (const mod of ITALIAN_COURSE) {
      for (const node of mod.nodes) {
        if (!node.exercises) continue;
        for (const ex of node.exercises) {
          if (ex.type === 'match-pairs') {
            ex.pairs.forEach((p) => tokenizeItalian(p.it).forEach((w) => taught.add(w)));
          } else if (ex.type === 'multiple-choice') {
            if (ex.italianAudioText) tokenizeItalian(ex.italianAudioText).forEach((w) => taught.add(w));
            tokenizeItalian(ex.sourcePhrase).forEach((w) => taught.add(w));
            ex.options.forEach((o) => tokenizeItalian(o).forEach((w) => taught.add(w)));
          } else if (ex.type === 'listening-choice') {
            tokenizeItalian(ex.audioPhrase).forEach((w) => taught.add(w));
            ex.options.forEach((o) => tokenizeItalian(o).forEach((w) => taught.add(w)));
          } else if (ex.type === 'fill-blank') {
            if (ex.italianAudioText) tokenizeItalian(ex.italianAudioText).forEach((w) => taught.add(w));
            tokenizeItalian(`${ex.sentenceBefore} ${ex.correctAnswer} ${ex.sentenceAfter}`).forEach((w) =>
              taught.add(w)
            );
          } else if (ex.type === 'word-bank' || ex.type === 'type-answer' || ex.type === 'listening-bank') {
            const isPlToIt = ex.type === 'listening-bank' || ex.direction === 'pl-to-it';
            if (isPlToIt) {
              const target = ex.type === 'type-answer' ? ex.correctAnswer : ex.correctTokens.join(' ');
              for (const tok of tokenizeItalian(target)) {
                if (ITALIAN_PRE_SENTENCE_GLOSSARY[tok] && !taught.has(tok)) {
                  misses.push(`${mod.id}/${node.id}/${ex.id}: ${tok}`);
                }
              }
              tokenizeItalian(target).forEach((w) => taught.add(w));
            } else {
              tokenizeItalian(ex.sourceSentence).forEach((w) => taught.add(w));
            }
          } else if (ex.type === 'speaking') {
            tokenizeItalian(ex.targetSentence).forEach((w) => taught.add(w));
          }
        }
      }
    }

    assert.deepEqual(misses, []);
  });
});

describe('English course integrity', () => {
  it('provides 12 full modules covering Intro to B2 with Italian-parity depth and unique IDs', () => {
    assert.equal(ENGLISH_COURSE.length, 12);
    assert.ok(ENGLISH_GRAMMAR_GUIDE.length >= 12);
    assert.equal(ENGLISH_ICE_BRIDGE_LEVELS.length, 12);

    const nodeIds = new Set<string>();
    const exIds = new Set<string>();
    let totalVocab = 0;
    let totalNodes = 0;
    let totalExercises = 0;

    for (const mod of ENGLISH_COURSE) {
      assert.ok(mod.vocabList.length >= 30, `${mod.id} should have rich vocab (>=30)`);
      totalVocab += mod.vocabList.length;
      for (const node of mod.nodes) {
        assert.ok(!nodeIds.has(node.id), `Duplicate node id ${node.id}`);
        nodeIds.add(node.id);
        totalNodes++;
        for (const ex of node.exercises ?? []) {
          assert.ok(!exIds.has(ex.id), `Duplicate ex id ${ex.id}`);
          exIds.add(ex.id);
          totalExercises++;
          assert.ok(ex.grammarNote && ex.grammarNote.trim().length > 0, `Missing grammarNote on ${ex.id}`);
          if (ex.type === 'multiple-choice' || ex.type === 'listening-choice') {
            assert.ok(ex.correctOptionIndex >= 0 && ex.correctOptionIndex < ex.options.length);
            assert.equal(new Set(ex.options.map((o) => o.toLowerCase())).size, ex.options.length);
          }
          if (ex.type === 'fill-blank') {
            assert.ok(ex.options.includes(ex.correctAnswer), `${ex.id} options must include ${ex.correctAnswer}`);
          }
          if (ex.type === 'match-pairs') {
            assert.ok(ex.pairs.length >= 3, `${ex.id} must have >= 3 pairs`);
          }
        }
      }
    }

    assert.ok(totalVocab >= 500, `Expected >= 500 English vocab words, got ${totalVocab}`);
    assert.ok(totalNodes >= 240, `Expected >= 240 English path nodes, got ${totalNodes}`);
    assert.ok(totalExercises >= 1200, `Expected >= 1200 English exercises, got ${totalExercises}`);
  });
});
