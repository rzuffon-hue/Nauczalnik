import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { UserProgress } from '../types/course';
import {
  CAFE_SLOTS,
  GOLD_PASS_COST_BEANS,
  SEASON_MAX_LEVEL,
  XP_PER_TIER,
  calculateBeansForXp,
  claimAllSeasonRewards,
  claimSeasonReward,
  equipPathSkin,
  getCafeItemsBySlot,
  getClaimableRewardCount,
  getSeasonLevelInfo,
  purchaseShopItem,
  rollAndApplyChestLoot,
  toggleCafeItem,
  unlockGoldPass,
} from './seasonPassLogic';

function makeProgress(overrides: Partial<UserProgress> = {}): UserProgress {
  return {
    xp: 0,
    dailyXp: 0,
    dailyGoal: 50,
    streak: 1,
    lastLessonDate: null,
    hearts: 3,
    maxHearts: 5,
    lastHeartRegenAt: null,
    completedNodeIds: [],
    legendaryNodeIds: [],
    claimedChestIds: [],
    nodeBestAccuracy: {},
    mistakeExerciseIds: [],
    vocabSrs: {},
    activeModuleId: 'mod-1',
    theme: 'duo',
    soundEnabled: true,
    questsDate: null,
    dailyLessonsCompleted: 0,
    dailyStudySeconds: 0,
    dailyPerfectLessons: 0,
    claimedDailyQuestIds: [],
    ...overrides,
  };
}

describe('seasonPassLogic', () => {
  it('computes season levels cleanly from XP', () => {
    const start = getSeasonLevelInfo(0);
    assert.equal(start.level, 1);
    assert.equal(start.xpIntoLevel, 0);
    assert.equal(start.progressPercent, 0);

    const mid = getSeasonLevelInfo(XP_PER_TIER + 30);
    assert.equal(mid.level, 2);
    assert.equal(mid.xpIntoLevel, 30);
    assert.equal(mid.progressPercent, 50);

    const maxed = getSeasonLevelInfo(SEASON_MAX_LEVEL * XP_PER_TIER + 500);
    assert.equal(maxed.level, SEASON_MAX_LEVEL);
    assert.equal(maxed.isMaxLevel, true);
    assert.equal(maxed.progressPercent, 100);
  });

  it('tracks claimable rewards and blocks gold track until unlocked', () => {
    const base = makeProgress({ xp: 120 }); // Level 3 -> Free tiers 1, 2, 3
    assert.equal(getClaimableRewardCount(base), 3);

    const blockedGold = claimSeasonReward(base, 1, 'gold');
    assert.equal(blockedGold.coffeeBeans ?? 0, 0);

    const afterFree1 = claimSeasonReward(base, 1, 'free');
    assert.equal(afterFree1.coffeeBeans, 25);
    assert.equal(getClaimableRewardCount(afterFree1), 2);
  });

  it('unlocks gold pass with coffee beans and claims all tiers including chained XP', () => {
    const wealthy = makeProgress({ xp: 120, coffeeBeans: GOLD_PASS_COST_BEANS + 20 });
    const unlocked = unlockGoldPass(wealthy);
    assert.equal(unlocked.ok, true);
    assert.equal(unlocked.nextProgress.goldPassUnlocked, true);
    assert.equal(unlocked.nextProgress.coffeeBeans, 20);

    const { nextProgress, claimedCount } = claimAllSeasonRewards(unlocked.nextProgress);
    assert.ok(claimedCount >= 6);
    assert.ok((nextProgress.coffeeBeans ?? 0) > 20);
    assert.ok((nextProgress.ownedCafeItemIds ?? []).includes('rogaliki'));
    assert.equal(getClaimableRewardCount(nextProgress), 0);
  });

  it('guards shop purchases on insufficient coffee beans and equips skins', () => {
    const poor = makeProgress({ coffeeBeans: 10 });
    const fail = purchaseShopItem(poor, 'shop_skin_amber');
    assert.equal(fail.ok, false);
    assert.equal(fail.reason, 'insufficient_beans');

    const rich = makeProgress({ coffeeBeans: 200 });
    const buySkin = purchaseShopItem(rich, 'shop_skin_amber');
    assert.equal(buySkin.ok, true);
    assert.equal(buySkin.nextProgress.activePathSkin, 'amber');
    assert.equal(buySkin.nextProgress.coffeeBeans, 105);

    const toggledBack = equipPathSkin(buySkin.nextProgress, 'classic');
    assert.equal(toggledBack.activePathSkin, 'classic');
  });

  it('purchases and toggles café decorations safely', () => {
    const base = makeProgress({ coffeeBeans: 100 });
    const bought = purchaseShopItem(base, 'shop_cafe_ekspres');
    assert.equal(bought.ok, true);
    assert.ok(bought.nextProgress.ownedCafeItemIds?.includes('ekspres'));
    assert.ok(bought.nextProgress.activeCafeItemIds?.includes('ekspres'));

    const hidden = toggleCafeItem(bought.nextProgress, 'ekspres');
    assert.ok(!hidden.activeCafeItemIds?.includes('ekspres'));

    const shown = toggleCafeItem(hidden, 'ekspres');
    assert.ok(shown.activeCafeItemIds?.includes('ekspres'));
  });

  it('switches espresso machines exclusively while preserving other café decorations', () => {
    let state = makeProgress({ coffeeBeans: 500 });
    state = purchaseShopItem(state, 'shop_cafe_rogaliki').nextProgress;
    state = purchaseShopItem(state, 'shop_cafe_ekspres').nextProgress;
    assert.ok(state.activeCafeItemIds?.includes('rogaliki'));
    assert.ok(state.activeCafeItemIds?.includes('ekspres'));

    state = purchaseShopItem(state, 'shop_cafe_ekspres_retro').nextProgress;
    assert.ok(state.ownedCafeItemIds?.includes('ekspres'));
    assert.ok(state.ownedCafeItemIds?.includes('ekspres_retro'));
    assert.ok(!state.activeCafeItemIds?.includes('ekspres'));
    assert.ok(state.activeCafeItemIds?.includes('ekspres_retro'));
    assert.ok(state.activeCafeItemIds?.includes('rogaliki'));

    state = toggleCafeItem(state, 'ekspres');
    assert.ok(state.activeCafeItemIds?.includes('ekspres'));
    assert.ok(!state.activeCafeItemIds?.includes('ekspres_retro'));
    assert.ok(state.activeCafeItemIds?.includes('rogaliki'));
  });

  it('provides multiple distinct versions for every café slot and swaps them exclusively', () => {
    for (const slot of CAFE_SLOTS) {
      const variants = getCafeItemsBySlot(slot.id);
      assert.ok(
        variants.length >= 3,
        `Slot ${slot.id} should have at least 3 versions, found ${variants.length}`
      );
      const uniqueIds = new Set(variants.map((v) => v.id));
      assert.equal(uniqueIds.size, variants.length);
    }

    let state = makeProgress({ coffeeBeans: 1500 });
    state = purchaseShopItem(state, 'shop_cafe_parasol_lazur').nextProgress;
    state = purchaseShopItem(state, 'shop_cafe_kot_bialy').nextProgress;
    state = purchaseShopItem(state, 'shop_cafe_mlynek_stalowy').nextProgress;
    state = purchaseShopItem(state, 'shop_cafe_rogaliki').nextProgress;
    assert.ok(state.activeCafeItemIds?.includes('parasol_lazur'));
    assert.ok(state.activeCafeItemIds?.includes('kot_bialy'));
    assert.ok(state.activeCafeItemIds?.includes('mlynek_stalowy'));
    assert.ok(state.activeCafeItemIds?.includes('rogaliki'));

    // Switching awning and pet replaces only their own slots
    state = purchaseShopItem(state, 'shop_cafe_parasol_szmaragd').nextProgress;
    state = purchaseShopItem(state, 'shop_cafe_piesek_spioch').nextProgress;
    assert.ok(!state.activeCafeItemIds?.includes('parasol_lazur'));
    assert.ok(state.activeCafeItemIds?.includes('parasol_szmaragd'));
    assert.ok(!state.activeCafeItemIds?.includes('kot_bialy'));
    assert.ok(state.activeCafeItemIds?.includes('piesek_spioch'));
    assert.ok(state.activeCafeItemIds?.includes('mlynek_stalowy'));
    assert.ok(state.activeCafeItemIds?.includes('rogaliki'));
  });

  it('rolls generous chest loot with unique café decoration and prevents double-claim', () => {
    const base = makeProgress({ xp: 0, coffeeBeans: 0 });
    const first = rollAndApplyChestLoot(base, 'chest-mod-1', 35);
    assert.ok(first.loot);
    assert.ok(first.loot.totalBeans >= 30);
    assert.ok(first.loot.totalXp >= 35);
    assert.ok(first.loot.unlockedCafeItemId);
    assert.ok(first.nextProgress.ownedCafeItemIds?.includes(first.loot.unlockedCafeItemId));

    const second = rollAndApplyChestLoot(first.nextProgress, 'chest-mod-1', 35);
    assert.equal(second.loot, null);
    assert.equal(second.nextProgress.coffeeBeans, first.nextProgress.coffeeBeans);
  });

  it('calculates proportional coffee beans for earned XP', () => {
    assert.equal(calculateBeansForXp(0), 0);
    assert.ok(calculateBeansForXp(20, false) > 0);
    assert.ok(calculateBeansForXp(20, true) > calculateBeansForXp(20, false));
  });
});
