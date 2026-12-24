import React from 'react';
import { playClickSound } from '../utils/soundEffects';
import { CourseFlagBadge } from './CourseFlagBadge';
import { MascotSvg } from './MascotSvg';

interface JumpSectionModalProps {
  isOpen: boolean;
  sectionNumber: number | null;
  sectionTitle: string;
  soundEnabled: boolean;
  onStartTest: (sectionNumber: number) => void;
  onClose: () => void;
}

export const JumpSectionModal: React.FC<JumpSectionModalProps> = ({
  isOpen,
  sectionNumber,
  sectionTitle,
  soundEnabled,
  onStartTest,
  onClose,
}) => {
  if (!isOpen || sectionNumber === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
      role="dialog"
      aria-modal="true"
      aria-labelledby="jump-section-title"
    >
      <div className="animate-dune-modal w-full max-w-sm rounded-tl-3xl rounded-tr-xl rounded-br-3xl rounded-bl-xl dune-card p-6 sm:p-8 text-center">
        <div className="flex items-center justify-center gap-3">
          <CourseFlagBadge courseId="it" className="w-12 h-8 rounded-md shadow-xs" />
          <span className="font-display text-4xl font-black text-[#C2621A] dark:text-[#F59E0B] tabular-nums">
            {sectionNumber}
          </span>
        </div>

        <div className="mt-5 flex justify-center">
          <MascotSvg mood="celebrate" className="w-32 h-32" />
        </div>

        <h2
          id="jump-section-title"
          className="mt-4 font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0] leading-snug text-balance"
        >
          Przeskocz do Sekcji {sectionNumber} i zwiększ swój Wynik Nauczalnika!
        </h2>
        <p className="mt-2 text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
          Temat sekcji: {sectionTitle}
        </p>

        <div className="mt-7 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onStartTest(sectionNumber);
            }}
            className="btn-3d w-full py-3.5 px-5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] border border-[#075985] border-b-4 text-white font-extrabold text-sm tracking-wide uppercase cursor-pointer"
          >
            ROZPOCZNIJ TEST
          </button>

          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onClose();
            }}
            className="w-full py-3 px-5 rounded-xl text-[#C2621A] dark:text-[#F59E0B] hover:bg-[#EFE6D5] dark:hover:bg-[#221C17] font-extrabold text-sm tracking-wide uppercase cursor-pointer transition-colors"
          >
            NIE TERAZ
          </button>
        </div>
      </div>
    </div>
  );
};
