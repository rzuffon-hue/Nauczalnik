import {
  CourseModule,
  Exercise,
  NodeStatus,
  PathNode,
  UserProgress,
} from '../types/course';
import {
  applyLessonCompletion,
  buildLegendaryExercises,
  getTodayIsoDate,
  isNodeDone,
} from './courseLogic';

export const DAILY_REFRESH_BONUS_XP = 50;
export const DAILY_REFRESH_SLOT_COUNT = 6;

export type DailyRefreshSlotRole =
  | 'weak-vocab'
  | 'story-1'
  | 'weak-grammar'
  | 'story-2'
  | 'mixed-review'
  | 'final-challenge';

export interface DailyRefreshNode extends PathNode {
  slotRole: DailyRefreshSlotRole;
  badgeLabel: string;
}

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function seededPick<T>(items: T[], count: number, seedKey: string): T[] {
  if (items.length === 0 || count <= 0) return [];
  const copy = [...items];
  let seed = hashString(seedKey);
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, count);
}

/**
 * Checks whether every stage in a single module is completed.
 */
export function isModuleCompleted(
  module: CourseModule,
  progress: UserProgress
): boolean {
  return module.nodes.length > 0 && module.nodes.every((n) => isNodeDone(n, progress));
}

/**
 * Checks whether every stage across all modules of the course is completed.
 */
export function isCourseCompleted(
  modules: CourseModule[],
  progress: UserProgress
): boolean {
  return modules.length > 0 && modules.every((mod) => isModuleCompleted(mod, progress));
}

/**
 * Resets completed daily-refresh circles when the calendar date changes (24h refresh).
 */
export function syncDailyRefreshDate(
  progress: UserProgress,
  now: Date = new Date()
): UserProgress {
  const today = getTodayIsoDate(now);
  if (progress.dailyRefreshDate === today) {
    return progress;
  }
  return {
    ...progress,
    dailyRefreshDate: today,
    dailyRefreshCompletedIds: [],
  };
}

/**
 * Returns milliseconds remaining until local midnight (next daily refresh reset).
 */
export function getMsUntilNextDailyRefresh(now: Date = new Date()): number {
  const nextMidnight = new Date(now);
  nextMidnight.setHours(24, 0, 0, 0);
  return Math.max(0, nextMidnight.getTime() - now.getTime());
}

/**
 * Formats milliseconds into a compact Polish countdown (e.g. "14g 22m").
 */
export function formatRefreshCountdownPl(ms: number): string {
  const totalMinutes = Math.max(1, Math.ceil(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}g ${minutes}m`;
  }
  return `${minutes}m`;
}

function collectScopedExercises(
  scopeModules: CourseModule[],
  progress: UserProgress
): {
  weakExercises: Exercise[];
  vocabExercises: Exercise[];
  structureExercises: Exercise[];
  allExercises: Exercise[];
  stories: PathNode[];
} {
  const mistakeSet = new Set(progress.mistakeExerciseIds);
  const weakExercises: Exercise[] = [];
  const vocabExercises: Exercise[] = [];
  const structureExercises: Exercise[] = [];
  const allExercises: Exercise[] = [];
  const stories: PathNode[] = [];
  const seenExIds = new Set<string>();

  for (const mod of scopeModules) {
    for (const node of mod.nodes) {
      if (node.kind === 'story' && node.storySegments && node.storySegments.length >= 2) {
        stories.push(node);
      }
      if (!node.exercises || node.exercises.length === 0) continue;

      const bestAcc = progress.nodeBestAccuracy[node.id];
      const isWeakNode = typeof bestAcc === 'number' && bestAcc < 85;

      for (const ex of node.exercises) {
        if (seenExIds.has(ex.id)) continue;
        seenExIds.add(ex.id);
        allExercises.push(ex);

        if (mistakeSet.has(ex.id) || isWeakNode) {
          weakExercises.push(ex);
        }

        if (
          ex.type === 'match-pairs' ||
          ex.type === 'multiple-choice' ||
          ex.type === 'listening-choice'
        ) {
          vocabExercises.push(ex);
        } else {
          structureExercises.push(ex);
        }
      }
    }
  }

  return {
    weakExercises,
    vocabExercises,
    structureExercises,
    allExercises,
    stories,
  };
}

function dedupeExercises(exercises: Exercise[], limit: number): Exercise[] {
  const seen = new Set<string>();
  const out: Exercise[] = [];
  for (const ex of exercises) {
    if (seen.has(ex.id)) continue;
    seen.add(ex.id);
    out.push(ex);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Generates the daily 6-circle refresh ring:
 * 1. Personalized weak vocabulary review (lesson)
 * 2. Story 1 (story, or review lesson fallback if stories unavailable)
 * 3. Personalized grammar & structures review (lesson)
 * 4. Story 2 (story, or review lesson fallback if fewer than 2 stories)
 * 5. Mixed listening / recall practice (lesson)
 * 6. Harder final challenge (trophy, using typed/legendary conversions when possible)
 */
export function buildDailyRefreshSet(
  scopeModules: CourseModule[],
  progress: UserProgress,
  isoDate: string = getTodayIsoDate()
): DailyRefreshNode[] {
  const activeScope = scopeModules.length > 0 ? scopeModules : [];
  const primaryModId = activeScope[0]?.id ?? 'mod-1';
  const { weakExercises, vocabExercises, structureExercises, allExercises, stories } =
    collectScopedExercises(activeScope, progress);

  const pickedStories = seededPick(stories, 2, `${isoDate}-stories-${primaryModId}`);

  // Slot 1: Weak words & matching
  const weakVocabCandidates = [
    ...seededPick(
      weakExercises.filter(
        (e) =>
          e.type === 'match-pairs' ||
          e.type === 'multiple-choice' ||
          e.type === 'listening-choice'
      ),
      4,
      `${isoDate}-wv-weak`
    ),
    ...seededPick(vocabExercises, 6, `${isoDate}-wv-pool`),
    ...seededPick(allExercises, 6, `${isoDate}-wv-any`),
  ];
  const slot1Exercises = dedupeExercises(weakVocabCandidates, 6);

  // Slot 3: Weak grammar & sentence structures
  const weakGrammarCandidates = [
    ...seededPick(
      weakExercises.filter(
        (e) => e.type === 'word-bank' || e.type === 'fill-blank' || e.type === 'listening-bank'
      ),
      4,
      `${isoDate}-wg-weak`
    ),
    ...seededPick(structureExercises, 6, `${isoDate}-wg-pool`),
    ...seededPick(allExercises, 6, `${isoDate}-wg-any`),
  ];
  const slot3Exercises = dedupeExercises(weakGrammarCandidates, 6);

  // Slot 5: Mixed listening, pairs & speaking/recall
  const mixedCandidates = [
    ...seededPick(
      allExercises.filter((e) => e.type === 'listening-choice' || e.type === 'listening-bank'),
      2,
      `${isoDate}-mix-listen`
    ),
    ...seededPick(
      allExercises.filter((e) => e.type === 'match-pairs'),
      2,
      `${isoDate}-mix-pairs`
    ),
    ...seededPick(allExercises, 6, `${isoDate}-mix-any`),
  ];
  const slot5Exercises = dedupeExercises(mixedCandidates, 6);

  // Slot 6: Harder Final Challenge (converts choices/banks to typed recall)
  const finaleSource = dedupeExercises(
    [
      ...seededPick(weakExercises, 3, `${isoDate}-fin-weak`),
      ...seededPick(structureExercises, 4, `${isoDate}-fin-struct`),
      ...seededPick(allExercises, 6, `${isoDate}-fin-any`),
    ],
    6
  );
  const tempFinaleNode: PathNode = {
    id: `dr-temp-finale-${isoDate}`,
    moduleId: primaryModId,
    order: 6,
    kind: 'trophy',
    title: 'Wyzwanie finałowe',
    subtitle: 'Trudniejszy sprawdzian dnia',
    xpReward: 35,
    grammarFocus: 'Powtórka łączona B2',
    exercises: finaleSource,
  };
  const slot6Exercises = buildLegendaryExercises(tempFinaleNode);

  const makeStoryOrFallback = (
    slotId: string,
    order: number,
    slotRole: 'story-1' | 'story-2',
    story: PathNode | undefined,
    fallbackLabel: string,
    fallbackSeed: string
  ): DailyRefreshNode => {
    if (story && story.storySegments) {
      return {
        id: slotId,
        moduleId: story.moduleId,
        order,
        kind: 'story',
        slotRole,
        badgeLabel: 'Opowiadanie',
        title: story.title,
        subtitle: `Historia · ${story.subtitle}`,
        xpReward: 20,
        grammarFocus: story.grammarFocus,
        storySegments: story.storySegments,
      };
    }

    const fallbackEx = dedupeExercises(
      seededPick(allExercises, 6, `${isoDate}-${fallbackSeed}`),
      5
    );
    return {
      id: slotId,
      moduleId: primaryModId,
      order,
      kind: 'review',
      slotRole,
      badgeLabel: 'Dialog',
      title: fallbackLabel,
      subtitle: 'Szybka powtórka w dialogu',
      xpReward: 20,
      grammarFocus: 'Rozumienie i użycie zwrotów w kontekście',
      exercises: fallbackEx,
    };
  };

  return [
    {
      id: 'dr-slot-1',
      moduleId: primaryModId,
      order: 1,
      kind: 'review',
      slotRole: 'weak-vocab',
      badgeLabel: 'Słabsze słowa',
      title: 'Powtórka słownictwa',
      subtitle: 'Słówka wymagające utrwalenia i pary PL↔IT',
      xpReward: 20,
      grammarFocus:
        weakExercises.length > 0
          ? 'Wybrane z Twoich trudniejszych odpowiedzi i powtórek'
          : 'Kluczowe słowa do utrwalenia na dziś',
      exercises: slot1Exercises,
    },
    makeStoryOrFallback(
      'dr-slot-2',
      2,
      'story-1',
      pickedStories[0],
      'Scenka dnia 1',
      'story-fallback-1'
    ),
    {
      id: 'dr-slot-3',
      moduleId: primaryModId,
      order: 3,
      kind: 'review',
      slotRole: 'weak-grammar',
      badgeLabel: 'Struktury',
      title: 'Zdania i gramatyka',
      subtitle: 'Uzupełnianie luk i budowanie wypowiedzi',
      xpReward: 20,
      grammarFocus: 'Trudniejsze konstrukcje gramatyczne w praktyce',
      exercises: slot3Exercises,
    },
    makeStoryOrFallback(
      'dr-slot-4',
      4,
      'story-2',
      pickedStories[1],
      'Scenka dnia 2',
      'story-fallback-2'
    ),
    {
      id: 'dr-slot-5',
      moduleId: primaryModId,
      order: 5,
      kind: 'review',
      slotRole: 'mixed-review',
      badgeLabel: 'Trening',
      title: 'Miks słuchania i par',
      subtitle: 'Szybkie utrwalenie wymowy i rozumienia',
      xpReward: 20,
      grammarFocus: 'Słuchanie ze zrozumieniem i dopasowania PL↔IT',
      exercises: slot5Exercises,
    },
    {
      id: 'dr-slot-6',
      moduleId: primaryModId,
      order: 6,
      kind: 'trophy',
      slotRole: 'final-challenge',
      badgeLabel: 'Finał dnia',
      title: 'Wyzwanie finałowe',
      subtitle: 'Wpisywanie odpowiedzi z pamięci bez podpowiedzi',
      xpReward: 35,
      grammarFocus: 'Zaawansowana powtórka dnia — odblokowuje premię XP',
      exercises: slot6Exercises.length > 0 ? slot6Exercises : finaleSource,
    },
  ];
}

export function getDailyRefreshSlotStatus(
  slotId: string,
  ringNodes: DailyRefreshNode[],
  progress: UserProgress,
  now: Date = new Date()
): NodeStatus {
  const synced = syncDailyRefreshDate(progress, now);
  const doneSet = new Set(synced.dailyRefreshCompletedIds ?? []);
  if (doneSet.has(slotId)) {
    return 'completed';
  }
  const firstPending = ringNodes.find((n) => !doneSet.has(n.id));
  if (firstPending && firstPending.id === slotId) {
    return 'current';
  }
  return 'locked';
}

export function isDailyRefreshRingCompleted(
  ringNodes: DailyRefreshNode[],
  progress: UserProgress,
  now: Date = new Date()
): boolean {
  const synced = syncDailyRefreshDate(progress, now);
  const doneSet = new Set(synced.dailyRefreshCompletedIds ?? []);
  return ringNodes.length > 0 && ringNodes.every((n) => doneSet.has(n.id));
}

export function isDailyRefreshBonusClaimed(
  progress: UserProgress,
  now: Date = new Date()
): boolean {
  return progress.dailyRefreshBonusClaimedDate === getTodayIsoDate(now);
}

export function applyDailyRefreshSlotCompletion(
  progress: UserProgress,
  slotId: string,
  earnedXp: number,
  accuracyPercent: number,
  now: Date = new Date()
): UserProgress {
  const synced = syncDailyRefreshDate(progress, now);
  const existing = synced.dailyRefreshCompletedIds ?? [];
  const nextIds = existing.includes(slotId) ? existing : [...existing, slotId];

  // Use applyLessonCompletion with a synthetic non-module key so module node tracking stays clean
  const today = getTodayIsoDate(now);
  const baseUpdated = applyLessonCompletion(
    {
      ...synced,
      dailyRefreshDate: today,
      dailyRefreshCompletedIds: nextIds,
    },
    `daily-refresh-${today}-${slotId}`,
    earnedXp,
    accuracyPercent,
    now
  );

  return {
    ...baseUpdated,
    dailyRefreshDate: today,
    dailyRefreshCompletedIds: nextIds,
  };
}

export function claimDailyRefreshBonus(
  progress: UserProgress,
  ringNodes: DailyRefreshNode[],
  now: Date = new Date()
): UserProgress {
  const synced = syncDailyRefreshDate(progress, now);
  const today = getTodayIsoDate(now);
  if (
    !isDailyRefreshRingCompleted(ringNodes, synced, now) ||
    synced.dailyRefreshBonusClaimedDate === today
  ) {
    return synced;
  }

  return {
    ...synced,
    xp: synced.xp + DAILY_REFRESH_BONUS_XP,
    dailyXp: synced.dailyXp + DAILY_REFRESH_BONUS_XP,
    dailyRefreshBonusClaimedDate: today,
  };
}
