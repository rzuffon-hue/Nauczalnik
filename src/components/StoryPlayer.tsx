import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpenText,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  RotateCcw,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { PathNode, StorySegment } from '../types/course';
import { speakItalian } from '../utils/speech';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playWrongSound,
} from '../utils/soundEffects';
import {
  THINKING_IDLE_DELAY_MS,
  getCharacterDuneProfile,
  pickCharacterForSpeaker,
  resolveCharacterMood,
} from '../utils/characterLogic';
import {
  StageRetryState,
  advanceRetryToNextExercise,
  createStageRetryState,
  evaluateStageAttempt,
  getCorrectedMistakeSummary,
} from '../utils/stageRetryLogic';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ConfettiBurst } from './ConfettiBurst';
import { MascotSvg } from './MascotSvg';

interface StoryPlayerProps {
  node: PathNode;
  streak: number;
  soundEnabled: boolean;
  onCompleteStory: (earnedXp: number, accuracyPercent: number) => number;
  onExit: () => void;
}

export const StoryPlayer: React.FC<StoryPlayerProps> = ({
  node,
  soundEnabled,
  onCompleteStory,
  onExit,
}) => {
  const segments: StorySegment[] = node.storySegments ?? [];
  const [revealedCount, setRevealedCount] = useState(1);
  const [translatedIds, setTranslatedIds] = useState<Record<string, boolean>>({});
  const [answeredQuestions, setAnsweredQuestions] = useState<
    Record<string, { selectedIndex: number; isCorrect: boolean; wasCorrected?: boolean }>
  >({});
  const [stageRetryState, setStageRetryState] = useState<StageRetryState>(() =>
    createStageRetryState()
  );
  const [triedWrongBySeg, setTriedWrongBySeg] = useState<Record<string, number[]>>({});
  const [correctQuestions, setCorrectQuestions] = useState(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isThinkingIdle, setIsThinkingIdle] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    earnedXp: number;
    accuracy: number;
    updatedStreak: number;
    correctedMistakes: number;
  } | null>(null);

  useEffect(() => {
    if (summary) {
      playCelebrationSound(soundEnabled);
    }
  }, [summary, soundEnabled]);

  const currentLastSegment = segments[Math.min(segments.length, revealedCount) - 1];
  const hasPendingQuestion = Boolean(
    currentLastSegment?.question && !answeredQuestions[currentLastSegment.id]
  );

  useEffect(() => {
    setIsThinkingIdle(false);
    if (!hasPendingQuestion || summary || speakingId) {
      return;
    }
    const timer = window.setTimeout(() => {
      setIsThinkingIdle(true);
    }, THINKING_IDLE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [hasPendingQuestion, currentLastSegment?.id, summary, speakingId]);

  if (segments.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 dune-canvas">
        <div className="max-w-md w-full rounded-2xl dune-card p-6 text-center">
          <p className="text-[#1E1810] dark:text-[#F4ECE0] font-bold">
            Brak treści dla tej historii.
          </p>
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onExit();
            }}
            className="btn-3d mt-4 px-5 py-2.5 rounded-xl bg-[#C2621A] hover:bg-[#A85213] text-white font-bold border border-[#7C2D12] border-b-[3px] cursor-pointer"
          >
            Wróć na ścieżkę
          </button>
        </div>
      </div>
    );
  }

  if (summary) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 dune-canvas">
        <ConfettiBurst active={Boolean(summary)} />
        <div
          role="region"
          aria-label="Podsumowanie historii"
          className="relative overflow-hidden w-full max-w-lg rounded-3xl dune-card p-6 sm:p-8 text-center"
        >
          <div className="flex justify-center">
            <MascotSvg mood="celebrate" className="w-44 h-44" />
          </div>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#C2621A] dark:text-[#F59E0B]">
            Kronika ukończona
          </p>
          <h1 className="mt-1 font-display text-3xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
            Bravissimo!
          </h1>
          <p className="mt-2 text-sm font-medium text-[#665847] dark:text-[#A89B87]">
            Przeczytałeś całą historię „{node.title}”.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C17] border border-[#C8B594] dark:border-[#3A3024] p-4">
              <Star className="w-5 h-5 mx-auto text-[#0284C7] dark:text-[#38BDF8] fill-current" aria-hidden="true" />
              <p className="mt-2 font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                +{summary.earnedXp}
              </p>
              <p className="text-xs font-bold text-[#665847] dark:text-[#A89B87]">
                Zdobyte XP
              </p>
            </div>
            <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C17] border border-[#C8B594] dark:border-[#3A3024] p-4">
              <Flame className="w-5 h-5 mx-auto text-[#C2621A] dark:text-[#F59E0B] fill-current" aria-hidden="true" />
              <p className="mt-2 font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                {summary.updatedStreak}
              </p>
              <p className="text-xs font-bold text-[#665847] dark:text-[#A89B87]">
                Seria dni
              </p>
            </div>
          </div>

          {(() => {
            const correctedSummary = getCorrectedMistakeSummary(summary.correctedMistakes);
            if (!correctedSummary) return null;
            return (
              <div
                data-testid="story-corrected-mistake-summary"
                className="mt-4 rounded-2xl border p-3.5 sm:p-4 text-left flex items-start gap-3 bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40 text-[#14532D] dark:text-[#A7F3D0]"
              >
                <RotateCcw
                  className="w-5 h-5 shrink-0 mt-0.5 text-[#15803D] dark:text-[#34D399]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-sm sm:text-base font-black">
                    {correctedSummary.title}
                  </p>
                  <p className="mt-0.5 text-xs font-medium opacity-90">
                    {correctedSummary.description}
                  </p>
                </div>
              </div>
            );
          })()}

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onExit();
            }}
            className="btn-3d mt-7 w-full py-3.5 px-6 rounded-2xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-[3px] text-white font-extrabold text-base cursor-pointer"
          >
            Wróć na ścieżkę
          </button>
        </div>
      </div>
    );
  }

  const visibleSegments = segments.slice(0, revealedCount);
  const lastSegment = visibleSegments[visibleSegments.length - 1];
  const pendingQuestion =
    lastSegment?.question && !answeredQuestions[lastSegment.id];

  const isAtEnd = revealedCount >= segments.length && !pendingQuestion;
  const progressPercent = Math.round((revealedCount / segments.length) * 100);

  const handleToggleTranslation = (id: string) => {
    playClickSound(soundEnabled);
    setTranslatedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSpeakSegment = (seg: StorySegment) => {
    setSpeakingId(seg.id);
    setAudioNotice(null);
    const res = speakItalian(seg.italian, () => setSpeakingId(null));
    if (!res.supported) {
      setSpeakingId(null);
      setAudioNotice(res.message ?? 'Audio it-IT niedostępne.');
    }
  };

  const handleAnswerQuestion = (seg: StorySegment, optionIndex: number) => {
    if (
      !seg.question ||
      answeredQuestions[seg.id] ||
      triedWrongBySeg[seg.id]?.includes(optionIndex)
    ) {
      return;
    }

    const isCorrect = optionIndex === seg.question.correctIndex;
    const retryResult = evaluateStageAttempt(stageRetryState, isCorrect);
    setStageRetryState(retryResult.nextState);

    if (retryResult.outcome === 'retry_offered') {
      playWrongSound(soundEnabled);
      setTriedWrongBySeg((prev) => ({
        ...prev,
        [seg.id]: [...(prev[seg.id] ?? []), optionIndex],
      }));
      return;
    }

    setAnsweredQuestions((prev) => ({
      ...prev,
      [seg.id]: {
        selectedIndex: optionIndex,
        isCorrect,
        ...(retryResult.outcome === 'corrected' ? { wasCorrected: true } : {}),
      },
    }));

    if (retryResult.shouldAdvanceCorrectCount) {
      playCorrectSound(soundEnabled);
      setCorrectQuestions((c) => c + 1);
    } else {
      playWrongSound(soundEnabled);
    }
  };

  const handleContinue = () => {
    if (pendingQuestion) return;
    playClickSound(soundEnabled);
    if (isAtEnd) {
      const totalQuestions = segments.filter((s) => Boolean(s.question)).length;
      const accuracy =
        totalQuestions > 0
          ? Math.round((correctQuestions / totalQuestions) * 100)
          : 100;
      const updatedStreak = onCompleteStory(node.xpReward, accuracy);
      setSummary({
        earnedXp: node.xpReward,
        accuracy,
        updatedStreak,
        correctedMistakes: stageRetryState.correctedMistakes,
      });
      return;
    }
    setStageRetryState((prev) => advanceRetryToNextExercise(prev));
    setRevealedCount((c) => Math.min(segments.length, c + 1));
  };

  return (
    <div className="min-h-screen flex flex-col dune-canvas">
      <header className="sticky top-0 z-20 bg-[#FAF5EA]/90 dark:bg-[#14110E]/90 border-b border-[#C8B594] dark:border-[#3A3024] backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-3.5 sm:px-6 h-13 sm:h-15 flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onExit();
            }}
            aria-label="Wyjdź z historii"
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#E6D9C2] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>

          <div className="flex-1 flex items-center gap-3">
            <div
              role="progressbar"
              aria-valuenow={revealedCount}
              aria-valuemin={0}
              aria-valuemax={segments.length}
              aria-label={`Postęp historii: ${revealedCount} z ${segments.length}`}
              className="flex-1 h-2.5 rounded-full bg-[#E6D9C2] dark:bg-[#261F18] border border-[#C8B594] dark:border-[#3A3024] overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-[#C2621A] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-extrabold text-[#1E1810] dark:text-[#F4ECE0] tabular-nums shrink-0">
              {revealedCount}/{segments.length}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#C2621A] dark:text-[#F59E0B]">
          <BookOpenText className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Kronika dialogowa · {node.xpReward} XP</span>
        </div>
        <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
          {node.title}
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm font-medium text-[#665847] dark:text-[#A89B87]">
          {node.grammarFocus}
        </p>

        {audioNotice && (
          <p className="mt-3 text-xs font-semibold text-[#C2621A] dark:text-[#F59E0B]">
            {audioNotice}
          </p>
        )}

        <div className="mt-5 space-y-5">
          {visibleSegments.map((seg, idx) => {
            const showPl = Boolean(translatedIds[seg.id]);
            const answerState = answeredQuestions[seg.id];
            const triedWrongIndices = triedWrongBySeg[seg.id] ?? [];
            const charId = pickCharacterForSpeaker(seg.speaker);
            const dune = getCharacterDuneProfile(charId);
            const isActivePending = seg.id === lastSegment?.id && Boolean(pendingQuestion);
            const segMood = resolveCharacterMood({
              isSpeakingAudio: speakingId === seg.id,
              isThinkingIdle: isActivePending && isThinkingIdle,
              feedbackCorrect: answerState
                ? answerState.isCorrect
                : triedWrongIndices.length > 0
                ? false
                : null,
              isReadingExercise: true,
            });
            const reverseSide = idx % 2 === 1;

            return (
              <div key={seg.id} className="space-y-3">
                <div
                  className={`flex items-end gap-2 sm:gap-5 ${
                    reverseSide ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {/* Large background-free speaker */}
                  <AnimatedCharacterSvg
                    character={charId}
                    mood={segMood}
                    className="w-24 h-28 min-[390px]:w-28 min-[390px]:h-32 sm:w-48 sm:h-52 shrink-0 drop-shadow-[0_6px_10px_rgba(35,27,18,0.14)]"
                  />

                  <article
                    data-testid="speech-bubble"
                    className={`relative flex-1 min-w-0 overflow-hidden dune-card p-3 sm:p-5 ${
                      reverseSide
                        ? 'rounded-tr-2xl rounded-tl-sm rounded-bl-2xl rounded-br-md'
                        : 'rounded-tl-2xl rounded-tr-sm rounded-br-2xl rounded-bl-md'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`min-w-0 truncate text-xs font-extrabold uppercase tracking-[0.08em] ${dune.accentTextClass}`}>
                        {seg.speaker ?? 'Narrator'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSpeakSegment(seg)}
                          aria-label={`Odsłuchaj kwestię: ${seg.italian}`}
                          className="btn-3d inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] border border-[#075985] border-b-2 text-xs font-bold text-white cursor-pointer"
                        >
                          <Volume2
                            className={`w-3.5 h-3.5 ${speakingId === seg.id ? 'animate-pulse' : ''}`}
                            aria-hidden="true"
                          />
                          <span>Słuchaj</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleTranslation(seg.id)}
                          aria-expanded={showPl}
                          className="btn-3d inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#221C17] dark:hover:bg-[#2B231C] border border-[#C8B594] dark:border-[#3A3024] border-b-2 text-xs font-bold text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
                        >
                          {showPl ? (
                            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{showPl ? 'Ukryj PL' : 'Tłumacz'}</span>
                        </button>
                      </div>
                    </div>

                    <p className="mt-2.5 text-[15px] sm:text-lg font-extrabold text-[#1E1810] dark:text-[#F4ECE0] leading-relaxed break-words [overflow-wrap:anywhere]">
                      {seg.italian}
                    </p>

                    {seg.phonetic && (
                      <p className="mt-1 text-xs font-semibold text-[#665847] dark:text-[#A89B87] break-words [overflow-wrap:anywhere]">
                        [{seg.phonetic}]
                      </p>
                    )}

                    {showPl && (
                      <p className="mt-2.5 pt-2.5 border-t border-[#D6C6AA] dark:border-[#3A3024] text-sm font-medium text-[#4D4031] dark:text-[#D5C9B6] break-words [overflow-wrap:anywhere]">
                        {seg.polish}
                      </p>
                    )}
                  </article>
                </div>

                {/* Comprehension Check inside Story */}
                {seg.question && (
                  <div className="rounded-tl-sm rounded-tr-2xl rounded-br-sm rounded-bl-2xl dune-monolith p-4 sm:p-5">
                    <p className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
                      {seg.question.prompt}
                    </p>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {seg.question.options.map((opt, oIdx) => {
                        const isChosen = answerState?.selectedIndex === oIdx;
                        const isRight = oIdx === seg.question!.correctIndex;
                        const isTriedWrong = !answerState && triedWrongIndices.includes(oIdx);
                        let style =
                          'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#171310] dark:hover:bg-[#221C17] border border-[#C8B594] dark:border-[#3A3024] border-b-[3px] text-[#1E1810] dark:text-[#F4ECE0]';
                        if (answerState) {
                          if (isRight) {
                            style =
                              'bg-[#15803D]/12 border border-[#15803D] border-b-[3px] text-[#14532D] dark:text-[#6EE7B7]';
                          } else if (isChosen && !answerState.isCorrect) {
                            style =
                              'bg-[#B91C1C]/12 border border-[#B91C1C] border-b-[3px] text-[#7F1D1D] dark:text-[#FCA5A5]';
                          }
                        } else if (isTriedWrong) {
                          style =
                            'bg-[#B91C1C]/12 border border-[#B91C1C] border-b-[3px] text-[#7F1D1D] dark:text-[#FCA5A5] opacity-85 line-through';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={Boolean(answerState) || isTriedWrong}
                            onClick={() => handleAnswerQuestion(seg, oIdx)}
                            className={`btn-3d p-2.5 rounded-xl text-left text-xs sm:text-sm font-bold cursor-pointer disabled:cursor-default ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {!answerState && triedWrongIndices.length > 0 && (
                      <div className="mt-3 flex items-start gap-2 text-xs font-bold text-[#92400E] dark:text-[#FCD34D]">
                        <RotateCcw className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309] dark:text-[#FBBF24]" />
                        <span>
                          Jedna szansa poprawy w tym etapie! Wybierz inną odpowiedź.
                        </span>
                      </div>
                    )}

                    {answerState && (
                      <div className="mt-3 flex items-start gap-2 text-xs font-bold">
                        {answerState.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399] shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-[#B91C1C] dark:text-[#F87171] shrink-0 mt-0.5" />
                        )}
                        <span
                          className={
                            answerState.isCorrect
                              ? 'text-[#14532D] dark:text-[#6EE7B7]'
                              : 'text-[#7F1D1D] dark:text-[#FCA5A5]'
                          }
                        >
                          {answerState.wasCorrected ? 'Błąd poprawiony! ' : ''}
                          {seg.question.explanation}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <footer className="sticky bottom-0 z-20 bg-[#FAF5EA]/95 dark:bg-[#14110E]/95 border-t border-[#C8B594] dark:border-[#3A3024] backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-4">
          <span className="text-xs sm:text-sm text-[#665847] dark:text-[#A89B87] font-semibold">
            {pendingQuestion
              ? 'Odpowiedz na pytanie powyżej, aby kontynuować.'
              : isAtEnd
              ? 'Wszystkie kadry przeczytane!'
              : 'Kliknij „Kontynuuj”, aby odkryć kolejny kadr.'}
          </span>
          <button
            type="button"
            disabled={Boolean(pendingQuestion)}
            onClick={handleContinue}
            className={`btn-3d px-6 py-2.5 sm:py-3 rounded-xl border border-b-[3px] font-extrabold text-sm sm:text-base whitespace-nowrap shrink-0 ${
              pendingQuestion
                ? 'bg-[#E6D9C2] dark:bg-[#221C17] border-[#C8B594] dark:border-[#3A3024] text-[#8E7554] cursor-not-allowed'
                : 'bg-[#C2621A] hover:bg-[#A85213] border-[#7C2D12] text-white cursor-pointer'
            }`}
          >
            {isAtEnd ? 'Zakończ historię' : 'Kontynuuj'}
          </button>
        </div>
      </footer>
    </div>
  );
};
