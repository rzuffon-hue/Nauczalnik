import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Coffee,
  Eye,
  Flame,
  Heart,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { CourseModule, UserProgress } from '../types/course';
import {
  DAILY_WARMUP_BEAN_REWARD,
  DAILY_WARMUP_XP_REWARD,
  buildDailyWarmupDeck,
} from '../utils/dailyWarmupLogic';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playWrongSound,
} from '../utils/soundEffects';
import { speakItalian } from '../utils/speech';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { CharacterSpeechStage } from './CharacterSpeechStage';
import { ConfettiBurst } from './ConfettiBurst';
import { MascotSvg } from './MascotSvg';

interface DailyWarmupModalProps {
  isOpen: boolean;
  modules: CourseModule[];
  progress: UserProgress;
  todayIso: string;
  soundEnabled: boolean;
  onComplete: () => void;
  onDismiss: () => void;
}

type WarmupStage = 'intro' | 'playing' | 'summary';

export const DailyWarmupModal: React.FC<DailyWarmupModalProps> = ({
  isOpen,
  modules,
  progress,
  todayIso,
  soundEnabled,
  onComplete,
  onDismiss,
}) => {
  const [stage, setStage] = useState<WarmupStage>('intro');
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [speakingRate, setSpeakingRate] = useState<'normal' | 'slow' | null>(null);
  const [revealListeningText, setRevealListeningText] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const deck = useMemo(() => {
    if (!isOpen) return [];
    return buildDailyWarmupDeck(modules, progress, todayIso);
    // Freeze deck per open/day so answering or state changes never reshuffle mid-session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, todayIso, modules]);

  useEffect(() => {
    if (isOpen) {
      setStage('intro');
      setIndex(0);
      setSelectedIdx(null);
      setCorrectCount(0);
      setSpeakingRate(null);
      setRevealListeningText(false);
      setShowConfetti(false);
    }
  }, [isOpen]);

  const currentQ = deck[index] ?? null;

  // Auto-play listening prompt gently when arriving on a listening question
  useEffect(() => {
    if (!isOpen || stage !== 'playing' || !currentQ) return;
    setRevealListeningText(false);
    if (currentQ.sourceKind === 'listening' && currentQ.italianAudioText) {
      const timer = window.setTimeout(() => {
        setSpeakingRate('normal');
        speakItalian(currentQ.italianAudioText!, () => setSpeakingRate(null), {
          rate: 0.92,
        });
      }, 280);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, stage, index, currentQ]);

  const handleSpeak = (mode: 'normal' | 'slow') => {
    if (!currentQ?.italianAudioText) return;
    playClickSound(soundEnabled);
    setSpeakingRate(mode);
    speakItalian(currentQ.italianAudioText, () => setSpeakingRate(null), {
      rate: mode === 'slow' ? 0.62 : 0.95,
    });
  };

  const handleSelectOption = (optIdx: number) => {
    if (!currentQ || selectedIdx !== null) return;
    setSelectedIdx(optIdx);
    const isCorrect = optIdx === currentQ.correctIndex;
    if (isCorrect) {
      playCorrectSound(soundEnabled);
      setCorrectCount((prev) => prev + 1);
    } else {
      playWrongSound(soundEnabled);
    }
  };

  const handleNext = () => {
    playClickSound(soundEnabled);
    if (index + 1 >= deck.length) {
      setStage('summary');
      setShowConfetti(true);
      playCelebrationSound(soundEnabled);
      onComplete();
      return;
    }
    setIndex((prev) => prev + 1);
    setSelectedIdx(null);
    setRevealListeningText(false);
    setSpeakingRate(null);
  };

  // Keyboard shortcuts (1-4 to pick, Enter to continue, Escape to skip)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
        return;
      }
      if (stage === 'playing' && currentQ) {
        if (selectedIdx === null && ['1', '2', '3', '4'].includes(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < currentQ.options.length) {
            e.preventDefault();
            handleSelectOption(idx);
          }
        } else if (selectedIdx !== null && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleNext();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Prevent background page scrolling while modal or full-screen warm-up is active
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || deck.length === 0) return null;

  const progressPercent =
    stage === 'summary'
      ? 100
      : stage === 'playing'
      ? Math.round(((index + (selectedIdx !== null ? 1 : 0)) / deck.length) * 100)
      : 0;

  const answeredCorrect = currentQ && selectedIdx === currentQ.correctIndex;
  const mood =
    selectedIdx === null
      ? speakingRate !== null
        ? 'speaking'
        : 'idle'
      : answeredCorrect
      ? 'happy'
      : 'sad';

  const sourceBadgeClass =
    currentQ?.sourceKind === 'mistake'
      ? 'text-[#B45309] dark:text-[#FBBF24]'
      : currentQ?.sourceKind === 'listening'
      ? 'text-[#0284C7] dark:text-[#38BDF8]'
      : 'text-[#15803D] dark:text-[#4ADE80]';

  // STAGE 1: INTRO — compact dialog window with a clear, prominent Skip button
  if (stage === 'intro') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#120E0B]/65 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="daily-warmup-title"
      >
        <div className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FAF5EA] dark:bg-[#171310] border-2 border-[#D6C6AA] dark:border-[#3A3024] shadow-[0_24px_56px_-18px_rgba(18,14,11,0.55)]">
          {/* Top Bar */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 pt-4 pb-1 bg-[#FAF5EA]/95 dark:bg-[#171310]/95 backdrop-blur-xs">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[#C2621A] dark:text-[#FBBF24]">
              <Coffee className="w-4 h-4" aria-hidden="true" />
              <span>Rozgrzewka dnia</span>
            </div>

            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onDismiss();
              }}
              aria-label="Zamknij poranną rozgrzewkę"
              className="w-8 h-8 rounded-xl inline-flex items-center justify-center text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#261F18] cursor-pointer shrink-0"
            >
              <X className="w-4.5 h-4.5" aria-hidden="true" />
            </button>
          </div>

          <div className="px-5 pt-1 pb-6 text-center flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <AnimatedCharacterSvg
                character="marco"
                mood="happy"
                className="w-36 h-36 sm:w-40 sm:h-40"
              />
            </div>

            <h2
              id="daily-warmup-title"
              className="mt-1 font-display text-2xl sm:text-[26px] font-black text-[#1E1810] dark:text-[#F4ECE0] leading-tight"
            >
              Poranna rozgrzewka
            </h2>
            <p className="mt-2 max-w-sm text-sm font-medium text-[#5C4934] dark:text-[#C8B594] leading-relaxed">
              {deck.length} szybkich pytań z Twoich poprzednich lekcji (ok. 45 sekund).
              Bez utraty serc — spokojnie rozruszaj pamięć przed trasą!
            </p>

            {/* Inline reward summary strip */}
            <div className="mt-4 w-full max-w-sm rounded-2xl bg-[#EFE6D5]/75 dark:bg-[#221C16] border border-[#D6C6AA] dark:border-[#3A3024] px-4 py-3 flex items-center justify-around gap-2">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#B45309] dark:text-[#FBBF24]">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>+{DAILY_WARMUP_XP_REWARD} XP</span>
              </div>
              <span className="h-4 w-px bg-[#D6C6AA] dark:bg-[#3A3024]" aria-hidden="true" />
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#9A3412] dark:text-[#FDBA74]">
                <Coffee className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>+{DAILY_WARMUP_BEAN_REWARD} ziaren</span>
              </div>
              <span className="h-4 w-px bg-[#D6C6AA] dark:bg-[#3A3024]" aria-hidden="true" />
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#EA580C] dark:text-[#FB923C]">
                <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Seria</span>
              </div>
            </div>

            <div className="mt-5 w-full max-w-sm flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setStage('playing');
                }}
                className="btn-3d w-full min-h-[50px] px-5 py-3 rounded-2xl bg-[#15803D] hover:bg-[#166534] border-2 border-[#14532D] border-b-[4px] text-white font-display font-black text-base cursor-pointer"
              >
                Zaczynam rozgrzewkę
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onDismiss();
                }}
                className="btn-3d w-full min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#241E18] dark:hover:bg-[#2E261E] border-2 border-[#C8B594] dark:border-[#4A3D2F] border-b-[4px] text-[#4A3B2A] dark:text-[#EFE6D5] font-display font-extrabold text-sm sm:text-[15px] cursor-pointer transition-colors"
              >
                Pomiń rozgrzewkę
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STAGE 3: SUMMARY — full-screen celebratory view matching LessonPlayer
  if (stage === 'summary') {
    const streakDays = Math.max(1, progress.streak);
    return (
      <div
        className="fixed inset-0 z-50 overflow-y-auto dune-canvas flex flex-col items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="daily-warmup-title"
      >
        <div className="relative overflow-hidden w-full max-w-lg rounded-3xl dune-card p-6 sm:p-8 text-center">
          {showConfetti && <ConfettiBurst active={showConfetti} />}
          <div className="relative z-20 flex flex-col items-center">
            <MascotSvg mood="celebrate" className="w-28 h-28 sm:w-32 sm:h-32" />

            <h2
              id="daily-warmup-title"
              className="mt-2 font-display text-2xl sm:text-3xl font-black text-[#1E1810] dark:text-[#F4ECE0]"
            >
              Rozgrzewka zaliczona!
            </h2>
            <p className="mt-1.5 text-sm sm:text-base font-semibold text-[#5C4934] dark:text-[#C8B594]">
              Trafienia: {correctCount}/{deck.length} · Jesteś gotowy na dzisiejszą trasę!
            </p>

            <div className="mt-5 w-full grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl bg-[#FEF3C7] dark:bg-[#2A1E0F] border border-[#F59E0B]/60 p-3.5 flex flex-col items-center gap-0.5">
                <Sparkles className="w-5 h-5 text-[#D97706]" aria-hidden="true" />
                <span className="font-display text-xl font-black text-[#92400E] dark:text-[#FCD34D] tabular-nums">
                  +{DAILY_WARMUP_XP_REWARD}
                </span>
                <span className="text-[11px] font-bold text-[#78350F] dark:text-[#FDE68A]">XP</span>
              </div>
              <div className="rounded-2xl bg-[#FFEDD5] dark:bg-[#2E1A0E] border border-[#EA580C]/50 p-3.5 flex flex-col items-center gap-0.5">
                <Coffee className="w-5 h-5 text-[#C2410C]" aria-hidden="true" />
                <span className="font-display text-xl font-black text-[#9A3412] dark:text-[#FDBA74] tabular-nums">
                  +{DAILY_WARMUP_BEAN_REWARD}
                </span>
                <span className="text-[11px] font-bold text-[#7C2D12] dark:text-[#FED7AA]">ziaren</span>
              </div>
              <div className="rounded-2xl bg-[#DCFCE7] dark:bg-[#122619] border border-[#22C55E]/50 p-3.5 flex flex-col items-center gap-0.5">
                <Flame className="w-5 h-5 text-[#15803D]" aria-hidden="true" />
                <span className="font-display text-xl font-black text-[#14532D] dark:text-[#86EFAC] tabular-nums">
                  {streakDays}
                </span>
                <span className="text-[11px] font-bold text-[#166534] dark:text-[#BBF7D0]">
                  {streakDays === 1 ? 'dzień serii' : 'dni serii'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onDismiss();
              }}
              className="btn-3d mt-6 w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] border-2 border-[#14532D] border-b-[4px] text-white font-display font-black text-base cursor-pointer"
            >
              Idę na trasę
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STAGE 2: PLAYING — full-screen lesson layout matching LessonPlayer
  return (
    <div
      data-testid="daily-warmup-fullscreen"
      className="fixed inset-0 z-50 overflow-y-auto dune-canvas flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-warmup-title"
    >
      {/* Clean Minimal Top Bar matching LessonPlayer */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#FAF5EA]/90 dark:bg-[#14110E]/90">
        <div className="max-w-3xl mx-auto px-3 sm:px-6 h-13 sm:h-15 flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onDismiss();
            }}
            aria-label="Wyjdź z porannej rozgrzewki"
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl cursor-pointer shrink-0 transition-colors text-[#8E7554] hover:text-[#1E1810] hover:bg-[#E6D9C2] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17]"
          >
            <X className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          </button>

          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <div
              role="progressbar"
              aria-valuenow={index + (selectedIdx !== null ? 1 : 0)}
              aria-valuemin={0}
              aria-valuemax={deck.length}
              aria-label={`Postęp rozgrzewki: pytanie ${index + 1} z ${deck.length}`}
              className="flex-1 h-3 sm:h-3.5 rounded-full bg-[#E5D8C1] dark:bg-[#261F18] overflow-hidden"
            >
              <div
                className="dune-gloss-fill h-full rounded-full bg-[#C2621A] transition-all duration-300"
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>
            <span className="text-[11px] sm:text-xs font-extrabold tabular-nums text-[#8E7554] dark:text-[#A89B87] shrink-0">
              {index + 1}/{deck.length}
            </span>
          </div>

          <div
            className="flex items-center gap-1.5 text-[#E11D48] dark:text-[#FB7185] font-black text-sm sm:text-base shrink-0"
            aria-label="Bez utraty serc"
            title="Bez utraty serc"
          >
            <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
            <span aria-hidden="true">∞</span>
          </div>
        </div>
      </header>

      {/* Main Full-Screen Exercise Area */}
      <main className="flex-1 flex flex-col justify-between gap-4 sm:gap-6 max-w-3xl w-full mx-auto px-4 sm:px-6 pt-3 pb-6 sm:py-6">
        {currentQ && (
          <div className="flex-1 flex flex-col gap-3 sm:gap-5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-black uppercase tracking-[0.08em] ${sourceBadgeClass}`}
              >
                <Coffee className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Poranna rozgrzewka · {currentQ.sourceLabel}</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#665847] dark:text-[#A89B87] shrink-0">
                <span>Bez utraty serc</span>
              </span>
            </div>

            <h2
              id="daily-warmup-title"
              className="font-display text-xl sm:text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0] leading-snug"
            >
              {currentQ.promptLabel}
            </h2>

            {currentQ.hideTextInitially && !revealListeningText && selectedIdx === null ? (
              <div className="flex flex-row items-center gap-2.5 sm:gap-4 my-1">
                <div className="shrink-0 -ml-1">
                  <AnimatedCharacterSvg
                    character={currentQ.character}
                    mood={mood}
                    className="w-[116px] h-[128px] min-[390px]:w-[132px] min-[390px]:h-[146px] sm:w-[164px] sm:h-[180px]"
                  />
                </div>
                <div
                  data-testid="speech-bubble"
                  className="min-w-0 flex-1 overflow-hidden rounded-2xl bg-[#FAF5EA] dark:bg-[#1E1914] border-2 border-[#D6C6AA] dark:border-[#3A3024] p-4 sm:p-5 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSpeak('normal')}
                      className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] border border-[#075985] border-b-[3px] text-white text-sm font-extrabold cursor-pointer"
                    >
                      <Volume2
                        className={`w-4 h-4 ${speakingRate === 'normal' ? 'animate-pulse' : ''}`}
                        aria-hidden="true"
                      />
                      <span>Odtwórz</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSpeak('slow')}
                      className="btn-3d inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#261F18] border border-[#C8B594] dark:border-[#3A3024] border-b-[3px] text-[#1E1810] dark:text-[#F4ECE0] text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      <span>Wolniej</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRevealListeningText(true)}
                    className="self-start inline-flex items-start gap-1.5 text-left text-xs sm:text-sm font-bold leading-snug text-[#665847] hover:text-[#1E1810] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] cursor-pointer"
                  >
                    <Eye className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Nie możesz słuchać? Pokaż tekst</span>
                  </button>
                </div>
              </div>
            ) : (
              <CharacterSpeechStage
                key={currentQ.id}
                layout="hero"
                character={currentQ.character}
                mood={mood}
                phrase={currentQ.sourcePhrase}
                visualEmoji={currentQ.visualEmoji}
                dottedUnderline={currentQ.dottedUnderline}
                hintText={
                  currentQ.dottedUnderline
                    ? currentQ.explanation ||
                      `Znaczenie: ${currentQ.options[currentQ.correctIndex]}`
                    : undefined
                }
                italianAudioText={currentQ.italianAudioText}
                phoneticHint={currentQ.phoneticHint}
                speakingRate={speakingRate}
                onSpeak={currentQ.italianAudioText ? handleSpeak : undefined}
              />
            )}

            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 pt-2 mt-auto sm:mt-2">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = selectedIdx === optIdx;
                const isCorrectOpt = optIdx === currentQ.correctIndex;
                let styleClass =
                  'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#1E1914] dark:hover:bg-[#29221C] border-[#D6C6AA] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]';
                if (selectedIdx !== null) {
                  if (isCorrectOpt) {
                    styleClass =
                      'bg-[#DCFCE7] dark:bg-[#143320] border-[#15803D] dark:border-[#34D399] text-[#14532D] dark:text-[#D1FAE5]';
                  } else if (isSelected && !isCorrectOpt) {
                    styleClass =
                      'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] dark:border-[#F87171] text-[#7F1D1D] dark:text-[#FEE2E2]';
                  } else {
                    styleClass =
                      'bg-[#EFE6D5]/60 dark:bg-[#1A1511]/60 border-[#D6C6AA] dark:border-[#332A21] text-[#8E7554] dark:text-[#786550]';
                  }
                }

                return (
                  <button
                    key={`${currentQ.id}-${optIdx}`}
                    type="button"
                    disabled={selectedIdx !== null}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`btn-3d min-h-[56px] sm:min-h-[62px] px-4 py-3 rounded-2xl border-2 border-b-[4px] flex items-center gap-3 text-left font-display text-sm sm:text-base font-bold transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#EFE6D5] dark:bg-[#2A221A] text-xs font-black tabular-nums inline-flex items-center justify-center shrink-0">
                      {optIdx + 1}
                    </span>
                    <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere] leading-snug">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Sticky Action & Feedback Footer matching LessonPlayer */}
      <footer
        className={`sticky bottom-0 z-20 transition-colors ${
          selectedIdx !== null && currentQ
            ? answeredCorrect
              ? 'border-t-2 bg-[#DCFCE7] dark:bg-[#112618] border-[#86EFAC] dark:border-[#166534]'
              : 'border-t-2 bg-[#FEF3C7] dark:bg-[#2A1E0F] border-[#F59E0B]/70'
            : 'border-t border-[#E5D8C1]/80 dark:border-[#261F18] bg-[#FAF5EA]/92 dark:bg-[#14110E]/92 backdrop-blur-sm'
        }`}
      >
        {selectedIdx !== null && currentQ ? (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-3.5 pb-4 sm:pb-6 flex flex-col gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <CheckCircle2
                className={`w-6 h-6 shrink-0 mt-0.5 ${
                  answeredCorrect
                    ? 'text-[#15803D] dark:text-[#4ADE80]'
                    : 'text-[#B45309] dark:text-[#FBBF24]'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p
                  className={`font-display text-base sm:text-lg font-black leading-snug ${
                    answeredCorrect
                      ? 'text-[#14532D] dark:text-[#86EFAC]'
                      : 'text-[#78350F] dark:text-[#FDE68A]'
                  }`}
                >
                  {answeredCorrect
                    ? 'Brawo! Pamiętasz świetnie!'
                    : `Spokojnie — poprawna odpowiedź: ${currentQ.options[currentQ.correctIndex]}`}
                </p>
                {currentQ.explanation && (
                  <p
                    className={`mt-0.5 text-xs sm:text-sm font-medium leading-snug ${
                      answeredCorrect
                        ? 'text-[#166534] dark:text-[#BBF7D0]'
                        : 'text-[#92400E] dark:text-[#FCD34D]'
                    }`}
                  >
                    {currentQ.explanation}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="btn-3d w-full py-3 sm:py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] border-2 border-[#14532D] border-b-[4px] text-white font-display font-black tracking-wide uppercase text-sm sm:text-base cursor-pointer"
            >
              {index + 1 >= deck.length ? 'Odbierz nagrodę' : 'Dalej'}
            </button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-bold text-[#8E7554] dark:text-[#A89B87]">
              Wybierz odpowiedź powyżej — bez utraty serc
            </span>
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onDismiss();
              }}
              className="text-xs sm:text-sm font-extrabold text-[#665847] hover:text-[#1E1810] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] px-3 py-1.5 rounded-xl hover:bg-[#EFE6D5] dark:hover:bg-[#221C17] transition-colors cursor-pointer shrink-0"
            >
              Pomiń
            </button>
          </div>
        )}
      </footer>
    </div>
  );
};
