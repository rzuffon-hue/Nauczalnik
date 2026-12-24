import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Check,
  ChevronRight,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CourseModule } from '../types/course';
import {
  ARTICLE_BUCKETS,
  ARTICLES_LEVELS,
  ArticleBucket,
  ArticlesLevel,
  calculateArticlesXp,
  formatArticleWithNoun,
} from '../utils/articlesGameLogic';
import {
  StageRetryState,
  advanceRetryToNextExercise,
  createStageRetryState,
  evaluateStageAttempt,
  getCorrectedMistakeSummary,
} from '../utils/stageRetryLogic';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playWrongSound,
} from '../utils/soundEffects';
import { isSpeechSupported, speakItalian } from '../utils/speech';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ConfettiBurst } from './ConfettiBurst';

interface ArticlesSortGameProps {
  modules?: CourseModule[];
  activeModuleId?: string;
  initialModuleFilter?: string;
  completedLevelIds: string[];
  soundEnabled: boolean;
  onCompleteLevel: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onBackToHub: () => void;
}

const BUCKET_STYLE: Record<
  ArticleBucket,
  { base: string; badge: string; text: string }
> = {
  il: {
    base: 'bg-[#E0F2FE] hover:bg-[#BAE6FD] dark:bg-[#0C2E42] dark:hover:bg-[#113D57] border-[#0284C7] border-b-[#075985] text-[#0C4A6E] dark:text-[#E0F2FE]',
    badge: 'bg-[#0284C7] text-white',
    text: 'text-[#0369A1] dark:text-[#7DD3FC]',
  },
  la: {
    base: 'bg-[#FFE4E6] hover:bg-[#FECDD3] dark:bg-[#3A141D] dark:hover:bg-[#4C1A26] border-[#E11D48] border-b-[#9F1239] text-[#881337] dark:text-[#FFE4E6]',
    badge: 'bg-[#E11D48] text-white',
    text: 'text-[#BE123C] dark:text-[#FDA4AF]',
  },
  lo: {
    base: 'bg-[#FEF3C7] hover:bg-[#FDE68A] dark:bg-[#36240C] dark:hover:bg-[#473010] border-[#D97706] border-b-[#92400E] text-[#78350F] dark:text-[#FEF3C7]',
    badge: 'bg-[#D97706] text-white',
    text: 'text-[#B45309] dark:text-[#FCD34D]',
  },
  l: {
    base: 'bg-[#DCFCE7] hover:bg-[#BBF7D0] dark:bg-[#10301D] dark:hover:bg-[#164228] border-[#15803D] border-b-[#14532D] text-[#14532D] dark:text-[#DCFCE7]',
    badge: 'bg-[#15803D] text-white',
    text: 'text-[#15803D] dark:text-[#6EE7B7]',
  },
};

export const ArticlesSortGame: React.FC<ArticlesSortGameProps> = ({
  modules = [],
  activeModuleId,
  initialModuleFilter = 'all',
  completedLevelIds,
  soundEnabled,
  onCompleteLevel,
  onBackToHub,
}) => {
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter || 'all');

  const initialIndex = useMemo(() => {
    const pool =
      initialModuleFilter && initialModuleFilter !== 'all'
        ? ARTICLES_LEVELS.filter((lvl) => lvl.moduleId === initialModuleFilter)
        : ARTICLES_LEVELS;
    const firstOpen = pool.find((lvl) => !completedLevelIds.includes(lvl.id));
    const chosen = firstOpen ?? pool[0] ?? ARTICLES_LEVELS[0];
    return ARTICLES_LEVELS.findIndex((lvl) => lvl.id === chosen.id);
  }, [completedLevelIds, initialModuleFilter]);

  const [selectedLevelId, setSelectedLevelId] = useState<string>(
    () => ARTICLES_LEVELS[initialIndex]?.id ?? ARTICLES_LEVELS[0].id
  );
  const [showLevelPicker, setShowLevelPicker] = useState(false);

  const activeLevel: ArticlesLevel = useMemo(
    () => ARTICLES_LEVELS.find((l) => l.id === selectedLevelId) ?? ARTICLES_LEVELS[0],
    [selectedLevelId]
  );

  const activeModuleMeta = useMemo(
    () => modules.find((m) => m.id === activeLevel.moduleId) ?? null,
    [modules, activeLevel.moduleId]
  );

  const filteredLevels = useMemo(
    () =>
      moduleFilter === 'all'
        ? ARTICLES_LEVELS
        : ARTICLES_LEVELS.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter]
  );

  const speechAvailable = useMemo(() => isSpeechSupported(), []);

  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedBucket, setSelectedBucket] = useState<ArticleBucket | null>(null);
  const [triedWrongBuckets, setTriedWrongBuckets] = useState<ArticleBucket[]>([]);
  const [retryState, setRetryState] = useState<StageRetryState>(() => createStageRetryState());
  const [isFinished, setIsFinished] = useState(false);
  const [rewardedXp, setRewardedXp] = useState<number | null>(null);
  const [companionMood, setCompanionMood] = useState<'idle' | 'happy' | 'speaking' | 'sad'>('idle');

  const startedAtRef = useRef<number>(Date.now());
  const rewardClaimedRef = useRef(false);

  const resetLevel = useCallback((nextLevelId?: string) => {
    if (nextLevelId) {
      setSelectedLevelId(nextLevelId);
    }
    setIndex(0);
    setCorrectCount(0);
    setSelectedBucket(null);
    setTriedWrongBuckets([]);
    setRetryState(createStageRetryState());
    setIsFinished(false);
    setRewardedXp(null);
    setCompanionMood('idle');
    startedAtRef.current = Date.now();
    rewardClaimedRef.current = false;
  }, []);

  const currentItem = activeLevel.items[index];

  const handleAdvance = useCallback(() => {
    if (isFinished) return;
    playClickSound(soundEnabled);

    if (index + 1 >= activeLevel.items.length) {
      setIsFinished(true);
      setCompanionMood('happy');
      if (!rewardClaimedRef.current) {
        rewardClaimedRef.current = true;
        const alreadyDone = completedLevelIds.includes(activeLevel.id);
        const earnedXp = calculateArticlesXp(activeLevel, correctCount, alreadyDone);
        setRewardedXp(earnedXp);
        if (correctCount >= Math.ceil(activeLevel.items.length * 0.6)) {
          playCelebrationSound(soundEnabled);
        }
        const elapsedSec = Math.max(
          12,
          Math.round((Date.now() - startedAtRef.current) / 1000)
        );
        onCompleteLevel(activeLevel.id, earnedXp, elapsedSec);
      }
      return;
    }

    setIndex((i) => i + 1);
    setSelectedBucket(null);
    setTriedWrongBuckets([]);
    setRetryState((prev) => advanceRetryToNextExercise(prev));
    setCompanionMood('idle');
  }, [
    activeLevel,
    completedLevelIds,
    correctCount,
    index,
    isFinished,
    onCompleteLevel,
    soundEnabled,
  ]);

  const handlePickBucket = useCallback(
    (bucket: ArticleBucket) => {
      if (
        isFinished ||
        !currentItem ||
        selectedBucket !== null ||
        triedWrongBuckets.includes(bucket)
      ) {
        return;
      }

      const isHit = bucket === currentItem.article;
      const attempt = evaluateStageAttempt(retryState, isHit);
      setRetryState(attempt.nextState);

      if (attempt.outcome === 'retry_offered') {
        playWrongSound(soundEnabled);
        setCompanionMood('sad');
        setTriedWrongBuckets((prev) => [...prev, bucket]);
        return;
      }

      setSelectedBucket(bucket);
      if (attempt.shouldAdvanceCorrectCount) {
        const nextCorrect = correctCount + 1;
        setCorrectCount(nextCorrect);
        setCompanionMood('happy');
        playCorrectSound(soundEnabled, nextCorrect);
      } else {
        setCompanionMood('sad');
        playWrongSound(soundEnabled);
      }

      if (speechAvailable) {
        speakItalian(formatArticleWithNoun(currentItem.article, currentItem.noun));
      }
    },
    [
      correctCount,
      currentItem,
      isFinished,
      retryState,
      selectedBucket,
      soundEnabled,
      speechAvailable,
      triedWrongBuckets,
    ]
  );

  useEffect(() => {
    if (isFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedBucket !== null && e.key === 'Enter') {
        e.preventDefault();
        handleAdvance();
        return;
      }
      if (selectedBucket === null && e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        const targetBucket = ARTICLE_BUCKETS[idx]?.id;
        if (targetBucket) {
          e.preventDefault();
          handlePickBucket(targetBucket);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAdvance, handlePickBucket, isFinished, selectedBucket]);

  const nextLevel = useMemo(() => {
    const idx = ARTICLES_LEVELS.findIndex((l) => l.id === activeLevel.id);
    return idx >= 0 && idx + 1 < ARTICLES_LEVELS.length ? ARTICLES_LEVELS[idx + 1] : null;
  }, [activeLevel.id]);

  const correctedSummary = getCorrectedMistakeSummary(retryState.correctedMistakes);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      {/* Subheader Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
        <button
          type="button"
          data-testid="articles-back-hub-btn"
          onClick={() => {
            playClickSound(soundEnabled);
            onBackToHub();
          }}
          className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Wszystkie gry</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="articles-toggle-levels-btn"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowLevelPicker((v) => !v);
            }}
            className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF5EA] dark:bg-[#201A15] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[#7C3AED] dark:text-[#C084FC]" aria-hidden="true" />
            <span>Poziomy ({ARTICLES_LEVELS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              resetLevel();
            }}
            aria-label="Zacznij ten poziom od nowa"
            className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-black text-[#5C4934] dark:text-[#D1C1AA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Od nowa</span>
          </button>
        </div>
      </div>

      {/* Collapsible M1-M12 Level Picker */}
      {showLevelPicker && (
        <section
          aria-label="Wybierz poziom Układanki Rodzajników"
          className="rounded-3xl dune-card p-4 mb-5 animate-dune-card-enter"
        >
          {modules.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3 pb-2.5 border-b border-[#DFCFAE] dark:border-[#3A3024]">
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setModuleFilter('all');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                  moduleFilter === 'all'
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-[#EFE6D5] dark:bg-[#221C16] text-[#5C4934] dark:text-[#D1C1AA] border border-[#C8B594] dark:border-[#3A3024]'
                }`}
              >
                Wszystkie ({ARTICLES_LEVELS.length})
              </button>
              {modules.map((mod) => {
                const active = moduleFilter === mod.id;
                const isCurr = activeModuleId === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setModuleFilter(mod.id);
                    }}
                    className={`px-2 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#7C3AED] text-white'
                        : isCurr
                        ? 'bg-[#F59E0B]/20 text-[#92400E] dark:text-[#FCD34D] border border-[#D97706]'
                        : 'bg-[#EFE6D5] dark:bg-[#221C16] text-[#5C4934] dark:text-[#D1C1AA] border border-[#C8B594] dark:border-[#3A3024]'
                    }`}
                  >
                    M{mod.number}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
            {filteredLevels.map((lvl) => {
              const solved = completedLevelIds.includes(lvl.id);
              const isActive = lvl.id === activeLevel.id;
              const modNum = lvl.moduleId.replace('mod-', '');
              return (
                <button
                  key={lvl.id}
                  type="button"
                  data-testid={`articles-select-${lvl.id}`}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetLevel(lvl.id);
                    setShowLevelPicker(false);
                  }}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#7C3AED]/15 border-[#7C3AED] ring-2 ring-[#7C3AED]/40'
                      : solved
                      ? 'bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40'
                      : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#C8B594] dark:border-[#3A3024] hover:border-[#7C3AED]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                      #{lvl.number} · M{modNum}
                    </span>
                    {solved && (
                      <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-bold text-[#5C4934] dark:text-[#D1C1AA] truncate">
                    {lvl.titlePl}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Sorting Arena */}
        <section className="lg:col-span-8 rounded-3xl dune-card p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#7C3AED] dark:text-[#C084FC]">
                Układanka Rodzajników · Poziom #{activeLevel.number}
                {activeModuleMeta ? ` · Moduł ${activeModuleMeta.number}` : ''}
              </p>
              <h1 className="font-display text-lg sm:text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                {activeLevel.titlePl}
              </h1>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#C8B594] dark:border-[#3A3024] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
              {isFinished
                ? `${activeLevel.items.length}/${activeLevel.items.length}`
                : `${index + 1}/${activeLevel.items.length} słów`}
            </span>
          </div>

          {/* Step Segments */}
          <div className="flex items-center gap-1.5 mb-5">
            {activeLevel.items.map((item, i) => (
              <div
                key={item.id}
                className={`h-2 flex-1 rounded-full transition-colors ${
                  isFinished || i < index
                    ? 'bg-[#15803D] dark:bg-[#34D399]'
                    : i === index
                    ? 'bg-[#7C3AED] dark:bg-[#C084FC]'
                    : 'bg-[#E5D8C1] dark:bg-[#261F18]'
                }`}
              />
            ))}
          </div>

          {isFinished || !currentItem ? (
            <div
              data-testid="articles-results-card"
              className="rounded-2xl bg-[#F4ECDC] dark:bg-[#201A15] border-2 border-[#7C3AED]/45 p-5 sm:p-6 text-center animate-dune-card-enter"
            >
              <ConfettiBurst active={correctCount >= 6} />
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#7C3AED] text-white mb-3">
                <Sparkles className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                {correctCount === activeLevel.items.length
                  ? 'Mistrz rodzajników!'
                  : 'Zestaw rodzajników ukończony!'}
              </h2>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
                Dobrze dopasowano {correctCount} z {activeLevel.items.length} rzeczowników.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 max-w-sm mx-auto tabular-nums">
                <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#181410] border border-[#C8B594] dark:border-[#3A3024] p-3">
                  <p className="text-[11px] font-bold text-[#7D684E] dark:text-[#A89B87]">Wynik</p>
                  <p className="font-display text-xl font-black text-[#15803D] dark:text-[#34D399]">
                    {correctCount}/{activeLevel.items.length}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#181410] border border-[#C8B594] dark:border-[#3A3024] p-3">
                  <p className="text-[11px] font-bold text-[#7D684E] dark:text-[#A89B87]">Nagroda</p>
                  <p className="font-display text-xl font-black text-[#7C3AED] dark:text-[#C084FC]">
                    +{rewardedXp ?? activeLevel.xpReward} XP
                  </p>
                </div>
              </div>

              {correctedSummary && (
                <div className="mt-4 max-w-md mx-auto rounded-2xl border p-3 text-left flex items-start gap-2.5 bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40 text-[#14532D] dark:text-[#A7F3D0]">
                  <RotateCcw className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-display text-sm font-black">{correctedSummary.title}</p>
                    <p className="mt-0.5 text-[11px] font-medium opacity-90">
                      {correctedSummary.description}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetLevel();
                  }}
                  className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EFE6D5] hover:bg-[#E4D5BC] dark:bg-[#261F18] dark:hover:bg-[#332920] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Powtórz poziom</span>
                </button>
                {nextLevel && (
                  <button
                    type="button"
                    data-testid="articles-next-level-btn"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      resetLevel(nextLevel.id);
                    }}
                    className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] border border-[#4C1D95] border-b-3 text-xs font-black text-white cursor-pointer"
                  >
                    <span>Poziom #{nextLevel.number}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Target Noun Card */}
              <div
                key={currentItem.id}
                data-testid="articles-noun-card"
                className="animate-dune-card-enter rounded-2xl bg-[#F4ECDC] dark:bg-[#201A15] border-2 border-[#C8B594] dark:border-[#3A3024] p-4 sm:p-5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-black uppercase tracking-wide ${
                        currentItem.gender === 'm'
                          ? 'bg-[#0284C7]/15 text-[#0369A1] dark:text-[#7DD3FC]'
                          : 'bg-[#E11D48]/15 text-[#BE123C] dark:text-[#FDA4AF]'
                      }`}
                    >
                      {currentItem.gender === 'm' ? 'rodzaj męski' : 'rodzaj żeński'}
                    </span>
                    <span className="text-xs font-bold text-[#7D684E] dark:text-[#B8A58C]">
                      [{currentItem.phonetic}]
                    </span>
                  </div>

                  <p className="mt-2 font-display text-2xl sm:text-3xl font-black text-[#1E1810] dark:text-[#F4ECE0] tracking-tight break-words">
                    {selectedBucket !== null ? (
                      <span className="text-[#15803D] dark:text-[#4ADE80]">
                        {formatArticleWithNoun(currentItem.article, currentItem.noun)}
                      </span>
                    ) : (
                      <>
                        <span className="inline-block min-w-[44px] border-b-3 border-dashed border-[#7C3AED] dark:border-[#C084FC] text-center text-[#7C3AED] dark:text-[#C084FC] mr-2">
                          ___
                        </span>
                        <span>{currentItem.noun}</span>
                      </>
                    )}
                  </p>

                  <p className="mt-1 text-sm font-bold text-[#5C4934] dark:text-[#D1C1AA]">
                    {currentItem.pl}
                  </p>
                </div>

                {speechAvailable && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setCompanionMood('speaking');
                      speakItalian(
                        formatArticleWithNoun(currentItem.article, currentItem.noun),
                        () => setCompanionMood('idle')
                      );
                    }}
                    aria-label={`Odsłuchaj: ${formatArticleWithNoun(
                      currentItem.article,
                      currentItem.noun
                    )}`}
                    className="w-11 h-11 rounded-2xl bg-[#FAF5EA] hover:bg-[#EFE4D0] dark:bg-[#171310] dark:hover:bg-[#2C241C] border border-[#BBA47E] dark:border-[#4A3D2D] inline-flex items-center justify-center text-[#7C3AED] dark:text-[#C084FC] shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {triedWrongBuckets.length > 0 && selectedBucket === null && (
                <div className="rounded-xl bg-[#FEF3C7] dark:bg-[#2B1F0E] border border-[#D97706]/50 px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
                  <RotateCcw className="w-4 h-4 shrink-0 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
                  <span>Jedna szansa poprawy! Sprawdź pierwszą literę i rodzaj, i wybierz inny koszyk.</span>
                </div>
              )}

              {/* 4 Interactive Article Baskets */}
              <div className="grid grid-cols-2 gap-3">
                {ARTICLE_BUCKETS.map((bucket, bIdx) => {
                  const style = BUCKET_STYLE[bucket.id];
                  const isTriedWrong = selectedBucket === null && triedWrongBuckets.includes(bucket.id);
                  const isChosen = selectedBucket === bucket.id;
                  const isCorrectBucket = bucket.id === currentItem.article;
                  const showOutcome = selectedBucket !== null;

                  let cardClass = style.base;
                  if (showOutcome) {
                    if (isCorrectBucket) {
                      cardClass =
                        'bg-[#DCFCE7] dark:bg-[#143322] border-[#15803D] border-b-[#14532D] text-[#14532D] dark:text-[#D1FAE5] ring-2 ring-[#15803D]/50';
                    } else if (isChosen && !isCorrectBucket) {
                      cardClass =
                        'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] border-b-[#991B1B] text-[#7F1D1D] dark:text-[#FEE2E2]';
                    } else {
                      cardClass =
                        'bg-[#EFE6D5]/65 dark:bg-[#1A1511]/65 border-[#C8B594] dark:border-[#332A21] text-[#8E7554] dark:text-[#786550] opacity-70';
                    }
                  } else if (isTriedWrong) {
                    cardClass =
                      'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] border-b-[#991B1B] text-[#7F1D1D] dark:text-[#FEE2E2] opacity-75';
                  }

                  return (
                    <button
                      key={bucket.id}
                      type="button"
                      data-testid={`articles-bucket-${bucket.id}`}
                      disabled={selectedBucket !== null || isTriedWrong}
                      onClick={() => handlePickBucket(bucket.id)}
                      className={`btn-3d min-h-[112px] p-4 rounded-2xl border-2 border-b-[5px] text-left transition-all flex flex-col justify-between cursor-pointer disabled:cursor-default ${
                        !showOutcome && !isTriedWrong ? 'winter-ice-tile' : ''
                      } ${cardClass}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-3xl font-black leading-none">
                          {bucket.label}
                        </span>
                        <span className="w-6 h-6 rounded-lg bg-black/10 dark:bg-white/10 text-[11px] font-black tabular-nums inline-flex items-center justify-center">
                          {isTriedWrong ? '×' : bIdx + 1}
                        </span>
                      </div>
                      <p className="mt-2 text-[11px] font-extrabold opacity-90 leading-tight">
                        {bucket.genderHint}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Grammar Explanation & Next Button after Selection */}
              {selectedBucket !== null && (
                <div
                  data-testid="articles-feedback-banner"
                  className={`animate-dune-card-enter rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    selectedBucket === currentItem.article
                      ? 'bg-[#DCFCE7] dark:bg-[#143322] border-[#15803D] text-[#14532D] dark:text-[#D1FAE5]'
                      : 'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] text-[#7F1D1D] dark:text-[#FEE2E2]'
                  }`}
                  role="status"
                >
                  <div className="min-w-0">
                    <p className="font-display text-sm font-black">
                      {selectedBucket === currentItem.article
                        ? `Świetnie! ${formatArticleWithNoun(currentItem.article, currentItem.noun)}`
                        : `Poprawna forma: ${formatArticleWithNoun(
                            currentItem.article,
                            currentItem.noun
                          )}`}
                    </p>
                    <p className="mt-0.5 text-xs font-medium opacity-95">{currentItem.rulePl}</p>
                  </div>
                  <button
                    type="button"
                    data-testid="articles-continue-btn"
                    onClick={handleAdvance}
                    className="btn-3d shrink-0 inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#052E16] border-b-3 text-sm font-black text-white cursor-pointer"
                  >
                    <span>
                      {index + 1 >= activeLevel.items.length ? 'Zobacz wynik' : 'Następne słowo'}
                    </span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Sidebar: Companion & Grammar Cheat Sheet */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl dune-card p-4 flex items-center gap-3.5">
            <AnimatedCharacterSvg
              character={activeLevel.companion}
              mood={companionMood}
              className="w-28 h-30 sm:w-32 sm:h-34 shrink-0 drop-shadow-[0_4px_8px_rgba(35,27,18,0.12)]"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#7C3AED] dark:text-[#C084FC]">
                {activeLevel.themePl}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#1E1810] dark:text-[#F4ECE0] mt-1 leading-snug">
                Patrz na pierwszą literę rzeczownika i jego rodzaj, a potem wrzuć słowo do właściwego koszyka!
              </p>
            </div>
          </div>

          <div className="rounded-2xl dune-card p-4 space-y-2.5 text-xs">
            <p className="font-black uppercase tracking-wider text-[#1E1810] dark:text-[#F4ECE0] flex items-center gap-1.5">
              <BookOpenCheck className="w-4 h-4 text-[#7C3AED] dark:text-[#C084FC]" aria-hidden="true" />
              <span>Ściągawka rodzajników</span>
            </p>
            {ARTICLE_BUCKETS.map((b) => (
              <div
                key={b.id}
                className="rounded-xl bg-[#EFE6D5]/70 dark:bg-[#221C16] border border-[#DFCFAE] dark:border-[#3A3024] p-2.5"
              >
                <p className={`font-black text-xs ${BUCKET_STYLE[b.id].text}`}>
                  {b.label} · {b.example}
                </p>
                <p className="text-[11px] text-[#5C4934] dark:text-[#C8B594] mt-0.5 leading-snug">
                  {b.ruleSummaryPl}
                </p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
