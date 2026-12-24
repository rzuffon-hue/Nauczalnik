import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { CourseModule } from '../types/course';
import {
  getCharacterDisplayName,
  getCharacterDuneProfile,
} from '../utils/characterLogic';
import {
  TIMED_CHALLENGE_DURATION_SEC,
  applyTimedAnswer,
  buildTimedChallengeDeck,
  createInitialTimedScore,
  getTimedChallengeRank,
} from '../utils/timedChallengeLogic';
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
  playLessonStartSound,
  playWrongSound,
} from '../utils/soundEffects';
import { isSpeechSupported, speakItalian } from '../utils/speech';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ConfettiBurst } from './ConfettiBurst';

interface TimedChallengePlayerProps {
  modules: CourseModule[];
  activeModule: CourseModule;
  soundEnabled: boolean;
  onCompleteTimed: (earnedXp: number, studySeconds: number) => void;
  onExit: () => void;
}

type ChallengePhase = 'ready' | 'playing' | 'finished';

export const TimedChallengePlayer: React.FC<TimedChallengePlayerProps> = ({
  modules,
  activeModule,
  soundEnabled,
  onCompleteTimed,
  onExit,
}) => {
  const [phase, setPhase] = useState<ChallengePhase>('ready');
  const [seed, setSeed] = useState(1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TIMED_CHALLENGE_DURATION_SEC);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [score, setScore] = useState(() => createInitialTimedScore());
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [triedWrongIndices, setTriedWrongIndices] = useState<number[]>([]);
  const [stageRetryState, setStageRetryState] = useState<StageRetryState>(() =>
    createStageRetryState()
  );
  const [lastOutcome, setLastOutcome] = useState<'hit' | 'miss' | null>(null);
  const [bonusFlashSec, setBonusFlashSec] = useState<number>(0);

  const advanceTimerRef = useRef<number | null>(null);
  const bonusTimerRef = useRef<number | null>(null);
  const rewardSubmittedRef = useRef(false);

  const deck = useMemo(
    () => buildTimedChallengeDeck(modules, activeModule.id, seed, 40),
    [modules, activeModule.id, seed]
  );

  const currentQuestion = deck.length > 0 ? deck[questionIndex % deck.length] : null;
  const speechAvailable = useMemo(() => isSpeechSupported(), []);

  const clearPendingTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (bonusTimerRef.current !== null) {
      window.clearTimeout(bonusTimerRef.current);
      bonusTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  // 1-second authoritative countdown when active
  useEffect(() => {
    if (phase !== 'playing') return;
    const intervalId = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase('finished');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [phase]);

  // Award XP & play celebration fanfare once on finish
  useEffect(() => {
    if (phase !== 'finished' || rewardSubmittedRef.current) return;
    rewardSubmittedRef.current = true;
    clearPendingTimers();
    if (score.correctCount >= 3) {
      playCelebrationSound(soundEnabled);
    }
    onCompleteTimed(score.earnedXp, Math.max(10, elapsedSec));
  }, [phase, score.correctCount, score.earnedXp, elapsedSec, soundEnabled, onCompleteTimed, clearPendingTimers]);

  const startRun = useCallback(() => {
    clearPendingTimers();
    rewardSubmittedRef.current = false;
    setScore(createInitialTimedScore());
    setQuestionIndex(0);
    setSecondsLeft(TIMED_CHALLENGE_DURATION_SEC);
    setElapsedSec(0);
    setSelectedIdx(null);
    setTriedWrongIndices([]);
    setStageRetryState(createStageRetryState());
    setLastOutcome(null);
    setBonusFlashSec(0);
    playLessonStartSound(soundEnabled);
    setPhase('playing');
  }, [clearPendingTimers, soundEnabled]);

  const restartRun = useCallback(() => {
    clearPendingTimers();
    rewardSubmittedRef.current = false;
    setSeed((s) => s + 1);
    setScore(createInitialTimedScore());
    setQuestionIndex(0);
    setSecondsLeft(TIMED_CHALLENGE_DURATION_SEC);
    setElapsedSec(0);
    setSelectedIdx(null);
    setTriedWrongIndices([]);
    setStageRetryState(createStageRetryState());
    setLastOutcome(null);
    setBonusFlashSec(0);
    playLessonStartSound(soundEnabled);
    setPhase('playing');
  }, [clearPendingTimers, soundEnabled]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (
        phase !== 'playing' ||
        !currentQuestion ||
        selectedIdx !== null ||
        triedWrongIndices.includes(optionIndex)
      ) {
        return;
      }

      const isCorrect = optionIndex === currentQuestion.correctIndex;
      const retryResult = evaluateStageAttempt(stageRetryState, isCorrect);
      setStageRetryState(retryResult.nextState);

      if (retryResult.outcome === 'retry_offered') {
        playWrongSound(soundEnabled);
        setTriedWrongIndices((prev) => [...prev, optionIndex]);
        setLastOutcome('miss');
        return;
      }

      setSelectedIdx(optionIndex);
      setLastOutcome(isCorrect ? 'hit' : 'miss');

      const result = applyTimedAnswer(score, isCorrect);
      setScore(result.nextState);

      if (isCorrect) {
        playCorrectSound(soundEnabled, result.nextState.combo);
        if (result.timeBonusSec > 0) {
          setSecondsLeft((prev) => Math.min(90, prev + result.timeBonusSec));
          setBonusFlashSec(result.timeBonusSec);
          if (bonusTimerRef.current !== null) {
            window.clearTimeout(bonusTimerRef.current);
          }
          bonusTimerRef.current = window.setTimeout(() => {
            setBonusFlashSec(0);
          }, 950);
        }
      } else {
        playWrongSound(soundEnabled);
      }

      advanceTimerRef.current = window.setTimeout(() => {
        setSelectedIdx(null);
        setTriedWrongIndices([]);
        setStageRetryState((prev) => advanceRetryToNextExercise(prev));
        setLastOutcome(null);
        setQuestionIndex((idx) => idx + 1);
      }, isCorrect ? 280 : 520);
    },
    [phase, currentQuestion, selectedIdx, triedWrongIndices, stageRetryState, score, soundEnabled]
  );

  // Number key shortcuts 1..4 for fast desktop sprint
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (currentQuestion && idx < currentQuestion.options.length) {
          e.preventDefault();
          handleSelectOption(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, currentQuestion, handleSelectOption]);

  // Empty safety fallback
  if (deck.length === 0 || !currentQuestion) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 dune-canvas">
        <div className="max-w-md w-full rounded-2xl dune-card p-6 text-center animate-dune-modal">
          <p className="text-sm font-bold text-[#5C4934] dark:text-[#C8B594]">
            Za mało słówek w bieżącym module, aby uruchomić sprint.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="btn-3d mt-4 px-5 py-2.5 rounded-xl bg-[#C2621A] text-[#FAF5EA] border border-[#7C3A0D] border-b-[3px] font-black cursor-pointer"
          >
            Wróć na ścieżkę
          </button>
        </div>
      </div>
    );
  }

  // READY SCREEN
  if (phase === 'ready') {
    const guideProfile = getCharacterDuneProfile('stilgar');
    return (
      <div className="min-h-[100dvh] relative overflow-x-clip flex flex-col dune-canvas text-[#1E1810] dark:text-[#F4ECE0]">
        {/* Drifting Spice Motes */}
        <span
          aria-hidden="true"
          className="animate-dune-spice-mote pointer-events-none absolute top-24 left-[12%] w-2 h-2 rounded-full bg-[#F59E0B]/40"
        />
        <span
          aria-hidden="true"
          className="animate-dune-spice-mote-slow pointer-events-none absolute top-44 right-[16%] w-2.5 h-2.5 rounded-full bg-[#C2621A]/35"
        />

        <header className="max-w-3xl w-full mx-auto px-4 pt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onExit();
            }}
            aria-label="Zamknij wyzwanie na czas"
            className="w-11 h-11 rounded-xl dune-card inline-flex items-center justify-center text-[#5C4934] hover:text-[#1E1810] dark:text-[#C8B594] dark:hover:text-[#F4ECE0] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="text-[11px] font-black tracking-[0.14em] uppercase text-[#C2621A] dark:text-[#F59E0B]">
            Moduł {activeModule.number} · {activeModule.title}
          </span>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center max-w-xl w-full mx-auto px-4 py-4">
          <div className="w-full rounded-3xl dune-card p-5 sm:p-7 animate-dune-modal">
            <div className="flex items-end gap-3 sm:gap-5">
              <div className="shrink-0 -ml-2">
                <AnimatedCharacterSvg
                  character="stilgar"
                  mood="speaking"
                  className="w-36 h-40 sm:w-48 sm:h-52 drop-shadow-[0_6px_12px_rgba(35,27,18,0.14)]"
                />
              </div>
              <div className="min-w-0 flex-1 pb-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#C2621A] dark:text-[#F59E0B]">
                  Próba Czasu Arrakis
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-black tracking-tight text-[#1E1810] dark:text-[#F4ECE0] leading-tight">
                  Sprint 60s
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
                  {getCharacterDisplayName('stilgar')} ({guideProfile.roleLabel}): odpowiadaj błyskawicznie, buduj serię i zyskuj dodatkowy czas!
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#C8B594] dark:border-[#3A3024] p-3 text-center">
                <Timer className="w-4 h-4 mx-auto text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
                <p className="mt-1 font-display text-base font-black tabular-nums">60s</p>
                <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#A89B87]">Na zegarze</p>
              </div>
              <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#C8B594] dark:border-[#3A3024] p-3 text-center">
                <Zap className="w-4 h-4 mx-auto text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                <p className="mt-1 font-display text-base font-black tabular-nums">+2s</p>
                <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#A89B87]">Co serię 3×</p>
              </div>
              <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#C8B594] dark:border-[#3A3024] p-3 text-center">
                <Sparkles className="w-4 h-4 mx-auto text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true" />
                <p className="mt-1 font-display text-base font-black">Bez utraty</p>
                <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#A89B87]">Serc w grze</p>
              </div>
            </div>

            <button
              type="button"
              data-testid="timed-start-btn"
              onClick={startRun}
              className="btn-3d mt-5 w-full py-3.5 px-5 rounded-2xl bg-[#C2621A] hover:bg-[#A85314] border border-[#7C3A0D] border-b-4 text-[#FAF5EA] font-display text-base font-black uppercase tracking-wide cursor-pointer"
            >
              Rozpocznij Sprint 60s
            </button>
          </div>
        </main>
      </div>
    );
  }

  // FINISHED SUMMARY SCREEN
  if (phase === 'finished') {
    const rank = getTimedChallengeRank(score.correctCount);
    const accuracy =
      score.answeredCount > 0
        ? Math.round((score.correctCount / score.answeredCount) * 100)
        : 0;

    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 sm:p-6 dune-canvas text-[#1E1810] dark:text-[#F4ECE0]">
        <ConfettiBurst active={score.correctCount >= 3} />
        <div
          role="region"
          aria-label="Podsumowanie wyzwania na czas"
          className="w-full max-w-lg rounded-3xl dune-card p-5 sm:p-8 text-center animate-dune-modal"
        >
          <div className="flex justify-center">
            <AnimatedCharacterSvg
              character={score.correctCount >= 12 ? 'valeria' : 'fennec'}
              mood={score.correctCount >= 3 ? 'happy' : 'idle'}
              className="w-40 h-44 sm:w-52 sm:h-56"
            />
          </div>

          <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#C2621A] dark:text-[#F59E0B]">
            Koniec czasu · Sprint 60s
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
            {rank.title}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
            {rank.subtitle}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#C8B594] dark:border-[#3A3024] p-3">
              <Sparkles className="w-5 h-5 mx-auto text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
              <p className="mt-1.5 font-display text-2xl font-black tabular-nums">
                +{score.earnedXp}
              </p>
              <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#A89B87]">Zdobyte XP</p>
            </div>
            <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#C8B594] dark:border-[#3A3024] p-3">
              <CheckCircle2 className="w-5 h-5 mx-auto text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
              <p className="mt-1.5 font-display text-2xl font-black tabular-nums">
                {score.correctCount}
              </p>
              <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#A89B87]">
                Trafień ({accuracy}%)
              </p>
            </div>
            <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#C8B594] dark:border-[#3A3024] p-3">
              <Trophy className="w-5 h-5 mx-auto text-[#D97706] dark:text-[#FBBF24]" aria-hidden="true" />
              <p className="mt-1.5 font-display text-2xl font-black tabular-nums">
                {score.bestCombo}×
              </p>
              <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#A89B87]">Najlepsza seria</p>
            </div>
          </div>

          {(() => {
            const correctedSummary = getCorrectedMistakeSummary(stageRetryState.correctedMistakes);
            if (!correctedSummary) return null;
            return (
              <div
                data-testid="timed-corrected-mistake-summary"
                className="mt-4 rounded-2xl border p-3.5 text-left flex items-start gap-2.5 bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40 text-[#14532D] dark:text-[#A7F3D0]"
              >
                <RotateCcw
                  className="w-4 h-4 shrink-0 mt-0.5 text-[#15803D] dark:text-[#34D399]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-sm font-black">{correctedSummary.title}</p>
                  <p className="mt-0.5 text-xs font-medium opacity-90">
                    {correctedSummary.description}
                  </p>
                </div>
              </div>
            );
          })()}

          <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={restartRun}
              className="btn-3d flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#C2621A] hover:bg-[#A85314] border border-[#7C3A0D] border-b-4 text-[#FAF5EA] font-black uppercase text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Zagraj ponownie</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onExit();
              }}
              className="btn-3d flex-1 py-3 px-4 rounded-xl bg-[#EFE6D5] hover:bg-[#E5D7BF] dark:bg-[#221C16] dark:hover:bg-[#2C241C] border border-[#C8B594] dark:border-[#4A3D2D] border-b-4 text-[#1E1810] dark:text-[#F4ECE0] font-black uppercase text-sm cursor-pointer"
            >
              Wróć na ścieżkę
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE PLAYING SCREEN (Compact 100dvh Mobile-First Layout)
  const timerPercent = Math.max(0, Math.min(100, (secondsLeft / TIMED_CHALLENGE_DURATION_SEC) * 100));
  const urgentTimer = secondsLeft <= 10;
  const charName = getCharacterDisplayName(currentQuestion.character);
  const charProfile = getCharacterDuneProfile(currentQuestion.character);
  const charMood =
    lastOutcome === 'hit'
      ? 'happy'
      : lastOutcome === 'miss'
      ? 'sad'
      : 'idle';

  return (
    <div className="min-h-[100dvh] relative overflow-x-clip flex flex-col dune-canvas text-[#1E1810] dark:text-[#F4ECE0]">
      {/* Ambient Drifting Spice Motes */}
      <span
        aria-hidden="true"
        className="animate-dune-spice-mote pointer-events-none absolute top-20 left-[8%] w-2 h-2 rounded-full bg-[#F59E0B]/35"
      />
      <span
        aria-hidden="true"
        className="animate-dune-spice-mote-slow pointer-events-none absolute top-32 right-[10%] w-2.5 h-2.5 rounded-full bg-[#C2621A]/30"
      />

      {/* Sticky Compact Timer & Score Bar */}
      <header className="sticky top-0 z-20 border-b bg-[#FAF5EA]/95 dark:bg-[#14110E]/95 border-[#C8B594] dark:border-[#3A3024] backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              clearPendingTimers();
              onExit();
            }}
            aria-label="Przerwij sprint"
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#E6D9C2] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Timer Bar + Seconds */}
          <div className="flex-1 flex items-center gap-2">
            <div
              role="progressbar"
              aria-valuenow={secondsLeft}
              aria-valuemin={0}
              aria-valuemax={TIMED_CHALLENGE_DURATION_SEC}
              aria-label={`Pozostały czas: ${secondsLeft} sekund`}
              className="flex-1 h-3 rounded-full bg-[#E6D9C2] dark:bg-[#261F18] border border-[#C8B594] dark:border-[#3A3024] overflow-hidden"
            >
              <div
                className={`dune-gloss-fill h-full rounded-full transition-all duration-300 ${
                  urgentTimer ? 'bg-[#B91C1C] dark:bg-[#EF4444]' : 'bg-[#C2621A] dark:bg-[#F59E0B]'
                }`}
                style={{ width: `${timerPercent}%` }}
              />
            </div>

            <div className="relative flex items-center gap-1 shrink-0">
              <Timer
                className={`w-4 h-4 ${
                  urgentTimer ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#C2621A] dark:text-[#F59E0B]'
                }`}
                aria-hidden="true"
              />
              <span
                data-testid="timed-seconds-left"
                className={`font-display text-sm sm:text-base font-black tabular-nums ${
                  urgentTimer ? 'text-[#B91C1C] dark:text-[#F87171]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
                }`}
              >
                {secondsLeft}s
              </span>
              {bonusFlashSec > 0 && (
                <span className="animate-dune-combo ml-0.5 text-xs font-black text-[#15803D] dark:text-[#34D399] tabular-nums">
                  +{bonusFlashSec}s!
                </span>
              )}
            </div>
          </div>

          {/* Live XP + Combo Counter */}
          <div className="flex items-center gap-1.5 shrink-0">
            {score.combo >= 2 && (
              <span
                key={`combo-${score.combo}`}
                className="animate-dune-combo inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-[#FEF3C7] dark:bg-[#2F2110] border border-[#D97706] text-[#92400E] dark:text-[#FBBF24] text-xs font-black tabular-nums"
              >
                <Flame className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                {score.combo}×
              </span>
            )}
            <span className="px-2.5 py-1 rounded-xl bg-[#FAF5EA] dark:bg-[#171310] border border-[#C8B594] dark:border-[#3A3024] text-xs font-black text-[#C2621A] dark:text-[#F59E0B] tabular-nums">
              +{score.earnedXp} XP
            </span>
          </div>
        </div>
      </header>

      {/* Subtle drifting horizon dune at bottom */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 90"
        preserveAspectRatio="none"
        className="animate-dune-wind-drift pointer-events-none fixed bottom-0 inset-x-0 w-[112%] -left-[6%] h-14 text-[#DFCFAE]/40 dark:text-[#241C14]/55 z-0"
      >
        <path d="M0 70 Q 220 18 460 58 T 800 28 L 800 90 L 0 90 Z" fill="currentColor" />
      </svg>

      {/* Main Play Stage */}
      <main className="relative z-10 flex-1 flex flex-col justify-center gap-4 sm:gap-5 max-w-3xl w-full mx-auto px-4 sm:px-6 pt-3 pb-6">
        {/* Top Meta */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-bold text-[#665847] dark:text-[#A89B87]">
          <span className="uppercase tracking-[0.08em]">
            Pytanie #{questionIndex + 1} · {currentQuestion.promptLabel}
          </span>
          <span className="tabular-nums">
            Trafienia: {score.correctCount}
          </span>
        </div>

        {/* Asymmetric Background-Free Character + Monolith Prompt */}
        <div
          key={currentQuestion.id}
          className="animate-dune-card-enter flex flex-row items-end gap-2 sm:gap-5"
        >
          <div className="shrink-0 -ml-1.5 sm:-ml-3">
            <AnimatedCharacterSvg
              character={currentQuestion.character}
              mood={charMood}
              className="w-28 h-32 min-[390px]:w-32 min-[390px]:h-36 sm:w-52 sm:h-56 drop-shadow-[0_6px_12px_rgba(35,27,18,0.14)]"
            />
          </div>

          <div
            data-testid="speech-bubble"
            className="min-w-0 flex-1 overflow-hidden self-start mb-1.5 rounded-tl-2xl rounded-tr-sm rounded-br-2xl rounded-bl-md dune-monolith p-3 sm:p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 flex-1 flex flex-wrap items-center gap-x-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-[#665847] dark:text-[#A89B87]">
                <span className={charProfile.accentTextClass}>{charName}</span>
                <span className="opacity-50" aria-hidden="true">·</span>
                <span>{charProfile.roleLabel}</span>
              </p>
              {speechAvailable && (
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    speakItalian(currentQuestion.italianAudioText);
                  }}
                  aria-label="Posłuchaj wymowy włoskiej"
                  className="w-8 h-8 rounded-lg bg-[#EFE6D5] hover:bg-[#E5D7BF] dark:bg-[#261F18] dark:hover:bg-[#332A21] border border-[#C8B594] dark:border-[#3A3024] inline-flex items-center justify-center text-[#C2621A] dark:text-[#F59E0B] cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="mt-2 font-display text-base min-[390px]:text-lg sm:text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0] leading-snug break-words [overflow-wrap:anywhere]">
              {currentQuestion.sourcePhrase}
            </p>
          </div>
        </div>

        {triedWrongIndices.length > 0 && selectedIdx === null && (
          <div className="rounded-xl bg-[#FEF3C7] dark:bg-[#2B1F0E] border border-[#D97706]/50 px-3 py-2 flex items-center gap-2 text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
            <RotateCcw className="w-4 h-4 shrink-0 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
            <span>Jedna szansa poprawy w tym etapie! Wybierz inną odpowiedź.</span>
          </div>
        )}

        {/* 4 Tactile Answer Choices */}
        <div
          role="group"
          aria-label="Wybierz tłumaczenie"
          className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:gap-3"
        >
          {currentQuestion.options.map((optionText, idx) => {
            const isSelected = selectedIdx === idx;
            const isCorrectOpt = idx === currentQuestion.correctIndex;
            const showResult = selectedIdx !== null;
            const isTriedWrong = !showResult && triedWrongIndices.includes(idx);

            let btnStyle =
              'bg-[#FAF5EA] hover:bg-[#F3E9D4] dark:bg-[#1E1915] dark:hover:bg-[#29221C] border-[#BFA984] dark:border-[#4A3D2D] border-b-[#9A815B] dark:border-b-[#120E0B] text-[#1E1810] dark:text-[#F4ECE0]';
            if (showResult) {
              if (isCorrectOpt) {
                btnStyle =
                  'bg-[#DCFCE7] dark:bg-[#143322] border-[#15803D] dark:border-[#34D399] border-b-[#166534] text-[#14532D] dark:text-[#D1FAE5]';
              } else if (isSelected && !isCorrectOpt) {
                btnStyle =
                  'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] dark:border-[#F87171] border-b-[#991B1B] text-[#7F1D1D] dark:text-[#FEE2E2]';
              } else {
                btnStyle =
                  'bg-[#EFE6D5]/70 dark:bg-[#1A1511]/70 border-[#C8B594] dark:border-[#332A21] text-[#8E7554] dark:text-[#786550]';
              }
            } else if (isTriedWrong) {
              btnStyle =
                'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] dark:border-[#F87171] border-b-[#991B1B] text-[#7F1D1D] dark:text-[#FEE2E2] opacity-80';
            }

            return (
              <button
                key={`${currentQuestion.id}-opt-${idx}`}
                type="button"
                data-testid={`timed-option-${idx}`}
                disabled={selectedIdx !== null || isTriedWrong}
                onClick={() => handleSelectOption(idx)}
                className={`btn-3d min-h-[52px] sm:min-h-[60px] px-3.5 py-2.5 rounded-2xl border-2 border-b-[4px] flex items-center gap-2.5 text-left transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <span className="w-6 h-6 rounded-lg bg-[#E6D9C2] dark:bg-[#2C241C] border border-[#BBA47E] dark:border-[#4A3D2D] text-[11px] font-black tabular-nums inline-flex items-center justify-center shrink-0 text-[#5C4934] dark:text-[#D1C1AA]">
                  {isTriedWrong ? '×' : idx + 1}
                </span>
                <span className="font-bold text-sm sm:text-base leading-snug break-words">
                  {optionText}
                </span>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
