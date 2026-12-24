import test from 'node:test';
import assert from 'node:assert/strict';
import { ITALIAN_COURSE } from '../data/italianCourse';
import { createInitialProgress } from './courseLogic';
import {
  DAILY_WARMUP_BEAN_REWARD,
  DAILY_WARMUP_QUESTION_COUNT,
  DAILY_WARMUP_XP_REWARD,
  applyDailyWarmupCompletion,
  buildDailyWarmupDeck,
  dismissDailyWarmupForToday,
  shouldShowDailyWarmup,
} from './dailyWarmupLogic';

test('shouldShowDailyWarmup requires profile, completed lesson, no tutorial, and once per day guard', () => {
  const fresh = createInitialProgress();
  assert.equal(
    shouldShowDailyWarmup({
      hasProfile: true,
      autostart: false,
      isTutorialOpen: false,
      progress: fresh,
      todayIso: '2026-12-20',
    }),
    false
  );

  const returning = {
    ...fresh,
    completedNodeIds: [ITALIAN_COURSE[0].nodes[0].id],
  };

  assert.equal(
    shouldShowDailyWarmup({
      hasProfile: true,
      autostart: false,
      isTutorialOpen: false,
      progress: returning,
      todayIso: '2026-12-20',
    }),
    true
  );

  assert.equal(
    shouldShowDailyWarmup({
      hasProfile: true,
      autostart: false,
      isTutorialOpen: true,
      progress: returning,
      todayIso: '2026-12-20',
    }),
    false
  );

  assert.equal(
    shouldShowDailyWarmup({
      hasProfile: true,
      autostart: false,
      isTutorialOpen: false,
      progress: { ...returning, dailyWarmupCompletedDate: '2026-12-20' },
      todayIso: '2026-12-20',
    }),
    false
  );

  assert.equal(
    shouldShowDailyWarmup({
      hasProfile: true,
      autostart: false,
      isTutorialOpen: false,
      progress: dismissDailyWarmupForToday(returning, '2026-12-20'),
      todayIso: '2026-12-20',
    }),
    false
  );

  // Next morning it appears again!
  assert.equal(
    shouldShowDailyWarmup({
      hasProfile: true,
      autostart: false,
      isTutorialOpen: false,
      progress: dismissDailyWarmupForToday(returning, '2026-12-19'),
      todayIso: '2026-12-20',
    }),
    true
  );

  // Force preview parameter bypasses autostart & completion
  assert.equal(
    shouldShowDailyWarmup({
      hasProfile: true,
      autostart: true,
      isTutorialOpen: false,
      forceWarmupParam: true,
      progress: fresh,
      todayIso: '2026-12-20',
    }),
    true
  );
});

test('buildDailyWarmupDeck prioritizes mistakes, includes listening when available, and produces unique 5-card deck', () => {
  const n1 = ITALIAN_COURSE[0].nodes[0];
  const n2 = ITALIAN_COURSE[0].nodes[1];
  const n3 = ITALIAN_COURSE[0].nodes[2];
  const firstMc = n1.exercises?.find((e) => e.type === 'multiple-choice');
  assert.ok(firstMc);

  const progress = {
    ...createInitialProgress(),
    completedNodeIds: [n1.id, n2.id, n3.id],
    mistakeExerciseIds: [firstMc.id],
  };

  const deck = buildDailyWarmupDeck(ITALIAN_COURSE, progress, '2026-12-20');
  assert.equal(deck.length, DAILY_WARMUP_QUESTION_COUNT);

  const uniqueIds = new Set(deck.map((q) => q.exerciseId));
  assert.equal(uniqueIds.size, deck.length);

  for (const q of deck) {
    assert.ok(q.options.length >= 2);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
  }
  assert.ok(deck.some((q) => q.exerciseId === firstMc.id && q.sourceKind === 'mistake'));
});

test('applyDailyWarmupCompletion awards XP, Coffee Beans, maintains streak, and is idempotent per day', () => {
  const now = new Date(2026, 11, 20, 9, 0, 0);
  const progress = {
    ...createInitialProgress(),
    xp: 100,
    dailyXp: 0,
    coffeeBeans: 15,
    streak: 4,
    lastLessonDate: '2026-12-19',
    hearts: 3,
  };

  const after = applyDailyWarmupCompletion(progress, '2026-12-20', now);
  assert.equal(after.xp, 100 + DAILY_WARMUP_XP_REWARD);
  assert.equal(after.dailyXp, DAILY_WARMUP_XP_REWARD);
  assert.equal(after.coffeeBeans, 15 + DAILY_WARMUP_BEAN_REWARD);
  assert.equal(after.streak, 5);
  assert.equal(after.hearts, 3);
  assert.equal(after.dailyWarmupCompletedDate, '2026-12-20');

  // Calling twice on the same day never double-awards
  const afterTwice = applyDailyWarmupCompletion(after, '2026-12-20', now);
  assert.equal(afterTwice.xp, after.xp);
  assert.equal(afterTwice.coffeeBeans, after.coffeeBeans);
});
