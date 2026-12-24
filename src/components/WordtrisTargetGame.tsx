import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { CourseLanguageId, CourseModule, ThemeMode } from '../types/course';
import {
  TARGET_MAX_LIVES,
  TARGET_ROWS,
  WordtrisDirection,
  WordtrisTargetLevel,
  evaluateTargetLanding,
  evaluateTargetTrash,
  getWordtrisPromptPair,
  pickNextTargetLetter,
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

interface WordtrisTargetGameProps {
  modules: CourseModule[];
  activeModuleId?: string;
  initialModuleFilter?: string;
  levels: WordtrisTargetLevel[];
  courseId: CourseLanguageId;
  theme?: ThemeMode;
  completedLevelIds: string[];
  soundEnabled: boolean;
  onCompleteLevel: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onBackToHub: () => void;
}

const isVowelChar = (ch: string) => /^[AEIOUY]$/.test(ch.toUpperCase());

function getTargetSkin(courseId: CourseLanguageId, theme?: ThemeMode) {
  if (theme === 'winter') {
    return {
      label: 'Lodowa Kraina',
      boardBg: 'border-[#38BDF8]/60 bg-gradient-to-b from-[#0C2D46] via-[#174A6E] to-[#0A253A]',
      slotBorder: 'border-[#7DD3FC]/45',
      vowelTile: 'bg-gradient-to-b from-[#67E8F9] to-[#06B6D4] border-[#E0F2FE] text-[#082F49] shadow-[0_2px_0_#0E7490]',
      consonantTile: 'bg-gradient-to-b from-[#E0F2FE] to-[#93C5FD] border-white text-[#0C4A6E] shadow-[0_2px_0_#1E40AF]',
      hintCell: 'bg-[#38BDF8]/25 border-[#7DD3FC]/70',
      laneCell: 'bg-[#E0F2FE]/[0.11] border-[#BAE6FD]/[0.15]',
    };
  }
  if (theme === 'duo') {
    return {
      label: 'Styl Duo',
      boardBg: 'border-[#1CB0F6] bg-gradient-to-b from-[#0369A1] via-[#0284C7] to-[#075985]',
      slotBorder: 'border-[#A3E635]/55',
      vowelTile: 'bg-gradient-to-b from-[#A3E635] to-[#58CC02] border-[#ECFCCB] text-[#14532D] shadow-[0_2px_0_#3F8E02]',
      consonantTile: 'bg-gradient-to-b from-white to-[#E2E8F0] border-white text-[#1E293B] shadow-[0_2px_0_#64748B]',
      hintCell: 'bg-[#58CC02]/30 border-[#A3E635]/80',
      laneCell: 'bg-white/[0.13] border-white/[0.18]',
    };
  }
  if (theme === 'dark') {
    return {
      label: 'Nocna Pustynia',
      boardBg: 'border-[#F59E0B]/40 bg-gradient-to-b from-[#120E0B] via-[#1E1712] to-[#0D0A08]',
      slotBorder: 'border-[#F59E0B]/40',
      vowelTile: 'bg-gradient-to-b from-[#FBBF24] to-[#D97706] border-[#FEF3C7] text-[#1E140E] shadow-[0_2px_0_#92400E]',
      consonantTile: 'bg-gradient-to-b from-[#3A3024] to-[#261F18] border-[#6B5A45] text-[#F4ECE0] shadow-[0_2px_0_#120E0B]',
      hintCell: 'bg-[#F59E0B]/22 border-[#FBBF24]/60',
      laneCell: 'bg-[#F5E4C3]/[0.08] border-[#FDE68A]/[0.10]',
    };
  }
  if (courseId === 'en') {
    return {
      label: 'Londyńskie Metro',
      boardBg: 'border-[#38BDF8]/45 bg-gradient-to-b from-[#0B1D31] via-[#133252] to-[#081524]',
      slotBorder: 'border-[#F59E0B]/45',
      vowelTile: 'bg-gradient-to-b from-[#FCD34D] to-[#D97706] border-[#FEF3C7] text-[#1E1810] shadow-[0_2px_0_#92400E]',
      consonantTile: 'bg-gradient-to-b from-[#F8FAFC] to-[#CBD5E1] border-white text-[#0F172A] shadow-[0_2px_0_#475569]',
      hintCell: 'bg-[#FBBF24]/25 border-[#FBBF24]/65',
      laneCell: 'bg-white/[0.11] border-white/[0.14]',
    };
  }
  return {
    label: 'Rzymska Kawiarnia',
    boardBg: 'border-[#D97706]/50 bg-gradient-to-b from-[#261711] via-[#3A2218] to-[#1D120D]',
    slotBorder: 'border-[#FBBF24]/45',
    vowelTile: 'bg-gradient-to-b from-[#FBBF24] to-[#C2621A] border-[#FEF3C7] text-[#1E140E] shadow-[0_2px_0_#7C2D12]',
    consonantTile: 'bg-gradient-to-b from-[#FAF5EA] to-[#E5D5B9] border-[#FFFDF7] text-[#2A1B12] shadow-[0_2px_0_#8C6F4D]',
    hintCell: 'bg-[#FBBF24]/25 border-[#FDE68A]/70',
    laneCell: 'bg-[#FEF3C7]/[0.10] border-[#FDE68A]/[0.12]',
  };
}

export const WordtrisTargetGame: React.FC<WordtrisTargetGameProps> = ({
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
  const skin = getTargetSkin(courseId, theme);
  const targetLangShort = courseId === 'en' ? 'ANG' : 'WŁ';
  const [direction, setDirection] = useState<WordtrisDirection>('pl-to-target');
  const [selectedLevelId, setSelectedLevelId] = useState<string | null>(null);
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter);
  const [wordIndex, setWordIndex] = useState(0);
  const [filledSlots, setFilledSlots] = useState<boolean[]>([]);
  const [fallingLetter, setFallingLetter] = useState('A');
  const [nextLetter, setNextLetter] = useState('E');
  const [fallingCol, setFallingCol] = useState(0);
  const [fallingRow, setFallingRow] = useState(0);
  const [lives, setLives] = useState(TARGET_MAX_LIVES);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showHintCol, setShowHintCol] = useState<number | null>(null);
  const [hintTrash, setHintTrash] = useState(false);
  const [trashedCount, setTrashedCount] = useState(0);
  const [phase, setPhase] = useState<'playing' | 'word-clear' | 'victory' | 'gameover'>('playing');
  const [statusMsg, setStatusMsg] = useState<{ text: string; tone: 'ok' | 'err' | 'info' } | null>(null);
  const [shakeBoard, setShakeBoard] = useState(false);
  const [trashPopup, setTrashPopup] = useState<{ id: number; text: string } | null>(null);
  const spawnSeedRef = useRef(1);
  const startedAtRef = useRef(Date.now());
  const popupSeqRef = useRef(1);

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

  const playableWords = useMemo(() => {
    if (!activeLevel) return [];
    if (direction === 'target-to-pl') {
      const rev = activeLevel.words.filter((w) => Boolean(w.polishNormalized));
      return rev.length > 0 ? rev : activeLevel.words;
    }
    return activeLevel.words;
  }, [activeLevel, direction]);

  const currentWord = playableWords[wordIndex] ?? null;
  const promptPair = useMemo(
    () => (currentWord ? getWordtrisPromptPair(currentWord, direction, courseId) : null),
    [courseId, currentWord, direction]
  );

  const cols = promptPair?.targetNormalized.length ?? 5;

  const filteredLevels = useMemo(
    () =>
      moduleFilter === 'all'
        ? levels
        : levels.filter((l) => l.moduleId === moduleFilter),
    [levels, moduleFilter]
  );

  const spawnTile = useCallback(
    (wordNorm: string, slots: boolean[], dir: WordtrisDirection, queued?: string) => {
      spawnSeedRef.current += 1;
      const useLetter =
        queued ?? pickNextTargetLetter(wordNorm, slots, spawnSeedRef.current, courseId, dir);
      spawnSeedRef.current += 1;
      const upcoming = pickNextTargetLetter(wordNorm, slots, spawnSeedRef.current, courseId, dir);
      const startCol = Math.floor(wordNorm.length / 2);
      setFallingLetter(useLetter);
      setNextLetter(upcoming);
      setFallingCol(startCol);
      setFallingRow(0);
    },
    [courseId]
  );

  const resetForWord = useCallback(
    (wordEntry: WordtrisTargetLevel['words'][number], dir: WordtrisDirection) => {
      const pair = getWordtrisPromptPair(wordEntry, dir, courseId);
      const initialSlots = pair.targetNormalized.split('').map(() => false);
      setFilledSlots(initialSlots);
      setShowHintCol(null);
      setHintTrash(false);
      setStatusMsg(null);
      setPhase('playing');
      spawnTile(pair.targetNormalized, initialSlots, dir);
    },
    [courseId, spawnTile]
  );

  const startLevel = useCallback(
    (lvl: WordtrisTargetLevel) => {
      playClickSound(soundEnabled);
      startedAtRef.current = Date.now();
      spawnSeedRef.current = lvl.number * 37 + 11;
      const list =
        direction === 'target-to-pl'
          ? lvl.words.filter((w) => Boolean(w.polishNormalized))
          : lvl.words;
      const firstWord = (list.length > 0 ? list : lvl.words)[0];
      setSelectedLevelId(lvl.id);
      setWordIndex(0);
      setLives(TARGET_MAX_LIVES);
      setScore(0);
      setCombo(0);
      setTrashedCount(0);
      setPaused(false);
      resetForWord(firstWord, direction);
    },
    [direction, resetForWord, soundEnabled]
  );

  const advanceOrFinish = useCallback(
    (lvl: WordtrisTargetLevel, currentIdx: number) => {
      const list =
        direction === 'target-to-pl'
          ? lvl.words.filter((w) => Boolean(w.polishNormalized))
          : lvl.words;
      const wordsList = list.length > 0 ? list : lvl.words;

      if (currentIdx + 1 >= wordsList.length) {
        const secs = Math.max(5, Math.round((Date.now() - startedAtRef.current) / 1000));
        setPhase('victory');
        playCelebrationSound(soundEnabled);
        onCompleteLevel(lvl.id, lvl.xpReward, secs);
        return;
      }
      const nextIdx = currentIdx + 1;
      setWordIndex(nextIdx);
      resetForWord(wordsList[nextIdx], direction);
    },
    [direction, onCompleteLevel, resetForWord, soundEnabled]
  );

  const resolveLanding = useCallback(
    (colToDrop: number) => {
      if (!activeLevel || !currentWord || !promptPair || phase !== 'playing') return;
      setFallingCol(colToDrop);
      const outcome = evaluateTargetLanding(
        promptPair.targetNormalized,
        filledSlots,
        colToDrop,
        fallingLetter
      );

      if (outcome.kind === 'match') {
        const nextSlots = filledSlots.map((f, i) => (i === outcome.col ? true : f));
        const nextCombo = combo + 1;
        setFilledSlots(nextSlots);
        setCombo(nextCombo);
        setScore((s) => s + 25 * Math.min(nextCombo, 4));
        setShowHintCol(null);
        setHintTrash(false);
        playCorrectSound(soundEnabled, nextCombo);

        if (outcome.wordComplete) {
          setPhase('word-clear');
          setStatusMsg({
            text: `Brawo! ${currentWord.word} = ${currentWord.polishShort}`,
            tone: 'ok',
          });
          speakItalian(promptPair.speakText, undefined, { rate: 0.92 });
          window.setTimeout(() => advanceOrFinish(activeLevel, wordIndex), 1100);
        } else {
          setStatusMsg({
            text: `Trafione „${outcome.letter}”!`,
            tone: 'ok',
          });
          spawnTile(promptPair.targetNormalized, nextSlots, direction, nextLetter);
        }
        return;
      }

      playWrongSound(soundEnabled);
      setShakeBoard(true);
      window.setTimeout(() => setShakeBoard(false), 320);
      setCombo(0);
      setHintTrash(false);
      const nextLives = lives - 1;
      setLives(nextLives);

      if (outcome.kind === 'wrong-column') {
        setStatusMsg({
          text: `„${outcome.letter}” pasuje w kolumnie ${outcome.suggestedCol + 1}!`,
          tone: 'err',
        });
      } else {
        setStatusMsg({
          text: `„${outcome.letter}” nie pasuje — użyj Kosza!`,
          tone: 'err',
        });
      }

      if (nextLives <= 0) {
        setPhase('gameover');
        return;
      }
      spawnTile(promptPair.targetNormalized, filledSlots, direction, nextLetter);
    },
    [
      activeLevel,
      advanceOrFinish,
      combo,
      currentWord,
      direction,
      fallingLetter,
      filledSlots,
      lives,
      nextLetter,
      phase,
      promptPair,
      soundEnabled,
      spawnTile,
      wordIndex,
    ]
  );

  // Automatic gravity tick (single-step setTimeout avoids side effects inside state updater functions)
  useEffect(() => {
    if (!activeLevel || !promptPair || phase !== 'playing' || paused) return;
    const speedMs = Math.max(520, 920 - (activeLevel.number - 1) * 26);
    const timer = window.setTimeout(() => {
      if (fallingRow + 1 >= TARGET_ROWS) {
        resolveLanding(fallingCol);
      } else {
        setFallingRow((prev) => prev + 1);
      }
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [activeLevel, fallingCol, fallingRow, paused, phase, promptPair, resolveLanding]);

  const handleTrash = useCallback(() => {
    if (!activeLevel || !currentWord || !promptPair || phase !== 'playing') return;
    const outcome = evaluateTargetTrash(
      promptPair.targetNormalized,
      filledSlots,
      fallingLetter
    );
    setShowHintCol(null);
    setHintTrash(false);

    if (outcome.kind === 'good-trash') {
      playTilePopSound(soundEnabled, 2);
      setTrashedCount((n) => n + 1);
      setScore((s) => s + 10);
      popupSeqRef.current += 1;
      const pid = popupSeqRef.current;
      setTrashPopup({ id: pid, text: `+10 pkt` });
      window.setTimeout(() => {
        setTrashPopup((curr) => (curr && curr.id === pid ? null : curr));
      }, 1450);
      setStatusMsg({
        text: `„${outcome.letter}” do kosza! +10 pkt`,
        tone: 'ok',
      });
      spawnTile(promptPair.targetNormalized, filledSlots, direction, nextLetter);
      return;
    }

    playWrongSound(soundEnabled);
    setShakeBoard(true);
    window.setTimeout(() => setShakeBoard(false), 320);
    setCombo(0);
    const nextLives = lives - 1;
    setLives(nextLives);
    setStatusMsg({
      text: `„${outcome.letter}” było potrzebne (kol. ${outcome.suggestedCol + 1})!`,
      tone: 'err',
    });
    if (nextLives <= 0) {
      setPhase('gameover');
      return;
    }
    spawnTile(promptPair.targetNormalized, filledSlots, direction, nextLetter);
  }, [
    activeLevel,
    currentWord,
    direction,
    fallingLetter,
    filledSlots,
    lives,
    nextLetter,
    phase,
    promptPair,
    soundEnabled,
    spawnTile,
  ]);

  // Keyboard support for desktop players
  useEffect(() => {
    if (!activeLevel || phase !== 'playing' || paused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFallingCol((c) => Math.max(0, c - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFallingCol((c) => Math.min(cols - 1, c + 1));
      } else if (e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        resolveLanding(fallingCol);
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key.toLowerCase() === 'x') {
        e.preventDefault();
        handleTrash();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLevel, cols, fallingCol, handleTrash, paused, phase, resolveLanding]);

  const handleHint = () => {
    if (!promptPair) return;
    playClickSound(soundEnabled);
    const trashCheck = evaluateTargetTrash(
      promptPair.targetNormalized,
      filledSlots,
      fallingLetter
    );
    if (trashCheck.kind === 'good-trash') {
      setShowHintCol(null);
      setHintTrash(true);
      setStatusMsg({
        text: `„${fallingLetter}” nie pasuje — wrzuć do Kosza!`,
        tone: 'info',
      });
      return;
    }

    setHintTrash(false);
    setShowHintCol(trashCheck.suggestedCol);
    setStatusMsg({
      text: `Kolumna ${trashCheck.suggestedCol + 1} → „${fallingLetter}”`,
      tone: 'info',
    });
  };

  // Level selector view (direction picker lives ONLY here so progress is never wiped mid-game)
  if (!activeLevel) {
    const doneCount = filteredLevels.filter((l) => completedLevelIds.includes(l.id)).length;
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 space-y-5" data-testid="wordtris-target-levels">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToHub}
            className="btn-3d inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-2xl border-2 border-b-[4px] border-[#D6C6AA] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] text-sm font-black cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Mini-gry</span>
          </button>
          <span className="text-sm font-black text-[#0369A1] dark:text-[#38BDF8]">
            {doneCount}/{filteredLevels.length} ukończone
          </span>
        </div>

        <section className="rounded-2xl border-2 border-b-[5px] bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] border-[#075985] dark:from-[#0B1D31] dark:via-[#133252] dark:to-[#0C4A6E] dark:border-[#1E3A5F] duo:from-[#1899D6] duo:via-[#1CB0F6] duo:to-[#4AC4FF] duo:border-[#1899D6] winter:from-[#0C4A6E] winter:via-[#0284C7] winter:to-[#38BDF8] winter:border-[#7DD3FC] winter:border-b-[#075985] text-white p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-[0.12em] text-sky-100 winter:text-[#E0F2FE]">
              Wariant A · {courseId === 'en' ? 'Angielski' : 'Włoski'}
            </p>
            <h1 className="font-display text-2xl font-black mt-0.5">Tetris Słów (Celowy)</h1>
            <p className="text-sm text-white/90 mt-1">
              Pełny ekran: klikaj bezpośrednio kolumnę, w którą ma spaść litera. Zbędne litery wrzucaj do Kosza.
            </p>
          </div>
          <AnimatedCharacterSvg character="orso" mood="happy" className="w-20 h-22 shrink-0" />
        </section>

        {/* Direction Picker (only before starting a level) */}
        <div className="flex items-center gap-2" data-testid="wt-target-direction-picker">
          <span className="text-xs font-black uppercase text-[#8E7E69] shrink-0">Kierunek:</span>
          <button
            type="button"
            onClick={() => setDirection('pl-to-target')}
            className={`px-3.5 py-2 min-h-[42px] rounded-xl text-xs font-black border-2 cursor-pointer transition-colors ${
              direction === 'pl-to-target'
                ? 'bg-[#0284C7] border-[#075985] text-white'
                : 'bg-[#FAF5EA] dark:bg-[#171310] border-[#D6C6AA] dark:border-[#3A3024]'
            }`}
          >
            PL → {targetLangShort}
          </button>
          <button
            type="button"
            onClick={() => setDirection('target-to-pl')}
            className={`px-3.5 py-2 min-h-[42px] rounded-xl text-xs font-black border-2 cursor-pointer transition-colors ${
              direction === 'target-to-pl'
                ? 'bg-[#0284C7] border-[#075985] text-white'
                : 'bg-[#FAF5EA] dark:bg-[#171310] border-[#D6C6AA] dark:border-[#3A3024]'
            }`}
          >
            {targetLangShort} → PL
          </button>
        </div>

        {modules.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setModuleFilter('all')}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-black cursor-pointer border-2 ${
                moduleFilter === 'all'
                  ? 'bg-[#0284C7] border-[#075985] text-white'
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
                    ? 'bg-[#0284C7] border-[#075985] text-white'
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
                data-testid={`wordtris-target-level-${lvl.number}`}
                onClick={() => startLevel(lvl)}
                className="btn-3d text-left p-4 rounded-2xl border-2 border-b-[4px] bg-[#FAF5EA] dark:bg-[#171310] border-[#D6C6AA] dark:border-[#3A3024] hover:border-[#0284C7] flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-[#0284C7] dark:text-[#38BDF8]">
                      Poziom {lvl.number} · +{lvl.xpReward} XP
                    </span>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />}
                  </div>
                  <p className="font-display font-black text-base mt-0.5 truncate">{lvl.titlePl}</p>
                  <p className="text-xs text-[#665847] dark:text-[#A89B87] truncate">
                    {lvl.words.length} słów · {lvl.themePl}
                  </p>
                </div>
                <Play className="w-5 h-5 text-[#0284C7] shrink-0" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Full-Screen Active Game Mode
  return (
    <div
      className="fixed inset-0 z-[70] h-[100dvh] w-full flex flex-col overflow-hidden bg-[#F4ECDC] dark:bg-[#14100C] text-[#1E1810] dark:text-[#F4ECE0]"
      data-testid="wordtris-target-game"
    >
      {/* Top HUD Bar */}
      <div className="shrink-0 w-full max-w-md mx-auto px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setSelectedLevelId(null)}
          className="btn-3d inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-xl border-2 border-b-[3px] border-[#D6C6AA] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] text-xs font-black cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Poziomy</span>
        </button>

        <span
          data-testid="wt-target-direction-badge"
          className="px-2.5 py-1 rounded-lg bg-[#E0F2FE] dark:bg-[#0C4A6E]/60 text-[#075985] dark:text-[#BAE6FD] text-[10px] font-black uppercase tracking-wider"
        >
          {direction === 'pl-to-target' ? `PL → ${targetLangShort}` : `${targetLangShort} → PL`}
        </span>

        <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
          <span className="inline-flex items-center gap-1 text-[#DC2626]">
            <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span data-testid="wt-target-lives">{lives}</span>
          </span>
          <span className="text-[#0284C7] dark:text-[#38BDF8]" data-testid="wt-target-progress">
            {wordIndex + 1}/{playableWords.length}
          </span>
          <span className="text-[#B45309] dark:text-[#FBBF24]" data-testid="wt-target-score">
            {score}
          </span>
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

      {/* Victory / Game Over Overlays */}
      {phase === 'victory' && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-b-[5px] border-[#15803D] bg-[#F0FDF4] dark:bg-[#10291B] p-6 text-center space-y-4">
            <AnimatedCharacterSvg character={activeLevel.companion} mood="happy" className="w-28 h-30 mx-auto" />
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#15803D]">
                <Trophy className="w-4 h-4" />
                <span>Poziom ukończony!</span>
              </p>
              <h2 className="font-display text-2xl font-black mt-1">{score} punktów</h2>
              <p className="text-sm text-[#4D3E2C] dark:text-[#D1FAE5] mt-1">
                Zdobywasz +{activeLevel.xpReward} XP oraz bonusowe ziarna kawy!
              </p>
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
              <button
                type="button"
                onClick={() => startLevel(activeLevel)}
                className="btn-3d px-5 py-3.5 min-h-[52px] rounded-2xl border-2 border-b-[4px] border-[#D6C6AA] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] font-black text-sm cursor-pointer inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Jeszcze raz</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedLevelId(null)}
                className="btn-3d px-6 py-3.5 min-h-[52px] rounded-2xl border-2 border-b-[4px] border-[#14532D] bg-[#15803D] text-white font-black text-sm cursor-pointer"
              >
                Wybierz poziom
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'gameover' && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-b-[5px] border-[#DC2626] bg-[#FEF2F2] dark:bg-[#2F1515] p-6 text-center space-y-4">
            <AnimatedCharacterSvg character={activeLevel.companion} mood="thinking" className="w-24 h-26 mx-auto" />
            <div>
              <h2 className="font-display text-2xl font-black text-[#991B1B] dark:text-[#FCA5A5]">
                Koniec serc!
              </h2>
              <p className="text-sm mt-1">
                Szukane słowo to: <strong>{promptPair?.targetDisplay}</strong> ({currentWord?.word} = {currentWord?.polishShort})
              </p>
            </div>
            <button
              type="button"
              onClick={() => startLevel(activeLevel)}
              className="btn-3d px-6 py-3.5 min-h-[52px] rounded-2xl border-2 border-b-[4px] border-[#991B1B] bg-[#DC2626] text-white font-black text-sm cursor-pointer inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Spróbuj ponownie</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Full-Screen Gameplay */}
      {(phase === 'playing' || phase === 'word-clear') && currentWord && promptPair && (
        <div className="flex-1 min-h-0 w-full max-w-md mx-auto px-3 pb-3 flex flex-col gap-1.5">
          {/* TOP Word Card */}
          <div className="shrink-0 rounded-2xl border-2 border-[#D6C6AA] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] px-3 py-2 flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                {promptPair.promptLabel} · ułóż {cols} liter
              </p>
              <p
                data-testid="wt-target-clue"
                className="font-display text-lg sm:text-xl font-black text-[#1E1810] dark:text-[#F4ECE0] leading-tight break-words"
              >
                {promptPair.promptText}
              </p>
              {promptPair.promptHint && (
                <p className="text-[10px] font-semibold text-[#665847] dark:text-[#A89B87] leading-snug truncate">
                  {promptPair.promptHint}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="flex flex-col items-center mr-0.5">
                <span className="text-[8px] font-black uppercase text-[#8E7E69] leading-none mb-0.5">
                  Dalej
                </span>
                <div
                  data-testid="wt-target-next"
                  className={`w-8 h-8 rounded-lg border-2 font-display font-black text-sm flex items-center justify-center ${
                    isVowelChar(nextLetter) ? skin.vowelTile : skin.consonantTile
                  }`}
                >
                  {nextLetter}
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakItalian(promptPair.speakText, undefined, { rate: 0.85 })}
                aria-label="Posłuchaj wymowy słowa"
                className="w-9 h-9 rounded-xl border-2 border-[#0284C7]/40 bg-[#E0F2FE] dark:bg-[#0C4A6E]/50 text-[#0284C7] dark:text-[#7DD3FC] inline-flex items-center justify-center cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="wt-target-hint-btn"
                onClick={handleHint}
                aria-label="Podpowiedź"
                title="Podpowiedź"
                className="w-9 h-9 rounded-xl border-2 border-[#D97706]/50 bg-[#FEF3C7] dark:bg-[#451A03]/60 text-[#92400E] dark:text-[#FDE68A] inline-flex items-center justify-center cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Slim reserved status strip (zero layout shift, zero overlap) */}
          <div className="shrink-0 h-6 flex items-center justify-center">
            {statusMsg ? (
              <div
                role="status"
                className={`px-3 py-0.5 rounded-full text-[11px] font-black truncate max-w-full ${
                  statusMsg.tone === 'ok'
                    ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-[#143320] dark:text-[#A7F3D0]'
                    : statusMsg.tone === 'err'
                    ? 'bg-[#FEE2E2] text-[#991B1B] dark:bg-[#3B1818] dark:text-[#FCA5A5]'
                    : 'bg-[#E0F2FE] text-[#075985] dark:bg-[#0C4A6E] dark:text-[#E0F2FE]'
                }`}
              >
                {statusMsg.tone === 'ok' && <Sparkles className="inline w-3 h-3 mr-1" />}
                {statusMsg.text}
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-[#8E7E69]">
                Dotknij kolumnę, aby zrzucić literę
              </span>
            )}
          </div>

          {/* Full-Height Tall 14-Row Tap-to-Drop Tunnel (centered square-ish proportions for short words) */}
          <div className="flex-1 min-h-0 flex justify-center">
            <div
              data-testid="wt-target-board"
              className={`relative h-full w-full flex flex-col rounded-2xl border-2 p-1.5 shadow-inner select-none ${
                cols <= 3
                  ? 'max-w-[235px]'
                  : cols === 4
                  ? 'max-w-[285px]'
                  : cols === 5
                  ? 'max-w-[335px]'
                  : 'max-w-md'
              } ${skin.boardBg} ${shakeBoard ? 'animate-shake-x' : ''}`}
            >
              <div
                aria-hidden="true"
                className="shrink-0 flex items-center justify-center pb-1 text-[9px] font-black uppercase tracking-[0.16em] text-white/45"
              >
                {skin.label}
              </div>
              <div
                className="flex-1 min-h-0 grid gap-[3px]"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${TARGET_ROWS}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: TARGET_ROWS }).map((_, r) =>
                  Array.from({ length: cols }).map((__, c) => {
                    const isFalling = phase === 'playing' && r === fallingRow && c === fallingCol;
                    const isLane = c === fallingCol;
                    const isHint = showHintCol === c;
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        data-testid={r === TARGET_ROWS - 1 ? `wt-target-col-${c}` : undefined}
                        onMouseEnter={() => setFallingCol(c)}
                        onClick={() => resolveLanding(c)}
                        aria-label={`Upuść w kolumnie ${c + 1}`}
                        className={`h-full w-full rounded-[6px] border transition-colors flex items-center justify-center cursor-pointer ${
                          isFalling
                            ? `font-display font-black text-base sm:text-lg ${
                                isVowelChar(fallingLetter) ? skin.vowelTile : skin.consonantTile
                              }`
                            : isHint
                            ? skin.hintCell
                            : isLane
                            ? skin.laneCell
                            : 'bg-white/[0.03] border-white/[0.05] hover:bg-white/[0.09]'
                        }`}
                      >
                        {isFalling ? fallingLetter : ''}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Bottom Target Slots (also directly tappable to drop) */}
              <div
                className={`shrink-0 mt-1.5 pt-1.5 border-t-2 border-dashed grid gap-1 ${skin.slotBorder}`}
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
              {promptPair.targetNormalized.split('').map((expectedChar, c) => {
                const locked = filledSlots[c];
                const isHint = showHintCol === c && !locked;
                return (
                  <button
                    key={`slot-${c}`}
                    type="button"
                    onMouseEnter={() => setFallingCol(c)}
                    onClick={() => resolveLanding(c)}
                    className={`h-11 sm:h-12 rounded-xl border-2 border-b-[3px] font-display font-black text-base sm:text-lg flex items-center justify-center cursor-pointer transition-all ${
                      locked
                        ? 'bg-[#15803D] border-[#14532D] text-white'
                        : isHint
                        ? 'bg-[#FEF3C7] border-[#D97706] text-[#92400E] animate-pulse'
                        : c === fallingCol
                        ? 'bg-[#E0F2FE]/95 border-[#38BDF8] text-[#075985]'
                        : 'bg-[#FAF5EA]/20 border-white/30 text-white/60'
                    }`}
                  >
                    {locked
                      ? promptPair.targetDisplay[c] ?? expectedChar
                      : isHint
                      ? expectedChar
                      : '_'}
                  </button>
                );
              })}
            </div>
          </div>
          </div>

          {/* Bottom Trash Button + floating +10 popup */}
          <div className="relative shrink-0">
            {trashPopup && (
              <span
                key={trashPopup.id}
                aria-hidden="true"
                className="animate-wt-float-up pointer-events-none absolute -top-2 left-1/2 z-30 px-2.5 py-0.5 rounded-full bg-[#15803D] border border-white/80 text-white font-display font-black text-xs shadow-md"
              >
                {trashPopup.text}
              </span>
            )}
            <button
              type="button"
              data-testid="wt-target-trash"
              onClick={handleTrash}
              aria-label="Wyrzuć niepasującą literę do kosza"
              className={`btn-3d w-full min-h-[54px] rounded-2xl border-2 border-b-[4px] font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                hintTrash
                  ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B] animate-pulse ring-2 ring-[#DC2626]/60'
                  : 'border-[#B45309]/60 bg-[#FEF3C7] dark:bg-[#451A03]/60 text-[#92400E] dark:text-[#FDE68A]'
              }`}
            >
              <Trash2 className="w-5 h-5" />
              <span>
                Wyrzuć niepasującą literę „{fallingLetter}” do Kosza
                {trashedCount > 0 ? ` (${trashedCount})` : ''}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
