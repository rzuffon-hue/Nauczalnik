import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TUTORIAL_STEPS,
  TUTORIAL_STORAGE_KEY,
  clampTutorialStepIndex,
  computeComicCalloutLayout,
  hasCompletedTutorial,
  markTutorialCompleted,
  resetTutorialCompleted,
  shouldShowTutorialOnFirstLaunch,
  type StorageLike,
} from './tutorialLogic';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, val) => {
      map.set(key, val);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('TUTORIAL_STEPS map to real UI targetIds across all 9 Nauczalnik features', () => {
  assert.equal(TUTORIAL_STEPS.length, 9);
  TUTORIAL_STEPS.forEach((step, idx) => {
    assert.equal(step.stepNumber, idx + 1);
    assert.ok(step.targetId.trim().length > 0);
    assert.ok(step.title.trim().length > 0);
    assert.ok(step.pandaSpeech.trim().length > 0);
  });

  const targetIds = TUTORIAL_STEPS.map((s) => s.targetId);
  assert.deepEqual(targetIds, [
    'hero-banner',
    'hud-course',
    'hud-stats',
    'nav-quests',
    'action-practice',
    'action-vocab',
    'action-grammar',
    'path-first-node',
    'path-jump',
  ]);
});

test('tutorial persistence helpers read, save, and reset completion status safely', () => {
  const mem = createMemoryStorage();
  assert.equal(hasCompletedTutorial(mem), false);

  markTutorialCompleted(mem);
  assert.equal(mem.getItem(TUTORIAL_STORAGE_KEY), 'done');
  assert.equal(hasCompletedTutorial(mem), true);

  resetTutorialCompleted(mem);
  assert.equal(hasCompletedTutorial(mem), false);

  assert.equal(hasCompletedTutorial(null), false);
  assert.doesNotThrow(() => markTutorialCompleted(null));
  assert.doesNotThrow(() => resetTutorialCompleted(null));
});

test('shouldShowTutorialOnFirstLaunch triggers only on first launch when logged in and not skipped by autostart', () => {
  assert.equal(
    shouldShowTutorialOnFirstLaunch({
      hasProfile: false,
      autostart: false,
      hasCompleted: false,
    }),
    false
  );

  assert.equal(
    shouldShowTutorialOnFirstLaunch({
      hasProfile: true,
      autostart: false,
      hasCompleted: false,
    }),
    true
  );

  assert.equal(
    shouldShowTutorialOnFirstLaunch({
      hasProfile: true,
      autostart: false,
      hasCompleted: true,
    }),
    false
  );

  assert.equal(
    shouldShowTutorialOnFirstLaunch({
      hasProfile: true,
      autostart: true,
      hasCompleted: false,
    }),
    false
  );

  assert.equal(
    shouldShowTutorialOnFirstLaunch({
      hasProfile: true,
      autostart: true,
      hasCompleted: true,
      forceTutorialParam: true,
    }),
    true
  );
});

test('computeComicCalloutLayout positions comic bubble below top targets and above bottom targets within viewport bounds', () => {
  // Top HUD icon on desktop -> places bubble below with tail pointing up toward target center
  const topHudLayout = computeComicCalloutLayout(
    { top: 12, left: 100, width: 70, height: 32, bottom: 44, right: 170 },
    { width: 1440, height: 900 },
    240
  );
  assert.equal(topHudLayout.placement, 'below');
  assert.ok(topHudLayout.bubbleTop >= 50);
  assert.ok(topHudLayout.bubbleLeft >= 16);
  assert.ok(topHudLayout.tailOffsetX >= 28 && topHudLayout.tailOffsetX <= topHudLayout.bubbleWidth - 28);

  // Bottom navigation icon on mobile -> places bubble above with zero horizontal overflow
  const bottomMobileLayout = computeComicCalloutLayout(
    { top: 775, left: 110, width: 85, height: 52, bottom: 827, right: 195 },
    { width: 390, height: 844 },
    240
  );
  assert.equal(bottomMobileLayout.placement, 'above');
  assert.equal(bottomMobileLayout.bubbleLeft, 12);
  assert.equal(bottomMobileLayout.bubbleWidth, 366);
  assert.ok(bottomMobileLayout.bubbleTop + 240 < 775);
});

test('clampTutorialStepIndex bounds step navigation safely', () => {
  assert.equal(clampTutorialStepIndex(-2), 0);
  assert.equal(clampTutorialStepIndex(0), 0);
  assert.equal(clampTutorialStepIndex(3), 3);
  assert.equal(clampTutorialStepIndex(99), TUTORIAL_STEPS.length - 1);
});
