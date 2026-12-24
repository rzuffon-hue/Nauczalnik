import React from 'react';
import { Award, CheckCircle2, Target, Timer, Zap } from 'lucide-react';
import { CourseModule, UserProgress } from '../types/course';
import { getLeagueStatus, getModuleProgress } from '../utils/courseLogic';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarStatsProps {
  activeModule: CourseModule;
  progress: UserProgress;
  onChangeDailyGoal: (goal: number) => void;
  onStartTimedChallenge?: () => void;
  onStartMicroDrill?: () => void;
}

const GOAL_OPTIONS = [30, 50, 100];

export const SidebarStats: React.FC<SidebarStatsProps> = ({
  activeModule,
  progress,
  onChangeDailyGoal,
  onStartTimedChallenge,
  onStartMicroDrill,
}) => {
  const dailyPercent = Math.min(
    100,
    Math.round((progress.dailyXp / progress.dailyGoal) * 100)
  );
  const dailyDone = progress.dailyXp >= progress.dailyGoal;
  const league = getLeagueStatus(progress.xp);
  const moduleStats = getModuleProgress(activeModule, progress);

  return (
    <aside
      aria-label="Panel postępów i ligi"
      className="space-y-4"
    >
      {/* Card 1: Daily XP Goal */}
      <section className="rounded-2xl dune-card p-5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
            <h2 className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
              Dzienny cel XP
            </h2>
          </div>
          <span className="text-xs font-extrabold text-[#C2621A] dark:text-[#F59E0B] tabular-nums">
            {progress.dailyXp} / {progress.dailyGoal} XP
          </span>
        </div>

        <div className="mt-3 h-3 rounded-full bg-[#E5D8C1] dark:bg-[#262019] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
          <div
            className={`dune-gloss-fill h-full rounded-full transition-all duration-300 ${
              dailyDone ? 'bg-[#15803D] dark:bg-[#34D399]' : 'bg-[#C2621A] dark:bg-[#F59E0B]'
            }`}
            style={{ width: `${dailyPercent}%` }}
          />
        </div>

        <p className="mt-2.5 text-xs font-medium text-[#5C4934] dark:text-[#C8B594]">
          {dailyDone
            ? 'Brawo! Dzisiejszy cel XP został osiągnięty.'
            : `Brakuje Ci jeszcze ${progress.dailyGoal - progress.dailyXp} XP do celu dnia.`}
        </p>

        {/* Interactive Daily Goal Selector */}
        <div className="mt-3 pt-3 border-t border-[#DFCFAE] dark:border-[#3A3024] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#6B5A45] dark:text-[#B8A58C]">
            Zmień cel:
          </span>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE4D0] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024]">
            {GOAL_OPTIONS.map((goal) => {
              const active = progress.dailyGoal === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => onChangeDailyGoal(goal)}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'dune-pill-gloss bg-[#C2621A] text-[#FAF5EA]'
                      : 'text-[#5C4934] dark:text-[#D1C1AA] hover:text-[#1E1810] dark:hover:text-[#F4ECE0]'
                  }`}
                >
                  {goal} XP
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Card 2: Solo League Tier Progress */}
      <section className="rounded-2xl dune-card p-5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
            <h2 className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
              {league.name}
            </h2>
          </div>
          <span className="text-xs font-bold text-[#6B5A45] dark:text-[#B8A58C] tabular-nums">
            Poziom {league.tierIndex}/{league.totalTiers}
          </span>
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold text-[#6B5A45] dark:text-[#B8A58C]">
            Twój łączny wynik
          </span>
          <span className="font-display text-lg font-black text-[#15803D] dark:text-[#34D399] tabular-nums">
            {progress.xp} XP
          </span>
        </div>

        <div className="mt-2 h-2.5 rounded-full bg-[#E5D8C1] dark:bg-[#262019] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
          <div
            className="dune-gloss-fill h-full rounded-full bg-[#15803D] dark:bg-[#34D399] transition-all duration-300"
            style={{ width: `${league.progressPercent}%` }}
          />
        </div>

        <p className="mt-2.5 text-xs text-[#5C4934] dark:text-[#C8B594]">
          {league.nextLeagueName ? (
            <>
              Zdobądź jeszcze{' '}
              <strong className="text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                {league.xpToNextLeague} XP
              </strong>
              , aby awansować do: {league.nextLeagueName}.
            </>
          ) : (
            'Osiągnąłeś najwyższą ligę w Nauczalniku!'
          )}
        </p>

        <ul className="mt-3 pt-3 border-t border-[#DFCFAE] dark:border-[#3A3024] space-y-1.5">
          {league.tiers.map((tier) => {
            const reached = progress.xp >= tier.minXp;
            const isCurrent = tier.name === league.name;
            return (
              <li
                key={tier.name}
                className={`flex items-center justify-between text-xs ${
                  isCurrent
                    ? 'font-extrabold text-[#15803D] dark:text-[#34D399]'
                    : reached
                    ? 'text-[#3D3124] dark:text-[#D1C1AA]'
                    : 'text-[#8E7554] dark:text-[#6B5A45]'
                }`}
              >
                <span>{tier.name}</span>
                <span className="tabular-nums">{tier.minXp} XP</span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Card 3: Active Module Summary & Quick Timed Sprints */}
      <section className="rounded-2xl dune-card p-5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true" />
            <h2 className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
              Postęp w module
            </h2>
          </div>
          <span className="text-xs font-black text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
            {moduleStats.percent}%
          </span>
        </div>

        <p className="mt-1.5 text-xs font-bold tracking-wide uppercase text-[#8E7554] dark:text-[#B8A58C]">
          Moduł {activeModule.number} · {activeModule.cefr}
        </p>
        <p className="mt-0.5 text-sm font-bold text-[#1E1810] dark:text-[#F4ECE0]">
          {activeModule.title}
        </p>

        <div className="mt-3 h-2.5 rounded-full bg-[#E5D8C1] dark:bg-[#262019] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
          <div
            className="dune-gloss-fill h-full rounded-full bg-[#0284C7] dark:bg-[#38BDF8] transition-all duration-300"
            style={{ width: `${moduleStats.percent}%` }}
          />
        </div>

        <p className="mt-2 text-xs font-medium text-[#5C4934] dark:text-[#C8B594] tabular-nums">
          Ukończono {moduleStats.completed} z {moduleStats.total} kroków ścieżki
          {progress.legendaryNodeIds.length > 0
            ? ` · Legendarne: ${progress.legendaryNodeIds.length}`
            : ''}
          .
        </p>

        {(onStartMicroDrill || onStartTimedChallenge) && (
          <div className="mt-4 space-y-2.5">
            {onStartMicroDrill && (
              <button
                type="button"
                onClick={onStartMicroDrill}
                className="btn-3d w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-xs font-extrabold text-[#FAF5EA] cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Karta Dnia · 30s (3 pytania)</span>
              </button>
            )}

            {onStartTimedChallenge && (
              <button
                type="button"
                onClick={onStartTimedChallenge}
                className="btn-3d w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] border border-[#92400E] border-b-4 text-xs font-extrabold text-[#231B12] cursor-pointer"
              >
                <Timer className="w-4 h-4" aria-hidden="true" />
                <span>Sprint 60s · Wyzwanie na czas</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Card 4: Mobile App Install (PWA) */}
      <PWAInstallButton variant="card" soundEnabled={progress.soundEnabled} />
    </aside>
  );
};
