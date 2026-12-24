import test from 'node:test';
import assert from 'node:assert/strict';
import { ITALIAN_COURSE } from '../data/italianCourse.ts';
import { createInitialProgress, loadProgress, STORAGE_KEY } from './courseLogic.ts';
import {
  DAILY_REFRESH_BONUS_XP,
  applyDailyRefreshSlotCompletion,
  buildDailyRefreshSet,
  claimDailyRefreshBonus,
  formatRefreshCountdownPl,
  getDailyRefreshSlotStatus,
  getMsUntilNextDailyRefresh,
  isCourseCompleted,
  isDailyRefreshBonusClaimed,
  isDailyRefreshRingCompleted,
  isModuleCompleted,
  syncDailyRefreshDate,
} from './dailyRefreshLogic.ts';

function buildCompletedCourseProgress() {
  const base = createInitialProgress();
  const completedNodeIds: string[] = [];
  const claimedChestIds: string[] = [];
  for (const mod of ITALIAN_COURSE) {
    for (const node of mod.nodes) {
      if (node.kind === 'chest') claimedChestIds.push(node.id);
      else completedNodeIds.push(node.id);
    }
  }
  return {
    ...base,
    completedNodeIds,
    claimedChestIds,
  };
}

test('isCourseCompleted and isModuleCompleted accurately detect completion', () => {
  const fresh = createInitialProgress();
  assert.equal(isCourseCompleted(ITALIAN_COURSE, fresh), false);
  assert.equal(isModuleCompleted(ITALIAN_COURSE[0], fresh), false);

  const onlyMod1 = {
    ...fresh,
    completedNodeIds: ITALIAN_COURSE[0].nodes.filter((n) => n.kind !== 'chest').map((n) => n.id),
    claimedChestIds: ITALIAN_COURSE[0].nodes.filter((n) => n.kind === 'chest').map((n) => n.id),
  };
  assert.equal(isModuleCompleted(ITALIAN_COURSE[0], onlyMod1), true);
  assert.equal(isCourseCompleted(ITALIAN_COURSE, onlyMod1), false);

  const allDone = buildCompletedCourseProgress();
  assert.equal(isCourseCompleted(ITALIAN_COURSE, allDone), true);
});

test('buildDailyRefreshSet creates 6 circular nodes: 3 review lessons, 2 stories, and 1 harder finale', () => {
  const progress = buildCompletedCourseProgress();
  const ringDay1 = buildDailyRefreshSet(ITALIAN_COURSE, progress, '2026-12-18');
  assert.equal(ringDay1.length, 6);

  assert.equal(ringDay1[0].slotRole, 'weak-vocab');
  assert.equal(ringDay1[1].slotRole, 'story-1');
  assert.equal(ringDay1[1].kind, 'story');
  assert.equal(ringDay1[2].slotRole, 'weak-grammar');
  assert.equal(ringDay1[3].slotRole, 'story-2');
  assert.equal(ringDay1[3].kind, 'story');
  assert.equal(ringDay1[4].slotRole, 'mixed-review');
  assert.equal(ringDay1[5].slotRole, 'final-challenge');
  assert.equal(ringDay1[5].kind, 'trophy');

  // Every lesson slot contains real exercises and stories have segments
  assert.ok((ringDay1[0].exercises?.length ?? 0) >= 4);
  assert.ok((ringDay1[1].storySegments?.length ?? 0) >= 2);
  assert.ok((ringDay1[2].exercises?.length ?? 0) >= 4);
  assert.ok((ringDay1[3].storySegments?.length ?? 0) >= 2);
  assert.ok((ringDay1[4].exercises?.length ?? 0) >= 4);
  assert.ok((ringDay1[5].exercises?.length ?? 0) >= 4);
  // Two distinct stories chosen for the day
  assert.notEqual(ringDay1[1].title, ringDay1[3].title);

  // Deterministic for same date
  const ringDay1Repeat = buildDailyRefreshSet(ITALIAN_COURSE, progress, '2026-12-18');
  assert.deepEqual(
    ringDay1.map((n) => n.title),
    ringDay1Repeat.map((n) => n.title)
  );
});

test('daily refresh ring advances sequentially, awards bonus once, and resets after 24h', () => {
  const day1 = new Date('2026-12-18T10:00:00');
  const day2 = new Date('2026-12-19T08:00:00');
  let progress = buildCompletedCourseProgress();
  const ring = buildDailyRefreshSet(ITALIAN_COURSE, progress, '2026-12-18');

  assert.equal(getDailyRefreshSlotStatus('dr-slot-1', ring, progress, day1), 'current');
  assert.equal(getDailyRefreshSlotStatus('dr-slot-2', ring, progress, day1), 'locked');

  // Bonus cannot be claimed before completing all 6 circles
  const earlyClaim = claimDailyRefreshBonus(progress, ring, day1);
  assert.equal(earlyClaim.xp, progress.xp);

  // Complete all 6 circles
  for (const node of ring) {
    progress = applyDailyRefreshSlotCompletion(progress, node.id, 20, 95, day1);
  }
  assert.equal(isDailyRefreshRingCompleted(ring, progress, day1), true);
  assert.equal(isDailyRefreshBonusClaimed(progress, day1), false);

  const xpBeforeBonus = progress.xp;
  progress = claimDailyRefreshBonus(progress, ring, day1);
  assert.equal(progress.xp, xpBeforeBonus + DAILY_REFRESH_BONUS_XP);
  assert.equal(isDailyRefreshBonusClaimed(progress, day1), true);

  // Duplicate claim is idempotent
  const dupClaim = claimDailyRefreshBonus(progress, ring, day1);
  assert.equal(dupClaim.xp, progress.xp);

  // Next day resets completed circles cleanly and unlocks slot 1 again
  const nextDayProgress = syncDailyRefreshDate(progress, day2);
  assert.deepEqual(nextDayProgress.dailyRefreshCompletedIds, []);
  assert.equal(getDailyRefreshSlotStatus('dr-slot-1', ring, nextDayProgress, day2), 'current');
  assert.equal(isDailyRefreshBonusClaimed(nextDayProgress, day2), false);
});

test('countdown helper and loadProgress hydration handle Daily Refresh safely', () => {
  const ms = getMsUntilNextDailyRefresh(new Date('2026-12-18T21:30:00'));
  assert.equal(formatRefreshCountdownPl(ms), '2g 30m');

  const originalWindow = (globalThis as { window?: unknown }).window;
  const store = new Map<string, string>();
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
  };

  try {
    store.set(
      STORAGE_KEY,
      JSON.stringify({
        ...createInitialProgress(),
        dailyRefreshDate: '2026-12-18',
        dailyRefreshCompletedIds: ['dr-slot-1', 'dr-slot-2'],
        dailyRefreshBonusClaimedDate: '2026-12-17',
      })
    );
    const loaded = loadProgress();
    assert.equal(loaded.dailyRefreshDate, '2026-12-18');
    assert.deepEqual(loaded.dailyRefreshCompletedIds, ['dr-slot-1', 'dr-slot-2']);
    assert.equal(loaded.dailyRefreshBonusClaimedDate, '2026-12-17');
  } finally {
    (globalThis as { window?: unknown }).window = originalWindow;
  }
});
