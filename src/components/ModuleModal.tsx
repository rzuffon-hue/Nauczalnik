import React from 'react';
import { CheckCircle2, RefreshCw, X } from 'lucide-react';
import { CourseModule, UserProgress } from '../types/course';
import { getModuleProgress } from '../utils/courseLogic';

interface ModuleModalProps {
  isOpen: boolean;
  modules: CourseModule[];
  activeModuleId: string;
  progress: UserProgress;
  showDailyRefreshOption?: boolean;
  onOpenDailyRefresh?: () => void;
  onSelectModule: (moduleId: string) => void;
  onClose: () => void;
}

const ACCENT_MAP: Record<CourseModule['accentColor'], string> = {
  emerald: 'bg-[#15803D] dark:bg-[#34D399]',
  sky: 'bg-[#0284C7] dark:bg-[#38BDF8]',
  amber: 'bg-[#C2621A] dark:bg-[#F59E0B]',
  violet: 'bg-[#7E22CE] dark:bg-[#C084FC]',
  rose: 'bg-[#B91C1C] dark:bg-[#F87171]',
  indigo: 'bg-[#B45309] dark:bg-[#FBBF24]',
};

export const ModuleModal: React.FC<ModuleModalProps> = ({
  isOpen,
  modules,
  activeModuleId,
  progress,
  showDailyRefreshOption,
  onOpenDailyRefresh,
  onSelectModule,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
      role="dialog"
      aria-modal="true"
      aria-labelledby="module-modal-title"
    >
      <div className="animate-dune-modal w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-tl-3xl rounded-tr-xl rounded-br-3xl rounded-bl-xl dune-card p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFCFAE] dark:border-[#3A3024]">
          <div>
            <h2
              id="module-modal-title"
              className="font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]"
            >
              Moduły kursu włoskiego
            </h2>
            <p className="mt-1 text-sm text-[#5C4934] dark:text-[#C8B594]">
              Wybierz poziom CEFR, aby przejść bezpośrednio do wybranej ścieżki sekcji i etapów.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij wybór modułu"
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {showDailyRefreshOption && onOpenDailyRefresh && (
          <button
            type="button"
            data-testid="modal-open-daily-refresh"
            onClick={() => {
              onOpenDailyRefresh();
              onClose();
            }}
            className="btn-3d mt-5 w-full text-left p-4 rounded-2xl bg-[#0284C7] bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#15803D] border-2 border-[#0C4A6E] border-b-4 text-white flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-black tracking-[0.12em] uppercase text-[#E0F2FE]">
                Tryb po ukończeniu kursu · 6 kółek
              </p>
              <p className="mt-0.5 font-display text-lg font-black leading-tight">
                Codzienna powtórka
              </p>
              <p className="mt-0.5 text-xs font-semibold text-white/90">
                Słabsze słowa, 2 opowiadania, wyzwanie finałowe i codzienna premia XP.
              </p>
            </div>
            <span className="shrink-0 w-11 h-11 rounded-full bg-white/18 flex items-center justify-center">
              <RefreshCw className="w-5 h-5" aria-hidden="true" />
            </span>
          </button>
        )}

        <div className="mt-5 grid gap-4">
          {modules.map((mod) => {
            const stats = getModuleProgress(mod, progress);
            const sectionCount = new Set(
              mod.nodes.map((n) => n.sectionNumber ?? 1)
            ).size;
            const sectionLabel =
              sectionCount === 1
                ? '1 sekcja'
                : sectionCount < 5
                ? `${sectionCount} sekcje`
                : `${sectionCount} sekcji`;
            const isActive = mod.id === activeModuleId;
            const isFinished = stats.completed === stats.total && stats.total > 0;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  onSelectModule(mod.id);
                  onClose();
                }}
                className={`btn-3d w-full text-left p-5 rounded-tl-2xl rounded-tr-md rounded-br-2xl rounded-bl-md border border-b-4 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EFE1C6] dark:bg-[#261F18] border-[#C2621A] dark:border-[#F59E0B]'
                    : 'bg-[#F4ECDC] hover:bg-[#EADDC4] dark:bg-[#201A15] dark:hover:bg-[#282019] border-[#C8B594] dark:border-[#3A3024]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#665847] dark:text-[#A89B87]">
                      <span>Moduł {mod.number}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#C2621A] dark:text-[#F59E0B] font-extrabold">
                        {mod.cefr}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{sectionLabel}</span>
                      {isActive && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#15803D] dark:text-[#34D399] font-extrabold">
                            Aktywny
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
                      {mod.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#5C4934] dark:text-[#D1C1AA] leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  {isFinished && (
                    <CheckCircle2
                      className="w-6 h-6 text-[#15803D] dark:text-[#34D399] shrink-0"
                      aria-label="Moduł ukończony"
                    />
                  )}
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1 h-2.5 rounded-full bg-[#E5D8C1] dark:bg-[#171310] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${ACCENT_MAP[mod.accentColor]}`}
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                  <span className="text-xs font-extrabold text-[#5C4934] dark:text-[#C8B594] tabular-nums shrink-0">
                    {stats.completed}/{stats.total} etapów
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
