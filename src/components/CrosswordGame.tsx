import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Delete,
  Grid,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  BuiltCrosswordBoard,
  CROSSWORD_LEVELS,
  CrosswordDifficulty,
  CrosswordDirection,
  CrosswordLevel,
  buildCrosswordBoard,
  coordKey,
  evaluateCrosswordAnswers,
} from '../utils/crosswordLogic';
import {
  createStageRetryState,
  evaluateStageAttempt,
  getCorrectedMistakeSummary,
} from '../utils/stageRetryLogic';
import {
  playCelebrationSound,
  playCheckPressSound,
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

interface CrosswordGameProps {
  modules?: CourseModule[];
  activeModuleId?: string;
  initialModuleFilter?: string;
  completedLevelIds: string[];
  soundEnabled: boolean;
  onCompleteLevel: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onBackToHub: () => void;
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

function getGridColsClass(cols: number): string {
  switch (cols) {
    case 7:
      return 'grid-cols-7';
    case 8:
      return 'grid-cols-8';
    case 9:
      return 'grid-cols-9';
    default:
      return 'grid-cols-7';
  }
}

export const CrosswordGame: React.FC<CrosswordGameProps> = ({
  modules = [],
  activeModuleId,
  initialModuleFilter = 'all',
  completedLevelIds,
  soundEnabled,
  onCompleteLevel,
  onBackToHub,
}) => {
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState<'Wszystkie' | CrosswordDifficulty>('Wszystkie');

  const initialIndex = useMemo(() => {
    const pool =
      initialModuleFilter && initialModuleFilter !== 'all'
        ? CROSSWORD_LEVELS.filter((l) => l.moduleId === initialModuleFilter)
        : CROSSWORD_LEVELS;
    const firstOpen = pool.find((l) => !completedLevelIds.includes(l.id));
    const chosen = firstOpen ?? pool[0] ?? CROSSWORD_LEVELS[0];
    return CROSSWORD_LEVELS.findIndex((l) => l.id === chosen.id);
  }, [completedLevelIds, initialModuleFilter]);

  const [selectedLevelId, setSelectedLevelId] = useState<string>(
    () => CROSSWORD_LEVELS[initialIndex]?.id ?? CROSSWORD_LEVELS[0].id
  );
  const [showLevelPicker, setShowLevelPicker] = useState(false);

  const activeLevel: CrosswordLevel = useMemo(
    () => CROSSWORD_LEVELS.find((l) => l.id === selectedLevelId) ?? CROSSWORD_LEVELS[0],
    [selectedLevelId]
  );

  const activeModuleMeta = useMemo(
    () => modules.find((m) => m.id === activeLevel.moduleId) ?? null,
    [modules, activeLevel.moduleId]
  );

  const board: BuiltCrosswordBoard = useMemo(
    () => buildCrosswordBoard(activeLevel),
    [activeLevel]
  );

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [activeCoord, setActiveCoord] = useState<{ row: number; col: number }>(() => {
    const firstWord = board.numberedWords[0];
    return { row: firstWord.row, col: firstWord.col };
  });
  const [activeDir, setActiveDir] = useState<CrosswordDirection>(
    () => board.numberedWords[0]?.dir ?? 'across'
  );
  const [wrongCoords, setWrongCoords] = useState<string[]>([]);
  const [retryState, setRetryState] = useState(() => createStageRetryState(1));
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'warn' | 'error' | 'success';
    text: string;
  } | null>(null);
  const [isVictory, setIsVictory] = useState(false);
  const [completedRewardXp, setCompletedRewardXp] = useState<number | null>(null);
  const [companionMood, setCompanionMood] = useState<'idle' | 'happy' | 'sad' | 'speaking'>('idle');
  const [hintsUsed, setHintsUsed] = useState(0);

  const startedAtRef = useRef<number>(Date.now());

  const resetLevelState = useCallback((lvl: CrosswordLevel) => {
    const first = lvl.words[0];
    setSelectedLevelId(lvl.id);
    setInputs({});
    setActiveCoord({ row: first.row, col: first.col });
    setActiveDir(first.dir);
    setWrongCoords([]);
    setRetryState(createStageRetryState(1));
    setStatusMessage(null);
    setIsVictory(false);
    setCompletedRewardXp(null);
    setCompanionMood('idle');
    setHintsUsed(0);
    startedAtRef.current = Date.now();
  }, []);

  const evaluation = useMemo(
    () => evaluateCrosswordAnswers(board, inputs),
    [board, inputs]
  );

  const activeWord = useMemo(() => {
    const cell = board.cells[activeCoord.row]?.[activeCoord.col];
    if (!cell) return board.numberedWords[0];
    const matching = board.numberedWords.filter((w) => cell.wordIds.includes(w.id));
    return matching.find((w) => w.dir === activeDir) ?? matching[0] ?? board.numberedWords[0];
  }, [activeCoord, activeDir, board]);

  const activeWordCoords = useMemo(() => {
    const set = new Set<string>();
    if (!activeWord) return set;
    const dr = activeWord.dir === 'down' ? 1 : 0;
    const dc = activeWord.dir === 'across' ? 1 : 0;
    for (let i = 0; i < activeWord.word.length; i += 1) {
      set.add(coordKey(activeWord.row + dr * i, activeWord.col + dc * i));
    }
    return set;
  }, [activeWord]);

  const getOrderedCellsOfWord = useCallback(
    (w: (typeof board.numberedWords)[number]) => {
      const dr = w.dir === 'down' ? 1 : 0;
      const dc = w.dir === 'across' ? 1 : 0;
      return Array.from({ length: w.word.length }, (_, i) => ({
        row: w.row + dr * i,
        col: w.col + dc * i,
      }));
    },
    []
  );

  const handleSelectCell = (row: number, col: number) => {
    const cell = board.cells[row]?.[col];
    if (!cell) return;
    playClickSound(soundEnabled);

    if (activeCoord.row === row && activeCoord.col === col && cell.wordIds.length > 1) {
      setActiveDir((prev) => (prev === 'across' ? 'down' : 'across'));
      return;
    }

    setActiveCoord({ row, col });
    const matchingWords = board.numberedWords.filter((w) => cell.wordIds.includes(w.id));
    if (matchingWords.length === 1) {
      setActiveDir(matchingWords[0].dir);
    } else if (!matchingWords.some((w) => w.dir === activeDir) && matchingWords[0]) {
      setActiveDir(matchingWords[0].dir);
    }
  };

  const handleTypeLetter = useCallback(
    (letter: string) => {
      if (isVictory) return;
      const clean = letter.toUpperCase().replace(/[^A-Z]/g, '');
      if (!clean) return;
      const key = coordKey(activeCoord.row, activeCoord.col);
      if (!board.cells[activeCoord.row]?.[activeCoord.col]) return;

      playTilePopSound(soundEnabled, activeCoord.row + activeCoord.col);
      setWrongCoords((prev) => prev.filter((k) => k !== key));
      setStatusMessage(null);

      setInputs((prev) => ({
        ...prev,
        [key]: clean[0],
      }));

      // Auto-advance along active word
      if (activeWord) {
        const wordCells = getOrderedCellsOfWord(activeWord);
        const idx = wordCells.findIndex(
          (c) => c.row === activeCoord.row && c.col === activeCoord.col
        );
        if (idx >= 0 && idx < wordCells.length - 1) {
          setActiveCoord(wordCells[idx + 1]);
        }
      }
    },
    [activeCoord, activeWord, board.cells, getOrderedCellsOfWord, isVictory, soundEnabled]
  );

  const handleBackspace = useCallback(() => {
    if (isVictory) return;
    const key = coordKey(activeCoord.row, activeCoord.col);
    const hasChar = Boolean(inputs[key]);
    playTileRemoveSound(soundEnabled);
    setWrongCoords((prev) => prev.filter((k) => k !== key));
    setStatusMessage(null);

    if (hasChar) {
      setInputs((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      return;
    }

    if (activeWord) {
      const wordCells = getOrderedCellsOfWord(activeWord);
      const idx = wordCells.findIndex(
        (c) => c.row === activeCoord.row && c.col === activeCoord.col
      );
      if (idx > 0) {
        const prevCell = wordCells[idx - 1];
        const prevKey = coordKey(prevCell.row, prevCell.col);
        setActiveCoord(prevCell);
        setInputs((prev) => {
          const next = { ...prev };
          delete next[prevKey];
          return next;
        });
      }
    }
  }, [activeCoord, activeWord, getOrderedCellsOfWord, inputs, isVictory, soundEnabled]);

  const handleCheckCrossword = useCallback(() => {
    if (isVictory) return;
    playCheckPressSound(soundEnabled);
    const result = evaluateCrosswordAnswers(board, inputs);
    if (result.isCompleteAndCorrect) {
      const attempt = evaluateStageAttempt(retryState, true);
      setRetryState(attempt.nextState);
      setWrongCoords([]);
      setIsVictory(true);
      setCompanionMood('happy');
      playCelebrationSound(soundEnabled);

      const alreadyDone = completedLevelIds.includes(activeLevel.id);
      const baseXp = alreadyDone ? 8 : activeLevel.xpReward;
      const earnedXp = Math.max(5, baseXp - Math.min(8, hintsUsed * 2));
      const elapsedSeconds = Math.max(15, Math.round((Date.now() - startedAtRef.current) / 1000));
      setCompletedRewardXp(earnedXp);
      onCompleteLevel(activeLevel.id, earnedXp, elapsedSeconds);
      return;
    }

    const attempt = evaluateStageAttempt(retryState, false);
    setRetryState(attempt.nextState);
    setWrongCoords(result.wrongCoords);
    setCompanionMood('sad');
    playWrongSound(soundEnabled);

    if (attempt.outcome === 'retry_offered') {
      setStatusMessage({
        tone: 'warn',
        text: `Masz 1 szansę poprawy! Zaznaczono puste lub błędne pola (${result.wrongCoords.length}). Popraw je i sprawdź ponownie.`,
      });
    } else {
      setStatusMessage({
        tone: 'error',
        text: `Sprawdź zaznaczone pola (${result.wrongCoords.length}). Możesz też użyć podpowiedzi litery.`,
      });
    }
  }, [
    activeLevel.id,
    activeLevel.xpReward,
    board,
    completedLevelIds,
    hintsUsed,
    inputs,
    isVictory,
    onCompleteLevel,
    retryState,
    soundEnabled,
  ]);

  // Physical keyboard support (avoid intercepting when focus is on unrelated inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isVictory) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleTypeLetter(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleCheckCrossword();
      } else if (
        e.key === 'ArrowRight' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown'
      ) {
        const dr = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        const dc = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        let nr = activeCoord.row + dr;
        let nc = activeCoord.col + dc;
        while (nr >= 0 && nr < activeLevel.rows && nc >= 0 && nc < activeLevel.cols) {
          if (board.cells[nr][nc]) {
            e.preventDefault();
            handleSelectCell(nr, nc);
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleRevealLetter = () => {
    if (isVictory) return;
    // Prefer revealing current cell if wrong/empty, otherwise first empty/wrong cell in active word, otherwise anywhere
    let targetCell = board.cells[activeCoord.row]?.[activeCoord.col] ?? null;
    const currentKey = coordKey(activeCoord.row, activeCoord.col);
    if (!targetCell || (inputs[currentKey] ?? '').toUpperCase() === targetCell.expectedLetter) {
      targetCell = null;
      for (const wordCells of [
        ...(activeWord ? getOrderedCellsOfWord(activeWord) : []),
      ]) {
        const cell = board.cells[wordCells.row]?.[wordCells.col];
        const k = coordKey(wordCells.row, wordCells.col);
        if (cell && (inputs[k] ?? '').toUpperCase() !== cell.expectedLetter) {
          targetCell = cell;
          break;
        }
      }
    }
    if (!targetCell) {
      outer: for (let r = 0; r < activeLevel.rows; r += 1) {
        for (let c = 0; c < activeLevel.cols; c += 1) {
          const cell = board.cells[r][c];
          const k = coordKey(r, c);
          if (cell && (inputs[k] ?? '').toUpperCase() !== cell.expectedLetter) {
            targetCell = cell;
            break outer;
          }
        }
      }
    }

    if (!targetCell) return;
    const k = coordKey(targetCell.row, targetCell.col);
    playCorrectSound(soundEnabled, 1);
    setHintsUsed((h) => h + 1);
    setWrongCoords((prev) => prev.filter((item) => item !== k));
    setInputs((prev) => ({
      ...prev,
      [k]: targetCell!.expectedLetter,
    }));
    setActiveCoord({ row: targetCell.row, col: targetCell.col });
  };

  const acrossWords = useMemo(
    () =>
      board.numberedWords
        .filter((w) => w.dir === 'across')
        .sort((a, b) => a.clueNumber - b.clueNumber),
    [board.numberedWords]
  );

  const downWords = useMemo(
    () =>
      board.numberedWords
        .filter((w) => w.dir === 'down')
        .sort((a, b) => a.clueNumber - b.clueNumber),
    [board.numberedWords]
  );

  const filteredLevels = useMemo(() => {
    return CROSSWORD_LEVELS.filter((l) => {
      if (moduleFilter !== 'all' && l.moduleId !== moduleFilter) return false;
      if (difficultyFilter !== 'Wszystkie' && l.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [difficultyFilter, moduleFilter]);

  const activePoolForNext = filteredLevels.length > 0 ? filteredLevels : CROSSWORD_LEVELS;
  const currentPoolIdx = activePoolForNext.findIndex((l) => l.id === activeLevel.id);
  const nextLevel =
    currentPoolIdx >= 0 && currentPoolIdx < activePoolForNext.length - 1
      ? activePoolForNext[currentPoolIdx + 1]
      : activePoolForNext.find((l) => l.id !== activeLevel.id && !completedLevelIds.includes(l.id)) ?? null;

  const correctedSummary = getCorrectedMistakeSummary(retryState.correctedMistakes);

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 pb-8 pt-2" data-testid="crossword-game">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="cw-level-picker-toggle"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowLevelPicker((p) => !p);
            }}
            className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F4ECDC] dark:bg-[#241D17] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer tabular-nums"
          >
            <Grid className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true" />
            <span>
              Krzyżówka {activeLevel.number}/{CROSSWORD_LEVELS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              resetLevelState(activeLevel);
            }}
            aria-label="Wyczyść krzyżówkę"
            className="btn-3d inline-flex items-center justify-center p-2 rounded-xl bg-[#FAF5EA] dark:bg-[#1E1914] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 text-[#5C4934] dark:text-[#D1C1AA] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Expandable 30-Level Selector */}
      {showLevelPicker && (
        <section
          className="mb-4 rounded-2xl dune-card p-4 animate-dune-card-enter"
          aria-label="Wybór krzyżówki"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
                Wybierz krzyżówkę ({completedLevelIds.length}/{CROSSWORD_LEVELS.length})
              </h2>
              <p className="text-xs text-[#6B5A45] dark:text-[#B8A58C]">
                30 tematycznych krzyżówek po włosku — dopasowanych do modułów M1–M12.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['Wszystkie', 'Łatwy', 'Średni', 'Trudny'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setDifficultyFilter(diff);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    difficultyFilter === diff
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-[#EFE6D5] dark:bg-[#221C16] text-[#5C4934] dark:text-[#D1C1AA] border border-[#C8B594] dark:border-[#3A3024]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {modules.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3 pb-2.5 border-b border-[#DFCFAE] dark:border-[#3A3024]">
              <button
                type="button"
                data-testid="cw-module-filter-all"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setModuleFilter('all');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                  moduleFilter === 'all'
                    ? 'bg-[#0284C7] text-white'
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
                    data-testid={`cw-module-filter-${mod.id}`}
                    title={`Moduł ${mod.number}: ${mod.title}`}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setModuleFilter(mod.id);
                    }}
                    className={`px-2 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0284C7] text-white'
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

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 max-h-60 overflow-y-auto pr-1">
            {filteredLevels.map((lvl) => {
              const solved = completedLevelIds.includes(lvl.id);
              const isActive = lvl.id === activeLevel.id;
              const modNum = lvl.moduleId.replace('mod-', '');
              return (
                <button
                  key={lvl.id}
                  type="button"
                  data-testid={`cw-select-${lvl.id}`}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetLevelState(lvl);
                    setShowLevelPicker(false);
                  }}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0284C7]/15 border-[#0284C7] ring-2 ring-[#0284C7]/40'
                      : solved
                      ? 'bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40'
                      : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#C8B594] dark:border-[#3A3024] hover:border-[#0284C7]'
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

      {/* Main Layout: Board + Touch Keypad on Left, Clues on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 rounded-3xl dune-card p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                Krzyżówka #{activeLevel.number} · {activeLevel.difficulty}
                {activeModuleMeta ? ` · Moduł ${activeModuleMeta.number}` : ''}
              </p>
              <h1 className="font-display text-lg sm:text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                {activeLevel.titlePl}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#C8B594] dark:border-[#3A3024] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                {evaluation.filledCount}/{evaluation.totalCells} liter
              </span>
              {retryState.remainingCorrections > 0 && !isVictory && (
                <span
                  title="Masz 1 bezkarną szansę poprawy po sprawdzeniu"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[#D97706]/15 border border-[#D97706]/40 text-[11px] font-black text-[#B45309] dark:text-[#FBBF24]"
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>1 poprawka</span>
                </span>
              )}
            </div>
          </div>

          {/* Active Clue Banner */}
          {activeWord && (
            <div className="mb-2.5 px-3 py-2 rounded-2xl bg-[#EFE6D5] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#4A3D2D] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#C2621A] dark:text-[#F59E0B]">
                  {activeWord.clueNumber}. {activeWord.dir === 'across' ? 'Poziomo' : 'Pionowo'}
                </p>
                <p className="text-xs sm:text-sm font-extrabold text-[#1E1810] dark:text-[#F4ECE0]">
                  {activeWord.cluePl}
                </p>
              </div>
              {evaluation.solvedWordIds.includes(activeWord.id) && (
                <button
                  type="button"
                  onClick={() => {
                    setCompanionMood('speaking');
                    speakItalian(activeWord.displayIt, () => setCompanionMood('idle'));
                  }}
                  aria-label={`Wymów ${activeWord.displayIt}`}
                  className="p-2 rounded-xl bg-[#15803D] text-[#FAF5EA] shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Crossword Matrix */}
          <div className="w-full max-w-[300px] sm:max-w-[324px] mx-auto">
            <div
              data-testid="crossword-grid"
              className={`winter-ice-board grid ${getGridColsClass(activeLevel.cols)} gap-1 p-2 rounded-2xl bg-[#2B2219] dark:bg-[#0D0B09] border-2 border-[#7C6345] dark:border-[#3A3024]`}
            >
              {board.cells.map((rowArr, r) =>
                rowArr.map((cell, c) => {
                  const key = coordKey(r, c);
                  if (!cell) {
                    return (
                      <div
                        key={key}
                        aria-hidden="true"
                        className="aspect-square rounded-md bg-[#1C1611] dark:bg-[#070605]"
                      />
                    );
                  }

                  const value = inputs[key] ?? '';
                  const isFocused = activeCoord.row === r && activeCoord.col === c;
                  const isInWord = activeWordCoords.has(key);
                  const isWrong = wrongCoords.includes(key);
                  const isSolvedWord = cell.wordIds.some((id) =>
                    evaluation.solvedWordIds.includes(id)
                  );

                  let cellClasses =
                    'winter-ice-tile bg-[#FAF5EA] dark:bg-[#241E18] text-[#1E1810] dark:text-[#F4ECE0] border-[#BBA47E] dark:border-[#4A3D2D]';
                  if (isWrong) {
                    cellClasses =
                      'bg-[#FEE2E2] dark:bg-[#450A0A] text-[#991B1B] dark:text-[#FCA5A5] border-[#DC2626] ring-2 ring-[#EF4444]/60';
                  } else if (isFocused) {
                    cellClasses =
                      'bg-[#C2621A] text-[#FAF5EA] border-[#7C2D12] ring-2 ring-[#FBBF24] z-10';
                  } else if (isSolvedWord && isVictory) {
                    cellClasses =
                      'bg-[#DCFCE7] dark:bg-[#064E3B] text-[#14532D] dark:text-[#A7F3D0] border-[#15803D]';
                  } else if (isInWord) {
                    cellClasses =
                      'bg-[#FEF3C7] dark:bg-[#332717] text-[#1E1810] dark:text-[#FEF3C7] border-[#D97706]';
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      data-testid={`cw-cell-${r}-${c}`}
                      onClick={() => handleSelectCell(r, c)}
                      aria-label={`Komórka wiersz ${r + 1}, kolumna ${c + 1}${
                        cell.clueNumber ? `, hasło ${cell.clueNumber}` : ''
                      }, wpisano ${value || 'puste'}`}
                      className={`aspect-square relative flex items-center justify-center rounded-md sm:rounded-lg border font-display font-black text-sm sm:text-lg transition-colors cursor-pointer ${cellClasses}`}
                    >
                      {cell.clueNumber && (
                        <span
                          className={`absolute top-0.5 left-1 text-[9px] sm:text-[10px] leading-none font-black tabular-nums ${
                            isFocused ? 'text-[#FEF3C7]' : 'text-[#8E7554] dark:text-[#B8A58C]'
                          }`}
                        >
                          {cell.clueNumber}
                        </span>
                      )}
                      <span>{value}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              data-testid="cw-hint-btn"
              disabled={isVictory}
              onClick={handleRevealLetter}
              className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] disabled:opacity-50 border border-[#92400E] border-b-3 text-xs font-black text-[#231B12] cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Odkryj literę</span>
            </button>

            <button
              type="button"
              data-testid="cw-check-btn"
              disabled={isVictory}
              onClick={handleCheckCrossword}
              className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 border border-[#052E16] border-b-3 text-xs sm:text-sm font-black text-[#FAF5EA] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {retryState.usedRetryOnCurrentExercise && !isVictory
                  ? 'Sprawdź ponownie'
                  : 'Sprawdź krzyżówkę'}
              </span>
            </button>
          </div>

          {statusMessage && !isVictory && (
            <div
              data-testid="cw-status-banner"
              role="status"
              className={`mt-3 px-3.5 py-2.5 rounded-xl border text-xs font-bold ${
                statusMessage.tone === 'warn'
                  ? 'bg-[#FEF3C7] dark:bg-[#2B200E] border-[#D97706] text-[#92400E] dark:text-[#FCD34D]'
                  : 'bg-[#FEE2E2] dark:bg-[#3A1212] border-[#DC2626] text-[#991B1B] dark:text-[#FCA5A5]'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {/* Built-in On-Screen Touch Keyboard (no mobile native keyboard jump!) */}
          {!isVictory && (
            <div className="mt-2.5 pt-2.5 border-t border-[#DFCFAE] dark:border-[#3A3024] space-y-1 select-none">
              {KEYBOARD_ROWS.map((rowKeys, rowIdx) => (
                <div key={rowIdx} className="flex justify-center gap-1">
                  {rowKeys.map((k) => (
                    <button
                      key={k}
                      type="button"
                      data-testid={`cw-key-${k}`}
                      onClick={() => handleTypeLetter(k)}
                      className="flex-1 max-w-[36px] h-8 sm:h-9 rounded-lg bg-[#FAF5EA] dark:bg-[#262019] hover:bg-[#EFE6D5] dark:hover:bg-[#342B22] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-2 text-xs sm:text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer active:translate-y-0.5"
                    >
                      {k}
                    </button>
                  ))}
                  {rowIdx === 2 && (
                    <button
                      type="button"
                      data-testid="cw-key-backspace"
                      onClick={handleBackspace}
                      aria-label="Usuń literę"
                      className="px-2.5 sm:px-3 h-8 sm:h-9 rounded-lg bg-[#EFE6D5] dark:bg-[#342920] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-2 text-[#5C4934] dark:text-[#F4ECE0] flex items-center justify-center cursor-pointer active:translate-y-0.5"
                    >
                      <Delete className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Victory Summary Card */}
          {isVictory && (
            <div
              data-testid="crossword-victory"
              className="mt-4 rounded-2xl bg-[#14532D] text-[#FAF5EA] p-4 border-2 border-[#34D399]/60 relative overflow-hidden animate-dune-card-enter"
            >
              <ConfettiBurst active />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-[#6EE7B7]">
                    Krzyżówka ukończona!
                  </p>
                  <h2 className="font-display text-lg font-black">
                    Brawo! Poziom #{activeLevel.number} rozwiązany
                  </h2>
                  <p className="text-xs text-[#DCFCE7] mt-0.5 tabular-nums">
                    Zdobyto +{completedRewardXp ?? activeLevel.xpReward} XP · {activeLevel.words.length} słów po włosku
                  </p>
                  {correctedSummary && (
                    <p
                      data-testid="cw-corrected-summary"
                      className="mt-1.5 text-xs font-extrabold text-[#FDE68A]"
                    >
                      ✓ {correctedSummary.title} — skorzystano z szansy poprawy bez utraty bonusu!
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {nextLevel && (
                    <button
                      type="button"
                      data-testid="cw-next-level-btn"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        resetLevelState(nextLevel);
                      }}
                      className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] border border-[#92400E] border-b-3 text-xs font-black text-[#231B12] cursor-pointer"
                    >
                      <span>Krzyżówka #{nextLevel.number}</span>
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right: Companion & Clue Lists */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl dune-card p-4 flex items-center gap-3.5">
            <AnimatedCharacterSvg
              character={activeLevel.companion}
              mood={companionMood}
              className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 drop-shadow-[0_4px_8px_rgba(35,27,18,0.12)]"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#8E7554] dark:text-[#C8B594]">
                {activeLevel.themePl}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#1E1810] dark:text-[#F4ECE0] mt-0.5 leading-snug">
                {isVictory
                  ? 'Świetna robota! Każde słowo możesz teraz odsłuchać poniżej.'
                  : 'Kliknij hasło na liście lub kratkę na planszy. Masz 1 szansę poprawy błędu przy sprawdzaniu!'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl dune-card p-4 space-y-4">
            <div>
              <h2 className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] flex items-center gap-1.5 mb-2">
                <Sparkles className="w-4 h-4 text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
                <span>Poziomo</span>
              </h2>
              <div className="space-y-1.5">
                {acrossWords.map((w) => {
                  const isActive = activeWord?.id === w.id;
                  const isSolved = evaluation.solvedWordIds.includes(w.id);
                  return (
                    <div
                      key={w.id}
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setActiveCoord({ row: w.row, col: w.col });
                        setActiveDir('across');
                      }}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#C2621A]/15 border-[#C2621A]'
                          : isSolved
                          ? 'bg-[#15803D]/10 border-[#15803D]/40'
                          : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#D8C7AB] dark:border-[#3A3024]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#1E1810] dark:text-[#F4ECE0]">
                        <span className="font-black text-[#C2621A] dark:text-[#F59E0B] mr-1.5 tabular-nums">
                          {w.clueNumber}.
                        </span>
                        {w.cluePl}
                      </p>
                      {isSolved && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCompanionMood('speaking');
                            speakItalian(w.displayIt, () => setCompanionMood('idle'));
                          }}
                          aria-label={`Posłuchaj ${w.displayIt}`}
                          className="p-1.5 rounded-lg bg-[#15803D] text-[#FAF5EA] shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] mb-2">
                Pionowo
              </h2>
              <div className="space-y-1.5">
                {downWords.map((w) => {
                  const isActive = activeWord?.id === w.id;
                  const isSolved = evaluation.solvedWordIds.includes(w.id);
                  return (
                    <div
                      key={w.id}
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setActiveCoord({ row: w.row, col: w.col });
                        setActiveDir('down');
                      }}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#C2621A]/15 border-[#C2621A]'
                          : isSolved
                          ? 'bg-[#15803D]/10 border-[#15803D]/40'
                          : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#D8C7AB] dark:border-[#3A3024]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#1E1810] dark:text-[#F4ECE0]">
                        <span className="font-black text-[#0284C7] dark:text-[#38BDF8] mr-1.5 tabular-nums">
                          {w.clueNumber}.
                        </span>
                        {w.cluePl}
                      </p>
                      {isSolved && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCompanionMood('speaking');
                            speakItalian(w.displayIt, () => setCompanionMood('idle'));
                          }}
                          aria-label={`Posłuchaj ${w.displayIt}`}
                          className="p-1.5 rounded-lg bg-[#15803D] text-[#FAF5EA] shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
