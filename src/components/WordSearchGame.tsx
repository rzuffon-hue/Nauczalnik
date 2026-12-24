import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Grid3X3,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  BuiltWordSearchBoard,
  GridCoord,
  WORD_SEARCH_LEVELS,
  WordSearchDifficulty,
  WordSearchHintResult,
  WordSearchLevel,
  buildWordSearchBoard,
  getSnappedLineCoords,
  getWordSearchHint,
  matchSelectionToWord,
} from '../utils/wordSearchLogic';
import { CourseModule } from '../types/course';
import {
  playCelebrationSound,
  playClickSound,
  playMatchPairSound,
  playTilePopSound,
  playWrongSound,
} from '../utils/soundEffects';
import { speakItalian } from '../utils/speech';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ConfettiBurst } from './ConfettiBurst';
import { getIceCrackPath } from '../utils/winterTheme';

interface WordSearchGameProps {
  modules?: CourseModule[];
  activeModuleId?: string;
  initialModuleFilter?: string;
  completedLevelIds: string[];
  soundEnabled: boolean;
  onCompleteLevel: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onBackToHub: () => void;
}

const FOUND_WORD_PALETTES = [
  'bg-[#C2621A] text-[#FAF5EA] border-[#9A481B]',
  'bg-[#15803D] text-[#FAF5EA] border-[#052E16]',
  'bg-[#0284C7] text-white border-[#075985]',
  'bg-[#B45309] text-[#FAF5EA] border-[#78350F]',
  'bg-[#0F766E] text-[#FAF5EA] border-[#115E59]',
  'bg-[#7E22CE] text-[#FAF5EA] border-[#581C87]',
  'bg-[#BE123C] text-[#FAF5EA] border-[#881337]',
  'bg-[#4D7C0F] text-[#FAF5EA] border-[#365314]',
];

function coordToKey(c: GridCoord): string {
  return `${c.row},${c.col}`;
}

function getGridColsClass(cols: number): string {
  switch (cols) {
    case 6:
      return 'grid-cols-6';
    case 7:
      return 'grid-cols-7';
    case 8:
      return 'grid-cols-8';
    case 9:
      return 'grid-cols-9';
    default:
      return 'grid-cols-6';
  }
}

export const WordSearchGame: React.FC<WordSearchGameProps> = ({
  modules = [],
  activeModuleId,
  initialModuleFilter = 'all',
  completedLevelIds,
  soundEnabled,
  onCompleteLevel,
  onBackToHub,
}) => {
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState<'Wszystkie' | WordSearchDifficulty>('Wszystkie');

  // Start on first uncompleted level within initial module filter (or level 1)
  const initialIndex = useMemo(() => {
    const pool =
      initialModuleFilter && initialModuleFilter !== 'all'
        ? WORD_SEARCH_LEVELS.filter((lvl) => lvl.moduleId === initialModuleFilter)
        : WORD_SEARCH_LEVELS;
    const firstOpen = pool.find((lvl) => !completedLevelIds.includes(lvl.id));
    const chosen = firstOpen ?? pool[0] ?? WORD_SEARCH_LEVELS[0];
    return WORD_SEARCH_LEVELS.findIndex((lvl) => lvl.id === chosen.id);
  }, [completedLevelIds, initialModuleFilter]);

  const [selectedLevelId, setSelectedLevelId] = useState<string>(
    () => WORD_SEARCH_LEVELS[initialIndex]?.id ?? WORD_SEARCH_LEVELS[0].id
  );
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  const [boardSeedCounter, setBoardSeedCounter] = useState(0);

  const activeLevel: WordSearchLevel = useMemo(
    () => WORD_SEARCH_LEVELS.find((l) => l.id === selectedLevelId) ?? WORD_SEARCH_LEVELS[0],
    [selectedLevelId]
  );

  const activeModuleMeta = useMemo(
    () => modules.find((m) => m.id === activeLevel.moduleId) ?? null,
    [modules, activeLevel.moduleId]
  );

  const board: BuiltWordSearchBoard = useMemo(
    () => buildWordSearchBoard(activeLevel),
    // boardSeedCounter included intentionally to allow replay refresh
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeLevel, boardSeedCounter]
  );

  const [foundWordIds, setFoundWordIds] = useState<string[]>([]);
  const [foundWordColors, setFoundWordColors] = useState<Record<string, number>>({});
  const [dragStart, setDragStart] = useState<GridCoord | null>(null);
  const [dragCurrent, setDragCurrent] = useState<GridCoord | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [tapAnchor, setTapAnchor] = useState<GridCoord | null>(null);
  const [wrongFlashCoords, setWrongFlashCoords] = useState<string[]>([]);
  const [newlyThawedKeys, setNewlyThawedKeys] = useState<string[]>([]);
  const [hintTier, setHintTier] = useState<0 | 1 | 2 | 3>(0);
  const [activeHint, setActiveHint] = useState<WordSearchHintResult | null>(null);
  const [lastFoundBanner, setLastFoundBanner] = useState<string | null>(null);
  const [companionMood, setCompanionMood] = useState<'idle' | 'happy' | 'speaking' | 'sad'>('idle');
  const [completedRewardXp, setCompletedRewardXp] = useState<number | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const gridRef = useRef<HTMLDivElement | null>(null);
  const dragDidMoveRef = useRef<boolean>(false);

  const resetCurrentBoard = useCallback((newLevelId?: string) => {
    if (newLevelId) {
      setSelectedLevelId(newLevelId);
    }
    setFoundWordIds([]);
    setFoundWordColors({});
    setDragStart(null);
    setDragCurrent(null);
    setIsDragging(false);
    setTapAnchor(null);
    setWrongFlashCoords([]);
    setNewlyThawedKeys([]);
    setHintTier(0);
    setActiveHint(null);
    setLastFoundBanner(null);
    setCompanionMood('idle');
    setCompletedRewardXp(null);
    startedAtRef.current = Date.now();
  }, []);

  const isVictory = foundWordIds.length === board.placements.length && board.placements.length > 0;

  // Map each cell coordinate to the palette index of the most recent found word covering it
  const foundCellPaletteMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const placement of board.placements) {
      if (!foundWordIds.includes(placement.def.id)) continue;
      const paletteIdx = foundWordColors[placement.def.id] ?? 0;
      for (const coord of placement.coords) {
        map.set(coordToKey(coord), paletteIdx);
      }
    }
    return map;
  }, [board.placements, foundWordIds, foundWordColors]);

  const activeSelectionCoords: GridCoord[] = useMemo(() => {
    if (isDragging && dragStart && dragCurrent) {
      return getSnappedLineCoords(dragStart, dragCurrent, activeLevel.rows, activeLevel.cols);
    }
    if (tapAnchor) {
      return [tapAnchor];
    }
    return [];
  }, [isDragging, dragStart, dragCurrent, tapAnchor, activeLevel.rows, activeLevel.cols]);

  const activeSelectionKeys = useMemo(
    () => new Set(activeSelectionCoords.map(coordToKey)),
    [activeSelectionCoords]
  );

  const evaluateSelection = useCallback(
    (coords: GridCoord[]) => {
      if (coords.length < 2) return;
      const matched = matchSelectionToWord(board, coords, foundWordIds);
      if (matched) {
        const nextFound = [...foundWordIds, matched.def.id];
        const colorIndex = (nextFound.length - 1) % FOUND_WORD_PALETTES.length;
        setFoundWordIds(nextFound);
        setFoundWordColors((prev) => ({ ...prev, [matched.def.id]: colorIndex }));
        const thawedNow = matched.coords.map(coordToKey);
        setNewlyThawedKeys(thawedNow);
        window.setTimeout(() => {
          setNewlyThawedKeys((prev) => prev.filter((k) => !thawedNow.includes(k)));
        }, 560);
        setLastFoundBanner(`Znaleziono: ${matched.def.displayIt} — ${matched.def.translationPl}!`);
        setActiveHint(null);
        setHintTier(0);
        setTapAnchor(null);
        setCompanionMood('happy');

        if (nextFound.length === board.placements.length) {
          playCelebrationSound(soundEnabled);
          const alreadyDone = completedLevelIds.includes(activeLevel.id);
          const earnedXp = alreadyDone ? 8 : activeLevel.xpReward;
          const elapsedSeconds = Math.max(15, Math.round((Date.now() - startedAtRef.current) / 1000));
          setCompletedRewardXp(earnedXp);
          onCompleteLevel(activeLevel.id, earnedXp, elapsedSeconds);
        } else {
          playMatchPairSound(soundEnabled, nextFound.length - 1);
          window.setTimeout(() => setCompanionMood('idle'), 950);
        }

        speakItalian(matched.def.displayIt);
      } else {
        playWrongSound(soundEnabled);
        setWrongFlashCoords(coords.map(coordToKey));
        setCompanionMood('sad');
        window.setTimeout(() => {
          setWrongFlashCoords([]);
          setCompanionMood('idle');
        }, 420);
      }
    },
    [
      activeLevel.id,
      activeLevel.xpReward,
      board,
      completedLevelIds,
      foundWordIds,
      onCompleteLevel,
      soundEnabled,
    ]
  );

  // Resolve grid coordinate from pointer screen coordinates smoothly
  const getCoordFromClientPoint = useCallback(
    (clientX: number, clientY: number): GridCoord | null => {
      const gridEl = gridRef.current;
      if (!gridEl) return null;
      const rect = gridEl.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const relX = (clientX - rect.left) / rect.width;
      const relY = (clientY - rect.top) / rect.height;
      const col = Math.min(activeLevel.cols - 1, Math.max(0, Math.floor(relX * activeLevel.cols)));
      const row = Math.min(activeLevel.rows - 1, Math.max(0, Math.floor(relY * activeLevel.rows)));
      return { row, col };
    },
    [activeLevel.cols, activeLevel.rows]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleWindowPointerMove = (e: PointerEvent) => {
      const coord = getCoordFromClientPoint(e.clientX, e.clientY);
      if (!coord || !dragStart) return;
      if (coord.row !== dragStart.row || coord.col !== dragStart.col) {
        dragDidMoveRef.current = true;
      }
      if (!dragCurrent || coord.row !== dragCurrent.row || coord.col !== dragCurrent.col) {
        setDragCurrent(coord);
        playTilePopSound(soundEnabled, 1);
      }
    };

    const handleWindowPointerUp = () => {
      if (dragStart && dragCurrent && dragDidMoveRef.current) {
        const line = getSnappedLineCoords(
          dragStart,
          dragCurrent,
          activeLevel.rows,
          activeLevel.cols
        );
        evaluateSelection(line);
        setTapAnchor(null);
      } else if (dragStart && !dragDidMoveRef.current) {
        // User tapped a single cell -> engage or complete tap-to-select!
        if (!tapAnchor) {
          setTapAnchor(dragStart);
          playClickSound(soundEnabled);
        } else if (tapAnchor.row === dragStart.row && tapAnchor.col === dragStart.col) {
          setTapAnchor(null);
          playClickSound(soundEnabled);
        } else {
          const line = getSnappedLineCoords(
            tapAnchor,
            dragStart,
            activeLevel.rows,
            activeLevel.cols
          );
          evaluateSelection(line);
          setTapAnchor(null);
        }
      }
      setIsDragging(false);
      setDragStart(null);
      setDragCurrent(null);
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerUp);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
    };
  }, [
    activeLevel.cols,
    activeLevel.rows,
    dragCurrent,
    dragStart,
    evaluateSelection,
    getCoordFromClientPoint,
    isDragging,
    soundEnabled,
    tapAnchor,
  ]);

  const handleCellPointerDown = (coord: GridCoord, e: React.PointerEvent) => {
    if (isVictory) return;
    e.preventDefault();
    dragDidMoveRef.current = false;
    setDragStart(coord);
    setDragCurrent(coord);
    setIsDragging(true);
  };

  const handleCellKeyboardClick = (coord: GridCoord) => {
    // Support pure keyboard activation (Enter/Space on focused grid cell button)
    if (isVictory || isDragging) return;
    if (!tapAnchor) {
      setTapAnchor(coord);
      playClickSound(soundEnabled);
    } else if (tapAnchor.row === coord.row && tapAnchor.col === coord.col) {
      setTapAnchor(null);
      playClickSound(soundEnabled);
    } else {
      const line = getSnappedLineCoords(tapAnchor, coord, activeLevel.rows, activeLevel.cols);
      evaluateSelection(line);
      setTapAnchor(null);
    }
  };

  const handleRequestHint = () => {
    if (isVictory) return;
    const nextTier = Math.min(3, hintTier + 1) as 1 | 2 | 3;
    const hint = getWordSearchHint(board, foundWordIds, nextTier);
    if (!hint) return;
    playClickSound(soundEnabled);
    if (nextTier === 3 && hint.revealWordCoords) {
      evaluateSelection(hint.revealWordCoords);
    } else {
      setHintTier(nextTier);
      setActiveHint(hint);
    }
  };

  const filteredLevels = useMemo(() => {
    return WORD_SEARCH_LEVELS.filter((l) => {
      if (moduleFilter !== 'all' && l.moduleId !== moduleFilter) return false;
      if (difficultyFilter !== 'Wszystkie' && l.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [difficultyFilter, moduleFilter]);

  const activePoolForNext = filteredLevels.length > 0 ? filteredLevels : WORD_SEARCH_LEVELS;
  const currentPoolIdx = activePoolForNext.findIndex((l) => l.id === activeLevel.id);
  const nextLevel =
    currentPoolIdx >= 0 && currentPoolIdx < activePoolForNext.length - 1
      ? activePoolForNext[currentPoolIdx + 1]
      : activePoolForNext.find((l) => l.id !== activeLevel.id && !completedLevelIds.includes(l.id)) ?? null;

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-8 pt-2" data-testid="word-search-game">
      {/* Top Game Bar */}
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="ws-level-picker-toggle"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowLevelPicker((prev) => !prev);
            }}
            className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F4ECDC] dark:bg-[#241D17] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer tabular-nums"
          >
            <Grid3X3 className="w-4 h-4 text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
            <span>
              Poziom {activeLevel.number}/{WORD_SEARCH_LEVELS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              setBoardSeedCounter((c) => c + 1);
              resetCurrentBoard();
            }}
            aria-label="Resetuj planszę wykreślanki"
            className="btn-3d inline-flex items-center justify-center p-2 rounded-xl bg-[#FAF5EA] dark:bg-[#1E1914] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-3 text-[#5C4934] dark:text-[#D1C1AA] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Expandable 50-Level Selector Drawer */}
      {showLevelPicker && (
        <section
          className="mb-4 rounded-2xl dune-card p-4 animate-dune-card-enter"
          aria-label="Wybór poziomu wykreślanki"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
                Wybierz poziom Wykreślanki ({completedLevelIds.length}/{WORD_SEARCH_LEVELS.length})
              </h2>
              <p className="text-xs text-[#6B5A45] dark:text-[#B8A58C]">
                50 poziomów dopasowanych do modułów M1–M12 — od prostych siatek 6×6 po 9×9 ze skosami i wspak.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['Wszystkie', 'Łatwy', 'Średni', 'Trudny'] as const).map((diff) => {
                const active = difficultyFilter === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setDifficultyFilter(diff);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#C2621A] text-[#FAF5EA]'
                        : 'bg-[#EFE6D5] dark:bg-[#221C16] text-[#5C4934] dark:text-[#D1C1AA] border border-[#C8B594] dark:border-[#3A3024]'
                    }`}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>
          </div>

          {modules.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3 pb-2.5 border-b border-[#DFCFAE] dark:border-[#3A3024]">
              <button
                type="button"
                data-testid="ws-module-filter-all"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setModuleFilter('all');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                  moduleFilter === 'all'
                    ? 'bg-[#C2621A] text-[#FAF5EA]'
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
                    data-testid={`ws-module-filter-${mod.id}`}
                    title={`Moduł ${mod.number}: ${mod.title}`}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setModuleFilter(mod.id);
                    }}
                    className={`px-2 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#C2621A] text-[#FAF5EA]'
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

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 max-h-64 overflow-y-auto pr-1">
            {filteredLevels.map((lvl) => {
              const solved = completedLevelIds.includes(lvl.id);
              const isActive = lvl.id === activeLevel.id;
              const modNum = lvl.moduleId.replace('mod-', '');
              return (
                <button
                  key={lvl.id}
                  type="button"
                  data-testid={`ws-select-${lvl.id}`}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetCurrentBoard(lvl.id);
                    setShowLevelPicker(false);
                  }}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#C2621A]/15 border-[#C2621A] ring-2 ring-[#C2621A]/40'
                      : solved
                      ? 'bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/40'
                      : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#C8B594] dark:border-[#3A3024] hover:border-[#C2621A]'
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

      {/* Main Arena: Asymmetric Grid Left + Companion & Word List Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Grid Surface */}
        <section className="lg:col-span-7 rounded-3xl dune-card p-3.5 sm:p-5 relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#C2621A] dark:text-[#F59E0B]">
                Wykreślanka · Poziom {activeLevel.number} · {activeLevel.difficulty} ({activeLevel.rows}×{activeLevel.cols})
                {activeModuleMeta ? ` · Moduł ${activeModuleMeta.number}` : ''}
              </p>
              <h1 className="font-display text-lg sm:text-xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
                {activeLevel.titlePl}
              </h1>
            </div>
            <div className="text-right">
              <span className="inline-block px-2.5 py-1 rounded-xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#C8B594] dark:border-[#3A3024] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                {foundWordIds.length}/{board.placements.length} słów
              </span>
            </div>
          </div>

          <p className="text-xs text-[#6B5A45] dark:text-[#C8B594] mb-3">
            Przeciągnij palcem lub myszą po literach — albo kliknij pierwszą i ostatnią literę słowa.
          </p>

          {/* Interactive Touch/Mouse Grid */}
          <div className="w-full max-w-[390px] sm:max-w-[440px] mx-auto">
            <div
              ref={gridRef}
              data-testid="word-search-grid"
              className={`winter-ice-board grid ${getGridColsClass(activeLevel.cols)} gap-1 sm:gap-1.5 select-none touch-none p-2 rounded-2xl bg-[#EFE6D5]/90 dark:bg-[#120F0C] border-2 border-[#BBA47E] dark:border-[#4A3D2D]`}
            >
              {board.grid.map((rowArr, r) =>
                rowArr.map((letter, c) => {
                  const key = `${r},${c}`;
                  const isActiveDrag = activeSelectionKeys.has(key);
                  const foundPaletteIdx = foundCellPaletteMap.get(key);
                  const isWrongFlash = wrongFlashCoords.includes(key);
                  const isHintHighlight =
                    activeHint?.highlightCoord &&
                    activeHint.highlightCoord.row === r &&
                    activeHint.highlightCoord.col === c;
                  const isTapStart =
                    tapAnchor && tapAnchor.row === r && tapAnchor.col === c;
                  const isNewlyThawed = newlyThawedKeys.includes(key);
                  const isFoundCell = typeof foundPaletteIdx === 'number';
                  const isFrozenTile = !isFoundCell && !isActiveDrag && !isWrongFlash;

                  let cellClasses =
                    'winter-ice-tile bg-[#FAF5EA] dark:bg-[#211B16] text-[#1E1810] dark:text-[#F4ECE0] border-[#D8C7AB] dark:border-[#3A3024] hover:border-[#C2621A]';

                  if (isWrongFlash) {
                    cellClasses = 'bg-[#B91C1C] text-white border-[#7F1D1D] scale-95';
                  } else if (isActiveDrag) {
                    cellClasses =
                      'bg-[#C2621A] text-[#FAF5EA] border-[#9A481B] scale-[1.06] shadow-md z-10';
                  } else if (typeof foundPaletteIdx === 'number') {
                    cellClasses = FOUND_WORD_PALETTES[foundPaletteIdx];
                  } else if (isHintHighlight) {
                    cellClasses =
                      'bg-[#F59E0B] text-[#231B12] border-[#92400E] ring-2 ring-[#FBBF24] animate-pulse';
                  }

                  const compactText =
                    activeLevel.cols >= 9
                      ? 'text-xs sm:text-base'
                      : activeLevel.cols >= 8
                      ? 'text-sm sm:text-base'
                      : 'text-base sm:text-lg';

                  return (
                    <button
                      key={key}
                      type="button"
                      data-testid={`ws-cell-${r}-${c}`}
                      data-letter={letter}
                      aria-label={`Litera ${letter}, wiersz ${r + 1}, kolumna ${c + 1}`}
                      onPointerDown={(e) => handleCellPointerDown({ row: r, col: c }, e)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleCellKeyboardClick({ row: r, col: c });
                        }
                      }}
                      className={`aspect-square w-full min-h-[34px] flex items-center justify-center rounded-lg sm:rounded-xl border font-display font-black ${compactText} overflow-hidden transition-transform duration-100 cursor-pointer relative ${cellClasses} ${
                        isTapStart ? 'ring-2 ring-[#C2621A] dark:ring-[#F59E0B]' : ''
                      } ${isNewlyThawed ? 'animate-ice-thaw-pop z-10' : ''}`}
                    >
                      {/* Winter frost sheen on unfound ice tiles */}
                      {isFrozenTile && (
                        <svg
                          viewBox="0 0 48 48"
                          aria-hidden="true"
                          className="winter-only pointer-events-none absolute inset-0 w-full h-full"
                        >
                          <path d="M2 16 L22 2 L32 2 L2 26 Z" fill="#FFFFFF" fillOpacity="0.52" />
                          <path
                            d={getIceCrackPath(r * activeLevel.cols + c)}
                            fill="none"
                            stroke="#7DD3FC"
                            strokeWidth="1.2"
                            strokeOpacity="0.32"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                      {/* Bright cracking ice lines while actively building a word */}
                      {(isActiveDrag || isTapStart) && (
                        <svg
                          viewBox="0 0 48 48"
                          aria-hidden="true"
                          className="winter-only animate-ice-fracture-flash pointer-events-none absolute inset-0 w-full h-full"
                        >
                          <path
                            d={getIceCrackPath(r * activeLevel.cols + c)}
                            fill="none"
                            stroke="#E0F2FE"
                            strokeWidth="2.1"
                            strokeOpacity="0.82"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                      <span className={`relative z-10 ${isActiveDrag || isTapStart ? 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]' : ''}`}>{letter}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Live Feedback / Hint Strip */}
          {(activeHint || lastFoundBanner) && !isVictory && (
            <div
              className={`mt-3 px-3.5 py-2.5 rounded-xl border text-xs font-bold ${
                activeHint
                  ? 'bg-[#FEF3C7] dark:bg-[#2B200E] border-[#D97706] text-[#92400E] dark:text-[#FCD34D]'
                  : 'bg-[#DCFCE7] dark:bg-[#0B291B] border-[#15803D] text-[#14532D] dark:text-[#6EE7B7]'
              }`}
              role="status"
            >
              {activeHint ? activeHint.messagePl : lastFoundBanner}
            </div>
          )}

          {/* Victory Banner */}
          {isVictory && (
            <div
              data-testid="word-search-victory"
              className="mt-4 rounded-2xl bg-[#14532D] text-[#FAF5EA] p-4 border-2 border-[#34D399]/60 relative overflow-hidden animate-dune-card-enter"
            >
              <ConfettiBurst active />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-[#6EE7B7]">
                    Oaza zdobyta!
                  </p>
                  <h2 className="font-display text-lg font-black">
                    Wszystkie słowa z poziomu #{activeLevel.number} znalezione!
                  </h2>
                  <p className="text-xs text-[#DCFCE7] mt-0.5 tabular-nums">
                    Zdobyto +{completedRewardXp ?? activeLevel.xpReward} XP · {activeLevel.titlePl}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {nextLevel && (
                    <button
                      type="button"
                      data-testid="ws-next-level-btn"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        resetCurrentBoard(nextLevel.id);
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
                      setBoardSeedCounter((c) => c + 1);
                      resetCurrentBoard();
                    }}
                    className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5EA]/15 hover:bg-[#FAF5EA]/25 border border-[#FAF5EA]/40 text-xs font-extrabold text-[#FAF5EA] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Nowy układ</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right: Word Bank + Companion + Hint */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Companion Strip */}
          <div className="rounded-2xl dune-card p-4 flex items-center gap-3.5">
            <AnimatedCharacterSvg
              character={activeLevel.companion}
              mood={companionMood}
              className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 drop-shadow-[0_4px_8px_rgba(35,27,18,0.12)]"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#8E7554] dark:text-[#C8B594]">
                {activeLevel.themePl}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#1E1810] dark:text-[#F4ECE0] mt-0.5 leading-snug">
                {isVictory
                  ? 'Świetne oko! Kliknij dowolne słowo poniżej, aby posłuchać wymowy.'
                  : activeLevel.allowReverse
                  ? 'Uwaga: na tym poziomie słowa mogą biec także na skos i wspak!'
                  : activeLevel.allowDiagonal
                  ? 'Słowa mogą być ułożone poziomo, pionowo lub po skosie.'
                  : 'Znajdź wszystkie włoskie słowa z listy poniżej.'}
              </p>

              {!isVictory && (
                <button
                  type="button"
                  data-testid="ws-hint-btn"
                  onClick={handleRequestHint}
                  className="btn-3d mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] border border-[#92400E] border-b-3 text-xs font-black text-[#231B12] cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {hintTier === 0
                      ? 'Podpowiedź (kierunek)'
                      : hintTier === 1
                      ? 'Pokaż 1. literę'
                      : 'Odkryj całe słowo'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Target Word List */}
          <div className="rounded-2xl dune-card p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
                <span>Słowa do znalezienia</span>
              </h2>
              <span className="text-xs font-bold text-[#6B5A45] dark:text-[#B8A58C] tabular-nums">
                +{activeLevel.xpReward} XP
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {board.placements.map((placement) => {
                const isFound = foundWordIds.includes(placement.def.id);
                const colorIdx = foundWordColors[placement.def.id];
                const isHintTarget = activeHint?.wordId === placement.def.id;

                return (
                  <div
                    key={placement.def.id}
                    data-testid={`ws-word-${placement.def.id}`}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-all ${
                      isFound
                        ? 'bg-[#15803D]/12 dark:bg-[#15803D]/20 border-[#15803D]/40'
                        : isHintTarget
                        ? 'bg-[#FEF3C7] dark:bg-[#2B200E] border-[#D97706]'
                        : 'bg-[#FAF5EA] dark:bg-[#1E1914] border-[#D8C7AB] dark:border-[#3A3024]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isFound && typeof colorIdx === 'number' && (
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                              FOUND_WORD_PALETTES[colorIdx].split(' ')[0]
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`font-display text-sm font-black tracking-wide ${
                            isFound
                              ? 'line-through text-[#15803D] dark:text-[#34D399]'
                              : 'text-[#1E1810] dark:text-[#F4ECE0]'
                          }`}
                        >
                          {placement.def.displayIt.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#6B5A45] dark:text-[#C8B594] truncate">
                        {placement.def.translationPl}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setCompanionMood('speaking');
                        speakItalian(placement.def.displayIt, () => setCompanionMood('idle'));
                      }}
                      aria-label={`Posłuchaj wymowy słowa ${placement.def.displayIt}`}
                      className="p-2 rounded-lg bg-[#EFE6D5] dark:bg-[#282019] hover:bg-[#E4D5BC] dark:hover:bg-[#342920] text-[#5C4934] dark:text-[#D1C1AA] cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
