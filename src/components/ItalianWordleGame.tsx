import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronRight,
  CornerDownLeft,
  Delete,
  Eye,
  EyeOff,
  Grid,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { getTodayIsoDate } from '../utils/courseLogic';
import {
  WORDLE_LEVELS,
  WORDLE_MAX_ATTEMPTS,
  WORDLE_WORD_LENGTH,
  WordleLetterStatus,
  WordleLevel,
  evaluateWordleGuess,
  getDailyWordleLevel,
  getKeyboardLetterStates,
} from '../utils/wordleLogic';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playTilePopSound,
  playTileRemoveSound,
  playWrongSound,
} from '../utils/soundEffects';
import { speakItalian } from '../utils/speech';
import { CourseModule } from '../types/course';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ConfettiBurst } from './ConfettiBurst';

interface ItalianWordleGameProps {
  modules?: CourseModule[];
  activeModuleId?: string;
  initialModuleFilter?: string;
  completedLevelIds: string[];
  dailySolvedDate: string | null;
  soundEnabled: boolean;
  onCompleteLevel: (
    levelId: string,
    xpEarned: number,
    studySeconds: number,
    isDaily: boolean
  ) => void;
  onBackToHub: () => void;
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

function getTileStyle(status: WordleLetterStatus, hasLetter: boolean): string {
  switch (status) {
    case 'correct':
      return 'bg-[#15803D] text-[#FAF5EA] border-[#052E16]';
    case 'present':
      return 'bg-[#D97706] text-[#FAF5EA] border-[#92400E]';
    case 'absent':
      return 'bg-[#57493A] dark:bg-[#2F271F] text-[#FAF5EA]/85 border-[#3D3124]';
    case 'empty':
    default:
      return hasLetter
        ? 'bg-[#FAF5EA] dark:bg-[#241D17] text-[#1E1810] dark:text-[#F4ECE0] border-[#C2621A] scale-[1.03]'
        : 'bg-[#F4ECDC] dark:bg-[#191511] text-[#1E1810] dark:text-[#F4ECE0] border-[#C8B594] dark:border-[#3A3024]';
  }
}

export const ItalianWordleGame: React.FC<ItalianWordleGameProps> = ({
  modules = [],
  activeModuleId,
  initialModuleFilter = 'all',
  completedLevelIds,
  dailySolvedDate,
  soundEnabled,
  onCompleteLevel,
  onBackToHub,
}) => {
  const todayIso = getTodayIsoDate();
  const dailyLevel = useMemo(() => getDailyWordleLevel(todayIso), [todayIso]);

  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter || 'all');

  const initialLevelId = useMemo(() => {
    const pool =
      initialModuleFilter && initialModuleFilter !== 'all'
        ? WORDLE_LEVELS.filter((l) => l.moduleId === initialModuleFilter)
        : WORDLE_LEVELS;
    const firstOpen = pool.find((l) => !completedLevelIds.includes(l.id));
    return (firstOpen ?? pool[0] ?? WORDLE_LEVELS[0]).id;
  }, [completedLevelIds, initialModuleFilter]);

  const [mode, setMode] = useState<'daily' | 'levels'>('levels');
  const [selectedLevelId, setSelectedLevelId] = useState<string>(initialLevelId);
  const [showLevelPicker, setShowLevelPicker] = useState(false);

  const activeLevel: WordleLevel = useMemo(() => {
    if (mode === 'daily') return dailyLevel;
    return WORDLE_LEVELS.find((l) => l.id === selectedLevelId) ?? WORDLE_LEVELS[0];
  }, [dailyLevel, mode, selectedLevelId]);

  const activeModuleMeta = useMemo(
    () => modules.find((m) => m.id === activeLevel.moduleId) ?? null,
    [modules, activeLevel.moduleId]
  );

  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [showClue, setShowClue] = useState(true);
  const [shakeRow, setShakeRow] = useState(false);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [companionMood, setCompanionMood] = useState<'idle' | 'happy' | 'sad' | 'speaking'>('idle');
  const [rewardXp, setRewardXp] = useState<number | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const reportedRef = useRef<boolean>(false);

  const isWon = guesses.includes(activeLevel.word);
  const isLost = !isWon && guesses.length >= WORDLE_MAX_ATTEMPTS;
  const isFinished = isWon || isLost;

  const resetPuzzle = useCallback((nextMode?: 'daily' | 'levels', nextLevelId?: string) => {
    if (nextMode) setMode(nextMode);
    if (nextLevelId) setSelectedLevelId(nextLevelId);
    setGuesses([]);
    setCurrentInput('');
    setShakeRow(false);
    setWarningMsg(null);
    setCompanionMood('idle');
    setRewardXp(null);
    reportedRef.current = false;
    startedAtRef.current = Date.now();
  }, []);

  const keyboardStates = useMemo(
    () => getKeyboardLetterStates(guesses, activeLevel.word),
    [guesses, activeLevel.word]
  );

  const submitGuess = useCallback(() => {
    if (isFinished) return;
    if (currentInput.length < WORDLE_WORD_LENGTH) {
      playWrongSound(soundEnabled);
      setShakeRow(true);
      setWarningMsg('Wpisz dokładnie 5 liter włoskiego słowa.');
      window.setTimeout(() => setShakeRow(false), 380);
      return;
    }

    const nextGuesses = [...guesses, currentInput];
    setGuesses(nextGuesses);
    setCurrentInput('');
    setWarningMsg(null);

    if (currentInput === activeLevel.word) {
      playCelebrationSound(soundEnabled);
      setCompanionMood('happy');
      speakItalian(activeLevel.displayIt);
      if (!reportedRef.current) {
        reportedRef.current = true;
        const alreadySolved =
          mode === 'daily'
            ? dailySolvedDate === todayIso
            : completedLevelIds.includes(activeLevel.id);
        const attemptBonus = Math.max(0, WORDLE_MAX_ATTEMPTS - nextGuesses.length) * 2;
        const earned = alreadySolved ? 6 : activeLevel.xpReward + attemptBonus;
        const elapsed = Math.max(10, Math.round((Date.now() - startedAtRef.current) / 1000));
        setRewardXp(earned);
        onCompleteLevel(activeLevel.id, earned, elapsed, mode === 'daily');
      }
    } else if (nextGuesses.length >= WORDLE_MAX_ATTEMPTS) {
      playWrongSound(soundEnabled);
      setCompanionMood('sad');
      speakItalian(activeLevel.displayIt);
    } else {
      const evalRow = evaluateWordleGuess(activeLevel.word, currentInput);
      const hasHit = evalRow.some((s) => s === 'correct' || s === 'present');
      if (hasHit) {
        playCorrectSound(soundEnabled, 1);
      } else {
        playClickSound(soundEnabled);
      }
    }
  }, [
    activeLevel.displayIt,
    activeLevel.id,
    activeLevel.word,
    activeLevel.xpReward,
    completedLevelIds,
    currentInput,
    dailySolvedDate,
    guesses,
    isFinished,
    mode,
    onCompleteLevel,
    soundEnabled,
    todayIso,
  ]);

  const handleKeyPress = useCallback(
    (key: string) => {
      if (isFinished) return;
      if (key === 'ENTER') {
        submitGuess();
        return;
      }
      if (key === 'BACK') {
        if (currentInput.length > 0) {
          playTileRemoveSound(soundEnabled);
          setCurrentInput((prev) => prev.slice(0, -1));
          setWarningMsg(null);
        }
        return;
      }
      if (/^[A-Z]$/.test(key) && currentInput.length < WORDLE_WORD_LENGTH) {
        playTilePopSound(soundEnabled, currentInput.length);
        setCurrentInput((prev) => prev + key);
        setWarningMsg(null);
      }
    },
    [currentInput.length, isFinished, soundEnabled, submitGuess]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFinished) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        handleKeyPress('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeyPress('BACK');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeyPress, isFinished]);

  const filteredLevels = useMemo(() => {
    if (moduleFilter === 'all') return WORDLE_LEVELS;
    return WORDLE_LEVELS.filter((l) => l.moduleId === moduleFilter);
  }, [moduleFilter]);

  const activePoolForNext = filteredLevels.length > 0 ? filteredLevels : WORDLE_LEVELS;
  const currentIdx = activePoolForNext.findIndex((l) => l.id === activeLevel.id);
  const nextLevel =
    mode === 'levels'
      ? currentIdx >= 0 && currentIdx < activePoolForNext.length - 1
        ? activePoolForNext[currentIdx + 1]
        : activePoolForNext.find((l) => l.id !== activeLevel.id && !completedLevelIds.includes(l.id)) ?? null
      : null;

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-6 pb-8 pt-2" data-testid="wordle-game">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={() => {
            playClickSound(soundEnabled);
            onBackToHub();
          }}
          className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#1E1914] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 text-xs font-extrabold text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Mini-gry</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="wl-daily-toggle"
            onClick={() => {
              playClickSound(soundEnabled);
              resetPuzzle('daily');
              setShowLevelPicker(false);
            }}
            className={`btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-b-3 text-xs font-black cursor-pointer ${
              mode === 'daily'
                ? 'bg-[#C2621A] text-[#FAF5EA] border-[#9A481B]'
                : 'bg-[#FAF5EA] dark:bg-[#1E1914] text-[#1E1810] dark:text-[#F4ECE0] border-[#BBA47E] dark:border-[#4A3D2D]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Słowo Dnia</span>
            {dailySolvedDate === todayIso && (
              <Check className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            data-testid="wl-level-picker-toggle"
            onClick={() => {
              playClickSound(soundEnabled);
              setMode('levels');
              setShowLevelPicker((p) => !p);
            }}
            className={`btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-b-3 text-xs font-black cursor-pointer tabular-nums ${
              mode === 'levels'
                ? 'bg-[#F4ECDC] dark:bg-[#241D17] text-[#1E1810] dark:text-[#F4ECE0] border-[#BBA47E] dark:border-[#4A3D2D]'
                : 'bg-[#FAF5EA] dark:bg-[#1E1914] text-[#5C4934] dark:text-[#D1C1AA] border-[#BBA47E] dark:border-[#4A3D2D]'
            }`}
          >
            <Grid className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
            <span>
              Poziomy ({completedLevelIds.length}/{WORDLE_LEVELS.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              resetPuzzle();
            }}
            aria-label="Zacznij od nowa"
            className="btn-3d p-2 rounded-xl bg-[#FAF5EA] dark:bg-[#1E1914] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 text-[#5C4934] dark:text-[#D1C1AA] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Level Picker */}
      {showLevelPicker && (
        <section className="mb-4 rounded-2xl dune-card p-4 animate-dune-card-enter">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h2 className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0]">
              Wybierz jedno z {WORDLE_LEVELS.length} włoskich słów (5 liter)
            </h2>
          </div>

          {modules.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3 pb-2.5 border-b border-[#DFCFAE] dark:border-[#3A3024]">
              <button
                type="button"
                data-testid="wl-module-filter-all"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setModuleFilter('all');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                  moduleFilter === 'all'
                    ? 'bg-[#15803D] text-[#FAF5EA]'
                    : 'bg-[#EFE6D5] dark:bg-[#221C16] text-[#5C4934] dark:text-[#D1C1AA] border border-[#C8B594] dark:border-[#3A3024]'
                }`}
              >
                Wszystkie
              </button>
              {modules.map((mod) => {
                const active = moduleFilter === mod.id;
                const isCurr = activeModuleId === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    data-testid={`wl-module-filter-${mod.id}`}
                    title={`Moduł ${mod.number}: ${mod.title}`}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setModuleFilter(mod.id);
                    }}
                    className={`px-2 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#15803D] text-[#FAF5EA]'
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

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-52 overflow-y-auto pr-1">
            {filteredLevels.map((lvl) => {
              const solved = completedLevelIds.includes(lvl.id);
              const isActive = mode === 'levels' && lvl.id === activeLevel.id;
              const modNum = lvl.moduleId.replace('mod-', '');
              return (
                <button
                  key={lvl.id}
                  type="button"
                  data-testid={`wl-select-${lvl.id}`}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetPuzzle('levels', lvl.id);
                    setShowLevelPicker(false);
                  }}
                  className={`p-2 rounded-xl border text-left cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#C2621A]/15 border-[#C2621A] ring-2 ring-[#C2621A]/40'
                      : solved
                      ? 'bg-[#15803D]/12 border-[#15803D]/40'
                      : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#C8B594] dark:border-[#3A3024]'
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
                  <p className="text-[11px] font-bold text-[#6B5A45] dark:text-[#B8A58C] truncate">
                    {lvl.categoryPl}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Board Card */}
      <section className="rounded-3xl dune-card p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <AnimatedCharacterSvg
              character={activeLevel.companion}
              mood={companionMood}
              className="w-20 h-20 sm:w-26 sm:h-26 shrink-0 drop-shadow-[0_4px_8px_rgba(35,27,18,0.12)]"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#C2621A] dark:text-[#F59E0B]">
                {mode === 'daily'
                  ? `Słowo Dnia · ${todayIso}`
                  : `Włoskie Wordle · Poziom ${activeLevel.number}/${WORDLE_LEVELS.length}${
                      activeModuleMeta ? ` · Moduł ${activeModuleMeta.number}` : ''
                    }`}{' '}
                · {activeLevel.categoryPl}
              </p>
              <h1 className="font-display text-lg sm:text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                Zgadnij 5-literowe słowo po włosku
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowClue((c) => !c);
            }}
            className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-extrabold text-[#5C4934] dark:text-[#D1C1AA] shrink-0 cursor-pointer"
          >
            {showClue ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{showClue ? 'Ukryj' : 'Podpowiedź'}</span>
          </button>
        </div>

        {showClue && (
          <div className="mb-4 px-3.5 py-2 rounded-xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#D8C7AB] dark:border-[#3A3024] text-xs font-bold text-[#5C4934] dark:text-[#D1C1AA]">
            <span className="font-black text-[#C2621A] dark:text-[#F59E0B]">Wskazówka: </span>
            {activeLevel.cluePl}
          </div>
        )}

        {/* 6x5 Wordle Grid */}
        <div
          data-testid="wordle-grid"
          className="max-w-[295px] sm:max-w-[330px] mx-auto space-y-1.5 mb-4"
        >
          {Array.from({ length: WORDLE_MAX_ATTEMPTS }, (_, rowIdx) => {
            const submittedGuess = guesses[rowIdx];
            const isActiveRow = !isFinished && rowIdx === guesses.length;
            const statuses: WordleLetterStatus[] = submittedGuess
              ? evaluateWordleGuess(activeLevel.word, submittedGuess)
              : Array(WORDLE_WORD_LENGTH).fill('empty');

            return (
              <div
                key={rowIdx}
                className={`grid grid-cols-5 gap-1.5 ${
                  isActiveRow && shakeRow ? 'animate-char-sad' : ''
                }`}
              >
                {Array.from({ length: WORDLE_WORD_LENGTH }, (_, colIdx) => {
                  const ch = submittedGuess
                    ? submittedGuess[colIdx] ?? ''
                    : isActiveRow
                    ? currentInput[colIdx] ?? ''
                    : '';
                  const st = statuses[colIdx];
                  return (
                    <div
                      key={colIdx}
                      data-testid={`wl-tile-${rowIdx}-${colIdx}`}
                      data-status={st}
                      className={`aspect-square rounded-xl border-2 font-display font-black text-xl sm:text-2xl flex items-center justify-center relative transition-all duration-150 ${
                        st === 'empty' ? 'winter-ice-tile' : ''
                      } ${getTileStyle(
                        st,
                        Boolean(ch)
                      )}`}
                    >
                      <span>{ch}</span>
                      {st === 'correct' && (
                        <span
                          className="absolute bottom-0.5 right-1 text-[9px] leading-none font-black opacity-85"
                          aria-hidden="true"
                        >
                          ✓
                        </span>
                      )}
                      {st === 'present' && (
                        <span
                          className="absolute bottom-0.5 right-1 text-[9px] leading-none font-black opacity-85"
                          aria-hidden="true"
                        >
                          ~
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Non-hue color legend */}
        <div className="flex flex-wrap justify-center gap-3 mb-3 text-[11px] font-bold text-[#6B5A45] dark:text-[#C8B594]">
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-[#15803D] inline-block" /> ✓ Na właściwym miejscu
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-[#D97706] inline-block" /> ~ Jest w innym miejscu
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-[#57493A] inline-block" /> Brak w słowie
          </span>
        </div>

        {warningMsg && (
          <p className="text-center text-xs font-extrabold text-[#B91C1C] dark:text-[#FCA5A5] mb-3">
            {warningMsg}
          </p>
        )}

        {/* Result Banner (Win or Loss) */}
        {isFinished && (
          <div
            data-testid="wordle-result-banner"
            className={`mb-4 rounded-2xl p-4 border-2 relative overflow-hidden animate-dune-card-enter ${
              isWon
                ? 'bg-[#14532D] text-[#FAF5EA] border-[#34D399]/60'
                : 'bg-[#2C1C14] text-[#FAF5EA] border-[#D97706]/60'
            }`}
          >
            {isWon && <ConfettiBurst active />}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-[#FDE68A]">
                  {isWon
                    ? `Odgadnięto w ${guesses.length}/${WORDLE_MAX_ATTEMPTS} próbach!`
                    : 'Tym razem się nie udało'}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <h2 className="font-display text-lg font-black uppercase">
                    {activeLevel.displayIt}
                  </h2>
                  <span className="text-xs text-[#FCD34D]">[{activeLevel.phonetic}]</span>
                  <button
                    type="button"
                    onClick={() => speakItalian(activeLevel.displayIt)}
                    aria-label={`Posłuchaj ${activeLevel.displayIt}`}
                    className="p-1.5 rounded-lg bg-[#FAF5EA]/15 hover:bg-[#FAF5EA]/25 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-xs text-[#F3E9D8] mt-0.5">
                  Znaczenie: <strong>{activeLevel.translationPl}</strong>
                  {rewardXp ? ` · Zdobyto +${rewardXp} XP` : ''}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {nextLevel && (
                  <button
                    type="button"
                    data-testid="wl-next-level-btn"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      resetPuzzle('levels', nextLevel.id);
                    }}
                    className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] border border-[#92400E] border-b-3 text-xs font-black text-[#231B12] cursor-pointer"
                  >
                    <span>Poziom #{nextLevel.number}</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetPuzzle();
                  }}
                  className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5EA]/15 hover:bg-[#FAF5EA]/25 border border-[#FAF5EA]/40 text-xs font-extrabold text-[#FAF5EA] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Zagraj ponownie</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Interactive QWERTY Keyboard */}
        {!isFinished && (
          <div className="space-y-1.5 select-none">
            {KEYBOARD_ROWS.map((rowKeys, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                {rowKeys.map((k) => {
                  if (k === 'ENTER') {
                    return (
                      <button
                        key={k}
                        type="button"
                        data-testid="wl-key-ENTER"
                        onClick={() => handleKeyPress('ENTER')}
                        className="px-2.5 sm:px-3.5 h-11 rounded-lg bg-[#15803D] hover:bg-[#166534] border border-[#052E16] border-b-2 text-[11px] sm:text-xs font-black text-[#FAF5EA] inline-flex items-center gap-1 cursor-pointer active:translate-y-0.5"
                      >
                        <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>OK</span>
                      </button>
                    );
                  }
                  if (k === 'BACK') {
                    return (
                      <button
                        key={k}
                        type="button"
                        data-testid="wl-key-BACK"
                        onClick={() => handleKeyPress('BACK')}
                        aria-label="Usuń literę"
                        className="px-2.5 sm:px-3.5 h-11 rounded-lg bg-[#EFE6D5] dark:bg-[#342920] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-2 text-[#5C4934] dark:text-[#F4ECE0] flex items-center justify-center cursor-pointer active:translate-y-0.5"
                      >
                        <Delete className="w-4 h-4" aria-hidden="true" />
                      </button>
                    );
                  }

                  const st = keyboardStates[k] ?? 'empty';
                  let keyColors =
                    'bg-[#FAF5EA] dark:bg-[#262019] hover:bg-[#EFE6D5] dark:hover:bg-[#342B22] text-[#1E1810] dark:text-[#F4ECE0] border-[#BBA47E] dark:border-[#4A3D2D]';
                  if (st === 'correct') {
                    keyColors = 'bg-[#15803D] text-[#FAF5EA] border-[#052E16]';
                  } else if (st === 'present') {
                    keyColors = 'bg-[#D97706] text-[#FAF5EA] border-[#92400E]';
                  } else if (st === 'absent') {
                    keyColors = 'bg-[#6B5A45] dark:bg-[#1B1612] text-[#FAF5EA]/70 border-[#4A3D2D]';
                  }

                  return (
                    <button
                      key={k}
                      type="button"
                      data-testid={`wl-key-${k}`}
                      onClick={() => handleKeyPress(k)}
                      className={`flex-1 max-w-[36px] h-11 rounded-lg border border-b-2 text-xs sm:text-sm font-black cursor-pointer active:translate-y-0.5 transition-colors ${keyColors}`}
                    >
                      {k}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
