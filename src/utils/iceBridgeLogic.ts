import { SECTION_VOCAB_BANKS, ScaffoldVocabItem } from '../data/sectionVocabBanks';
import { CharacterId } from './characterLogic';

export const ICE_BRIDGE_MAX_CRACKS = 3;

export interface IceBridgeQuestion {
  id: string;
  direction: 'it-to-pl' | 'pl-to-it';
  promptText: string;
  italianPhrase: string;
  polishPhrase: string;
  phoneticHint?: string;
  options: string[];
  correctIndex: number;
}

export interface IceBridgeLevel {
  id: string;
  number: number;
  moduleId: string;
  titlePl: string;
  themePl: string;
  companion: CharacterId;
  xpReward: number;
  planksCount: number;
  questions: IceBridgeQuestion[];
}

export type IceBridgePhase = 'playing' | 'victory' | 'gameover';

export type IceBridgePlankStatus = 'empty' | 'built' | 'cracked';

export interface IceBridgeAnswerFeedback {
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  italianPhrase: string;
  polishPhrase: string;
  phoneticHint?: string;
}

export interface IceBridgeState {
  phase: IceBridgePhase;
  currentIndex: number;
  /** Number of planks successfully placed across the lake (equals player's position). */
  planksBuilt: number;
  /** Number of ice cracks suffered so far (game over at ICE_BRIDGE_MAX_CRACKS). */
  cracks: number;
  /** Visual state of each crossing slot (length === total planks). */
  slotStates: IceBridgePlankStatus[];
  /** Number of questions answered correctly on the very first attempt. */
  correctAnswers: number;
  /** Number of mistakes made across the entire run. */
  mistakes: number;
  /** Active consecutive correct streak. */
  streak: number;
  /** Best streak reached during the run. */
  bestStreak: number;
  /** Non-null while showing feedback for the current question before advancing. */
  feedback: IceBridgeAnswerFeedback | null;
  /** Unique numeric seed bumped when a slot cracks so SVG fractures look distinct. */
  crackSeed: number;
}

interface LevelBlueprint {
  id: string;
  number: number;
  moduleId: string;
  sectionKeys: string[];
  titlePl: string;
  themePl: string;
  companion: CharacterId;
  planksCount: number;
  xpReward: number;
}

const LEVEL_BLUEPRINTS: readonly LevelBlueprint[] = [
  {
    id: 'bridge-1',
    number: 1,
    moduleId: 'mod-1',
    sectionKeys: ['mod-1-s2', 'mod-1-s3'],
    titlePl: 'Zamarznięta Zatoka Powitań',
    themePl: 'Powitania, zwroty i pochodzenie',
    companion: 'bram',
    planksCount: 6,
    xpReward: 18,
  },
  {
    id: 'bridge-2',
    number: 2,
    moduleId: 'mod-2',
    sectionKeys: ['mod-2-s1', 'mod-2-s3'],
    titlePl: 'Kładka na Targu Zimowym',
    themePl: 'Miasto, miejsca i zakupy',
    companion: 'orso',
    planksCount: 6,
    xpReward: 18,
  },
  {
    id: 'bridge-3',
    number: 3,
    moduleId: 'mod-3',
    sectionKeys: ['mod-3-s1', 'mod-3-s2'],
    titlePl: 'Lodowy Most Godzin',
    themePl: 'Liczby, godziny i czas',
    companion: 'chiara',
    planksCount: 6,
    xpReward: 20,
  },
  {
    id: 'bridge-4',
    number: 4,
    moduleId: 'mod-4',
    sectionKeys: ['mod-4-s1', 'mod-4-s4'],
    titlePl: 'Przeprawa Podróżników',
    themePl: 'Restauracja, pogoda i podróże',
    companion: 'marco',
    planksCount: 7,
    xpReward: 22,
  },
  {
    id: 'bridge-5',
    number: 5,
    moduleId: 'mod-5',
    sectionKeys: ['mod-5-s1', 'mod-5-s3'],
    titlePl: 'Mostek Codziennych Spraw',
    themePl: 'Zakupy, dom i zdrowie',
    companion: 'panda',
    planksCount: 7,
    xpReward: 22,
  },
  {
    id: 'bridge-6',
    number: 6,
    moduleId: 'mod-6',
    sectionKeys: ['mod-6-s1', 'mod-6-s4'],
    titlePl: 'Szlak Wspomnień na Lodzie',
    themePl: 'Przeszłość i plany A2',
    companion: 'nonna',
    planksCount: 7,
    xpReward: 24,
  },
  {
    id: 'bridge-7',
    number: 7,
    moduleId: 'mod-7',
    sectionKeys: ['mod-7-s1', 'mod-7-s2'],
    titlePl: 'Przejście Górskiego Domu',
    themePl: 'Mieszkanie i obowiązki',
    companion: 'luca',
    planksCount: 7,
    xpReward: 24,
  },
  {
    id: 'bridge-8',
    number: 8,
    moduleId: 'mod-8',
    sectionKeys: ['mod-8-s1', 'mod-8-s3'],
    titlePl: 'Ratunkowa Kładka Alpejska',
    themePl: 'Pomoc, apteka i podróż',
    companion: 'stilgar',
    planksCount: 7,
    xpReward: 26,
  },
  {
    id: 'bridge-9',
    number: 9,
    moduleId: 'mod-9',
    sectionKeys: ['mod-9-s1', 'mod-9-s2'],
    titlePl: 'Most Biura i Mediów',
    themePl: 'Praca, kariera i wiadomości',
    companion: 'valeria',
    planksCount: 8,
    xpReward: 26,
  },
  {
    id: 'bridge-10',
    number: 10,
    moduleId: 'mod-10',
    sectionKeys: ['mod-10-s1', 'mod-10-s3'],
    titlePl: 'Przeprawa Kultury i Relacji',
    themePl: 'Opinie, kultura i relacje B1',
    companion: 'sofia',
    planksCount: 8,
    xpReward: 28,
  },
  {
    id: 'bridge-11',
    number: 11,
    moduleId: 'mod-11',
    sectionKeys: ['mod-11-s1', 'mod-11-s3'],
    titlePl: 'Lodowa Gra Idiomów',
    themePl: 'Warunki i idiomy B2',
    companion: 'gatto',
    planksCount: 8,
    xpReward: 30,
  },
  {
    id: 'bridge-12',
    number: 12,
    moduleId: 'mod-12',
    sectionKeys: ['mod-12-s1', 'mod-12-s3'],
    titlePl: 'Wielka Przeprawa Mistrzów',
    themePl: 'Żywy włoski na co dzień',
    companion: 'fennec',
    planksCount: 8,
    xpReward: 32,
  },
];

function deterministicHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicShuffle<T>(items: readonly T[], seed: string): T[] {
  const arr = [...items];
  let s = deterministicHash(seed) || 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function normalizeLabel(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function gatherBankPool(sectionKeys: readonly string[]): ScaffoldVocabItem[] {
  const seen = new Set<string>();
  const out: ScaffoldVocabItem[] = [];
  for (const key of sectionKeys) {
    const items = SECTION_VOCAB_BANKS[key] ?? [];
    for (const item of items) {
      const k = `${normalizeLabel(item.it)}|${normalizeLabel(item.pl)}`;
      if (!seen.has(k) && item.it.trim() && item.pl.trim()) {
        seen.add(k);
        out.push(item);
      }
    }
  }
  return out;
}

function buildQuestionsForBlueprint(bp: LevelBlueprint): IceBridgeQuestion[] {
  const pool = gatherBankPool(bp.sectionKeys);
  const shuffledPool = deterministicShuffle(pool, bp.id);
  const fallbackPool = gatherBankPool(Object.keys(SECTION_VOCAB_BANKS).slice(0, 12));
  const combinedDistractors = [...pool, ...fallbackPool];

  const questions: IceBridgeQuestion[] = [];
  const totalNeeded = Math.min(bp.planksCount + 3, shuffledPool.length);

  for (let i = 0; i < totalNeeded; i += 1) {
    const entry = shuffledPool[i];
    const direction: 'it-to-pl' | 'pl-to-it' = i % 2 === 0 ? 'it-to-pl' : 'pl-to-it';
    const correctLabel = direction === 'it-to-pl' ? entry.pl : entry.it;
    const promptText = direction === 'it-to-pl' ? entry.it : entry.pl;

    const usedLabels = new Set<string>([normalizeLabel(correctLabel)]);
    const distractorCandidates = deterministicShuffle(
      combinedDistractors.filter((cand) => {
        const label = direction === 'it-to-pl' ? cand.pl : cand.it;
        return label.trim().length > 0 && !usedLabels.has(normalizeLabel(label));
      }),
      `${bp.id}-d-${i}`
    );

    const distractors: string[] = [];
    for (const cand of distractorCandidates) {
      if (distractors.length >= 3) break;
      const label = direction === 'it-to-pl' ? cand.pl : cand.it;
      const norm = normalizeLabel(label);
      if (!usedLabels.has(norm)) {
        usedLabels.add(norm);
        distractors.push(label);
      }
    }

    const orderedOptions = deterministicShuffle(
      [correctLabel, ...distractors],
      `${bp.id}-opt-${i}`
    );
    const correctIndex = orderedOptions.findIndex(
      (opt) => normalizeLabel(opt) === normalizeLabel(correctLabel)
    );

    questions.push({
      id: `${bp.id}-q${i + 1}`,
      direction,
      promptText,
      italianPhrase: entry.it,
      polishPhrase: entry.pl,
      phoneticHint: entry.phonetic,
      options: orderedOptions,
      correctIndex: Math.max(0, correctIndex),
    });
  }

  return questions;
}

export const ICE_BRIDGE_LEVELS: IceBridgeLevel[] = LEVEL_BLUEPRINTS.map((bp) => ({
  id: bp.id,
  number: bp.number,
  moduleId: bp.moduleId,
  titlePl: bp.titlePl,
  themePl: bp.themePl,
  companion: bp.companion,
  xpReward: bp.xpReward,
  planksCount: bp.planksCount,
  questions: buildQuestionsForBlueprint(bp),
}));

export function createIceBridgeState(level: IceBridgeLevel): IceBridgeState {
  return {
    phase: 'playing',
    currentIndex: 0,
    planksBuilt: 0,
    cracks: 0,
    slotStates: Array.from({ length: level.planksCount }, () => 'empty'),
    correctAnswers: 0,
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
    feedback: null,
    crackSeed: 1,
  };
}

export function getActiveIceBridgeQuestion(
  level: IceBridgeLevel,
  state: IceBridgeState
): IceBridgeQuestion {
  const idx = Math.max(0, state.currentIndex) % level.questions.length;
  return level.questions[idx];
}

export function answerIceBridge(
  level: IceBridgeLevel,
  state: IceBridgeState,
  selectedIndex: number
): IceBridgeState {
  if (state.phase !== 'playing' || state.feedback !== null) {
    return state;
  }

  const question = getActiveIceBridgeQuestion(level, state);
  const isCorrect = selectedIndex === question.correctIndex;
  const nextSlots = [...state.slotStates];
  const targetSlot = Math.min(state.planksBuilt, level.planksCount - 1);

  const feedback: IceBridgeAnswerFeedback = {
    selectedIndex,
    correctIndex: question.correctIndex,
    isCorrect,
    italianPhrase: question.italianPhrase,
    polishPhrase: question.polishPhrase,
    phoneticHint: question.phoneticHint,
  };

  if (isCorrect) {
    nextSlots[targetSlot] = 'built';
    const nextStreak = state.streak + 1;
    return {
      ...state,
      planksBuilt: state.planksBuilt + 1,
      slotStates: nextSlots,
      correctAnswers: state.correctAnswers + 1,
      streak: nextStreak,
      bestStreak: Math.max(state.bestStreak, nextStreak),
      feedback,
    };
  }

  // Wrong answer cracks the ice on the next open slot (until repaired or lake gives way!)
  if (nextSlots[targetSlot] !== 'built') {
    nextSlots[targetSlot] = 'cracked';
  }
  return {
    ...state,
    cracks: state.cracks + 1,
    mistakes: state.mistakes + 1,
    streak: 0,
    slotStates: nextSlots,
    feedback,
    crackSeed: state.crackSeed + 1,
  };
}

export function advanceIceBridge(
  level: IceBridgeLevel,
  state: IceBridgeState
): IceBridgeState {
  if (state.phase !== 'playing' || state.feedback === null) {
    return state;
  }

  if (state.planksBuilt >= level.planksCount) {
    return {
      ...state,
      phase: 'victory',
      feedback: null,
    };
  }

  if (state.cracks >= ICE_BRIDGE_MAX_CRACKS) {
    return {
      ...state,
      phase: 'gameover',
      feedback: null,
    };
  }

  return {
    ...state,
    currentIndex: (state.currentIndex + 1) % level.questions.length,
    feedback: null,
  };
}

export function calculateIceBridgeXp(
  level: IceBridgeLevel,
  state: IceBridgeState,
  alreadyCompleted: boolean
): number {
  if (state.phase !== 'victory') return 0;
  if (alreadyCompleted) {
    return Math.max(6, Math.round(level.xpReward * 0.45));
  }
  const perfectBonus = state.cracks === 0 ? 6 : state.cracks === 1 ? 3 : 0;
  const streakBonus = state.bestStreak >= 4 ? 3 : 0;
  return level.xpReward + perfectBonus + streakBonus;
}
