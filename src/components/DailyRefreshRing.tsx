import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpenText,
  Check,
  Clock,
  Gift,
  Headphones,
  ListChecks,
  Lock,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { NodeStatus, UserProgress } from '../types/course';
import {
  DAILY_REFRESH_BONUS_XP,
  DailyRefreshNode,
  formatRefreshCountdownPl,
  getDailyRefreshSlotStatus,
  getMsUntilNextDailyRefresh,
  isDailyRefreshBonusClaimed,
  isDailyRefreshRingCompleted,
} from '../utils/dailyRefreshLogic';
import { playChestRewardSound, playClickSound } from '../utils/soundEffects';
import { ConfettiBurst } from './ConfettiBurst';
import { MascotSvg } from './MascotSvg';

interface DailyRefreshRingProps {
  ringNodes: DailyRefreshNode[];
  progress: UserProgress;
  soundEnabled: boolean;
  isFullCourseCompleted: boolean;
  scopeTitle: string;
  onStartSlot: (node: DailyRefreshNode) => void;
  onClaimBonus: () => void;
  onOpenModuleModal: () => void;
  onBackToModulePath?: () => void;
}

const SLOT_SHORT_LABELS: Record<DailyRefreshNode['slotRole'], string> = {
  'weak-vocab': 'Słówka',
  'story-1': 'Historia 1',
  'weak-grammar': 'Struktury',
  'story-2': 'Historia 2',
  'mixed-review': 'Trening',
  'final-challenge': 'Finał',
};

function getOrbitPosition(index: number, total: number, radiusPercent: number) {
  // Start at top (-90 deg) and move clockwise around the circle
  const angleRad = ((-90 + (360 / total) * index) * Math.PI) / 180;
  return {
    left: `${50 + radiusPercent * Math.cos(angleRad)}%`,
    top: `${50 + radiusPercent * Math.sin(angleRad)}%`,
  };
}

export const DailyRefreshRing: React.FC<DailyRefreshRingProps> = ({
  ringNodes,
  progress,
  soundEnabled,
  isFullCourseCompleted,
  scopeTitle,
  onStartSlot,
  onClaimBonus,
  onOpenModuleModal,
  onBackToModulePath,
}) => {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [showBonusConfetti, setShowBonusConfetti] = useState(false);
  const [countdownText, setCountdownText] = useState(() =>
    formatRefreshCountdownPl(getMsUntilNextDailyRefresh())
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdownText(formatRefreshCountdownPl(getMsUntilNextDailyRefresh()));
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const completedCount = ringNodes.filter(
    (node) => getDailyRefreshSlotStatus(node.id, ringNodes, progress) === 'completed'
  ).length;
  const allDone = isDailyRefreshRingCompleted(ringNodes, progress);
  const bonusClaimed = isDailyRefreshBonusClaimed(progress);

  const selectedNode = ringNodes.find((n) => n.id === selectedSlotId) ?? null;
  const selectedStatus: NodeStatus | null = selectedNode
    ? getDailyRefreshSlotStatus(selectedNode.id, ringNodes, progress)
    : null;

  const orbitR = 39; // % of container size
  const svgRadius = 39;
  const svgCircumference = 2 * Math.PI * svgRadius;
  const progressRatio = ringNodes.length > 0 ? completedCount / ringNodes.length : 0;
  const svgDashOffset = svgCircumference * (1 - progressRatio);

  const handleBonusClick = () => {
    playChestRewardSound(soundEnabled);
    setShowBonusConfetti(true);
    onClaimBonus();
    window.setTimeout(() => setShowBonusConfetti(false), 2600);
  };

  const renderSlotIcon = (node: DailyRefreshNode, status: NodeStatus) => {
    if (status === 'completed') {
      return node.slotRole === 'final-challenge' ? (
        <Trophy className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
      ) : (
        <Check className="w-7 h-7 stroke-[3]" aria-hidden="true" />
      );
    }
    if (status === 'locked') {
      return <Lock className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />;
    }
    switch (node.slotRole) {
      case 'weak-vocab':
        return <Sparkles className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />;
      case 'story-1':
      case 'story-2':
        return <BookOpenText className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />;
      case 'weak-grammar':
        return <RotateCcw className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />;
      case 'mixed-review':
        return <Headphones className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />;
      case 'final-challenge':
        return <Trophy className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />;
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto" data-testid="daily-refresh-view">
      {showBonusConfetti && <ConfettiBurst active={showBonusConfetti} />}

      {/* Celebration Header Banner */}
      <section
        aria-label="Nagłówek Codziennej powtórki"
        className="relative w-full overflow-hidden rounded-2xl border-2 border-b-[5px] bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#15803D] border-[#0C4A6E] border-b-[#082F49] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_-12px_rgba(35,27,18,0.35)]"
      >
        <div className="relative z-10 flex items-stretch">
          <div className="flex-1 min-w-0 px-4 sm:px-5 py-3.5 text-left">
            <p className="text-[11px] font-black tracking-[0.12em] uppercase text-[#E0F2FE] tabular-nums">
              {isFullCourseCompleted ? 'Kurs ukończony · ' : `${scopeTitle} · `}
              {completedCount}/{ringNodes.length} na dziś
            </p>
            <h1 className="mt-0.5 font-display text-lg sm:text-xl font-black tracking-tight leading-snug text-white">
              Codzienna powtórka
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onOpenModuleModal();
            }}
            aria-label="Przejdź do listy modułów, aby je powtarzać"
            className="shrink-0 w-[78px] sm:w-[88px] border-l-2 border-black/15 hover:bg-black/12 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
          >
            <ListChecks className="w-6 h-6 text-white" aria-hidden="true" />
            <span className="text-[10px] font-black tracking-wide uppercase text-white/95">
              Moduły
            </span>
          </button>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-5 py-2 border-t-2 border-black/18 bg-black/18 text-xs font-extrabold text-white/95">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Odświeżenie za {countdownText}</span>
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>+{DAILY_REFRESH_BONUS_XP} XP premii</span>
          </span>
        </div>
      </section>

      {/* Circular 6-Node Ring */}
      <div className="mt-6 relative mx-auto w-[332px] h-[332px] sm:w-[396px] sm:h-[396px] select-none">
        {/* Background & Progress Orbit SVG */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r={svgRadius}
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeDasharray="2.5 2.5"
            className="text-[#D4C5AA] dark:text-[#3A3024]"
          />
          {progressRatio > 0 && (
            <circle
              cx="50"
              cy="50"
              r={svgRadius}
              fill="none"
              stroke="currentColor"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeDasharray={svgCircumference}
              strokeDashoffset={svgDashOffset}
              transform="rotate(-90 50 50)"
              className={
                allDone ? 'text-[#F59E0B]' : 'text-[#4DAE1C] dark:text-[#4ADE80]'
              }
            />
          )}
        </svg>

        {/* Center Mascot Hub / Bonus Claim */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-12 text-center">
          <div className="animate-dune-float">
            <MascotSvg
              mood={allDone ? 'legendary' : 'celebrate'}
              className="w-24 h-24 sm:w-28 sm:h-28"
            />
          </div>

          <p className="mt-0.5 font-display text-sm sm:text-base font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
            {completedCount} / {ringNodes.length}
          </p>

          {allDone && !bonusClaimed ? (
            <button
              type="button"
              data-testid="claim-daily-refresh-bonus"
              onClick={handleBonusClick}
              className="pointer-events-auto btn-3d mt-2 px-3.5 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] border-2 border-[#B45309] border-b-4 text-[#231B12] text-xs font-black uppercase tracking-wide inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Odbierz +{DAILY_REFRESH_BONUS_XP} XP</span>
            </button>
          ) : bonusClaimed ? (
            <span className="mt-1 px-2.5 py-0.5 rounded-lg bg-[#D7F5D8] dark:bg-[#163318] border border-[#15803D]/40 text-[11px] font-black text-[#15803D] dark:text-[#4ADE80]">
              Premia odebrana!
            </span>
          ) : (
            <span className="text-[11px] font-bold text-[#7D684E] dark:text-[#B8A58C]">
              Kółko dnia
            </span>
          )}
        </div>

        {/* 6 Nodes Around the Circle */}
        {ringNodes.map((node, index) => {
          const status = getDailyRefreshSlotStatus(node.id, ringNodes, progress);
          const pos = getOrbitPosition(index, ringNodes.length, orbitR);
          const isSelected = selectedNode?.id === node.id;

          let nodeColors =
            'bg-[#E5E0D5] dark:bg-[#231D17] border-[#C8BFB0] dark:border-[#3A3024] border-b-[#B0A594] dark:border-b-[#120E0B] text-[#8E8272] dark:text-[#786550]';

          if (status === 'completed') {
            if (node.slotRole === 'final-challenge') {
              nodeColors =
                'bg-[#F59E0B] hover:bg-[#FBBF24] border-[#B45309] border-b-[#92400E] text-[#231B12]';
            } else if (node.kind === 'story') {
              nodeColors =
                'bg-[#0284C7] hover:bg-[#0369A1] border-[#075985] border-b-[#0C4A6E] text-white';
            } else {
              nodeColors =
                'bg-[#4DAE1C] hover:bg-[#439A17] border-[#2B7A14] border-b-[#1E560C] text-white';
            }
          } else if (status === 'current') {
            if (node.slotRole === 'final-challenge') {
              nodeColors =
                'bg-[#F59E0B] hover:bg-[#FBBF24] border-[#B45309] border-b-[#92400E] text-[#231B12]';
            } else if (node.kind === 'story') {
              nodeColors =
                'bg-[#0284C7] hover:bg-[#0369A1] border-[#075985] border-b-[#0C4A6E] text-white';
            } else {
              nodeColors =
                'bg-[#4DAE1C] hover:bg-[#439A17] border-[#2B7A14] border-b-[#1E560C] text-white';
            }
          }

          return (
            <div
              key={node.id}
              style={{ left: pos.left, top: pos.top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
            >
              <div className="relative">
                {status === 'current' && (
                  <span
                    aria-hidden="true"
                    className={`animate-dune-pulse-ring pointer-events-none -inset-1.5 absolute rounded-full border-2 ${
                      node.kind === 'story'
                        ? 'border-[#0284C7]/65'
                        : node.slotRole === 'final-challenge'
                          ? 'border-[#F59E0B]/75'
                          : 'border-[#4DAE1C]/65'
                    }`}
                  />
                )}
                <button
                  type="button"
                  data-testid={`daily-refresh-node-${index + 1}`}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setSelectedSlotId((prev) => (prev === node.id ? null : node.id));
                  }}
                  aria-expanded={isSelected}
                  aria-label={`${index + 1}. ${node.title} (${
                    status === 'completed'
                      ? 'Ukończono'
                      : status === 'current'
                        ? 'Aktualna'
                        : 'Zablokowana'
                  })`}
                  className={`btn-3d relative w-[58px] h-[58px] sm:w-[64px] sm:h-[64px] rounded-full border-2 border-b-[5px] flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(35,27,18,0.28)] cursor-pointer transition-transform ${
                    isSelected ? 'scale-105 ring-2 ring-offset-2 ring-[#0284C7]' : ''
                  } ${nodeColors}`}
                >
                  {renderSlotIcon(node, status)}
                </button>
              </div>
              <span className="mt-1 px-1.5 py-0.5 rounded-md bg-[#FAF5EA]/95 dark:bg-[#1C1713]/95 border border-[#D4C5AA] dark:border-[#3A3024] text-[10px] font-black text-[#4A3B2B] dark:text-[#F4ECE0] whitespace-nowrap shadow-xs">
                {SLOT_SHORT_LABELS[node.slotRole]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Selected Circle Preview Card */}
      {selectedNode && selectedStatus && (
        <div
          role="region"
          aria-label={`Podgląd: ${selectedNode.title}`}
          className="animate-dune-card-enter mt-5 w-full rounded-2xl dune-card p-5 text-left"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#0284C7] dark:text-[#38BDF8]">
                Krok {selectedNode.order} / {ringNodes.length} · {selectedNode.badgeLabel} ·{' '}
                {selectedNode.xpReward} XP
              </p>
              <h2 className="mt-1 font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
                {selectedNode.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setSelectedSlotId(null);
              }}
              aria-label="Zamknij podgląd etapu"
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#C8B594] dark:border-[#3A3024] text-[#5C4934] hover:bg-[#EFE4D0] dark:text-[#D1C1AA] dark:hover:bg-[#241E18] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-1.5 text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
            {selectedNode.grammarFocus}
          </p>

          {selectedStatus === 'locked' ? (
            <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#EFE4D0] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#3A3024] text-xs font-semibold text-[#5C4934] dark:text-[#C8B594]">
              Ukończ poprzednie kółko w okręgu, aby odblokować ten etap.
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                onStartSlot(selectedNode);
              }}
              className={`btn-3d mt-4 w-full py-3 px-4 rounded-xl border border-b-4 font-black uppercase text-sm cursor-pointer ${
                selectedNode.slotRole === 'final-challenge'
                  ? 'bg-[#F59E0B] hover:bg-[#FBBF24] border-[#B45309] text-[#231B12]'
                  : selectedNode.kind === 'story'
                    ? 'bg-[#0284C7] hover:bg-[#0369A1] border-[#075985] text-white'
                    : 'bg-[#15803D] hover:bg-[#166534] border-[#14532D] text-white'
              }`}
            >
              {selectedStatus === 'completed'
                ? `Powtórz (+${selectedNode.xpReward} XP)`
                : selectedNode.kind === 'story'
                  ? `Przeczytaj opowiadanie (+${selectedNode.xpReward} XP)`
                  : `Rozpocznij (+${selectedNode.xpReward} XP)`}
            </button>
          )}
        </div>
      )}

      {/* Quick Navigation to Replay Any Completed Module */}
      <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={() => {
            playClickSound(soundEnabled);
            onOpenModuleModal();
          }}
          className="btn-3d flex-1 py-3 px-4 rounded-2xl bg-[#FAF5EA] dark:bg-[#1C1713] border-2 border-[#C8B594] dark:border-[#3A3024] border-b-4 text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ListChecks className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
          <span>Powtórz moduły (1–12)</span>
        </button>

        {onBackToModulePath && !isFullCourseCompleted && (
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onBackToModulePath();
            }}
            className="btn-3d py-3 px-4 rounded-2xl bg-[#F4ECDC] dark:bg-[#221C16] border-2 border-[#C8B594] dark:border-[#3A3024] border-b-4 text-sm font-extrabold text-[#5C4934] dark:text-[#C8B594] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Wróć do ścieżki</span>
          </button>
        )}
      </div>
    </div>
  );
};
