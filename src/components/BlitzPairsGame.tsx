import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Flame,
  Layers,
  RotateCcw,
  Sparkles,
  Timer,
  Volume2,
  Zap,
} from 'lucide-react';
import { CourseModule } from '../types/course';
import {
  BLITZ_DURATION_SECONDS,
  BLITZ_LEVELS,
  BLITZ_WAVE_SIZE,
  BlitzLevel,
  calculateBlitzHitPoints,
  calculateBlitzXpReward,
  dealBlitzWave,
  getBlitzComboMultiplier,
  isBlitzLevelPassed,
} from '../utils/blitzPairsLogic';
import {
  playCelebrationSound,
  playClickSound,
  playMatchPairSound,
  playWrongSound,
} from '../utils/soundEffects';
import { isSpeechSupported, speakItalian } from '../utils/speech';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ConfettiBurst } from './ConfettiBurst';

interface BlitzPairsGameProps {
  modules?: CourseModule[];
  activeModuleId?: string;
  initialModuleFilter?: string;
  completedLevelIds: string[];
  soundEnabled: boolean;
  onCompleteLevel: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onBackToHub: () => void;
}

export const BlitzPairsGame: React.FC<BlitzPairsGameProps> = ({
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
        ? BLITZ_LEVELS.filter((lvl) => lvl.moduleId === initialModuleFilter)
        : BLITZ_LEVELS;
    const firstOpen = pool.find((lvl) => !completedLevelIds.includes(lvl.id));
    const chosen = firstOpen ?? pool[0] ?? BLITZ_LEVELS[0];
    return BLITZ_LEVELS.findIndex((lvl) => lvl.id === chosen.id);
  }, [completedLevelIds, initialModuleFilter]);

  const [selectedLevelId, setSelectedLevelId] = useState<string>(
    () => BLITZ_LEVELS[initialIndex]?.id ?? BLITZ_LEVELS[0].id
  );
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  const [roundNonce, setRoundNonce] = useState(0);

  const activeLevel: BlitzLevel = useMemo(
    () => BLITZ_LEVELS.find((l) => l.id === selectedLevelId) ?? BLITZ_LEVELS[0],
    [selectedLevelId]
  );

  const activeModuleMeta = useMemo(
    () => modules.find((m) => m.id === activeLevel.moduleId) ?? null,
    [modules, activeLevel.moduleId]
  );

  const filteredLevels = useMemo(
    () =>
      moduleFilter === 'all'
        ? BLITZ_LEVELS
        : BLITZ_LEVELS.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter]
  );

  const speechAvailable = useMemo(() => isSpeechSupported(), []);

  const [secondsLeft, setSecondsLeft] = useState<number>(BLITZ_DURATION_SECONDS);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [waveIndex, setWaveIndex] = useState<number>(0);
  const [matchedInWave, setMatchedInWave] = useState<string[]>([]);
  const [selectedItId, setSelectedItId] = useState<string | null>(null);
  const [selectedPlId, setSelectedPlId] = useState<string | null>(null);
  const [wrongFlashIds, setWrongFlashIds] = useState<{ it: string; pl: string } | null>(null);

  const [matchesCount, setMatchesCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestCombo, setBestCombo] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [companionMood, setCompanionMood] = useState<'idle' | 'happy' | 'speaking' | 'sad'>('idle');
  const [rewardedXp, setRewardedXp] = useState<number | null>(null);

  const rewardClaimedRef = useRef(false);
  const startedAtRef = useRef<number>(Date.now());
  const waveDelayRef = useRef<number | null>(null);
  const wrongDelayRef = useRef<number | null>(null);

  const resetRound = useCallback((nextLevelId?: string) => {
    if (waveDelayRef.current !== null) {
      window.clearTimeout(waveDelayRef.current);
      waveDelayRef.current = null;
    }
    if (wrongDelayRef.current !== null) {
      window.clearTimeout(wrongDelayRef.current);
      wrongDelayRef.current = null;
    }
    if (nextLevelId) {
      setSelectedLevelId(nextLevelId);
    }
    setSecondsLeft(BLITZ_DURATION_SECONDS);
    setHasStarted(false);
    setIsFinished(false);
    setWaveIndex(0);
    setMatchedInWave([]);
    setSelectedItId(null);
    setSelectedPlId(null);
    setWrongFlashIds(null);
    setMatchesCount(0);
    setStreak(0);
    setBestCombo(0);
    setScore(0);
    setCompanionMood('idle');
    setRewardedXp(null);
    rewardClaimedRef.current = false;
    startedAtRef.current = Date.now();
    setRoundNonce((n) => n + 1);
  }, []);

  const finalizeRound = useCallback(
    (finalMatches: number, finalBestCombo: number) => {
      if (rewardClaimedRef.current) return;
      rewardClaimedRef.current = true;
      setIsFinished(true);
      const alreadyDone = completedLevelIds.includes(activeLevel.id);
      const earnedXp = calculateBlitzXpReward(
        activeLevel,
        finalMatches,
        finalBestCombo,
        alreadyDone
      );
      setRewardedXp(earnedXp);
      const passed = isBlitzLevelPassed(activeLevel, finalMatches);
      setCompanionMood(passed ? 'happy' : 'idle');
      if (passed) {
        playCelebrationSound(soundEnabled);
      }
      const studySeconds = Math.max(
        10,
        Math.round((Date.now() - startedAtRef.current) / 1000)
      );
      if (earnedXp > 0) {
        onCompleteLevel(activeLevel.id, earnedXp, studySeconds);
      }
    },
    [activeLevel, completedLevelIds, onCompleteLevel, soundEnabled]
  );

  // Countdown tick once player makes their first tap
  useEffect(() => {
    if (!hasStarted || isFinished) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasStarted, isFinished]);

  useEffect(() => {
    if (hasStarted && !isFinished && secondsLeft === 0) {
      finalizeRound(matchesCount, bestCombo);
    }
  }, [hasStarted, isFinished, secondsLeft, matchesCount, bestCombo, finalizeRound]);

  useEffect(() => {
    return () => {
      if (waveDelayRef.current !== null) window.clearTimeout(waveDelayRef.current);
      if (wrongDelayRef.current !== null) window.clearTimeout(wrongDelayRef.current);
    };
  }, []);

  const currentWave = useMemo(
    () =>
      dealBlitzWave(
        activeLevel.pairs,
        waveIndex,
        BLITZ_WAVE_SIZE,
        `${activeLevel.id}-${roundNonce}`
      ),
    [activeLevel.id, activeLevel.pairs, waveIndex, roundNonce]
  );

  const handleTapCard = (side: 'it' | 'pl', pairId: string) => {
    if (isFinished || matchedInWave.includes(pairId) || wrongFlashIds) return;
    if (!hasStarted) {
      setHasStarted(true);
      startedAtRef.current = Date.now();
    }

    const nextIt = side === 'it' ? pairId : selectedItId;
    const nextPl = side === 'pl' ? pairId : selectedPlId;

    if (side === 'it') {
      setSelectedItId((prev) => (prev === pairId ? null : pairId));
      const card = currentWave.leftItalian.find((c) => c.pairId === pairId);
      if (card && speechAvailable) {
        speakItalian(card.text);
      }
    } else {
      setSelectedPlId((prev) => (prev === pairId ? null : pairId));
    }

    // Check pair completion when both sides are chosen
    const effectiveIt = side === 'it' && selectedItId === pairId ? null : nextIt;
    const effectivePl = side === 'pl' && selectedPlId === pairId ? null : nextPl;

    if (!effectiveIt || !effectivePl) {
      playClickSound(soundEnabled);
      return;
    }

    if (effectiveIt === effectivePl) {
      const nextMatchedWave = [...matchedInWave, effectiveIt];
      const nextMatches = matchesCount + 1;
      const nextStreak = streak + 1;
      const nextBestCombo = Math.max(bestCombo, nextStreak);
      const pts = calculateBlitzHitPoints(nextStreak);

      setMatchedInWave(nextMatchedWave);
      setSelectedItId(null);
      setSelectedPlId(null);
      setMatchesCount(nextMatches);
      setStreak(nextStreak);
      setBestCombo(nextBestCombo);
      setScore((prev) => prev + pts);
      setCompanionMood('happy');
      playMatchPairSound(soundEnabled, nextStreak - 1);

      if (nextMatchedWave.length >= currentWave.leftItalian.length) {
        waveDelayRef.current = window.setTimeout(() => {
          setWaveIndex((w) => w + 1);
          setMatchedInWave([]);
          setCompanionMood('idle');
        }, 260);
      }
    } else {
      playWrongSound(soundEnabled);
      setStreak(0);
      setCompanionMood('sad');
      setWrongFlashIds({ it: effectiveIt, pl: effectivePl });
      wrongDelayRef.current = window.setTimeout(() => {
        setWrongFlashIds(null);
        setSelectedItId(null);
        setSelectedPlId(null);
        setCompanionMood('idle');
      }, 360);
    }
  };

  const comboMult = getBlitzComboMultiplier(streak);
  const timerPercent = Math.round((secondsLeft / BLITZ_DURATION_SECONDS) * 100);
  const passedGoal = isBlitzLevelPassed(activeLevel, matchesCount);

  const nextLevel = useMemo(() => {
    const idx = BLITZ_LEVELS.findIndex((l) => l.id === activeLevel.id);
    return idx >= 0 && idx + 1 < BLITZ_LEVELS.length ? BLITZ_LEVELS[idx + 1] : null;
  }, [activeLevel.id]);

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      {/* Subheader Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
        <button
          type="button"
          data-testid="blitz-back-hub-btn"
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
            data-testid="blitz-toggle-levels-btn"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowLevelPicker((v) => !v);
            }}
            className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF5EA] dark:bg-[#201A15] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
            <span>Poziomy ({BLITZ_LEVELS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              resetRound();
            }}
            aria-label="Restartuj rundę Szybkie Pary"
            className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-black text-[#5C4934] dark:text-[#D1C1AA] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nowa runda</span>
          </button>
        </div>
      </div>

      {/* Collapsible M1-M12 Level Picker */}
      {showLevelPicker && (
        <section
          aria-label="Wybierz poziom Szybkich Par"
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
                    ? 'bg-[#D97706] text-[#FAF5EA]'
                    : 'bg-[#EFE6D5] dark:bg-[#221C16] text-[#5C4934] dark:text-[#D1C1AA] border border-[#C8B594] dark:border-[#3A3024]'
                }`}
              >
                Wszystkie ({BLITZ_LEVELS.length})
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
                        ? 'bg-[#D97706] text-[#FAF5EA]'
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
                  data-testid={`blitz-select-${lvl.id}`}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetRound(lvl.id);
                    setShowLevelPicker(false);
                  }}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#D97706]/15 border-[#D97706] ring-2 ring-[#D97706]/40'
                      : solved
                      ? 'bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40'
                      : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#C8B594] dark:border-[#3A3024] hover:border-[#D97706]'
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
        {/* Main Match Arena */}
        <section className="lg:col-span-8 rounded-3xl dune-card p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#C2621A] dark:text-[#F59E0B]">
                Szybkie Pary Blitz · Poziom #{activeLevel.number}
                {activeModuleMeta ? ` · Moduł ${activeModuleMeta.number}` : ''}
              </p>
              <h1 className="font-display text-lg sm:text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                {activeLevel.titlePl}
              </h1>
            </div>

            <div className="flex items-center gap-2 tabular-nums">
              <span
                data-testid="blitz-combo-badge"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black border ${
                  comboMult >= 3
                    ? 'bg-[#B91C1C]/15 border-[#B91C1C]/50 text-[#991B1B] dark:text-[#FCA5A5]'
                    : comboMult >= 2
                    ? 'bg-[#F59E0B]/20 border-[#D97706]/50 text-[#92400E] dark:text-[#FCD34D]'
                    : 'bg-[#EFE6D5] dark:bg-[#241D17] border-[#C8B594] dark:border-[#3A3024] text-[#5C4934] dark:text-[#D1C1AA]'
                }`}
              >
                <Flame className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>×{comboMult}</span>
              </span>

              <span
                data-testid="blitz-score-badge"
                className="px-2.5 py-1 rounded-xl bg-[#FAF5EA] dark:bg-[#1E1914] border border-[#C8B594] dark:border-[#3A3024] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0]"
              >
                {score} pkt
              </span>
            </div>
          </div>

          {/* 45s Timer Bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-xs font-extrabold mb-1.5 tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#5C4934] dark:text-[#D1C1AA]">
                <Timer
                  className={`w-4 h-4 ${
                    secondsLeft <= 10
                      ? 'text-[#B91C1C] dark:text-[#F87171]'
                      : 'text-[#C2621A] dark:text-[#F59E0B]'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {hasStarted
                    ? `Pozostało ${secondsLeft}s`
                    : `${BLITZ_DURATION_SECONDS}s · Start przy pierwszym kliknięciu`}
                </span>
              </span>
              <span
                data-testid="blitz-matches-counter"
                className={
                  passedGoal
                    ? 'text-[#15803D] dark:text-[#34D399]'
                    : 'text-[#C2621A] dark:text-[#F59E0B]'
                }
              >
                Pary: {matchesCount}/{activeLevel.targetPairs} (cel)
              </span>
            </div>
            <div className="h-3 rounded-full bg-[#E5D8C1] dark:bg-[#262019] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  secondsLeft <= 10
                    ? 'bg-[#DC2626] dark:bg-[#F87171]'
                    : passedGoal
                    ? 'bg-[#15803D] dark:bg-[#34D399]'
                    : 'bg-[#D97706] dark:bg-[#F59E0B]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
          </div>

          {isFinished ? (
            <div
              data-testid="blitz-results-card"
              className="rounded-2xl bg-[#F4ECDC] dark:bg-[#201A15] border-2 border-[#D97706]/50 p-5 sm:p-6 text-center animate-dune-card-enter"
            >
              <ConfettiBurst active={passedGoal} />
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#F59E0B] border border-[#B45309] text-[#231B12] mb-3">
                <Sparkles className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                {passedGoal ? 'Świetny refleks!' : 'Czas minął — spróbuj jeszcze raz!'}
              </h2>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
                Dopasowano{' '}
                <strong className="font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                  {matchesCount}
                </strong>{' '}
                par · Najdłuższa seria:{' '}
                <strong className="font-black text-[#C2621A] dark:text-[#F59E0B] tabular-nums">
                  {bestCombo}
                </strong>
                .
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2.5 max-w-md mx-auto tabular-nums">
                <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#181410] border border-[#C8B594] dark:border-[#3A3024] p-2.5">
                  <p className="text-[11px] font-bold text-[#7D684E] dark:text-[#A89B87]">Punkty</p>
                  <p className="font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
                    {score}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#181410] border border-[#C8B594] dark:border-[#3A3024] p-2.5">
                  <p className="text-[11px] font-bold text-[#7D684E] dark:text-[#A89B87]">Pary</p>
                  <p className="font-display text-lg font-black text-[#15803D] dark:text-[#34D399]">
                    {matchesCount}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#181410] border border-[#C8B594] dark:border-[#3A3024] p-2.5">
                  <p className="text-[11px] font-bold text-[#7D684E] dark:text-[#A89B87]">Nagroda</p>
                  <p className="font-display text-lg font-black text-[#C2621A] dark:text-[#F59E0B]">
                    +{rewardedXp ?? 0} XP
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetRound();
                  }}
                  className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EFE6D5] hover:bg-[#E4D5BC] dark:bg-[#261F18] dark:hover:bg-[#332920] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Zagraj ponownie</span>
                </button>
                {passedGoal && nextLevel && (
                  <button
                    type="button"
                    data-testid="blitz-next-level-btn"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      resetRound(nextLevel.id);
                    }}
                    className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#052E16] border-b-3 text-xs font-black text-[#FAF5EA] cursor-pointer"
                  >
                    <span>Poziom #{nextLevel.number}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Left Column: Italian */}
                <div className="space-y-2.5" aria-label="Włoskie słowa">
                  {currentWave.leftItalian.map((card) => {
                    const isMatched = matchedInWave.includes(card.pairId);
                    const isSelected = selectedItId === card.pairId;
                    const isWrong = wrongFlashIds?.it === card.pairId;

                    return (
                      <button
                        key={`it-${waveIndex}-${card.pairId}`}
                        type="button"
                        data-testid={`blitz-it-${card.pairId}`}
                        disabled={isMatched}
                        onClick={() => handleTapCard('it', card.pairId)}
                        className={`btn-3d w-full min-h-[60px] px-3 py-2.5 rounded-2xl border-2 border-b-[4px] text-left transition-all flex items-center justify-between gap-2 ${
                          isMatched
                            ? 'bg-[#DCFCE7] dark:bg-[#143322] border-[#15803D]/50 text-[#15803D] dark:text-[#6EE7B7] opacity-45 scale-[0.98] cursor-default'
                            : isWrong
                            ? 'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] text-[#7F1D1D] dark:text-[#FCA5A5]'
                            : isSelected
                            ? 'bg-[#FEF3C7] dark:bg-[#33240D] border-[#D97706] text-[#92400E] dark:text-[#FDE68A] ring-2 ring-[#F59E0B]/40 cursor-pointer'
                            : 'winter-ice-tile bg-[#FAF5EA] hover:bg-[#F3E9D4] dark:bg-[#1E1914] dark:hover:bg-[#29221C] border-[#BFA984] dark:border-[#4A3D2D] border-b-[#9A815B] dark:border-b-[#120E0B] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm sm:text-base font-black leading-tight break-words">
                            {card.text}
                          </p>
                          {card.phonetic && (
                            <p className="text-[10px] font-bold text-[#7D684E] dark:text-[#A89B87] mt-0.5 truncate">
                              [{card.phonetic}]
                            </p>
                          )}
                        </div>
                        {speechAvailable && !isMatched && (
                          <Volume2
                            className="w-3.5 h-3.5 text-[#C2621A] dark:text-[#F59E0B] shrink-0 opacity-80"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: Polish */}
                <div className="space-y-2.5" aria-label="Polskie tłumaczenia">
                  {currentWave.rightPolish.map((card) => {
                    const isMatched = matchedInWave.includes(card.pairId);
                    const isSelected = selectedPlId === card.pairId;
                    const isWrong = wrongFlashIds?.pl === card.pairId;

                    return (
                      <button
                        key={`pl-${waveIndex}-${card.pairId}`}
                        type="button"
                        data-testid={`blitz-pl-${card.pairId}`}
                        disabled={isMatched}
                        onClick={() => handleTapCard('pl', card.pairId)}
                        className={`btn-3d w-full min-h-[60px] px-3 py-2.5 rounded-2xl border-2 border-b-[4px] text-left transition-all flex items-center justify-between gap-2 ${
                          isMatched
                            ? 'bg-[#DCFCE7] dark:bg-[#143322] border-[#15803D]/50 text-[#15803D] dark:text-[#6EE7B7] opacity-45 scale-[0.98] cursor-default'
                            : isWrong
                            ? 'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] text-[#7F1D1D] dark:text-[#FCA5A5]'
                            : isSelected
                            ? 'bg-[#E0F2FE] dark:bg-[#0C4A6E]/55 border-[#0284C7] text-[#0C4A6E] dark:text-[#E0F2FE] ring-2 ring-[#0284C7]/40 cursor-pointer'
                            : 'winter-ice-tile bg-[#FAF5EA] hover:bg-[#F3E9D4] dark:bg-[#1E1914] dark:hover:bg-[#29221C] border-[#BFA984] dark:border-[#4A3D2D] border-b-[#9A815B] dark:border-b-[#120E0B] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer'
                        }`}
                      >
                        <span className="font-bold text-xs sm:text-sm leading-snug break-words">
                          {card.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {passedGoal && (
                <div className="rounded-2xl bg-[#15803D]/12 dark:bg-[#15803D]/25 border border-[#15803D]/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-extrabold text-[#14532D] dark:text-[#A7F3D0]">
                    Cel zaliczony! Możesz dobijać rekord do końca czasu lub zakończyć rundę teraz.
                  </p>
                  <button
                    type="button"
                    data-testid="blitz-finish-early-btn"
                    onClick={() => finalizeRound(matchesCount, bestCombo)}
                    className="btn-3d px-3.5 py-1.5 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#052E16] border-b-3 text-xs font-black text-white cursor-pointer"
                  >
                    Zakończ i odbierz XP
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Companion & Quick Rules Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl dune-card p-4 flex items-center gap-3.5">
            <AnimatedCharacterSvg
              character={activeLevel.companion}
              mood={companionMood}
              className="w-28 h-30 sm:w-32 sm:h-34 shrink-0 drop-shadow-[0_4px_8px_rgba(35,27,18,0.12)]"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#C2621A] dark:text-[#F59E0B]">
                {activeLevel.themePl}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#1E1810] dark:text-[#F4ECE0] mt-1 leading-snug">
                {streak >= 6
                  ? `Niesamowita passa ${streak}! Mnożnik ×${comboMult}!`
                  : streak >= 3
                  ? `Świetne tempo! Mnożnik ×${comboMult} aktywny.`
                  : 'Łącz włoskie słowa z polskimi w falach po 4 pary!'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl dune-card p-4 space-y-2 text-xs text-[#5C4934] dark:text-[#C8B594]">
            <p className="font-black uppercase tracking-wider text-[#1E1810] dark:text-[#F4ECE0] flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
              <span>Zasady Blitz (45s)</span>
            </p>
            <p>• Po każdym wyczyszczeniu 4 par od razu wpada kolejna fala słówek.</p>
            <p>• Seria bez błędu podbija punkty do ×2, ×3 i ×4.</p>
            <p>• Dopasuj minimum {activeLevel.targetPairs} par, aby zaliczyć poziom (+{activeLevel.xpReward} XP).</p>
          </div>
        </aside>
      </div>
    </div>
  );
};
