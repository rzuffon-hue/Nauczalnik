import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  Dumbbell,
  Gamepad2,
  Headphones,
  Layers,
  Mic,
  RotateCcw,
  Sparkles,
  Timer,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { CourseModule, Exercise } from '../types/course';
import { buildMatchPairsForModule } from '../utils/courseLogic';
import { speakItalian } from '../utils/speech';
import {
  playCelebrationSound,
  playClickSound,
  playMatchPairSound,
  playWrongSound,
} from '../utils/soundEffects';
import { ConfettiBurst } from './ConfettiBurst';

interface PracticeHubModalProps {
  isOpen: boolean;
  variant?: 'modal' | 'page';
  initialTab?: 'guidebook' | 'timed' | 'match' | 'listening' | 'speaking' | 'mistakes';
  activeModule: CourseModule;
  mistakeExercises: Exercise[];
  dueVocabCount: number;
  soundEnabled: boolean;
  onStartTimedChallenge: () => void;
  onStartMicroDrill?: () => void;
  onOpenMiniGames?: (game?: 'wordsearch' | 'crossword' | 'wordle' | 'blitz' | 'articles') => void;
  onStartMistakeReview: () => void;
  onStartListeningPractice: () => void;
  onStartSpeakingPractice: () => void;
  onAwardPracticeXp: (xp: number) => void;
  onOpenGrammarGuide: () => void;
  onOpenVocabModal: (tab?: 'list' | 'flashcards') => void;
  onClose: () => void;
}

export const PracticeHubModal: React.FC<PracticeHubModalProps> = ({
  isOpen,
  variant = 'modal',
  initialTab = 'guidebook',
  activeModule,
  mistakeExercises,
  dueVocabCount,
  soundEnabled,
  onStartTimedChallenge,
  onStartMicroDrill,
  onOpenMiniGames,
  onStartMistakeReview,
  onStartListeningPractice,
  onStartSpeakingPractice,
  onAwardPracticeXp,
  onOpenGrammarGuide,
  onOpenVocabModal,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<
    'guidebook' | 'timed' | 'match' | 'listening' | 'speaking' | 'mistakes'
  >(initialTab);
  const [selectedItId, setSelectedItId] = useState<string | null>(null);
  const [selectedPlId, setSelectedPlId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [matchRewarded, setMatchRewarded] = useState(false);
  const [audioMsg, setAudioMsg] = useState<string | null>(null);

  const pairs = useMemo(
    () => buildMatchPairsForModule(activeModule.vocabList, 5),
    [activeModule]
  );

  // Deterministic order for right column (different from left column)
  const shuffledPlPairs = useMemo(() => {
    const arr = [...pairs];
    if (arr.length > 2) {
      return [arr[2], arr[0], arr[4] ?? arr[1], arr[1], arr[3]].filter(Boolean);
    }
    return arr.reverse();
  }, [pairs]);

  const allPairsMatched =
    isOpen && activeTab === 'match' && pairs.length > 0 && matchedIds.length === pairs.length;

  useEffect(() => {
    if (allPairsMatched) {
      playCelebrationSound(soundEnabled);
    }
  }, [allPairsMatched, soundEnabled]);

  if (!isOpen) return null;

  const handleSelectPair = (side: 'it' | 'pl', id: string) => {
    if (matchedIds.includes(id)) return;
    setWrongFlash(false);

    const nextIt = side === 'it' ? id : selectedItId;
    const nextPl = side === 'pl' ? id : selectedPlId;

    if (side === 'it') setSelectedItId(id);
    if (side === 'pl') setSelectedPlId(id);

    if (nextIt && nextPl) {
      if (nextIt === nextPl) {
        const updated = [...matchedIds, nextIt];
        if (updated.length < pairs.length) {
          playMatchPairSound(soundEnabled, updated.length - 1);
        }
        setMatchedIds(updated);
        setSelectedItId(null);
        setSelectedPlId(null);
        if (updated.length === pairs.length && !matchRewarded) {
          setMatchRewarded(true);
          onAwardPracticeXp(10);
        }
      } else {
        playWrongSound(soundEnabled);
        setWrongFlash(true);
        window.setTimeout(() => {
          setSelectedItId(null);
          setSelectedPlId(null);
          setWrongFlash(false);
        }, 450);
      }
    } else {
      playClickSound(soundEnabled);
    }
  };

  const handleResetMatch = () => {
    playClickSound(soundEnabled);
    setMatchedIds([]);
    setSelectedItId(null);
    setSelectedPlId(null);
    setWrongFlash(false);
    setMatchRewarded(false);
  };

  const handlePlayPhrase = (phrase: string) => {
    setAudioMsg(null);
    const res = speakItalian(phrase);
    if (!res.supported) {
      setAudioMsg(res.message ?? 'Audio it-IT niedostępne w tej przeglądarce.');
    }
  };

  const isPage = variant === 'page';

  const cardBody = (
    <div
      className={
        isPage
          ? 'w-full rounded-3xl dune-card p-5 sm:p-6'
          : 'animate-dune-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-tl-3xl rounded-tr-xl rounded-br-3xl rounded-bl-xl dune-card p-6'
      }
    >
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFCFAE] dark:border-[#3A3024]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#0284C7]/14 dark:bg-[#0284C7]/25 border border-[#0284C7]/35 flex items-center justify-center text-[#0284C7] dark:text-[#38BDF8] shrink-0">
            <Dumbbell className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1
              id="practice-hub-title"
              className="font-display text-xl sm:text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]"
            >
              Centrum ćwiczeń i Przewodnik
            </h1>
            <p className="text-sm text-[#5C4934] dark:text-[#C8B594]">
              Moduł {activeModule.number} · {activeModule.cefr} · {activeModule.title}
            </p>
          </div>
        </div>

        {!isPage && (
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onClose();
            }}
            aria-label="Zamknij centrum ćwiczeń"
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

        {/* Segmented Control Tabs */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-[#EFE4D0] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024]">
          {(
            [
              ['guidebook', 'Przewodnik'],
              ['timed', 'Sprint 60s'],
              ['match', 'Pary (+10 XP)'],
              ['listening', 'Słuchanie (+15 XP)'],
              ['speaking', 'Mówienie (+15 XP)'],
              ['mistakes', `Błędy (${mistakeExercises.length})`],
            ] as const
          ).map(([tabKey, label]) => {
            const hasTabDot =
              (tabKey === 'mistakes' && mistakeExercises.length > 0) ||
              (tabKey === 'guidebook' && dueVocabCount > 0 && activeTab !== 'guidebook');
            return (
              <button
                key={tabKey}
                type="button"
                data-testid={`practice-tab-${tabKey}`}
                onClick={() => {
                  playClickSound(soundEnabled);
                  setActiveTab(tabKey);
                }}
                aria-pressed={activeTab === tabKey}
                className={`relative min-w-0 py-2 px-2 rounded-lg text-[11px] sm:text-xs font-extrabold transition-colors leading-tight text-center tabular-nums cursor-pointer ${
                  activeTab === tabKey
                    ? 'bg-[#C2621A] text-[#FAF5EA]'
                    : hasTabDot
                    ? 'text-[#BE123C] dark:text-[#FB7185] bg-[#FFE4E6]/55 dark:bg-[#3B151E]/60 hover:bg-[#FFE4E6]'
                    : 'text-[#5C4934] dark:text-[#C8B594] hover:text-[#1E1810] dark:hover:text-[#F4ECE0]'
                }`}
              >
                {label}
                {hasTabDot && (
                  <span
                    data-testid={`practice-tab-dot-${tabKey}`}
                    className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5"
                    aria-label={
                      tabKey === 'mistakes'
                        ? 'Masz błędy do poprawy'
                        : 'Masz fiszki do powtórki'
                    }
                  >
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E11D48] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E11D48] border border-white dark:border-[#14110E]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB: GUIDEBOOK VOCAB & PHRASES */}
        {activeTab === 'guidebook' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#5C4934] dark:text-[#C8B594]">
                Kluczowe wyrażenia i słówka z aktywnego modułu:
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="practice-srs-btn"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    onOpenVocabModal(dueVocabCount > 0 ? 'flashcards' : 'list');
                  }}
                  className={`relative inline-flex items-center gap-1.5 text-xs font-bold hover:underline whitespace-nowrap cursor-pointer tabular-nums ${
                    dueVocabCount > 0
                      ? 'px-2.5 py-1 rounded-full bg-[#FFE4E6] dark:bg-[#3B151E] text-[#BE123C] dark:text-[#FDA4AF]'
                      : 'text-[#0284C7] dark:text-[#38BDF8]'
                  }`}
                >
                  {dueVocabCount > 0 && (
                    <span
                      data-testid="practice-srs-dot"
                      className="relative flex h-2 w-2 shrink-0"
                      aria-hidden="true"
                    >
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E11D48] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E11D48]" />
                    </span>
                  )}
                  <Layers className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {dueVocabCount > 0
                      ? `Fiszki SRS (${dueVocabCount})`
                      : 'Słownik poznanych słów'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenGrammarGuide();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] dark:text-[#34D399] hover:underline whitespace-nowrap cursor-pointer"
                >
                  <BookMarked className="w-4 h-4" aria-hidden="true" />
                  <span>Pełna gramatyka</span>
                </button>
              </div>
            </div>

            {audioMsg && (
              <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
                {audioMsg}
              </p>
            )}

            <ul className="divide-y divide-[#DFCFAE] dark:divide-[#3A3024] rounded-2xl border border-[#C8B594] dark:border-[#3A3024] overflow-hidden">
              {activeModule.vocabList.map((item, idx) => (
                <li
                  key={idx}
                  className="px-4 py-3 bg-[#F4ECDC]/70 dark:bg-[#201A15] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-black text-[#1E1810] dark:text-[#F4ECE0]">
                      {item.it}
                    </p>
                    <p className="text-xs text-[#5C4934] dark:text-[#C8B594] mt-0.5">
                      {item.pl}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePlayPhrase(item.it)}
                    aria-label={`Odsłuchaj wymowę: ${item.it}`}
                    className="w-9 h-9 rounded-xl bg-[#FAF5EA] dark:bg-[#171310] border border-[#BBA47E] dark:border-[#3A3024] inline-flex items-center justify-center text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#E0F2FE] dark:hover:bg-[#2C241C] shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* TAB: TIMED CHALLENGE (SPRINT 60s + KARTA DNIA 30s) */}
        {activeTab === 'timed' && (
          <div className="mt-5 space-y-3.5">
            <div className="rounded-tl-2xl rounded-tr-md rounded-br-2xl rounded-bl-md bg-gradient-to-br from-[#F4ECDC] to-[#EBD8BA] dark:from-[#261D15] dark:to-[#1B140E] duo:from-[#FFFFFF] duo:to-[#F7F7F7] winter:from-[#F0F9FF] winter:to-[#D6ECFC] border border-[#C2621A]/60 duo:border-[#58CC02] winter:border-[#7DD3FC] p-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#C2621A] text-white flex items-center justify-center shadow-sm">
                <Timer className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="mt-3 font-display text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                Wyzwanie na czas: Sprint 60s
              </h3>
              <p className="mt-1.5 text-sm text-[#5C4934] dark:text-[#D1C1AA] max-w-md mx-auto leading-relaxed">
                Przetłumacz jak najwięcej włoskich zwrotów z Modułu {activeModule.number} w 60 sekund. Seria 3 trafień z rzędu daje bonusowe +2 sekundy i więcej XP!
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    onClose();
                    onStartTimedChallenge();
                  }}
                  className="btn-3d px-6 py-3 rounded-xl bg-[#C2621A] hover:bg-[#A85314] border border-[#7C3A0D] border-b-4 text-white font-extrabold text-sm cursor-pointer"
                >
                  Rozpocznij Sprint 60s
                </button>
                {onStartMicroDrill && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      onClose();
                      onStartMicroDrill();
                    }}
                    className="btn-3d inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-white font-extrabold text-sm cursor-pointer"
                  >
                    <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>Karta Dnia · 30s</span>
                  </button>
                )}
                {onOpenMiniGames && (
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      onOpenMiniGames();
                    }}
                    className="btn-3d inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#9A481B] hover:bg-[#7C2D12] border border-[#431407] border-b-4 text-[#FAF5EA] font-extrabold text-sm cursor-pointer"
                  >
                    <Gamepad2 className="w-4 h-4" aria-hidden="true" />
                    <span>Wszystkie 5 Mini-gier Słowne</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: MATCH PAIRS MINI-GAME */}
        {activeTab === 'match' && (
          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-[#5C4934] dark:text-[#C8B594]">
                Połącz włoskie zwroty z polskim tłumaczeniem ({matchedIds.length}/{pairs.length}).
              </p>
              <button
                type="button"
                onClick={handleResetMatch}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#665847] hover:text-[#1E1810] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Zagraj ponownie</span>
              </button>
            </div>

            {matchedIds.length === pairs.length ? (
              <div className="mt-6 rounded-2xl bg-[#EAF3E5] dark:bg-[#142419] border border-[#15803D]/50 p-6 text-center">
                <Sparkles className="w-9 h-9 mx-auto text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                <h3 className="mt-2 font-display text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                  Wszystkie pary dopasowane!
                </h3>
                <p className="mt-1 text-sm text-[#166534] dark:text-[#A7F3D0]">
                  Zdobywasz +10 XP za szybkie ćwiczenie słownictwa.
                </p>
                <button
                  type="button"
                  onClick={handleResetMatch}
                  className="btn-3d mt-4 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-white font-bold text-sm cursor-pointer"
                >
                  Zagraj jeszcze raz
                </button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="space-y-2.5">
                  {pairs.map((p) => {
                    const isMatched = matchedIds.includes(p.id);
                    const isSelected = selectedItId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={isMatched}
                        onClick={() => handleSelectPair('it', p.id)}
                        className={`btn-3d w-full p-3 rounded-xl border border-b-4 text-left text-xs sm:text-sm font-bold transition-colors ${
                          isMatched
                            ? 'bg-[#EAF3E5] dark:bg-[#142419] border-[#15803D]/50 text-[#15803D] dark:text-[#6EE7B7] opacity-60 cursor-default'
                            : isSelected && wrongFlash
                            ? 'bg-[#FCEAEA] dark:bg-[#2A1313] border-[#B91C1C] text-[#7F1D1D] dark:text-[#FCA5A5]'
                            : isSelected
                            ? 'bg-[#E0F2FE] dark:bg-[#0C4A6E]/55 border-[#0284C7] dark:border-[#38BDF8] text-[#0C4A6E] dark:text-[#E0F2FE] cursor-pointer'
                            : 'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#1D1813] dark:hover:bg-[#262019] border-[#C8B594] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer'
                        }`}
                      >
                        {p.it}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5">
                  {shuffledPlPairs.map((p) => {
                    const isMatched = matchedIds.includes(p.id);
                    const isSelected = selectedPlId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        disabled={isMatched}
                        onClick={() => handleSelectPair('pl', p.id)}
                        className={`btn-3d w-full p-3 rounded-xl border border-b-4 text-left text-xs sm:text-sm font-bold transition-colors ${
                          isMatched
                            ? 'bg-[#EAF3E5] dark:bg-[#142419] border-[#15803D]/50 text-[#15803D] dark:text-[#6EE7B7] opacity-60 cursor-default'
                            : isSelected && wrongFlash
                            ? 'bg-[#FCEAEA] dark:bg-[#2A1313] border-[#B91C1C] text-[#7F1D1D] dark:text-[#FCA5A5]'
                            : isSelected
                            ? 'bg-[#E0F2FE] dark:bg-[#0C4A6E]/55 border-[#0284C7] dark:border-[#38BDF8] text-[#0C4A6E] dark:text-[#E0F2FE] cursor-pointer'
                            : 'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#1D1813] dark:hover:bg-[#262019] border-[#C8B594] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer'
                        }`}
                      >
                        {p.pl}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: LISTENING TRAINING */}
        {activeTab === 'listening' && (
          <div className="mt-5">
            <div className="rounded-2xl bg-[#E0F2FE]/55 dark:bg-[#0C4A6E]/25 border border-[#0284C7]/45 p-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0284C7] text-white flex items-center justify-center shadow-sm">
                <Headphones className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="mt-3 font-display text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                Trening rozumienia ze słuchu
              </h3>
              <p className="mt-1.5 text-sm text-[#5C4934] dark:text-[#D1C1AA] max-w-md mx-auto leading-relaxed">
                Odsłuchuj włoskie słowa i zdania z Modułu {activeModule.number} w normalnym oraz wolnym tempie, a następnie wybieraj lub układaj usłyszane zwroty.
              </p>
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onClose();
                  onStartListeningPractice();
                }}
                className="btn-3d mt-5 px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] border border-[#075985] border-b-4 text-white font-extrabold text-sm cursor-pointer"
              >
                Rozpocznij trening słuchu (+15 XP)
              </button>
            </div>
          </div>
        )}

        {/* TAB: SPEAKING TRAINING */}
        {activeTab === 'speaking' && (
          <div className="mt-5">
            <div className="rounded-2xl bg-[#EAF3E5] dark:bg-[#142419] border border-[#15803D]/45 p-6 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#15803D] text-white flex items-center justify-center shadow-sm">
                <Mic className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="mt-3 font-display text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                Trening wymowy do mikrofonu
              </h3>
              <p className="mt-1.5 text-sm text-[#5C4934] dark:text-[#D1C1AA] max-w-md mx-auto leading-relaxed">
                Powtarzaj głośno włoskie zwroty z Modułu {activeModule.number}, obserwuj podświetlane słowa w czasie rzeczywistym i szlifuj akcent it-IT.
              </p>
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onClose();
                  onStartSpeakingPractice();
                }}
                className="btn-3d mt-5 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-white font-extrabold text-sm cursor-pointer"
              >
                Rozpocznij trening wymowy (+15 XP)
              </button>
            </div>
          </div>
        )}

        {/* TAB: MISTAKES REVIEW */}
        {activeTab === 'mistakes' && (
          <div className="mt-5">
            {mistakeExercises.length === 0 ? (
              <div className="rounded-2xl bg-[#F4ECDC] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024] p-6 text-center">
                <CheckCircle2 className="w-10 h-10 mx-auto text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
                  Brak zaległych błędów!
                </h3>
                <p className="mt-1 text-sm text-[#5C4934] dark:text-[#C8B594]">
                  Gdy popełnisz błąd podczas lekcji, zadanie pojawi się tutaj automatycznie, abyś mógł je przećwiczyć.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FCEAEA]/75 dark:bg-[#2A1313] border border-[#B91C1C]/45 p-6 text-center">
                <p className="font-display text-xl font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                  Masz {mistakeExercises.length}{' '}
                  {mistakeExercises.length === 1 ? 'zadanie' : 'zadań'} do poprawy
                </p>
                <p className="mt-1.5 text-sm text-[#5C4934] dark:text-[#D1C1AA]">
                  Uruchom szybką sesję powtórkową, aby utrwalić trudniejsze zwroty i zdobyć dodatkowe XP.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    onClose();
                    onStartMistakeReview();
                  }}
                  className="btn-3d mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] border border-[#7F1D1D] border-b-4 text-white font-extrabold text-sm cursor-pointer"
                >
                  <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
                  </span>
                  <span>Rozpocznij powtórkę błędów (+15 XP)</span>
                </button>
              </div>
            )}
          </div>
        )}
    </div>
  );

  if (isPage) {
    return (
      <div className="max-w-3xl mx-auto space-y-4" data-testid="practice-page">
        <ConfettiBurst active={allPairsMatched} />
        <button
          type="button"
          onClick={() => {
            playClickSound(soundEnabled);
            onClose();
          }}
          className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#241D17] dark:hover:bg-[#2D251E] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Wróć na ścieżkę</span>
        </button>
        {cardBody}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
      role="dialog"
      aria-modal="true"
      aria-labelledby="practice-hub-title"
    >
      <ConfettiBurst active={allPairsMatched} />
      {cardBody}
    </div>
  );
};
