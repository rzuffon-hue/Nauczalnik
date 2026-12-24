import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARTICLE_BUCKETS,
  ARTICLES_LEVELS,
  calculateArticlesXp,
  expectedItalianSingularArticle,
  formatArticleWithNoun,
} from './articlesGameLogic';

test('ARTICLES_LEVELS covers all 12 modules mod-1..mod-12 with 8 items per level', () => {
  assert.ok(ARTICLES_LEVELS.length >= 24, 'Expected at least 24 Articles levels');
  assert.equal(ARTICLE_BUCKETS.length, 4);

  const seenIds = new Set<string>();
  const coveredModules = new Set<string>();

  for (const level of ARTICLES_LEVELS) {
    assert.ok(!seenIds.has(level.id), `Duplicate level id ${level.id}`);
    seenIds.add(level.id);
    coveredModules.add(level.moduleId);
    assert.equal(level.items.length, 8, `Expected 8 items in ${level.id}`);
  }

  for (let m = 1; m <= 12; m++) {
    assert.ok(coveredModules.has(`mod-${m}`), `Missing Articles coverage for mod-${m}`);
  }
});

test('Every single noun across all 24 levels obeys authentic Italian singular article phonology', () => {
  const seenItemIds = new Set<string>();
  for (const level of ARTICLES_LEVELS) {
    for (const item of level.items) {
      assert.ok(!seenItemIds.has(item.id), `Duplicate item id ${item.id}`);
      seenItemIds.add(item.id);
      const expected = expectedItalianSingularArticle(item.noun, item.gender);
      assert.equal(
        item.article,
        expected,
        `Grammar mismatch in ${level.id} (${item.noun}, gender=${item.gender}): expected "${expected}", got "${item.article}"`
      );
      assert.ok(item.rulePl.length > 10, `Expected informative rulePl for ${item.noun}`);
    }
  }
});

test('formatArticleWithNoun formats elided and spaced articles properly', () => {
  assert.equal(formatArticleWithNoun('l', 'acqua'), 'l’acqua');
  assert.equal(formatArticleWithNoun('il', 'caffè'), 'il caffè');
  assert.equal(formatArticleWithNoun('lo', 'zaino'), 'lo zaino');
  assert.equal(formatArticleWithNoun('la', 'stazione'), 'la stazione');
});

test('calculateArticlesXp rewards accuracy and caps replay XP', () => {
  const lvl = ARTICLES_LEVELS[0];
  assert.equal(calculateArticlesXp(lvl, 8, false), lvl.xpReward + 4);
  assert.equal(calculateArticlesXp(lvl, 6, false), Math.round(lvl.xpReward * 0.75) + 2);
  assert.ok(calculateArticlesXp(lvl, 8, true) < lvl.xpReward);
});
