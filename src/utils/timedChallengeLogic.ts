import { CourseModule } from '../types/course';
import { CharacterId, CHARACTER_IDS } from './characterLogic';

export const TIMED_CHALLENGE_DURATION_SEC = 60;
export const TIMED_COMBO_TIME_BONUS_SEC = 2;

export interface TimedQuestion {
  id: string;
  direction: 'it-to-pl' | 'pl-to-it';
  promptLabel: string;
  sourcePhrase: string;
  italianAudioText: string;
  options: string[];
  correctIndex: number;
  character: CharacterId;
}

export interface TimedChallengeScoreState {
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  combo: number;
  bestCombo: number;
  earnedXp: number;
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

export function createInitialTimedScore(): TimedChallengeScoreState {
  return {
    answeredCount: 0,
    correctCount: 0,
    wrongCount: 0,
    combo: 0,
    bestCombo: 0,
    earnedXp: 0,
  };
}

export function applyTimedAnswer(
  state: TimedChallengeScoreState,
  isCorrect: boolean
): {
  nextState: TimedChallengeScoreState;
  xpDelta: number;
  timeBonusSec: number;
} {
  if (!isCorrect) {
    return {
      nextState: {
        ...state,
        answeredCount: state.answeredCount + 1,
        wrongCount: state.wrongCount + 1,
        combo: 0,
      },
      xpDelta: 0,
      timeBonusSec: 0,
    };
  }

  const nextCombo = state.combo + 1;
  const comboBonus = Math.min(4, Math.floor((nextCombo - 1) / 2));
  const xpDelta = 3 + comboBonus;
  const timeBonusSec = nextCombo > 0 && nextCombo % 3 === 0 ? TIMED_COMBO_TIME_BONUS_SEC : 0;

  return {
    nextState: {
      answeredCount: state.answeredCount + 1,
      correctCount: state.correctCount + 1,
      wrongCount: state.wrongCount,
      combo: nextCombo,
      bestCombo: Math.max(state.bestCombo, nextCombo),
      earnedXp: state.earnedXp + xpDelta,
    },
    xpDelta,
    timeBonusSec,
  };
}

export function getTimedChallengeRank(correctCount: number): {
  title: string;
  subtitle: string;
} {
  if (correctCount >= 18) {
    return {
      title: 'Mistrz Przyprawy',
      subtitle: 'Błyskawiczny refleks godny najlepszych nawigatorów Arrakis!',
    };
  }
  if (correctCount >= 12) {
    return {
      title: 'Jeździec Piasków',
      subtitle: 'Świetne tempo i pewne wyczucie włoskich zwrotów.',
    };
  }
  if (correctCount >= 6) {
    return {
      title: 'Zwiadowca Wydm',
      subtitle: 'Dobry sprint — jeszcze chwila i pobijesz własny rekord.',
    };
  }
  return {
    title: 'Wędrowiec Oazy',
    subtitle: 'Pierwsze kroki pod presją czasu zaliczone. Spróbuj ponownie!',
  };
}

/**
 * Builds a deterministic, rapid-fire deck of 4-option vocabulary translation cards
 * from the active module (supplemented by other modules if needed) for the 60s challenge.
 */
export function buildTimedChallengeDeck(
  modules: CourseModule[],
  activeModuleId: string,
  seed: number = 1,
  count: number = 30
): TimedQuestion[] {
  const activeMod = modules.find((m) => m.id === activeModuleId) ?? modules[0];
  if (!activeMod) return [];

  const seenIt = new Set<string>();
  const orderedPairs: Array<{ it: string; pl: string }> = [];

  const pushPair = (itRaw: string, plRaw: string) => {
    const it = itRaw.trim();
    const pl = plRaw.trim();
    if (!it || !pl) return;
    const key = it.toLowerCase();
    if (seenIt.has(key)) return;
    seenIt.add(key);
    orderedPairs.push({ it, pl });
  };

  for (const item of activeMod.vocabList) {
    pushPair(item.it, item.pl);
  }
  for (const node of activeMod.nodes) {
    if (!node.exercises) continue;
    for (const ex of node.exercises) {
      if (ex.type === 'match-pairs') {
        for (const pair of ex.pairs) {
          pushPair(pair.it, pair.pl);
        }
      }
    }
  }
  if (orderedPairs.length < 16) {
    for (const mod of modules) {
      if (mod.id === activeMod.id) continue;
      for (const item of mod.vocabList) {
        pushPair(item.it, item.pl);
      }
    }
  }

  if (orderedPairs.length < 4) return [];

  const shuffledSource = shuffleWithSeed(orderedPairs, `${activeMod.id}-timed-${seed}`);
  const deck: TimedQuestion[] = [];

  for (let i = 0; i < count; i += 1) {
    const entry = shuffledSource[i % shuffledSource.length];
    const direction: 'it-to-pl' | 'pl-to-it' = i % 2 === 0 ? 'it-to-pl' : 'pl-to-it';
    const targetAnswer = direction === 'it-to-pl' ? entry.pl : entry.it;
    const sourcePhrase = direction === 'it-to-pl' ? entry.it : entry.pl;

    const distractorCandidates = shuffleWithSeed(
      orderedPairs.filter((p) => {
        const candidate = direction === 'it-to-pl' ? p.pl : p.it;
        return candidate.toLowerCase() !== targetAnswer.toLowerCase();
      }),
      `dist-${seed}-${i}-${entry.it}`
    );

    const uniqueOptions: string[] = [targetAnswer];
    const seenOpt = new Set<string>([targetAnswer.toLowerCase()]);
    for (const cand of distractorCandidates) {
      if (uniqueOptions.length >= 4) break;
      const val = direction === 'it-to-pl' ? cand.pl : cand.it;
      if (!seenOpt.has(val.toLowerCase())) {
        seenOpt.add(val.toLowerCase());
        uniqueOptions.push(val);
      }
    }

    if (uniqueOptions.length < 4) continue;

    const options = shuffleWithSeed(uniqueOptions, `opts-${seed}-${i}`);
    const correctIndex = options.findIndex(
      (opt) => opt.toLowerCase() === targetAnswer.toLowerCase()
    );

    const charIndex = hashSeed(`char-${seed}-${i}-${entry.it}`) % CHARACTER_IDS.length;

    deck.push({
      id: `timed-${seed}-${i}`,
      direction,
      promptLabel:
        direction === 'it-to-pl'
          ? 'Szybkie tłumaczenie na polski'
          : 'Szybkie tłumaczenie na włoski',
      sourcePhrase,
      italianAudioText: entry.it,
      options,
      correctIndex,
      character: CHARACTER_IDS[charIndex],
    });
  }

  return deck;
}
