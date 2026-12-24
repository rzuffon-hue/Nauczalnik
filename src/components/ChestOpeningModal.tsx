import { useEffect, useRef, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import type { ChestLootItem, ChestLootResult, RewardRarity } from '../utils/seasonPassLogic';
import { RARITY_LABELS, getCafeItemDef } from '../utils/seasonPassLogic';
import { ConfettiBurst } from './ConfettiBurst';
import {
  BeansRewardSvg,
  CafeItemIconSvg,
  PostcardRewardSvg,
  ShieldRewardSvg,
  TitleRewardSvg,
  XpRewardSvg,
} from './SeasonRewardSvg';
import {
  playChestPopBurstSound,
  playChestShakeSound,
  playLootChimeSound,
} from '../utils/soundEffects';

interface ChestOpeningModalProps {
  title: string;
  soundEnabled: boolean;
  onTriggerOpen: () => ChestLootResult | null;
  onClose: () => void;
  onOpenCafe: () => void;
}

const RARITY_STYLES: Record<RewardRarity, { border: string; badge: string; text: string }> = {
  common: {
    border: 'border-[#C8B594] dark:border-[#4A3D2D]',
    badge: 'bg-[#E6D9C2] text-[#4A3B2B] dark:bg-[#2E261E] dark:text-[#D9C7A9]',
    text: 'text-[#6B5A45] dark:text-[#C5B398]',
  },
  rare: {
    border: 'border-[#0284C7] dark:border-[#38BDF8]',
    badge: 'bg-[#E0F2FE] text-[#0369A1] dark:bg-[#0C4A6E] dark:text-[#BAE6FD]',
    text: 'text-[#0284C7] dark:text-[#38BDF8]',
  },
  epic: {
    border: 'border-[#7C3AED] dark:border-[#A78BFA]',
    badge: 'bg-[#EDE9FE] text-[#5B21B6] dark:bg-[#3B0764] dark:text-[#DDD6FE]',
    text: 'text-[#7C3AED] dark:text-[#C4B5FD]',
  },
  legendary: {
    border: 'border-[#D97706] dark:border-[#FBBF24]',
    badge: 'bg-[#FEF3C7] text-[#92400E] dark:bg-[#78350F] dark:text-[#FDE68A]',
    text: 'text-[#B45309] dark:text-[#FBBF24]',
  },
};

function LootIcon({ item }: { item: ChestLootItem }) {
  if (item.kind === 'beans') return <BeansRewardSvg amount={item.amount} className="w-10 h-10" />;
  if (item.kind === 'xp') return <XpRewardSvg className="w-10 h-10" />;
  if (item.kind === 'shield') return <ShieldRewardSvg className="w-10 h-10" />;
  if (item.kind === 'cafe_item' && item.cafeItemId) {
    return <CafeItemIconSvg itemId={item.cafeItemId} className="w-10 h-10" />;
  }
  if (item.kind === 'postcard' && item.postcardId) {
    return <PostcardRewardSvg postcardId={item.postcardId} className="w-10 h-10" />;
  }
  return <TitleRewardSvg className="w-10 h-10" />;
}

export function ChestOpeningModal({
  title,
  soundEnabled,
  onTriggerOpen,
  onClose,
  onOpenCafe,
}: ChestOpeningModalProps) {
  const [stage, setStage] = useState<'closed' | 'shaking' | 'revealed'>('closed');
  const [loot, setLoot] = useState<ChestLootResult | null>(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleOpenClick = () => {
    if (stage !== 'closed') return;
    setStage('shaking');
    playChestShakeSound(soundEnabled);

    const openTimer = window.setTimeout(() => {
      const result = onTriggerOpen();
      setLoot(result);
      setStage('revealed');
      playChestPopBurstSound(soundEnabled);

      const items = result?.items ?? [];
      items.forEach((item, idx) => {
        const rarityBoost =
          item.rarity === 'legendary' ? 5 : item.rarity === 'epic' ? 3 : item.rarity === 'rare' ? 2 : 0;
        const t = window.setTimeout(() => {
          setVisibleCount((prev) => Math.max(prev, idx + 1));
          playLootChimeSound(soundEnabled, rarityBoost + idx);
        }, 160 + idx * 240);
        timersRef.current.push(t);
      });
    }, 760);

    timersRef.current.push(openTimer);
  };

  const unlockedCafeDef = loot?.unlockedCafeItemId
    ? getCafeItemDef(loot.unlockedCafeItemId)
    : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Otwieranie skrzyni z nagrodami"
      data-testid="chest-opening-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[3px] p-4"
    >
      <div className="relative w-full max-w-md rounded-3xl border-2 border-[#D5C4A7] dark:border-[#4A3D2D] bg-[#FAF5EA] dark:bg-[#171310] p-6 text-center overflow-hidden shadow-2xl animate-dune-modal">
        {/* Spinning sunbeam burst behind chest when revealed */}
        {stage === 'revealed' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <div
              className="w-[560px] h-[560px] opacity-25 dark:opacity-20 animate-chest-sunbeam"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, #F59E0B 0deg 14deg, transparent 14deg 30deg)',
              }}
            />
          </div>
        )}

        {stage === 'revealed' && <ConfettiBurst active={true} />}

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Zamknij"
          className="absolute right-3 top-3 z-20 p-2 rounded-xl text-[#8E7554] hover:text-[#1E1810] dark:hover:text-[#F5EFE6] hover:bg-[#EFE4D0] dark:hover:bg-[#2A221B] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Stage label */}
        <div className="relative z-10 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#B45309] dark:text-[#FBBF24]">
          {stage === 'closed' && 'Skrzynia na ścieżce'}
          {stage === 'shaking' && 'Otwieranie skarbu...'}
          {stage === 'revealed' && (loot?.headline ?? 'Nagrody odebrane!')}
        </div>
        <h2 className="relative z-10 mt-1 font-display text-2xl font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
          {stage === 'revealed' ? 'Oto Twoje łupy!' : title}
        </h2>

        {/* Interactive Chest SVG Pedestal */}
        <div className="relative z-10 mx-auto my-5 flex h-40 w-44 items-center justify-center">
          {/* Glowing aura */}
          <div
            className={`absolute h-32 w-32 rounded-full transition-all duration-300 ${
              stage === 'closed'
                ? 'bg-[#F59E0B]/20 animate-dune-pulse-ring'
                : stage === 'shaking'
                  ? 'bg-[#F59E0B]/45 scale-125'
                  : 'bg-[#FBBF24]/35 scale-150'
            }`}
          />

          {/* Rising sparks while shaking */}
          {stage === 'shaking' && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {[20, 38, 54, 68, 82].map((left, idx) => (
                <Sparkles
                  key={left}
                  className="absolute w-4 h-4 text-[#FBBF24] animate-chest-spark"
                  style={{
                    left: `${left}%`,
                    bottom: '34%',
                    animationDelay: `${idx * 0.12}s`,
                  }}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleOpenClick}
            disabled={stage !== 'closed'}
            aria-label={stage === 'closed' ? 'Dotknij, aby otworzyć skrzynię' : 'Skrzynia'}
            className={`relative z-10 focus:outline-none ${
              stage === 'closed' ? 'cursor-pointer hover:scale-105 transition-transform' : ''
            } ${stage === 'shaking' ? 'animate-chest-shake' : ''}`}
          >
            <svg viewBox="0 0 140 120" className="w-36 h-32 overflow-visible drop-shadow-lg">
              {/* Soft ground shadow */}
              <ellipse cx="70" cy="108" rx="48" ry="8" fill="#000000" opacity="0.22" />

              {/* Golden beam rising from inside when open */}
              {stage === 'revealed' && (
                <polygon
                  points="24,62 116,62 132,6 8,6"
                  fill="#FDE047"
                  opacity="0.48"
                />
              )}

              {/* Chest body */}
              <rect x="20" y="54" width="100" height="52" rx="10" fill="#92400E" />
              <rect x="20" y="54" width="100" height="52" rx="10" fill="none" stroke="#451A03" strokeWidth="4" />
              {/* Vertical gold straps */}
              <rect x="36" y="54" width="11" height="52" fill="#F59E0B" />
              <rect x="93" y="54" width="11" height="52" fill="#F59E0B" />
              {/* Inner dark cavity when open */}
              {stage === 'revealed' && (
                <rect x="26" y="56" width="88" height="14" rx="4" fill="#FEF08A" />
              )}

              {/* Light crack glow while shaking */}
              {stage === 'shaking' && (
                <rect x="22" y="50" width="96" height="6" rx="3" fill="#FEF08A" />
              )}

              {/* Animated chest lid */}
              <g className={stage === 'revealed' ? 'animate-chest-lid-pop' : undefined}>
                <path
                  d="M 16 54 Q 16 20 70 20 Q 124 20 124 54 Z"
                  fill="#B45309"
                  stroke="#451A03"
                  strokeWidth="4"
                />
                <rect x="36" y="24" width="11" height="30" fill="#F59E0B" />
                <rect x="93" y="24" width="11" height="30" fill="#F59E0B" />
                <rect x="16" y="48" width="108" height="8" rx="3" fill="#D97706" />
              </g>

              {/* Brass front clasp */}
              <rect x="60" y="50" width="20" height="22" rx="5" fill="#FBBF24" stroke="#78350F" strokeWidth="3" />
              <circle cx="70" cy="60" r="3.5" fill="#78350F" />
            </svg>
          </button>
        </div>

        {/* Closed CTA */}
        {stage === 'closed' && (
          <div className="relative z-10 space-y-3">
            <p className="text-sm font-medium text-[#6B5A45] dark:text-[#C5B398]">
              W środku czekają ziarna kawy, bonusowe XP oraz wyjątkowa dekoracja do Twojej kawiarni.
            </p>
            <button
              type="button"
              onClick={handleOpenClick}
              data-testid="chest-open-btn"
              className="btn-3d w-full rounded-2xl border-2 border-[#B45309] border-b-4 bg-[#F59E0B] hover:bg-[#D97706] py-3.5 text-sm font-extrabold uppercase tracking-wider text-[#1E1810] cursor-pointer"
            >
              Dotknij, aby otworzyć!
            </button>
          </div>
        )}

        {/* Shaking suspense message */}
        {stage === 'shaking' && (
          <p className="relative z-10 py-3 text-sm font-bold text-[#92400E] dark:text-[#FCD34D]">
            Już prawie... zobacz co jest w środku!
          </p>
        )}

        {/* Revealed loot cards */}
        {stage === 'revealed' && loot && (
          <div className="relative z-20 space-y-3">
            <div className="grid grid-cols-1 gap-2.5 text-left">
              {loot.items.map((item, idx) => {
                if (idx >= visibleCount) return null;
                const styles = RARITY_STYLES[item.rarity];
                return (
                  <div
                    key={item.id}
                    className={`animate-loot-pop flex items-center gap-3 rounded-2xl border-2 bg-[#FAF5EA]/95 dark:bg-[#1E1914]/95 px-3.5 py-2.5 ${styles.border}`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F2E8D5] dark:bg-[#2A221B]">
                      <LootIcon item={item} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-[#1E1810] dark:text-[#F5EFE6] truncate">
                          {item.label}
                        </span>
                        <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${styles.badge}`}>
                          {RARITY_LABELS[item.rarity]}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B5A45] dark:text-[#B5A48B] truncate">
                        {item.sublabel}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              {unlockedCafeDef && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCafe();
                  }}
                  className="btn-3d flex-1 rounded-2xl border-2 border-[#C8B594] dark:border-[#4A3D2D] border-b-4 bg-[#FAF5EA] dark:bg-[#221C16] hover:bg-[#F4ECDC] dark:hover:bg-[#2A231B] py-3 text-sm font-extrabold text-[#1E1810] dark:text-[#F5EFE6] cursor-pointer whitespace-nowrap"
                >
                  Zobacz w kawiarni
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                data-testid="chest-collect-btn"
                className="btn-3d flex-1 rounded-2xl border-2 border-[#14532D] border-b-4 bg-[#15803D] hover:bg-[#166534] py-3 text-sm font-extrabold uppercase tracking-wide text-[#FAF5EA] cursor-pointer whitespace-nowrap"
              >
                Świetnie!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
