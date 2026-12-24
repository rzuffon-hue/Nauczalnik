export type CefrLevel =
  | 'CEFR Intro'
  | 'CEFR A1'
  | 'CEFR A2'
  | 'CEFR B1'
  | 'CEFR B2';

export type NodeKind = 'lesson' | 'story' | 'review' | 'chest' | 'trophy';

export type ExerciseType =
  | 'word-bank'
  | 'type-answer'
  | 'multiple-choice'
  | 'fill-blank'
  | 'match-pairs'
  | 'listening-choice'
  | 'listening-bank'
  | 'speaking';

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  grammarTopic: string;
  grammarNote: string;
  italianAudioText?: string;
  phoneticHint?: string;
}

export interface WordBankExercise extends BaseExercise {
  type: 'word-bank';
  direction: 'pl-to-it' | 'it-to-pl';
  sourceSentence: string;
  correctTokens: string[];
  distractorTokens: string[];
}

export interface MultipleChoiceExercise extends BaseExercise {
  type: 'multiple-choice';
  sourcePhrase: string;
  visualEmoji?: string;
  options: string[];
  correctOptionIndex: number;
}

export interface FillBlankExercise extends BaseExercise {
  type: 'fill-blank';
  sentenceBefore: string;
  sentenceAfter: string;
  translationHint: string;
  options: string[];
  correctAnswer: string;
}

export interface MatchPairItem {
  id: string;
  it: string;
  pl: string;
}

export interface MatchPairsExercise extends BaseExercise {
  type: 'match-pairs';
  pairs: MatchPairItem[];
}

export interface ListeningChoiceExercise extends BaseExercise {
  type: 'listening-choice';
  audioPhrase: string;
  translationPl: string;
  options: string[];
  correctOptionIndex: number;
}

export interface ListeningBankExercise extends BaseExercise {
  type: 'listening-bank';
  audioSentence: string;
  translationPl: string;
  correctTokens: string[];
  distractorTokens: string[];
}

export interface SpeakingExercise extends BaseExercise {
  type: 'speaking';
  targetSentence: string;
  translationPl: string;
  phoneticHint: string;
}

export interface TypeAnswerExercise extends BaseExercise {
  type: 'type-answer';
  direction: 'pl-to-it' | 'it-to-pl';
  sourceSentence: string;
  correctAnswer: string;
  acceptedAnswers?: string[];
}

export type Exercise =
  | WordBankExercise
  | TypeAnswerExercise
  | MultipleChoiceExercise
  | FillBlankExercise
  | MatchPairsExercise
  | ListeningChoiceExercise
  | ListeningBankExercise
  | SpeakingExercise;

export interface StorySegment {
  id: string;
  speaker?: string;
  italian: string;
  polish: string;
  phonetic?: string;
  question?: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface VocabEntry {
  it: string;
  pl: string;
  note?: string;
}

export interface PathNode {
  id: string;
  moduleId: string;
  order: number;
  sectionNumber?: number;
  sectionTitle?: string;
  kind: NodeKind;
  title: string;
  subtitle: string;
  xpReward: number;
  grammarFocus: string;
  exercises?: Exercise[];
  storySegments?: StorySegment[];
}

export interface CourseModule {
  id: string;
  number: number;
  cefr: CefrLevel;
  title: string;
  description: string;
  accentColor: 'emerald' | 'sky' | 'amber' | 'violet' | 'rose' | 'indigo';
  vocabList: VocabEntry[];
  nodes: PathNode[];
}

export type ThemeMode = 'light' | 'dark' | 'duo' | 'winter';

export type VoicePreset = 'standard' | 'young' | 'male' | 'calm';

export type SrsRating = 'hard' | 'good' | 'easy';

export interface VocabSrsState {
  repetitions: number;
  intervalDays: number;
  nextReviewAt: number;
  lastRating: SrsRating;
  lastReviewedAt: number;
}

export interface LearnedVocabItem {
  key: string;
  it: string;
  pl: string;
  phonetic?: string;
  grammarTopic: string;
  moduleId: string;
  moduleNumber: number;
  nodeId: string;
  nodeTitle: string;
}

export interface UserProgress {
  xp: number;
  dailyXp: number;
  dailyGoal: number;
  streak: number;
  lastLessonDate: string | null;
  hearts: number;
  maxHearts: number;
  lastHeartRegenAt: number | null;
  completedNodeIds: string[];
  legendaryNodeIds: string[];
  claimedChestIds: string[];
  nodeBestAccuracy: Record<string, number>;
  mistakeExerciseIds: string[];
  vocabSrs: Record<string, VocabSrsState>;
  activeModuleId: string;
  theme: ThemeMode;
  soundEnabled: boolean;
  voicePreset?: VoicePreset;
  voiceURI?: string | null;
  questsDate: string | null;
  dailyLessonsCompleted: number;
  dailyStudySeconds: number;
  dailyPerfectLessons: number;
  claimedDailyQuestIds: string[];
  completedWordSearchIds?: string[];
  completedCrosswordIds?: string[];
  completedWordleIds?: string[];
  completedBlitzIds?: string[];
  completedArticlesIds?: string[];
  completedIceBridgeIds?: string[];
  completedWordtrisTargetIds?: string[];
  completedWordtrisFreeIds?: string[];
  wordleDailySolvedDate?: string | null;
  dailyRefreshDate?: string | null;
  dailyRefreshCompletedIds?: string[];
  dailyRefreshBonusClaimedDate?: string | null;
  coffeeBeans?: number;
  goldPassUnlocked?: boolean;
  claimedSeasonFreeTiers?: number[];
  claimedSeasonGoldTiers?: number[];
  streakShields?: number;
  ownedCafeItemIds?: string[];
  activeCafeItemIds?: string[];
  ownedPathSkins?: ('classic' | 'amber' | 'crystal' | 'gold')[];
  activePathSkin?: 'classic' | 'amber' | 'crystal' | 'gold';
  ownedTitles?: string[];
  activeTitle?: string | null;
  unlockedPostcardIds?: string[];
  dailyWarmupCompletedDate?: string | null;
  dailyWarmupDismissedDate?: string | null;
}

export type NodeStatus = 'completed' | 'current' | 'unlocked' | 'locked';

export interface LeagueTier {
  name: string;
  minXp: number;
}

export interface LeagueInfo {
  name: string;
  tierIndex: number;
  totalTiers: number;
  nextLeagueName: string | null;
  xpToNextLeague: number;
  progressPercent: number;
  tiers: LeagueTier[];
}

export type CourseLanguageId = 'it' | 'en' | 'es' | 'de' | 'fr' | 'ja';

export interface LanguageCourseInfo {
  id: CourseLanguageId;
  namePl: string;
  nativeName: string;
  tagline: string;
  cefrRange: string;
  active: boolean;
}

export type AvatarTone = 'emerald' | 'sky' | 'amber' | 'violet' | 'rose';

export interface UserProfile {
  displayName: string;
  username: string;
  avatarTone: AvatarTone;
  joinedAt: string;
  activeCourseId: CourseLanguageId;
  companionId?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unlocked: boolean;
}

export interface DailyQuestItem {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  xpReward: number;
  completed: boolean;
  claimed: boolean;
}
