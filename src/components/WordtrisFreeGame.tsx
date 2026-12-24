import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { CourseLanguageId, CourseModule, ThemeMode } from '../types/course';
import {
  FREE_COLS,
  FREE_ROWS,
  WordtrisBoard,
  WordtrisBoardMatch,
  WordtrisFreeLevel,
  buildWordtrisDictionary,
  clearBoardMatches,
  createEmptyBoard,
  extractWordtrisEntries,
  findBoardWords,
  findDropRow,
  pickNextFreeLetter,
  placeFreeTile,
} from '../utils/wordtrisLogic';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { speakItalian } from '../utils/speech';
import {
  playCelebrationSound,
  playClickSound,
  playCorrectSound,
  playTilePopSound,
  playWrongSound,
} from '../utils/soundEffects';

interface WordtrisFreeGameProps {
  modules: CourseModule[];
  activeModuleId?: string;
  initialModuleFilter?: string;
  levels: WordtrisFreeLevel[];
  courseId: CourseLanguageId;
  theme?: ThemeMode;
  completedLevelIds: string[];
  soundEnabled: boolean;
  onCompleteLevel: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onBackToHub: () => void;
}

const isVowelChar = (ch: string) => /^[AEIOUY]$/.test(ch.toUpperCase());

function getFreeSkin(courseId: CourseLanguageId, theme?: ThemeMode) {
  if (theme === 'winter') {
    return {
      label: 'Lodowa Kraina',
      boardBg: 'border-[#38BDF8]/60 bg-gradient-to-b from-[#0C2D46] via-[#174A6E] to-[#0A253A]',
      fallingVowel: 'bg-gradient-to-b from-[#67E8F9] to-[#06B6D4] border-[#E0F2FE] text-[#082F49] shadow-[0_2px_0_#0E7490]',
      fallingCons: 'bg-gradient-to-b from-[#E0F2FE] to-[#93C5FD] border-white text-[#0C4A6E] shadow-[0_2px_0_#1E40AF]',
      placedVowel: 'bg-[#CFFAFE] border-[#67E8F9] text-[#0E7490]',
      placedCons: 'bg-[#F0F9FF] border-[#BAE6FD] text-[#0C4A6E]',
      ghostCell: 'bg-[#38BDF8]/20 border-[#7DD3FC]/55 border-dashed text-sky-100/75',
    };
  }
  if (theme === 'duo') {
    return {
      label: 'Styl Duo',
      boardBg: 'border-[#58CC02] bg-gradient-to-b from-[#134E4A] via-[#166534] to-[#14532D]',
      fallingVowel: 'bg-gradient-to-b from-[#A3E635] to-[#58CC02] border-[#ECFCCB] text-[#14532D] shadow-[0_2px_0_#3F8E02]',
      fallingCons: 'bg-gradient-to-b from-white to-[#E2E8F0] border-white text-[#1E293B] shadow-[0_2px_0_#64748B]',
      placedVowel: 'bg-[#D7FFB8] border-[#58CC02] text-[#3B8602]',
      placedCons: 'bg-white border-[#E5E5E5] text-[#3C3C3C]',
      ghostCell: 'bg-[#58CC02]/20 border-[#A3E635]/60 border-dashed text-lime-100/80',
    };
  }
  if (theme === 'dark') {
    return {
      label: 'Nocna Pustynia',
      boardBg: 'border-[#F59E0B]/40 bg-gradient-to-b from-[#120E0B] via-[#1E1712] to-[#0D0A08]',
      fallingVowel: 'bg-gradient-to-b from-[#FBBF24] to-[#D97706] border-[#FEF3C7] text-[#1E140E] shadow-[0_2px_0_#92400E]',
      fallingCons: 'bg-gradient-to-b from-[#3A3024] to-[#261F18] border-[#6B5A45] text-[#F4ECE0] shadow-[0_2px_0_#120E0B]',
      placedVowel: 'bg-[#78350F] border-[#F59E0B] text-[#FEF3C7]',
      placedCons: 'bg-[#2C241C] border-[#4A3D2D] text-[#F4ECE0]',
      ghostCell: 'bg-[#F59E0B]/15 border-[#F59E0B]/45 border-dashed text-amber-200/70',
    };
  }
  if (courseId === 'en') {
    return {
      label: 'Londyńskie Metro',
      boardBg: 'border-[#38BDF8]/45 bg-gradient-to-b from-[#0B1D31] via-[#133252] to-[#081524]',
      fallingVowel: 'bg-gradient-to-b from-[#FCD34D] to-[#D97706] border-[#FEF3C7] text-[#1E1810] shadow-[0_2px_0_#92400E]',
      fallingCons: 'bg-gradient-to-b from-[#F8FAFC] to-[#CBD5E1] border-white text-[#0F172A] shadow-[0_2px_0_#475569]',
      placedVowel: 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]',
      placedCons: 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]',
      ghostCell: 'bg-[#38BDF8]/20 border-[#38BDF8]/50 border-dashed text-sky-200/70',
    };
  }
  return {
    label: 'Rzymska Kawiarnia',
    boardBg: 'border-[#D97706]/50 bg-gradient-to-b from-[#261711] via-[#3A2218] to-[#1D120D]',
    fallingVowel: 'bg-gradient-to-b from-[#FBBF24] to-[#C2621A] border-[#FEF3C7] text-[#1E140E] shadow-[0_2px_0_#7C2D12]',
    fallingCons: 'bg-gradient-to-b from-[#FAF5EA] to-[#E5D5B9] border-[#FFFDF7] text-[#2A1B12] shadow-[0_2px_0_#8C6F4D]',
    placedVowel: 'bg-[#FDE68A] border-[#F59E0B]/80 text-[#78350F]',
    placedCons: 'bg-[#FAF5EA] border-[#D6C6AA] text-[#2A1B12]',
    ghostCell: 'bg-[#F59E0B]/20 border-[#FBBF24]/50 border-dashed text-amber-100/75',
  };
}

export const WordtrisFreeGame: React.FC<WordtrisFreeGameProps> = ({
  modules,
  initialModuleFilter = 'all',
  levels,
  courseId,
  theme,
  completedLevelIds,
  soundEnabled,
  onCompleteLevel,
  onBackToHub,
}) => {
  const skin = getFreeSkin(courseId, theme);
  const langLabel = courseId === 'en' ? 'Angielski' : 'Włoski';
  const langShort = courseId === 'en' ? 'ENG' : 'WŁ';

  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter);
  const [board, setBoard] = useState<WordtrisBoard>(() => createEmptyBoard());
  const [fallingLetter, setFallingLetter] = useState('A');
  const [nextLetter, setNextLetter] = useState('E');
  const [fallingCol, setFallingCol] = useState(Math.floor(FREE_COLS / 2));
  const [fallingRow, setFallingRow] = useState(0);
  const [score, setScore] = useState(0);
  const [wordsFound, setWordsFound] = useState(0);
  const [foundHistory, setFoundHistory] = useState<Array<{ display: string; polish: string }>>([]);
  const [combo, setCombo] = useState(0);
  const [paused, setPaused] = useState(false);
  const [endlessMode, setEndlessMode] = useState(false);
  const [phase, setPhase] = useState<'playing' | 'clearing' | 'victory' | 'gameover'>('playing');
  const [highlightedCells, setHighlightedCells] = useState<Set<string>>(() => new Set());
  const [lastMatchBanner, setLastMatchBanner] = useState<string | null>(null);
  const [floatingWord, setFloatingWord] = useState<{
    id: number;
    word: string;
    polish: string;
    points: number;
  } | null>(null);
  const seedRef = useRef(1);
  const startedAtRef = useRef(Date.now());
  const levelAwardedRef = useRef(false);
  const wordsFoundRef = useRef(0);
  const cascadeTimerRef = useRef<number | null>(null);
  const floatSeqRef = useRef(1);

  useEffect(() => {
    return () => {
      if (cascadeTimerRef.current !== null) {
        window.clearTimeout(cascadeTimerRef.current);
      }
    };
  }, []);

  // Full dictionary of course words + everyday short words in the active course language
  const dictionary = useMemo(
    () => buildWordtrisDictionary(extractWordtrisEntries(modules, 3, 7), courseId),
    [courseId, modules]
  );

  const activeLevel = useMemo(
    () => levels.find((l) => l.id === selectedLevelId) ?? null,
    [levels, selectedLevelId]
  );

  // Lock background page scroll while full-screen game is active
  useEffect(() => {
    if (!activeLevel) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeLevel]);

  const filteredLevels = useMemo(
    () =>
      moduleFilter === 'all'
        ? levels
        : levels.filter((l) => l.moduleId === moduleFilter),
    [levels, moduleFilter]
  );

  const spawnNext = useCallback(
    (lvl: WordtrisFreeLevel, queued?: string) => {
      seedRef.current += 1;
      const useLetter =
        queued ?? pickNextFreeLetter(lvl.featuredWords, seedRef.current, courseId, 'pl-to-target');
      seedRef.current += 1;
      const upcoming = pickNextFreeLetter(
        lvl.featuredWords,
        seedRef.current,
        courseId,
        'pl-to-target'
      );
      setFallingLetter(useLetter);
      setNextLetter(upcoming);
      setFallingCol(Math.floor(FREE_COLS / 2));
      setFallingRow(0);
    },
    [courseId]
  );

  const startLevel = useCallback(
    (lvl: WordtrisFreeLevel) => {
      playClickSound(soundEnabled);
      if (cascadeTimerRef.current !== null) {
        window.clearTimeout(cascadeTimerRef.current);
        cascadeTimerRef.current = null;
      }
      startedAtRef.current = Date.now();
      levelAwardedRef.current = false;
      wordsFoundRef.current = 0;
      seedRef.current = lvl.number * 53 + 7;
      setSelectedLevelId(lvl.id);
      setBoard(createEmptyBoard());
      setScore(0);
      setWordsFound(0);
      setFoundHistory([]);
      setCombo(0);
      setPaused(false);
      setEndlessMode(false);
      setHighlightedCells(new Set());
      setLastMatchBanner(null);
      setPhase('playing');
      spawnNext(lvl);
    },
    [soundEnabled, spawnNext]
  );

  const resolveCascades = useCallback(
    (startBoard: WordtrisBoard, lvl: WordtrisFreeLevel, baseCombo: number) => {
      const matches: WordtrisBoardMatch[] = findBoardWords(startBoard, dictionary, 3);
      if (matches.length === 0) {
        setCombo(0);
        setPhase('playing');
        spawnNext(lvl, nextLetter);
        return;
      }

      const nextCombo = baseCombo + 1;
      const cellSet = new Set<string>();
      matches.forEach((m) => m.coords.forEach((pt) => cellSet.add(`${pt.row},${pt.col}`)));
      setHighlightedCells(cellSet);
      setPhase('clearing');
      setCombo(nextCombo);

      const first = matches[0];
      const earned =
        matches.reduce((acc, m) => acc + m.normalized.length * 12, 0) * Math.min(nextCombo, 4);
      setScore((s) => s + earned);
      setLastMatchBanner(
        `${first.display} = ${first.polish}${nextCombo > 1 ? ` (×${nextCombo}!)` : ''} +${earned}`
      );
      floatSeqRef.current += 1;
      const fid = floatSeqRef.current;
      setFloatingWord({ id: fid, word: first.display, polish: first.polish, points: earned });
      window.setTimeout(() => {
        setFloatingWord((curr) => (curr && curr.id === fid ? null : curr));
      }, 1450);
      setFoundHistory((prev) =>
        [...matches.map((m) => ({ display: m.display, polish: m.polish })), ...prev].slice(0, 6)
      );
      playCorrectSound(soundEnabled, nextCombo);
      speakItalian(first.display.toLowerCase(), undefined, { rate: 0.92 });

      if (cascadeTimerRef.current !== null) {
        window.clearTimeout(cascadeTimerRef.current);
      }
      cascadeTimerRef.current = window.setTimeout(() => {
        cascadeTimerRef.current = null;
        const cleared = clearBoardMatches(startBoard, matches);
        setBoard(cleared.board);
        setHighlightedCells(new Set());

        const updated = wordsFoundRef.current + matches.length;
        wordsFoundRef.current = updated;
        setWordsFound(updated);

        if (!endlessMode && !levelAwardedRef.current && updated >= lvl.goalWords) {
          levelAwardedRef.current = true;
          const secs = Math.max(5, Math.round((Date.now() - startedAtRef.current) / 1000));
          playCelebrationSound(soundEnabled);
          setPhase('victory');
          onCompleteLevel(lvl.id, lvl.xpReward, secs);
        } else {
          resolveCascades(cleared.board, lvl, nextCombo);
        }
      }, 600);
    },
    [dictionary, endlessMode, nextLetter, onCompleteLevel, soundEnabled, spawnNext]
  );

  const dropCurrentTile = useCallback(
    (colToDrop: number) => {
      if (!activeLevel || phase !== 'playing') return;
      setFallingCol(colToDrop);
      const result = placeFreeTile(board, colToDrop, fallingLetter);
      if (result.overflow) {
        playWrongSound(soundEnabled);
        setPhase('gameover');
        return;
      }
      playTilePopSound(soundEnabled, 0);
      setBoard(result.board);
      resolveCascades(result.board, activeLevel, 0);
    },
    [activeLevel, board, fallingLetter, phase, resolveCascades, soundEnabled]
  );

  const ghostRow = useMemo(() => findDropRow(board, fallingCol), [board, fallingCol]);

  // Gravity tick (single-step setTimeout avoids side effects inside state updater functions)
  useEffect(() => {
    if (!activeLevel || phase !== 'playing' || paused) return;
    const limit = ghostRow >= 0 ? ghostRow : FREE_ROWS - 1;
    const timer = window.setTimeout(() => {
      if (fallingRow >= limit) {
        dropCurrentTile(fallingCol);
      } else {
        setFallingRow((prev) => prev + 1);
      }
    }, activeLevel.speedMs);
    return () => window.clearTimeout(timer);
  }, [activeLevel, dropCurrentTile, fallingCol, fallingRow, ghostRow, paused, phase]);

  // Keyboard support for desktop players
  useEffect(() => {
    if (!activeLevel || phase !== 'playing' || paused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFallingCol((c) => Math.max(0, c - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFallingCol((c) => Math.min(FREE_COLS - 1, c + 1));
      } else if (e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        dropCurrentTile(fallingCol);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLevel, dropCurrentTile, fallingCol, paused, phase]);

  // Level selector
  if (!activeLevel) {
    const doneCount = filteredLevels.filter((l) => completedLevelIds.includes(l.id)).length;
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 space-y-5" data-testid="wordtris-free-levels">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToHub}
            className="btn-3d inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-2xl border-2 border-b-[4px] border-[#D6C6AA] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] text-sm font-black cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Mini-gry</span>
          </button>
          <span className="text-sm font-black text-[#7E22CE] dark:text-[#C084FC]">
            {doneCount}/{filteredLevels.length} ukończone
          </span>
        </div>

        <section className="rounded-2xl border-2 border-b-[5px] bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#A855F7] border-[#4C1D95] dark:from-[#2E1065] dark:via-[#4C1D95] dark:to-[#6D28D9] dark:border-[#1E0A42] duo:from-[#3F9402] duo:via-[#58CC02] duo:to-[#70DB1F] duo:border-[#3E8E02] winter:from-[#0C4A6E] winter:via-[#0284C7] winter:to-[#38BDF8] winter:border-[#7DD3FC] winter:border-b-[#075985] text-white p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-[0.12em] text-purple-100 duo:text-[#ECFCCB] winter:text-[#E0F2FE]">
              Wariant B · {langLabel}
            </p>
            <h1 className="font-display text-2xl font-black mt-0.5">Wordtris (Swobodny)</h1>
            <p className="text-sm text-white/90 mt-1">
              Pełny ekran, bez narzuconych haseł: układaj dowolne słowa ({langLabel.toLowerCase()}, od 3 liter) poziomo lub pionowo w każdą stronę.
            </p>
          </div>
          <AnimatedCharacterSvg character="sofia" mood="happy" className="w-20 h-22 shrink-0" />
        </section>

        {modules.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setModuleFilter('all')}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-black cursor-pointer border-2 ${
                moduleFilter === 'all'
                  ? 'bg-[#7C3AED] border-[#4C1D95] text-white'
                  : 'bg-[#FAF5EA] dark:bg-[#171310] border-[#D6C6AA] dark:border-[#3A3024]'
              }`}
            >
              Wszystkie
            </button>
            {modules.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModuleFilter(m.id)}
                className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-black cursor-pointer border-2 ${
                  moduleFilter === m.id
                    ? 'bg-[#7C3AED] border-[#4C1D95] text-white'
                    : 'bg-[#FAF5EA] dark:bg-[#171310] border-[#D6C6AA] dark:border-[#3A3024]'
                }`}
              >
                M{m.number}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredLevels.map((lvl) => {
            const done = completedLevelIds.includes(lvl.id);
            return (
              <button
                key={lvl.id}
                type="button"
                data-testid={`wordtris-free-level-${lvl.number}`}
                onClick={() => startLevel(lvl)}
                className="btn-3d text-left p-4 rounded-2xl border-2 border-b-[4px] bg-[#FAF5EA] dark:bg-[#171310] border-[#D6C6AA] dark:border-[#3A3024] hover:border-[#7C3AED] flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-[#7C3AED] dark:text-[#C084FC]">
                      Poziom {lvl.number} · +{lvl.xpReward} XP
                    </span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />}
                  </div>
                  <p className="font-display font-black text-base mt-0.5 truncate">{lvl.titlePl}</p>
                  <p className="text-xs text-[#665847] dark:text-[#A89B87] truncate">
                    Cel: {lvl.goalWords} dowolne słowa · {lvl.themePl}
                  </p>
                </div>
                <Play className="w-5 h-5 text-[#7C3AED] shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Full-Screen Active Free Wordtris
  return (
    <div
      className="fixed inset-0 z-[70] h-[100dvh] w-full flex flex-col overflow-hidden bg-[#F4ECDC] dark:bg-[#14100C] text-[#1E1810] dark:text-[#F4ECE0]"
      data-testid="wordtris-free-game"
    >
      {/* Top HUD Bar */}
      <div className="shrink-0 w-full max-w-md mx-auto px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSelectedLevelId(null)}
          className="btn-3d inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-xl border-2 border-b-[3px] border-[#D6C6AA] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] text-xs font-black cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Poziomy</span>
        </button>

        <span className="px-2.5 py-1 rounded-lg bg-[#F3E8FF] dark:bg-[#2E1065]/60 text-[#6D28D9] dark:text-[#DDD6FE] text-[10px] font-black uppercase tracking-wider">
          Swobodny · {langShort}
        </span>

        <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
          <span className="text-[#7C3AED] dark:text-[#C084FC]" data-testid="wt-free-words">
            {wordsFound}/{endlessMode ? '∞' : activeLevel.goalWords}
          </span>
          <span className="text-[#B45309] dark:text-[#FBBF24]" data-testid="wt-free-score">
            {score}
          </span>
          {combo > 1 && <span className="text-[#15803D]">×{combo}</span>}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Wznów' : 'Pauza'}
            className="w-9 h-9 rounded-xl border-2 border-[#D6C6AA] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] inline-flex items-center justify-center cursor-pointer"
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Victory */}
      {phase === 'victory' && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-b-[5px] border-[#15803D] bg-[#F0FDF4] dark:bg-[#10291B] p-6 text-center space-y-4">
            <AnimatedCharacterSvg character={activeLevel.companion} mood="happy" className="w-28 h-30 mx-auto" />
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#15803D]">
                <Trophy className="w-4 h-4" />
                <span>Cel osiągnięty!</span>
              </p>
              <h2 className="font-display text-2xl font-black mt-1">
                {wordsFound} słów · {score} pkt
              </h2>
              <p className="text-sm mt-1">Zdobywasz +{activeLevel.xpReward} XP i ziarna kawy!</p>
            </div>
            <div className="flex flex-wrap gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => {
                  setEndlessMode(true);
                  setPhase('playing');
                  spawnNext(activeLevel);
                }}
                className="btn-3d px-5 py-3.5 min-h-[52px] rounded-2xl border-2 border-b-[4px] border-[#4C1D95] bg-[#7C3AED] text-white font-black text-sm cursor-pointer"
              >
                Graj dalej (∞)
              </button>
              <button
                type="button"
                onClick={() => setSelectedLevelId(null)}
                className="btn-3d px-5 py-3.5 min-h-[52px] rounded-2xl border-2 border-b-[4px] border-[#14532D] bg-[#15803D] text-white font-black text-sm cursor-pointer"
              >
                Wybierz poziom
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over */}
      {phase === 'gameover' && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-b-[5px] border-[#DC2626] bg-[#FEF2F2] dark:bg-[#2F1515] p-6 text-center space-y-4">
            <AnimatedCharacterSvg character={activeLevel.companion} mood="thinking" className="w-24 h-26 mx-auto" />
            <div>
              <h2 className="font-display text-2xl font-black text-[#991B1B] dark:text-[#FCA5A5]">
                Plansza pełna!
              </h2>
              <p className="text-sm mt-1">
                Ułożyłeś <strong>{wordsFound}</strong> słów ({score} pkt).
              </p>
            </div>
            <button
              type="button"
              onClick={() => startLevel(activeLevel)}
              className="btn-3d px-6 py-3.5 min-h-[52px] rounded-2xl border-2 border-b-[4px] border-[#991B1B] bg-[#DC2626] text-white font-black text-sm cursor-pointer inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Zagraj ponownie</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Full-Screen Free Gameplay */}
      {(phase === 'playing' || phase === 'clearing') && (
        <div className="flex-1 min-h-0 w-full max-w-md mx-auto px-3 pb-3 flex flex-col gap-1.5">
          {/* Clean Top Info Strip (NO forced word — any valid word counts!) */}
          <div className="shrink-0 rounded-2xl border-2 border-[#D6C6AA] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] px-3 py-2 flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm sm:text-base font-black text-[#1E1810] dark:text-[#F4ECE0] leading-tight">
                Dowolne słowo ({langLabel.toLowerCase()})
              </p>
              <p className="text-[11px] font-semibold text-[#665847] dark:text-[#A89B87] leading-snug">
                Od 3 liter · poziomo i pionowo (w każdą stronę)
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex flex-col items-center">
                <span className="text-[8px] font-black uppercase text-[#8E7E69] leading-none mb-0.5">
                  Dalej
                </span>
                <div
                  data-testid="wt-free-next"
                  className={`w-9 h-9 rounded-lg border-2 font-display font-black text-base flex items-center justify-center ${
                    isVowelChar(nextLetter) ? skin.fallingVowel : skin.fallingCons
                  }`}
                >
                  {nextLetter}
                </div>
              </div>
            </div>
          </div>

          {/* Slim reserved match status strip */}
          <div className="shrink-0 h-6 flex items-center justify-center">
            {lastMatchBanner ? (
              <div
                role="status"
                className="px-3 py-0.5 rounded-full bg-[#FEF3C7] dark:bg-[#451A03] border border-[#D97706] text-[11px] font-black text-[#92400E] dark:text-[#FDE68A] truncate max-w-full"
              >
                <Sparkles className="inline w-3 h-3 mr-1" />
                {lastMatchBanner}
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-[#8E7E69]">
                Dotknij kolumnę, aby zrzucić literę
              </span>
            )}
          </div>

          {/* Full-Height Tall 16-Row Tap-to-Drop Shaft with Theme Skin & Floating Polish Translation */}
          <div
            data-testid="wt-free-board"
            className={`relative flex-1 min-h-0 flex flex-col rounded-2xl border-2 p-1.5 shadow-inner select-none ${skin.boardBg}`}
          >
            <div
              aria-hidden="true"
              className="shrink-0 flex items-center justify-center pb-1 text-[9px] font-black uppercase tracking-[0.16em] text-white/45"
            >
              {skin.label}
            </div>

            {floatingWord && (
              <div
                key={floatingWord.id}
                aria-hidden="true"
                className="animate-wt-float-up pointer-events-none absolute top-[38%] left-1/2 z-30 px-3.5 py-2 rounded-2xl bg-[#FAF5EA]/96 border-2 border-[#F59E0B] shadow-xl text-center whitespace-nowrap"
              >
                <p className="font-display font-black text-sm text-[#1E1810] leading-tight">
                  {floatingWord.word} = {floatingWord.polish}
                </p>
                <p className="text-[11px] font-black text-[#15803D]">
                  +{floatingWord.points} pkt
                </p>
              </div>
            )}

            <div
              className="flex-1 min-h-0 grid gap-[2px]"
              style={{
                gridTemplateColumns: `repeat(${FREE_COLS}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${FREE_ROWS}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: FREE_ROWS }).map((_, r) =>
                Array.from({ length: FREE_COLS }).map((__, c) => {
                  const cell = board[r][c];
                  const isFalling =
                    phase === 'playing' && r === fallingRow && c === fallingCol && !cell;
                  const isGhost =
                    phase === 'playing' &&
                    r === ghostRow &&
                    c === fallingCol &&
                    !isFalling &&
                    !cell;
                  const isMatched = highlightedCells.has(`${r},${c}`);
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      data-testid={r === FREE_ROWS - 1 ? `wt-free-col-${c}` : undefined}
                      onMouseEnter={() => setFallingCol(c)}
                      onClick={() => dropCurrentTile(c)}
                      aria-label={`Upuść w kolumnie ${c + 1}`}
                      className={`h-full w-full rounded-[5px] border font-display font-black text-xs sm:text-sm flex items-center justify-center cursor-pointer transition-all ${
                        isMatched
                          ? 'bg-[#FACC15] border-white text-[#1E1810] scale-105 shadow-md'
                          : isFalling
                          ? isVowelChar(fallingLetter)
                            ? skin.fallingVowel
                            : skin.fallingCons
                          : cell
                          ? isVowelChar(cell)
                            ? skin.placedVowel
                            : skin.placedCons
                          : isGhost
                          ? skin.ghostCell
                          : c === fallingCol
                          ? 'bg-white/[0.09] border-white/[0.10]'
                          : 'bg-white/[0.025] border-white/[0.045] hover:bg-white/[0.07]'
                      }`}
                    >
                      {isFalling ? fallingLetter : cell ?? (isGhost ? fallingLetter : '')}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Slim bottom found-words ticker (tap to hear pronunciation) */}
          <div className="shrink-0 min-h-[30px] flex items-center justify-center gap-1.5 flex-wrap pt-0.5">
            {foundHistory.length > 0 ? (
              foundHistory.slice(0, 4).map((item, idx) => (
                <button
                  key={`${item.display}-${idx}`}
                  type="button"
                  onClick={() => speakItalian(item.display.toLowerCase(), undefined, { rate: 0.9 })}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#DCFCE7] dark:bg-[#143320] text-[#14532D] dark:text-[#A7F3D0] text-[10px] font-bold cursor-pointer"
                >
                  <Volume2 className="w-2.5 h-2.5" />
                  <span>
                    {item.display} = {item.polish}
                  </span>
                </button>
              ))
            ) : (
              <span className="text-[10px] font-semibold text-[#8E7E69]">
                Układaj dowolne słowa — kaskady dają bonus ×2, ×3!
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
