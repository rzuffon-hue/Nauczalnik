import {
  CourseModule,
  DailyQuestItem,
  Exercise,
  FillBlankExercise,
  LeagueInfo,
  LeagueTier,
  LearnedVocabItem,
  ListeningBankExercise,
  MatchPairItem,
  MatchPairsExercise,
  MultipleChoiceExercise,
  NodeStatus,
  PathNode,
  SrsRating,
  TypeAnswerExercise,
  UserProgress,
  VocabEntry,
  VocabSrsState,
  WordBankExercise,
} from '../types/course';

export const STORAGE_KEY = 'ciaolingo_progress_v2';
export const ENGLISH_STORAGE_KEY = 'ciaolingo_progress_en_v1';

export function getProgressStorageKey(courseId: 'it' | 'en' = 'it'): string {
  return courseId === 'en' ? ENGLISH_STORAGE_KEY : STORAGE_KEY;
}
export const HEART_REGEN_MS = 10 * 60 * 1000; // 10 minutes per heart
export const LEGENDARY_MAX_MISTAKES = 3;

export const LEAGUE_TIERS: LeagueTier[] = [
  { name: 'Brązowa Liga', minXp: 0 },
  { name: 'Srebrna Liga', minXp: 120 },
  { name: 'Złota Liga', minXp: 280 },
  { name: 'Szmaragdowa Liga', minXp: 500 },
  { name: 'Rubinowa Liga', minXp: 850 },
];

export function getTodayIsoDate(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayIsoDate(now: Date = new Date()): string {
  const prev = new Date(now);
  prev.setDate(prev.getDate() - 1);
  return getTodayIsoDate(prev);
}

export function createInitialProgress(courseId: 'it' | 'en' = 'it'): UserProgress {
  return {
    xp: 0,
    dailyXp: 0,
    dailyGoal: 50,
    streak: 0,
    lastLessonDate: null,
    hearts: 5,
    maxHearts: 5,
    lastHeartRegenAt: null,
    completedNodeIds: [],
    legendaryNodeIds: [],
    claimedChestIds: [],
    nodeBestAccuracy: {},
    mistakeExerciseIds: [],
    vocabSrs: {},
    activeModuleId: courseId === 'en' ? 'en-mod-1' : 'mod-1',
    theme: 'winter',
    soundEnabled: true,
    voicePreset: 'standard',
    voiceURI: null,
    questsDate: null,
    dailyLessonsCompleted: 0,
    dailyStudySeconds: 0,
    dailyPerfectLessons: 0,
    claimedDailyQuestIds: [],
    completedWordSearchIds: [],
    completedCrosswordIds: [],
    completedWordleIds: [],
    completedBlitzIds: [],
    completedArticlesIds: [],
    completedIceBridgeIds: [],
    completedWordtrisTargetIds: [],
    completedWordtrisFreeIds: [],
    wordleDailySolvedDate: null,
    dailyRefreshDate: null,
    dailyRefreshCompletedIds: [],
    dailyRefreshBonusClaimedDate: null,
    dailyWarmupCompletedDate: null,
    dailyWarmupDismissedDate: null,
  };
}

export function syncDailyQuestsDate(
  progress: UserProgress,
  now: Date = new Date()
): UserProgress {
  const today = getTodayIsoDate(now);
  if (progress.questsDate === today) {
    return progress;
  }
  return {
    ...progress,
    questsDate: today,
    dailyLessonsCompleted: 0,
    dailyStudySeconds: 0,
    dailyPerfectLessons: 0,
    claimedDailyQuestIds: [],
  };
}

export function loadProgress(courseId: 'it' | 'en' = 'it'): UserProgress {
  if (typeof window === 'undefined') {
    return createInitialProgress(courseId);
  }
  try {
    const raw = window.localStorage.getItem(getProgressStorageKey(courseId));
    if (!raw) return createInitialProgress(courseId);
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const defaults = createInitialProgress(courseId);
    const hydrated: UserProgress = {
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? parsed.xp : defaults.xp,
      dailyXp: typeof parsed.dailyXp === 'number' && parsed.dailyXp >= 0 ? parsed.dailyXp : defaults.dailyXp,
      dailyGoal:
        typeof parsed.dailyGoal === 'number' && parsed.dailyGoal >= 10
          ? parsed.dailyGoal
          : defaults.dailyGoal,
      streak: typeof parsed.streak === 'number' && parsed.streak >= 0 ? parsed.streak : defaults.streak,
      lastLessonDate:
        typeof parsed.lastLessonDate === 'string' || parsed.lastLessonDate === null
          ? parsed.lastLessonDate
          : defaults.lastLessonDate,
      hearts:
        typeof parsed.hearts === 'number'
          ? Math.max(0, Math.min(defaults.maxHearts, parsed.hearts))
          : defaults.hearts,
      maxHearts: defaults.maxHearts,
      lastHeartRegenAt:
        typeof parsed.lastHeartRegenAt === 'number' || parsed.lastHeartRegenAt === null
          ? parsed.lastHeartRegenAt
          : defaults.lastHeartRegenAt,
      completedNodeIds: Array.isArray(parsed.completedNodeIds)
        ? parsed.completedNodeIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedNodeIds,
      legendaryNodeIds: Array.isArray(parsed.legendaryNodeIds)
        ? parsed.legendaryNodeIds.filter((id): id is string => typeof id === 'string')
        : defaults.legendaryNodeIds,
      claimedChestIds: Array.isArray(parsed.claimedChestIds)
        ? parsed.claimedChestIds.filter((id): id is string => typeof id === 'string')
        : defaults.claimedChestIds,
      nodeBestAccuracy:
        parsed.nodeBestAccuracy && typeof parsed.nodeBestAccuracy === 'object'
          ? parsed.nodeBestAccuracy
          : defaults.nodeBestAccuracy,
      mistakeExerciseIds: Array.isArray(parsed.mistakeExerciseIds)
        ? parsed.mistakeExerciseIds.filter((id): id is string => typeof id === 'string')
        : defaults.mistakeExerciseIds,
      vocabSrs:
        parsed.vocabSrs && typeof parsed.vocabSrs === 'object' && !Array.isArray(parsed.vocabSrs)
          ? (parsed.vocabSrs as Record<string, VocabSrsState>)
          : defaults.vocabSrs,
      activeModuleId:
        typeof parsed.activeModuleId === 'string' ? parsed.activeModuleId : defaults.activeModuleId,
      theme:
        parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'duo'
          ? parsed.theme
          : 'winter',
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : defaults.soundEnabled,
      voicePreset:
        parsed.voicePreset === 'young' ||
        parsed.voicePreset === 'male' ||
        parsed.voicePreset === 'calm'
          ? parsed.voicePreset
          : 'standard',
      voiceURI:
        typeof parsed.voiceURI === 'string' && parsed.voiceURI.trim().length > 0
          ? parsed.voiceURI
          : null,
      questsDate:
        typeof parsed.questsDate === 'string' || parsed.questsDate === null
          ? parsed.questsDate
          : defaults.questsDate,
      dailyLessonsCompleted:
        typeof parsed.dailyLessonsCompleted === 'number' && parsed.dailyLessonsCompleted >= 0
          ? parsed.dailyLessonsCompleted
          : defaults.dailyLessonsCompleted,
      dailyStudySeconds:
        typeof parsed.dailyStudySeconds === 'number' && parsed.dailyStudySeconds >= 0
          ? parsed.dailyStudySeconds
          : defaults.dailyStudySeconds,
      dailyPerfectLessons:
        typeof parsed.dailyPerfectLessons === 'number' && parsed.dailyPerfectLessons >= 0
          ? parsed.dailyPerfectLessons
          : defaults.dailyPerfectLessons,
      claimedDailyQuestIds: Array.isArray(parsed.claimedDailyQuestIds)
        ? parsed.claimedDailyQuestIds.filter((id): id is string => typeof id === 'string')
        : defaults.claimedDailyQuestIds,
      completedWordSearchIds: Array.isArray(parsed.completedWordSearchIds)
        ? parsed.completedWordSearchIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedWordSearchIds,
      completedCrosswordIds: Array.isArray(parsed.completedCrosswordIds)
        ? parsed.completedCrosswordIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedCrosswordIds,
      completedWordleIds: Array.isArray(parsed.completedWordleIds)
        ? parsed.completedWordleIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedWordleIds,
      completedBlitzIds: Array.isArray(parsed.completedBlitzIds)
        ? parsed.completedBlitzIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedBlitzIds,
      completedArticlesIds: Array.isArray(parsed.completedArticlesIds)
        ? parsed.completedArticlesIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedArticlesIds,
      completedIceBridgeIds: Array.isArray(parsed.completedIceBridgeIds)
        ? parsed.completedIceBridgeIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedIceBridgeIds,
      completedWordtrisTargetIds: Array.isArray(parsed.completedWordtrisTargetIds)
        ? parsed.completedWordtrisTargetIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedWordtrisTargetIds,
      completedWordtrisFreeIds: Array.isArray(parsed.completedWordtrisFreeIds)
        ? parsed.completedWordtrisFreeIds.filter((id): id is string => typeof id === 'string')
        : defaults.completedWordtrisFreeIds,
      wordleDailySolvedDate:
        typeof parsed.wordleDailySolvedDate === 'string' || parsed.wordleDailySolvedDate === null
          ? parsed.wordleDailySolvedDate
          : defaults.wordleDailySolvedDate,
      dailyRefreshDate:
        typeof parsed.dailyRefreshDate === 'string' || parsed.dailyRefreshDate === null
          ? parsed.dailyRefreshDate
          : defaults.dailyRefreshDate,
      dailyRefreshCompletedIds: Array.isArray(parsed.dailyRefreshCompletedIds)
        ? parsed.dailyRefreshCompletedIds.filter((id): id is string => typeof id === 'string')
        : defaults.dailyRefreshCompletedIds,
      dailyRefreshBonusClaimedDate:
        typeof parsed.dailyRefreshBonusClaimedDate === 'string' ||
        parsed.dailyRefreshBonusClaimedDate === null
          ? parsed.dailyRefreshBonusClaimedDate
          : defaults.dailyRefreshBonusClaimedDate,
      dailyWarmupCompletedDate:
        typeof parsed.dailyWarmupCompletedDate === 'string' ||
        parsed.dailyWarmupCompletedDate === null
          ? parsed.dailyWarmupCompletedDate
          : null,
      dailyWarmupDismissedDate:
        typeof parsed.dailyWarmupDismissedDate === 'string' ||
        parsed.dailyWarmupDismissedDate === null
          ? parsed.dailyWarmupDismissedDate
          : null,
      coffeeBeans:
        typeof parsed.coffeeBeans === 'number' && parsed.coffeeBeans >= 0
          ? Math.floor(parsed.coffeeBeans)
          : 0,
      goldPassUnlocked: Boolean(parsed.goldPassUnlocked),
      claimedSeasonFreeTiers: Array.isArray(parsed.claimedSeasonFreeTiers)
        ? parsed.claimedSeasonFreeTiers.filter((n): n is number => typeof n === 'number')
        : [],
      claimedSeasonGoldTiers: Array.isArray(parsed.claimedSeasonGoldTiers)
        ? parsed.claimedSeasonGoldTiers.filter((n): n is number => typeof n === 'number')
        : [],
      streakShields:
        typeof parsed.streakShields === 'number' && parsed.streakShields >= 0
          ? Math.floor(parsed.streakShields)
          : 0,
      ownedCafeItemIds: Array.isArray(parsed.ownedCafeItemIds)
        ? parsed.ownedCafeItemIds.filter((id): id is string => typeof id === 'string')
        : [],
      activeCafeItemIds: Array.isArray(parsed.activeCafeItemIds)
        ? parsed.activeCafeItemIds.filter((id): id is string => typeof id === 'string')
        : [],
      ownedPathSkins: Array.isArray(parsed.ownedPathSkins)
        ? parsed.ownedPathSkins.filter(
            (s): s is 'classic' | 'amber' | 'crystal' | 'gold' =>
              s === 'classic' || s === 'amber' || s === 'crystal' || s === 'gold'
          )
        : ['classic'],
      activePathSkin:
        parsed.activePathSkin === 'amber' ||
        parsed.activePathSkin === 'crystal' ||
        parsed.activePathSkin === 'gold'
          ? parsed.activePathSkin
          : 'classic',
      ownedTitles: Array.isArray(parsed.ownedTitles)
        ? parsed.ownedTitles.filter((t): t is string => typeof t === 'string')
        : [],
      activeTitle: typeof parsed.activeTitle === 'string' ? parsed.activeTitle : null,
      unlockedPostcardIds: Array.isArray(parsed.unlockedPostcardIds)
        ? parsed.unlockedPostcardIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
    return syncDailyQuestsDate(applyHeartRegeneration(hydrated));
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress, courseId: 'it' | 'en' = 'it'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getProgressStorageKey(courseId), JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private browsing failures gracefully
  }
}

export function normalizeToken(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function normalizeItalianSpeech(value: string): string {
  return value
    .toLowerCase()
    .replace(/[àáâä]/g, 'a')
    .replace(/[èéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[òóôö]/g, 'o')
    .replace(/[ùúûü]/g, 'u')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SpokenEvaluation {
  isCorrect: boolean;
  matchedWordIndices: number[];
  bestTranscript: string;
  scorePercent: number;
}

export function evaluateSpokenPhrase(
  expectedSentence: string,
  candidateTranscripts: string[]
): SpokenEvaluation {
  const displayWords = expectedSentence.trim().split(/\s+/).filter(Boolean);
  if (displayWords.length === 0) {
    return {
      isCorrect: false,
      matchedWordIndices: [],
      bestTranscript: candidateTranscripts[0] ?? '',
      scorePercent: 0,
    };
  }

  let bestResult: SpokenEvaluation = {
    isCorrect: false,
    matchedWordIndices: [],
    bestTranscript: candidateTranscripts[0] ?? '',
    scorePercent: 0,
  };

  for (const rawCandidate of candidateTranscripts) {
    const cleanCandidate = normalizeItalianSpeech(rawCandidate);
    if (!cleanCandidate) continue;
    const spokenTokens = cleanCandidate.split(' ').filter(Boolean);

    // Track consumed spoken positions so duplicate words match properly
    const usedSpoken = new Set<number>();
    const matchedIndices: number[] = [];

    displayWords.forEach((word, wordIdx) => {
      const normalizedWordParts = normalizeItalianSpeech(word).split(' ').filter(Boolean);
      if (normalizedWordParts.length === 0) return;

      // Single normalized token or apostrophe pair (e.g. "l'acqua" -> ["l", "acqua"])
      const allPartsFound = normalizedWordParts.every((part) => {
        const foundIdx = spokenTokens.findIndex(
          (tok, tIdx) => !usedSpoken.has(tIdx) && tok === part
        );
        if (foundIdx !== -1) {
          usedSpoken.add(foundIdx);
          return true;
        }
        return false;
      });

      if (allPartsFound) {
        matchedIndices.push(wordIdx);
      }
    });

    const ratio = matchedIndices.length / displayWords.length;
    const scorePercent = Math.round(ratio * 100);
    const isCorrect = ratio >= 0.75;

    if (
      matchedIndices.length > bestResult.matchedWordIndices.length ||
      (matchedIndices.length === bestResult.matchedWordIndices.length &&
        scorePercent > bestResult.scorePercent)
    ) {
      bestResult = {
        isCorrect,
        matchedWordIndices: matchedIndices,
        bestTranscript: rawCandidate.trim(),
        scorePercent,
      };
    }
  }

  return bestResult;
}

export function normalizeTypedAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:¿¡"«»()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripAccentsForCompare(value: string): string {
  return value
    .replace(/[àáâäą]/g, 'a')
    .replace(/[ć]/g, 'c')
    .replace(/[èéêëę]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[ł]/g, 'l')
    .replace(/[ń]/g, 'n')
    .replace(/[òóôö]/g, 'o')
    .replace(/[ś]/g, 's')
    .replace(/[ùúûü]/g, 'u')
    .replace(/[źż]/g, 'z')
    .replace(/['’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

export interface TypedAnswerEvaluation {
  isCorrect: boolean;
  exactAccentMatch: boolean;
  hasMinorTypo: boolean;
  matchedTarget: string;
}

export function evaluateTypedAnswer(
  expected: string,
  acceptedVariants: string[] | undefined,
  userInput: string
): TypedAnswerEvaluation {
  const normInput = normalizeTypedAnswer(userInput);
  if (!normInput) {
    return {
      isCorrect: false,
      exactAccentMatch: false,
      hasMinorTypo: false,
      matchedTarget: expected,
    };
  }

  const candidates = [expected, ...(acceptedVariants ?? [])].filter(
    (c) => c.trim().length > 0
  );

  for (const candidate of candidates) {
    if (normInput === normalizeTypedAnswer(candidate)) {
      return {
        isCorrect: true,
        exactAccentMatch: true,
        hasMinorTypo: false,
        matchedTarget: candidate,
      };
    }
  }

  const foldedInput = stripAccentsForCompare(normInput);
  for (const candidate of candidates) {
    const foldedCand = stripAccentsForCompare(normalizeTypedAnswer(candidate));
    if (foldedInput === foldedCand) {
      return {
        isCorrect: true,
        exactAccentMatch: false,
        hasMinorTypo: false,
        matchedTarget: candidate,
      };
    }
  }

  // Minor typo tolerance (1 edit for >=5 chars, up to 2 edits for longer sentences >= 16 chars)
  for (const candidate of candidates) {
    const foldedCand = stripAccentsForCompare(normalizeTypedAnswer(candidate));
    const maxEdits = foldedCand.length >= 16 ? 2 : foldedCand.length >= 5 ? 1 : 0;
    if (maxEdits > 0 && levenshteinDistance(foldedInput, foldedCand) <= maxEdits) {
      return {
        isCorrect: true,
        exactAccentMatch: false,
        hasMinorTypo: true,
        matchedTarget: candidate,
      };
    }
  }

  return {
    isCorrect: false,
    exactAccentMatch: false,
    hasMinorTypo: false,
    matchedTarget: expected,
  };
}

export function convertWordBankToTypeAnswer(ex: WordBankExercise): TypeAnswerExercise {
  const tokenSentence = ex.correctTokens.join(' ');
  const correctAnswer =
    ex.direction === 'pl-to-it' && ex.italianAudioText
      ? ex.italianAudioText
      : tokenSentence;
  const acceptedAnswers =
    correctAnswer !== tokenSentence ? [tokenSentence] : undefined;

  return {
    id: ex.id,
    type: 'type-answer',
    direction: ex.direction,
    prompt:
      ex.direction === 'pl-to-it'
        ? 'Wpisz to zdanie po włosku:'
        : 'Wpisz to zdanie po polsku:',
    sourceSentence: ex.sourceSentence,
    correctAnswer,
    ...(acceptedAnswers ? { acceptedAnswers } : {}),
    grammarTopic: ex.grammarTopic,
    grammarNote: ex.grammarNote,
    italianAudioText: ex.italianAudioText,
    phoneticHint: ex.phoneticHint,
  };
}

export function checkExerciseAnswer(
  exercise: Exercise,
  submission: {
    selectedTokens?: string[];
    selectedOptionIndex?: number | null;
    selectedFillOption?: string | null;
    matchedPairIds?: string[];
    spokenTranscripts?: string[];
    typedAnswer?: string;
  }
): { isCorrect: boolean; correctAnswerDisplay: string } {
  if (exercise.type === 'word-bank' || exercise.type === 'listening-bank') {
    const userSentence = (submission.selectedTokens ?? []).join(' ');
    const expectedSentence = exercise.correctTokens.join(' ');
    return {
      isCorrect: normalizeToken(userSentence) === normalizeToken(expectedSentence),
      correctAnswerDisplay: expectedSentence,
    };
  }

  if (exercise.type === 'type-answer') {
    const evalResult = evaluateTypedAnswer(
      exercise.correctAnswer,
      exercise.acceptedAnswers,
      submission.typedAnswer ?? ''
    );
    return {
      isCorrect: evalResult.isCorrect,
      correctAnswerDisplay: exercise.correctAnswer,
    };
  }

  if (exercise.type === 'multiple-choice' || exercise.type === 'listening-choice') {
    const correctText = exercise.options[exercise.correctOptionIndex] ?? '';
    return {
      isCorrect: submission.selectedOptionIndex === exercise.correctOptionIndex,
      correctAnswerDisplay: correctText,
    };
  }

  if (exercise.type === 'match-pairs') {
    const uniqueMatched = new Set(submission.matchedPairIds ?? []);
    const allMatched =
      exercise.pairs.length > 0 &&
      exercise.pairs.every((pair) => uniqueMatched.has(pair.id));
    return {
      isCorrect: allMatched,
      correctAnswerDisplay: exercise.pairs.map((p) => `${p.it} = ${p.pl}`).join(', '),
    };
  }

  if (exercise.type === 'speaking') {
    const evaluation = evaluateSpokenPhrase(
      exercise.targetSentence,
      submission.spokenTranscripts ?? []
    );
    return {
      isCorrect: evaluation.isCorrect,
      correctAnswerDisplay: exercise.targetSentence,
    };
  }

  const chosen = submission.selectedFillOption ?? '';
  return {
    isCorrect: normalizeToken(chosen) === normalizeToken(exercise.correctAnswer),
    correctAnswerDisplay: exercise.correctAnswer,
  };
}

export function calculateAccuracy(correctCount: number, totalCount: number): number {
  if (totalCount <= 0) return 100;
  return Math.round((correctCount / totalCount) * 100);
}

export function calculateLessonXp(baseXp: number, accuracyPercent: number): number {
  const bonus = accuracyPercent === 100 ? 5 : accuracyPercent >= 80 ? 2 : 0;
  return Math.max(5, baseXp + bonus);
}

export function isNodeDone(node: PathNode, progress: UserProgress): boolean {
  if (node.kind === 'chest') {
    return progress.claimedChestIds.includes(node.id);
  }
  return progress.completedNodeIds.includes(node.id);
}

export function getNodeStatus(
  node: PathNode,
  moduleNodes: PathNode[],
  progress: UserProgress
): NodeStatus {
  if (isNodeDone(node, progress)) {
    return 'completed';
  }

  const sorted = [...moduleNodes].sort((a, b) => a.order - b.order);
  const firstPending = sorted.find((n) => !isNodeDone(n, progress));
  if (firstPending && firstPending.id === node.id) {
    return 'current';
  }

  return 'locked';
}

export function getModuleProgress(
  module: CourseModule,
  progress: UserProgress
): { completed: number; total: number; percent: number } {
  const total = module.nodes.length;
  if (total === 0) return { completed: 0, total: 0, percent: 0 };
  const completed = module.nodes.filter((n) => isNodeDone(n, progress)).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function applyLessonCompletion(
  progress: UserProgress,
  nodeId: string,
  earnedXp: number,
  accuracyPercent: number,
  now: Date = new Date()
): UserProgress {
  const synced = syncDailyQuestsDate(progress, now);
  const today = getTodayIsoDate(now);
  const yesterday = getYesterdayIsoDate(now);

  let nextStreak = synced.streak;
  if (synced.lastLessonDate === today) {
    nextStreak = Math.max(1, synced.streak);
  } else if (synced.lastLessonDate === yesterday || synced.lastLessonDate === null) {
    nextStreak = synced.streak + 1;
  } else {
    nextStreak = 1;
  }

  const nextDailyXp =
    synced.lastLessonDate === today ? synced.dailyXp + earnedXp : earnedXp;

  const completedNodeIds = synced.completedNodeIds.includes(nodeId)
    ? synced.completedNodeIds
    : [...synced.completedNodeIds, nodeId];

  const prevBest = synced.nodeBestAccuracy[nodeId] ?? 0;

  return {
    ...synced,
    xp: synced.xp + earnedXp,
    dailyXp: nextDailyXp,
    streak: nextStreak,
    lastLessonDate: today,
    completedNodeIds,
    nodeBestAccuracy: {
      ...synced.nodeBestAccuracy,
      [nodeId]: Math.max(prevBest, accuracyPercent),
    },
    dailyLessonsCompleted: synced.dailyLessonsCompleted + 1,
    dailyPerfectLessons:
      synced.dailyPerfectLessons + (accuracyPercent === 100 ? 1 : 0),
  };
}

export function isNodeLegendary(nodeId: string, progress: UserProgress): boolean {
  return progress.legendaryNodeIds.includes(nodeId);
}

export function applyLegendaryCompletion(
  progress: UserProgress,
  nodeId: string,
  earnedXp: number,
  accuracyPercent: number,
  now: Date = new Date()
): UserProgress {
  const baseUpdated = applyLessonCompletion(
    progress,
    nodeId,
    earnedXp,
    accuracyPercent,
    now
  );
  const legendaryNodeIds = baseUpdated.legendaryNodeIds.includes(nodeId)
    ? baseUpdated.legendaryNodeIds
    : [...baseUpdated.legendaryNodeIds, nodeId];
  return {
    ...baseUpdated,
    legendaryNodeIds,
  };
}

export function convertMultipleChoiceToTypeAnswer(
  ex: MultipleChoiceExercise
): Exercise {
  const correctOption = ex.options[ex.correctOptionIndex] ?? '';
  if (
    !correctOption ||
    correctOption.includes('(np.') ||
    (correctOption.length > 60 && !ex.italianAudioText)
  ) {
    return ex;
  }

  if (ex.sourcePhrase.includes('_')) {
    return {
      id: ex.id,
      type: 'type-answer',
      direction: 'pl-to-it',
      prompt: 'Wpisz brakujące słowo po włosku:',
      sourceSentence: ex.sourcePhrase.replace(/_+/g, '____'),
      correctAnswer: correctOption,
      grammarTopic: ex.grammarTopic,
      grammarNote: ex.grammarNote,
      italianAudioText: ex.italianAudioText,
      phoneticHint: ex.phoneticHint,
    };
  }

  const normAudio = normalizeTypedAnswer(ex.italianAudioText ?? '');
  const normSource = normalizeTypedAnswer(ex.sourcePhrase);
  const normCorrect = normalizeTypedAnswer(correctOption);

  if (normAudio && normAudio === normSource && normCorrect) {
    return {
      id: ex.id,
      type: 'type-answer',
      direction: 'pl-to-it',
      prompt: 'Przetłumacz na włoski i wpisz z klawiatury:',
      sourceSentence: correctOption,
      correctAnswer: ex.sourcePhrase,
      grammarTopic: ex.grammarTopic,
      grammarNote: ex.grammarNote,
      italianAudioText: ex.italianAudioText,
      phoneticHint: ex.phoneticHint,
    };
  }

  const isPlToIt =
    (normAudio && normAudio === normCorrect) ||
    ex.prompt.toLowerCase().includes('po włosku');

  return {
    id: ex.id,
    type: 'type-answer',
    direction: isPlToIt ? 'pl-to-it' : 'it-to-pl',
    prompt: isPlToIt
      ? 'Przetłumacz na włoski i wpisz z klawiatury:'
      : 'Przetłumacz na polski i wpisz z klawiatury:',
    sourceSentence: ex.sourcePhrase,
    correctAnswer: correctOption,
    grammarTopic: ex.grammarTopic,
    grammarNote: ex.grammarNote,
    italianAudioText: ex.italianAudioText,
    phoneticHint: ex.phoneticHint,
  };
}

export function convertFillBlankToTypeAnswer(
  ex: FillBlankExercise
): TypeAnswerExercise {
  if (ex.italianAudioText && ex.translationHint) {
    return {
      id: ex.id,
      type: 'type-answer',
      direction: 'pl-to-it',
      prompt: 'Wpisz całe zdanie po włosku z pamięci:',
      sourceSentence: ex.translationHint,
      correctAnswer: ex.italianAudioText,
      grammarTopic: ex.grammarTopic,
      grammarNote: ex.grammarNote,
      italianAudioText: ex.italianAudioText,
      phoneticHint: ex.phoneticHint,
    };
  }

  const gapSentence = `${ex.sentenceBefore} ____ ${ex.sentenceAfter}`
    .replace(/\s+/g, ' ')
    .trim();
  return {
    id: ex.id,
    type: 'type-answer',
    direction: 'pl-to-it',
    prompt: `Wpisz brakujące słowo (${ex.translationHint}):`,
    sourceSentence: gapSentence,
    correctAnswer: ex.correctAnswer,
    grammarTopic: ex.grammarTopic,
    grammarNote: ex.grammarNote,
    italianAudioText: ex.italianAudioText,
    phoneticHint: ex.phoneticHint,
  };
}

export function convertListeningBankToTypeAnswer(
  ex: ListeningBankExercise
): TypeAnswerExercise {
  const tokenSentence = ex.correctTokens.join(' ');
  const acceptedAnswers =
    normalizeTypedAnswer(tokenSentence) !== normalizeTypedAnswer(ex.audioSentence)
      ? [tokenSentence]
      : undefined;

  return {
    id: ex.id,
    type: 'type-answer',
    direction: 'pl-to-it',
    prompt: 'Wpisz całe zdanie po włosku z pamięci:',
    sourceSentence: ex.translationPl,
    correctAnswer: ex.audioSentence,
    ...(acceptedAnswers ? { acceptedAnswers } : {}),
    grammarTopic: ex.grammarTopic,
    grammarNote: ex.grammarNote,
    italianAudioText: ex.audioSentence,
    phoneticHint: ex.phoneticHint,
  };
}

export function convertMatchPairsToTypeAnswer(
  ex: MatchPairsExercise,
  seenAnswers: Set<string>
): TypeAnswerExercise | null {
  if (ex.pairs.length === 0) return null;
  const freshPair =
    [...ex.pairs]
      .reverse()
      .find((p) => !seenAnswers.has(normalizeTypedAnswer(p.it))) ??
    ex.pairs[ex.pairs.length - 1];

  return {
    id: ex.id,
    type: 'type-answer',
    direction: 'pl-to-it',
    prompt: 'Przetłumacz na włoski i wpisz z klawiatury:',
    sourceSentence: freshPair.pl,
    correctAnswer: freshPair.it,
    grammarTopic: ex.grammarTopic,
    grammarNote: ex.grammarNote,
    italianAudioText: freshPair.it,
  };
}

export function buildLegendaryExercises(node: PathNode): Exercise[] {
  const source = node.exercises ?? [];
  const seenAnswers = new Set<string>();
  const converted: Exercise[] = [];

  for (const ex of source) {
    let next: Exercise | null = ex;
    if (ex.type === 'word-bank') {
      next = convertWordBankToTypeAnswer(ex);
    } else if (ex.type === 'multiple-choice') {
      next = convertMultipleChoiceToTypeAnswer(ex);
    } else if (ex.type === 'fill-blank') {
      next = convertFillBlankToTypeAnswer(ex);
    } else if (ex.type === 'listening-bank') {
      next = convertListeningBankToTypeAnswer(ex);
    } else if (ex.type === 'match-pairs') {
      next = convertMatchPairsToTypeAnswer(ex, seenAnswers);
    }

    if (next) {
      if (next.type === 'type-answer') {
        seenAnswers.add(normalizeTypedAnswer(next.correctAnswer));
      }
      converted.push(next);
    }
  }

  return converted;
}

export function applyPracticeXp(
  progress: UserProgress,
  earnedXp: number,
  now: Date = new Date()
): UserProgress {
  const today = getTodayIsoDate(now);
  const nextDailyXp =
    progress.lastLessonDate === today ? progress.dailyXp + earnedXp : progress.dailyXp + earnedXp;

  return {
    ...progress,
    xp: progress.xp + earnedXp,
    dailyXp: nextDailyXp,
  };
}

export function recordMistake(
  progress: UserProgress,
  exerciseId: string
): UserProgress {
  if (progress.mistakeExerciseIds.includes(exerciseId)) {
    return progress;
  }
  return {
    ...progress,
    mistakeExerciseIds: [...progress.mistakeExerciseIds, exerciseId],
  };
}

export function clearMistake(
  progress: UserProgress,
  exerciseId: string
): UserProgress {
  if (!progress.mistakeExerciseIds.includes(exerciseId)) {
    return progress;
  }
  return {
    ...progress,
    mistakeExerciseIds: progress.mistakeExerciseIds.filter((id) => id !== exerciseId),
  };
}

export function getMistakeExercises(
  modules: CourseModule[],
  mistakeIds: string[]
): Exercise[] {
  if (mistakeIds.length === 0) return [];
  const wanted = new Set(mistakeIds);
  const found: Exercise[] = [];
  for (const mod of modules) {
    for (const node of mod.nodes) {
      if (!node.exercises) continue;
      for (const ex of node.exercises) {
        if (wanted.has(ex.id)) {
          found.push(ex);
        }
      }
    }
  }
  return found;
}

export function getHeartRecoveryExercises(
  modules: CourseModule[],
  activeModuleId: string,
  limit: number = 3
): Exercise[] {
  const activeMod = modules.find((m) => m.id === activeModuleId) ?? modules[0];
  const pool: Exercise[] = [];
  for (const node of activeMod.nodes) {
    if (node.exercises) {
      pool.push(...node.exercises);
    }
  }
  if (pool.length < limit) {
    for (const mod of modules) {
      if (mod.id === activeMod.id) continue;
      for (const node of mod.nodes) {
        if (node.exercises) {
          pool.push(...node.exercises);
        }
      }
    }
  }
  return pool.slice(0, limit);
}

export function claimChestReward(
  progress: UserProgress,
  chestId: string,
  bonusXp: number,
  now: Date = new Date()
): UserProgress {
  if (progress.claimedChestIds.includes(chestId)) {
    return progress;
  }
  const today = getTodayIsoDate(now);
  const nextDailyXp =
    progress.lastLessonDate === today ? progress.dailyXp + bonusXp : progress.dailyXp + bonusXp;

  return {
    ...progress,
    xp: progress.xp + bonusXp,
    dailyXp: nextDailyXp,
    claimedChestIds: [...progress.claimedChestIds, chestId],
  };
}

export function deductHeart(
  progress: UserProgress,
  nowMs: number = Date.now()
): UserProgress {
  const nextHearts = Math.max(0, progress.hearts - 1);
  return {
    ...progress,
    hearts: nextHearts,
    lastHeartRegenAt:
      nextHearts < progress.maxHearts
        ? progress.lastHeartRegenAt ?? nowMs
        : null,
  };
}

export function earnHeart(
  progress: UserProgress,
  nowMs: number = Date.now()
): UserProgress {
  const nextHearts = Math.min(progress.maxHearts, progress.hearts + 1);
  return {
    ...progress,
    hearts: nextHearts,
    lastHeartRegenAt: nextHearts >= progress.maxHearts ? null : nowMs,
  };
}

export function refillHearts(progress: UserProgress): UserProgress {
  return {
    ...progress,
    hearts: progress.maxHearts,
    lastHeartRegenAt: null,
  };
}

export function applyHeartRegeneration(
  progress: UserProgress,
  nowMs: number = Date.now()
): UserProgress {
  if (progress.hearts >= progress.maxHearts) {
    return progress.lastHeartRegenAt !== null
      ? { ...progress, lastHeartRegenAt: null }
      : progress;
  }
  if (progress.lastHeartRegenAt === null) {
    return { ...progress, lastHeartRegenAt: nowMs };
  }
  const elapsed = Math.max(0, nowMs - progress.lastHeartRegenAt);
  const gained = Math.floor(elapsed / HEART_REGEN_MS);
  if (gained <= 0) {
    return progress;
  }
  const nextHearts = Math.min(progress.maxHearts, progress.hearts + gained);
  if (nextHearts >= progress.maxHearts) {
    return {
      ...progress,
      hearts: progress.maxHearts,
      lastHeartRegenAt: null,
    };
  }
  return {
    ...progress,
    hearts: nextHearts,
    lastHeartRegenAt: progress.lastHeartRegenAt + gained * HEART_REGEN_MS,
  };
}

export function getMsUntilNextHeart(
  progress: UserProgress,
  nowMs: number = Date.now()
): number {
  if (progress.hearts >= progress.maxHearts || progress.lastHeartRegenAt === null) {
    return 0;
  }
  const elapsed = Math.max(0, nowMs - progress.lastHeartRegenAt);
  const remainder = elapsed % HEART_REGEN_MS;
  return Math.max(0, HEART_REGEN_MS - remainder);
}

export function getLeagueStatus(totalXp: number): LeagueInfo {
  let currentIndex = 0;
  for (let i = 0; i < LEAGUE_TIERS.length; i++) {
    if (totalXp >= LEAGUE_TIERS[i].minXp) {
      currentIndex = i;
    }
  }

  const currentTier = LEAGUE_TIERS[currentIndex];
  const nextTier = LEAGUE_TIERS[currentIndex + 1] ?? null;

  let progressPercent = 100;
  let xpToNextLeague = 0;
  if (nextTier) {
    const span = nextTier.minXp - currentTier.minXp;
    const earnedInTier = Math.max(0, totalXp - currentTier.minXp);
    progressPercent = span > 0 ? Math.min(100, Math.round((earnedInTier / span) * 100)) : 100;
    xpToNextLeague = Math.max(0, nextTier.minXp - totalXp);
  }

  return {
    name: currentTier.name,
    tierIndex: currentIndex + 1,
    totalTiers: LEAGUE_TIERS.length,
    nextLeagueName: nextTier ? nextTier.name : null,
    xpToNextLeague,
    progressPercent,
    tiers: LEAGUE_TIERS,
  };
}

export function buildShuffledTokens(
  correctTokens: string[],
  distractorTokens: string[],
  seedKey: string
): Array<{ id: string; text: string }> {
  const combined = [...correctTokens, ...distractorTokens].map((text, index) => ({
    id: `${seedKey}-tok-${index}`,
    text,
  }));

  let hash = 0;
  for (let i = 0; i < seedKey.length; i++) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) >>> 0;
  }

  for (let i = combined.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = combined[i];
    combined[i] = combined[j];
    combined[j] = tmp;
  }

  return combined;
}

export function buildShuffledMatchColumn(
  pairs: MatchPairItem[],
  side: 'it' | 'pl',
  seedKey: string
): Array<{ id: string; text: string }> {
  const items = pairs.map((p) => ({
    id: p.id,
    text: side === 'it' ? p.it : p.pl,
  }));

  let hash = 0;
  const fullSeed = `${seedKey}-${side}`;
  for (let i = 0; i < fullSeed.length; i++) {
    hash = (hash * 31 + fullSeed.charCodeAt(i)) >>> 0;
  }

  for (let i = items.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }

  return items;
}

export function buildMatchPairsForModule(
  vocabList: VocabEntry[],
  limit: number = 5
): Array<{ id: string; it: string; pl: string }> {
  return vocabList.slice(0, limit).map((entry, idx) => ({
    id: `pair-${idx}`,
    it: entry.it,
    pl: entry.pl,
  }));
}

export function calculateCourseScore(
  modules: CourseModule[],
  progress: UserProgress
): number {
  const totalNodes = modules.reduce((sum, m) => sum + m.nodes.length, 0);
  if (totalNodes === 0) return 1;
  const completedCount = modules.reduce(
    (sum, m) => sum + m.nodes.filter((n) => isNodeDone(n, progress)).length,
    0
  );
  if (completedCount === 0) return 1;
  const scaled = 1 + (completedCount / totalNodes) * 129;
  return Math.min(130, Math.round(scaled * 10) / 10);
}

export function formatCourseScorePl(score: number): string {
  return score.toFixed(1).replace('.', ',');
}

export function computeDailyQuests(
  progress: UserProgress,
  now: Date = new Date()
): DailyQuestItem[] {
  const synced = syncDailyQuestsDate(progress, now);
  const studyMinutes = Math.floor(synced.dailyStudySeconds / 60);

  return [
    {
      id: 'quest-streak',
      title: 'Rozpocznij serię',
      description: 'Ukończ 1 lekcję lub historię dzisiaj.',
      current: Math.min(1, synced.dailyLessonsCompleted),
      target: 1,
      xpReward: 15,
      completed: synced.dailyLessonsCompleted >= 1,
      claimed: synced.claimedDailyQuestIds.includes('quest-streak'),
    },
    {
      id: 'quest-study-time',
      title: 'Spędź 3 minuty na nauce',
      description: 'Ćwicz włoski łącznie przez 3 minuty dzisiaj.',
      current: Math.min(3, studyMinutes),
      target: 3,
      xpReward: 20,
      completed: studyMinutes >= 3,
      claimed: synced.claimedDailyQuestIds.includes('quest-study-time'),
    },
    {
      id: 'quest-perfect',
      title: 'Ukończ 2 idealne lekcje',
      description: 'Zakończ 2 lekcje ze 100% dokładnością.',
      current: Math.min(2, synced.dailyPerfectLessons),
      target: 2,
      xpReward: 25,
      completed: synced.dailyPerfectLessons >= 2,
      claimed: synced.claimedDailyQuestIds.includes('quest-perfect'),
    },
  ];
}

export function claimDailyQuestReward(
  progress: UserProgress,
  questId: string,
  now: Date = new Date()
): UserProgress {
  const synced = syncDailyQuestsDate(progress, now);
  const quests = computeDailyQuests(synced, now);
  const targetQuest = quests.find((q) => q.id === questId);
  if (!targetQuest || !targetQuest.completed || targetQuest.claimed) {
    return synced;
  }

  return {
    ...synced,
    xp: synced.xp + targetQuest.xpReward,
    dailyXp: synced.dailyXp + targetQuest.xpReward,
    claimedDailyQuestIds: [...synced.claimedDailyQuestIds, questId],
  };
}

export function recordStudySeconds(
  progress: UserProgress,
  seconds: number,
  now: Date = new Date()
): UserProgress {
  const safeSeconds = Math.max(0, Math.round(seconds));
  if (safeSeconds === 0) return progress;
  const synced = syncDailyQuestsDate(progress, now);
  return {
    ...synced,
    dailyStudySeconds: synced.dailyStudySeconds + safeSeconds,
  };
}

export function getJumpTestExercisesForSection(
  module: CourseModule,
  targetSectionNumber: number,
  limit: number = 5
): Exercise[] {
  const pool: Exercise[] = [];
  const sorted = [...module.nodes].sort((a, b) => a.order - b.order);

  for (const node of sorted) {
    if ((node.sectionNumber ?? 1) === targetSectionNumber && node.exercises) {
      pool.push(...node.exercises);
    }
  }
  if (pool.length < limit) {
    for (const node of sorted) {
      if ((node.sectionNumber ?? 1) < targetSectionNumber && node.exercises) {
        pool.push(...node.exercises);
      }
    }
  }
  return pool.slice(0, limit);
}

export function applySectionJumpCompletion(
  progress: UserProgress,
  moduleNodes: PathNode[],
  targetSectionNumber: number,
  earnedXp: number,
  accuracyPercent: number,
  now: Date = new Date()
): UserProgress {
  const synced = syncDailyQuestsDate(progress, now);
  const today = getTodayIsoDate(now);
  const yesterday = getYesterdayIsoDate(now);

  let nextStreak = synced.streak;
  if (synced.lastLessonDate === today) {
    nextStreak = Math.max(1, synced.streak);
  } else if (synced.lastLessonDate === yesterday || synced.lastLessonDate === null) {
    nextStreak = synced.streak + 1;
  } else {
    nextStreak = 1;
  }

  const nextDailyXp =
    synced.lastLessonDate === today ? synced.dailyXp + earnedXp : earnedXp;

  const completedSet = new Set(synced.completedNodeIds);
  const chestSet = new Set(synced.claimedChestIds);

  for (const node of moduleNodes) {
    const sec = node.sectionNumber ?? 1;
    if (sec < targetSectionNumber) {
      if (node.kind === 'chest') {
        chestSet.add(node.id);
      } else {
        completedSet.add(node.id);
      }
    }
  }

  return {
    ...synced,
    xp: synced.xp + earnedXp,
    dailyXp: nextDailyXp,
    streak: nextStreak,
    lastLessonDate: today,
    completedNodeIds: Array.from(completedSet),
    claimedChestIds: Array.from(chestSet),
    dailyLessonsCompleted: synced.dailyLessonsCompleted + 1,
    dailyPerfectLessons:
      synced.dailyPerfectLessons + (accuracyPercent === 100 ? 1 : 0),
  };
}

export function buildListeningPracticeExercises(
  module: CourseModule,
  limit: number = 5
): Exercise[] {
  const nativeListening: Exercise[] = [];
  const convertibleBank: Exercise[] = [];
  const seenAudio = new Set<string>();

  for (const node of module.nodes) {
    if (!node.exercises) continue;
    for (const ex of node.exercises) {
      if (ex.type === 'listening-choice' || ex.type === 'listening-bank') {
        const key = (
          ex.type === 'listening-choice' ? ex.audioPhrase : ex.audioSentence
        ).toLowerCase();
        if (!seenAudio.has(key)) {
          seenAudio.add(key);
          nativeListening.push(ex);
        }
      } else if (
        ex.type === 'word-bank' &&
        ex.direction === 'pl-to-it' &&
        ex.italianAudioText &&
        ex.correctTokens.length >= 2
      ) {
        const key = ex.italianAudioText.toLowerCase();
        if (!seenAudio.has(key)) {
          seenAudio.add(key);
          convertibleBank.push({
            id: `listen-prac-${module.id}-${ex.id}`,
            type: 'listening-bank',
            prompt: 'Posłuchaj nagrania i ułóż zdanie po włosku:',
            audioSentence: ex.italianAudioText,
            translationPl: ex.sourceSentence,
            correctTokens: ex.correctTokens,
            distractorTokens: ex.distractorTokens,
            grammarTopic: ex.grammarTopic,
            grammarNote: ex.grammarNote,
            italianAudioText: ex.italianAudioText,
            phoneticHint: ex.phoneticHint,
          });
        }
      }
    }
  }

  const vocabItems = module.vocabList.filter(
    (entry) => entry.it.trim().length > 0 && entry.pl.trim().length > 0
  );
  const vocabListening: Exercise[] = vocabItems
    .filter((entry) => !seenAudio.has(entry.it.toLowerCase()))
    .slice(0, limit)
    .map((entry, idx) => {
      const distractors = vocabItems
        .filter((other) => other.it !== entry.it)
        .slice(idx, idx + 3);
      while (distractors.length < 3 && vocabItems.length > distractors.length + 1) {
        const candidate = vocabItems[distractors.length];
        if (candidate && candidate.it !== entry.it && !distractors.includes(candidate)) {
          distractors.push(candidate);
        } else {
          break;
        }
      }
      const rawOptions = [entry.it, ...distractors.map((d) => d.it)];
      const rotateBy = idx % rawOptions.length;
      const rotated = [
        ...rawOptions.slice(rotateBy),
        ...rawOptions.slice(0, rotateBy),
      ];
      const correctOptionIndex = rotated.indexOf(entry.it);

      return {
        id: `listen-vocab-${module.id}-${idx}`,
        type: 'listening-choice',
        prompt: 'Posłuchaj nagrania i wskaż wyrażenie, które słyszysz:',
        audioPhrase: entry.it,
        translationPl: entry.pl,
        options: rotated,
        correctOptionIndex,
        grammarTopic: 'Trening ze słuchu',
        grammarNote: entry.note ?? `„${entry.it}” znaczy po polsku „${entry.pl}”.`,
        italianAudioText: entry.it,
      };
    });

  const combined: Exercise[] = [];
  const maxLen = Math.max(
    nativeListening.length,
    convertibleBank.length,
    vocabListening.length
  );
  for (let i = 0; i < maxLen && combined.length < limit; i++) {
    if (i < nativeListening.length) combined.push(nativeListening[i]);
    if (combined.length < limit && i < vocabListening.length) {
      combined.push(vocabListening[i]);
    }
    if (combined.length < limit && i < convertibleBank.length) {
      combined.push(convertibleBank[i]);
    }
  }

  return combined.slice(0, limit);
}

export function buildSpeakingPracticeExercises(
  module: CourseModule,
  limit: number = 5
): Exercise[] {
  const nativeSpeaking: Exercise[] = [];
  const derivedSpeaking: Exercise[] = [];
  const seenText = new Set<string>();

  for (const node of module.nodes) {
    if (!node.exercises) continue;
    for (const ex of node.exercises) {
      if (ex.type === 'speaking') {
        const key = ex.targetSentence.toLowerCase();
        if (!seenText.has(key)) {
          seenText.add(key);
          nativeSpeaking.push(ex);
        }
      } else if (ex.italianAudioText && ex.italianAudioText.trim().length > 0) {
        const key = ex.italianAudioText.toLowerCase();
        if (seenText.has(key)) continue;
        seenText.add(key);
        let translationPl = '';
        if (ex.type === 'word-bank' && ex.direction === 'pl-to-it') {
          translationPl = ex.sourceSentence;
        } else if (ex.type === 'fill-blank') {
          translationPl = ex.translationHint;
        } else if (ex.type === 'listening-choice' || ex.type === 'listening-bank') {
          translationPl = ex.translationPl;
        } else if (ex.type === 'multiple-choice') {
          translationPl = ex.options[ex.correctOptionIndex] ?? '';
        }
        derivedSpeaking.push({
          id: `speak-prac-${module.id}-${ex.id}`,
          type: 'speaking',
          prompt: 'Powiedz to wyrażenie po włosku do mikrofonu:',
          targetSentence: ex.italianAudioText,
          translationPl,
          phoneticHint: ex.phoneticHint ?? '',
          grammarTopic: ex.grammarTopic,
          grammarNote: ex.grammarNote,
          italianAudioText: ex.italianAudioText,
        });
      }
    }
  }

  const vocabFallback: Exercise[] = module.vocabList
    .filter((entry) => !seenText.has(entry.it.toLowerCase()))
    .slice(0, limit)
    .map((entry, idx) => ({
      id: `speak-vocab-${module.id}-${idx}`,
      type: 'speaking',
      prompt: 'Wymów to słówko po włosku do mikrofonu:',
      targetSentence: entry.it,
      translationPl: entry.pl,
      phoneticHint: '',
      grammarTopic: 'Trening wymowy',
      grammarNote: entry.note ?? `„${entry.it}” oznacza „${entry.pl}”.`,
      italianAudioText: entry.it,
    }));

  return [...nativeSpeaking, ...derivedSpeaking, ...vocabFallback].slice(0, limit);
}

const SRS_INTERVAL_LADDER_DAYS = [1, 3, 7, 14, 30];
const SRS_HARD_RETRY_MS = 10 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type VocabReviewStatus = 'new' | 'due' | 'mastered';

export function extractLearnedVocabulary(
  modules: CourseModule[],
  completedNodeIds: string[]
): LearnedVocabItem[] {
  if (completedNodeIds.length === 0) return [];
  const completedSet = new Set(completedNodeIds);
  const seenKeys = new Set<string>();
  const items: LearnedVocabItem[] = [];

  const pushEntry = (
    itRaw: string,
    plRaw: string,
    grammarTopic: string,
    module: CourseModule,
    node: PathNode,
    phonetic?: string
  ) => {
    const it = itRaw.trim();
    const pl = plRaw.trim();
    if (!it || !pl) return;
    // Skip blank-gap questions or overly long meta descriptions
    if (it.includes('___') || pl.includes('___') || pl.length > 80) return;
    const key = normalizeToken(it);
    if (!key || seenKeys.has(key)) return;
    seenKeys.add(key);
    items.push({
      key,
      it,
      pl,
      ...(phonetic && phonetic.trim() ? { phonetic: phonetic.trim() } : {}),
      grammarTopic,
      moduleId: module.id,
      moduleNumber: module.number,
      nodeId: node.id,
      nodeTitle: node.title,
    });
  };

  for (const mod of modules) {
    const sortedNodes = [...mod.nodes].sort((a, b) => a.order - b.order);
    for (const node of sortedNodes) {
      if (!completedSet.has(node.id)) continue;

      if (node.exercises) {
        for (const ex of node.exercises) {
          if (ex.type === 'match-pairs') {
            for (const pair of ex.pairs) {
              pushEntry(pair.it, pair.pl, ex.grammarTopic, mod, node);
            }
          } else if (ex.type === 'multiple-choice') {
            const correctOpt = ex.options[ex.correctOptionIndex] ?? '';
            if (ex.italianAudioText && !ex.sourcePhrase.includes('___')) {
              const isItSource =
                normalizeToken(ex.italianAudioText) === normalizeToken(ex.sourcePhrase);
              const plText = isItSource ? correctOpt : ex.sourcePhrase;
              if (!plText.includes('(np.')) {
                pushEntry(
                  ex.italianAudioText,
                  plText,
                  ex.grammarTopic,
                  mod,
                  node,
                  ex.phoneticHint
                );
              }
            }
          } else if (ex.type === 'listening-choice') {
            pushEntry(
              ex.audioPhrase,
              ex.translationPl,
              ex.grammarTopic,
              mod,
              node,
              ex.phoneticHint
            );
          } else if (ex.type === 'word-bank' && ex.direction === 'pl-to-it') {
            const itPhrase = ex.italianAudioText ?? ex.correctTokens.join(' ');
            pushEntry(
              itPhrase,
              ex.sourceSentence,
              ex.grammarTopic,
              mod,
              node,
              ex.phoneticHint
            );
          } else if (ex.type === 'type-answer' && ex.direction === 'pl-to-it') {
            pushEntry(
              ex.correctAnswer,
              ex.sourceSentence,
              ex.grammarTopic,
              mod,
              node,
              ex.phoneticHint
            );
          } else if (ex.type === 'fill-blank' && ex.italianAudioText) {
            pushEntry(
              ex.italianAudioText,
              ex.translationHint,
              ex.grammarTopic,
              mod,
              node,
              ex.phoneticHint
            );
          } else if (ex.type === 'speaking') {
            pushEntry(
              ex.targetSentence,
              ex.translationPl,
              ex.grammarTopic,
              mod,
              node,
              ex.phoneticHint
            );
          } else if (ex.type === 'listening-bank') {
            pushEntry(
              ex.audioSentence,
              ex.translationPl,
              ex.grammarTopic,
              mod,
              node,
              ex.phoneticHint
            );
          }
        }
      }

      if (node.storySegments) {
        for (const seg of node.storySegments) {
          pushEntry(seg.italian, seg.polish, node.grammarFocus, mod, node, seg.phonetic);
        }
      }
    }
  }

  return items;
}

export function getVocabReviewStatus(
  wordKey: string,
  vocabSrs: Record<string, VocabSrsState>,
  nowMs: number = Date.now()
): VocabReviewStatus {
  const entry = vocabSrs[wordKey];
  if (!entry) return 'new';
  return entry.nextReviewAt <= nowMs ? 'due' : 'mastered';
}

export function computeNextSrsState(
  prev: VocabSrsState | undefined,
  rating: SrsRating,
  nowMs: number = Date.now()
): VocabSrsState {
  const prevReps = prev?.repetitions ?? 0;

  if (rating === 'hard') {
    return {
      repetitions: 0,
      intervalDays: 0,
      nextReviewAt: nowMs + SRS_HARD_RETRY_MS,
      lastRating: 'hard',
      lastReviewedAt: nowMs,
    };
  }

  const nextReps = rating === 'easy' ? prevReps + 2 : prevReps + 1;
  const ladderIndex = Math.min(
    SRS_INTERVAL_LADDER_DAYS.length - 1,
    Math.max(0, nextReps - 1)
  );
  const intervalDays = SRS_INTERVAL_LADDER_DAYS[ladderIndex];

  return {
    repetitions: nextReps,
    intervalDays,
    nextReviewAt: nowMs + intervalDays * DAY_MS,
    lastRating: rating,
    lastReviewedAt: nowMs,
  };
}

export function formatNextIntervalPl(
  prev: VocabSrsState | undefined,
  rating: SrsRating
): string {
  if (rating === 'hard') return 'za 10 min';
  const next = computeNextSrsState(prev, rating, 0);
  if (next.intervalDays === 1) return 'za 1 dzień';
  return `za ${next.intervalDays} dni`;
}

export function formatDueRemainingPl(
  state: VocabSrsState,
  nowMs: number = Date.now()
): string {
  const diff = state.nextReviewAt - nowMs;
  if (diff <= 0) return 'teraz';
  if (diff < 60 * 60 * 1000) {
    const mins = Math.max(1, Math.ceil(diff / (60 * 1000)));
    return `za ${mins} min`;
  }
  const days = Math.max(1, Math.round(diff / DAY_MS));
  return days === 1 ? 'jutro' : `za ${days} dni`;
}

export function rateVocabSrsItem(
  progress: UserProgress,
  wordKey: string,
  rating: SrsRating,
  nowMs: number = Date.now()
): UserProgress {
  const prevState = progress.vocabSrs[wordKey];
  const nextState = computeNextSrsState(prevState, rating, nowMs);
  return {
    ...progress,
    vocabSrs: {
      ...progress.vocabSrs,
      [wordKey]: nextState,
    },
  };
}

export function buildSrsReviewQueue(
  learnedItems: LearnedVocabItem[],
  vocabSrs: Record<string, VocabSrsState>,
  nowMs: number = Date.now(),
  limit: number = 10,
  includeExtraPractice: boolean = false
): LearnedVocabItem[] {
  const due: LearnedVocabItem[] = [];
  const fresh: LearnedVocabItem[] = [];
  const mastered: LearnedVocabItem[] = [];

  for (const item of learnedItems) {
    const status = getVocabReviewStatus(item.key, vocabSrs, nowMs);
    if (status === 'due') {
      due.push(item);
    } else if (status === 'new') {
      fresh.push(item);
    } else {
      mastered.push(item);
    }
  }

  due.sort(
    (a, b) =>
      (vocabSrs[a.key]?.nextReviewAt ?? 0) - (vocabSrs[b.key]?.nextReviewAt ?? 0)
  );
  mastered.sort(
    (a, b) =>
      (vocabSrs[a.key]?.nextReviewAt ?? 0) - (vocabSrs[b.key]?.nextReviewAt ?? 0)
  );

  const primary = [...due, ...fresh];
  if (primary.length > 0 || !includeExtraPractice) {
    return primary.slice(0, limit);
  }
  return mastered.slice(0, limit);
}


