import React, { useEffect, useState } from 'react';
import { Clock, Dumbbell, Heart, X } from 'lucide-react';
import { UserProgress } from '../types/course';
import { getMsUntilNextHeart } from '../utils/courseLogic';
import { playClickSound } from '../utils/soundEffects';

interface HeartsModalProps {
  isOpen: boolean;
  progress: UserProgress;
  onStartHeartPractice: () => void;
  onClose: () => void;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const HeartsModal: React.FC<HeartsModalProps> = ({
  isOpen,
  progress,
  onStartHeartPractice,
  onClose,
}) => {
  const [msLeft, setMsLeft] = useState(() => getMsUntilNextHeart(progress));

  useEffect(() => {
    if (!isOpen) return;
    setMsLeft(getMsUntilNextHeart(progress));
    const timer = window.setInterval(() => {
      setMsLeft(getMsUntilNextHeart(progress));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, progress]);

  if (!isOpen) return null;

  const isFull = progress.hearts >= progress.maxHearts;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hearts-modal-title"
    >
      <div className="animate-dune-modal w-full max-w-md rounded-tl-3xl rounded-tr-xl rounded-br-3xl rounded-bl-xl dune-card p-6 text-center">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#B91C1C] dark:text-[#F87171]">
            System żyć
          </span>
          <button
            type="button"
            onClick={() => {
              playClickSound(progress.soundEnabled);
              onClose();
            }}
            aria-label="Zamknij okno serc"
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Visual Hearts Row */}
        <div
          className="mt-3 flex items-center justify-center gap-2.5"
          aria-label={`Masz ${progress.hearts} z ${progress.maxHearts} serc`}
        >
          {Array.from({ length: progress.maxHearts }, (_, idx) => {
            const filled = idx < progress.hearts;
            return (
              <Heart
                key={idx}
                className={`w-9 h-9 transition-transform ${
                  filled
                    ? 'fill-[#DC2626] text-[#DC2626]'
                    : 'fill-[#E5D8C1] text-[#C8B594] dark:fill-[#262019] dark:text-[#4A3D2D]'
                }`}
                aria-hidden="true"
              />
            );
          })}
        </div>

        <h2
          id="hearts-modal-title"
          className="mt-4 font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums"
        >
          {progress.hearts === 0
            ? 'Brak serc na nowe lekcje!'
            : isFull
            ? 'Masz komplet żyć (5/5)'
            : `Pozostało ${progress.hearts} z ${progress.maxHearts} serc`}
        </h2>

        <p className="mt-2 text-sm text-[#5C4934] dark:text-[#C8B594] leading-relaxed">
          {progress.hearts === 0
            ? 'Straciłeś wszystkie serca za błędy. Wykonaj krótki trening powtórkowy, aby odzyskać 1 serce i wrócić do lekcji.'
            : 'Każdy błąd w nowej lekcji odbiera 1 serce. Serca regenerują się samoczynnie lub po krótkim treningu.'}
        </p>

        {!isFull && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EFE4D0] dark:bg-[#221C17] border border-[#C8B594] dark:border-[#3A3024] text-xs font-bold text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
            <Clock className="w-4 h-4 text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
            <span>Kolejne serce za: {formatCountdown(msLeft)}</span>
          </div>
        )}

        <div className="mt-6 space-y-2.5">
          {!isFull && (
            <button
              type="button"
              onClick={() => {
                playClickSound(progress.soundEnabled);
                onClose();
                onStartHeartPractice();
              }}
              className="btn-3d w-full py-3.5 px-5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] border border-[#7F1D1D] border-b-4 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Dumbbell className="w-4 h-4" aria-hidden="true" />
              <span>Ćwicz, aby odzyskać serce (+1 ❤️)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              playClickSound(progress.soundEnabled);
              onClose();
            }}
            className="btn-3d w-full py-3 px-5 rounded-xl bg-[#F4ECDC] hover:bg-[#EADDC4] dark:bg-[#221C16] dark:hover:bg-[#2C241C] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-4 text-[#1E1810] dark:text-[#F4ECE0] font-bold text-sm cursor-pointer"
          >
            {isFull ? 'Wróć do nauki' : 'Zamknij'}
          </button>
        </div>
      </div>
    </div>
  );
};
