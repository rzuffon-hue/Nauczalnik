import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Eye,
  Flame,
  Heart,
  HelpCircle,
  Keyboard,
  LayoutGrid,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Volume2,
  X,
} from 'lucide-react';
import { Exercise, PathNode } from '../types/course';
import {
  LEGENDARY_MAX_MISTAKES,
  buildShuffledMatchColumn,
  buildShuffledTokens,
  calculateAccuracy,
  calculateLessonXp,
  checkExerciseAnswer,
  convertWordBankToTypeAnswer,
  evaluateSpokenPhrase,
  evaluateTypedAnswer,
} from '../utils/courseLogic';
import {
  RecognitionSession,
  isSpeechRecognitionSupported,
  isSpeechSupported,
  speakItalian,
  startItalianRecognition,
} from '../utils/speech';
import {
  playCelebrationSound,
  playCheckPressSound,
  playClickSound,
  playJumpSuccessSound,
  playMatchPairSound,
  playTilePopSound,
  playTileRemoveSound,
  playWrongSound,
} from '../utils/soundEffects';
import {
  THINKING_IDLE_DELAY_MS,
  getCharacterDisplayName,
  getCharacterDuneProfile,
  pickCharacterForExercise,
  resolveCharacterMood,
} from '../utils/characterLogic';
import {
  StageRetryState,
  advanceRetryToNextExercise,
  buildAnswerSignature,
  createStageRetryState,
  evaluateStageAttempt,
  getCorrectedMistakeSummary,
} from '../utils/stageRetryLogic';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { CharacterSpeechStage } from './CharacterSpeechStage';
import { ConfettiBurst } from './ConfettiBurst';
import { CourseLanguageId } from '../types/course';
import { getCourseLanguageCopy } from '../data/courseRegistry';
import { ITALIAN_ACCENT_CHARS, ItalianKeyboard } from './ItalianKeyboard';
import { MascotSvg } from './MascotSvg';

interface LessonPlayerProps {
  node: PathNode;
  courseId?: CourseLanguageId;
  hearts: number;
  maxHearts: number;
  streak: number;
  soundEnabled: boolean;
  isRecoveryMode?: boolean;
  isJumpTest?: boolean;
  isLegendaryMode?: boolean;
  onAddStudySeconds?: (seconds: number) => void;
  onDeductHeart: () => void;
  onStartHeartRecovery?: () => void;
  onCompleteLesson: (
    earnedXp: number,
    accuracyPercent: number,
    passedLegendary?: boolean
  ) => number;
  onRecordMistake?: (exerciseId: string) => void;
  onResolveMistake?: (exerciseId: string) => void;
  onExit: () => void;
}

interface PlacedToken {
  id: string;
  text: string;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  node,
  courseId = 'it',
  hearts,
  maxHearts,
  soundEnabled,
  isRecoveryMode = false,
  isJumpTest = false,
  isLegendaryMode = false,
  onAddStudySeconds,
  onDeductHeart,
  onStartHeartRecovery,
  onCompleteLesson,
  onRecordMistake,
  onResolveMistake,
  onExit,
}) => {
  const languageCopy = useMemo(() => getCourseLanguageCopy(courseId), [courseId]);
  const exercises: Exercise[] = node.exercises ?? [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);
  const [placedTokens, setPlacedTokens] = useState<PlacedToken[]>([]);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [selectedFillOption, setSelectedFillOption] = useState<string | null>(null);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [mismatchPair, setMismatchPair] = useState<{ leftId: string; rightId: string } | null>(
    null
  );
  const mismatchTimerRef = useRef<number | null>(null);
  const chipNodeRefs = useRef<Map<string, HTMLElement>>(new Map());
  const pendingFlightsRef = useRef<Array<{ toKey: string; fromRect: DOMRect }>>([]);

  const registerChipRef = (key: string) => (el: HTMLElement | null) => {
    if (el) {
      chipNodeRefs.current.set(key, el);
    } else {
      chipNodeRefs.current.delete(key);
    }
  };

  const scheduleChipFlight = (fromKey: string, toKey: string) => {
    const fromEl = chipNodeRefs.current.get(fromKey);
    if (!fromEl) return;
    pendingFlightsRef.current.push({
      toKey,
      fromRect: fromEl.getBoundingClientRect(),
    });
  };

  const [feedback, setFeedback] = useState<{
    checked: boolean;
    isCorrect: boolean;
    correctAnswerDisplay: string;
    accentHint?: string;
    wasCorrected?: boolean;
  } | null>(null);
  const [stageRetryState, setStageRetryState] = useState<StageRetryState>(() =>
    createStageRetryState()
  );
  const [retryPromptState, setRetryPromptState] = useState<{
    wrongSignature: string;
    wrongOptionIndex: number | null;
    wrongFillOption: string | null;
  } | null>(null);

  const [typedAnswer, setTypedAnswer] = useState('');
  const [preferKeyboardMode, setPreferKeyboardMode] = useState(false);
  const [legendaryMistakes, setLegendaryMistakes] = useState(0);
  const typingInputRef = useRef<HTMLInputElement | null>(null);

  const [showGrammarHint, setShowGrammarHint] = useState(false);
  const [showFeedbackExplanation, setShowFeedbackExplanation] = useState(false);
  const [showListeningFallback, setShowListeningFallback] = useState(false);
  const [isThinkingIdle, setIsThinkingIdle] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [speakingRate, setSpeakingRate] = useState<'normal' | 'slow' | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [spokenTranscripts, setSpokenTranscripts] = useState<string[]>([]);
  const [micError, setMicError] = useState<string | null>(null);
  const [speakingAttempts, setSpeakingAttempts] = useState(0);
  const [speakingRetryHint, setSpeakingRetryHint] = useState<string | null>(null);
  const [skippedSpeakingCount, setSkippedSpeakingCount] = useState(0);
  const recognitionRef = useRef<RecognitionSession | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const [summaryData, setSummaryData] = useState<{
    earnedXp: number;
    accuracy: number;
    updatedStreak: number;
    legendaryPassed?: boolean;
    correctedMistakes: number;
  } | null>(null);

  const rawExercise = exercises[currentIndex];
  const currentExercise = useMemo(() => {
    if (!rawExercise) return rawExercise;
    if (rawExercise.type === 'word-bank' && preferKeyboardMode) {
      return convertWordBankToTypeAnswer(rawExercise);
    }
    return rawExercise;
  }, [rawExercise, preferKeyboardMode]);

  const isSpeaking = speakingRate !== null;
  const isListeningExercise =
    currentExercise?.type === 'listening-choice' ||
    currentExercise?.type === 'listening-bank';
  const isSpeakingExercise = currentExercise?.type === 'speaking';
  const speechAvailable = isSpeechSupported();
  const micAvailable = isSpeechRecognitionSupported();

  const activeCharacterId = useMemo(
    () => pickCharacterForExercise(currentExercise?.id ?? '', currentExercise?.type),
    [currentExercise?.id, currentExercise?.type]
  );
  const activeCharacterDune = useMemo(
    () => getCharacterDuneProfile(activeCharacterId, isLegendaryMode),
    [activeCharacterId, isLegendaryMode]
  );
  const activeCharacterName = getCharacterDisplayName(activeCharacterId);

  const isReadingExercise =
    currentExercise?.type === 'fill-blank' ||
    currentExercise?.type === 'word-bank' ||
    currentExercise?.type === 'type-answer';

  const characterMood = resolveCharacterMood({
    isSpeakingAudio: isSpeaking,
    isThinkingIdle,
    feedbackCorrect: feedback
      ? feedback.isCorrect
      : retryPromptState
      ? false
      : null,
    isReadingExercise,
    isRecording,
  });

  const spokenEvaluation = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'speaking') {
      return {
        isCorrect: false,
        matchedWordIndices: [] as number[],
        bestTranscript: '',
        scorePercent: 0,
      };
    }
    return evaluateSpokenPhrase(currentExercise.targetSentence, spokenTranscripts);
  }, [currentExercise, spokenTranscripts]);

  const liveContextRef = useRef({
    currentExercise,
    feedback,
    speakingAttempts,
    comboStreak,
    soundEnabled,
    isRecoveryMode,
    isLegendaryMode,
    legendaryMistakes,
    stageRetryState,
  });
  liveContextRef.current = {
    currentExercise,
    feedback,
    speakingAttempts,
    comboStreak,
    soundEnabled,
    isRecoveryMode,
    isLegendaryMode,
    legendaryMistakes,
    stageRetryState,
  };

  const shuffledWordBank = useMemo(() => {
    if (
      !currentExercise ||
      (currentExercise.type !== 'word-bank' && currentExercise.type !== 'listening-bank')
    ) {
      return [];
    }
    return buildShuffledTokens(
      currentExercise.correctTokens,
      currentExercise.distractorTokens,
      currentExercise.id
    );
  }, [currentExercise]);

  const shuffledMatchLeft = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'match-pairs') return [];
    return buildShuffledMatchColumn(currentExercise.pairs, 'it', currentExercise.id);
  }, [currentExercise]);

  const shuffledMatchRight = useMemo(() => {
    if (!currentExercise || currentExercise.type !== 'match-pairs') return [];
    return buildShuffledMatchColumn(currentExercise.pairs, 'pl', currentExercise.id);
  }, [currentExercise]);

  const sessionStartRef = useRef<number>(Date.now());
  const reportedSecondsRef = useRef<number>(0);

  const flushStudyTime = () => {
    if (!onAddStudySeconds) return;
    const totalElapsed = Math.floor((Date.now() - sessionStartRef.current) / 1000);
    const delta = Math.max(0, totalElapsed - reportedSecondsRef.current);
    if (delta > 0) {
      reportedSecondsRef.current += delta;
      onAddStudySeconds(delta);
    }
  };

  useEffect(() => {
    const interval = window.setInterval(() => {
      flushStudyTime();
    }, 15000);
    return () => {
      window.clearInterval(interval);
      if (mismatchTimerRef.current !== null) {
        window.clearTimeout(mismatchTimerRef.current);
      }
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      flushStudyTime();
    };
  }, []);

  useEffect(() => {
    if (summaryData) {
      if (isJumpTest && summaryData.accuracy >= 75) {
        playJumpSuccessSound(soundEnabled);
      } else {
        playCelebrationSound(soundEnabled);
      }
    }
  }, [summaryData, soundEnabled, isJumpTest]);

  useEffect(() => {
    if (
      summaryData ||
      !soundEnabled ||
      !currentExercise ||
      (currentExercise.type !== 'listening-choice' &&
        currentExercise.type !== 'listening-bank')
    ) {
      return;
    }

    const audioText =
      currentExercise.type === 'listening-choice'
        ? currentExercise.audioPhrase
        : currentExercise.audioSentence;

    setSpeakingRate('normal');
    setAudioNotice(null);
    const result = speakItalian(audioText, () => setSpeakingRate(null), { rate: 0.92 });
    if (!result.supported) {
      setSpeakingRate(null);
      setAudioNotice(result.message ?? 'Audio niedostępne.');
    }
  }, [currentExercise?.id, summaryData, soundEnabled]);

  useEffect(() => {
    if (
      !summaryData &&
      !feedback &&
      !isLegendaryMode &&
      currentExercise?.type === 'type-answer'
    ) {
      const id = window.requestAnimationFrame(() => {
        typingInputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [currentExercise?.id, currentExercise?.type, feedback, isLegendaryMode, summaryData]);

  // Trigger head-scratching "thinking" mood when learner pauses without interacting
  useEffect(() => {
    setIsThinkingIdle(false);
    if (
      summaryData ||
      confirmExit ||
      feedback ||
      isSpeaking ||
      isRecording ||
      !currentExercise
    ) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setIsThinkingIdle(true);
    }, THINKING_IDLE_DELAY_MS);

    return () => window.clearTimeout(timerId);
  }, [
    currentExercise?.id,
    placedTokens.length,
    selectedOptionIndex,
    selectedFillOption,
    typedAnswer,
    matchedPairIds.length,
    showGrammarHint,
    feedback,
    isSpeaking,
    isRecording,
    summaryData,
    confirmExit,
  ]);

  // Allow desktop physical keyboard typing in Legendary mode without focusing a native mobile-keyboard-triggering <input>
  useEffect(() => {
    if (
      !isLegendaryMode ||
      summaryData ||
      confirmExit ||
      currentExercise?.type !== 'type-answer'
    ) {
      return;
    }

    const handleWindowKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        if (feedback) {
          handleNext();
        } else if (typedAnswer.trim().length > 0) {
          handleCheck();
        }
        return;
      }

      if (feedback) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        setTypedAnswer((prev) => prev.slice(0, -1));
        return;
      }

      if (e.key.length === 1) {
        e.preventDefault();
        setTypedAnswer((prev) => `${prev}${e.key}`);
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => window.removeEventListener('keydown', handleWindowKeyDown);
  });

  // Global Enter & 1-4 shortcuts for standard lesson flow
  useEffect(() => {
    if (summaryData || confirmExit || !currentExercise) return;

    const handleGlobalLessonKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName ?? '';

      if (
        !feedback &&
        (currentExercise.type === 'multiple-choice' ||
          currentExercise.type === 'listening-choice') &&
        ['1', '2', '3', '4'].includes(e.key)
      ) {
        if (tagName === 'INPUT' || tagName === 'TEXTAREA') return;
        const idx = Number(e.key) - 1;
        if (
          idx >= 0 &&
          idx < currentExercise.options.length &&
          retryPromptState?.wrongOptionIndex !== idx
        ) {
          e.preventDefault();
          if (selectedOptionIndex === idx) {
            deselectMultipleChoiceOption(idx);
          } else {
            selectMultipleChoiceOption(idx);
          }
        }
        return;
      }

      if (e.key !== 'Enter') return;
      if (tagName === 'BUTTON' || tagName === 'A' || tagName === 'INPUT' || tagName === 'TEXTAREA') {
        return;
      }

      if (feedback) {
        e.preventDefault();
        handleNext();
      } else if (canCheck && !(isLegendaryMode && currentExercise.type === 'type-answer')) {
        e.preventDefault();
        handleCheck();
      }
    };

    window.addEventListener('keydown', handleGlobalLessonKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalLessonKeyDown);
  });

  useLayoutEffect(() => {
    const flights = pendingFlightsRef.current;
    if (flights.length === 0) return;
    pendingFlightsRef.current = [];

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    for (const { toKey, fromRect } of flights) {
      const targetEl = chipNodeRefs.current.get(toKey);
      if (!targetEl || typeof targetEl.animate !== 'function') continue;
      const toRect = targetEl.getBoundingClientRect();
      const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
      const dy = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;

      targetEl.getAnimations?.().forEach((anim) => anim.cancel());
      targetEl.animate(
        [
          {
            transform: `translate(${dx}px, ${dy}px) scale(0.96)`,
            opacity: 0.96,
          },
          {
            transform: 'translate(0px, 0px) scale(1)',
            opacity: 1,
          },
        ],
        {
          duration: 280,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      );
    }
  }, [selectedOptionIndex, placedTokens]);

  if (exercises.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 dune-canvas">
        <div className="max-w-md w-full rounded-2xl dune-card p-6 text-center">
          <p className="text-[#1E1810] dark:text-[#F4ECE0] font-bold">
            Brak ćwiczeń dla tej lekcji.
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

  // Lesson Summary Screen
  if (summaryData) {
    const jumpPassed = isJumpTest && summaryData.accuracy >= 75;
    const legendaryPassed = isLegendaryMode && summaryData.legendaryPassed !== false;
    const isSuccessSummary = isLegendaryMode
      ? legendaryPassed
      : !isJumpTest || jumpPassed;
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 ${
          isLegendaryMode
            ? 'bg-gradient-to-b from-[#F5E6CD] via-[#EFE0C3] to-[#E5CCA3] text-[#2A190B]'
            : 'dune-canvas'
        }`}
      >
        <ConfettiBurst active={Boolean(summaryData) && isSuccessSummary} />
        <div
          role="region"
          aria-label="Podsumowanie lekcji"
          className={`relative overflow-hidden w-full max-w-lg rounded-3xl p-6 sm:p-8 text-center ${
            isLegendaryMode
              ? 'bg-[#FBF3E2] border-[1.5px] border-[#C2621A] shadow-[4px_5px_0px_rgba(194,98,26,0.24)] text-[#2A190B]'
              : 'dune-card'
          }`}
        >
          <div className="flex justify-center">
            {isLegendaryMode && legendaryPassed ? (
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#F59E0B] to-[#C2621A] border border-[#7C2D12] border-b-[3px] flex items-center justify-center text-white shadow-lg">
                <Crown className="w-12 h-12 fill-current" aria-hidden="true" />
              </div>
            ) : (
              <MascotSvg
                mood={isSuccessSummary ? 'celebrate' : 'encourage'}
                className="w-44 h-44"
              />
            )}
          </div>

          <p
            className={`mt-3 text-xs font-bold uppercase tracking-[0.12em] ${
              isLegendaryMode && !legendaryPassed
                ? 'text-[#B91C1C]'
                : 'text-[#C2621A] dark:text-[#F59E0B]'
            }`}
          >
            {isLegendaryMode
              ? legendaryPassed
                ? 'Poziom Legendarny zdobyty'
                : 'Wyzwanie Legendarne przerwane'
              : isJumpTest
              ? jumpPassed
                ? 'Sekcja odblokowana'
                : 'Test sprawdzający ukończony'
              : isRecoveryMode
              ? 'Trening o serce ukończony'
              : 'Lekcja ukończona'}
          </p>
          <h1
            className={`mt-1 font-display text-3xl font-extrabold text-balance ${
              isLegendaryMode ? 'text-[#2A190B]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
            }`}
          >
            {isLegendaryMode && !legendaryPassed
              ? 'Spróbuj jeszcze raz!'
              : isJumpTest && !jumpPassed
              ? 'Prawie się udało!'
              : 'Ottimo lavoro!'}
          </h1>
          <p
            className={`mt-2 text-sm ${
              isLegendaryMode ? 'text-[#784A24]' : 'text-[#665847] dark:text-[#A89B87]'
            }`}
          >
            {isLegendaryMode
              ? legendaryPassed
                ? `Mistrzowsko ukończyłeś „${node.title}” bez podpowiedzi! Krok świeci teraz złotą koroną (+2× XP).`
                : `Wykorzystałeś wszystkie ${LEGENDARY_MAX_MISTAKES} próby w trybie legendarnym. Powtórz zwroty i podejmij wyzwanie ponownie.`
              : isJumpTest
              ? jumpPassed
                ? `Zdany test! Odblokowałeś „${node.title}” i zwiększyłeś swój Wynik Nauczalnika!`
                : 'Potrzebujesz min. 75% poprawnych odpowiedzi, aby przeskoczyć do tej sekcji. Spróbuj jeszcze raz!'
              : isRecoveryMode
              ? 'Odzyskałeś +1 serce i utrwaliłeś włoskie zwroty!'
              : `Ukończyłeś krok „${node.title}”. Tak trzymaj!`}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
            <div
              className={`rounded-2xl border p-3.5 sm:p-4 ${
                isLegendaryMode
                  ? 'bg-[#F4E4C8] border-[#D9B98C]'
                  : 'bg-[#EFE6D5] dark:bg-[#221C17] border-[#C8B594] dark:border-[#3A3024]'
              }`}
            >
              <div className={`flex items-center justify-center ${isLegendaryMode ? 'text-[#C2621A]' : 'text-[#0284C7] dark:text-[#38BDF8]'}`}>
                <Star className="w-5 h-5 fill-current" aria-hidden="true" />
              </div>
              <p
                className={`mt-2 font-display text-2xl font-black tabular-nums ${
                  isLegendaryMode ? 'text-[#2A190B]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
                }`}
              >
                +{summaryData.earnedXp}
              </p>
              <p
                className={`text-xs font-bold ${
                  isLegendaryMode ? 'text-[#784A24]' : 'text-[#665847] dark:text-[#A89B87]'
                }`}
              >
                Zdobyte XP
              </p>
            </div>

            <div
              className={`rounded-2xl border p-3.5 sm:p-4 ${
                isLegendaryMode
                  ? 'bg-[#F4E4C8] border-[#D9B98C]'
                  : 'bg-[#EFE6D5] dark:bg-[#221C17] border-[#C8B594] dark:border-[#3A3024]'
              }`}
            >
              <div className="flex items-center justify-center text-[#15803D] dark:text-[#34D399]">
                <Target className="w-5 h-5" aria-hidden="true" />
              </div>
              <p
                className={`mt-2 font-display text-2xl font-black tabular-nums ${
                  isLegendaryMode ? 'text-[#2A190B]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
                }`}
              >
                {summaryData.accuracy}%
              </p>
              <p
                className={`text-xs font-bold ${
                  isLegendaryMode ? 'text-[#784A24]' : 'text-[#665847] dark:text-[#A89B87]'
                }`}
              >
                Dokładność
              </p>
            </div>

            {isRecoveryMode ? (
              <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#221C17] border border-[#C8B594] dark:border-[#3A3024] p-3.5 sm:p-4">
                <div className="flex items-center justify-center text-[#B91C1C] dark:text-[#F87171]">
                  <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
                </div>
                <p className="mt-2 font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                  +1
                </p>
                <p className="text-xs font-bold text-[#665847] dark:text-[#A89B87]">
                  Odzyskane serce
                </p>
              </div>
            ) : (
              <div
                className={`rounded-2xl border p-3.5 sm:p-4 ${
                  isLegendaryMode
                    ? 'bg-[#F4E4C8] border-[#D9B98C]'
                    : 'bg-[#EFE6D5] dark:bg-[#221C17] border-[#C8B594] dark:border-[#3A3024]'
                }`}
              >
                <div className="flex items-center justify-center text-[#C2621A] dark:text-[#F59E0B]">
                  <Flame className="w-5 h-5 fill-current" aria-hidden="true" />
                </div>
                <p
                  className={`mt-2 font-display text-2xl font-black tabular-nums ${
                    isLegendaryMode ? 'text-[#2A190B]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
                  }`}
                >
                  {summaryData.updatedStreak}
                </p>
                <p
                  className={`text-xs font-bold ${
                    isLegendaryMode ? 'text-[#784A24]' : 'text-[#665847] dark:text-[#A89B87]'
                  }`}
                >
                  Seria dni
                </p>
              </div>
            )}
          </div>

          {(() => {
            const correctedSummary = getCorrectedMistakeSummary(summaryData.correctedMistakes);
            if (!correctedSummary) return null;
            return (
              <div
                data-testid="corrected-mistake-summary"
                className={`mt-4 rounded-2xl border p-3.5 sm:p-4 text-left flex items-start gap-3 ${
                  isLegendaryMode
                    ? 'bg-[#F4E4C8] border-[#C2621A]/50 text-[#2A190B]'
                    : 'bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40 text-[#14532D] dark:text-[#A7F3D0]'
                }`}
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
            className={`btn-3d mt-7 w-full py-3.5 px-6 rounded-2xl border border-b-[3px] font-extrabold text-base cursor-pointer ${
              isLegendaryMode && legendaryPassed
                ? 'bg-[#C2621A] hover:bg-[#A85213] border-[#7C2D12] text-white'
                : 'bg-[#15803D] hover:bg-[#166534] border-[#14532D] text-white'
            }`}
          >
            Wróć na ścieżkę
          </button>
        </div>
      </div>
    );
  }

  // Out of Hearts Recovery Screen (not triggered in Legendary mode which has its own 3-strike meter)
  if (hearts <= 0 && !isRecoveryMode && !isLegendaryMode) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 dune-canvas">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="out-of-hearts-title"
          className="w-full max-w-md rounded-3xl dune-card p-6 sm:p-8 text-center"
        >
          <div className="flex justify-center">
            <MascotSvg mood="encourage" className="w-32 h-32" />
          </div>
          <h1
            id="out-of-hearts-title"
            className="mt-3 font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]"
          >
            Skończyły się serca!
          </h1>
          <p className="mt-2 text-sm font-medium text-[#665847] dark:text-[#A89B87]">
            Straciłeś wszystkie życia ({hearts}/{maxHearts}). Wykonaj krótki trening powtórkowy, aby odzyskać 1 serce i kontynuować lekcję „{node.title}”.
          </p>

          <div className="mt-6 space-y-3">
            {onStartHeartRecovery && (
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onStartHeartRecovery();
                }}
                className="btn-3d w-full py-3.5 px-5 rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] border border-[#7F1D1D] border-b-[3px] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Ćwicz, aby odzyskać serce (+1 ❤️)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onExit();
              }}
              className="btn-3d w-full py-3 px-5 rounded-2xl bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#221C17] dark:hover:bg-[#2B231C] border border-[#C8B594] dark:border-[#3A3024] border-b-[3px] text-[#1E1810] dark:text-[#F4ECE0] font-bold text-sm cursor-pointer"
            >
              Wróć na ścieżkę
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentAnswerSignature = buildAnswerSignature({
    selectedTokens: placedTokens.map((t) => t.text),
    selectedOptionIndex,
    selectedFillOption,
    typedAnswer,
  });

  const hasUnchangedWrongRetry = Boolean(
    retryPromptState &&
      currentExercise.type !== 'speaking' &&
      currentAnswerSignature === retryPromptState.wrongSignature
  );

  const canCheck =
    !feedback &&
    !hasUnchangedWrongRetry &&
    (((currentExercise.type === 'word-bank' || currentExercise.type === 'listening-bank') &&
      placedTokens.length > 0) ||
      (currentExercise.type === 'type-answer' && typedAnswer.trim().length > 0) ||
      ((currentExercise.type === 'multiple-choice' ||
        currentExercise.type === 'listening-choice') &&
        selectedOptionIndex !== null) ||
      (currentExercise.type === 'fill-blank' && selectedFillOption !== null) ||
      (currentExercise.type === 'speaking' && spokenTranscripts.length > 0));

  const progressPercent = Math.round(
    ((currentIndex + (feedback ? 1 : 0)) / exercises.length) * 100
  );

  const getCurrentAudioText = (): string | undefined => {
    if (currentExercise.type === 'listening-choice') return currentExercise.audioPhrase;
    if (currentExercise.type === 'listening-bank') return currentExercise.audioSentence;
    if (currentExercise.type === 'speaking') return currentExercise.targetSentence;
    return currentExercise.italianAudioText;
  };

  const stopActiveRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }
    setIsRecording(false);
  };

  const handleSpeak = (mode: 'normal' | 'slow' = 'normal') => {
    const textToSpeak = getCurrentAudioText();
    if (!textToSpeak) return;
    stopActiveRecognition();
    setSpeakingRate(mode);
    setAudioNotice(null);
    const result = speakItalian(textToSpeak, () => setSpeakingRate(null), {
      rate: mode === 'slow' ? 0.62 : 0.92,
    });
    if (!result.supported) {
      setSpeakingRate(null);
      setAudioNotice(result.message ?? 'Audio niedostępne.');
    }
  };

  const finishSpeakingSuccess = (exerciseId: string, targetSentence: string) => {
    const ctx = liveContextRef.current;
    if (ctx.feedback) return;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsRecording(false);
    setMicError(null);
    setSpeakingRetryHint(null);
    setRetryPromptState(null);
    const retryResult = evaluateStageAttempt(ctx.stageRetryState, true);
    setStageRetryState(retryResult.nextState);
    const nextCombo = ctx.comboStreak + 1;
    setComboStreak(nextCombo);
    playCheckPressSound(ctx.soundEnabled);
    setCorrectCount((c) => c + 1);
    onResolveMistake?.(exerciseId);
    setFeedback({
      checked: true,
      isCorrect: true,
      correctAnswerDisplay: targetSentence,
      ...(retryResult.outcome === 'corrected' ? { wasCorrected: true } : {}),
    });
  };

  const handleToggleSpeakingMic = () => {
    if (feedback || currentExercise.type !== 'speaking') return;

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    playClickSound(soundEnabled);
    setSpeakingRate(null);
    setMicError(null);
    setSpeakingRetryHint(null);

    const session = startItalianRecognition({
      onStart: () => {
        setIsRecording(true);
      },
      onResult: (transcripts, isFinal) => {
        const ctx = liveContextRef.current;
        if (ctx.feedback || ctx.currentExercise?.type !== 'speaking') return;

        setSpokenTranscripts(transcripts);
        const target = ctx.currentExercise.targetSentence;
        const evalRes = evaluateSpokenPhrase(target, transcripts);

        if (evalRes.isCorrect) {
          finishSpeakingSuccess(ctx.currentExercise.id, target);
          return;
        }

        if (isFinal) {
          setIsRecording(false);
          recognitionRef.current = null;
          const nextAttempts = ctx.speakingAttempts + 1;
          setSpeakingAttempts(nextAttempts);

          if (nextAttempts === 1) {
            playWrongSound(ctx.soundEnabled);
            setSpeakingRetryHint(
              `Prawie! Usłyszano: „${evalRes.bestTranscript}”. Naciśnij mikrofon i spróbuj powiedzieć wyraźniej.`
            );
          } else {
            const retryResult = evaluateStageAttempt(ctx.stageRetryState, false);
            setStageRetryState(retryResult.nextState);
            setComboStreak(0);
            playWrongSound(ctx.soundEnabled);
            if (retryResult.outcome === 'retry_offered') {
              setRetryPromptState({
                wrongSignature: '',
                wrongOptionIndex: null,
                wrongFillOption: null,
              });
              setSpeakingRetryHint(
                'Szansa poprawy (1/1)! Powiedz jeszcze raz lub pomiń bez utraty serca.'
              );
            } else {
              setRetryPromptState(null);
              if (ctx.isLegendaryMode) {
                setLegendaryMistakes((m) => m + 1);
              } else if (!ctx.isRecoveryMode) {
                onDeductHeart();
                onRecordMistake?.(ctx.currentExercise.id);
              }
              setFeedback({
                checked: true,
                isCorrect: false,
                correctAnswerDisplay: target,
              });
            }
          }
        }
      },
      onError: (message) => {
        setIsRecording(false);
        recognitionRef.current = null;
        setMicError(message);
      },
      onEnd: () => {
        setIsRecording(false);
        recognitionRef.current = null;
      },
    });

    if (session.supported) {
      recognitionRef.current = session;
      setIsRecording(true);
    }
  };

  const evaluateMatchSelection = (leftId: string | null, rightId: string | null) => {
    if (!leftId || !rightId || currentExercise.type !== 'match-pairs' || feedback) return;

    if (leftId === rightId) {
      const nextMatched = matchedPairIds.includes(leftId)
        ? matchedPairIds
        : [...matchedPairIds, leftId];
      setMatchedPairIds(nextMatched);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setMismatchPair(null);

      if (nextMatched.length >= currentExercise.pairs.length) {
        const nextCombo = comboStreak + 1;
        setComboStreak(nextCombo);
        playCheckPressSound(soundEnabled);
        setCorrectCount((c) => c + 1);
        onResolveMistake?.(currentExercise.id);
        setFeedback({
          checked: true,
          isCorrect: true,
          correctAnswerDisplay: currentExercise.pairs
            .map((p) => `${p.it} = ${p.pl}`)
            .join(', '),
        });
      } else {
        playMatchPairSound(soundEnabled, nextMatched.length - 1);
      }
      return;
    }

    playWrongSound(soundEnabled);
    setMismatchPair({ leftId, rightId });
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
    }
    mismatchTimerRef.current = window.setTimeout(() => {
      setMismatchPair(null);
      setSelectedLeftId(null);
      setSelectedRightId(null);
    }, 450);
  };

  const handleSelectLeftPair = (pairId: string, italianWord: string) => {
    if (feedback || matchedPairIds.includes(pairId)) return;
    playClickSound(soundEnabled);
    if (soundEnabled) {
      speakItalian(italianWord);
    }
    setMismatchPair(null);
    const nextLeft = selectedLeftId === pairId ? null : pairId;
    setSelectedLeftId(nextLeft);
    if (nextLeft && selectedRightId) {
      evaluateMatchSelection(nextLeft, selectedRightId);
    }
  };

  const handleSelectRightPair = (pairId: string) => {
    if (feedback || matchedPairIds.includes(pairId)) return;
    playClickSound(soundEnabled);
    setMismatchPair(null);
    const nextRight = selectedRightId === pairId ? null : pairId;
    setSelectedRightId(nextRight);
    if (selectedLeftId && nextRight) {
      evaluateMatchSelection(selectedLeftId, nextRight);
    }
  };

  const handleInsertAccentChar = (ch: string) => {
    if (feedback) return;
    playClickSound(soundEnabled);
    const input = typingInputRef.current;
    if (input && typeof input.selectionStart === 'number') {
      const start = input.selectionStart;
      const end = input.selectionEnd ?? start;
      const next = `${typedAnswer.slice(0, start)}${ch}${typedAnswer.slice(end)}`;
      setTypedAnswer(next);
      window.requestAnimationFrame(() => {
        input.focus();
        input.setSelectionRange(start + ch.length, start + ch.length);
      });
    } else {
      setTypedAnswer((prev) => `${prev}${ch}`);
      typingInputRef.current?.focus();
    }
  };

  const handleCheck = () => {
    if (!canCheck) return;
    playCheckPressSound(soundEnabled);
    stopActiveRecognition();
    const evaluation = checkExerciseAnswer(currentExercise, {
      selectedTokens: placedTokens.map((t) => t.text),
      selectedOptionIndex,
      selectedFillOption,
      matchedPairIds,
      spokenTranscripts,
      typedAnswer,
    });

    const retryResult = evaluateStageAttempt(stageRetryState, evaluation.isCorrect);
    setStageRetryState(retryResult.nextState);

    if (retryResult.outcome === 'retry_offered') {
      setComboStreak(0);
      playWrongSound(soundEnabled);
      const isChoiceExercise =
        currentExercise.type === 'multiple-choice' ||
        currentExercise.type === 'listening-choice';
      setRetryPromptState({
        wrongSignature: currentAnswerSignature,
        wrongOptionIndex: isChoiceExercise ? selectedOptionIndex : null,
        wrongFillOption:
          currentExercise.type === 'fill-blank' ? selectedFillOption : null,
      });
      if (isChoiceExercise && selectedOptionIndex !== null) {
        scheduleChipFlight(
          `choice-line-${selectedOptionIndex}`,
          `choice-bank-${selectedOptionIndex}`
        );
        setSelectedOptionIndex(null);
      }
      return;
    }

    setRetryPromptState(null);

    let accentHint: string | undefined;
    if (evaluation.isCorrect && currentExercise.type === 'type-answer') {
      const typedEval = evaluateTypedAnswer(
        currentExercise.correctAnswer,
        currentExercise.acceptedAnswers,
        typedAnswer
      );
      if (typedEval.hasMinorTypo) {
        accentHint = `Mała literówka — wzorcowa pisownia: „${typedEval.matchedTarget}”`;
      } else if (!typedEval.exactAccentMatch) {
        accentHint = `Zwróć uwagę na akcent: „${typedEval.matchedTarget}”`;
      }
    }

    setFeedback({
      checked: true,
      isCorrect: evaluation.isCorrect,
      correctAnswerDisplay: evaluation.correctAnswerDisplay,
      ...(retryResult.outcome === 'corrected' ? { wasCorrected: true } : {}),
      ...(accentHint ? { accentHint } : {}),
    });

    if (retryResult.shouldAdvanceCorrectCount) {
      const nextCombo = comboStreak + 1;
      setComboStreak(nextCombo);
      setCorrectCount((c) => c + 1);
      onResolveMistake?.(currentExercise.id);
    } else if (retryResult.shouldPenalize) {
      setComboStreak(0);
      playWrongSound(soundEnabled);
      if (isLegendaryMode) {
        setLegendaryMistakes((m) => m + 1);
      } else if (!isRecoveryMode) {
        onDeductHeart();
        onRecordMistake?.(currentExercise.id);
      }
    }
  };

  const resetExerciseState = () => {
    stopActiveRecognition();
    setPlacedTokens([]);
    setSelectedOptionIndex(null);
    setSelectedFillOption(null);
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedPairIds([]);
    setMismatchPair(null);
    setFeedback(null);
    setRetryPromptState(null);
    setStageRetryState((prev) => advanceRetryToNextExercise(prev));
    setShowGrammarHint(false);
    setShowFeedbackExplanation(false);
    setShowListeningFallback(false);
    setIsThinkingIdle(false);
    setAudioNotice(null);
    setSpeakingRate(null);
    setSpokenTranscripts([]);
    setMicError(null);
    setSpeakingAttempts(0);
    setSpeakingRetryHint(null);
    setTypedAnswer('');
    setPreferKeyboardMode(false);
  };

  const advanceOrFinish = (nextSkippedCount: number = skippedSpeakingCount) => {
    const legendaryOut = isLegendaryMode && legendaryMistakes >= LEGENDARY_MAX_MISTAKES;
    const nextIndex = currentIndex + 1;
    if (legendaryOut || nextIndex >= exercises.length) {
      const effectiveTotal = Math.max(1, exercises.length - nextSkippedCount);
      const accuracy =
        nextSkippedCount >= exercises.length
          ? 100
          : calculateAccuracy(correctCount, effectiveTotal);
      const legendaryPassed =
        isLegendaryMode && legendaryMistakes < LEGENDARY_MAX_MISTAKES;
      const earnedXp =
        isLegendaryMode && !legendaryPassed
          ? 5
          : calculateLessonXp(node.xpReward, accuracy);
      const updatedStreak = onCompleteLesson(
        earnedXp,
        accuracy,
        isLegendaryMode ? legendaryPassed : undefined
      );
      setSummaryData({
        earnedXp,
        accuracy,
        updatedStreak,
        correctedMistakes: stageRetryState.correctedMistakes,
        ...(isLegendaryMode ? { legendaryPassed } : {}),
      });
      return;
    }

    setCurrentIndex(nextIndex);
    resetExerciseState();
  };

  const handleNext = () => {
    playClickSound(soundEnabled);
    advanceOrFinish(skippedSpeakingCount);
  };

  const handleSkipSpeaking = () => {
    playClickSound(soundEnabled);
    const nextSkipped = skippedSpeakingCount + 1;
    setSkippedSpeakingCount(nextSkipped);
    advanceOrFinish(nextSkipped);
  };

  const selectMultipleChoiceOption = (idx: number) => {
    if (feedback || retryPromptState?.wrongOptionIndex === idx) return;
    if (selectedOptionIndex === idx) return;
    playTilePopSound(soundEnabled, 0);
    if (selectedOptionIndex !== null) {
      scheduleChipFlight(
        `choice-line-${selectedOptionIndex}`,
        `choice-bank-${selectedOptionIndex}`
      );
    }
    scheduleChipFlight(`choice-bank-${idx}`, `choice-line-${idx}`);
    setSelectedOptionIndex(idx);
  };

  const deselectMultipleChoiceOption = (idx: number) => {
    if (feedback) return;
    playTileRemoveSound(soundEnabled);
    scheduleChipFlight(`choice-line-${idx}`, `choice-bank-${idx}`);
    setSelectedOptionIndex(null);
  };

  const handleAddToken = (token: PlacedToken) => {
    if (feedback) return;
    if (placedTokens.some((t) => t.id === token.id)) return;
    playTilePopSound(soundEnabled, placedTokens.length);
    scheduleChipFlight(`token-bank-${token.id}`, `token-line-${token.id}`);
    setPlacedTokens((prev) => [...prev, token]);
  };

  const handleRemoveToken = (tokenId: string) => {
    if (feedback) return;
    playTileRemoveSound(soundEnabled);
    scheduleChipFlight(`token-line-${tokenId}`, `token-bank-${tokenId}`);
    setPlacedTokens((prev) => prev.filter((t) => t.id !== tokenId));
  };

  return (
    <div
      className={`min-h-[100dvh] flex flex-col ${
        isLegendaryMode
          ? 'bg-gradient-to-b from-[#F5E6CD] via-[#EFE0C3] to-[#E5CCA3] text-[#2A190B]'
          : 'dune-canvas'
      }`}
    >
      {/* Clean Minimal Lesson Top Bar */}
      <header
        className={`sticky top-0 z-20 backdrop-blur-md ${
          isLegendaryMode
            ? 'bg-[#F5E6CD]/90'
            : 'bg-[#FAF5EA]/90 dark:bg-[#14110E]/90'
        }`}
      >
        <div className="max-w-3xl mx-auto px-3 sm:px-6 h-13 sm:h-15 flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              if (
                currentIndex > 0 ||
                placedTokens.length > 0 ||
                selectedOptionIndex !== null ||
                selectedFillOption !== null ||
                typedAnswer.trim().length > 0 ||
                spokenTranscripts.length > 0
              ) {
                setConfirmExit(true);
              } else {
                stopActiveRecognition();
                onExit();
              }
            }}
            aria-label="Wyjdź z lekcji"
            className={`w-9 h-9 inline-flex items-center justify-center rounded-xl cursor-pointer shrink-0 transition-colors ${
              isLegendaryMode
                ? 'text-[#784A24] hover:text-[#2A190B] hover:bg-[#E7D3B0]'
                : 'text-[#8E7554] hover:text-[#1E1810] hover:bg-[#E6D9C2] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17]'
            }`}
          >
            <X className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          </button>

          {/* Slim Rounded Pill Progress Bar */}
          <div className="flex-1 flex items-center gap-2.5">
            <div
              role="progressbar"
              aria-valuenow={currentIndex + (feedback ? 1 : 0)}
              aria-valuemin={0}
              aria-valuemax={exercises.length}
              aria-label={`Postęp lekcji: zadanie ${currentIndex + 1} z ${exercises.length}`}
              className={`flex-1 h-3 sm:h-3.5 rounded-full overflow-hidden ${
                isLegendaryMode
                  ? 'bg-[#E7D3B0]'
                  : 'bg-[#E5D8C1] dark:bg-[#261F18]'
              }`}
            >
              <div
                className={`dune-gloss-fill h-full rounded-full transition-all duration-300 ${
                  isLegendaryMode
                    ? 'bg-gradient-to-r from-[#C2621A] to-[#F59E0B]'
                    : 'bg-[#C2621A]'
                }`}
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>
            <span
              className={`text-[11px] sm:text-xs font-extrabold tabular-nums shrink-0 ${
                isLegendaryMode ? 'text-[#784A24]' : 'text-[#8E7554] dark:text-[#A89B87]'
              }`}
            >
              {currentIndex + 1}/{exercises.length}
            </span>
          </div>

          {/* Unboxed Hearts Counter or Legendary Mistakes Meter */}
          {isLegendaryMode ? (
            <div
              className="flex items-center gap-1.5 text-[#9A481B] font-black text-sm sm:text-base tabular-nums shrink-0"
              aria-label={`Pozostałe próby w trybie legendarnym: ${Math.max(
                0,
                LEGENDARY_MAX_MISTAKES - legendaryMistakes
              )} z ${LEGENDARY_MAX_MISTAKES}`}
            >
              <Crown className="w-5 h-5 fill-[#D97706] text-[#9A481B]" aria-hidden="true" />
              <span>
                {Math.max(0, LEGENDARY_MAX_MISTAKES - legendaryMistakes)}/{LEGENDARY_MAX_MISTAKES}
              </span>
            </div>
          ) : (
            <div
              className="flex items-center gap-1.5 text-[#B91C1C] dark:text-[#F87171] font-black text-sm sm:text-base tabular-nums shrink-0"
              aria-label={`Pozostałe serca: ${hearts}`}
            >
              <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>{hearts}</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Exercise Area — full vertical rhythm without awkward dead space */}
      <main className="flex-1 flex flex-col justify-between gap-2.5 sm:gap-5 max-w-3xl w-full mx-auto px-4 sm:px-6 pt-1.5 pb-2.5 sm:py-5">
        <div className="flex-1 flex flex-col gap-2 sm:gap-4">
          <div>
            <div
              className={`flex items-center justify-between gap-2 text-[11px] sm:text-xs font-black ${
                isLegendaryMode ? 'text-[#9A481B]' : 'text-[#C2621A] dark:text-[#F59E0B]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1.5 uppercase tracking-[0.08em] truncate">
                  {isListeningExercise ? (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : isSpeakingExercise ? (
                    <Mic className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : currentExercise.type === 'word-bank' || currentExercise.type === 'type-answer' ? (
                    <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{currentExercise.grammarTopic}</span>
                </span>
                {retryPromptState ? (
                  <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-[#FBBF24] font-extrabold shrink-0">
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Druga próba</span>
                  </span>
                ) : comboStreak >= 3 ? (
                  <span className="inline-flex items-center gap-1 text-[#C2621A] dark:text-[#F59E0B] font-black tabular-nums shrink-0">
                    <Flame className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>{comboStreak}×</span>
                  </span>
                ) : null}
              </div>

              {isLegendaryMode ? (
                <span className="inline-flex items-center gap-1 font-extrabold text-[#9A481B] shrink-0">
                  <Crown className="w-3.5 h-3.5 fill-[#D97706]" aria-hidden="true" />
                  <span>Próba</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setShowGrammarHint((prev) => !prev);
                  }}
                  aria-expanded={showGrammarHint}
                  aria-label={showGrammarHint ? 'Ukryj wskazówkę gramatyczną' : 'Pokaż wskazówkę gramatyczną'}
                  className="inline-flex items-center gap-1 text-[#8E7E69] hover:text-[#1E1810] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] font-semibold shrink-0 cursor-pointer transition-colors"
                >
                  <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{showGrammarHint ? 'Ukryj' : 'Wskazówka'}</span>
                </button>
              )}
            </div>

            {!isLegendaryMode && showGrammarHint && (
              <div className="mt-2 rounded-2xl dune-card p-3 text-xs sm:text-sm text-[#1E1810] dark:text-[#F4ECE0] leading-relaxed">
                <strong className="font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                  Gramatyka:{' '}
                </strong>
                {currentExercise.grammarNote}
              </div>
            )}

            <h1
              className={`mt-1.5 font-display text-[22px] sm:text-[26px] font-black leading-[1.2] tracking-[-0.015em] text-balance ${
                isLegendaryMode ? 'text-[#2A190B]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
              }`}
            >
              {currentExercise.prompt}
            </h1>
          </div>

        {/* Asymmetric Dune Audio Listening Stage — borderless character side-by-side */}
        {isListeningExercise && (
          <div className="mt-2 sm:mt-4 flex flex-row items-center gap-2.5 sm:gap-5">
            <div className="shrink-0 -ml-1.5 sm:-ml-2 self-end">
              <AnimatedCharacterSvg
                character={activeCharacterId}
                mood={characterMood}
                isLegendary={isLegendaryMode}
                className="w-[112px] h-[124px] min-[390px]:w-[128px] min-[390px]:h-[142px] sm:w-[196px] sm:h-[216px]"
              />
            </div>

            <div
              data-testid="speech-bubble"
              className={`min-w-0 flex-1 overflow-hidden self-start mb-2 rounded-tl-2xl rounded-tr-sm rounded-br-2xl rounded-bl-md p-3 sm:p-5 ${
                isLegendaryMode
                  ? 'bg-[#FBF3E2] border-[1.5px] border-[#C2621A]'
                  : 'dune-card'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-[#665847] dark:text-[#A89B87] truncate">
                  <span className={activeCharacterDune.accentTextClass}>{activeCharacterName}</span>
                  <span className="mx-1.5 opacity-50">·</span>
                  <span>Słuchanie</span>
                </p>
                {/* Compact Equalizer Bars */}
                <div aria-hidden="true" className="flex items-end gap-1 h-4">
                  {[8, 14, 10, 16, 9].map((heightPx, barIdx) => (
                    <span
                      key={barIdx}
                      className={`w-1 rounded-full transition-all duration-200 ${
                        isSpeaking
                          ? isLegendaryMode
                            ? 'bg-[#C2621A] animate-pulse'
                            : 'bg-[#0284C7] animate-pulse'
                          : isLegendaryMode
                          ? 'bg-[#D9B98C]'
                          : 'bg-[#C8B594] dark:bg-[#4A3D2D]'
                      }`}
                      style={{
                        height: isSpeaking
                          ? `${heightPx}px`
                          : `${Math.max(4, Math.round(heightPx * 0.45))}px`,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSpeak('normal')}
                  aria-label={`Odtwórz nagranie ${languageCopy.locativePhrase}`}
                  className={`btn-3d inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-xl border border-b-[3px] text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
                    speakingRate === 'normal'
                      ? 'bg-[#15803D] border-[#14532D] text-white'
                      : isLegendaryMode
                      ? 'bg-[#C2621A] hover:bg-[#A85213] border-[#7C2D12] text-white'
                      : 'bg-[#0284C7] hover:bg-[#0369A1] border-[#075985] text-white'
                  }`}
                >
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  <span>{speakingRate === 'normal' ? 'Słuchasz...' : 'Odtwórz'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSpeak('slow')}
                  aria-label="Odtwórz wolniej w tempie 0,6x"
                  title="Wolniejsze tempo (0,6×)"
                  className={`btn-3d inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl border border-b-[3px] text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    speakingRate === 'slow'
                      ? 'bg-[#15803D]/15 border-[#15803D] text-[#15803D] dark:text-[#34D399]'
                      : isLegendaryMode
                      ? 'bg-[#EFE1C6] hover:bg-[#E7D3B0] border-[#C8B594] text-[#2A190B]'
                      : 'bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#221C17] dark:hover:bg-[#2B231C] border-[#C8B594] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className={`w-4 h-4 shrink-0 ${
                      isLegendaryMode ? 'text-[#9A481B]' : 'text-[#0284C7] dark:text-[#38BDF8]'
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 15c0-4 3.2-7 7.5-7s7.5 3 7.5 7H4z" />
                    <path d="M19 14c1.8 0 3-.9 3-2.2 0-1.1-.9-1.8-2-1.8-.9 0-1.5.5-1.8 1.2" />
                    <path d="M7.5 15v3" />
                    <path d="M15.5 15v3" />
                    <path d="M2.5 15H4" />
                  </svg>
                  <span>{speakingRate === 'slow' ? 'Wolno...' : 'Wolniej'}</span>
                </button>
              </div>

              {feedback ? (
                <div
                  className={`mt-2.5 pt-2 border-t flex flex-wrap items-baseline justify-between gap-1.5 text-xs sm:text-sm ${
                    isLegendaryMode ? 'border-[#D9B98C]' : 'border-[#D6C6AA] dark:border-[#3A3024]'
                  }`}
                >
                  <span className="font-bold min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    „{currentExercise.type === 'listening-choice' ? currentExercise.audioPhrase : currentExercise.audioSentence}”
                  </span>
                  <span className="text-[#665847] dark:text-[#A89B87] min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    {currentExercise.translationPl}
                  </span>
                </div>
              ) : (
                <div className="mt-2 pt-2 border-t border-[#D6C6AA]/70 dark:border-[#3A3024] flex flex-wrap items-center justify-between gap-1.5">
                  {!speechAvailable || audioNotice ? (
                    <p className="text-[11px] sm:text-xs font-semibold text-[#C2621A] dark:text-[#F59E0B] min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                      {audioNotice ?? 'Użyj zapisu wymowy:'}{' '}
                      {currentExercise.phoneticHint && <strong>[{currentExercise.phoneticHint}]</strong>}
                    </p>
                  ) : (
                    <>
                      <span className="hidden sm:inline text-xs text-[#665847] dark:text-[#A89B87]">
                        Kliknij żółwia, aby zwolnić mowę.
                      </span>
                      {currentExercise.phoneticHint && !isLegendaryMode && (
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            setShowListeningFallback((prev) => !prev);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#665847] hover:text-[#1E1810] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {showListeningFallback
                              ? `[${currentExercise.phoneticHint}]`
                              : 'Nie możesz słuchać?'}
                          </span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {!isListeningExercise && audioNotice && (
          <p
            className={`mt-2 text-xs font-medium ${
              isLegendaryMode ? 'text-amber-800' : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {audioNotice}
          </p>
        )}

        {/* EXERCISE TYPE 1 & LISTENING BANK: WORD BANK WITH DUOLINGO RULED LINES */}
        {(currentExercise.type === 'word-bank' ||
          currentExercise.type === 'listening-bank') && (
          <div className="flex-1 flex flex-col justify-between gap-5 sm:gap-6">
            <div>
              {currentExercise.type === 'word-bank' && (
                <CharacterSpeechStage
                  key={currentExercise.id}
                  character={activeCharacterId}
                  mood={characterMood}
                  eyebrow={
                    currentExercise.direction === 'pl-to-it'
                      ? `Przetłumacz ${languageCopy.toLanguagePhrase}`
                      : 'Przetłumacz na polski'
                  }
                  phrase={currentExercise.sourceSentence}
                  dottedUnderline={currentExercise.direction === 'it-to-pl'}
                  hintText={
                    currentExercise.direction === 'it-to-pl'
                      ? currentExercise.grammarNote
                      : undefined
                  }
                  italianAudioText={currentExercise.italianAudioText}
                  phoneticHint={currentExercise.phoneticHint}
                  speakingRate={speakingRate}
                  isLegendaryMode={isLegendaryMode}
                  onSpeak={handleSpeak}
                />
              )}

              {/* Two Horizontal Ruled Answer Lines (Duolingo-style) */}
              <div
                aria-label="Ułożone słowa"
                data-testid="lesson-answer-lines"
                className="relative mt-3 sm:mt-4 min-h-[112px] pt-1 pb-2"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-[52px] h-[2px] bg-[#D6C6AA] dark:bg-[#3A3024]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-[106px] h-[2px] bg-[#D6C6AA] dark:bg-[#3A3024]"
                />

                <div className="relative z-10 flex flex-wrap items-start content-start gap-x-2 gap-y-[12px]">
                  {placedTokens.map((token) => (
                    <button
                      key={token.id}
                      ref={registerChipRef(`token-line-${token.id}`)}
                      type="button"
                      disabled={!!feedback}
                      onClick={() => handleRemoveToken(token.id)}
                      aria-label={`Usuń słowo ${token.text}`}
                      className={`btn-3d min-h-[54px] px-4.5 py-2.5 rounded-2xl border-2 border-b-[4px] text-base sm:text-lg font-bold inline-flex items-center cursor-pointer disabled:cursor-default transition-colors ${
                        feedback
                          ? feedback.isCorrect
                            ? 'bg-[#DCFCE7] dark:bg-[#143320] border-[#4ADE80] dark:border-[#22C55E] text-[#15803D] dark:text-[#6EE7B7]'
                            : 'bg-[#FEE2E2] dark:bg-[#331414] border-[#F87171] dark:border-[#EF4444] text-[#B91C1C] dark:text-[#FCA5A5]'
                          : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#D6C6AA] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]'
                      }`}
                    >
                      {token.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Available Word Bank & Utility Links */}
            <div className="pb-1 space-y-3">
              <div
                aria-label="Bank słów"
                className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5"
              >
                {shuffledWordBank.map((token) => {
                  const isUsed = placedTokens.some((p) => p.id === token.id);
                  return (
                    <button
                      key={token.id}
                      ref={registerChipRef(`token-bank-${token.id}`)}
                      type="button"
                      disabled={isUsed || !!feedback}
                      onClick={() => handleAddToken(token)}
                      aria-label={isUsed ? `Użyto słowo ${token.text}` : `Dodaj słowo ${token.text}`}
                      className={`btn-3d px-5 py-3.5 min-h-[60px] rounded-2xl border-2 text-lg sm:text-xl font-bold transition-all ${
                        isUsed
                          ? 'bg-[#E5D8C1] dark:bg-[#231D16] border-transparent text-transparent select-none cursor-default'
                          : 'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#171310] dark:hover:bg-[#221C17] border-[#D6C6AA] dark:border-[#3A3024] border-b-[4px] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer'
                      }`}
                    >
                      <span className={isUsed ? 'invisible' : undefined}>{token.text}</span>
                    </button>
                  );
                })}
              </div>

              {!feedback && (placedTokens.length > 0 || (rawExercise.type === 'word-bank' && !isLegendaryMode)) && (
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 pt-0.5">
                  {rawExercise.type === 'word-bank' && !isLegendaryMode && (
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setPlacedTokens([]);
                        setPreferKeyboardMode(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline dark:text-[#38BDF8] cursor-pointer"
                    >
                      <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pisz z klawiatury</span>
                    </button>
                  )}

                  {placedTokens.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setPlacedTokens([]);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#665847] hover:text-[#1E1810] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Wyczyść</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* EXERCISE TYPE 1B: KEYBOARD TYPED ANSWER */}
        {currentExercise.type === 'type-answer' && (
          <div className="mt-1.5 sm:mt-3 space-y-2.5 sm:space-y-3">
            <CharacterSpeechStage
              key={currentExercise.id}
              character={activeCharacterId}
              mood={characterMood}
              eyebrow={
                currentExercise.direction === 'pl-to-it'
                  ? `Przetłumacz ${languageCopy.toLanguagePhrase}`
                  : 'Przetłumacz na polski'
              }
              phrase={currentExercise.sourceSentence}
              dottedUnderline={currentExercise.direction === 'it-to-pl'}
              hintText={
                currentExercise.direction === 'it-to-pl'
                  ? currentExercise.grammarNote
                  : undefined
              }
              italianAudioText={currentExercise.italianAudioText}
              phoneticHint={currentExercise.phoneticHint}
              speakingRate={speakingRate}
              hideAudio={isLegendaryMode}
              isLegendaryMode={isLegendaryMode}
              onSpeak={handleSpeak}
              rightSlotBadge={
                isLegendaryMode ? (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-extrabold text-[#9A481B]">
                    <Crown className="w-3 h-3 fill-[#D97706]" aria-hidden="true" />
                    <span>Próba pisemna</span>
                  </span>
                ) : undefined
              }
            />

            {isLegendaryMode ? (
              <div className="space-y-2.5">
                <div
                  role="textbox"
                  aria-readonly="false"
                  aria-label="Wpisz tłumaczenie"
                  tabIndex={0}
                  className={`w-full min-h-[50px] px-3.5 py-2.5 rounded-xl border text-base sm:text-lg font-bold flex items-center justify-between gap-3 transition-colors select-none focus:outline-none ${
                    feedback
                      ? feedback.isCorrect
                        ? 'bg-[#15803D]/12 border-[#15803D] text-[#14532D]'
                        : 'bg-[#B91C1C]/12 border-[#B91C1C] text-[#7F1D1D]'
                      : 'bg-[#FAF5EA] border-[#C2621A] text-[#2A190B]'
                  }`}
                >
                  <div className="min-w-0 flex-1 break-words leading-snug">
                    {typedAnswer.length > 0 ? (
                      <span>{typedAnswer}</span>
                    ) : (
                      <span className="font-medium text-[#8E7554]">
                        {currentExercise.direction === 'pl-to-it'
                          ? `Wpisz zdanie ${languageCopy.locativePhrase}...`
                          : 'Wpisz zdanie po polsku...'}
                      </span>
                    )}
                    {!feedback && (
                      <span
                        aria-hidden="true"
                        className="inline-block w-0.5 h-5 bg-[#C2621A] animate-pulse align-middle ml-0.5"
                      />
                    )}
                  </div>
                </div>

                {!feedback && (
                  <ItalianKeyboard
                    isLegendaryMode
                    showPolishRow={currentExercise.direction === 'it-to-pl'}
                    canClear={typedAnswer.length > 0}
                    onChar={(ch) => {
                      playClickSound(soundEnabled);
                      setTypedAnswer((prev) => `${prev}${ch}`);
                    }}
                    onBackspace={() => {
                      playClickSound(soundEnabled);
                      setTypedAnswer((prev) => prev.slice(0, -1));
                    }}
                    onClear={() => {
                      playClickSound(soundEnabled);
                      setTypedAnswer('');
                    }}
                  />
                )}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (feedback) {
                    handleNext();
                  } else if (canCheck) {
                    handleCheck();
                  }
                }}
                className="space-y-2.5"
              >
                <div>
                  <label htmlFor="type-answer-input" className="sr-only">
                    Wpisz tłumaczenie
                  </label>
                  <input
                    id="type-answer-input"
                    ref={typingInputRef}
                    type="text"
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    disabled={!!feedback}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    aria-label="Wpisz tłumaczenie"
                    placeholder={
                      currentExercise.direction === 'pl-to-it'
                        ? `Wpisz zdanie ${languageCopy.locativePhrase}...`
                        : 'Wpisz zdanie po polsku...'
                    }
                    className={`w-full px-3.5 py-3 rounded-xl border text-base sm:text-lg font-semibold transition-colors focus:outline-none ${
                      feedback
                        ? feedback.isCorrect
                          ? 'bg-[#15803D]/12 border-[#15803D] text-[#14532D] dark:text-[#6EE7B7]'
                          : 'bg-[#B91C1C]/12 border-[#B91C1C] text-[#7F1D1D] dark:text-[#FCA5A5]'
                        : 'bg-[#FAF5EA] dark:bg-[#171310] border-[#C8B594] dark:border-[#3A3024] focus:border-[#C2621A] text-[#1E1810] dark:text-[#F4ECE0] placeholder:text-[#8E7554]'
                    }`}
                  />
                </div>

                {currentExercise.direction === 'pl-to-it' && !feedback && languageCopy.showItalianKeyboard && (
                  <div
                    className="flex flex-wrap items-center gap-1.5"
                    aria-label="Włoskie znaki z akcentem"
                  >
                    <span className="text-xs font-semibold mr-1 text-[#665847] dark:text-[#A89B87]">
                      Akcenty:
                    </span>
                    {ITALIAN_ACCENT_CHARS.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => handleInsertAccentChar(ch)}
                        aria-label={`Wstaw znak ${ch}`}
                        className="btn-3d min-w-[34px] h-8.5 px-2.5 rounded-lg border border-b-[3px] text-sm font-bold cursor-pointer bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#171310] dark:hover:bg-[#221C17] border-[#C8B594] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]"
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                )}

                {rawExercise.type === 'word-bank' && !feedback && (
                  <div className="flex justify-start">
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setTypedAnswer('');
                        setPreferKeyboardMode(false);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline dark:text-[#38BDF8] cursor-pointer"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Wróć do kafelków</span>
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* EXERCISE TYPE 2 & LISTENING CHOICE: DUOLINGO JUMP-TO-LINE WORD BANK */}
        {(currentExercise.type === 'multiple-choice' ||
          currentExercise.type === 'listening-choice') && (() => {
          const maxOptionLen = Math.max(
            ...currentExercise.options.map((o) => o.trim().length),
            0
          );
          const hasLongOptions = maxOptionLen > 32;
          const placedOptionText =
            selectedOptionIndex !== null
              ? currentExercise.options[selectedOptionIndex]
              : null;

          return (
            <div className="flex-1 flex flex-col justify-between gap-4 sm:gap-6 mt-0 sm:mt-2">
              <div>
                {currentExercise.type === 'multiple-choice' && (() => {
                  const audioMatchesOption = Boolean(
                    currentExercise.italianAudioText &&
                      currentExercise.options.some(
                        (opt) =>
                          opt.trim().toLowerCase() ===
                          currentExercise.italianAudioText!.trim().toLowerCase()
                      )
                  );
                  return (
                    <div className="pt-3 sm:pt-5">
                      <CharacterSpeechStage
                        key={currentExercise.id}
                        layout="hero"
                        character={activeCharacterId}
                        mood={characterMood}
                        eyebrow={
                          currentExercise.visualEmoji
                            ? audioMatchesOption
                              ? `Przetłumacz ${languageCopy.toLanguagePhrase}`
                              : 'Nowe słówko'
                            : undefined
                        }
                        visualEmoji={currentExercise.visualEmoji}
                        phrase={currentExercise.sourcePhrase}
                        dottedUnderline={!audioMatchesOption}
                        hintText={
                          !audioMatchesOption
                            ? currentExercise.grammarNote ||
                              `Znaczenie: ${currentExercise.options[currentExercise.correctOptionIndex]}`
                            : undefined
                        }
                        italianAudioText={currentExercise.italianAudioText}
                        phoneticHint={currentExercise.phoneticHint}
                        speakingRate={speakingRate}
                        hideAudio={audioMatchesOption}
                        isLegendaryMode={isLegendaryMode}
                        onSpeak={handleSpeak}
                      />
                    </div>
                  );
                })()}

                {/* Two Horizontal Ruled Answer Lines (Duolingo jump-to-line target) */}
                <div
                  aria-label="Wybrana odpowiedź"
                  data-testid="lesson-answer-lines"
                  className="relative mt-4 sm:mt-6 min-h-[112px] pt-1 pb-2"
                >
                  {!hasLongOptions && (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-[52px] h-[2px] bg-[#D6C6AA] dark:bg-[#3A3024]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-[106px] h-[2px] bg-[#D6C6AA] dark:bg-[#3A3024]"
                      />
                    </>
                  )}

                  {hasLongOptions ? (
                    <div className="flex flex-col">
                      <div className="min-h-[52px] pb-2 border-b-2 border-[#D6C6AA] dark:border-[#3A3024] flex items-start">
                        {placedOptionText !== null && selectedOptionIndex !== null && (
                          <button
                            ref={registerChipRef(`choice-line-${selectedOptionIndex}`)}
                            type="button"
                            disabled={!!feedback}
                            onClick={() => deselectMultipleChoiceOption(selectedOptionIndex)}
                            aria-label={`Usuń wybór ${placedOptionText}`}
                            className={`btn-3d max-w-full px-5 py-3 min-h-[58px] rounded-2xl border-2 border-b-[4px] text-[18px] sm:text-lg font-bold leading-snug text-left cursor-pointer disabled:cursor-default transition-colors ${
                              feedback
                                ? feedback.isCorrect
                                  ? 'bg-[#DCFCE7] dark:bg-[#143320] border-[#4ADE80] dark:border-[#22C55E] text-[#15803D] dark:text-[#6EE7B7]'
                                  : 'bg-[#FEE2E2] dark:bg-[#331414] border-[#F87171] dark:border-[#EF4444] text-[#B91C1C] dark:text-[#FCA5A5]'
                                : isLegendaryMode
                                ? 'bg-[#FBF3E2] border-[#C2621A]/80 text-[#2A190B]'
                                : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#D6C6AA] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]'
                            }`}
                          >
                            {placedOptionText}
                          </button>
                        )}
                      </div>
                      <div className="h-[52px] border-b-2 border-[#D6C6AA] dark:border-[#3A3024]" aria-hidden="true" />
                    </div>
                  ) : (
                    <div className="relative z-10 flex flex-wrap items-start content-start gap-x-2 gap-y-[12px]">
                      {placedOptionText !== null && selectedOptionIndex !== null && (
                        <button
                          ref={registerChipRef(`choice-line-${selectedOptionIndex}`)}
                          type="button"
                          disabled={!!feedback}
                          onClick={() => deselectMultipleChoiceOption(selectedOptionIndex)}
                          aria-label={`Usuń wybór ${placedOptionText}`}
                          className={`btn-3d min-h-[54px] px-5 py-2.5 rounded-2xl border-2 border-b-[4px] text-[18px] sm:text-lg font-bold inline-flex items-center cursor-pointer disabled:cursor-default transition-colors ${
                            feedback
                              ? feedback.isCorrect
                                ? 'bg-[#DCFCE7] dark:bg-[#143320] border-[#4ADE80] dark:border-[#22C55E] text-[#15803D] dark:text-[#6EE7B7]'
                                : 'bg-[#FEE2E2] dark:bg-[#331414] border-[#F87171] dark:border-[#EF4444] text-[#B91C1C] dark:text-[#FCA5A5]'
                              : isLegendaryMode
                              ? 'bg-[#FBF3E2] border-[#C2621A]/80 text-[#2A190B]'
                              : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#D6C6AA] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]'
                          }`}
                        >
                          {placedOptionText}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Centered Option Bank Chips — selected chip leaves a recessed placeholder */}
              <div
                aria-label="Opcje odpowiedzi"
                className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pb-1"
              >
                {currentExercise.options.map((option, idx) => {
                  const isPlaced = selectedOptionIndex === idx;
                  const isTriedWrong = retryPromptState?.wrongOptionIndex === idx;

                  let chipClass = isLegendaryMode
                    ? 'bg-[#FBF3E2] hover:bg-[#F3E2C4] border-2 border-[#C8A878] border-b-[4px] text-[#2A190B] cursor-pointer'
                    : 'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#171310] dark:hover:bg-[#221C17] border-2 border-[#D6C6AA] dark:border-[#3A3024] border-b-[4px] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer';

                  if (isPlaced) {
                    chipClass =
                      'bg-[#E5D8C1] dark:bg-[#231D16] border-2 border-transparent text-transparent select-none cursor-default';
                  } else if (isTriedWrong) {
                    chipClass =
                      'bg-[#FEE2E2] dark:bg-[#331414] border-2 border-[#F87171]/80 border-b-[3px] text-[#B91C1C] dark:text-[#FCA5A5] opacity-80 cursor-default';
                  } else if (feedback) {
                    chipClass = isLegendaryMode
                      ? 'bg-[#FBF3E2] border-2 border-[#C8A878] border-b-[4px] text-[#2A190B]/70 cursor-default'
                      : 'bg-[#FAF5EA] dark:bg-[#171310] border-2 border-[#D6C6AA] dark:border-[#3A3024] border-b-[4px] text-[#1E1810]/70 dark:text-[#F4ECE0]/60 cursor-default';
                  }

                  return (
                    <button
                      key={idx}
                      ref={registerChipRef(`choice-bank-${idx}`)}
                      type="button"
                      disabled={isPlaced || !!feedback || isTriedWrong}
                      onClick={() => selectMultipleChoiceOption(idx)}
                      aria-pressed={isPlaced}
                      aria-label={isPlaced ? `Wybrano opcję ${option}` : undefined}
                      className={`btn-3d rounded-2xl min-h-[62px] px-5 sm:px-6 py-3.5 font-display text-[18px] sm:text-lg font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        hasLongOptions ? 'max-w-full text-left leading-snug' : ''
                      } ${chipClass}`}
                    >
                      {isTriedWrong && (
                        <span aria-hidden="true" className="font-black">
                          ×
                        </span>
                      )}
                      {!isPlaced && !isTriedWrong && !hasLongOptions && (
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline-block text-[11px] font-extrabold opacity-45 mr-0.5 tabular-nums"
                        >
                          {idx + 1}
                        </span>
                      )}
                      <span className={isPlaced ? 'invisible' : undefined}>{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* EXERCISE TYPE 3: FILL IN THE BLANK */}
        {currentExercise.type === 'fill-blank' && (
          <div className="flex-1 flex flex-col justify-between gap-4 sm:gap-6 mt-1 sm:mt-2">
            <div className="pt-3 sm:pt-5">
              <CharacterSpeechStage
              layout="hero"
              character={activeCharacterId}
              mood={characterMood}
              eyebrow="Uzupełnij słowo"
              italianAudioText={currentExercise.italianAudioText}
              phoneticHint={feedback ? currentExercise.phoneticHint : undefined}
              hideAudio={!feedback}
              speakingRate={speakingRate}
              isLegendaryMode={isLegendaryMode}
              onSpeak={handleSpeak}
            >
              <p
                className={`font-display text-sm min-[390px]:text-base sm:text-xl font-bold leading-relaxed flex flex-wrap items-center gap-1.5 min-w-0 max-w-full break-words [overflow-wrap:anywhere] ${
                  isLegendaryMode ? 'text-[#2A190B]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
                }`}
              >
                {currentExercise.sentenceBefore && (
                  <span className="min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                    {currentExercise.sentenceBefore}
                  </span>
                )}
                <span
                  className={`inline-flex items-center justify-center min-w-[68px] max-w-full px-2.5 py-0.5 rounded-lg border-b-2 text-sm sm:text-lg font-extrabold break-words [overflow-wrap:anywhere] ${
                    feedback
                      ? feedback.isCorrect
                        ? 'bg-[#15803D]/15 text-[#14532D] dark:text-[#6EE7B7] border-[#15803D]'
                        : 'bg-[#B91C1C]/15 text-[#7F1D1D] dark:text-[#FCA5A5] border-[#B91C1C]'
                      : selectedFillOption
                      ? 'bg-[#0284C7]/15 text-[#0369A1] dark:text-[#38BDF8] border-[#0284C7]'
                      : 'bg-[#E6D9C2]/70 dark:bg-[#221C17] text-[#8E7554] border-[#BBA47E] dark:border-[#4A3D2D]'
                  }`}
                >
                  {selectedFillOption ?? '____'}
                </span>
                <span className="min-w-0 max-w-full break-words [overflow-wrap:anywhere]">
                  {currentExercise.sentenceAfter}
                </span>
              </p>
              <p
                className={`mt-1.5 text-xs min-w-0 max-w-full break-words [overflow-wrap:anywhere] ${
                  isLegendaryMode ? 'text-[#784A24]' : 'text-[#665847] dark:text-[#A89B87]'
                }`}
              >
                Znaczenie: {currentExercise.translationHint}
              </p>
              </CharacterSpeechStage>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pb-1">
              {currentExercise.options.map((opt) => {
                const isSelected = selectedFillOption === opt;
                const isCorrectOpt = opt === currentExercise.correctAnswer;
                const isTriedWrong = retryPromptState?.wrongFillOption === opt;

                let btnStyle =
                  'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#171310] dark:hover:bg-[#221C17] border-2 border-[#C8B594] dark:border-[#3A3024] border-b-[4px] text-[#1E1810] dark:text-[#F4ECE0]';

                if (feedback) {
                  if (isCorrectOpt) {
                    btnStyle =
                      'bg-[#15803D]/15 border-2 border-[#15803D] border-b-[4px] text-[#14532D] dark:text-[#6EE7B7]';
                  } else if (isSelected && !feedback.isCorrect) {
                    btnStyle =
                      'bg-[#B91C1C]/15 border-2 border-[#B91C1C] border-b-[4px] text-[#7F1D1D] dark:text-[#FCA5A5]';
                  }
                } else if (isTriedWrong) {
                  btnStyle =
                    'bg-[#B91C1C]/12 border-2 border-[#B91C1C] border-b-[4px] text-[#7F1D1D] dark:text-[#FCA5A5] opacity-85 line-through';
                } else if (isSelected) {
                  btnStyle =
                    'bg-[#E0F2FE] dark:bg-[#0C4A6E]/55 border-2 border-[#0284C7] dark:border-[#38BDF8] border-b-[4px] text-[#0C4A6E] dark:text-[#E0F2FE]';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={!!feedback || isTriedWrong}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setSelectedFillOption(opt);
                    }}
                    aria-pressed={isSelected}
                    className={`btn-3d min-h-[66px] sm:min-h-[76px] py-3.5 px-5 rounded-2xl text-center font-display text-lg sm:text-xl font-extrabold cursor-pointer disabled:cursor-default ${btnStyle}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* EXERCISE TYPE 4: MATCH PAIRS */}
        {currentExercise.type === 'match-pairs' && (
          <div className="flex-1 flex flex-col justify-between gap-4 sm:gap-5 mt-1 sm:mt-2">
            <div className="flex flex-row items-center gap-2.5 sm:gap-4">
              <div className="shrink-0 -ml-1.5 sm:-ml-2">
                <AnimatedCharacterSvg
                  character={activeCharacterId}
                  mood={mismatchPair ? 'sad' : characterMood}
                  isLegendary={isLegendaryMode}
                  className="w-[108px] h-[120px] min-[390px]:w-[122px] min-[390px]:h-[136px] sm:w-[180px] sm:h-[198px]"
                />
              </div>
              <div
                data-testid="speech-bubble"
                className={`min-w-0 flex-1 overflow-hidden rounded-tl-2xl rounded-tr-sm rounded-br-2xl rounded-bl-sm px-3 py-2.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 ${
                  isLegendaryMode
                    ? 'bg-[#FBF3E2] border-[1.5px] border-[#C2621A]'
                    : 'dune-card'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className={`text-[10px] font-bold uppercase tracking-[0.08em] truncate ${activeCharacterDune.accentTextClass}`}>
                    {activeCharacterName}
                  </p>
                  <p
                    className={`mt-0.5 text-xs sm:text-sm font-bold break-words [overflow-wrap:anywhere] ${
                      mismatchPair
                        ? 'text-[#B91C1C] dark:text-[#F87171]'
                        : isLegendaryMode
                        ? 'text-[#2A190B]'
                        : 'text-[#1E1810] dark:text-[#F4ECE0]'
                    }`}
                  >
                    {mismatchPair
                      ? 'To nie ta para — spróbuj ponownie!'
                      : characterMood === 'thinking'
                      ? 'Które pary do siebie pasują?'
                      : `Połącz ${languageCopy.wordLabel.toLowerCase()} z polskim znaczeniem`}
                  </p>
                </div>
                <span className="text-xs font-extrabold tabular-nums text-[#C2621A] dark:text-[#F59E0B]">
                  {matchedPairIds.length}/{currentExercise.pairs.length}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 pb-1">
              {/* Target Language Column */}
              <div className="space-y-2.5 sm:space-y-3" aria-label={languageCopy.wordsLabel}>
                {shuffledMatchLeft.map((item) => {
                  const isMatched = matchedPairIds.includes(item.id);
                  const isSelected = selectedLeftId === item.id;
                  const isMismatch = mismatchPair?.leftId === item.id;

                  let btnClass =
                    'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#171310] dark:hover:bg-[#221C17] border-2 border-[#C8B594] dark:border-[#3A3024] border-b-[4px] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer';
                  if (isMatched) {
                    btnClass =
                      'bg-[#15803D]/12 border-2 border-[#15803D]/50 text-[#15803D] dark:text-[#6EE7B7] opacity-65 cursor-default';
                  } else if (isMismatch) {
                    btnClass =
                      'bg-[#B91C1C]/14 border-2 border-[#B91C1C] border-b-[4px] text-[#7F1D1D] dark:text-[#FCA5A5] cursor-pointer';
                  } else if (isSelected) {
                    btnClass =
                      'bg-[#E0F2FE] dark:bg-[#0C4A6E]/55 border-2 border-[#0284C7] dark:border-[#38BDF8] border-b-[4px] text-[#0C4A6E] dark:text-[#E0F2FE] cursor-pointer';
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isMatched || !!feedback}
                      onClick={() => handleSelectLeftPair(item.id, item.text)}
                      aria-pressed={isSelected}
                      aria-label={`${languageCopy.wordLabel}: ${item.text}`}
                      className={`btn-3d w-full min-h-[70px] sm:min-h-[78px] py-3.5 px-4 rounded-2xl text-center font-display font-extrabold text-[18px] sm:text-lg transition-all ${btnClass}`}
                    >
                      {item.text}
                    </button>
                  );
                })}
              </div>

              {/* Polish Column */}
              <div className="space-y-2.5 sm:space-y-3" aria-label="Polskie znaczenia">
                {shuffledMatchRight.map((item) => {
                  const isMatched = matchedPairIds.includes(item.id);
                  const isSelected = selectedRightId === item.id;
                  const isMismatch = mismatchPair?.rightId === item.id;

                  let btnClass =
                    'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#171310] dark:hover:bg-[#221C17] border-2 border-[#C8B594] dark:border-[#3A3024] border-b-[4px] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer';
                  if (isMatched) {
                    btnClass =
                      'bg-[#15803D]/12 border-2 border-[#15803D]/50 text-[#15803D] dark:text-[#6EE7B7] opacity-65 cursor-default';
                  } else if (isMismatch) {
                    btnClass =
                      'bg-[#B91C1C]/14 border-2 border-[#B91C1C] border-b-[4px] text-[#7F1D1D] dark:text-[#FCA5A5] cursor-pointer';
                  } else if (isSelected) {
                    btnClass =
                      'bg-[#E0F2FE] dark:bg-[#0C4A6E]/55 border-2 border-[#0284C7] dark:border-[#38BDF8] border-b-[4px] text-[#0C4A6E] dark:text-[#E0F2FE] cursor-pointer';
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={isMatched || !!feedback}
                      onClick={() => handleSelectRightPair(item.id)}
                      aria-pressed={isSelected}
                      aria-label={`Polskie znaczenie: ${item.text}`}
                      className={`btn-3d w-full min-h-[70px] sm:min-h-[78px] py-3.5 px-4 rounded-2xl text-center font-display font-extrabold text-[18px] sm:text-lg transition-all ${btnClass}`}
                    >
                      {item.text}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* EXERCISE TYPE 5: SPEAKING INTO MICROPHONE */}
        {currentExercise.type === 'speaking' && (
          <div className="flex-1 flex flex-col justify-between gap-4 sm:gap-5 mt-1 sm:mt-2">
            <div className="flex flex-row items-end gap-2.5 sm:gap-5 my-auto">
              <div className="shrink-0 -ml-1.5 sm:-ml-2 self-end">
                <AnimatedCharacterSvg
                  character={activeCharacterId}
                  mood={characterMood}
                  isLegendary={isLegendaryMode}
                  className="w-[112px] h-[124px] min-[390px]:w-[126px] min-[390px]:h-[140px] sm:w-[194px] sm:h-[214px]"
                />
              </div>

              <div
                data-testid="speech-bubble"
                className={`min-w-0 flex-1 overflow-hidden self-start mb-2 rounded-tl-2xl rounded-tr-sm rounded-br-2xl rounded-bl-md p-3 sm:p-5 ${
                  isLegendaryMode
                    ? 'bg-[#FBF3E2] border-[1.5px] border-[#C2621A]'
                    : 'dune-card'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] truncate ${activeCharacterDune.accentTextClass}`}>
                    {activeCharacterName} · Wymowa
                  </p>
                  {isRecording && (
                    <div aria-hidden="true" className="flex items-end gap-1 h-4 shrink-0">
                      {[8, 15, 11, 16, 9].map((h, idx) => (
                        <span
                          key={idx}
                          className="w-1 rounded-full bg-[#15803D] animate-pulse"
                          style={{ height: `${h}px` }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <p className="min-w-0 max-w-full font-display text-base min-[390px]:text-lg sm:text-2xl font-extrabold leading-snug flex flex-wrap gap-x-1.5 gap-y-0.5">
                  {currentExercise.targetSentence
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean)
                    .map((word, wIdx) => {
                      const matched = spokenEvaluation.matchedWordIndices.includes(wIdx);
                      return (
                        <span
                          key={`${word}-${wIdx}`}
                          className={`min-w-0 max-w-full break-words [overflow-wrap:anywhere] transition-colors ${
                            matched
                              ? 'text-[#15803D] underline decoration-[#15803D]/60 decoration-2 underline-offset-4'
                              : isLegendaryMode
                              ? 'text-[#2A190B]'
                              : 'text-[#1E1810] dark:text-[#F4ECE0]'
                          }`}
                        >
                          {word}
                        </span>
                      );
                    })}
                </p>

                {currentExercise.translationPl && (
                  <p
                    className={`mt-1 text-xs sm:text-sm font-medium min-w-0 max-w-full break-words [overflow-wrap:anywhere] ${
                      isLegendaryMode ? 'text-[#784A24]' : 'text-[#665847] dark:text-[#A89B87]'
                    }`}
                  >
                    {currentExercise.translationPl}
                  </p>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSpeak('normal')}
                    className="btn-3d inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-b-2 text-sm font-bold cursor-pointer bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#221C17] dark:hover:bg-[#2B231C] border-[#C8B594] dark:border-[#3A3024] text-[#0284C7] dark:text-[#38BDF8]"
                  >
                    <Volume2 className={`w-4 h-4 ${speakingRate === 'normal' ? 'text-[#15803D]' : ''}`} aria-hidden="true" />
                    <span>{speakingRate === 'normal' ? 'Gra...' : 'Wzór'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSpeak('slow')}
                    aria-label="Posłuchaj wzoru wolniej (0,6×)"
                    className="btn-3d inline-flex items-center gap-1 min-h-[40px] px-3.5 py-2 rounded-xl border border-b-2 text-sm font-bold cursor-pointer bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#221C17] dark:hover:bg-[#2B231C] border-[#C8B594] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]"
                  >
                    <span>{speakingRate === 'slow' ? 'Wolno...' : 'Wolniej'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                disabled={!!feedback || !micAvailable}
                onClick={handleToggleSpeakingMic}
                aria-pressed={isRecording}
                className={`btn-3d w-full min-h-[62px] py-4 sm:py-5 px-5 rounded-2xl border border-b-[4px] font-extrabold text-base sm:text-lg inline-flex items-center justify-center gap-2.5 transition-colors ${
                  !micAvailable || feedback
                    ? 'bg-[#E6D9C2] dark:bg-[#221C17] border-[#C8B594] dark:border-[#3A3024] text-[#8E7554] cursor-not-allowed'
                    : isRecording
                    ? 'bg-[#15803D] hover:bg-[#166534] border-[#14532D] text-white cursor-pointer'
                    : isLegendaryMode
                    ? 'bg-[#C2621A] hover:bg-[#A85213] border-[#7C2D12] text-white cursor-pointer'
                    : 'bg-[#0284C7] hover:bg-[#0369A1] border-[#075985] text-white cursor-pointer'
                }`}
              >
                {micAvailable ? (
                  <Mic className={`w-4 h-4 sm:w-5 sm:h-5 ${isRecording ? 'animate-pulse' : ''}`} aria-hidden="true" />
                ) : (
                  <MicOff className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                )}
                <span>
                  {!micAvailable
                    ? 'Mikrofon niedostępny w tej przeglądarce'
                    : isRecording
                    ? 'Słucham... Kliknij, aby zakończyć'
                    : speakingAttempts > 0
                    ? 'Spróbuj ponownie'
                    : 'Naciśnij i mów'}
                </span>
              </button>

              {spokenEvaluation.bestTranscript && (
                <div className="rounded-xl dune-card px-3 py-2 text-xs sm:text-sm flex items-center justify-between gap-2">
                  <span>
                    Usłyszano: <strong>„{spokenEvaluation.bestTranscript}”</strong>
                  </span>
                  <span className="font-extrabold text-[#15803D] dark:text-[#34D399] tabular-nums">
                    {spokenEvaluation.scorePercent}%
                  </span>
                </div>
              )}

              {speakingRetryHint && !feedback && (
                <p className="text-xs font-semibold text-[#C2621A] dark:text-[#F59E0B]">
                  {speakingRetryHint}
                </p>
              )}

              {micError && (
                <p className="text-xs font-semibold text-[#B91C1C] dark:text-[#F87171]">
                  {micError}
                </p>
              )}

              {!feedback && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleSkipSpeaking}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#665847] hover:text-[#1E1810] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pomiń wymowę (bez utraty serca)</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        </div>
      </main>

      {/* Bottom Duolingo-Style Action Bar & Expandable Feedback Drawer */}
      <footer
        className={`sticky bottom-0 z-20 transition-colors ${
          feedback
            ? feedback.isCorrect
              ? 'border-t-2 bg-[#DCFCE7] dark:bg-[#112618] border-[#86EFAC] dark:border-[#166534]'
              : 'border-t-2 bg-[#FEE2E2] dark:bg-[#2B1212] border-[#FCA5A5] dark:border-[#991B1B]'
            : retryPromptState
            ? 'border-t-2 bg-[#FEF3C7] dark:bg-[#2A1E0F] border-[#F59E0B]/55'
            : isLegendaryMode
            ? 'bg-[#E5CCA3]/92 backdrop-blur-sm'
            : 'bg-[#FAF5EA]/92 dark:bg-[#14110E]/92 backdrop-blur-sm'
        }`}
      >
        {feedback ? (
          <div
            data-testid="lesson-feedback-drawer"
            className="max-w-3xl mx-auto px-4 sm:px-6 pt-3.5 pb-4 sm:pb-6 flex flex-col gap-2.5"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {feedback.isCorrect ? (
                <CheckCircle2
                  className="w-6 h-6 shrink-0 mt-0.5 text-[#15803D] dark:text-[#4ADE80]"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="w-6 h-6 shrink-0 mt-0.5 text-[#B91C1C] dark:text-[#F87171]"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={`font-display text-lg sm:text-xl font-black leading-snug ${
                    feedback.isCorrect
                      ? 'text-[#14532D] dark:text-[#86EFAC]'
                      : 'text-[#7F1D1D] dark:text-[#FCA5A5]'
                  }`}
                >
                  {feedback.isCorrect
                    ? feedback.wasCorrected
                      ? 'Poprawiono! Super!'
                      : 'Super!'
                    : 'Nie do końca...'}
                </p>
                {!feedback.isCorrect && (
                  <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#991B1B] dark:text-[#FECACA]">
                    Poprawna odpowiedź: <span className="underline underline-offset-2">{feedback.correctAnswerDisplay}</span>
                  </p>
                )}
                {feedback.isCorrect && feedback.accentHint && (
                  <p className="mt-0.5 text-xs font-bold text-[#B45309] dark:text-[#FBBF24]">
                    {feedback.accentHint}
                  </p>
                )}
              </div>
            </div>

            {showFeedbackExplanation && currentExercise.grammarNote && (
              <div
                data-testid="lesson-explanation-panel"
                className={`rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium leading-relaxed ${
                  feedback.isCorrect
                    ? 'bg-[#F0FDF4] dark:bg-[#0B1C11] border-[#86EFAC] dark:border-[#166534] text-[#14532D] dark:text-[#D1FAE5]'
                    : 'bg-[#FEF2F2] dark:bg-[#1E0B0B] border-[#FCA5A5] dark:border-[#7F1D1D] text-[#7F1D1D] dark:text-[#FECACA]'
                }`}
              >
                {currentExercise.grammarNote}
              </div>
            )}

            <div className="flex flex-col gap-2">
              {currentExercise.grammarNote && (
                <button
                  type="button"
                  data-testid="lesson-explanation-toggle"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setShowFeedbackExplanation((prev) => !prev);
                  }}
                  aria-expanded={showFeedbackExplanation}
                  className={`btn-3d w-full py-3.5 sm:py-4 min-h-[52px] rounded-2xl border-2 border-b-[4px] font-black tracking-wide uppercase text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    feedback.isCorrect
                      ? 'bg-[#F0FDF4] hover:bg-[#DCFCE7] border-[#4ADE80] text-[#15803D] dark:bg-[#163320] dark:hover:bg-[#1C4229] dark:border-[#22C55E]/70 dark:text-[#86EFAC]'
                      : 'bg-[#FEF2F2] hover:bg-[#FEE2E2] border-[#F87171] text-[#B91C1C] dark:bg-[#3A1717] dark:hover:bg-[#491C1C] dark:border-[#EF4444]/70 dark:text-[#FCA5A5]'
                  }`}
                >
                  <span>{showFeedbackExplanation ? 'Ukryj wyjaśnienie' : 'Wyjaśnienie'}</span>
                  {showFeedbackExplanation ? (
                    <ChevronUp className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5" aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="button"
                data-testid="lesson-continue-btn"
                onClick={handleNext}
                className={`btn-3d w-full py-4 sm:py-5 min-h-[64px] rounded-2xl border-2 border-b-[5px] font-black tracking-wide uppercase text-lg sm:text-xl text-white cursor-pointer ${
                  feedback.isCorrect
                    ? 'bg-[#15803D] hover:bg-[#166534] border-[#14532D]'
                    : 'bg-[#B91C1C] hover:bg-[#991B1B] border-[#7F1D1D]'
                }`}
              >
                {(isLegendaryMode && legendaryMistakes >= LEGENDARY_MAX_MISTAKES) ||
                currentIndex + 1 >= exercises.length
                  ? isLegendaryMode
                    ? 'Zobacz wynik wyzwania'
                    : 'Zobacz podsumowanie'
                  : 'Kontynuuj'}
              </button>
            </div>
          </div>
        ) : retryPromptState ? (
          <div
            data-testid="lesson-retry-banner"
            className="max-w-3xl mx-auto px-4 sm:px-6 pt-3.5 pb-4 sm:pb-6 flex flex-col gap-2.5"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <RotateCcw
                className="w-5 h-5 shrink-0 mt-0.5 text-[#B45309] dark:text-[#FBBF24]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-black text-[#78350F] dark:text-[#FDE68A]">
                  Jedna szansa poprawy w tym etapie!
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#92400E] dark:text-[#FCD34D]">
                  {hasUnchangedWrongRetry || !canCheck
                    ? 'Wybierz inną odpowiedź powyżej, a potem sprawdź ponownie.'
                    : 'Odpowiedź zmieniona — kliknij „Sprawdź ponownie”.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="lesson-check-btn"
              disabled={!canCheck}
              onClick={handleCheck}
              className={`btn-3d w-full py-4 sm:py-5 min-h-[64px] rounded-2xl border-2 border-b-[5px] font-black tracking-wide uppercase text-lg sm:text-xl ${
                canCheck
                  ? 'bg-[#C2621A] hover:bg-[#A85213] border-[#7C2D12] text-white cursor-pointer'
                  : 'bg-[#E5D8C1] dark:bg-[#241E18] border-[#D4C4A8] dark:border-[#342B21] text-[#9A8B74] cursor-not-allowed'
              }`}
            >
              Sprawdź ponownie
            </button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-2 pb-4 sm:pb-6">
            {currentExercise.type === 'match-pairs' ? (
              <div className="w-full py-3 rounded-2xl border-2 border-b-[4px] bg-[#EFE1C6] dark:bg-[#221C17] border-[#C8B594] dark:border-[#3A3024] text-center text-sm font-black uppercase tracking-wide text-[#665847] dark:text-[#A89B87] tabular-nums">
                Połącz pary: {matchedPairIds.length}/{currentExercise.pairs.length}
              </div>
            ) : (
              <button
                type="button"
                data-testid="lesson-check-btn"
                disabled={!canCheck}
                onClick={handleCheck}
                className={`btn-3d w-full py-4 sm:py-5 min-h-[64px] rounded-2xl border-2 border-b-[5px] font-black tracking-wide uppercase text-lg sm:text-xl transition-colors ${
                  canCheck
                    ? isLegendaryMode
                      ? 'bg-[#C2621A] hover:bg-[#A85213] border-[#7C2D12] text-white cursor-pointer'
                      : 'bg-[#15803D] hover:bg-[#166534] border-[#14532D] text-white cursor-pointer'
                    : isLegendaryMode
                    ? 'bg-[#E7D3B0] border-[#D9B98C] text-[#9A7B52] cursor-not-allowed'
                    : 'bg-[#E5D8C1] dark:bg-[#241E18] border-[#D4C4A8] dark:border-[#342B21] text-[#9A8B74] cursor-not-allowed'
                }`}
              >
                Sprawdź
              </button>
            )}
          </div>
        )}
      </footer>

      {/* Exit Confirmation Modal */}
      {confirmExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-confirm-title"
        >
          <div
            className={`w-full max-w-sm rounded-2xl p-6 text-center ${
              isLegendaryMode
                ? 'bg-[#FBF3E2] border-[1.5px] border-[#C2621A] text-[#2A190B]'
                : 'dune-card'
            }`}
          >
            <h2
              id="exit-confirm-title"
              className={`font-display text-xl font-black ${
                isLegendaryMode ? 'text-[#2A190B]' : 'text-[#1E1810] dark:text-[#F4ECE0]'
              }`}
            >
              {isLegendaryMode ? 'Przerwać wyzwanie?' : 'Zakończyć lekcję?'}
            </h2>
            <p
              className={`mt-2 text-sm font-medium ${
                isLegendaryMode ? 'text-[#784A24]' : 'text-[#665847] dark:text-[#A89B87]'
              }`}
            >
              Jeśli wyjdziesz teraz, postęp z tej sesji nie zostanie zapisany.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setConfirmExit(false);
                }}
                className={`btn-3d w-full py-3 rounded-xl border border-b-[3px] font-extrabold text-sm cursor-pointer text-white ${
                  isLegendaryMode
                    ? 'bg-[#C2621A] hover:bg-[#A85213] border-[#7C2D12]'
                    : 'bg-[#15803D] hover:bg-[#166534] border-[#14532D]'
                }`}
              >
                {isLegendaryMode ? 'Wróć do wyzwania' : 'Zostań w lekcji'}
              </button>
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  stopActiveRecognition();
                  onExit();
                }}
                className="btn-3d w-full py-2.5 rounded-xl border border-[#C8B594] dark:border-[#3A3024] border-b-[3px] bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#221C17] dark:hover:bg-[#2B231C] text-[#B91C1C] dark:text-[#F87171] font-bold text-sm cursor-pointer"
              >
                Wyjdź na ścieżkę
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
