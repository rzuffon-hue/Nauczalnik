/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getCourseLanguageCopy,
  getCourseModules,
  getCourseSpeechLang,
  getGrammarGuide,
  getIceBridgeLevels,
  resolveActiveCourseId,
} from './data/courseRegistry';
import { setSpeechLanguage } from './utils/speech';
import { CourseLanguageId, CourseModule, PathNode, SrsRating, UserProfile, UserProgress } from './types/course';
import {
  applyHeartRegeneration,
  applyLegendaryCompletion,
  applyLessonCompletion,
  applyPracticeXp,
  applySectionJumpCompletion,
  buildLegendaryExercises,
  buildListeningPracticeExercises,
  buildSpeakingPracticeExercises,
  calculateCourseScore,
  claimDailyQuestReward,
  clearMistake,
  computeDailyQuests,
  createInitialProgress,
  deductHeart,
  earnHeart,
  extractLearnedVocabulary,
  getHeartRecoveryExercises,
  getJumpTestExercisesForSection,
  getMistakeExercises,
  getTodayIsoDate,
  getVocabReviewStatus,
  loadProgress,
  rateVocabSrsItem,
  recordMistake,
  recordStudySeconds,
  saveProgress,
} from './utils/courseLogic';
import { createUserProfile, loadProfile, saveProfile } from './utils/profileLogic';
import {
  BookOpen,
  Dumbbell,
  Gamepad2,
  Gift,
  HelpCircle,
  Home,
  Layers,
  User,
} from 'lucide-react';
import {
  playBeanPurchaseSound,
  playCafePlaceSound,
  playClickSound,
  playLessonStartSound,
} from './utils/soundEffects';
import {
  type CafeItemId,
  type ChestLootResult,
  type PathSkinId,
  type SeasonTrack,
  awardCoffeeBeans,
  calculateBeansForXp,
  claimAllSeasonRewards,
  claimSeasonReward,
  equipPathSkin,
  equipProfileTitle,
  purchaseShopItem,
  rollAndApplyChestLoot,
  toggleCafeItem,
  unlockGoldPass,
} from './utils/seasonPassLogic';
import { setSpeechVoicePreference } from './utils/speech';
import { getNextThemeMode } from './utils/winterTheme';
import { WinterSnowOverlay } from './components/WinterSnowOverlay';
import { ARTICLES_LEVELS } from './utils/articlesGameLogic';
import { BLITZ_LEVELS } from './utils/blitzPairsLogic';
import { CROSSWORD_LEVELS } from './utils/crosswordLogic';
import { WORD_SEARCH_LEVELS } from './utils/wordSearchLogic';
import { WORDLE_LEVELS } from './utils/wordleLogic';
import {
  hasCompletedTutorial,
  markTutorialCompleted,
  shouldShowTutorialOnFirstLaunch,
} from './utils/tutorialLogic';
import { TopHud } from './components/TopHud';
import { LearningPath } from './components/LearningPath';
import { SidebarStats } from './components/SidebarStats';
import { ModuleModal } from './components/ModuleModal';
import { GrammarGuideModal } from './components/GrammarGuideModal';
import { PracticeHubModal } from './components/PracticeHubModal';
import { VocabSrsModal } from './components/VocabSrsModal';
import { HeartsModal } from './components/HeartsModal';
import { CourseSelectorModal } from './components/CourseSelectorModal';
import { JumpSectionModal } from './components/JumpSectionModal';
import { LessonPlayer } from './components/LessonPlayer';
import { StoryPlayer } from './components/StoryPlayer';
import { LoginScreen, StartupSplash } from './components/LoginScreen';
import { ProfileView } from './components/ProfileView';
import { QuestsView } from './components/QuestsView';
import { BottomNav, BottomNavActiveKey } from './components/BottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PandaTutorialModal } from './components/PandaTutorialModal';
import { TimedChallengePlayer } from './components/TimedChallengePlayer';
import { MicroDrillModal } from './components/MicroDrillModal';
import { MiniGameId, MiniGamesHub } from './components/MiniGamesHub';
import { DailyRefreshRing } from './components/DailyRefreshRing';
import { DailyWarmupModal } from './components/DailyWarmupModal';
import { SeasonHubView, type SeasonSubTab } from './components/SeasonHubView';
import {
  DailyRefreshNode,
  applyDailyRefreshSlotCompletion,
  buildDailyRefreshSet,
  claimDailyRefreshBonus,
  isCourseCompleted,
  isDailyRefreshBonusClaimed,
  isModuleCompleted,
  syncDailyRefreshDate,
} from './utils/dailyRefreshLogic';
import {
  applyDailyWarmupCompletion,
  dismissDailyWarmupForToday,
  shouldShowDailyWarmup,
} from './utils/dailyWarmupLogic';

function hasAutostartParam(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

function hasTutorialParam(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('tutorial') === '1';
  } catch {
    return false;
  }
}

function hasWarmupParam(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('warmup') === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const autostart = useMemo(() => hasAutostartParam(), []);
  const forceTutorial = useMemo(() => hasTutorialParam(), []);
  const forceWarmup = useMemo(() => hasWarmupParam(), []);
  const [isBooting, setIsBooting] = useState(!autostart);
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    const existing = loadProfile();
    if (!existing && autostart) {
      return createUserProfile('Gość', 'gosc', 'emerald');
    }
    return existing;
  });
  const [selectedLoginCourseId, setSelectedLoginCourseId] = useState<'it' | 'en'>(() =>
    resolveActiveCourseId(profile?.activeCourseId)
  );
  const activeCourseId = profile
    ? resolveActiveCourseId(profile.activeCourseId)
    : selectedLoginCourseId;
  const activeModules = useMemo(() => getCourseModules(activeCourseId), [activeCourseId]);
  const activeGrammarGuide = useMemo(() => getGrammarGuide(activeCourseId), [activeCourseId]);
  const activeLanguageCopy = useMemo(() => getCourseLanguageCopy(activeCourseId), [activeCourseId]);
  const [progress, setProgress] = useState<UserProgress>(() =>
    loadProgress(resolveActiveCourseId(profile?.activeCourseId))
  );
  const [activeTab, setActiveTab] = useState<
    'learn' | 'quests' | 'season' | 'profile' | 'minigames' | 'practice' | 'vocab' | 'grammar'
  >('learn');
  const [seasonSubTab, setSeasonSubTab] = useState<SeasonSubTab>('pass');
  const [activeLessonNode, setActiveLessonNode] = useState<PathNode | null>(null);
  const [activeStoryNode, setActiveStoryNode] = useState<PathNode | null>(null);
  const [isMistakeSession, setIsMistakeSession] = useState(false);
  const [isListeningSession, setIsListeningSession] = useState(false);
  const [isSpeakingSession, setIsSpeakingSession] = useState(false);
  const [isRecoverySession, setIsRecoverySession] = useState(false);
  const [isLegendarySession, setIsLegendarySession] = useState(false);
  const [activeDailyRefreshSlotId, setActiveDailyRefreshSlotId] = useState<string | null>(null);
  const [dailyRefreshViewPref, setDailyRefreshViewPref] = useState<'auto' | 'open' | 'closed'>('auto');
  const [jumpTargetSection, setJumpTargetSection] = useState<{
    module: CourseModule;
    sectionNumber: number;
    sectionTitle: string;
  } | null>(null);
  const [activeJumpSectionNumber, setActiveJumpSectionNumber] = useState<number | null>(null);
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [vocabModalTab, setVocabModalTab] = useState<'list' | 'flashcards'>('list');
  const [isHeartsModalOpen, setIsHeartsModalOpen] = useState(false);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isTimedChallengeOpen, setIsTimedChallengeOpen] = useState(false);
  const [isMicroDrillOpen, setIsMicroDrillOpen] = useState(false);
  const [miniGamesInitialTab, setMiniGamesInitialTab] = useState<MiniGameId | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState(() =>
    shouldShowTutorialOnFirstLaunch({
      hasProfile: Boolean(profile),
      autostart,
      hasCompleted: hasCompletedTutorial(),
      forceTutorialParam: forceTutorial,
    })
  );
  const [isWarmupOpen, setIsWarmupOpen] = useState(false);
  const warmupCheckedRef = useRef(false);

  // Trigger once-a-day morning warm-up after boot & login (never over tutorial)
  useEffect(() => {
    if (isBooting || !profile || isTutorialOpen || warmupCheckedRef.current) return;
    warmupCheckedRef.current = true;
    const show = shouldShowDailyWarmup({
      hasProfile: Boolean(profile),
      autostart,
      isTutorialOpen,
      forceWarmupParam: forceWarmup,
      progress,
      todayIso: getTodayIsoDate(),
    });
    if (show) {
      setIsWarmupOpen(true);
    }
  }, [isBooting, profile, isTutorialOpen, autostart, forceWarmup, progress]);

  // Startup loading gate until fonts & initial state settle
  useEffect(() => {
    if (autostart) return;
    let cancelled = false;
    const minWait = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 350);
    });
    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.then(() => undefined).catch(() => undefined)
        : Promise.resolve();
    const maxCap = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 900);
    });

    Promise.race([Promise.all([minWait, fontsReady]), maxCap]).then(() => {
      if (!cancelled) {
        setIsBooting(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [autostart]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', progress.theme === 'dark');
    root.classList.toggle('theme-duo', progress.theme === 'duo');
    root.classList.toggle('theme-winter', progress.theme === 'winter');
    saveProgress(progress, activeCourseId);
  }, [progress, activeCourseId]);

  useEffect(() => {
    setSpeechLanguage(getCourseSpeechLang(activeCourseId));
  }, [activeCourseId]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setProgress((prev) => syncDailyRefreshDate(applyHeartRegeneration(prev)));
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const activeModule =
    activeModules.find((m) => m.id === progress.activeModuleId) ??
    activeModules[0];

  const todayIso = getTodayIsoDate();
  const fullCourseCompleted = useMemo(
    () => isCourseCompleted(activeModules, progress),
    [activeModules, progress]
  );
  const activeModuleCompleted = useMemo(
    () => isModuleCompleted(activeModule, progress),
    [activeModule, progress]
  );
  const completedModules = useMemo(
    () => activeModules.filter((m) => isModuleCompleted(m, progress)),
    [activeModules, progress]
  );
  const dailyRefreshScopeModules = useMemo(() => {
    if (fullCourseCompleted) return activeModules;
    if (completedModules.length > 0) return completedModules;
    return [activeModule];
  }, [activeModules, fullCourseCompleted, completedModules, activeModule]);

  const dailyRefreshNodes = useMemo(
    () => buildDailyRefreshSet(dailyRefreshScopeModules, progress, todayIso),
    [dailyRefreshScopeModules, progress.mistakeExerciseIds, progress.nodeBestAccuracy, todayIso]
  );

  const showDailyRefresh =
    dailyRefreshViewPref === 'open' ||
    (dailyRefreshViewPref === 'auto' && fullCourseCompleted);

  const dailyRefreshScopeTitle = fullCourseCompleted
    ? 'Cały kurs ukończony'
    : completedModules.length > 1
      ? `${completedModules.length} ukończone moduły`
      : `Moduł ${dailyRefreshScopeModules[0]?.number ?? activeModule.number}`;

  const mistakeExercises = useMemo(
    () => getMistakeExercises(activeModules, progress.mistakeExerciseIds),
    [activeModules, progress.mistakeExerciseIds]
  );

  const courseScore = useMemo(
    () => calculateCourseScore(activeModules, progress),
    [activeModules, progress]
  );

  const hasClaimableQuests = useMemo(
    () => computeDailyQuests(progress).some((q) => q.completed && !q.claimed),
    [progress]
  );

  const learnedVocabStats = useMemo(() => {
    const items = extractLearnedVocabulary(activeModules, progress.completedNodeIds);
    const nowMs = Date.now();
    let dueCount = 0;
    for (const item of items) {
      const st = getVocabReviewStatus(item.key, progress.vocabSrs, nowMs);
      if (st === 'due' || st === 'new') {
        dueCount += 1;
      }
    }
    return {
      totalCount: items.length,
      dueCount,
    };
  }, [progress.completedNodeIds, progress.vocabSrs]);

  const handleToggleTheme = () => {
    setProgress((prev) => ({
      ...prev,
      theme: getNextThemeMode(prev.theme),
    }));
  };

  const handleToggleSound = () => {
    setProgress((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  };

  useEffect(() => {
    setSpeechVoicePreference({ preset: 'standard', voiceURI: null });
  }, []);

  const handleSelectModule = (moduleId: string) => {
    setDailyRefreshViewPref('closed');
    setProgress((prev) => ({
      ...prev,
      activeModuleId: moduleId,
    }));
  };

  const handleOpenDailyRefresh = () => {
    setProgress((prev) => syncDailyRefreshDate(prev));
    setDailyRefreshViewPref('open');
    setActiveTab('learn');
    window.scrollTo({ top: 0, left: 0 });
  };

  const handleClaimDailyRefreshBonus = () => {
    setProgress((prev) => {
      if (isDailyRefreshBonusClaimed(prev)) return prev;
      const updated = claimDailyRefreshBonus(prev, dailyRefreshNodes);
      const gained = Math.max(0, updated.xp - prev.xp);
      return gained > 0 ? awardCoffeeBeans(updated, calculateBeansForXp(gained, true)) : updated;
    });
  };

  const handleStartDailyRefreshSlot = (node: DailyRefreshNode) => {
    if (node.kind === 'story') {
      setActiveDailyRefreshSlotId(node.id);
      playLessonStartSound(progress.soundEnabled);
      setActiveStoryNode(node);
      return;
    }
    if (progress.hearts <= 0) {
      setIsHeartsModalOpen(true);
      return;
    }
    setActiveJumpSectionNumber(null);
    setIsMistakeSession(false);
    setIsListeningSession(false);
    setIsSpeakingSession(false);
    setIsRecoverySession(false);
    setIsLegendarySession(false);
    setActiveDailyRefreshSlotId(node.id);
    playLessonStartSound(progress.soundEnabled);
    setActiveLessonNode(node);
  };

  const handleChangeDailyGoal = (goal: number) => {
    setProgress((prev) => ({
      ...prev,
      dailyGoal: goal,
    }));
  };

  const handleClaimChest = (node: PathNode): ChestLootResult | null => {
    const result = rollAndApplyChestLoot(progress, node.id, node.xpReward);
    if (result.loot) {
      setProgress(result.nextProgress);
    }
    return result.loot;
  };

  const handleOpenSeasonTab = (tab: SeasonSubTab = 'pass') => {
    playClickSound(progress.soundEnabled);
    setSeasonSubTab(tab);
    setActiveTab('season');
    window.scrollTo({ top: 0, left: 0 });
  };

  const handleClaimSeasonTierReward = (level: number, track: SeasonTrack) => {
    playBeanPurchaseSound(progress.soundEnabled);
    setProgress((prev) => claimSeasonReward(prev, level, track));
  };

  const handleClaimAllSeasonRewards = () => {
    playBeanPurchaseSound(progress.soundEnabled);
    setProgress((prev) => claimAllSeasonRewards(prev).nextProgress);
  };

  const handleUnlockGoldPass = () => {
    const res = unlockGoldPass(progress);
    if (res.ok) {
      playBeanPurchaseSound(progress.soundEnabled);
      setProgress(res.nextProgress);
    }
    return { ok: res.ok, reason: res.reason };
  };

  const handleBuyShopItem = (itemId: string) => {
    const res = purchaseShopItem(progress, itemId);
    if (res.ok) {
      playBeanPurchaseSound(progress.soundEnabled);
      setProgress(res.nextProgress);
    }
    return { ok: res.ok, reason: res.reason };
  };

  const handleToggleCafeItem = (itemId: CafeItemId) => {
    playCafePlaceSound(progress.soundEnabled);
    setProgress((prev) => toggleCafeItem(prev, itemId));
  };

  const handleEquipPathSkin = (skinId: PathSkinId) => {
    playClickSound(progress.soundEnabled);
    setProgress((prev) => equipPathSkin(prev, skinId));
  };

  const handleEquipTitle = (title: string | null) => {
    playClickSound(progress.soundEnabled);
    setProgress((prev) => equipProfileTitle(prev, title));
  };

  const handleClaimDailyQuest = (questId: string) => {
    playBeanPurchaseSound(progress.soundEnabled);
    setProgress((prev) => {
      const updated = claimDailyQuestReward(prev, questId);
      const gained = Math.max(0, updated.xp - prev.xp);
      return gained > 0 ? awardCoffeeBeans(updated, calculateBeansForXp(gained)) : updated;
    });
  };

  const handleAddStudySeconds = (seconds: number) => {
    setProgress((prev) => recordStudySeconds(prev, seconds));
  };

  const handleDeductHeart = () => {
    setProgress((prev) => deductHeart(prev));
  };

  const handleRecordMistake = (exerciseId: string) => {
    setProgress((prev) => recordMistake(prev, exerciseId));
  };

  const handleResolveMistake = (exerciseId: string) => {
    setProgress((prev) => clearMistake(prev, exerciseId));
  };

  const handleAwardPracticeXp = (earnedXp: number) => {
    setProgress((prev) =>
      awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
    );
  };

  const handleCompleteTimedChallenge = useCallback(
    (earnedXp: number, studySeconds: number) => {
      setProgress((prev) => {
        const withXp =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        return recordStudySeconds(withXp, studySeconds);
      });
    },
    []
  );

  const handleCompleteWordSearch = useCallback(
    (levelId: string, earnedXp: number, studySeconds: number) => {
      setProgress((prev) => {
        const base =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        const timed = recordStudySeconds(base, studySeconds);
        const existing = timed.completedWordSearchIds ?? [];
        if (existing.includes(levelId)) return timed;
        return {
          ...timed,
          completedWordSearchIds: [...existing, levelId],
        };
      });
    },
    []
  );

  const handleCompleteCrossword = useCallback(
    (levelId: string, earnedXp: number, studySeconds: number) => {
      setProgress((prev) => {
        const base =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        const timed = recordStudySeconds(base, studySeconds);
        const existing = timed.completedCrosswordIds ?? [];
        if (existing.includes(levelId)) return timed;
        return {
          ...timed,
          completedCrosswordIds: [...existing, levelId],
        };
      });
    },
    []
  );

  const handleCompleteWordle = useCallback(
    (levelId: string, earnedXp: number, studySeconds: number, isDaily: boolean) => {
      const todayIso = getTodayIsoDate();
      setProgress((prev) => {
        const base =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        const timed = recordStudySeconds(base, studySeconds);
        const existing = timed.completedWordleIds ?? [];
        const updatedIds = existing.includes(levelId) ? existing : [...existing, levelId];
        return {
          ...timed,
          completedWordleIds: updatedIds,
          wordleDailySolvedDate: isDaily ? todayIso : timed.wordleDailySolvedDate ?? null,
        };
      });
    },
    []
  );

  const handleCompleteBlitz = useCallback(
    (levelId: string, earnedXp: number, studySeconds: number) => {
      setProgress((prev) => {
        const base =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        const timed = recordStudySeconds(base, studySeconds);
        const existing = timed.completedBlitzIds ?? [];
        if (existing.includes(levelId)) return timed;
        return {
          ...timed,
          completedBlitzIds: [...existing, levelId],
        };
      });
    },
    []
  );

  const handleCompleteArticles = useCallback(
    (levelId: string, earnedXp: number, studySeconds: number) => {
      setProgress((prev) => {
        const base =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        const timed = recordStudySeconds(base, studySeconds);
        const existing = timed.completedArticlesIds ?? [];
        if (existing.includes(levelId)) return timed;
        return {
          ...timed,
          completedArticlesIds: [...existing, levelId],
        };
      });
    },
    []
  );

  const handleCompleteIceBridge = useCallback(
    (levelId: string, earnedXp: number, studySeconds: number) => {
      setProgress((prev) => {
        const base =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        const timed = recordStudySeconds(base, studySeconds);
        const existing = timed.completedIceBridgeIds ?? [];
        if (existing.includes(levelId)) return timed;
        return {
          ...timed,
          completedIceBridgeIds: [...existing, levelId],
        };
      });
    },
    []
  );

  const handleCompleteWordtrisTarget = useCallback(
    (levelId: string, earnedXp: number, studySeconds: number) => {
      setProgress((prev) => {
        const base =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        const timed = recordStudySeconds(base, studySeconds);
        const existing = timed.completedWordtrisTargetIds ?? [];
        if (existing.includes(levelId)) return timed;
        return {
          ...timed,
          completedWordtrisTargetIds: [...existing, levelId],
        };
      });
    },
    []
  );

  const handleCompleteWordtrisFree = useCallback(
    (levelId: string, earnedXp: number, studySeconds: number) => {
      setProgress((prev) => {
        const base =
          earnedXp > 0
            ? awardCoffeeBeans(applyPracticeXp(prev, earnedXp), calculateBeansForXp(earnedXp))
            : prev;
        const timed = recordStudySeconds(base, studySeconds);
        const existing = timed.completedWordtrisFreeIds ?? [];
        if (existing.includes(levelId)) return timed;
        return {
          ...timed,
          completedWordtrisFreeIds: [...existing, levelId],
        };
      });
    },
    []
  );

  const handleRateVocabWord = (wordKey: string, rating: SrsRating) => {
    setProgress((prev) => rateVocabSrsItem(prev, wordKey, rating));
  };

  const handleOpenVocabModal = (tab: 'list' | 'flashcards' = 'list') => {
    setVocabModalTab(tab);
    setActiveTab('vocab');
    window.scrollTo({ top: 0, left: 0 });
  };

  const handleOpenTutorial = () => {
    setActiveTab('learn');
    window.scrollTo({ top: 0, left: 0 });
    setIsTutorialOpen(true);
  };

  const handleCompleteLesson = (
    earnedXp: number,
    accuracyPercent: number,
    passedLegendary?: boolean
  ): number => {
    const beansEarned = calculateBeansForXp(earnedXp, accuracyPercent === 100);
    if (activeJumpSectionNumber !== null) {
      if (accuracyPercent >= 75) {
        const nextState = awardCoffeeBeans(
          applySectionJumpCompletion(
            progress,
            activeModule.nodes,
            activeJumpSectionNumber,
            earnedXp,
            accuracyPercent
          ),
          beansEarned
        );
        setProgress(nextState);
        return nextState.streak;
      }
      const nextState = awardCoffeeBeans(applyPracticeXp(progress, 5), calculateBeansForXp(5));
      setProgress(nextState);
      return nextState.streak;
    }
    if (isRecoverySession) {
      const nextState = awardCoffeeBeans(earnHeart(applyPracticeXp(progress, earnedXp)), beansEarned);
      setProgress(nextState);
      return nextState.streak;
    }
    if (isMistakeSession || isListeningSession || isSpeakingSession) {
      const nextState = awardCoffeeBeans(applyPracticeXp(progress, earnedXp), beansEarned);
      setProgress(nextState);
      return nextState.streak;
    }
    if (activeDailyRefreshSlotId) {
      const nextState = awardCoffeeBeans(
        applyDailyRefreshSlotCompletion(
          progress,
          activeDailyRefreshSlotId,
          earnedXp,
          accuracyPercent
        ),
        beansEarned
      );
      setProgress(nextState);
      return nextState.streak;
    }
    if (!activeLessonNode) return progress.streak;
    if (isLegendarySession) {
      const baseNext = passedLegendary
        ? applyLegendaryCompletion(progress, activeLessonNode.id, earnedXp, accuracyPercent)
        : applyPracticeXp(progress, earnedXp);
      const nextState = awardCoffeeBeans(baseNext, beansEarned + (passedLegendary ? 10 : 0));
      setProgress(nextState);
      return nextState.streak;
    }
    const nextState = awardCoffeeBeans(
      applyLessonCompletion(
        progress,
        activeLessonNode.id,
        earnedXp,
        accuracyPercent
      ),
      beansEarned
    );
    setProgress(nextState);
    return nextState.streak;
  };

  const handleCompleteStory = (earnedXp: number, accuracyPercent: number): number => {
    if (!activeStoryNode) return progress.streak;
    const beansEarned = calculateBeansForXp(earnedXp, accuracyPercent === 100);
    if (activeDailyRefreshSlotId) {
      const nextState = awardCoffeeBeans(
        applyDailyRefreshSlotCompletion(
          progress,
          activeDailyRefreshSlotId,
          earnedXp,
          accuracyPercent
        ),
        beansEarned
      );
      setProgress(nextState);
      return nextState.streak;
    }
    const nextState = awardCoffeeBeans(
      applyLessonCompletion(
        progress,
        activeStoryNode.id,
        earnedXp,
        accuracyPercent
      ),
      beansEarned
    );
    setProgress(nextState);
    return nextState.streak;
  };

  const handleStartMistakeReview = () => {
    if (mistakeExercises.length === 0) return;
    const syntheticNode: PathNode = {
      id: 'practice-mistakes',
      moduleId: activeModule.id,
      order: 0,
      kind: 'review',
      title: 'Powtórka błędów',
      subtitle: 'Utrwalenie trudniejszych zwrotów',
      xpReward: 15,
      grammarFocus: 'Powtórka wcześniej błędnych odpowiedzi',
      exercises: mistakeExercises,
    };
    setActiveJumpSectionNumber(null);
    setIsRecoverySession(false);
    setIsListeningSession(false);
    setIsSpeakingSession(false);
    setIsLegendarySession(false);
    setIsMistakeSession(true);
    playLessonStartSound(progress.soundEnabled);
    setActiveLessonNode(syntheticNode);
  };

  const handleStartListeningPractice = () => {
    const listeningExercises = buildListeningPracticeExercises(activeModule, 5);
    if (listeningExercises.length === 0) return;
    const syntheticNode: PathNode = {
      id: `practice-listening-${activeModule.id}`,
      moduleId: activeModule.id,
      order: 0,
      kind: 'review',
      title: `Trening słuchu · Moduł ${activeModule.number}`,
      subtitle: 'Ćwiczenia rozumienia ze słuchu (tempo normalne i wolne)',
      xpReward: 15,
      grammarFocus: 'Rozumienie ze słuchu i budowanie zdań ze słyszenia',
      exercises: listeningExercises,
    };
    setActiveJumpSectionNumber(null);
    setIsRecoverySession(false);
    setIsMistakeSession(false);
    setIsSpeakingSession(false);
    setIsLegendarySession(false);
    setIsListeningSession(true);
    playLessonStartSound(progress.soundEnabled);
    setActiveLessonNode(syntheticNode);
  };

  const handleStartSpeakingPractice = () => {
    const speakingExercises = buildSpeakingPracticeExercises(activeModule, 5);
    if (speakingExercises.length === 0) return;
    const syntheticNode: PathNode = {
      id: `practice-speaking-${activeModule.id}`,
      moduleId: activeModule.id,
      order: 0,
      kind: 'review',
      title: `Trening wymowy · Moduł ${activeModule.number}`,
      subtitle: 'Ćwiczenia mówienia po włosku do mikrofonu',
      xpReward: 15,
      grammarFocus: 'Płynność mówienia i poprawna wymowa it-IT',
      exercises: speakingExercises,
    };
    setActiveJumpSectionNumber(null);
    setIsRecoverySession(false);
    setIsMistakeSession(false);
    setIsListeningSession(false);
    setIsLegendarySession(false);
    setIsSpeakingSession(true);
    playLessonStartSound(progress.soundEnabled);
    setActiveLessonNode(syntheticNode);
  };

  const handleStartHeartRecovery = () => {
    const recoveryExercises = getHeartRecoveryExercises(
      activeModules,
      activeModule.id,
      3
    );
    if (recoveryExercises.length === 0) return;
    const syntheticNode: PathNode = {
      id: 'heart-recovery',
      moduleId: activeModule.id,
      order: 0,
      kind: 'review',
      title: 'Trening o serce',
      subtitle: 'Ukończ 3 krótkie zadania, aby odzyskać +1 życie',
      xpReward: 5,
      grammarFocus: 'Powtórka podstawowych zwrotów',
      exercises: recoveryExercises,
    };
    setActiveJumpSectionNumber(null);
    setIsMistakeSession(false);
    setIsListeningSession(false);
    setIsSpeakingSession(false);
    setIsLegendarySession(false);
    setIsRecoverySession(true);
    playLessonStartSound(progress.soundEnabled);
    setActiveLessonNode(syntheticNode);
  };

  const handleStartLegendary = (node: PathNode) => {
    const legendaryExercises = buildLegendaryExercises(node);
    if (legendaryExercises.length === 0) return;
    const legendaryNode: PathNode = {
      ...node,
      title: `Poziom Legendarny: ${node.title}`,
      xpReward: node.xpReward * 2,
      exercises: legendaryExercises,
    };
    setActiveJumpSectionNumber(null);
    setIsMistakeSession(false);
    setIsListeningSession(false);
    setIsSpeakingSession(false);
    setIsRecoverySession(false);
    setIsLegendarySession(true);
    playLessonStartSound(progress.soundEnabled);
    setActiveLessonNode(legendaryNode);
  };

  const handleStartSectionJumpTest = (sectionNumber: number) => {
    if (!jumpTargetSection) return;
    if (progress.hearts <= 0) {
      setJumpTargetSection(null);
      setIsHeartsModalOpen(true);
      return;
    }
    const exercises = getJumpTestExercisesForSection(
      jumpTargetSection.module,
      sectionNumber,
      5
    );
    if (exercises.length === 0) return;
    const syntheticNode: PathNode = {
      id: `jump-sec-${sectionNumber}`,
      moduleId: jumpTargetSection.module.id,
      order: 0,
      sectionNumber,
      sectionTitle: jumpTargetSection.sectionTitle,
      kind: 'review',
      title: `Sekcja ${sectionNumber}: ${jumpTargetSection.sectionTitle}`,
      subtitle: 'Test sprawdzający odblokowanie sekcji',
      xpReward: 25,
      grammarFocus: `Test sprawdzający znajomość materiału do Sekcji ${sectionNumber}`,
      exercises,
    };
    setJumpTargetSection(null);
    setIsMistakeSession(false);
    setIsListeningSession(false);
    setIsSpeakingSession(false);
    setIsRecoverySession(false);
    setIsLegendarySession(false);
    setActiveJumpSectionNumber(sectionNumber);
    playLessonStartSound(progress.soundEnabled);
    setActiveLessonNode(syntheticNode);
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const handleSelectCourse = (courseId: CourseLanguageId) => {
    const nextCourse = resolveActiveCourseId(courseId);
    if (nextCourse === activeCourseId) return;
    // Save current course progress before switching storage slot
    saveProgress(progress, activeCourseId);
    const loaded = loadProgress(nextCourse);
    setSpeechLanguage(getCourseSpeechLang(nextCourse));
    setSelectedLoginCourseId(nextCourse);
    setProfile((prev) => (prev ? { ...prev, activeCourseId: nextCourse } : prev));
    setProgress({
      ...loaded,
      theme: progress.theme,
      soundEnabled: progress.soundEnabled,
    });
    setActiveLessonNode(null);
    setActiveStoryNode(null);
    setActiveJumpSectionNumber(null);
    setIsMistakeSession(false);
    setIsListeningSession(false);
    setIsSpeakingSession(false);
    setIsRecoverySession(false);
    setIsLegendarySession(false);
    setActiveTab('learn');
    window.scrollTo({ top: 0, left: 0 });
  };

  const handleLogout = () => {
    setActiveLessonNode(null);
    setActiveStoryNode(null);
    setActiveJumpSectionNumber(null);
    setActiveTab('learn');
    setProfile(null);
    window.scrollTo({ top: 0, left: 0 });
  };

  const handleResetProgress = () => {
    setProgress((prev) => ({
      ...createInitialProgress(activeCourseId),
      theme: prev.theme,
      soundEnabled: prev.soundEnabled,
    }));
  };

  if (isBooting) {
    return (
      <>
        <StartupSplash />
        <OfflineIndicator />
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <LoginScreen
          theme={progress.theme}
          soundEnabled={progress.soundEnabled}
          activeCourseId={activeCourseId}
          onToggleTheme={handleToggleTheme}
          onOpenCourses={() => setIsCourseModalOpen(true)}
          onLogin={(newProfile) => {
            setProfile(newProfile);
            setActiveTab('learn');
            if (
              shouldShowTutorialOnFirstLaunch({
                hasProfile: true,
                autostart,
                hasCompleted: hasCompletedTutorial(),
                forceTutorialParam: forceTutorial,
              })
            ) {
              setIsTutorialOpen(true);
            }
            window.scrollTo({ top: 0, left: 0 });
          }}
        />
        <CourseSelectorModal
          isOpen={isCourseModalOpen}
          activeCourseId={activeCourseId}
          soundEnabled={progress.soundEnabled}
          onSelectCourse={handleSelectCourse}
          onClose={() => setIsCourseModalOpen(false)}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (isTimedChallengeOpen) {
    return (
      <>
        <TimedChallengePlayer
          modules={activeModules}
          activeModule={activeModule}
          soundEnabled={progress.soundEnabled}
          onCompleteTimed={handleCompleteTimedChallenge}
          onExit={() => setIsTimedChallengeOpen(false)}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (activeStoryNode) {
    return (
      <>
        <StoryPlayer
          key={activeStoryNode.id}
          node={activeStoryNode}
          streak={progress.streak}
          soundEnabled={progress.soundEnabled}
          onCompleteStory={handleCompleteStory}
          onExit={() => {
            setActiveStoryNode(null);
            setActiveDailyRefreshSlotId(null);
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (activeLessonNode) {
    return (
      <>
        <LessonPlayer
          key={`${activeCourseId}-${activeLessonNode.id}-${activeDailyRefreshSlotId ?? (isLegendarySession ? 'leg' : isRecoverySession ? 'rec' : activeJumpSectionNumber !== null ? 'jmp' : 'std')}`}
          node={activeLessonNode}
          courseId={activeCourseId}
          hearts={progress.hearts}
          maxHearts={progress.maxHearts}
          streak={progress.streak}
          soundEnabled={progress.soundEnabled}
          isRecoveryMode={isRecoverySession}
          isJumpTest={activeJumpSectionNumber !== null}
          isLegendaryMode={isLegendarySession}
          onAddStudySeconds={handleAddStudySeconds}
          onDeductHeart={handleDeductHeart}
          onStartHeartRecovery={handleStartHeartRecovery}
          onRecordMistake={handleRecordMistake}
          onResolveMistake={handleResolveMistake}
          onCompleteLesson={handleCompleteLesson}
          onExit={() => {
            setActiveLessonNode(null);
            setIsMistakeSession(false);
            setIsListeningSession(false);
            setIsSpeakingSession(false);
            setIsRecoverySession(false);
            setIsLegendarySession(false);
            setActiveDailyRefreshSlotId(null);
            setActiveJumpSectionNumber(null);
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  const activeNavKey: BottomNavActiveKey =
    activeTab === 'season' ? 'learn' : activeTab;

  const miniGamesSolvedCount =
    (progress.completedWordSearchIds?.length ?? 0) +
    (progress.completedCrosswordIds?.length ?? 0) +
    (progress.completedWordleIds?.length ?? 0) +
    (progress.completedBlitzIds?.length ?? 0) +
    (progress.completedArticlesIds?.length ?? 0) +
    (progress.completedIceBridgeIds?.length ?? 0) +
    (progress.completedWordtrisTargetIds?.length ?? 0) +
    (progress.completedWordtrisFreeIds?.length ?? 0);
  const miniGamesTotalCount =
    WORD_SEARCH_LEVELS.length +
    CROSSWORD_LEVELS.length +
    WORDLE_LEVELS.length +
    BLITZ_LEVELS.length +
    ARTICLES_LEVELS.length +
    getIceBridgeLevels(activeCourseId).length +
    activeModules.length * 2;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col dune-canvas text-[#1E1810] dark:text-[#F4ECE0] transition-colors">
      {progress.theme === 'winter' && <WinterSnowOverlay />}
      <TopHud
        profile={profile}
        activeTab={
          activeTab === 'learn' || activeTab === 'quests' || activeTab === 'profile'
            ? activeTab
            : 'learn'
        }
        courseScore={courseScore}
        streak={progress.streak}
        xp={progress.xp}
        hearts={progress.hearts}
        maxHearts={progress.maxHearts}
        theme={progress.theme}
        soundEnabled={progress.soundEnabled}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, left: 0 });
        }}
        onOpenCourseModal={() => setIsCourseModalOpen(true)}
        onOpenHeartsModal={() => setIsHeartsModalOpen(true)}
        onOpenTutorial={handleOpenTutorial}
        onToggleTheme={handleToggleTheme}
        onToggleSound={handleToggleSound}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-4 sm:pt-7 pb-28 lg:pb-10 min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          {/* Desktop Left Icon Rail (Duolingo Web Style) */}
          <aside
            aria-label="Menu boczne"
            className="hidden lg:flex lg:col-span-3 flex-col gap-1.5 sticky top-20"
          >
            {(
              [
                {
                  key: 'learn' as const,
                  label: 'Nauka',
                  icon: <Home className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80]" aria-hidden="true" />,
                  activeClass:
                    'bg-[#E7F5DC] dark:bg-[#172B12] border-[#15803D]/55 dark:border-[#4ADE80]/55 text-[#15803D] dark:text-[#4ADE80]',
                  onClick: () => {
                    setActiveTab('learn');
                    window.scrollTo({ top: 0, left: 0 });
                  },
                },
                {
                  key: 'quests' as const,
                  label: 'Misje',
                  tourId: 'nav-quests',
                  icon: <Gift className="w-5 h-5 text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />,
                  activeClass:
                    'bg-[#FEF3C7] dark:bg-[#2F210B] border-[#D97706]/55 dark:border-[#FBBF24]/55 text-[#B45309] dark:text-[#FBBF24]',
                  badge: hasClaimableQuests ? 'Nagroda' : undefined,
                  onClick: () => {
                    setActiveTab('quests');
                    window.scrollTo({ top: 0, left: 0 });
                  },
                },
                {
                  key: 'minigames' as const,
                  label: 'Mini-gry',
                  testId: 'sidebar-minigames-btn',
                  icon: <Gamepad2 className="w-5 h-5 text-[#7C3AED] dark:text-[#C084FC] duo:text-[#1CB0F6] winter:text-[#0284C7]" aria-hidden="true" />,
                  activeClass:
                    'bg-[#F3E8FF] dark:bg-[#2A153B] duo:bg-[#DDF4FF] winter:bg-[#E0F2FE] border-[#7C3AED]/55 dark:border-[#C084FC]/55 duo:border-[#1CB0F6] winter:border-[#38BDF8] text-[#6D28D9] dark:text-[#C084FC] duo:text-[#1899D6] winter:text-[#0369A1]',
                  meta: `${miniGamesSolvedCount}/${miniGamesTotalCount}`,
                  onClick: () => {
                    setMiniGamesInitialTab(null);
                    setActiveTab('minigames');
                    window.scrollTo({ top: 0, left: 0 });
                  },
                },
                {
                  key: 'practice' as const,
                  label: 'Ćwiczenia',
                  tourId: 'action-practice',
                  icon: <Dumbbell className="w-5 h-5 text-[#E11D48] dark:text-[#FB7185]" aria-hidden="true" />,
                  activeClass:
                    'bg-[#FFE4E6] dark:bg-[#33131A] border-[#BE123C]/55 dark:border-[#FB7185]/55 text-[#BE123C] dark:text-[#FB7185]',
                  meta:
                    progress.mistakeExerciseIds.length > 0
                      ? `${progress.mistakeExerciseIds.length}`
                      : undefined,
                  onClick: () => {
                    setActiveTab('practice');
                    window.scrollTo({ top: 0, left: 0 });
                  },
                },
                {
                  key: 'vocab' as const,
                  label: 'Słownik',
                  tourId: 'action-vocab',
                  icon: <Layers className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true" />,
                  activeClass:
                    'bg-[#E0F2FE] dark:bg-[#0D273A] border-[#0284C7]/55 dark:border-[#38BDF8]/55 text-[#0369A1] dark:text-[#38BDF8]',
                  meta:
                    learnedVocabStats.dueCount > 0
                      ? `${learnedVocabStats.dueCount} SRS`
                      : `${learnedVocabStats.totalCount}`,
                  onClick: () => handleOpenVocabModal(learnedVocabStats.dueCount > 0 ? 'flashcards' : 'list'),
                },
                {
                  key: 'grammar' as const,
                  label: 'Gramatyka',
                  tourId: 'action-grammar',
                  icon: <BookOpen className="w-5 h-5 text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />,
                  activeClass:
                    'bg-[#FFEDD5] dark:bg-[#311C0D] border-[#C2621A]/55 dark:border-[#F59E0B]/55 text-[#9A481B] dark:text-[#F59E0B]',
                  onClick: () => {
                    setActiveTab('grammar');
                    window.scrollTo({ top: 0, left: 0 });
                  },
                },
                {
                  key: 'profile' as const,
                  label: 'Profil',
                  icon: <User className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true" />,
                  activeClass:
                    'bg-[#E0F2FE] dark:bg-[#0D273A] border-[#0284C7]/55 dark:border-[#38BDF8]/55 text-[#0369A1] dark:text-[#38BDF8]',
                  onClick: () => {
                    setActiveTab('profile');
                    window.scrollTo({ top: 0, left: 0 });
                  },
                },
              ]
            ).map((navItem) => {
              const isActive = activeNavKey === navItem.key;
              return (
                <button
                  key={navItem.key}
                  type="button"
                  data-tour-id={navItem.tourId}
                  data-testid={navItem.testId}
                  onClick={() => {
                    playClickSound(progress.soundEnabled);
                    navItem.onClick();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[58px] px-4 py-3 rounded-2xl border-2 flex items-center justify-between gap-2 text-[15px] font-black tracking-wide uppercase transition-colors cursor-pointer ${
                    isActive
                      ? navItem.activeClass
                      : 'border-transparent text-[#4A3B2B] dark:text-[#D1C1AA] hover:bg-[#EFE4D0]/85 dark:hover:bg-[#1E1914]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    {navItem.icon}
                    <span className="truncate">{navItem.label}</span>
                  </span>
                  {navItem.badge ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] shrink-0" aria-label="Dostępna nagroda" />
                  ) : navItem.meta ? (
                    <span className="text-[11px] font-extrabold text-[#7D684E] dark:text-[#B8A58C] tabular-nums shrink-0">
                      {navItem.meta}
                    </span>
                  ) : null}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                playClickSound(progress.soundEnabled);
                handleOpenTutorial();
              }}
              className="mt-1 w-full min-h-[56px] px-4 py-3 rounded-2xl border-2 border-transparent flex items-center gap-3 text-[15px] font-black tracking-wide uppercase text-[#6B5A45] dark:text-[#B8A58C] hover:bg-[#EFE4D0]/85 dark:hover:bg-[#1E1914] cursor-pointer transition-colors"
            >
              <HelpCircle className="w-5 h-5 text-[#9E491B] dark:text-[#F59E0B]" aria-hidden="true" />
              <span>Samouczek</span>
            </button>
          </aside>

          {/* Center Primary Column (Path / Quests / Profile) */}
          <div
            className={`min-w-0 ${
              activeTab === 'learn' ? 'lg:col-span-5 xl:col-span-6' : 'lg:col-span-9'
            }`}
          >
            {activeTab === 'season' ? (
              <SeasonHubView
                progress={progress}
                subTab={seasonSubTab}
                onChangeSubTab={setSeasonSubTab}
                onBackToPath={() => {
                  setActiveTab('learn');
                  window.scrollTo({ top: 0, left: 0 });
                }}
                onClaimTierReward={handleClaimSeasonTierReward}
                onClaimAllRewards={handleClaimAllSeasonRewards}
                onUnlockGoldPass={handleUnlockGoldPass}
                onBuyShopItem={handleBuyShopItem}
                onToggleCafeItem={handleToggleCafeItem}
                onEquipPathSkin={handleEquipPathSkin}
                onEquipTitle={handleEquipTitle}
              />
            ) : activeTab === 'profile' ? (
              <ProfileView
                profile={profile}
                progress={progress}
                modules={activeModules}
                onUpdateProfile={handleUpdateProfile}
                onOpenCourses={() => setIsCourseModalOpen(true)}
                onOpenTutorial={handleOpenTutorial}
                onLogout={handleLogout}
                onResetProgress={handleResetProgress}
                onBackToPath={() => {
                  setActiveTab('learn');
                  window.scrollTo({ top: 0, left: 0 });
                }}
              />
            ) : activeTab === 'quests' ? (
              <QuestsView
                progress={progress}
                onClaimQuest={handleClaimDailyQuest}
                onBackToPath={() => {
                  setActiveTab('learn');
                  window.scrollTo({ top: 0, left: 0 });
                }}
              />
            ) : activeTab === 'minigames' ? (
              <MiniGamesHub
                key={`minigames-${activeCourseId}-${miniGamesInitialTab ?? 'hub'}`}
                variant="page"
                courseId={activeCourseId}
                initialGame={miniGamesInitialTab}
                modules={activeModules}
                activeModuleId={activeModule.id}
                progress={progress}
                onCompleteWordSearch={handleCompleteWordSearch}
                onCompleteCrossword={handleCompleteCrossword}
                onCompleteWordle={handleCompleteWordle}
                onCompleteBlitz={handleCompleteBlitz}
                onCompleteArticles={handleCompleteArticles}
                onCompleteIceBridge={handleCompleteIceBridge}
                onCompleteWordtrisTarget={handleCompleteWordtrisTarget}
                onCompleteWordtrisFree={handleCompleteWordtrisFree}
                onClose={() => {
                  setActiveTab('learn');
                  window.scrollTo({ top: 0, left: 0 });
                }}
              />
            ) : activeTab === 'practice' ? (
              <PracticeHubModal
                isOpen
                variant="page"
                activeModule={activeModule}
                mistakeExercises={mistakeExercises}
                dueVocabCount={learnedVocabStats.dueCount}
                soundEnabled={progress.soundEnabled}
                onStartMistakeReview={handleStartMistakeReview}
                onStartListeningPractice={handleStartListeningPractice}
                onStartSpeakingPractice={handleStartSpeakingPractice}
                onStartTimedChallenge={() => setIsTimedChallengeOpen(true)}
                onStartMicroDrill={() => setIsMicroDrillOpen(true)}
                onOpenMiniGames={(game) => {
                  setMiniGamesInitialTab(game ?? null);
                  setActiveTab('minigames');
                  window.scrollTo({ top: 0, left: 0 });
                }}
                onAwardPracticeXp={handleAwardPracticeXp}
                onOpenGrammarGuide={() => {
                  setActiveTab('grammar');
                  window.scrollTo({ top: 0, left: 0 });
                }}
                onOpenVocabModal={handleOpenVocabModal}
                onClose={() => {
                  setActiveTab('learn');
                  window.scrollTo({ top: 0, left: 0 });
                }}
              />
            ) : activeTab === 'vocab' ? (
              <VocabSrsModal
                isOpen
                variant="page"
                initialTab={vocabModalTab}
                modules={activeModules}
                progress={progress}
                onRateWord={handleRateVocabWord}
                onAwardXp={handleAwardPracticeXp}
                onClose={() => {
                  setActiveTab('learn');
                  window.scrollTo({ top: 0, left: 0 });
                }}
              />
            ) : activeTab === 'grammar' ? (
              <GrammarGuideModal
                isOpen
                variant="page"
                rules={activeGrammarGuide}
                languageLabel={activeLanguageCopy.genitivePl}
                onClose={() => {
                  setActiveTab('learn');
                  window.scrollTo({ top: 0, left: 0 });
                }}
              />
            ) : showDailyRefresh ? (
              <DailyRefreshRing
                ringNodes={dailyRefreshNodes}
                progress={progress}
                soundEnabled={progress.soundEnabled}
                isFullCourseCompleted={fullCourseCompleted}
                scopeTitle={dailyRefreshScopeTitle}
                onStartSlot={handleStartDailyRefreshSlot}
                onClaimBonus={handleClaimDailyRefreshBonus}
                onOpenModuleModal={() => setIsModuleModalOpen(true)}
                onBackToModulePath={() => setDailyRefreshViewPref('closed')}
              />
            ) : (
              <LearningPath
                module={activeModule}
                progress={progress}
                soundEnabled={progress.soundEnabled}
                isModuleCompleted={activeModuleCompleted}
                isFullCourseCompleted={fullCourseCompleted}
                onOpenDailyRefresh={handleOpenDailyRefresh}
                onStartLesson={(node) => {
                  if (progress.hearts <= 0) {
                    setIsHeartsModalOpen(true);
                    return;
                  }
                  setActiveJumpSectionNumber(null);
                  setIsMistakeSession(false);
                  setIsListeningSession(false);
                  setIsSpeakingSession(false);
                  setIsRecoverySession(false);
                  setIsLegendarySession(false);
                  setActiveDailyRefreshSlotId(null);
                  playLessonStartSound(progress.soundEnabled);
                  setActiveLessonNode(node);
                }}
                onStartLegendary={handleStartLegendary}
                onStartStory={(node) => {
                  setActiveDailyRefreshSlotId(null);
                  playLessonStartSound(progress.soundEnabled);
                  setActiveStoryNode(node);
                }}
                onClaimChest={handleClaimChest}
                onOpenSeason={() => handleOpenSeasonTab('pass')}
                onOpenCafe={() => handleOpenSeasonTab('cafe')}
                onJumpToSection={(sectionNumber, sectionTitle) => {
                  setJumpTargetSection({
                    module: activeModule,
                    sectionNumber,
                    sectionTitle,
                  });
                }}
                onOpenModuleModal={() => setIsModuleModalOpen(true)}
                onStartTimedChallenge={() => setIsTimedChallengeOpen(true)}
                onStartMicroDrill={() => setIsMicroDrillOpen(true)}
              />
            )}
          </div>

          {/* Right Sidebar (Desktop Stats & Quick Sprints) */}
          {activeTab === 'learn' && (
            <div className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 min-w-0">
              <SidebarStats
                activeModule={activeModule}
                progress={progress}
                onChangeDailyGoal={handleChangeDailyGoal}
                onStartTimedChallenge={() => setIsTimedChallengeOpen(true)}
                onStartMicroDrill={() => setIsMicroDrillOpen(true)}
              />
            </div>
          )}
        </div>
      </main>

      <BottomNav
        activeItem={activeNavKey}
        hasClaimableQuests={hasClaimableQuests}
        theme={progress.theme}
        soundEnabled={progress.soundEnabled}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, left: 0 });
        }}
        onOpenMiniGames={() => {
          setMiniGamesInitialTab(null);
          setActiveTab('minigames');
          window.scrollTo({ top: 0, left: 0 });
        }}
        onOpenPracticeHub={() => {
          setActiveTab('practice');
          window.scrollTo({ top: 0, left: 0 });
        }}
        onOpenVocabModal={() =>
          handleOpenVocabModal(learnedVocabStats.dueCount > 0 ? 'flashcards' : 'list')
        }
        onOpenGrammarGuide={() => {
          setActiveTab('grammar');
          window.scrollTo({ top: 0, left: 0 });
        }}
      />

      <JumpSectionModal
        isOpen={Boolean(jumpTargetSection)}
        sectionNumber={jumpTargetSection?.sectionNumber ?? null}
        sectionTitle={jumpTargetSection?.sectionTitle ?? ''}
        soundEnabled={progress.soundEnabled}
        onStartTest={handleStartSectionJumpTest}
        onClose={() => setJumpTargetSection(null)}
      />

      <CourseSelectorModal
        isOpen={isCourseModalOpen}
        activeCourseId={profile.activeCourseId}
        soundEnabled={progress.soundEnabled}
        onSelectCourse={handleSelectCourse}
        onClose={() => setIsCourseModalOpen(false)}
      />

      <ModuleModal
        isOpen={isModuleModalOpen}
        modules={activeModules}
        activeModuleId={activeModule.id}
        progress={progress}
        showDailyRefreshOption={fullCourseCompleted || completedModules.length > 0}
        onOpenDailyRefresh={handleOpenDailyRefresh}
        onSelectModule={handleSelectModule}
        onClose={() => setIsModuleModalOpen(false)}
      />

      <MicroDrillModal
        isOpen={isMicroDrillOpen}
        modules={activeModules}
        progress={progress}
        soundEnabled={progress.soundEnabled}
        onCompleteDrill={handleCompleteTimedChallenge}
        onClose={() => setIsMicroDrillOpen(false)}
      />

      <HeartsModal
        isOpen={isHeartsModalOpen}
        progress={progress}
        onStartHeartPractice={handleStartHeartRecovery}
        onClose={() => setIsHeartsModalOpen(false)}
      />

      <PandaTutorialModal
        isOpen={isTutorialOpen}
        soundEnabled={progress.soundEnabled}
        displayName={profile.displayName}
        onComplete={() => {
          markTutorialCompleted();
          setIsTutorialOpen(false);
        }}
      />

      <DailyWarmupModal
        isOpen={isWarmupOpen}
        modules={activeModules}
        progress={progress}
        todayIso={todayIso}
        soundEnabled={progress.soundEnabled}
        onComplete={() => {
          setProgress((prev) => applyDailyWarmupCompletion(prev, getTodayIsoDate()));
        }}
        onDismiss={() => {
          setProgress((prev) => dismissDailyWarmupForToday(prev, getTodayIsoDate()));
          setIsWarmupOpen(false);
        }}
      />

      <OfflineIndicator />
    </div>
  );
}
