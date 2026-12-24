import { ChevronRight, Coffee, Crown, Gift } from 'lucide-react';
import { getSeasonLevelInfo } from '../utils/seasonPassLogic';

interface SeasonPassBarProps {
  totalXp: number;
  coffeeBeans: number;
  claimableCount: number;
  goldPassUnlocked: boolean;
  onOpenSeason: () => void;
}

const DIABLO_SEGMENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function SeasonPassBar({
  totalXp,
  coffeeBeans,
  claimableCount,
  goldPassUnlocked,
  onOpenSeason,
}: SeasonPassBarProps) {
  const info = getSeasonLevelInfo(totalXp);
  const fillWidth = Math.max(info.progressPercent > 0 ? 2 : 0, info.progressPercent);

  return (
    <button
      type="button"
      onClick={onOpenSeason}
      data-testid="season-pass-bar"
      aria-label={`Karnet Sezonowy, poziom ${info.level}, ${info.xpIntoLevel} z ${info.xpForNextLevel} XP. Kliknij, aby otworzyć.`}
      className="relative z-10 w-full block text-left bg-white/10 hover:bg-white/16 transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FDE047]"
    >
      {/* Unified compact top bar row */}
      <div className="flex items-center justify-between gap-2 px-3.5 sm:px-5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`shrink-0 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-black tracking-wider uppercase tabular-nums border ${
              goldPassUnlocked
                ? 'bg-[#F59E0B] text-[#1E1810] border-[#FDE047]'
                : 'bg-white/18 text-[#FEF3C7] border-white/35'
            }`}
          >
            <Crown className="w-3 h-3 shrink-0" aria-hidden="true" />
            LVL {info.level}
          </span>
          <span className="text-[11px] font-black uppercase tracking-[0.08em] text-white/95 truncate">
            Karnet
          </span>
          <span className="text-[11px] font-bold tabular-nums text-white/85 whitespace-nowrap">
            {info.isMaxLevel ? 'MAX' : `${info.xpIntoLevel}/${info.xpForNextLevel} XP`}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 text-[11px] font-black tabular-nums text-[#FEF3C7] whitespace-nowrap">
            <Coffee className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {coffeeBeans}
          </span>

          {claimableCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F59E0B] text-[#1E1810] px-1.5 py-0.5 text-[10px] font-black tabular-nums whitespace-nowrap shadow-xs">
              <Gift className="w-3 h-3 shrink-0" aria-hidden="true" />
              {claimableCount}
            </span>
          ) : (
            <ChevronRight
              className="w-4 h-4 text-white/80 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0"
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      {/* Diablo-style full-width segmented XP gauge divider harmonized with module color */}
      <div
        aria-hidden="true"
        className="relative w-full h-[9px] bg-white/24 border-y border-white/30 overflow-hidden"
      >
        {/* Radiant golden-amber fill */}
        <div
          className="relative h-full transition-all duration-500 bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#FEF08A] shadow-[0_0_8px_rgba(253,224,71,0.7)]"
          style={{ width: `${fillWidth}%` }}
        >
          {/* Specular top glint along the bar */}
          <span className="absolute inset-x-0 top-0 h-[2px] bg-white/60" />
          {/* Glowing leading edge spark */}
          {fillWidth > 0 && fillWidth < 100 && (
            <span className="absolute right-0 top-0 bottom-0 w-[3px] bg-[#FFFBEB] shadow-[0_0_6px_#FEF08A]" />
          )}
        </div>

        {/* 10 classic Diablo-style segment dividers across the full width */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-10">
          {DIABLO_SEGMENTS.map((idx) => (
            <span
              key={idx}
              className={idx === 0 ? '' : 'border-l border-white/45'}
            />
          ))}
        </div>
      </div>
    </button>
  );
}
