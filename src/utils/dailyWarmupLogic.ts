import {
  CourseModule,
  Exercise,
  PathNode,
  UserProgress,
} from '../types/course';
import {
  CharacterId,
  pickCharacterForExercise,
} from './characterLogic';
import {
  getTodayIsoDate,
  getYesterdayIsoDate,
} from './courseLogic';

export const DAILY_WARMUP_QUESTION_COUNT = 5;
export const DAILY_WARMUP_XP_REWARD = 25;
export const DAILY_WARMUP_BEAN_REWARD = 10;
export const DAILY_WARMUP_STUDY_SECONDS = 45;

export type WarmupSourceKind = 'mistake' | 'review' | 'listening';

export interface WarmupQuestion {
  id: string;
  exerciseId: string;
  sourceKind: WarmupSourceKind;
  sourceLabel: string;
  character: CharacterId;
  promptLabel: string;
  sourcePhrase: string;
  italianAudioText?: string;
  phoneticHint?: string;
  visualEmoji?: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  hideTextInitially?: boolean;
  dottedUnderline?: boolean;
}

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seedKey: string): T[] {
  const copy = [...items];
  let seed = hashSeed(seedKey);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function uniqueNonEmpty(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of values) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
}

/**
 * Determines whether the once-a-day morning warm-up modal should appear on entry.
 */
export function shouldShowDailyWarmup(params: {
  hasProfile: boolean;
  autostart: boolean;
  isTutorialOpen: boolean;
  forceWarmupParam?: boolean;
  progress: UserProgress;
  todayIso?: string;
}): boolean {
  const {
    hasProfile,
    autostart,
    isTutorialOpen,
    forceWarmupParam = false,
    progress,
    todayIso = getTodayIsoDate(),
  } = params;

  if (!hasProfile || isTutorialOpen) {
    return false;
  }

  if (forceWarmupParam) {
    return true;
  }

  if (autostart) {
    return false;
  }

  if (progress.completedNodeIds.length < 1) {
    return false;
  }

  if (progress.dailyWarmupCompletedDate === todayIso) {
    return false;
  }

  if (progress.dailyWarmupDismissedDate === todayIso) {
    return false;
  }

  return true;
}

interface RawCandidate {
  node: PathNode;
  exercise: Exercise;
  isMistake: boolean;
  isListening: boolean;
}

function buildOptionsForTarget(
  correct: string,
  extraCandidates: string[],
  fallbackPool: string[],
  seedKey: string
): { options: string[]; correctIndex: number } {
  const distractors = uniqueNonEmpty([...extraCandidates, ...fallbackPool]).filter(
    (item) => item.toLowerCase() !== correct.trim().toLowerCase()
  );
  const pickedDistractors = seededShuffle(distractors, `${seedKey}-dist`).slice(0, 3);
  const combined = seededShuffle([correct.trim(), ...pickedDistractors], `${seedKey}-opts`);
  const correctIndex = combined.findIndex(
    (opt) => opt.toLowerCase() === correct.trim().toLowerCase()
  );
  return {
    options: combined,
    correctIndex: Math.max(0, correctIndex),
  };
}

function toWarmupQuestion(
  candidate: RawCandidate,
  sourceKind: WarmupSourceKind,
  vocabPlPool: string[],
  vocabItPool: string[],
  seedKey: string
): WarmupQuestion | null {
  const { exercise } = candidate;
  const sourceLabel =
    sourceKind === 'mistake'
      ? 'Z Twoich błędów'
      : sourceKind === 'listening'
      ? 'Na słuch'
      : 'Powtórka z trasy';

  const character = pickCharacterForExercise(`warmup-${exercise.id}`, exercise.type);

  if (exercise.type === 'multiple-choice') {
    const correctOpt = exercise.options[exercise.correctOptionIndex];
    if (!correctOpt) return null;
    const { options, correctIndex } = buildOptionsForTarget(
      correctOpt,
      exercise.options,
      exercise.italianAudioText &&
        exercise.options.some((o) => o.toLowerCase() === exercise.italianAudioText!.toLowerCase())
        ? vocabItPool
        : vocabPlPool,
      seedKey
    );
    if (options.length < 2) return null;

    const audioMatchesOption = Boolean(
      exercise.italianAudioText &&
        options.some((o) => o.toLowerCase() === exercise.italianAudioText!.toLowerCase())
    );

    return {
      id: `warmup-${exercise.id}`,
      exerciseId: exercise.id,
      sourceKind,
      sourceLabel,
      character,
      promptLabel: exercise.prompt || 'Co to znaczy?',
      sourcePhrase: exercise.sourcePhrase,
      italianAudioText: audioMatchesOption ? undefined : exercise.italianAudioText,
      phoneticHint: audioMatchesOption ? undefined : exercise.phoneticHint,
      visualEmoji: exercise.visualEmoji,
      options,
      correctIndex,
      explanation: exercise.grammarNote || undefined,
      dottedUnderline: !audioMatchesOption,
    };
  }

  if (exercise.type === 'listening-choice') {
    const correctOpt = exercise.options[exercise.correctOptionIndex];
    if (!correctOpt) return null;
    const { options, correctIndex } = buildOptionsForTarget(
      correctOpt,
      exercise.options,
      vocabPlPool,
      seedKey
    );
    if (options.length < 2) return null;
    return {
      id: `warmup-${exercise.id}`,
      exerciseId: exercise.id,
      sourceKind: 'listening',
      sourceLabel: 'Na słuch',
      character,
      promptLabel: exercise.prompt || 'Co słyszysz po włosku?',
      sourcePhrase: exercise.audioPhrase,
      italianAudioText: exercise.audioPhrase,
      phoneticHint: exercise.phoneticHint,
      options,
      correctIndex,
      explanation: exercise.grammarNote || undefined,
      hideTextInitially: true,
      dottedUnderline: false,
    };
  }

  if (exercise.type === 'fill-blank') {
    const correctOpt = exercise.correctAnswer;
    if (!correctOpt) return null;
    const { options, correctIndex } = buildOptionsForTarget(
      correctOpt,
      exercise.options,
      vocabItPool,
      seedKey
    );
    if (options.length < 2) return null;
    const sentenceDisplay = `${exercise.sentenceBefore ? `${exercise.sentenceBefore} ` : ''}___ ${exercise.sentenceAfter}`.trim();
    return {
      id: `warmup-${exercise.id}`,
      exerciseId: exercise.id,
      sourceKind,
      sourceLabel,
      character,
      promptLabel: exercise.translationHint
        ? `Uzupełnij lukę (${exercise.translationHint})`
        : 'Uzupełnij brakujące słowo',
      sourcePhrase: sentenceDisplay,
      italianAudioText: exercise.italianAudioText,
      phoneticHint: exercise.phoneticHint,
      options,
      correctIndex,
      explanation: exercise.grammarNote || undefined,
      dottedUnderline: false,
    };
  }

  if (exercise.type === 'word-bank') {
    const correctOpt = exercise.correctTokens.join(' ').trim();
    if (!correctOpt) return null;
    const pool = exercise.direction === 'pl-to-it' ? vocabItPool : vocabPlPool;
    const { options, correctIndex } = buildOptionsForTarget(correctOpt, [], pool, seedKey);
    if (options.length < 2) return null;
    return {
      id: `warmup-${exercise.id}`,
      exerciseId: exercise.id,
      sourceKind,
      sourceLabel,
      character,
      promptLabel:
        exercise.direction === 'pl-to-it'
          ? 'Wybierz włoskie tłumaczenie'
          : 'Wybierz polskie znaczenie',
      sourcePhrase: exercise.sourceSentence,
      italianAudioText: exercise.italianAudioText,
      phoneticHint: exercise.phoneticHint,
      options,
      correctIndex,
      explanation: exercise.grammarNote || undefined,
      dottedUnderline: exercise.direction === 'it-to-pl',
    };
  }

  if (exercise.type === 'listening-bank') {
    const correctOpt = exercise.translationPl;
    if (!correctOpt) return null;
    const { options, correctIndex } = buildOptionsForTarget(correctOpt, [], vocabPlPool, seedKey);
    if (options.length < 2) return null;
    return {
      id: `warmup-${exercise.id}`,
      exerciseId: exercise.id,
      sourceKind: 'listening',
      sourceLabel: 'Na słuch',
      character,
      promptLabel: 'Posłuchaj i wybierz znaczenie',
      sourcePhrase: exercise.audioSentence,
      italianAudioText: exercise.audioSentence,
      phoneticHint: exercise.phoneticHint,
      options,
      correctIndex,
      explanation: exercise.grammarNote || undefined,
      hideTextInitially: true,
    };
  }

  return null;
}

/**
 * Builds a crisp, deterministic 5-question daily morning warm-up deck:
 * up to 2 recent mistakes + up to 1 listening exercise + review items from completed lessons.
 */
export function buildDailyWarmupDeck(
  modules: CourseModule[],
  progress: UserProgress,
  todayIso: string = getTodayIsoDate(),
  count: number = DAILY_WARMUP_QUESTION_COUNT
): WarmupQuestion[] {
  const completedSet = new Set(progress.completedNodeIds);
  const mistakeSet = new Set(progress.mistakeExerciseIds);

  const completedNodes: PathNode[] = [];
  const fallbackNodes: PathNode[] = [];
  const vocabPlPool: string[] = [];
  const vocabItPool: string[] = [];

  for (const mod of modules) {
    for (const v of mod.vocabList) {
      vocabPlPool.push(v.pl);
      vocabItPool.push(v.it);
    }
    for (const node of mod.nodes) {
      if (!node.exercises || node.exercises.length === 0) continue;
      if (completedSet.has(node.id)) {
        completedNodes.push(node);
      } else if (fallbackNodes.length < 3) {
        fallbackNodes.push(node);
      }
    }
  }

  const activeSourceNodes = completedNodes.length > 0 ? completedNodes : fallbackNodes;
  if (activeSourceNodes.length === 0) return [];

  const allCandidates: RawCandidate[] = [];
  for (const node of activeSourceNodes) {
    for (const ex of node.exercises ?? []) {
      if (
        ex.type !== 'multiple-choice' &&
        ex.type !== 'listening-choice' &&
        ex.type !== 'fill-blank' &&
        ex.type !== 'word-bank' &&
        ex.type !== 'listening-bank'
      ) {
        continue;
      }
      allCandidates.push({
        node,
        exercise: ex,
        isMistake: mistakeSet.has(ex.id),
        isListening: ex.type === 'listening-choice' || ex.type === 'listening-bank',
      });
    }
  }

  if (allCandidates.length === 0) return [];

  const selected: WarmupQuestion[] = [];
  const usedPhraseKeys = new Set<string>();
  const usedExerciseIds = new Set<string>();

  const tryAdd = (cand: RawCandidate, kind: WarmupSourceKind) => {
    if (selected.length >= count || usedExerciseIds.has(cand.exercise.id)) return;
    const q = toWarmupQuestion(
      cand,
      kind,
      vocabPlPool,
      vocabItPool,
      `${todayIso}-${cand.exercise.id}`
    );
    if (!q) return;
    const phraseKey = q.sourcePhrase.trim().toLowerCase();
    if (usedPhraseKeys.has(phraseKey)) return;
    usedExerciseIds.add(cand.exercise.id);
    usedPhraseKeys.add(phraseKey);
    selected.push(q);
  };

  // 1. Up to 2 recent mistakes
  const mistakeCandidates = seededShuffle(
    allCandidates.filter((c) => c.isMistake),
    `${todayIso}-mistakes`
  );
  for (const c of mistakeCandidates) {
    if (selected.filter((s) => s.sourceKind === 'mistake').length >= 2) break;
    tryAdd(c, 'mistake');
  }

  // 2. Up to 1 listening prompt
  const listeningCandidates = seededShuffle(
    allCandidates.filter((c) => c.isListening && !usedExerciseIds.has(c.exercise.id)),
    `${todayIso}-listening`
  );
  if (listeningCandidates.length > 0 && selected.length < count) {
    tryAdd(listeningCandidates[0], 'listening');
  }

  // 3. Fill remaining slots with varied review questions from completed lessons
  const reviewCandidates = seededShuffle(
    allCandidates.filter((c) => !usedExerciseIds.has(c.exercise.id)),
    `${todayIso}-review`
  );
  for (const c of reviewCandidates) {
    if (selected.length >= count) break;
    tryAdd(c, c.isListening ? 'listening' : 'review');
  }

  return seededShuffle(selected, `${todayIso}-order`);
}

/**
 * Applies zero-penalty daily warm-up rewards: +25 XP (also feeds Season Pass & daily goal),
 * +10 Coffee Beans, streak upkeep, and study time credit.
 */
export function applyDailyWarmupCompletion(
  progress: UserProgress,
  todayIso: string = getTodayIsoDate(),
  now: Date = new Date()
): UserProgress {
  const alreadyClaimedToday = progress.dailyWarmupCompletedDate === todayIso;
  if (alreadyClaimedToday) {
    return progress;
  }

  const yesterdayIso = getYesterdayIsoDate(now);
  let nextStreak = progress.streak;
  if (progress.lastLessonDate === todayIso) {
    nextStreak = Math.max(1, progress.streak);
  } else if (progress.lastLessonDate === yesterdayIso) {
    nextStreak = Math.max(1, progress.streak) + 1;
  } else {
    nextStreak = 1;
  }

  return {
    ...progress,
    xp: progress.xp + DAILY_WARMUP_XP_REWARD,
    dailyXp: progress.dailyXp + DAILY_WARMUP_XP_REWARD,
    coffeeBeans: (progress.coffeeBeans ?? 0) + DAILY_WARMUP_BEAN_REWARD,
    streak: nextStreak,
    lastLessonDate: todayIso,
    dailyStudySeconds: progress.dailyStudySeconds + DAILY_WARMUP_STUDY_SECONDS,
    dailyWarmupCompletedDate: todayIso,
  };
}

/**
 * Marks today's morning warm-up as skipped so it won't pop up again until tomorrow.
 */
export function dismissDailyWarmupForToday(
  progress: UserProgress,
  todayIso: string = getTodayIsoDate()
): UserProgress {
  return {
    ...progress,
    dailyWarmupDismissedDate: todayIso,
  };
}
