import React, { useEffect, useState } from 'react';
import { Check, Clock, Gift, Sparkles } from 'lucide-react';
import { DailyQuestItem, UserProgress } from '../types/course';
import { computeDailyQuests } from '../utils/courseLogic';
import { playChestRewardSound, playClickSound } from '../utils/soundEffects';
import { ConfettiBurst } from './ConfettiBurst';
import { MascotSvg } from './MascotSvg';

interface QuestsViewProps {
  progress: UserProgress;
  onClaimQuest: (questId: string) => void;
  onBackToPath: () => void;
}

function getHoursRemainingToday(now: Date = new Date()): number {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, midnight.getTime() - now.getTime());
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
}

const CHEST_COLORS = [
  'bg-[#0284C7] border-[#075985] border-b-[#0C4A6E] text-white',
  'bg-[#C2621A] border-[#7C3A0D] border-b-[#592606] text-[#FAF5EA]',
  'bg-[#F59E0B] border-[#B45309] border-b-[#92400E] text-[#231B12]',
];

export const QuestsView: React.FC<QuestsViewProps> = ({
  progress,
  onClaimQuest,
  onBackToPath,
}) => {
  const [celebratedQuest, setCelebratedQuest] = useState<DailyQuestItem | null>(null);
  const quests = computeDailyQuests(progress);
  const hoursRemaining = getHoursRemainingToday();

  useEffect(() => {
    if (celebratedQuest) {
      playChestRewardSound(progress.soundEnabled);
    }
  }, [celebratedQuest, progress.soundEnabled]);

  const handleClaim = (quest: DailyQuestItem) => {
    if (!quest.completed || quest.claimed) return;
    onClaimQuest(quest.id);
    setCelebratedQuest(quest);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <ConfettiBurst active={Boolean(celebratedQuest)} />

      {/* Asymmetric Dune Quests Banner */}
      <section
        aria-label="Nagłówek misji dziennych"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2B1B11] via-[#6B3315] to-[#B8571D] dark:from-[#16110D] dark:via-[#2E1C10] dark:to-[#542C12] duo:from-[#3E9102] duo:via-[#58CC02] duo:to-[#70DC1F] winter:from-[#082F49] winter:via-[#0284C7] winter:to-[#38BDF8] border border-[#8E7554]/50 dark:border-[#4F321B] duo:border-[#46A302] winter:border-[#7DD3FC]/80 shadow-[inset_0_1px_0_rgba(254,243,199,0.28),0_14px_34px_-14px_rgba(68,36,12,0.45)] duo:shadow-[0_6px_0_#3B8602] winter:shadow-[inset_0_1.5px_0_rgba(255,255,255,0.5),0_14px_30px_-14px_rgba(2,132,199,0.5)] text-[#FAF5EA] p-6 sm:p-7 flex items-end justify-between gap-4"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 800 120"
          preserveAspectRatio="none"
          className="animate-dune-wind-drift pointer-events-none absolute bottom-0 inset-x-0 w-[112%] -left-[6%] h-16 sm:h-20 text-[#1E120A]/30 duo:text-[#2D6E02]/25 winter:text-white/25"
        >
          <path d="M0 95 Q 210 20 450 75 T 800 35 L 800 120 L 0 120 Z" fill="currentColor" />
        </svg>
        <span
          aria-hidden="true"
          className="animate-dune-spice-mote pointer-events-none absolute top-6 right-[32%] w-1.5 h-1.5 rounded-full bg-[#FCD34D]/65 winter:bg-white/85"
        />
        <span
          aria-hidden="true"
          className="animate-dune-spice-mote-slow pointer-events-none absolute bottom-12 left-[24%] w-2 h-2 rounded-full bg-[#F59E0B]/45 winter:bg-[#E0F2FE]/70"
        />
        <span
          aria-hidden="true"
          className="animate-dune-sheen pointer-events-none absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-transparent via-[#FDE68A]/22 winter:via-white/30 to-transparent"
        />

        <div className="relative z-10 min-w-0">
          <p className="text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#FCD34D] duo:text-[#ECFCCB] winter:text-[#E0F2FE]">
            Dzienne wyzwania · Nagrody XP
          </p>
          <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-black tracking-tight">
            Misje
          </h1>
          <p className="mt-1.5 text-sm sm:text-base font-medium text-[#F6E6CE] duo:text-white/95 winter:text-[#F0F9FF] max-w-md">
            Kończ misje, by zdobywać nagrody i dodatkowe punkty XP!
          </p>
          <button
            type="button"
            onClick={() => {
              playClickSound(progress.soundEnabled);
              onBackToPath();
            }}
            className="btn-3d mt-4 inline-flex items-center px-4 py-2 rounded-xl bg-[#F59E0B] duo:bg-white winter:bg-white text-[#231B12] duo:text-[#3E8E02] winter:text-[#0369A1] hover:bg-[#FBBF24] duo:hover:bg-[#F7F7F7] winter:hover:bg-[#E0F2FE] border border-[#B45309] duo:border-[#E5E5E5] winter:border-[#BAE6FD] border-b-3 text-xs font-black cursor-pointer"
          >
            Wróć do lekcji
          </button>
        </div>

        <div className="relative z-10 shrink-0 -mr-2 -mb-3 sm:mr-0 sm:-mb-2 animate-dune-float">
          <MascotSvg mood="celebrate" className="w-36 h-36 sm:w-44 sm:h-44" />
        </div>
      </section>

      {/* Daily Quests List */}
      <section
        aria-labelledby="daily-quests-heading"
        className="rounded-3xl dune-card p-5 sm:p-6"
      >
        <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-[#DFCFAE] dark:border-[#3A3024]">
          <h2
            id="daily-quests-heading"
            className="font-display text-xs sm:text-sm font-black tracking-[0.14em] uppercase text-[#C2621A] dark:text-[#F59E0B]"
          >
            Dzienne misje
          </h2>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9E491B] dark:text-[#F59E0B] tabular-nums">
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>{hoursRemaining} H</span>
          </div>
        </div>

        <ul className="mt-5 space-y-5">
          {quests.map((quest, index) => {
            const pct = Math.min(100, Math.round((quest.current / quest.target) * 100));
            const chestStyle = CHEST_COLORS[index % CHEST_COLORS.length];

            return (
              <li
                key={quest.id}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-base sm:text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
                      {quest.title}
                    </h3>
                    <span className="text-xs font-black text-[#15803D] dark:text-[#34D399] shrink-0 tabular-nums">
                      +{quest.xpReward} XP
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#5C4934] dark:text-[#C8B594] mt-0.5">
                    {quest.description}
                  </p>

                  <div
                    role="progressbar"
                    aria-valuenow={quest.current}
                    aria-valuemin={0}
                    aria-valuemax={quest.target}
                    aria-label={`${quest.title}: ${quest.current} z ${quest.target}`}
                    className="relative mt-2.5 h-6 rounded-full bg-[#E5D8C1] dark:bg-[#262019] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden flex items-center justify-center"
                  >
                    <div
                      className={`dune-gloss-fill absolute left-0 top-0 bottom-0 rounded-full transition-all duration-300 ${
                        quest.completed
                          ? 'bg-[#15803D] dark:bg-[#34D399]'
                          : 'bg-[#C2621A] dark:bg-[#F59E0B]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                    <span
                      className={`relative z-10 text-xs font-black tabular-nums ${
                        pct >= 55
                          ? 'text-white'
                          : 'text-[#3D3124] dark:text-[#F4ECE0]'
                      }`}
                    >
                      {quest.current} / {quest.target}
                    </span>
                  </div>
                </div>

                {/* Chest Action Button */}
                {quest.claimed ? (
                  <div
                    aria-label={`Nagroda odebrana: ${quest.title}`}
                    className="w-14 h-14 rounded-2xl bg-[#15803D]/15 dark:bg-[#15803D]/30 border border-[#15803D]/50 flex items-center justify-center text-[#15803D] dark:text-[#34D399] shrink-0"
                  >
                    <Check className="w-7 h-7 stroke-[3]" aria-hidden="true" />
                  </div>
                ) : quest.completed ? (
                  <button
                    type="button"
                    onClick={() => handleClaim(quest)}
                    aria-label={`Odbierz skrzynkę za misję: ${quest.title} (+${quest.xpReward} XP)`}
                    className={`btn-3d w-14 h-14 rounded-2xl border border-b-4 flex items-center justify-center shadow-md cursor-pointer animate-bounce shrink-0 ${chestStyle}`}
                  >
                    <Gift className="w-7 h-7" aria-hidden="true" />
                  </button>
                ) : (
                  <div
                    title={`Ukończ misję, aby otworzyć skrzynkę (+${quest.xpReward} XP)`}
                    aria-label={`Skrzynka zablokowana: ${quest.title}`}
                    className="w-14 h-14 rounded-2xl bg-[#EFE4D0] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#3A3024] border-b-4 flex items-center justify-center text-[#C2621A] dark:text-[#F59E0B] shrink-0"
                  >
                    <Gift className="w-7 h-7" aria-hidden="true" />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {celebratedQuest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quest-reward-title"
        >
          <div className="animate-dune-modal w-full max-w-sm rounded-3xl dune-card p-6 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#F59E0B] border border-[#B45309] flex items-center justify-center text-[#231B12]">
              <Sparkles className="w-9 h-9" aria-hidden="true" />
            </div>
            <h2
              id="quest-reward-title"
              className="mt-4 font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]"
            >
              Misja ukończona!
            </h2>
            <p className="mt-2 text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
              Za zadanie „{celebratedQuest.title}” otrzymujesz{' '}
              <strong className="text-[#C2621A] dark:text-[#F59E0B] tabular-nums">
                +{celebratedQuest.xpReward} XP
              </strong>
              .
            </p>
            <button
              type="button"
              onClick={() => {
                playClickSound(progress.soundEnabled);
                setCelebratedQuest(null);
              }}
              className="btn-3d mt-6 w-full py-3 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-[#FAF5EA] font-black text-sm cursor-pointer"
            >
              Super!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
