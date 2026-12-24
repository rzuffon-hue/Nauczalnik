import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Flame, RotateCcw, Sparkles, Volume2, X, Zap } from 'lucide-react';
import { CourseModule, UserProgress } from '../types/course';
import {
  getCharacterDisplayName,
  getCharacterDuneProfile,
} from '../utils/characterLogic';
import { getTodayIsoDate } from '../utils/courseLogic';
import {
  MICRO_DRILL_QUESTION_COUNT,
  buildDailyMicroDrillDeck,
  calculateMicroDrillXp,
} from '../utils/microDrillLogic';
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

interface MicroDrillModalProps {
  isOpen: boolean;
  modules: CourseModule[];
  progress: UserProgress;
  soundEnabled: boolean;
  onCompleteDrill: (earnedXp: number, studySeconds: number) => void;
  onClose: () => void;
}

export const MicroDrillModal: React.FC<MicroDrillModalProps> = ({
  isOpen,
  modules,
  progress,
  soundEnabled,
  onCompleteDrill,
  onClose,
}) => {
  const [seedOffset, setSeedOffset] = useState(0);
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [triedWrongIndices, setTriedWrongIndices] = useState<number[]>([]);
  const [stageRetryState, setStageRetryState] = useState<StageRetryState>(() =>
    createStageRetryState()
  );
  const [isFinished, setIsFinished] = useState(false);

  const startedAtRef = useRef<number>(Date.now());
  const timerRef = useRef<number | null>(null);
  const rewardClaimedRef = useRef(false);

  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const deck = useMemo(
    () => buildDailyMicroDrillDeck(modules, progress, todayIso, seedOffset),
    [modules, progress, todayIso, seedOffset]
  );

  const speechAvailable = useMemo(() => isSpeechSupported(), []);

  useEffect(() => {
    if (!isOpen) return;
    startedAtRef.current = Date.now();
    rewardClaimedRef.current = false;
    setIndex(0);
    setCorrectCount(0);
    setSelectedIdx(null);
    setTriedWrongIndices([]);
    setStageRetryState(createStageRetryState());
    setIsFinished(false);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isOpen, seedOffset]);

  const currentQ = deck[index];

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (
        !isOpen ||
        isFinished ||
        !currentQ ||
        selectedIdx !== null ||
        triedWrongIndices.includes(optionIndex)
      ) {
        return;
      }

      const isHit = optionIndex === currentQ.correctIndex;
      const retryResult = evaluateStageAttempt(stageRetryState, isHit);
      setStageRetryState(retryResult.nextState);

      if (retryResult.outcome === 'retry_offered') {
        playWrongSound(soundEnabled);
        setTriedWrongIndices((prev) => [...prev, optionIndex]);
        return;
      }

      setSelectedIdx(optionIndex);
      const nextCorrect = retryResult.shouldAdvanceCorrectCount
        ? correctCount + 1
        : correctCount;

      if (retryResult.shouldAdvanceCorrectCount) {
        setCorrectCount(nextCorrect);
        playCorrectSound(soundEnabled, nextCorrect);
      } else {
        playWrongSound(soundEnabled);
      }

      timerRef.current = window.setTimeout(() => {
        if (index + 1 >= deck.length) {
          setIsFinished(true);
          if (!rewardClaimedRef.current) {
            rewardClaimedRef.current = true;
            const earnedXp = calculateMicroDrillXp(nextCorrect, deck.length);
            const elapsedSec = Math.max(
              15,
              Math.round((Date.now() - startedAtRef.current) / 1000)
            );
            if (nextCorrect >= 2) {
              playCelebrationSound(soundEnabled);
            }
            if (earnedXp > 0) {
              onCompleteDrill(earnedXp, elapsedSec);
            }
          }
        } else {
          setIndex((prev) => prev + 1);
          setSelectedIdx(null);
          setTriedWrongIndices([]);
          setStageRetryState((prev) => advanceRetryToNextExercise(prev));
        }
      }, isHit ? 420 : 680);
    },
    [
      isOpen,
      isFinished,
      currentQ,
      selectedIdx,
      triedWrongIndices,
      stageRetryState,
      correctCount,
      index,
      deck.length,
      soundEnabled,
      onCompleteDrill,
    ]
  );

  useEffect(() => {
    if (!isOpen || isFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') {
        const idx = Number(e.key) - 1;
        if (currentQ && idx < currentQ.options.length) {
          e.preventDefault();
          handleSelectOption(idx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isFinished, currentQ, handleSelectOption]);

  if (!isOpen) return null;

  const earnedXp = calculateMicroDrillXp(correctCount, deck.length);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0D0B09]/76"
      role="dialog"
      aria-modal="true"
      aria-labelledby="micro-drill-title"
    >
      <ConfettiBurst active={isFinished && correctCount === deck.length} />
      <div className="animate-dune-modal w-full max-w-lg rounded-3xl dune-card p-5 sm:p-6 text-[#1E1810] dark:text-[#F4ECE0]">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DFCFAE] dark:border-[#3A3024]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F59E0B] border border-[#B45309] flex items-center justify-center text-[#231B12] shrink-0">
              <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="micro-drill-title"
                className="font-display text-lg font-black leading-tight"
              >
                Karta Dnia · 30s
              </h2>
              <p className="text-[11px] font-bold text-[#7D684E] dark:text-[#B8A58C] tabular-nums">
                {isFinished
                  ? 'Dzienna rozgrzewka ukończona'
                  : `Pytanie ${index + 1} z ${deck.length || MICRO_DRILL_QUESTION_COUNT}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onClose();
            }}
            aria-label="Zamknij Kartę Dnia"
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {isFinished || !currentQ ? (
          <div className="pt-5 text-center">
            <div className="flex justify-center">
              <AnimatedCharacterSvg
                character="dalia"
                mood={correctCount >= 2 ? 'happy' : 'idle'}
                className="w-36 h-40 sm:w-44 sm:h-48"
              />
            </div>

            <h3 className="mt-2 font-display text-2xl font-black">
              {correctCount === deck.length
                ? 'Perfekcyjna Karta Dnia!'
                : 'Świetna rozgrzewka!'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
              Trafiono {correctCount} z {deck.length} szybkich zwrotów.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#C8B594] dark:border-[#3A3024] p-3">
                <Sparkles className="w-5 h-5 mx-auto text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
                <p className="mt-1 font-display text-xl font-black tabular-nums">
                  +{earnedXp} XP
                </p>
                <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#A89B87]">
                  Bonus dnia
                </p>
              </div>
              <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#C8B594] dark:border-[#3A3024] p-3">
                <CheckCircle2 className="w-5 h-5 mx-auto text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                <p className="mt-1 font-display text-xl font-black tabular-nums">
                  {correctCount}/{deck.length}
                </p>
                <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#A89B87]">
                  Dokładność
                </p>
              </div>
            </div>

            {(() => {
              const correctedSummary = getCorrectedMistakeSummary(stageRetryState.correctedMistakes);
              if (!correctedSummary) return null;
              return (
                <div
                  data-testid="micro-corrected-mistake-summary"
                  className="mt-3.5 rounded-2xl border p-3 text-left flex items-start gap-2.5 bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40 text-[#14532D] dark:text-[#A7F3D0]"
                >
                  <RotateCcw
                    className="w-4 h-4 shrink-0 mt-0.5 text-[#15803D] dark:text-[#34D399]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-sm font-black">{correctedSummary.title}</p>
                    <p className="mt-0.5 text-[11px] font-medium opacity-90">
                      {correctedSummary.description}
                    </p>
                  </div>
                </div>
              );
            })()}

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setSeedOffset((s) => s + 1);
                }}
                className="btn-3d flex-1 py-3 px-4 rounded-xl bg-[#EFE6D5] hover:bg-[#E5D7BF] dark:bg-[#221C16] dark:hover:bg-[#2C241C] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-4 text-xs font-black uppercase cursor-pointer"
              >
                Nowy zestaw (3 pytania)
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onClose();
                }}
                className="btn-3d flex-1 py-3 px-4 rounded-xl bg-[#C2621A] hover:bg-[#A85314] border border-[#7C3A0D] border-b-4 text-[#FAF5EA] text-xs font-black uppercase cursor-pointer"
              >
                Gotowe
              </button>
            </div>
          </div>
        ) : (
          <div className="pt-4 space-y-4">
            {/* Step Progress Bars */}
            <div className="flex items-center gap-2">
              {deck.map((q, i) => (
                <div
                  key={q.id}
                  className={`h-2 flex-1 rounded-full transition-colors ${
                    i < index
                      ? 'bg-[#15803D] dark:bg-[#34D399]'
                      : i === index
                      ? 'bg-[#C2621A] dark:bg-[#F59E0B]'
                      : 'bg-[#E5D8C1] dark:bg-[#261F18]'
                  }`}
                />
              ))}
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#C2621A] dark:text-[#F59E0B] tabular-nums ml-1">
                <Flame className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                {correctCount}/{deck.length}
              </span>
            </div>

            {/* Asymmetric Character + Phrase */}
            {(() => {
              const charName = getCharacterDisplayName(currentQ.character);
              const charProfile = getCharacterDuneProfile(currentQ.character);
              const mood =
                selectedIdx === null
                  ? triedWrongIndices.length > 0
                    ? 'sad'
                    : 'idle'
                  : selectedIdx === currentQ.correctIndex
                  ? 'happy'
                  : 'sad';

              return (
                <div
                  key={currentQ.id}
                  className="animate-dune-card-enter flex items-end gap-2 sm:gap-4"
                >
                  <AnimatedCharacterSvg
                    character={currentQ.character}
                    mood={mood}
                    className="w-24 h-28 min-[390px]:w-28 min-[390px]:h-32 sm:w-40 sm:h-44 shrink-0 -ml-1.5 drop-shadow-[0_5px_10px_rgba(35,27,18,0.12)]"
                  />
                  <div
                    data-testid="speech-bubble"
                    className="min-w-0 flex-1 overflow-hidden self-start mb-1 rounded-tl-2xl rounded-tr-sm rounded-br-2xl rounded-bl-md dune-monolith p-3 sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 flex-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#665847] dark:text-[#A89B87] truncate">
                        <span className={charProfile.accentTextClass}>{charName}</span>
                        <span className="mx-1 opacity-50">·</span>
                        <span>{charProfile.roleLabel}</span>
                      </p>
                      {speechAvailable && (
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            speakItalian(currentQ.italianAudioText);
                          }}
                          aria-label="Odsłuchaj wymowę"
                          className="w-8 h-8 rounded-lg bg-[#EFE6D5] hover:bg-[#E5D7BF] dark:bg-[#261F18] border border-[#C8B594] dark:border-[#3A3024] inline-flex items-center justify-center text-[#C2621A] dark:text-[#F59E0B] shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <p className="mt-1.5 text-[11px] font-bold text-[#7D684E] dark:text-[#B8A58C] break-words [overflow-wrap:anywhere]">
                      {currentQ.promptLabel}
                    </p>
                    <p className="mt-1 font-display text-base min-[390px]:text-lg sm:text-xl font-black leading-snug break-words [overflow-wrap:anywhere]">
                      {currentQ.sourcePhrase}
                    </p>
                  </div>
                </div>
              );
            })()}

            {triedWrongIndices.length > 0 && selectedIdx === null && (
              <div className="rounded-xl bg-[#FEF3C7] dark:bg-[#2B1F0E] border border-[#D97706]/50 px-3 py-2 flex items-center gap-2 text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
                <RotateCcw className="w-4 h-4 shrink-0 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
                <span>Jedna szansa poprawy w tym etapie! Wybierz inną odpowiedź.</span>
              </div>
            )}

            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2.5">
              {currentQ.options.map((optionText, idx) => {
                const isSelected = selectedIdx === idx;
                const isCorrectOpt = idx === currentQ.correctIndex;
                const showResult = selectedIdx !== null;
                const isTriedWrong = !showResult && triedWrongIndices.includes(idx);

                let btnClass =
                  'bg-[#FAF5EA] hover:bg-[#F3E9D4] dark:bg-[#1E1915] dark:hover:bg-[#29221C] border-[#BFA984] dark:border-[#4A3D2D] border-b-[#9A815B] dark:border-b-[#120E0B]';
                if (showResult) {
                  if (isCorrectOpt) {
                    btnClass =
                      'bg-[#DCFCE7] dark:bg-[#143322] border-[#15803D] dark:border-[#34D399] border-b-[#166534] text-[#14532D] dark:text-[#D1FAE5]';
                  } else if (isSelected && !isCorrectOpt) {
                    btnClass =
                      'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] dark:border-[#F87171] border-b-[#991B1B] text-[#7F1D1D] dark:text-[#FEE2E2]';
                  } else {
                    btnClass =
                      'bg-[#EFE6D5]/70 dark:bg-[#1A1511]/70 border-[#C8B594] dark:border-[#332A21] text-[#8E7554] dark:text-[#786550]';
                  }
                } else if (isTriedWrong) {
                  btnClass =
                    'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] dark:border-[#F87171] border-b-[#991B1B] text-[#7F1D1D] dark:text-[#FEE2E2] opacity-80';
                }

                return (
                  <button
                    key={`${currentQ.id}-opt-${idx}`}
                    type="button"
                    data-testid={`micro-option-${idx}`}
                    disabled={selectedIdx !== null || isTriedWrong}
                    onClick={() => handleSelectOption(idx)}
                    className={`btn-3d min-h-[48px] px-3 py-2.5 rounded-2xl border-2 border-b-[4px] flex items-center gap-2 text-left transition-colors cursor-pointer disabled:cursor-default ${btnClass}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-[#E6D9C2] dark:bg-[#2C241C] border border-[#BBA47E] dark:border-[#4A3D2D] text-[11px] font-black tabular-nums inline-flex items-center justify-center shrink-0">
                      {isTriedWrong ? '×' : idx + 1}
                    </span>
                    <span className="font-bold text-sm leading-snug break-words">
                      {optionText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
