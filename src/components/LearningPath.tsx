import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpenText,
  Check,
  Crown,
  FastForward,
  ListChecks,
  Lock,
  RotateCcw,
  Sparkles,
  Star,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { CourseModule, NodeStatus, PathNode, UserProgress } from '../types/course';
import { CharacterId } from '../utils/characterLogic';
import {
  getModuleProgress,
  getNodeStatus,
  isNodeDone,
  isNodeLegendary,
} from '../utils/courseLogic';
import { playClickSound } from '../utils/soundEffects';
import {
  type ChestLootResult,
  getActivePathSkin,
  getClaimableRewardCount,
  getCoffeeBeans,
  getPathSkinDef,
} from '../utils/seasonPassLogic';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ChestOpeningModal } from './ChestOpeningModal';
import { MascotSvg, TreasureChestSvg } from './MascotSvg';
import { SeasonPassBar } from './SeasonPassBar';
import { getIceCrackPath } from '../utils/winterTheme';

interface LearningPathProps {
  module: CourseModule;
  progress: UserProgress;
  soundEnabled: boolean;
  onStartLesson: (node: PathNode) => void;
  onStartLegendary: (node: PathNode) => void;
  onStartStory: (node: PathNode) => void;
  onClaimChest: (node: PathNode) => ChestLootResult | null;
  onOpenSeason?: () => void;
  onOpenCafe?: () => void;
  onJumpToSection: (sectionNumber: number, sectionTitle: string) => void;
  onOpenModuleModal: () => void;
  onStartTimedChallenge?: () => void;
  onStartMicroDrill?: () => void;
  isModuleCompleted?: boolean;
  isFullCourseCompleted?: boolean;
  onOpenDailyRefresh?: () => void;
}

const BANNER_THEMES: Record<
  CourseModule['accentColor'],
  { bg: string; border: string; kicker: string }
> = {
  emerald: {
    bg: 'bg-gradient-to-br from-[#2B7A14] via-[#3B9619] to-[#4DAE1C]',
    border: 'border-[#1E560C] border-b-[#174308]',
    kicker: 'text-[#DCFCE7]',
  },
  sky: {
    bg: 'bg-gradient-to-br from-[#075985] via-[#0369A1] to-[#0284C7]',
    border: 'border-[#0C4A6E] border-b-[#082F49]',
    kicker: 'text-[#E0F2FE]',
  },
  amber: {
    bg: 'bg-gradient-to-br from-[#9A3412] via-[#C2621A] to-[#D97706]',
    border: 'border-[#7C2D12] border-b-[#59200C]',
    kicker: 'text-[#FEF3C7]',
  },
  violet: {
    bg: 'bg-gradient-to-br from-[#5B21B6] via-[#6D28D9] to-[#7C3AED]',
    border: 'border-[#4C1D95] border-b-[#2E1065]',
    kicker: 'text-[#EDE9FE]',
  },
  rose: {
    bg: 'bg-gradient-to-br from-[#9F1239] via-[#BE123C] to-[#E11D48]',
    border: 'border-[#881337] border-b-[#4C0519]',
    kicker: 'text-[#FFE4E6]',
  },
  indigo: {
    bg: 'bg-gradient-to-br from-[#312E81] via-[#3730A3] to-[#4338CA]',
    border: 'border-[#1E1B4B] border-b-[#17143B]',
    kicker: 'text-[#E0E7FF]',
  },
};

/* Balanced Duolingo S-curve horizontal offsets */
const ZIGZAG_OFFSETS = [0, -20, -44, -22, 16, 44, 30, -6];

const FLANK_CHARACTERS: CharacterId[] = [
  'panda',
  'marco',
  'orso',
  'chiara',
  'valeria',
  'stilgar',
  'sofia',
  'gatto',
  'nonna',
  'luca',
  'fennec',
  'dalia',
  'bram',
  'falcon',
];

function getSectionStars(nodes: PathNode[], sectionNumber: number, progress: UserProgress): number {
  const sectionNodes = nodes.filter((n) => n.sectionNumber === sectionNumber);
  if (sectionNodes.length === 0) return 0;
  const doneCount = sectionNodes.filter((n) => isNodeDone(n, progress)).length;
  const ratio = doneCount / sectionNodes.length;
  if (ratio >= 1) return 3;
  if (ratio >= 0.5) return 2;
  if (ratio > 0) return 1;
  return 0;
}

function getGuideMessage(
  sortedNodes: PathNode[],
  currentIdx: number,
  progress: UserProgress
): string {
  const node = sortedNodes[currentIdx];
  if (!node) return 'Lecimy dalej!';
  if (node.kind === 'chest') return 'Otwórz skrzynię!';
  if (node.kind === 'trophy') return 'Finał modułu!';
  if (node.kind === 'story') return 'Czas na historię!';

  const nextChestIdx = sortedNodes.findIndex(
    (n, i) => i > currentIdx && n.kind === 'chest'
  );
  if (nextChestIdx !== -1) {
    const steps = nextChestIdx - currentIdx;
    if (steps === 1) return '1 krok do skrzyni!';
    if (steps <= 3) return `${steps} kroki do skrzyni!`;
  }

  const remainingXp = progress.dailyGoal - progress.dailyXp;
  if (remainingXp > 0 && remainingXp <= 60) {
    return `Do celu: ${remainingXp} XP!`;
  }
  return 'Zacznijmy tutaj!';
}

export const LearningPath: React.FC<LearningPathProps> = ({
  module,
  progress,
  soundEnabled,
  onStartLesson,
  onStartLegendary,
  onStartStory,
  onClaimChest,
  onOpenSeason,
  onOpenCafe,
  onJumpToSection,
  onOpenModuleModal,
  onStartTimedChallenge,
  onStartMicroDrill,
  isModuleCompleted,
  isFullCourseCompleted,
  onOpenDailyRefresh,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [chestCelebration, setChestCelebration] = useState<PathNode | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [crackingNodeId, setCrackingNodeId] = useState<string | null>(null);
  const crackTimerRef = useRef<number | null>(null);

  const isWinter = progress.theme === 'winter';
  const activeSkinId = getActivePathSkin(progress);
  const activeSkinDef = getPathSkinDef(activeSkinId);

  useEffect(() => {
    return () => {
      if (crackTimerRef.current !== null) {
        window.clearTimeout(crackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const moduleStats = getModuleProgress(module, progress);
  const banner = BANNER_THEMES[module.accentColor];
  const sortedNodes = [...module.nodes].sort((a, b) => a.order - b.order);

  const currentNode =
    sortedNodes.find((n) => !isNodeDone(n, progress)) ?? sortedNodes[sortedNodes.length - 1];
  const activeSectionNumber = currentNode?.sectionNumber ?? 1;
  const activeSectionTitle = currentNode?.sectionTitle ?? module.title;

  const selectedNode =
    sortedNodes.find((n) => n.id === selectedNodeId) ?? null;

  const selectedStatus: NodeStatus | null = selectedNode
    ? getNodeStatus(selectedNode, sortedNodes, progress)
    : null;

  const handleTileClick = (node: PathNode) => {
    playClickSound(soundEnabled);
    if (isWinter && getNodeStatus(node, sortedNodes, progress) !== 'completed') {
      setCrackingNodeId(node.id);
      if (crackTimerRef.current !== null) {
        window.clearTimeout(crackTimerRef.current);
      }
      crackTimerRef.current = window.setTimeout(() => {
        setCrackingNodeId((curr) => (curr === node.id ? null : curr));
      }, 420);
    }
    setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
  };

  const handleStartSelected = () => {
    if (!selectedNode || !selectedStatus) return;
    if (selectedStatus === 'locked') return;
    if (selectedNode.kind === 'chest') {
      playClickSound(soundEnabled);
      if (selectedStatus === 'current') {
        setChestCelebration(selectedNode);
        setSelectedNodeId(null);
      }
      return;
    }
    if (selectedNode.kind === 'story') {
      setSelectedNodeId(null);
      onStartStory(selectedNode);
      return;
    }
    setSelectedNodeId(null);
    onStartLesson(selectedNode);
  };

  const hasQuickSprints = Boolean(onStartMicroDrill || onStartTimedChallenge);

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Clean Duolingo-style Unit Header Card + Integrated 30s / 60s Strip in Same Module Color */}
      <section
        data-tour-id="hero-banner"
        aria-label={`Nagłówek modułu ${module.number}`}
        className={`relative w-full overflow-hidden rounded-2xl border-2 border-b-[5px] ${banner.bg} ${banner.border} text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_-12px_rgba(35,27,18,0.35)]`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/14 to-transparent"
        />
        <span
          aria-hidden="true"
          className="animate-path-banner-sheen pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />

        {onOpenSeason && (
          <SeasonPassBar
            totalXp={progress.xp}
            coffeeBeans={getCoffeeBeans(progress)}
            claimableCount={getClaimableRewardCount(progress)}
            goldPassUnlocked={Boolean(progress.goldPassUnlocked)}
            onOpenSeason={onOpenSeason}
          />
        )}

        <div className="relative z-10 flex items-stretch">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onOpenModuleModal();
            }}
            className="flex-1 min-w-0 px-4 sm:px-5 py-3.5 text-left hover:bg-black/8 transition-colors cursor-pointer"
          >
            <p className={`text-[11px] font-black tracking-[0.12em] uppercase ${banner.kicker} tabular-nums`}>
              Moduł {module.number}, Sekcja {activeSectionNumber} · {module.cefr} · {moduleStats.completed}/{moduleStats.total}
            </p>
            <h1 className="mt-0.5 font-display text-lg sm:text-xl font-black tracking-tight leading-snug text-white">
              {activeSectionTitle}
            </h1>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onOpenModuleModal();
            }}
            aria-label="Zmień moduł i przeglądaj sekcje kursu"
            title="Zmień moduł (1–12)"
            className="shrink-0 w-16 sm:w-[74px] border-l-2 border-black/15 hover:bg-black/12 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors"
          >
            <ListChecks className="w-6 h-6 text-white" aria-hidden="true" />
            <span className="text-[10px] font-black tracking-wide uppercase text-white/95">
              Moduły
            </span>
          </button>
        </div>

        {hasQuickSprints && (
          <div className="relative z-10 grid grid-cols-2 border-t-2 border-black/18 bg-black/18">
            {onStartMicroDrill && (
              <button
                type="button"
                data-testid="banner-drill-30s-btn"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onStartMicroDrill();
                }}
                aria-label="Karta Dnia 30 sekund — szybki trening"
                className="min-h-[46px] px-2.5 sm:px-3.5 py-2 flex items-center justify-center gap-2 text-white hover:bg-black/15 transition-colors cursor-pointer"
              >
                <AnimatedCharacterSvg
                  character="valeria"
                  mood="happy"
                  className="w-8 h-8 shrink-0 drop-shadow-xs"
                />
                <span className="inline-flex items-center gap-1 text-xs sm:text-[13px] font-black text-white whitespace-nowrap drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]">
                  <Zap className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                  <span>Karta Dnia · 30s</span>
                </span>
              </button>
            )}

            {onStartTimedChallenge && (
              <button
                type="button"
                data-testid="banner-sprint-60s-btn"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onStartTimedChallenge();
                }}
                aria-label="Sprint 60 sekund — wyzwanie na czas"
                className={`min-h-[46px] px-2.5 sm:px-3.5 py-2 flex items-center justify-center gap-2 text-white hover:bg-black/15 transition-colors cursor-pointer ${
                  onStartMicroDrill ? 'border-l-2 border-black/18' : 'col-span-2'
                }`}
              >
                <AnimatedCharacterSvg
                  character="marco"
                  mood="speaking"
                  className="w-8 h-8 shrink-0 drop-shadow-xs"
                />
                <span className="inline-flex items-center gap-1 text-xs sm:text-[13px] font-black text-white whitespace-nowrap drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]">
                  <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Sprint · 60s</span>
                </span>
              </button>
            )}
          </div>
        )}
      </section>

      {(isModuleCompleted || isFullCourseCompleted) && onOpenDailyRefresh && (
        <div
          data-testid="completed-module-refresh-card"
          className="mt-4 rounded-2xl dune-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-black tracking-[0.12em] uppercase text-[#15803D] dark:text-[#4ADE80]">
              {isFullCourseCompleted ? 'Kurs ukończony!' : `Moduł ${module.number} ukończony!`}
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#1E1810] dark:text-[#F4ECE0]">
              Możesz dalej powtarzać lekcje poniżej lub uruchomić Codzienną powtórkę (6 kółek).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onOpenDailyRefresh();
            }}
            className="btn-3d shrink-0 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] border border-[#075985] border-b-4 text-white text-xs font-black uppercase whitespace-nowrap cursor-pointer"
          >
            Codzienna powtórka
          </button>
        </div>
      )}

      {/* Centered Duolingo-style Winding Trail with Flanking Characters & Ambient Motes */}
      <div className="relative w-full overflow-x-clip pt-9 pb-8 flex flex-col items-center">
        {/* Soft drifting ambient sparkles / spice motes along the path */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
          {[
            { left: '8%', top: '6%', size: 'w-2 h-2', delay: '0s', dur: '6.2s' },
            { left: '88%', top: '12%', size: 'w-2.5 h-2.5', delay: '1.1s', dur: '7.4s' },
            { left: '14%', top: '28%', size: 'w-1.5 h-1.5', delay: '2.3s', dur: '5.8s' },
            { left: '84%', top: '42%', size: 'w-2 h-2', delay: '0.7s', dur: '6.9s' },
            { left: '10%', top: '58%', size: 'w-2.5 h-2.5', delay: '1.9s', dur: '7.1s' },
            { left: '90%', top: '74%', size: 'w-2 h-2', delay: '2.8s', dur: '6.5s' },
            { left: '18%', top: '88%', size: 'w-1.5 h-1.5', delay: '0.4s', dur: '6.0s' },
          ].map((m, i) => (
            <span
              key={`mote-${i}`}
              className={`animate-path-mote-drift absolute rounded-full ${m.size} ${
                isWinter
                  ? 'bg-[#7DD3FC]/55 shadow-[0_0_8px_rgba(125,211,252,0.7)]'
                  : i % 2 === 0
                  ? 'bg-[#F59E0B]/40 shadow-[0_0_8px_rgba(245,158,11,0.45)]'
                  : 'bg-[#4ADE80]/35 shadow-[0_0_8px_rgba(74,222,128,0.4)]'
              }`}
              style={{
                left: m.left,
                top: m.top,
                animationDelay: m.delay,
                animationDuration: m.dur,
              }}
            />
          ))}
        </div>

        {sortedNodes.map((node, idx) => {
          const prevSection = idx > 0 ? sortedNodes[idx - 1].sectionNumber : undefined;
          const isNewSection =
            typeof node.sectionNumber === 'number' &&
            node.sectionNumber !== prevSection;

          const status = getNodeStatus(node, sortedNodes, progress);
          const legendary = isNodeLegendary(node.id, progress);
          const offsetX = ZIGZAG_OFFSETS[idx % ZIGZAG_OFFSETS.length];
          const isSelected = selectedNode?.id === node.id;
          const isCracking = isWinter && crackingNodeId === node.id;
          const isFrozenNode = isWinter && status !== 'completed';
          const isThawedNode = isWinter && status === 'completed';
          const bestAcc = progress.nodeBestAccuracy[node.id];

          const isSectionLockedStart =
            isNewSection &&
            typeof node.sectionNumber === 'number' &&
            node.sectionNumber > 1 &&
            status === 'locked' &&
            node.kind !== 'chest';

          const sectionNum = node.sectionNumber ?? 1;
          const sectionStars = getSectionStars(sortedNodes, sectionNum, progress);
          const nodesInSameSectionBefore = sortedNodes
            .slice(0, idx)
            .filter((n) => (n.sectionNumber ?? 1) === sectionNum).length;

          // Item 5: Active guide mascot sits right beside the current node
          const showCurrentGuide = status === 'current' && !isSelected;
          const guideOnRight = offsetX <= 0;
          const guideMessage = showCurrentGuide
            ? getGuideMessage(sortedNodes, idx, progress)
            : '';

          // Place section mascot on open flanks per section (skip row if active guide already occupies it)
          const showSectionCompanion =
            !showCurrentGuide &&
            ((sectionNum === 1 && idx === 2) ||
              (sectionNum > 1 && nodesInSameSectionBefore === 2));

          const companionCharId =
            FLANK_CHARACTERS[(module.number + sectionNum - 2) % FLANK_CHARACTERS.length];
          const companionOnRight = offsetX <= 0;

          const ringRadius = 41;
          const circumference = 2 * Math.PI * ringRadius;
          const ringProgress =
            status === 'completed' ? 1 : status === 'current' ? 0.55 : 0;
          const strokeDashoffset = circumference * (1 - ringProgress);

          let buttonColors =
            'bg-[#E5E0D5] dark:bg-[#231D17] border-[#C8BFB0] dark:border-[#3A3024] border-b-[#B0A594] dark:border-b-[#120E0B] text-[#8E8272] dark:text-[#786550]';
          if (status === 'completed') {
            if (legendary && node.kind !== 'chest' && node.kind !== 'story') {
              buttonColors =
                'bg-gradient-to-br from-[#FCD34D] via-[#F59E0B] to-[#D97706] hover:from-[#FDE68A] hover:to-[#F59E0B] border-[#92400E] border-b-[#78350F] text-[#2A1A10]';
            } else if (node.kind === 'trophy') {
              buttonColors =
                'bg-[#F59E0B] hover:bg-[#FBBF24] border-[#B45309] border-b-[#92400E] text-[#231B12]';
            } else if (node.kind === 'story') {
              buttonColors =
                'bg-[#0284C7] hover:bg-[#0369A1] border-[#075985] border-b-[#0C4A6E] text-white';
            } else {
              buttonColors =
                activeSkinId === 'classic'
                  ? 'bg-[#4DAE1C] hover:bg-[#439A17] border-[#2B7A14] border-b-[#1E560C] text-white'
                  : activeSkinDef.completedNodeClass;
            }
          } else if (status === 'current') {
            if (node.kind === 'story') {
              buttonColors =
                'bg-[#0284C7] hover:bg-[#0369A1] border-[#075985] border-b-[#0C4A6E] text-white';
            } else {
              buttonColors =
                activeSkinId === 'classic'
                  ? 'bg-[#4DAE1C] hover:bg-[#439A17] border-[#2B7A14] border-b-[#1E560C] text-white'
                  : activeSkinDef.activeNodeClass;
            }
          }

          const renderNodeIcon = () => {
            if (legendary && status === 'completed' && node.kind !== 'chest' && node.kind !== 'story') {
              return <Crown className="w-7 h-7 fill-[#FEF3C7]" aria-hidden="true" />;
            }
            if (node.kind === 'trophy') {
              return (
                <Trophy
                  className={`w-7 h-7 ${
                    status === 'completed' || status === 'current'
                      ? 'animate-trophy-gleam fill-[#FEF3C7]/60'
                      : ''
                  }`}
                  aria-hidden="true"
                />
              );
            }
            if (status === 'completed') {
              return <Check className="w-8 h-8 stroke-[3]" aria-hidden="true" />;
            }
            if (status === 'locked') {
              return <Lock className="w-6 h-6" aria-hidden="true" />;
            }
            if (node.kind === 'story') {
              return <BookOpenText className="w-7 h-7" aria-hidden="true" />;
            }
            if (node.kind === 'review') {
              return <RotateCcw className="w-7 h-7" aria-hidden="true" />;
            }
            return <Star className="w-7 h-7 fill-current" aria-hidden="true" />;
          };

          const statusText =
            status === 'completed'
              ? legendary
                ? 'Poziom Legendarny'
                : 'Ukończono'
              : status === 'current'
              ? 'Aktualna'
              : 'Zablokowana';

          return (
            <React.Fragment key={node.id}>
              {/* Centered Section Hairline Divider (Duolingo Style) */}
              {isNewSection &&
                node.sectionTitle &&
                typeof node.sectionNumber === 'number' &&
                node.sectionNumber > 1 && (
                  <div className="w-full max-w-md px-3 mt-4 mb-7 flex items-center gap-3">
                    <div
                      className={`flex-1 h-px ${
                        sectionStars === 3
                          ? 'bg-gradient-to-r from-transparent via-[#F59E0B] to-[#FBBF24]'
                          : 'bg-[#D4C5AA] dark:bg-[#3A3024]'
                      }`}
                    />
                    <div className="text-center max-w-[230px]">
                      <p
                        className={`inline-flex items-center gap-1 text-[10px] font-black tracking-[0.14em] uppercase ${
                          sectionStars === 3
                            ? 'text-[#B45309] dark:text-[#FBBF24]'
                            : 'text-[#15803D] dark:text-[#4ADE80]'
                        }`}
                      >
                        {sectionStars === 3 && (
                          <Sparkles className="w-3 h-3 animate-chest-path-sparkle" aria-hidden="true" />
                        )}
                        <span>Sekcja {node.sectionNumber}</span>
                      </p>
                      <h2 className="font-display text-sm sm:text-base font-black text-[#1E1810] dark:text-[#F4ECE0] leading-tight">
                        {node.sectionTitle}
                      </h2>
                    </div>
                    <div
                      className={`flex-1 h-px ${
                        sectionStars === 3
                          ? 'bg-gradient-to-l from-transparent via-[#F59E0B] to-[#FBBF24]'
                          : 'bg-[#D4C5AA] dark:bg-[#3A3024]'
                      }`}
                    />
                  </div>
                )}

              {/* Jump Ahead Entry on Locked Sections */}
              {isSectionLockedStart && typeof node.sectionNumber === 'number' && (
                <div className="relative flex flex-col items-center mb-7">
                  <button
                    type="button"
                    data-tour-id={node.sectionNumber === 2 ? 'path-jump' : undefined}
                    onClick={() => {
                      playClickSound(soundEnabled);
                      onJumpToSection(
                        node.sectionNumber!,
                        node.sectionTitle ?? node.title
                      );
                    }}
                    className="group flex flex-col items-center cursor-pointer"
                    aria-label={`Przeskocz tutaj — test do Sekcji ${node.sectionNumber}: ${node.sectionTitle ?? node.title}`}
                  >
                    <span className="mb-2 px-3 py-1 rounded-lg bg-[#FAF5EA] dark:bg-[#1C1713] border border-[#BBA47E] dark:border-[#4A3D2D] text-[11px] font-black tracking-[0.08em] uppercase text-[#0284C7] dark:text-[#38BDF8] group-hover:border-[#0284C7] transition-colors">
                      Przeskocz tutaj
                    </span>
                    <span className="path-btn-25d relative w-16 h-16 rounded-full bg-[#0284C7] hover:bg-[#0369A1] border-2 border-[#075985] border-b-[5px] text-white flex items-center justify-center">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1.5 inset-x-3 h-2.5 rounded-full bg-gradient-to-b from-white/40 to-transparent"
                      />
                      <FastForward className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              )}

              <div
                className={`relative flex flex-col items-center mb-6 last:mb-2 w-full px-2 ${
                  idx < 10 ? 'animate-path-node-enter' : ''
                }`}
                style={idx < 10 ? { animationDelay: `${Math.min(idx * 45, 360)}ms` } : undefined}
              >

                {/* Item 5: Active Guide Mascot beside the Current Node */}
                {showCurrentGuide && (
                  <div
                    data-testid="path-guide-mascot"
                    aria-hidden="true"
                    className={`pointer-events-none flex flex-col items-center absolute top-6 z-20 max-w-[116px] sm:max-w-[138px] ${
                      guideOnRight ? 'right-1 sm:right-4' : 'left-1 sm:left-4'
                    }`}
                  >
                    <div className="relative mb-1 px-2.5 py-1 rounded-xl bg-[#FAF5EA] dark:bg-[#1E1914] border-2 border-[#D4C5AA] dark:border-[#4A3D2D] shadow-sm text-[10px] sm:text-[11px] font-black leading-tight text-center text-[#1E1810] dark:text-[#F4ECE0]">
                      {guideMessage}
                      <span
                        className={`absolute -bottom-1.5 w-2.5 h-2.5 bg-[#FAF5EA] dark:bg-[#1E1914] border-r-2 border-b-2 border-[#D4C5AA] dark:border-[#4A3D2D] rotate-45 ${
                          guideOnRight ? 'left-4' : 'right-4'
                        }`}
                      />
                    </div>
                    <div className="animate-guide-bob">
                      <MascotSvg
                        mood={node.kind === 'chest' || node.kind === 'trophy' ? 'celebrate' : 'encourage'}
                        className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-[0_6px_12px_rgba(35,27,18,0.2)]"
                      />
                    </div>
                  </div>
                )}

                {/* Right/Left Flank: Large Path Mascot + 3 Mastery Stars */}
                {showSectionCompanion && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none flex flex-col items-center absolute -top-2 z-0 ${
                      companionOnRight ? 'right-0 sm:right-2' : 'left-0 sm:left-2'
                    } ${sectionStars === 0 && sectionNum > 1 ? 'opacity-65 saturate-50' : ''}`}
                  >
                    <div className="animate-dune-float">
                      {companionCharId === 'panda' ? (
                        <MascotSvg
                          mood={sectionStars > 0 ? 'celebrate' : 'coffee'}
                          className="w-24 h-24 sm:w-32 sm:h-32"
                        />
                      ) : (
                        <AnimatedCharacterSvg
                          character={companionCharId}
                          mood={sectionStars > 0 ? 'happy' : 'idle'}
                          className="w-24 h-26 sm:w-32 sm:h-34"
                        />
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1">
                      {[1, 2, 3].map((starIdx) => {
                        const lit = sectionStars >= starIdx;
                        return (
                          <Star
                            key={starIdx}
                            className={`w-4 h-4 sm:w-5 sm:h-5 ${
                              lit
                                ? 'animate-path-star-wave fill-[#F59E0B] text-[#D97706] drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]'
                                : 'fill-[#D8CFC2] text-[#C5B9A8] dark:fill-[#2B241D] dark:text-[#3A3024]'
                            }`}
                            style={lit ? { animationDelay: `${(starIdx - 1) * 0.25}s` } : undefined}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Centered Path Node along S-curve */}
                <div
                  className="relative z-10 flex flex-col items-center"
                  style={{ transform: `translateX(${offsetX}px)` }}
                >
                  {status === 'current' && !isSelected && (
                    <div className="dune-pill-gloss animate-dune-float mb-2 relative z-10 px-3 py-1 rounded-xl bg-[#FAF5EA] dark:bg-[#1E1914] text-[#15803D] dark:text-[#4ADE80] border-2 border-[#D4C5AA] dark:border-[#3A3024] shadow-sm text-[11px] font-black tracking-wide uppercase whitespace-nowrap">
                      {node.kind === 'chest'
                        ? 'Odbierz bonus'
                        : node.kind === 'story'
                        ? 'Nowa historia'
                        : 'Zacznij tutaj'}
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-[#FAF5EA] dark:bg-[#1E1914] border-r-2 border-b-2 border-[#D4C5AA] dark:border-[#3A3024] rotate-45"
                      />
                    </div>
                  )}

                  {node.kind === 'chest' ? (
                    <button
                      type="button"
                      onClick={() => handleTileClick(node)}
                      aria-expanded={isSelected}
                      aria-label={`${node.title} (${statusText})`}
                      className={`group relative w-[124px] h-[124px] sm:w-[138px] sm:h-[138px] -my-2 flex items-center justify-center cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F59E0B] rounded-3xl ${
                        isCracking ? 'animate-ice-crack-shake' : ''
                      }`}
                    >
                      <TreasureChestSvg
                        locked={status === 'locked'}
                        claimed={status === 'completed'}
                        ready={status === 'current'}
                        className="w-[120px] h-[120px] sm:w-[134px] sm:h-[134px] drop-shadow-[0_10px_14px_rgba(35,27,18,0.28)]"
                      />
                      {/* Item 3: Extra twinkling sparkles on ready & claimed chests */}
                      {(status === 'current' || status === 'completed') && (
                        <>
                          <Sparkles
                            aria-hidden="true"
                            className="animate-chest-path-sparkle pointer-events-none absolute top-2 right-3 w-5 h-5 text-[#F59E0B] drop-shadow-[0_0_4px_rgba(251,191,36,0.75)]"
                          />
                          <Sparkles
                            aria-hidden="true"
                            className="animate-chest-path-sparkle pointer-events-none absolute bottom-5 left-2 w-4 h-4 text-[#FBBF24]"
                            style={{ animationDelay: '0.9s' }}
                          />
                        </>
                      )}
                      {isCracking && (
                        <svg
                          viewBox="0 0 48 48"
                          aria-hidden="true"
                          className="animate-ice-fracture-flash pointer-events-none absolute inset-4 w-auto h-auto"
                        >
                          <path
                            d={getIceCrackPath(idx)}
                            fill="none"
                            stroke="#FFFFFF"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </button>
                  ) : (
                    <div className="relative w-[84px] h-[84px] flex items-center justify-center">
                      <svg
                        viewBox="0 0 96 96"
                        className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                        aria-hidden="true"
                      >
                        <circle
                          cx="48"
                          cy="48"
                          r={ringRadius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="5.5"
                          className={
                            status === 'completed'
                              ? 'text-[#F59E0B]/35 dark:text-[#5E421B]'
                              : 'text-[#DDD1BD] dark:text-[#332A21]'
                          }
                        />
                        {ringProgress > 0 && (
                          <circle
                            cx="48"
                            cy="48"
                            r={ringRadius}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="5.5"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            className={
                              legendary
                                ? 'text-[#F59E0B]'
                                : node.kind === 'story'
                                ? 'text-[#0284C7] dark:text-[#38BDF8]'
                                : 'text-[#4DAE1C] dark:text-[#4ADE80]'
                            }
                          />
                        )}
                      </svg>

                      {status === 'current' && (
                        <>
                          <span
                            aria-hidden="true"
                            className={`animate-dune-pulse-ring pointer-events-none absolute inset-1 rounded-full border-2 ${
                              node.kind === 'story'
                                ? 'border-[#0284C7]/65 dark:border-[#38BDF8]/65'
                                : node.kind === 'trophy'
                                ? 'border-[#F59E0B]/80 dark:border-[#FBBF24]/80'
                                : 'border-[#4DAE1C]/65 dark:border-[#4ADE80]/65'
                            }`}
                          />
                          <span
                            aria-hidden="true"
                            className={`animate-path-node-ripple pointer-events-none absolute inset-0 rounded-full border-2 ${
                              node.kind === 'story'
                                ? 'border-[#0284C7]/45 dark:border-[#38BDF8]/45'
                                : node.kind === 'trophy'
                                ? 'border-[#F59E0B]/55 dark:border-[#FBBF24]/55'
                                : 'border-[#4DAE1C]/45 dark:border-[#4ADE80]/45'
                            }`}
                            style={{ animationDelay: '0.8s' }}
                          />
                        </>
                      )}

                      {/* Golden sparkles orbiting active/completed trophy OR completed legendary nodes */}
                      {((node.kind === 'trophy' && status !== 'locked') ||
                        (legendary && status === 'completed')) && (
                        <>
                          <Sparkles
                            aria-hidden="true"
                            className="animate-chest-path-sparkle pointer-events-none absolute -top-1 -right-1 w-4 h-4 text-[#F59E0B] drop-shadow-[0_0_4px_rgba(251,191,36,0.7)] z-20"
                          />
                          <Sparkles
                            aria-hidden="true"
                            className="animate-chest-path-sparkle pointer-events-none absolute bottom-0 -left-1 w-3.5 h-3.5 text-[#FBBF24] z-20"
                            style={{ animationDelay: '1.05s' }}
                          />
                        </>
                      )}

                      <button
                        type="button"
                        data-tour-id={idx === 0 ? 'path-first-node' : undefined}
                        data-winter-state={
                          isWinter ? (isThawedNode ? 'thawed' : 'frozen') : undefined
                        }
                        onClick={() => handleTileClick(node)}
                        aria-expanded={isSelected}
                        aria-label={`${node.title} (${statusText})`}
                        className={`path-btn-25d relative w-[66px] h-[66px] rounded-full flex items-center justify-center border-2 border-b-[6px] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15803D] ${buttonColors} ${
                          isFrozenNode && status === 'locked'
                            ? 'winter-ice-node-frozen'
                            : isFrozenNode && status === 'current'
                              ? 'winter-ice-node-current'
                              : isThawedNode
                                ? 'winter-ice-node-thawed'
                                : ''
                        } ${isCracking ? 'animate-ice-crack-shake' : ''}`}
                      >
                        {status !== 'locked' && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1.5 inset-x-3 h-2.5 rounded-full bg-gradient-to-b from-white/45 to-transparent"
                          />
                        )}
                        {isFrozenNode && (
                          <svg
                            viewBox="0 0 48 48"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 w-full h-full"
                          >
                            {/* Translucent frost gloss sheen */}
                            <path
                              d="M4 18 L24 2 L35 2 L4 29 Z"
                              fill="#FFFFFF"
                              fillOpacity={status === 'locked' ? '0.46' : '0.26'}
                            />
                            <path
                              d="M20 46 L46 21 L46 31 L30 46 Z"
                              fill="#E0F2FE"
                              fillOpacity={status === 'locked' ? '0.36' : '0.2'}
                            />
                            {/* Subtle ambient hairline crack; flashes bright on press */}
                            <path
                              d={getIceCrackPath(idx)}
                              fill="none"
                              stroke={isCracking ? '#FFFFFF' : '#E0F2FE'}
                              strokeWidth={isCracking ? '2.6' : '1.3'}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeOpacity={isCracking ? '1' : status === 'locked' ? '0.78' : '0.48'}
                              className={isCracking ? 'animate-ice-fracture-flash' : ''}
                            />
                          </svg>
                        )}
                        {isThawedNode && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-inset ring-[#FDE68A]/70"
                          />
                        )}
                        <span className={status === 'current' ? 'animate-path-icon-breathe inline-flex' : 'inline-flex'}>
                          {renderNodeIcon()}
                        </span>
                      </button>

                      {status === 'completed' && (
                        <span
                          aria-hidden="true"
                          className={`absolute top-1 right-1 w-5 h-5 rounded-full border border-[#231B12]/40 flex items-center justify-center shadow-xs ${
                            legendary && node.kind !== 'story'
                              ? 'bg-[#F59E0B] text-[#2A1A10]'
                              : 'bg-[#15803D] text-white'
                          }`}
                        >
                          {legendary && node.kind !== 'story' ? (
                            <Crown className="w-3 h-3 fill-current" />
                          ) : (
                            <Check className="w-3 h-3 stroke-[3]" />
                          )}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Compact Centered Node Title */}
                  <p className="mt-1 text-[11px] font-extrabold text-[#5C4934] dark:text-[#C8B594] text-center max-w-[152px] sm:max-w-[180px] truncate">
                    {node.kind !== 'chest' ? `${node.order}. ` : ''}
                    {node.title}
                  </p>

                  {/* Animated Curved S-Trail Connector between consecutive nodes */}
                  {idx < sortedNodes.length - 1 &&
                    (() => {
                      const nextOffsetX = ZIGZAG_OFFSETS[(idx + 1) % ZIGZAG_OFFSETS.length];
                      const nextNode = sortedNodes[idx + 1];
                      const sameSection =
                        (node.sectionNumber ?? 1) === (nextNode.sectionNumber ?? 1);
                      if (!sameSection) return null;
                      const dx = nextOffsetX - offsetX;
                      const midX = 80;
                      const startX = midX;
                      const endX = midX + dx;
                      const d = `M ${startX} 0 C ${startX} 16, ${endX} 16, ${endX} 32`;
                      const isLit = status === 'completed' || status === 'current';
                      return (
                        <svg
                          viewBox="0 0 160 32"
                          aria-hidden="true"
                          className="pointer-events-none -mt-0.5 -mb-6 w-[160px] h-8 overflow-visible"
                        >
                          <path
                            d={d}
                            fill="none"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray={isLit ? '6 6' : '4 7'}
                            className={
                              isWinter
                                ? status === 'completed'
                                  ? 'stroke-[#22C55E] animate-path-dash-flow'
                                  : 'stroke-[#7DD3FC]/80 animate-path-dash-flow'
                                : status === 'completed'
                                ? 'stroke-[#F59E0B] animate-path-dash-flow'
                                : status === 'current'
                                ? 'stroke-[#4DAE1C]/80 dark:stroke-[#4ADE80]/80 animate-path-dash-flow'
                                : 'stroke-[#D4C5AA] dark:stroke-[#3A3024]'
                            }
                          />
                        </svg>
                      );
                    })()}
                </div>

                {isSelected && selectedNode && selectedStatus && (
                  <div
                    role="region"
                    aria-label={`Podgląd: ${selectedNode.title}`}
                    className="animate-dune-card-enter relative z-20 mt-4 w-full max-w-sm rounded-2xl dune-card p-5 text-left"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#15803D] dark:text-[#4ADE80]">
                          {selectedNode.sectionNumber
                            ? `Sekcja ${selectedNode.sectionNumber} · `
                            : ''}
                          Krok {selectedNode.order} · {selectedNode.xpReward} XP
                        </p>
                        <h3 className="mt-1 font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
                          {selectedNode.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playClickSound(soundEnabled);
                          setSelectedNodeId(null);
                        }}
                        aria-label="Zamknij podgląd lekcji"
                        className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#C8B594] dark:border-[#3A3024] text-[#5C4934] hover:bg-[#EFE4D0] dark:text-[#D1C1AA] dark:hover:bg-[#241E18] cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="mt-1.5 text-sm font-medium text-[#4A3B2B] dark:text-[#C8B594]">
                      {selectedNode.grammarFocus}
                    </p>

                    {selectedStatus === 'locked' ? (
                      <div className="mt-4 space-y-2.5">
                        <div className="px-3.5 py-2.5 rounded-xl bg-[#EFE4D0] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#3A3024] text-xs font-semibold text-[#5C4934] dark:text-[#C8B594]">
                          Ukończ poprzednie kroki w tym module lub zdaj test sprawdzający.
                        </div>
                        {typeof selectedNode.sectionNumber === 'number' &&
                          selectedNode.sectionNumber > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                playClickSound(soundEnabled);
                                setSelectedNodeId(null);
                                onJumpToSection(
                                  selectedNode.sectionNumber!,
                                  selectedNode.sectionTitle ?? selectedNode.title
                                );
                              }}
                              className="btn-3d w-full py-2.5 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] border border-[#075985] border-b-4 text-white font-black text-xs uppercase cursor-pointer"
                            >
                              Przeskocz do Sekcji {selectedNode.sectionNumber}
                            </button>
                          )}
                      </div>
                    ) : selectedNode.kind === 'chest' ? (
                      selectedStatus === 'completed' ? (
                        <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#F5E4C3] dark:bg-[#2B2012] border border-[#C2621A]/40 text-xs font-bold text-[#7C3A0D] dark:text-[#FCD34D]">
                          Ta skrzynka bonusowa została już odebrana!
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStartSelected}
                          className="btn-3d mt-4 w-full py-3 px-4 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] border border-[#B45309] border-b-4 text-[#231B12] font-black uppercase text-sm cursor-pointer"
                        >
                          Otwórz skrzynkę (+{selectedNode.xpReward} XP)
                        </button>
                      )
                    ) : selectedNode.kind === 'story' ? (
                      <button
                        type="button"
                        onClick={handleStartSelected}
                        className="btn-3d mt-4 w-full py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] border border-[#075985] border-b-4 text-white font-black uppercase text-sm cursor-pointer"
                      >
                        {selectedStatus === 'completed'
                          ? `Przeczytaj ponownie (+${selectedNode.xpReward} XP)`
                          : `Przeczytaj historię (+${selectedNode.xpReward} XP)`}
                      </button>
                    ) : (
                      <div className="mt-4 space-y-2.5">
                        {selectedStatus === 'completed' && (
                          <div className="rounded-xl bg-[#F5E4C3]/80 dark:bg-[#2B2012]/80 border border-[#C2621A]/50 p-3 space-y-2.5">
                            <p className="text-[11px] font-bold text-[#78350F] dark:text-[#FDE68A] leading-snug">
                              Tryb mistrzowski: wpisujesz odpowiedzi z pamięci bez kafelków i bez podpowiedzi (maks. 3 błędy).
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                const target = selectedNode;
                                setSelectedNodeId(null);
                                onStartLegendary(target);
                              }}
                              className="btn-3d w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#F59E0B] via-[#EAB308] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] border border-[#92400E] border-b-4 text-[#231B12] font-black uppercase text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <Crown className="w-4 h-4 fill-[#FEF3C7]" aria-hidden="true" />
                              <span>
                                {isNodeLegendary(selectedNode.id, progress)
                                  ? `Powtórz Poziom Legendarny (+${selectedNode.xpReward * 2} XP)`
                                  : `Wyzwanie Legendarne (+${selectedNode.xpReward * 2} XP)`}
                              </span>
                            </button>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={handleStartSelected}
                          className="btn-3d w-full py-3 px-4 rounded-xl bg-[#4DAE1C] hover:bg-[#439A17] border border-[#1E560C] border-b-4 text-white font-black uppercase text-sm cursor-pointer"
                        >
                          {selectedStatus === 'completed'
                            ? `Powtórz lekcję (+${selectedNode.xpReward} XP)`
                            : `Rozpocznij lekcję (+${selectedNode.xpReward} XP)`}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Floating Scroll to Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => {
            playClickSound(soundEnabled);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="Przewiń na górę ścieżki"
          title="Przewiń na górę"
          className="btn-3d fixed bottom-20 lg:bottom-8 right-4 sm:right-6 z-20 w-11 h-11 rounded-2xl bg-[#F59E0B] hover:bg-[#FBBF24] border border-[#B45309] border-b-4 text-[#231B12] shadow-lg flex items-center justify-center cursor-pointer"
        >
          <ArrowUp className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
        </button>
      )}

      {chestCelebration && (
        <ChestOpeningModal
          title={chestCelebration.title}
          soundEnabled={soundEnabled}
          onTriggerOpen={() => onClaimChest(chestCelebration)}
          onClose={() => setChestCelebration(null)}
          onOpenCafe={() => {
            if (onOpenCafe) onOpenCafe();
          }}
        />
      )}
    </div>
  );
};
