import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coffee,
  Crown,
  Gift,
  Lock,
  Shield,
  Store,
} from 'lucide-react';
import type { UserProgress } from '../types/course';
import {
  CAFE_CATEGORY_LABELS,
  CAFE_ITEMS,
  CAFE_SLOTS,
  GOLD_PASS_COST_BEANS,
  PATH_SKINS,
  POSTCARDS,
  RARITY_LABELS,
  SEASON_NAME,
  SEASON_SUBTITLE,
  SEASON_TIERS,
  SHOP_ITEMS,
  type CafeItemCategory,
  type CafeItemId,
  type CafeItemSlot,
  type PathSkinId,
  type RewardRarity,
  type SeasonReward,
  type SeasonTrack,
  type ShopItemDef,
  getActiveCafeItemIds,
  getActivePathSkin,
  getCafeItemsBySlot,
  getClaimableRewardCount,
  getCoffeeBeans,
  getOwnedCafeItemIds,
  getOwnedPathSkins,
  getSeasonLevelInfo,
  getStreakShields,
  isSeasonRewardClaimable,
  isSeasonRewardClaimed,
  isShopItemOwned,
} from '../utils/seasonPassLogic';
import { CafeSceneSvg } from './CafeSceneSvg';
import {
  CafeItemIconSvg,
  HeartsRewardSvg,
  PathSkinRewardSvg,
  PostcardRewardSvg,
  SeasonRewardSvg,
  ShieldRewardSvg,
  TitleRewardSvg,
} from './SeasonRewardSvg';

export type SeasonSubTab = 'pass' | 'shop' | 'cafe';

interface SeasonHubViewProps {
  progress: UserProgress;
  subTab: SeasonSubTab;
  onChangeSubTab: (tab: SeasonSubTab) => void;
  onBackToPath: () => void;
  onClaimTierReward: (level: number, track: SeasonTrack) => void;
  onClaimAllRewards: () => void;
  onUnlockGoldPass: () => { ok: boolean; reason?: 'already_owned' | 'insufficient_beans' };
  onBuyShopItem: (itemId: string) => {
    ok: boolean;
    reason?: 'not_found' | 'already_owned' | 'insufficient_beans';
  };
  onToggleCafeItem: (itemId: CafeItemId) => void;
  onEquipPathSkin: (skinId: PathSkinId) => void;
  onEquipTitle: (title: string | null) => void;
}

const RARITY_BORDER: Record<RewardRarity, string> = {
  common: 'border-[#C8B594] dark:border-[#4A3D2D]',
  rare: 'border-[#0EA5E9] dark:border-[#38BDF8]',
  epic: 'border-[#8B5CF6] dark:border-[#A78BFA]',
  legendary: 'border-[#F59E0B] dark:border-[#FBBF24]',
};

const RARITY_CARD_SURFACE: Record<RewardRarity, string> = {
  common: 'bg-gradient-to-b from-[#FFFFFF] to-[#F3EBD9] dark:from-[#26201A] dark:to-[#181410] duo:from-[#FFFFFF] duo:to-[#F7F7F7] winter:from-[#FFFFFF] winter:to-[#E2F1FC]',
  rare: 'bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE] to-[#BAE6FD]/85 dark:from-[#0C4A6E]/55 dark:to-[#082F49]/75',
  epic: 'bg-gradient-to-b from-[#F5F3FF] via-[#EDE9FE] to-[#DDD6FE]/90 dark:from-[#3B0764]/55 dark:to-[#2E1065]/75',
  legendary: 'bg-gradient-to-b from-[#FFFBEB] via-[#FEF3C7] to-[#FDE68A]/95 dark:from-[#78350F]/60 dark:to-[#451A03]/80',
};

const RARITY_TEXT: Record<RewardRarity, string> = {
  common: 'text-[#6B5A45] dark:text-[#C5B398]',
  rare: 'text-[#0369A1] dark:text-[#7DD3FC]',
  epic: 'text-[#6D28D9] dark:text-[#DDD6FE]',
  legendary: 'text-[#B45309] dark:text-[#FDE68A]',
};

const RARITY_GLOW: Record<RewardRarity, string> = {
  common: 'bg-white/60 dark:bg-white/10',
  rare: 'bg-[#38BDF8]/25',
  epic: 'bg-[#A855F7]/25',
  legendary: 'bg-[#FBBF24]/40',
};

function ShopItemArtwork({ item }: { item: ShopItemDef }) {
  if (item.kind === 'gold_pass') {
    return (
      <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
        <ellipse cx="32" cy="54" rx="20" ry="4.5" fill="#231B12" fillOpacity="0.16" />
        <rect x="8" y="18" width="48" height="30" rx="7" fill="#F59E0B" stroke="#231B12" strokeWidth="2.8" />
        <rect x="13" y="23" width="38" height="20" rx="4" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" />
        <path d="M21 38L23 27L28.5 32L32 25L35.5 32L41 27L43 38H21Z" fill="#EAB308" stroke="#231B12" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (item.kind === 'shield') return <ShieldRewardSvg className="w-12 h-12" />;
  if (item.kind === 'hearts') return <HeartsRewardSvg className="w-12 h-12" />;
  if (item.kind === 'title') return <TitleRewardSvg className="w-12 h-12" />;
  if (item.kind === 'path_skin' && item.refId) {
    return <PathSkinRewardSvg skinId={item.refId as PathSkinId} className="w-12 h-12" />;
  }
  if (item.kind === 'cafe_item' && item.refId) {
    return <CafeItemIconSvg itemId={item.refId as CafeItemId} className="w-12 h-12" />;
  }
  return <TitleRewardSvg className="w-12 h-12" />;
}

export function SeasonHubView({
  progress,
  subTab,
  onChangeSubTab,
  onBackToPath,
  onClaimTierReward,
  onClaimAllRewards,
  onUnlockGoldPass,
  onBuyShopItem,
  onToggleCafeItem,
  onEquipPathSkin,
  onEquipTitle,
}: SeasonHubViewProps) {
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);
  const [lastToggledCafeId, setLastToggledCafeId] = useState<CafeItemId | null>(null);
  const [cafeCategoryFilter, setCafeCategoryFilter] = useState<'all' | CafeItemCategory>('all');
  const [shopFilter, setShopFilter] = useState<'all' | 'core' | 'skin' | 'cafe'>('all');
  const [previewedVariant, setPreviewedVariant] = useState<Partial<Record<CafeItemSlot, CafeItemId>>>({});

  const levelInfo = useMemo(() => getSeasonLevelInfo(progress.xp), [progress.xp]);
  const beans = getCoffeeBeans(progress);
  const shields = getStreakShields(progress);
  const claimableCount = useMemo(() => getClaimableRewardCount(progress), [progress]);
  const ownedCafeIds = getOwnedCafeItemIds(progress);
  const activeCafeIds = getActiveCafeItemIds(progress);
  const ownedSkins = getOwnedPathSkins(progress);
  const activeSkin = getActivePathSkin(progress);
  const ownedTitles = progress.ownedTitles ?? [];
  const unlockedPostcards = progress.unlockedPostcardIds ?? [];

  const pushFeedback = (tone: 'ok' | 'warn', text: string) => {
    setFeedback({ tone, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  const handleUnlockPass = () => {
    const res = onUnlockGoldPass();
    if (res.ok) {
      pushFeedback('ok', 'Złoty Karnet odblokowany! Możesz odbierać nagrody z górnego toru.');
    } else if (res.reason === 'insufficient_beans') {
      pushFeedback('warn', `Potrzebujesz ${GOLD_PASS_COST_BEANS} ziaren kawy (masz ${beans}).`);
    }
  };

  const handleShopBuy = (item: ShopItemDef) => {
    const res = onBuyShopItem(item.id);
    if (res.ok) {
      pushFeedback('ok', `Kupiono: ${item.name}!`);
    } else if (res.reason === 'insufficient_beans') {
      pushFeedback('warn', `Brakuje ${item.price - beans} ziaren kawy.`);
    } else if (res.reason === 'already_owned') {
      pushFeedback('warn', 'Już posiadasz ten przedmiot.');
    }
  };

  const handleCafeToggle = (id: CafeItemId) => {
    setLastToggledCafeId(id);
    onToggleCafeItem(id);
  };

  const renderRewardCard = (tierLevel: number, reward: SeasonReward, track: SeasonTrack) => {
    const claimed = isSeasonRewardClaimed(progress, tierLevel, track);
    const claimable = isSeasonRewardClaimable(progress, tierLevel, track);
    const lockedByPass = track === 'gold' && !progress.goldPassUnlocked;
    const lockedByLevel = levelInfo.level < tierLevel;

    return (
      <button
        type="button"
        disabled={!claimable}
        onClick={() => claimable && onClaimTierReward(tierLevel, track)}
        className={`group relative w-full h-[142px] rounded-2xl border-2 border-b-4 p-2.5 flex flex-col items-center justify-between text-center transition-all overflow-hidden ${
          claimed
            ? 'border-[#15803D]/55 bg-[#DCFCE7]/65 dark:bg-[#14532D]/25 opacity-85'
            : claimable
              ? `${RARITY_BORDER[reward.rarity]} ${RARITY_CARD_SURFACE[reward.rarity]} shadow-lg hover:-translate-y-1 cursor-pointer ring-2 ring-[#F59E0B]/70`
              : `${RARITY_BORDER[reward.rarity]} ${RARITY_CARD_SURFACE[reward.rarity]} ${
                  lockedByPass ? 'opacity-80' : 'opacity-90'
                } cursor-default`
        }`}
      >
        {/* Subtle rarity sheen on Legendary / Claimable cards */}
        {(reward.rarity === 'legendary' || claimable) && !claimed && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/35 to-transparent opacity-80"
          />
        )}

        {/* Top row: quiet rarity label + state glyph */}
        <div className="relative z-10 w-full flex items-center justify-between">
          <span className={`text-[10px] font-black tracking-wide ${RARITY_TEXT[reward.rarity]}`}>
            {RARITY_LABELS[reward.rarity]}
          </span>
          {claimed ? (
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#15803D] text-white">
              <Check className="w-3 h-3" strokeWidth={3} />
            </span>
          ) : lockedByPass || lockedByLevel ? (
            <Lock className="w-3.5 h-3.5 text-[#6B5A45]/75 dark:text-[#A99A84]/75" />
          ) : (
            <Gift className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24] animate-bounce" />
          )}
        </div>

        {/* Hero 2.5D illustrated reward artwork on glowing pedestal */}
        <div className="relative z-10 flex h-[62px] w-[62px] items-center justify-center">
          <span
            aria-hidden="true"
            className={`absolute inset-1 rounded-full blur-[6px] ${RARITY_GLOW[reward.rarity]}`}
          />
          <div className={`relative transition-transform duration-200 ${claimable ? 'group-hover:scale-110 scale-105' : ''}`}>
            <SeasonRewardSvg reward={reward} className="w-[58px] h-[58px] drop-shadow-sm" />
          </div>
        </div>

        {/* Reward title or action */}
        <span
          className={`relative z-10 text-[11px] font-black leading-tight line-clamp-2 ${
            claimable
              ? 'text-[#B45309] dark:text-[#FEF08A]'
              : 'text-[#1E1810] dark:text-[#F5EFE6]'
          }`}
        >
          {claimable ? 'Odbierz!' : reward.label}
        </span>
      </button>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 sm:pb-10 space-y-5">
      {/* Top navigation & currency strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToPath}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] px-3 py-2 text-xs sm:text-sm font-extrabold text-[#1E1810] dark:text-[#F5EFE6] hover:bg-[#F4ECDC] dark:hover:bg-[#1E1914] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Ścieżka nauki
        </button>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] px-3 py-1.5 text-xs sm:text-sm font-extrabold tabular-nums text-[#6B5A45] dark:text-[#F5EFE6]">
            <Coffee className="w-4 h-4 text-[#92400E] dark:text-[#F59E0B]" />
            <span data-testid="hub-beans-count">{beans}</span>
            <span className="hidden sm:inline text-[#8E7554] dark:text-[#B5A48B] font-bold">ziaren</span>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] px-3 py-1.5 text-xs sm:text-sm font-extrabold tabular-nums text-[#0369A1] dark:text-[#38BDF8]">
            <Shield className="w-4 h-4" />
            {shields}
          </div>
        </div>
      </div>

      {/* Sub-tab switcher: Karnet / Sklep / Kawiarnia */}
      <div
        role="tablist"
        aria-label="Sekcje sezonu"
        className="grid grid-cols-3 gap-2 rounded-2xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#F4ECDC] dark:bg-[#14110E] p-1.5"
      >
        {(
          [
            { id: 'pass', label: 'Karnet', icon: Crown, badge: claimableCount },
            { id: 'shop', label: 'Sklep', icon: Coffee, badge: 0 },
            { id: 'cafe', label: 'Kawiarnia', icon: Store, badge: 0 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`season-tab-${tab.id}`}
              onClick={() => onChangeSubTab(tab.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-2 text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#FAF5EA] dark:bg-[#231D17] text-[#1E1810] dark:text-[#F5EFE6] shadow-sm border border-[#D5C4A7] dark:border-[#4A3D2D]'
                  : 'text-[#6B5A45] dark:text-[#A99A84] hover:text-[#1E1810] dark:hover:text-[#F5EFE6] border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="rounded-md bg-[#15803D] text-[#FAF5EA] px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Inline feedback banner */}
      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border-2 px-4 py-2.5 text-sm font-bold ${
            feedback.tone === 'ok'
              ? 'border-[#15803D] bg-[#D7F5D8] dark:bg-[#14532D]/40 text-[#14532D] dark:text-[#86EFAC]'
              : 'border-[#D97706] bg-[#FEF3C7] dark:bg-[#78350F]/40 text-[#92400E] dark:text-[#FDE68A]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: KARNET SEZONOWY */}
      {subTab === 'pass' && (
        <div className="space-y-5">
          {/* Season hero progress banner */}
          <div className="rounded-3xl border-2 border-[#D5C4A7] dark:border-[#4A3D2D] bg-[#FAF5EA] dark:bg-[#171310] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[#B45309] dark:text-[#FBBF24]">
                  <Crown className="w-4 h-4" />
                  {progress.goldPassUnlocked ? 'Złoty Karnet aktywny' : 'Karnet Sezonowy'}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
                  {SEASON_NAME}
                </h1>
                <p className="text-sm text-[#6B5A45] dark:text-[#C5B398]">{SEASON_SUBTITLE}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {claimableCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClaimAllRewards();
                      pushFeedback('ok', 'Odebrano wszystkie dostępne nagrody!');
                    }}
                    data-testid="season-claim-all-btn"
                    className="btn-3d rounded-2xl border-2 border-[#14532D] border-b-4 bg-[#15803D] hover:bg-[#166534] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#FAF5EA] cursor-pointer whitespace-nowrap"
                  >
                    Odbierz wszystko ({claimableCount})
                  </button>
                )}
                {!progress.goldPassUnlocked && (
                  <button
                    type="button"
                    onClick={handleUnlockPass}
                    data-testid="season-unlock-gold-btn"
                    className="btn-3d inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#B45309] border-b-4 bg-[#F59E0B] hover:bg-[#D97706] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#1E1810] cursor-pointer whitespace-nowrap"
                  >
                    <Crown className="w-4 h-4" />
                    Złoty Karnet · {GOLD_PASS_COST_BEANS}
                  </button>
                )}
              </div>
            </div>

            {/* Level XP bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold tabular-nums">
                <span className="text-[#1E1810] dark:text-[#F5EFE6]">
                  Poziom {levelInfo.level} / {levelInfo.maxLevel}
                </span>
                <span className="text-[#6B5A45] dark:text-[#C5B398]">
                  {levelInfo.isMaxLevel
                    ? 'Maksymalny poziom sezonu!'
                    : `${levelInfo.xpIntoLevel} / ${levelInfo.xpForNextLevel} XP do poziomu ${levelInfo.level + 1}`}
                </span>
              </div>
              <div className="h-3.5 w-full rounded-full bg-[#E6D9C2] dark:bg-[#2A221B] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    progress.goldPassUnlocked
                      ? 'bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#FBBF24]'
                      : 'bg-[#15803D]'
                  }`}
                  style={{ width: `${Math.max(4, levelInfo.progressPercent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Horizontal dual-track Battle Pass */}
          <div className="rounded-3xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] p-4 sm:p-5">
            <div className="flex items-baseline justify-between gap-2 mb-3">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#1E1810] dark:text-[#F5EFE6] whitespace-nowrap">
                Tor nagród (1–20)
              </h2>
              <span className="text-xs font-bold text-[#8E7554] dark:text-[#A99A84] whitespace-nowrap shrink-0">
                Przewiń →
              </span>
            </div>

            <div className="overflow-x-auto pb-2 pt-1 -mx-1 px-1.5">
              <div className="flex gap-3 w-max py-1">
                {/* Sticky track legend column */}
                <div className="w-24 shrink-0 flex flex-col justify-between gap-2.5 pr-1">
                  <div className="h-[142px] rounded-2xl border-2 border-b-4 border-[#D97706]/55 bg-gradient-to-b from-[#FFFBEB] to-[#FDE68A]/80 dark:from-[#78350F]/45 dark:to-[#451A03]/55 flex flex-col items-center justify-center p-2 text-center">
                    <Crown className="w-6 h-6 text-[#B45309] dark:text-[#FBBF24] mb-1.5" />
                    <span className="text-[11px] font-black text-[#92400E] dark:text-[#FDE68A]">
                      Złoty Tor
                    </span>
                    <span className="text-[10px] font-bold text-[#B45309]/85 dark:text-[#FCD34D]/85 mt-0.5">
                      {progress.goldPassUnlocked ? 'Aktywny' : `${GOLD_PASS_COST_BEANS} ziaren`}
                    </span>
                  </div>
                  <div className="h-8 flex items-center justify-center text-[11px] font-extrabold tracking-wide text-[#8E7554] dark:text-[#9E8B70]">
                    Poziom
                  </div>
                  <div className="h-[142px] rounded-2xl border-2 border-b-4 border-[#15803D]/45 bg-gradient-to-b from-[#F0FDF4] to-[#BBF7D0]/80 dark:from-[#14532D]/45 dark:to-[#052E16]/55 flex flex-col items-center justify-center p-2 text-center">
                    <Gift className="w-6 h-6 text-[#15803D] dark:text-[#4ADE80] mb-1.5" />
                    <span className="text-[11px] font-black text-[#14532D] dark:text-[#86EFAC]">
                      Darmowy
                    </span>
                    <span className="text-[10px] font-bold text-[#15803D]/85 dark:text-[#4ADE80]/85 mt-0.5">
                      Dla każdego
                    </span>
                  </div>
                </div>

                {/* 20 Tier Columns */}
                {SEASON_TIERS.map((tier) => {
                  const reached = levelInfo.level >= tier.level;
                  return (
                    <div key={tier.level} className="w-[144px] shrink-0 flex flex-col gap-2.5">
                      {renderRewardCard(tier.level, tier.goldReward, 'gold')}
                      <div
                        className={`h-8 rounded-xl flex items-center justify-center text-xs font-black tabular-nums border ${
                          reached
                            ? 'bg-[#C2621A] text-[#FAF5EA] border-[#9A481B] shadow-xs'
                            : 'bg-[#E6D9C2] dark:bg-[#2A221B] text-[#6B5A45] dark:text-[#A99A84] border-transparent'
                        }`}
                      >
                        Poz. {tier.level}
                      </div>
                      {renderRewardCard(tier.level, tier.freeReward, 'free')}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Compact ways to earn XP & Coffee Beans */}
          <div className="rounded-3xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] p-4 sm:p-5">
            <h2 className="font-display text-base font-extrabold text-[#1E1810] dark:text-[#F5EFE6] mb-3">
              Jak szybciej zdobywać poziomy i ziarna?
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-[#F4ECDC] dark:bg-[#1E1914] p-3">
                <div className="font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">Lekcje i historie</div>
                <p className="text-xs text-[#6B5A45] dark:text-[#B5A48B] mt-0.5">
                  Każde XP z lekcji napełnia pasek sezonu i daje dodatkowe ziarna kawy.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4ECDC] dark:bg-[#1E1914] p-3">
                <div className="font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">Perfekcyjne wyniki</div>
                <p className="text-xs text-[#6B5A45] dark:text-[#B5A48B] mt-0.5">
                  Lekcja bez błędu dodaje premię +8 ziaren kawy.
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4ECDC] dark:bg-[#1E1914] p-3">
                <div className="font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">Skrzynie na ścieżce</div>
                <p className="text-xs text-[#6B5A45] dark:text-[#B5A48B] mt-0.5">
                  Zawierają dużo ziaren, XP, tarcze serii i unikalne dekoracje do kawiarni.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SKLEP */}
      {subTab === 'shop' && (
        <div className="space-y-5">
          <div className="rounded-3xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
                Sklep z ziarnami kawy
              </h1>
              <p className="text-sm text-[#6B5A45] dark:text-[#C5B398]">
                Wydawaj zdobyte ziarna na Złoty Karnet, style przycisków ścieżki i dekoracje kawiarni.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#B45309]/40 bg-[#FEF3C7]/70 dark:bg-[#78350F]/30 px-4 py-2 text-base font-extrabold tabular-nums text-[#92400E] dark:text-[#FDE68A] self-start sm:self-auto">
              <Coffee className="w-5 h-5" />
              {beans} ziaren
            </div>
          </div>

          {/* Shop category filter */}
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F4ECDC] dark:bg-[#14110E] border border-[#D5C4A7] dark:border-[#3A3024]">
            {(
              [
                { id: 'all', label: 'Wszystko' },
                { id: 'core', label: 'Karnet i bonusy' },
                { id: 'skin', label: 'Style ścieżki' },
                { id: 'cafe', label: 'Kawiarnia' },
              ] as const
            ).map((cat) => {
              const selected = shopFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setShopFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#FAF5EA] dark:bg-[#231D17] text-[#1E1810] dark:text-[#F5EFE6] shadow-xs'
                      : 'text-[#6B5A45] dark:text-[#A99A84] hover:text-[#1E1810] dark:hover:text-[#F5EFE6]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {SHOP_ITEMS.filter((item) => {
              if (shopFilter === 'all') return true;
              if (shopFilter === 'core') {
                return item.category === 'pass' || item.category === 'boost' || item.category === 'title';
              }
              return item.category === shopFilter;
            }).map((item) => {
              const owned = isShopItemOwned(progress, item);
              const isSkin = item.kind === 'path_skin' && item.refId;
              const isEquippedSkin = isSkin && activeSkin === item.refId;
              const isEquippedTitle = item.kind === 'title' && progress.activeTitle === item.refId;
              const canAfford = beans >= item.price;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${RARITY_BORDER[item.rarity]} ${RARITY_CARD_SURFACE[item.rarity]}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/75 dark:bg-black/25 border border-black/5">
                      <ShopItemArtwork item={item} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className={`text-[10px] font-black tracking-wide ${RARITY_TEXT[item.rarity]}`}>
                        {RARITY_LABELS[item.rarity]}
                      </div>
                      <h3 className="font-display text-base font-extrabold leading-snug text-[#1E1810] dark:text-[#F5EFE6]">
                        {item.name}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#6B5A45] dark:text-[#C5B398]">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {owned && item.kind === 'path_skin' && item.refId ? (
                    <button
                      type="button"
                      disabled={Boolean(isEquippedSkin)}
                      onClick={() => onEquipPathSkin(item.refId as PathSkinId)}
                      className={`w-full rounded-xl border-2 py-2.5 text-xs font-extrabold whitespace-nowrap ${
                        isEquippedSkin
                          ? 'border-[#15803D] bg-[#15803D]/15 text-[#14532D] dark:text-[#86EFAC] cursor-default'
                          : 'border-[#C8B594] dark:border-[#4A3D2D] bg-[#F4ECDC] dark:bg-[#231D17] text-[#1E1810] dark:text-[#F5EFE6] cursor-pointer hover:bg-[#EAE0CE]'
                      }`}
                    >
                      {isEquippedSkin ? 'Aktywny styl' : 'Użyj stylu'}
                    </button>
                  ) : owned && item.kind === 'title' && item.refId ? (
                    <button
                      type="button"
                      disabled={Boolean(isEquippedTitle)}
                      onClick={() => onEquipTitle(item.refId!)}
                      className="w-full rounded-xl border-2 border-[#15803D] bg-[#15803D]/15 py-2.5 text-xs font-extrabold text-[#14532D] dark:text-[#86EFAC]"
                    >
                      {isEquippedTitle ? 'Aktywny tytuł' : 'Ustaw tytuł'}
                    </button>
                  ) : owned ? (
                    <div className="w-full rounded-xl border-2 border-[#15803D]/40 bg-[#15803D]/10 py-2.5 text-center text-xs font-extrabold text-[#14532D] dark:text-[#86EFAC]">
                      {item.kind === 'hearts' ? 'Serca pełne' : 'Posiadasz'}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleShopBuy(item)}
                      disabled={!canAfford}
                      data-testid={`buy-${item.id}`}
                      className={`btn-3d w-full inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 py-2.5 text-xs font-extrabold tabular-nums whitespace-nowrap ${
                        canAfford
                          ? 'border-[#B45309] bg-[#F59E0B] hover:bg-[#D97706] text-[#1E1810] cursor-pointer'
                          : 'border-[#D5C4A7] dark:border-[#3A3024] bg-[#E6D9C2] dark:bg-[#26201A] text-[#8E7554] dark:text-[#786A56] cursor-not-allowed'
                      }`}
                    >
                      <Coffee className="w-3.5 h-3.5" />
                      Kup za {item.price}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Path skin quick switcher */}
          {ownedSkins.length > 1 && (
            <div className="rounded-2xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] p-4 space-y-2.5">
              <div className="text-sm font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
                Twoje style przycisków ścieżki
              </div>
              <div className="flex flex-wrap gap-2">
                {PATH_SKINS.filter((s) => ownedSkins.includes(s.id)).map((skin) => (
                  <button
                    key={skin.id}
                    type="button"
                    onClick={() => onEquipPathSkin(skin.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                      activeSkin === skin.id
                        ? 'border-[#15803D] bg-[#15803D]/15 text-[#14532D] dark:text-[#86EFAC]'
                        : 'border-[#D5C4A7] dark:border-[#3A3024] bg-[#F4ECDC] dark:bg-[#221C16] text-[#4A3B2B] dark:text-[#D9C7A9]'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full border ${skin.swatchClass}`} />
                    {skin.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Owned profile titles */}
          {ownedTitles.length > 0 && (
            <div className="rounded-2xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] p-4 space-y-2.5">
              <div className="text-sm font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
                Twoje tytuły profilu
              </div>
              <div className="flex flex-wrap gap-2">
                {ownedTitles.map((title) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => onEquipTitle(progress.activeTitle === title ? null : title)}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                      progress.activeTitle === title
                        ? 'border-[#7C3AED] bg-[#EDE9FE] dark:bg-[#3B0764]/60 text-[#5B21B6] dark:text-[#DDD6FE]'
                        : 'border-[#D5C4A7] dark:border-[#3A3024] bg-[#F4ECDC] dark:bg-[#221C16] text-[#4A3B2B] dark:text-[#D9C7A9]'
                    }`}
                  >
                    {title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WŁASNA KAWIARNIA */}
      {subTab === 'cafe' && (
        <div className="space-y-5">
          <div className="rounded-3xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
                  Twoja Kawiarnia
                </h1>
                <p className="text-xs sm:text-sm text-[#6B5A45] dark:text-[#C5B398]">
                  Odblokowuj dekoracje ze skrzyń, karnetu i sklepu, a następnie włączaj je jednym kliknięciem.
                </p>
              </div>
              <span className="rounded-xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#F4ECDC] dark:bg-[#221C16] px-3 py-1 text-xs font-extrabold tabular-nums text-[#4A3B2B] dark:text-[#E5D3B3]">
                {ownedCafeIds.length} / {CAFE_ITEMS.length} odblokowanych
              </span>
            </div>

            <CafeSceneSvg
              activeItems={activeCafeIds}
              lastToggledId={lastToggledCafeId}
              cafeTitle="Caffè Roma"
              theme={progress.theme}
            />

            <p className="text-[11px] sm:text-xs font-bold text-[#6B5A45] dark:text-[#C5B398] text-center">
              Każde miejsce w kawiarni ({CAFE_SLOTS.length}) ma kilka wersji — wybieraj swój ulubiony zestaw!
            </p>
          </div>

          {/* Category filter bar for Café equipment */}
          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F4ECDC] dark:bg-[#14110E] border border-[#D5C4A7] dark:border-[#3A3024]">
            {(
              [
                { id: 'all', label: 'Wszystkie' },
                { id: 'ekspresy', label: CAFE_CATEGORY_LABELS.ekspresy },
                { id: 'wypieki', label: CAFE_CATEGORY_LABELS.wypieki },
                { id: 'wnetrze', label: CAFE_CATEGORY_LABELS.wnetrze },
                { id: 'zewnatrz', label: CAFE_CATEGORY_LABELS.zewnatrz },
              ] as const
            ).map((cat) => {
              const selected = cafeCategoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCafeCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#FAF5EA] dark:bg-[#231D17] text-[#1E1810] dark:text-[#F5EFE6] shadow-xs'
                      : 'text-[#6B5A45] dark:text-[#A99A84] hover:text-[#1E1810] dark:hover:text-[#F5EFE6]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Slot-based multi-version customization cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {CAFE_SLOTS.filter(
              (slot) => cafeCategoryFilter === 'all' || slot.category === cafeCategoryFilter
            ).map((slot) => {
              const variants = getCafeItemsBySlot(slot.id);
              const activeVariant = variants.find((v) => activeCafeIds.includes(v.id)) ?? null;
              const ownedInSlot = variants.filter((v) => ownedCafeIds.includes(v.id)).length;
              const focusedId = previewedVariant[slot.id];
              const focusedVariant =
                variants.find((v) => v.id === focusedId) ?? activeVariant ?? variants[0];
              const focusedOwned = ownedCafeIds.includes(focusedVariant.id);
              const focusedActive = activeCafeIds.includes(focusedVariant.id);
              const shopItem = SHOP_ITEMS.find(
                (entry) => entry.kind === 'cafe_item' && entry.refId === focusedVariant.id
              );
              const canAffordFocused = Boolean(shopItem && beans >= shopItem.price);

              return (
                <div
                  key={slot.id}
                  className={`rounded-2xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] p-3.5 sm:p-4 flex flex-col gap-3 ${
                    slot.id === 'espresso_machine' ? 'lg:col-span-2' : ''
                  }`}
                >
                  {/* Slot header */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-extrabold text-[#1E1810] dark:text-[#F5EFE6] leading-tight">
                        {slot.label}
                      </h2>
                      <span className="text-[11px] font-bold text-[#8E7554] dark:text-[#A99A84]">
                        {CAFE_CATEGORY_LABELS[slot.category]} · {ownedInSlot}/{variants.length} odblokowane
                      </span>
                    </div>
                    {activeVariant ? (
                      <span className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#DCFCE7] dark:bg-[#14532D]/45 border border-[#15803D]/40 px-2 py-0.5 text-[11px] font-extrabold text-[#14532D] dark:text-[#86EFAC]">
                        <Check className="w-3 h-3" strokeWidth={3} />
                        {activeVariant.shortLabel}
                      </span>
                    ) : (
                      <span className="shrink-0 text-[11px] font-bold text-[#8E7554] dark:text-[#9E8B70]">
                        Ukryte
                      </span>
                    )}
                  </div>

                  {/* Variant picker buttons */}
                  <div
                    className={`grid gap-1.5 sm:gap-2 ${
                      variants.length === 5 ? 'grid-cols-5' : 'grid-cols-3'
                    }`}
                  >
                    {variants.map((variant) => {
                      const owned = ownedCafeIds.includes(variant.id);
                      const active = activeCafeIds.includes(variant.id);
                      const isFocused = focusedVariant.id === variant.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          data-testid={`toggle-cafe-${variant.id}`}
                          title={variant.name}
                          onClick={() => {
                            setPreviewedVariant((prev) => ({ ...prev, [slot.id]: variant.id }));
                            if (owned) {
                              handleCafeToggle(variant.id);
                            }
                          }}
                          className={`relative rounded-xl border-2 px-1.5 pb-1.5 pt-2.5 sm:px-2 sm:pb-2 sm:pt-3 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                            active
                              ? 'border-[#15803D] bg-[#DCFCE7]/85 dark:bg-[#14532D]/45 -translate-y-0.5 shadow-sm'
                              : owned
                                ? `${RARITY_BORDER[variant.rarity]} ${RARITY_CARD_SURFACE[variant.rarity]} hover:-translate-y-0.5`
                                : isFocused
                                  ? 'border-[#D97706] bg-[#FEF3C7]/75 dark:bg-[#78350F]/35'
                                  : 'border-[#E2D4BA] dark:border-[#2E261E] bg-[#F4ECDC]/70 dark:bg-[#14110E]/70 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <CafeItemIconSvg itemId={variant.id} className="w-10 h-10 sm:w-12 sm:h-12" />
                          <span className="text-[10px] sm:text-[11px] font-extrabold leading-tight text-center text-[#1E1810] dark:text-[#F5EFE6] whitespace-nowrap">
                            {variant.shortLabel}
                          </span>
                          {!owned && (
                            <Lock className="w-3 h-3 text-[#6B5A45] absolute top-1 right-1" />
                          )}
                          {active && (
                            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#15803D] text-white absolute top-0.5 right-0.5 shadow-xs">
                              <Check className="w-2.5 h-2.5" strokeWidth={3.5} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Focused variant detail + quick action */}
                  <div className="rounded-xl border border-[#E2D4BA] dark:border-[#2E261E] bg-[#F4ECDC]/65 dark:bg-[#14110E]/65 px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
                          {focusedVariant.name}
                        </span>
                        <span className={`text-[10px] font-black ${RARITY_TEXT[focusedVariant.rarity]}`}>
                          {RARITY_LABELS[focusedVariant.rarity]}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B5A45] dark:text-[#C5B398] leading-snug mt-0.5">
                        {focusedVariant.description}
                        {!focusedOwned ? ` · ${focusedVariant.sourceHint}` : ''}
                      </p>
                    </div>

                    {focusedOwned ? (
                      <button
                        type="button"
                        onClick={() => handleCafeToggle(focusedVariant.id)}
                        className={`shrink-0 rounded-lg border-2 px-3 py-1.5 text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                          focusedActive
                            ? 'border-[#15803D] bg-[#15803D] text-[#FAF5EA] hover:bg-[#166534]'
                            : 'border-[#C8B594] dark:border-[#4A3D2D] bg-[#FAF5EA] dark:bg-[#221C16] text-[#1E1810] dark:text-[#F5EFE6] hover:bg-[#EAE0CE]'
                        }`}
                      >
                        {focusedActive ? 'Ukryj' : 'Ustaw'}
                      </button>
                    ) : shopItem ? (
                      <button
                        type="button"
                        disabled={!canAffordFocused}
                        onClick={() => handleShopBuy(shopItem)}
                        className={`shrink-0 inline-flex items-center justify-center gap-1 rounded-lg border-2 px-3 py-1.5 text-xs font-extrabold tabular-nums whitespace-nowrap ${
                          canAffordFocused
                            ? 'border-[#B45309] bg-[#F59E0B] hover:bg-[#D97706] text-[#1E1810] cursor-pointer'
                            : 'border-[#D5C4A7] dark:border-[#3A3024] bg-[#E6D9C2] dark:bg-[#26201A] text-[#8E7554] dark:text-[#786A56] cursor-not-allowed'
                        }`}
                      >
                        <Coffee className="w-3.5 h-3.5" />
                        {shopItem.price} ziaren
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onChangeSubTab('shop')}
                        className="shrink-0 rounded-lg border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#1E1914] px-3 py-1.5 text-xs font-extrabold text-[#6B5A45] dark:text-[#C5B398] whitespace-nowrap cursor-pointer"
                      >
                        Sklep
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Collected postcards with miniature city artwork */}
          {unlockedPostcards.length > 0 && (
            <div className="rounded-3xl border-2 border-[#D5C4A7] dark:border-[#3A3024] bg-[#FAF5EA] dark:bg-[#171310] p-5 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
                Twoje pocztówki z Włoch
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {POSTCARDS.filter((p) => unlockedPostcards.includes(p.id)).map((card) => (
                  <div
                    key={card.id}
                    className={`rounded-2xl border-2 p-3.5 flex items-center gap-3 ${RARITY_BORDER[card.rarity]} ${RARITY_CARD_SURFACE[card.rarity]}`}
                  >
                    <PostcardRewardSvg postcardId={card.id} className="w-12 h-12 shrink-0" />
                    <div>
                      <div className="text-sm font-extrabold text-[#1E1810] dark:text-[#F5EFE6]">
                        {card.city}
                      </div>
                      <p className="text-xs text-[#6B5A45] dark:text-[#C5B398] mt-0.5">{card.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
