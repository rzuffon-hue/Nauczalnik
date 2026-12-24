import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  CourseModule,
  LearnedVocabItem,
  SrsRating,
  UserProgress,
} from '../types/course';
import {
  buildSrsReviewQueue,
  extractLearnedVocabulary,
  formatDueRemainingPl,
  formatNextIntervalPl,
  getVocabReviewStatus,
  VocabReviewStatus,
} from '../utils/courseLogic';
import { speakItalian } from '../utils/speech';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
} from '../utils/soundEffects';
import { ConfettiBurst } from './ConfettiBurst';

interface VocabSrsModalProps {
  isOpen: boolean;
  variant?: 'modal' | 'page';
  initialTab?: 'list' | 'flashcards';
  modules: CourseModule[];
  progress: UserProgress;
  onRateWord: (wordKey: string, rating: SrsRating) => void;
  onAwardXp: (xp: number) => void;
  onClose: () => void;
}

type FilterMode = 'all' | 'due' | 'new' | 'mastered';

const STATUS_META: Record<
  VocabReviewStatus,
  { label: string; textClass: string }
> = {
  due: {
    label: 'Do powtórki',
    textClass: 'text-amber-700 dark:text-amber-400',
  },
  new: {
    label: 'Nowe',
    textClass: 'text-sky-700 dark:text-sky-400',
  },
  mastered: {
    label: 'Utrwalone',
    textClass: 'text-emerald-700 dark:text-emerald-400',
  },
};

export const VocabSrsModal: React.FC<VocabSrsModalProps> = ({
  isOpen,
  variant = 'modal',
  initialTab = 'list',
  modules,
  progress,
  onRateWord,
  onAwardXp,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'list' | 'flashcards'>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterMode>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [audioMsg, setAudioMsg] = useState<string | null>(null);

  // Flashcard session state
  const [deck, setDeck] = useState<LearnedVocabItem[]>([]);
  const [deckIndex, setDeckIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isExtraDrill, setIsExtraDrill] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionStats, setSessionStats] = useState<{
    hard: number;
    good: number;
    easy: number;
  }>({ hard: 0, good: 0, easy: 0 });

  const learnedItems = useMemo(
    () => extractLearnedVocabulary(modules, progress.completedNodeIds),
    [modules, progress.completedNodeIds]
  );

  const nowMs = Date.now();

  const counts = useMemo(() => {
    let due = 0;
    let fresh = 0;
    let mastered = 0;
    for (const item of learnedItems) {
      const st = getVocabReviewStatus(item.key, progress.vocabSrs, nowMs);
      if (st === 'due') due += 1;
      else if (st === 'new') fresh += 1;
      else mastered += 1;
    }
    return {
      total: learnedItems.length,
      due,
      fresh,
      mastered,
      readyToReview: due + fresh,
    };
  }, [learnedItems, progress.vocabSrs, nowMs]);

  const startFlashcardSession = (extra: boolean = false) => {
    const queue = buildSrsReviewQueue(
      learnedItems,
      progress.vocabSrs,
      Date.now(),
      10,
      extra
    );
    setDeck(queue);
    setDeckIndex(0);
    setIsFlipped(false);
    setIsExtraDrill(extra);
    setSessionDone(false);
    setSessionStats({ hard: 0, good: 0, easy: 0 });
  };

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setAudioMsg(null);
    if (initialTab === 'flashcards') {
      const queue = buildSrsReviewQueue(
        learnedItems,
        progress.vocabSrs,
        Date.now(),
        10,
        false
      );
      if (queue.length === 0 && learnedItems.length > 0) {
        startFlashcardSession(true);
      } else {
        startFlashcardSession(false);
      }
    }
  }, [isOpen, initialTab]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return learnedItems.filter((item) => {
      if (moduleFilter !== 'all' && item.moduleId !== moduleFilter) return false;
      const st = getVocabReviewStatus(item.key, progress.vocabSrs, nowMs);
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return (
        item.it.toLowerCase().includes(q) ||
        item.pl.toLowerCase().includes(q) ||
        item.grammarTopic.toLowerCase().includes(q)
      );
    });
  }, [learnedItems, moduleFilter, statusFilter, searchQuery, progress.vocabSrs, nowMs]);

  const availableModuleNumbers = useMemo(() => {
    const seen = new Map<string, number>();
    for (const item of learnedItems) {
      if (!seen.has(item.moduleId)) {
        seen.set(item.moduleId, item.moduleNumber);
      }
    }
    return Array.from(seen.entries());
  }, [learnedItems]);

  const currentCard = deck[deckIndex] ?? null;

  const handlePlayWord = (text: string, mode: 'normal' | 'slow' = 'normal') => {
    setAudioMsg(null);
    const res = speakItalian(text, undefined, {
      rate: mode === 'slow' ? 0.62 : 0.92,
    });
    if (!res.supported) {
      setAudioMsg(res.message ?? 'Synteza mowy it-IT niedostępna w tej przeglądarce.');
    }
  };

  const handleRateCurrentCard = (rating: SrsRating) => {
    if (!currentCard || sessionDone) return;
    onRateWord(currentCard.key, rating);

    const nextStats = {
      hard: sessionStats.hard + (rating === 'hard' ? 1 : 0),
      good: sessionStats.good + (rating === 'good' ? 1 : 0),
      easy: sessionStats.easy + (rating === 'easy' ? 1 : 0),
    };
    setSessionStats(nextStats);

    if (deckIndex + 1 >= deck.length) {
      playCelebrationSound(progress.soundEnabled);
      setSessionDone(true);
      onAwardXp(15);
    } else {
      if (rating === 'hard') {
        playClickSound(progress.soundEnabled);
      } else {
        playCorrectSound(progress.soundEnabled, 1);
      }
      setDeckIndex((idx) => idx + 1);
      setIsFlipped(false);
    }
  };

  useEffect(() => {
    if (!isOpen || activeTab !== 'flashcards' || sessionDone || !currentCard) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if (!isFlipped) {
          e.preventDefault();
          playClickSound(progress.soundEnabled);
          setIsFlipped(true);
        }
      } else if (isFlipped) {
        if (e.key === '1') {
          e.preventDefault();
          handleRateCurrentCard('hard');
        } else if (e.key === '2') {
          e.preventDefault();
          handleRateCurrentCard('good');
        } else if (e.key === '3') {
          e.preventDefault();
          handleRateCurrentCard('easy');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const currentPrevState = currentCard ? progress.vocabSrs[currentCard.key] : undefined;

  const isPage = variant === 'page';

  const cardBody = (
    <div
      className={
        isPage
          ? 'w-full rounded-3xl dune-card p-5 sm:p-6'
          : 'animate-dune-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-tl-3xl rounded-tr-xl rounded-br-3xl rounded-bl-xl dune-card p-5 sm:p-6'
      }
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFCFAE] dark:border-[#3A3024]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#C2621A]/14 dark:bg-[#C2621A]/25 border border-[#C2621A]/35 flex items-center justify-center text-[#C2621A] dark:text-[#F59E0B] shrink-0">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1
              id="vocab-srs-modal-title"
              className="font-display text-xl sm:text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0] text-balance"
            >
              Słownik poznanych słów
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-[#5C4934] dark:text-[#C8B594] tabular-nums">
              Poznane: <strong className="text-[#1E1810] dark:text-[#F4ECE0]">{counts.total}</strong>
              <span aria-hidden="true"> · </span>
              Do powtórki: <strong className="text-[#C2621A] dark:text-[#F59E0B]">{counts.readyToReview}</strong>
              <span aria-hidden="true"> · </span>
              Utrwalone: <strong className="text-[#15803D] dark:text-[#34D399]">{counts.mastered}</strong>
            </p>
          </div>
        </div>

        {!isPage && (
          <button
            type="button"
            onClick={() => {
              playClickSound(progress.soundEnabled);
              onClose();
            }}
            aria-label="Zamknij słownik"
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

        {/* Mode Segmented Control */}
        <div className="mt-4 flex items-center gap-1 p-1 rounded-xl bg-[#EFE4D0] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024]">
          <button
            type="button"
            onClick={() => {
              playClickSound(progress.soundEnabled);
              setActiveTab('list');
            }}
            aria-pressed={activeTab === 'list'}
            className={`flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'list'
                ? 'bg-[#C2621A] text-[#FAF5EA]'
                : 'text-[#5C4934] dark:text-[#C8B594] hover:text-[#1E1810] dark:hover:text-[#F4ECE0]'
            }`}
          >
            Lista słów ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound(progress.soundEnabled);
              setActiveTab('flashcards');
              if (deck.length === 0 || sessionDone) {
                startFlashcardSession(counts.readyToReview === 0 && counts.total > 0);
              }
            }}
            aria-pressed={activeTab === 'flashcards'}
            className={`flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'flashcards'
                ? 'bg-[#C2621A] text-[#FAF5EA]'
                : 'text-[#5C4934] dark:text-[#C8B594] hover:text-[#1E1810] dark:hover:text-[#F4ECE0]'
            }`}
          >
            Fiszki SRS (+15 XP)
          </button>
        </div>

        {audioMsg && (
          <p className="mt-3 text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">
            {audioMsg}
          </p>
        )}

        {/* EMPTY STATE WHEN NO LESSONS COMPLETED YET */}
        {counts.total === 0 ? (
          <div className="mt-6 rounded-2xl bg-[#F4ECDC] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024] p-6 sm:p-8 text-center">
            <BookOpen className="w-10 h-10 mx-auto text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
            <h3 className="mt-3 font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
              Twój słownik czeka na pierwsze słowa
            </h3>
            <p className="mt-1.5 text-sm text-[#5C4934] dark:text-[#C8B594] max-w-md mx-auto leading-relaxed">
              Każde ukończone ćwiczenie i historia automatycznie dopisuje poznane włoskie słowa do Twojego słownika oraz planuje ich powtórki metodą SRS.
            </p>
            <button
              type="button"
              onClick={() => {
                playClickSound(progress.soundEnabled);
                onClose();
              }}
              className="btn-3d mt-5 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-white font-extrabold text-sm cursor-pointer"
            >
              Przejdź do ścieżki nauki
            </button>
          </div>
        ) : activeTab === 'list' ? (
          /* TAB 1: LEARNED VOCABULARY LIST */
          <div className="mt-5 space-y-4">
            {/* Search & Module Filter */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#8E7554] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Szukaj po włosku lub polsku..."
                  aria-label="Szukaj poznanych słów"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F4ECDC] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024] text-sm text-[#1E1810] dark:text-[#F4ECE0] placeholder:text-[#8E7554] focus:outline-none focus:border-[#C2621A]"
                />
              </div>

              {availableModuleNumbers.length > 1 && (
                <select
                  value={moduleFilter}
                  onChange={(e) => setModuleFilter(e.target.value)}
                  aria-label="Filtruj według modułu"
                  className="px-3 py-2.5 rounded-xl bg-[#F4ECDC] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024] text-sm font-semibold text-[#1E1810] dark:text-[#F4ECE0] focus:outline-none focus:border-[#C2621A] cursor-pointer"
                >
                  <option value="all">Wszystkie moduły</option>
                  {availableModuleNumbers.map(([modId, modNum]) => (
                    <option key={modId} value={modId}>
                      Moduł {modNum}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Status Filter Buttons & Quick SRS Launch */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EFE4D0] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024]">
                {(
                  [
                    ['all', `Wszystkie (${counts.total})`],
                    ['due', `Do powtórki (${counts.due})`],
                    ['new', `Nowe (${counts.fresh})`],
                    ['mastered', `Utrwalone (${counts.mastered})`],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      playClickSound(progress.soundEnabled);
                      setStatusFilter(mode);
                    }}
                    aria-pressed={statusFilter === mode}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                      statusFilter === mode
                        ? 'bg-[#C2621A] text-[#FAF5EA]'
                        : 'text-[#5C4934] dark:text-[#C8B594] hover:text-[#1E1810] dark:hover:text-[#F4ECE0]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  playClickSound(progress.soundEnabled);
                  setActiveTab('flashcards');
                  startFlashcardSession(counts.readyToReview === 0);
                }}
                className="btn-3d px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-3 text-xs font-extrabold text-white whitespace-nowrap cursor-pointer"
              >
                {counts.readyToReview > 0
                  ? `Powtórz fiszki (${Math.min(10, counts.readyToReview)})`
                  : 'Ćwicz fiszki ponownie'}
              </button>
            </div>

            {/* Dictionary Rows */}
            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-[#C8B594] dark:border-[#3A3024] p-6 text-center text-sm text-[#5C4934] dark:text-[#A89B87]">
                Brak słówek pasujących do wybranego filtra.
              </div>
            ) : (
              <ul className="divide-y divide-[#DFCFAE] dark:divide-[#3A3024] rounded-2xl border border-[#C8B594] dark:border-[#3A3024] overflow-hidden">
                {filteredItems.map((item) => {
                  const status = getVocabReviewStatus(item.key, progress.vocabSrs, nowMs);
                  const srsEntry = progress.vocabSrs[item.key];
                  const meta = STATUS_META[status];
                  return (
                    <li
                      key={item.key}
                      className="px-4 py-3.5 bg-[#FAF5EA] dark:bg-[#171310] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
                            {item.it}
                          </span>
                          {item.phonetic && (
                            <span className="text-xs text-[#665847] dark:text-[#A89B87]">
                              [{item.phonetic}]
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#3D3124] dark:text-[#D1C1AA] mt-0.5">
                          {item.pl}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#665847] dark:text-[#A89B87]">
                          <span className={`inline-flex items-center gap-1 font-bold ${meta.textClass}`}>
                            {status === 'mastered' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {meta.label}
                              {status === 'mastered' && srsEntry
                                ? ` (${formatDueRemainingPl(srsEntry, nowMs)})`
                                : ''}
                            </span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Moduł {item.moduleNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate max-w-[200px]">{item.nodeTitle}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePlayWord(item.it)}
                        aria-label={`Odsłuchaj wymowę: ${item.it}`}
                        className="w-10 h-10 rounded-xl bg-[#EFE6D5] dark:bg-[#221C17] border border-[#BBA47E] dark:border-[#3A3024] inline-flex items-center justify-center text-[#0284C7] dark:text-[#38BDF8] hover:bg-[#E0F2FE] dark:hover:bg-[#2C241C] shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : (
          /* TAB 2: INTERACTIVE SRS FLASHCARD SESSION */
          <div className="mt-5">
            {sessionDone ? (
              <div className="rounded-2xl bg-[#EAF3E5] dark:bg-[#142419] border border-[#15803D]/45 p-6 text-center">
                <Sparkles className="w-10 h-10 mx-auto text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                  Powtórka SRS ukończona!
                </h3>
                <p className="mt-1 text-sm text-[#166534] dark:text-[#A7F3D0] tabular-nums">
                  Przejrzano {deck.length} {deck.length === 1 ? 'słowo' : 'słów'} · Zdobywasz +15 XP
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2.5 max-w-sm mx-auto text-center">
                  <div className="rounded-xl dune-card p-3">
                    <p className="font-display text-lg font-black text-[#B91C1C] dark:text-[#F87171] tabular-nums">
                      {sessionStats.hard}
                    </p>
                    <p className="text-xs font-semibold text-[#5C4934] dark:text-[#A89B87]">
                      Trudne
                    </p>
                  </div>
                  <div className="rounded-xl dune-card p-3">
                    <p className="font-display text-lg font-black text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                      {sessionStats.good}
                    </p>
                    <p className="text-xs font-semibold text-[#5C4934] dark:text-[#A89B87]">
                      Pamiętam
                    </p>
                  </div>
                  <div className="rounded-xl dune-card p-3">
                    <p className="font-display text-lg font-black text-[#15803D] dark:text-[#34D399] tabular-nums">
                      {sessionStats.easy}
                    </p>
                    <p className="text-xs font-semibold text-[#5C4934] dark:text-[#A89B87]">
                      Łatwe
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(progress.soundEnabled);
                      startFlashcardSession(counts.readyToReview === 0);
                    }}
                    className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-white font-extrabold text-sm cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Kolejna seria fiszek</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(progress.soundEnabled);
                      setActiveTab('list');
                    }}
                    className="btn-3d px-5 py-3 rounded-xl bg-[#F4ECDC] hover:bg-[#EADDC4] dark:bg-[#221C16] dark:hover:bg-[#2C241C] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-4 text-[#1E1810] dark:text-[#F4ECE0] font-bold text-sm cursor-pointer"
                  >
                    Wróć do listy słów
                  </button>
                </div>
              </div>
            ) : !currentCard ? (
              <div className="rounded-2xl bg-[#F4ECDC] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024] p-6 text-center">
                <CheckCircle2 className="w-10 h-10 mx-auto text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
                  Wszystkie słowa są teraz utrwalone
                </h3>
                <p className="mt-1 text-sm text-[#5C4934] dark:text-[#C8B594]">
                  Algorytm SRS zaplanuje kolejne powtórki automatycznie, gdy nadejdzie ich termin. Możesz też przećwiczyć karty dodatkowo.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(progress.soundEnabled);
                    startFlashcardSession(true);
                  }}
                  className="btn-3d mt-5 px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] border border-[#075985] border-b-4 text-white font-extrabold text-sm cursor-pointer"
                >
                  Dodatkowa powtórka (+15 XP)
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Deck Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#665847] dark:text-[#A89B87]">
                    <span>
                      {isExtraDrill ? 'Dodatkowa powtórka' : 'Powtórka interwałowa (SRS)'}
                      <span aria-hidden="true"> · </span>
                      <span>Moduł {currentCard.moduleNumber}</span>
                    </span>
                    <span className="font-bold text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                      Karta {deckIndex + 1}/{deck.length}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#E5D8C1] dark:bg-[#262019] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
                      style={{
                        width: `${Math.round(((deckIndex + (isFlipped ? 0.5 : 0)) / deck.length) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Interactive Flashcard */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (!isFlipped) {
                      playClickSound(progress.soundEnabled);
                      setIsFlipped(true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !isFlipped) {
                      e.preventDefault();
                      playClickSound(progress.soundEnabled);
                      setIsFlipped(true);
                    }
                  }}
                  aria-label={
                    isFlipped
                      ? `Fiszka odkryta: ${currentCard.it} znaczy ${currentCard.pl}`
                      : `Odkryj znaczenie słowa ${currentCard.it}`
                  }
                  className={`rounded-tl-2xl rounded-tr-md rounded-br-2xl rounded-bl-md border-[1.5px] p-6 sm:p-8 text-center transition-colors ${
                    isFlipped
                      ? 'bg-[#EFE4D0] dark:bg-[#221C17] border-[#C2621A]/70'
                      : 'bg-[#F4ECDC] dark:bg-[#1E1914] border-[#C8B594] dark:border-[#3A3024] hover:border-[#C2621A] cursor-pointer'
                  }`}
                >
                  <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#C2621A] dark:text-[#F59E0B]">
                    {currentCard.grammarTopic}
                  </p>

                  <p className="mt-3 font-display text-2xl sm:text-3xl font-black text-[#1E1810] dark:text-[#F4ECE0] text-balance">
                    {currentCard.it}
                  </p>

                  {currentCard.phonetic && (
                    <p className="mt-1.5 text-xs sm:text-sm text-[#5C4934] dark:text-[#A89B87]">
                      Wymowa: <strong className="text-[#1E1810] dark:text-[#F4ECE0]">[{currentCard.phonetic}]</strong>
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayWord(currentCard.it, 'normal');
                      }}
                      className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#171310] border border-[#BBA47E] dark:border-[#3A3024] border-b-3 text-xs font-bold text-[#0284C7] dark:text-[#38BDF8] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      <span>Posłuchaj (it-IT)</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayWord(currentCard.it, 'slow');
                      }}
                      className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#171310] border border-[#BBA47E] dark:border-[#3A3024] border-b-3 text-xs font-bold text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
                    >
                      <span>Wolniej</span>
                    </button>
                  </div>

                  {isFlipped ? (
                    <div className="mt-6 pt-5 border-t border-[#DFCFAE] dark:border-[#3A3024]">
                      <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#15803D] dark:text-[#34D399]">
                        Znaczenie po polsku
                      </p>
                      <p className="mt-1 font-display text-xl sm:text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                        {currentCard.pl}
                      </p>
                      <p className="mt-2 text-xs text-[#665847] dark:text-[#A89B87]">
                        Źródło: {currentCard.nodeTitle}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-6 pt-4 border-t border-[#DFCFAE] dark:border-[#3A3024]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playClickSound(progress.soundEnabled);
                          setIsFlipped(true);
                        }}
                        className="btn-3d px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-white font-extrabold text-sm cursor-pointer"
                      >
                        Pokaż znaczenie
                      </button>
                    </div>
                  )}
                </div>

                {/* SRS Self-Rating Buttons */}
                {isFlipped && (
                  <div className="space-y-2">
                    <p className="text-center text-xs font-semibold text-[#5C4934] dark:text-[#C8B594]">
                      Jak dobrze pamiętasz to słowo? (klawisze 1–3)
                    </p>
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleRateCurrentCard('hard')}
                        className="btn-3d py-3 px-2.5 rounded-xl bg-[#FCEAEA] hover:bg-[#F9D8D8] dark:bg-[#2A1313] dark:hover:bg-[#381818] border border-[#B91C1C]/60 border-b-4 text-[#7F1D1D] dark:text-[#FCA5A5] text-center cursor-pointer"
                      >
                        <span className="block text-sm font-extrabold">Trudne</span>
                        <span className="block text-[11px] font-semibold opacity-80 tabular-nums mt-0.5">
                          {formatNextIntervalPl(currentPrevState, 'hard')}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRateCurrentCard('good')}
                        className="btn-3d py-3 px-2.5 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] dark:bg-[#0C4A6E]/55 dark:hover:bg-[#0C4A6E]/80 border border-[#0284C7]/60 border-b-4 text-[#0C4A6E] dark:text-[#E0F2FE] text-center cursor-pointer"
                      >
                        <span className="block text-sm font-extrabold">Pamiętam</span>
                        <span className="block text-[11px] font-semibold opacity-80 tabular-nums mt-0.5">
                          {formatNextIntervalPl(currentPrevState, 'good')}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRateCurrentCard('easy')}
                        className="btn-3d py-3 px-2.5 rounded-xl bg-[#EAF3E5] hover:bg-[#D5EBD0] dark:bg-[#142419] dark:hover:bg-[#1C3323] border border-[#15803D]/60 border-b-4 text-[#14532D] dark:text-[#6EE7B7] text-center cursor-pointer"
                      >
                        <span className="block text-sm font-extrabold">Łatwe</span>
                        <span className="block text-[11px] font-semibold opacity-80 tabular-nums mt-0.5">
                          {formatNextIntervalPl(currentPrevState, 'easy')}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
    </div>
  );

  if (isPage) {
    return (
      <div className="max-w-3xl mx-auto space-y-4" data-testid="vocab-page">
        <ConfettiBurst active={sessionDone} />
        <button
          type="button"
          onClick={() => {
            playClickSound(progress.soundEnabled);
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
      aria-labelledby="vocab-srs-modal-title"
    >
      <ConfettiBurst active={sessionDone} />
      {cardBody}
    </div>
  );
};
