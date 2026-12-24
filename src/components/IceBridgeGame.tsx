import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Flag,
  Layers,
  RotateCcw,
  Snowflake,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { CourseLanguageId, CourseModule } from '../types/course';
import { getCourseLanguageCopy } from '../data/courseRegistry';
import {
  ICE_BRIDGE_LEVELS,
  ICE_BRIDGE_MAX_CRACKS,
  IceBridgeLevel,
  IceBridgeState,
  advanceIceBridge,
  answerIceBridge,
  calculateIceBridgeXp,
  createIceBridgeState,
  getActiveIceBridgeQuestion,
} from '../utils/iceBridgeLogic';
import {
  playCelebrationSound,
  playClickSound,
  playIceCrackSound,
  playPlankPlaceSound,
} from '../utils/soundEffects';
import { isSpeechSupported, speakItalian } from '../utils/speech';
import { getIceCrackPath } from '../utils/winterTheme';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ConfettiBurst } from './ConfettiBurst';

interface IceBridgeGameProps {
  modules?: CourseModule[];
  activeModuleId?: string;
  initialModuleFilter?: string;
  levels?: IceBridgeLevel[];
  courseId?: CourseLanguageId;
  completedLevelIds: string[];
  soundEnabled: boolean;
  onCompleteLevel: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onBackToHub: () => void;
}

export const IceBridgeGame: React.FC<IceBridgeGameProps> = ({
  modules = [],
  activeModuleId,
  initialModuleFilter = 'all',
  levels = ICE_BRIDGE_LEVELS,
  courseId = 'it',
  completedLevelIds,
  soundEnabled,
  onCompleteLevel,
  onBackToHub,
}) => {
  const languageCopy = useMemo(() => getCourseLanguageCopy(courseId), [courseId]);
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter || 'all');

  const initialLevelId = useMemo(() => {
    const pool =
      initialModuleFilter && initialModuleFilter !== 'all'
        ? levels.filter((lvl) => lvl.moduleId === initialModuleFilter)
        : levels;
    const firstOpen = pool.find((lvl) => !completedLevelIds.includes(lvl.id));
    return (firstOpen ?? pool[0] ?? levels[0]).id;
  }, [completedLevelIds, initialModuleFilter, levels]);

  const [selectedLevelId, setSelectedLevelId] = useState<string>(initialLevelId);
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  const [state, setState] = useState<IceBridgeState>(() => {
    const lvl = levels.find((l) => l.id === initialLevelId) ?? levels[0];
    return createIceBridgeState(lvl);
  });
  const [rewardedXp, setRewardedXp] = useState<number | null>(null);
  const [shakeLake, setShakeLake] = useState(false);
  const [lastPlacedIndex, setLastPlacedIndex] = useState<number | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const rewardClaimedRef = useRef<boolean>(false);
  const speechAvailable = useMemo(() => isSpeechSupported(), []);

  const activeLevel: IceBridgeLevel = useMemo(
    () => levels.find((l) => l.id === selectedLevelId) ?? levels[0],
    [levels, selectedLevelId]
  );

  const activeModuleMeta = useMemo(
    () => modules.find((m) => m.id === activeLevel.moduleId) ?? null,
    [modules, activeLevel.moduleId]
  );

  const filteredLevels = useMemo(
    () =>
      moduleFilter === 'all'
        ? levels
        : levels.filter((l) => l.moduleId === moduleFilter),
    [levels, moduleFilter]
  );

  const nextLevel = useMemo(() => {
    const idx = levels.findIndex((l) => l.id === activeLevel.id);
    if (idx === -1 || idx + 1 >= levels.length) return null;
    return levels[idx + 1];
  }, [activeLevel.id, levels]);

  const currentQuestion = useMemo(
    () => getActiveIceBridgeQuestion(activeLevel, state),
    [activeLevel, state]
  );

  const resetLevel = useCallback(
    (nextLevelId?: string) => {
      const targetId = nextLevelId ?? activeLevel.id;
      const target =
        levels.find((l) => l.id === targetId) ?? levels[0];
      setSelectedLevelId(target.id);
      setState(createIceBridgeState(target));
      setRewardedXp(null);
      setShakeLake(false);
      setLastPlacedIndex(null);
      startedAtRef.current = Date.now();
      rewardClaimedRef.current = false;
    },
    [activeLevel.id, levels]
  );

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (state.phase !== 'playing' || state.feedback !== null) return;
      const next = answerIceBridge(activeLevel, state, optionIndex);
      setState(next);

      if (next.feedback?.isCorrect) {
        setLastPlacedIndex(next.planksBuilt - 1);
        playPlankPlaceSound(soundEnabled, next.streak);
        if (speechAvailable) {
          speakItalian(next.feedback.italianPhrase);
        }
      } else {
        setShakeLake(true);
        playIceCrackSound(soundEnabled);
        window.setTimeout(() => setShakeLake(false), 420);
      }
    },
    [activeLevel, soundEnabled, speechAvailable, state]
  );

  const handleAdvance = useCallback(() => {
    if (state.phase !== 'playing' || state.feedback === null) return;
    playClickSound(soundEnabled);
    const next = advanceIceBridge(activeLevel, state);
    setState(next);
    setLastPlacedIndex(null);

    if (next.phase === 'victory' && !rewardClaimedRef.current) {
      rewardClaimedRef.current = true;
      const alreadyDone = completedLevelIds.includes(activeLevel.id);
      const earned = calculateIceBridgeXp(activeLevel, next, alreadyDone);
      setRewardedXp(earned);
      playCelebrationSound(soundEnabled);
      const elapsedSec = Math.max(
        10,
        Math.round((Date.now() - startedAtRef.current) / 1000)
      );
      onCompleteLevel(activeLevel.id, earned, elapsedSec);
    }
  }, [activeLevel, completedLevelIds, onCompleteLevel, soundEnabled, state]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (state.phase !== 'playing') return;
      if (state.feedback !== null && e.key === 'Enter') {
        e.preventDefault();
        handleAdvance();
        return;
      }
      if (state.feedback === null && e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        handleSelectOption(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAdvance, handleSelectOption, state.feedback, state.phase]);

  const companionMood = useMemo(() => {
    if (state.phase === 'victory') return 'happy';
    if (state.phase === 'gameover') return 'sad';
    if (state.feedback?.isCorrect) return 'happy';
    if (state.feedback && !state.feedback.isCorrect) return 'sad';
    return 'idle';
  }, [state.feedback, state.phase]);

  const iceLeft = Math.max(0, ICE_BRIDGE_MAX_CRACKS - state.cracks);
  // Mascot position along the bridge from left shore (8%) across planks to right shore (92%)
  const progressRatio =
    activeLevel.planksCount > 0 ? state.planksBuilt / activeLevel.planksCount : 0;
  const mascotLeftPct =
    state.phase === 'victory'
      ? 89
      : 10 + progressRatio * 74;

  return (
    <div
      className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4"
      data-testid="ice-bridge-game"
    >
      {/* Top Game Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          data-testid="icebridge-back-btn"
          onClick={() => {
            playClickSound(soundEnabled);
            onBackToHub();
          }}
          className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#EFE6D5] dark:bg-[#241D17] border-2 border-b-[4px] border-[#BBA47E] dark:border-[#4A3D2D] text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          <span>Lista gier</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="icebridge-levels-btn"
            onClick={() => {
              playClickSound(soundEnabled);
              setShowLevelPicker((v) => !v);
            }}
            aria-expanded={showLevelPicker}
            className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#E0F2FE] dark:bg-[#0C2E42] border-2 border-b-[4px] border-[#0284C7] dark:border-[#38BDF8] text-sm font-black text-[#075985] dark:text-[#E0F2FE] cursor-pointer"
          >
            <Layers className="w-5 h-5" aria-hidden="true" />
            <span>Poziom {activeLevel.number}</span>
          </button>

          <button
            type="button"
            data-testid="icebridge-restart-btn"
            onClick={() => {
              playClickSound(soundEnabled);
              resetLevel();
            }}
            aria-label="Zacznij ten poziom od nowa"
            className="btn-3d inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#EFE6D5] dark:bg-[#241D17] border-2 border-b-[4px] border-[#BBA47E] dark:border-[#4A3D2D] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Optional Level Picker Panel */}
      {showLevelPicker && (
        <div
          className="animate-dune-card-enter rounded-2xl dune-card p-4 space-y-3"
          data-testid="icebridge-level-picker"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
              Wybierz jezioro (poziom)
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setModuleFilter('all');
                }}
                className={`btn-3d px-3 py-1.5 rounded-xl border text-xs font-black cursor-pointer ${
                  moduleFilter === 'all'
                    ? 'bg-[#0284C7] border-[#075985] text-white'
                    : 'bg-[#EFE6D5] dark:bg-[#241D17] border-[#BBA47E] dark:border-[#3A3024] text-[#5C4934] dark:text-[#C8B594]'
                }`}
              >
                Wszystkie
              </button>
              {modules.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setModuleFilter(m.id);
                  }}
                  className={`btn-3d px-2.5 py-1.5 rounded-xl border text-xs font-black cursor-pointer ${
                    moduleFilter === m.id
                      ? 'bg-[#0284C7] border-[#075985] text-white'
                      : activeModuleId === m.id
                        ? 'bg-[#E0F2FE] dark:bg-[#0C2E42] border-[#0284C7] text-[#075985] dark:text-[#BAE6FD]'
                        : 'bg-[#EFE6D5] dark:bg-[#241D17] border-[#BBA47E] dark:border-[#3A3024] text-[#5C4934] dark:text-[#C8B594]'
                  }`}
                >
                  M{m.number}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredLevels.map((lvl) => {
              const done = completedLevelIds.includes(lvl.id);
              const isCurrent = lvl.id === activeLevel.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    resetLevel(lvl.id);
                    setShowLevelPicker(false);
                  }}
                  className={`btn-3d p-3 rounded-2xl border-2 border-b-[4px] text-left flex items-center justify-between gap-2 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#E0F2FE] dark:bg-[#0C2E42] border-[#0284C7] text-[#0C4A6E] dark:text-[#E0F2FE]'
                      : 'bg-[#FAF5EA] dark:bg-[#1E1813] border-[#C8B594] dark:border-[#3A3024] text-[#1E1810] dark:text-[#F4ECE0]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#0284C7] dark:text-[#38BDF8]">
                      Poziom {lvl.number} · {lvl.planksCount} desek
                    </p>
                    <p className="text-sm font-black truncate">{lvl.titlePl}</p>
                  </div>
                  {done && (
                    <Check
                      className="w-5 h-5 text-[#15803D] dark:text-[#34D399] shrink-0"
                      aria-label="Ukończono"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Frozen Lake Bridge Visual Stage */}
      <section
        className={`relative overflow-hidden rounded-3xl border-2 border-b-[5px] border-[#0369A1] border-b-[#075985] bg-gradient-to-b from-[#0C4A6E] via-[#0284C7] to-[#0E7490] text-white shadow-[0_12px_28px_-12px_rgba(7,89,133,0.55)] ${
          shakeLake ? 'animate-ice-crack-shake' : ''
        }`}
        aria-label={`Most przez zamarznięte jezioro: ułożono ${state.planksBuilt} z ${activeLevel.planksCount} desek, wytrzymałość lodu ${iceLeft} z ${ICE_BRIDGE_MAX_CRACKS}`}
      >
        {/* Perimeter HUD inside lake header */}
        <div className="relative z-20 px-4 pt-3.5 pb-2 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#BAE6FD] truncate">
              {activeModuleMeta ? `Moduł ${activeModuleMeta.number}` : 'Zimowa przeprawa'} ·{' '}
              {activeLevel.themePl}
            </p>
            <h1 className="font-display text-lg sm:text-xl font-black text-white leading-tight truncate">
              {activeLevel.titlePl}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div
              className="flex items-center gap-1"
              title="Wytrzymałość lodu"
              aria-label={`Lód: ${iceLeft} z ${ICE_BRIDGE_MAX_CRACKS}`}
            >
              {Array.from({ length: ICE_BRIDGE_MAX_CRACKS }, (_, idx) => {
                const intact = idx < iceLeft;
                return (
                  <span
                    key={idx}
                    className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center transition-all ${
                      intact
                        ? 'bg-[#E0F2FE] border-white text-[#0284C7] shadow-xs'
                        : 'bg-[#082F49]/60 border-[#7DD3FC]/40 text-[#7DD3FC]/45'
                    }`}
                  >
                    <Snowflake className="w-4 h-4" aria-hidden="true" />
                  </span>
                );
              })}
            </div>

            <div
              className="px-2.5 py-1 rounded-xl bg-[#082F49]/50 border border-[#7DD3FC]/40 text-sm font-black tabular-nums"
              data-testid="icebridge-progress-counter"
            >
              {state.planksBuilt}/{activeLevel.planksCount}
            </div>
          </div>
        </div>

        {/* Alpine Lake + Bridge SVG Scene */}
        <div className="relative h-[196px] sm:h-[220px] w-full overflow-hidden">
          <svg
            viewBox="0 0 640 210"
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="iceSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0C4A6E" />
                <stop offset="55%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#E0F2FE" />
              </linearGradient>
              <linearGradient id="lakeWater" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7DD3FC" />
                <stop offset="28%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#0C4A6E" />
              </linearGradient>
              <linearGradient id="snowBank" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </linearGradient>
            </defs>

            {/* Sky */}
            <rect x="0" y="0" width="640" height="128" fill="url(#iceSky)" />

            {/* Soft distant snowy Alps */}
            <path
              d="M0 118 L78 52 L144 96 L232 38 L318 92 L396 44 L478 88 L560 46 L640 100 L640 128 L0 128 Z"
              fill="#E0F2FE"
              opacity="0.88"
            />
            <path
              d="M78 52 L98 69 L82 72 L66 64 Z M232 38 L256 59 L236 62 L216 52 Z M396 44 L417 62 L399 66 L380 56 Z M560 46 L584 67 L564 70 L542 59 Z"
              fill="#FFFFFF"
            />

            {/* Lake surface */}
            <rect x="0" y="122" width="640" height="88" fill="url(#lakeWater)" />

            {/* Frozen surface sheen lines */}
            <path
              d="M95 140 H175 M260 156 H380 M470 144 H555 M130 184 H245 M340 192 H475"
              stroke="#E0F2FE"
              strokeOpacity="0.45"
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Left snowy shore */}
            <path
              d="M0 106 Q54 104 82 126 Q92 142 74 210 L0 210 Z"
              fill="url(#snowBank)"
            />
            {/* Tiny pine on left shore */}
            <path d="M24 114 L34 78 L44 114 Z" fill="#0F766E" />
            <path d="M28 96 L34 78 L40 96 Z" fill="#E0F2FE" />

            {/* Right snowy shore */}
            <path
              d="M640 104 Q584 104 558 126 Q548 142 566 210 L640 210 Z"
              fill="url(#snowBank)"
            />
            {/* Goal flag on far shore */}
            <rect x="598" y="64" width="4" height="52" rx="2" fill="#78350F" />
            <path d="M602 66 L632 76 L602 88 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
            <circle cx="600" cy="63" r="3.5" fill="#FDE68A" />

            {/* Bridge support ropes subtly behind planks */}
            <path
              d="M78 134 Q320 146 562 134"
              stroke="#78350F"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              fill="none"
              opacity="0.45"
            />
          </svg>

          {/* Interactive Bridge Planks Layer */}
          <div
            className="absolute left-[11.5%] right-[11.5%] bottom-[38px] sm:bottom-[42px] flex items-center justify-between gap-1.5 sm:gap-2 z-10"
            data-testid="icebridge-planks-row"
          >
            {state.slotStates.map((slot, idx) => {
              const isJustBuilt = lastPlacedIndex === idx && slot === 'built';
              return (
                <div
                  key={idx}
                  data-slot-status={slot}
                  className={`relative flex-1 h-9 sm:h-11 rounded-lg transition-all duration-200 flex items-center justify-center ${
                    slot === 'built'
                      ? `bg-gradient-to-b from-[#D97706] via-[#B45309] to-[#78350F] border-2 border-[#451A03] shadow-[0_6px_0_rgba(12,74,110,0.45),inset_0_2px_0_rgba(254,243,199,0.55)] ${
                          isJustBuilt ? 'animate-bridge-plank-drop' : ''
                        }`
                      : slot === 'cracked'
                        ? 'bg-[#BAE6FD]/80 border-2 border-[#0284C7] shadow-[0_4px_0_rgba(12,74,110,0.35)] animate-ice-crack-shake'
                        : 'bg-white/30 border-2 border-dashed border-white/65'
                  }`}
                >
                  {slot === 'built' && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute top-0 inset-x-1 h-1.5 rounded-full bg-white/75"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#FDE68A]/70"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#FDE68A]/70"
                      />
                    </>
                  )}
                  {slot === 'cracked' && (
                    <svg
                      viewBox="0 0 50 50"
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      aria-hidden="true"
                    >
                      <path
                        d={getIceCrackPath(state.crackSeed + idx)}
                        fill="none"
                        stroke="#075985"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>

          {/* Mascot walking across the bridge */}
          <div
            className="absolute bottom-[68px] sm:bottom-[76px] z-20 pointer-events-none transition-all duration-300 ease-out"
            style={{
              left: `${mascotLeftPct}%`,
              transform: 'translateX(-50%)',
            }}
          >
            <AnimatedCharacterSvg
              character={activeLevel.companion}
              mood={companionMood}
              className="w-18 h-20 sm:w-22 sm:h-24 drop-shadow-[0_6px_10px_rgba(7,89,133,0.45)]"
            />
          </div>
        </div>
      </section>

      {/* Victory Screen */}
      {state.phase === 'victory' && (
        <div
          className="relative overflow-hidden rounded-3xl dune-card p-6 text-center space-y-4 animate-dune-card-enter"
          data-testid="icebridge-victory-card"
        >
          <ConfettiBurst active />
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#DCFCE7] dark:bg-[#143322] border-2 border-[#15803D] text-[#15803D] dark:text-[#4ADE80] mx-auto">
            <Flag className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
              Most gotowy! Jesteś na drugim brzegu!
            </h2>
            <p className="mt-1 text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
              Poziom {activeLevel.number}: {activeLevel.titlePl}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#C8B594] dark:border-[#3A3024] p-3">
              <p className="text-xl font-black tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                {state.planksBuilt}/{activeLevel.planksCount}
              </p>
              <p className="text-xs font-bold text-[#665847] dark:text-[#A89B87]">Deski</p>
            </div>
            <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#C8B594] dark:border-[#3A3024] p-3">
              <p className="text-xl font-black tabular-nums text-[#0284C7] dark:text-[#38BDF8]">
                {state.bestStreak}
              </p>
              <p className="text-xs font-bold text-[#665847] dark:text-[#A89B87]">Seria</p>
            </div>
            <div className="rounded-2xl bg-[#EFE6D5] dark:bg-[#241D17] border border-[#C8B594] dark:border-[#3A3024] p-3">
              <p className="text-xl font-black tabular-nums text-[#D97706] dark:text-[#FBBF24]">
                +{rewardedXp ?? activeLevel.xpReward}
              </p>
              <p className="text-xs font-bold text-[#665847] dark:text-[#A89B87]">XP</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            {nextLevel && (
              <button
                type="button"
                data-testid="icebridge-next-level-btn"
                onClick={() => {
                  playClickSound(soundEnabled);
                  resetLevel(nextLevel.id);
                }}
                className="btn-3d flex-1 inline-flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#15803D] hover:bg-[#166534] border-2 border-b-[5px] border-[#14532D] text-base sm:text-lg font-black text-white cursor-pointer"
              >
                <Sparkles className="w-5 h-5" aria-hidden="true" />
                <span>Następny poziom</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                resetLevel();
              }}
              className="btn-3d flex-1 inline-flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#EFE6D5] dark:bg-[#241D17] border-2 border-b-[5px] border-[#BBA47E] dark:border-[#4A3D2D] text-base sm:text-lg font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Zagraj ponownie</span>
            </button>
          </div>
        </div>
      )}

      {/* Game Over Screen */}
      {state.phase === 'gameover' && (
        <div
          className="rounded-3xl dune-card p-6 text-center space-y-4 animate-dune-card-enter"
          data-testid="icebridge-gameover-card"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FEE2E2] dark:bg-[#3B1818] border-2 border-[#B91C1C] text-[#B91C1C] dark:text-[#FCA5A5] mx-auto">
            <Snowflake className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]">
              Lód się załamał!
            </h2>
            <p className="mt-1 text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
              Ułożyłeś {state.planksBuilt} z {activeLevel.planksCount} desek. Spróbuj zbudować most jeszcze raz!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              data-testid="icebridge-retry-btn"
              onClick={() => {
                playClickSound(soundEnabled);
                resetLevel();
              }}
              className="btn-3d flex-1 inline-flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] border-2 border-b-[5px] border-[#075985] text-base sm:text-lg font-black text-white cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Spróbuj ponownie</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onBackToHub();
              }}
              className="btn-3d flex-1 inline-flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#EFE6D5] dark:bg-[#241D17] border-2 border-b-[5px] border-[#BBA47E] dark:border-[#4A3D2D] text-base sm:text-lg font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
            >
              <span>Lista mini-gier</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Question & Oversized (+30%) Answer Buttons */}
      {state.phase === 'playing' && (
        <div className="rounded-3xl dune-card p-4 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] dark:text-[#38BDF8]">
                {currentQuestion.direction === 'it-to-pl'
                  ? 'Przetłumacz na polski'
                  : `Wybierz ${languageCopy.locativePhrase}`}
              </p>
              <p
                className="mt-1 font-display text-2xl sm:text-3xl font-black text-[#1E1810] dark:text-[#F4ECE0] leading-tight break-words"
                data-testid="icebridge-question-prompt"
              >
                {currentQuestion.promptText}
              </p>
              {currentQuestion.direction === 'it-to-pl' && currentQuestion.phoneticHint && (
                <p className="mt-1 text-sm font-semibold text-[#665847] dark:text-[#A89B87]">
                  {currentQuestion.phoneticHint.startsWith('[')
                    ? currentQuestion.phoneticHint
                    : `[${currentQuestion.phoneticHint}]`}
                </p>
              )}
            </div>

            {speechAvailable && currentQuestion.direction === 'it-to-pl' && (
              <button
                type="button"
                onClick={() => speakItalian(currentQuestion.italianPhrase)}
                aria-label={`Odsłuchaj wyrażenie ${languageCopy.locativePhrase}`}
                className="btn-3d shrink-0 inline-flex items-center justify-center w-13 h-13 rounded-2xl bg-[#E0F2FE] hover:bg-[#BAE6FD] dark:bg-[#0C2E42] border-2 border-b-[4px] border-[#0284C7] text-[#0369A1] dark:text-[#7DD3FC] cursor-pointer"
              >
                <Volume2 className="w-6 h-6" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentQuestion.options.map((opt, idx) => {
              const fb = state.feedback;
              const isSelected = fb?.selectedIndex === idx;
              const isCorrectOpt = idx === currentQuestion.correctIndex;

              let btnStyle =
                'bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#1C1612] dark:hover:bg-[#261F19] border-[#C8B594] dark:border-[#3A3024] border-b-[#9E8865] dark:border-b-[#2B231A] text-[#1E1810] dark:text-[#F4ECE0] winter-ice-tile';

              if (fb) {
                if (isCorrectOpt) {
                  btnStyle =
                    'bg-[#DCFCE7] dark:bg-[#143322] border-[#15803D] border-b-[#14532D] text-[#14532D] dark:text-[#D1FAE5]';
                } else if (isSelected && !fb.isCorrect) {
                  btnStyle =
                    'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] border-b-[#991B1B] text-[#7F1D1D] dark:text-[#FEE2E2]';
                } else {
                  btnStyle =
                    'bg-[#EFE6D5]/60 dark:bg-[#1A1511]/60 border-[#C8B594] dark:border-[#332A21] text-[#8E7554] dark:text-[#786550] opacity-65';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  data-testid={`icebridge-option-${idx}`}
                  disabled={fb !== null}
                  onClick={() => handleSelectOption(idx)}
                  className={`btn-3d w-full min-h-[70px] sm:min-h-[78px] px-5 py-4 rounded-2xl border-2 border-b-[5px] text-left flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default transition-colors ${btnStyle}`}
                >
                  <span className="font-display text-lg sm:text-xl font-extrabold leading-snug">
                    {opt}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-xl shrink-0 text-sm font-black tabular-nums inline-flex items-center justify-center ${
                      fb && isCorrectOpt
                        ? 'bg-[#15803D] text-white'
                        : fb && isSelected && !fb.isCorrect
                          ? 'bg-[#B91C1C] text-white'
                          : 'bg-black/8 dark:bg-white/10'
                    }`}
                  >
                    {fb && isCorrectOpt ? (
                      <Check className="w-5 h-5" aria-hidden="true" />
                    ) : fb && isSelected && !fb.isCorrect ? (
                      <X className="w-5 h-5" aria-hidden="true" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Feedback banner + Large Continue button */}
          {state.feedback && (
            <div
              data-testid="icebridge-feedback-banner"
              role="status"
              className={`animate-dune-card-enter rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                state.feedback.isCorrect
                  ? 'bg-[#DCFCE7] dark:bg-[#143322] border-[#15803D] text-[#14532D] dark:text-[#D1FAE5]'
                  : 'bg-[#FEE2E2] dark:bg-[#3B1818] border-[#B91C1C] text-[#7F1D1D] dark:text-[#FEE2E2]'
              }`}
            >
              <div className="min-w-0">
                <p className="font-display text-base font-black">
                  {state.feedback.isCorrect
                    ? 'Deska położona! Krok bliżej brzegu.'
                    : 'Uwaga, lód pęka!'}
                </p>
                <p className="text-sm font-semibold mt-0.5">
                  {state.feedback.italianPhrase} — {state.feedback.polishPhrase}
                </p>
              </div>
              <button
                type="button"
                data-testid="icebridge-continue-btn"
                onClick={handleAdvance}
                className={`btn-3d shrink-0 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border-2 border-b-[5px] text-base sm:text-lg font-black text-white cursor-pointer ${
                  state.feedback.isCorrect
                    ? 'bg-[#15803D] hover:bg-[#166534] border-[#14532D]'
                    : 'bg-[#B91C1C] hover:bg-[#991B1B] border-[#7F1D1D]'
                }`}
              >
                <span>
                  {state.planksBuilt >= activeLevel.planksCount
                    ? 'Zobacz wynik'
                    : state.cracks >= ICE_BRIDGE_MAX_CRACKS
                      ? 'Sprawdź stan'
                      : 'Dalej'}
                </span>
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
