import { CourseModule, UserProgress } from '../types/course';
import { CHARACTER_IDS, CharacterId } from './characterLogic';

export const MICRO_DRILL_QUESTION_COUNT = 3;
export const MICRO_DRILL_XP_PER_HIT = 3;
export const MICRO_DRILL_PERFECT_BONUS_XP = 6;
export const MICRO_DRILL_STORAGE_KEY = 'nauczalnik_micro_drill_date_v1';

export interface MicroDrillQuestion {
  id: string;
  direction: 'it-to-pl' | 'pl-to-it';
  promptLabel: string;
  sourcePhrase: string;
  italianAudioText: string;
  options: string[];
  correctIndex: number;
  character: CharacterId;
  note?: string;
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffleWithSeed<T>(items: readonly T[], seedKey: string): T[] {
  const arr = [...items];
  let state = hashSeed(seedKey) || 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function calculateMicroDrillXp(correctCount: number, totalCount: number): number {
  const safeCorrect = Math.max(0, Math.min(totalCount, correctCount));
  const base = safeCorrect * MICRO_DRILL_XP_PER_HIT;
  const bonus = totalCount > 0 && safeCorrect === totalCount ? MICRO_DRILL_PERFECT_BONUS_XP : 0;
  return base + bonus;
}

/**
 * Builds a deterministic 3-question "Karta Dnia 30s" quick review deck keyed by date + active module
 * so each day offers fresh rapid-fire practice to warm up or keep a streak alive.
 */
export function buildDailyMicroDrillDeck(
  modules: CourseModule[],
  progress: Pick<UserProgress, 'activeModuleId' | 'completedNodeIds'>,
  isoDate: string,
  extraSeed: number = 0
): MicroDrillQuestion[] {
  const activeMod =
    modules.find((m) => m.id === progress.activeModuleId) ?? modules[0];
  if (!activeMod) return [];

  const seenIt = new Set<string>();
  const pool: Array<{ it: string; pl: string; note?: string }> = [];

  const pushEntry = (itRaw: string, plRaw: string, note?: string) => {
    const it = itRaw.trim();
    const pl = plRaw.trim();
    if (!it || !pl) return;
    const key = it.toLowerCase();
    if (seenIt.has(key)) return;
    seenIt.add(key);
    pool.push({ it, pl, note });
  };

  for (const item of activeMod.vocabList) {
    pushEntry(item.it, item.pl, item.note);
  }
  for (const node of activeMod.nodes) {
    if (!node.exercises) continue;
    for (const ex of node.exercises) {
      if (ex.type === 'match-pairs') {
        for (const pair of ex.pairs) {
          pushEntry(pair.it, pair.pl);
        }
      }
    }
  }
  if (pool.length < 8) {
    for (const mod of modules) {
      if (mod.id === activeMod.id) continue;
      for (const item of mod.vocabList) {
        pushEntry(item.it, item.pl, item.note);
      }
    }
  }

  if (pool.length < 4) return [];

  const pickedEntries = shuffleWithSeed(
    pool,
    `micro-drill-${isoDate}-${activeMod.id}-${extraSeed}`
  ).slice(0, MICRO_DRILL_QUESTION_COUNT);

  const deck: MicroDrillQuestion[] = [];

  for (let i = 0; i < pickedEntries.length; i += 1) {
    const entry = pickedEntries[i];
    const direction: 'it-to-pl' | 'pl-to-it' = i % 2 === 0 ? 'it-to-pl' : 'pl-to-it';
    const targetAnswer = direction === 'it-to-pl' ? entry.pl : entry.it;
    const sourcePhrase = direction === 'it-to-pl' ? entry.it : entry.pl;

    const distractors = shuffleWithSeed(
      pool.filter((p) => {
        const val = direction === 'it-to-pl' ? p.pl : p.it;
        return val.toLowerCase() !== targetAnswer.toLowerCase();
      }),
      `micro-dist-${isoDate}-${i}-${extraSeed}-${entry.it}`
    );

    const options: string[] = [targetAnswer];
    const seenOpt = new Set<string>([targetAnswer.toLowerCase()]);
    for (const d of distractors) {
      if (options.length >= 4) break;
      const val = direction === 'it-to-pl' ? d.pl : d.it;
      if (!seenOpt.has(val.toLowerCase())) {
        seenOpt.add(val.toLowerCase());
        options.push(val);
      }
    }
    if (options.length < 4) continue;

    const shuffledOpts = shuffleWithSeed(options, `micro-opts-${isoDate}-${i}-${extraSeed}`);
    const correctIndex = shuffledOpts.findIndex(
      (opt) => opt.toLowerCase() === targetAnswer.toLowerCase()
    );

    const charIdx =
      hashSeed(`micro-char-${isoDate}-${i}-${extraSeed}-${entry.it}`) %
      CHARACTER_IDS.length;

    deck.push({
      id: `micro-${isoDate}-${extraSeed}-${i}`,
      direction,
      promptLabel:
        direction === 'it-to-pl'
          ? 'Karta Dnia · Przetłumacz na polski'
          : 'Karta Dnia · Wybierz włoski zwrot',
      sourcePhrase,
      italianAudioText: entry.it,
      options: shuffledOpts,
      correctIndex,
      character: CHARACTER_IDS[charIdx],
      note: entry.note,
    });
  }

  return deck;
}
