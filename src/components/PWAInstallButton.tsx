import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { playClickSound } from '../utils/soundEffects';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
  soundEnabled?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  soundEnabled = true,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleAction = async () => {
    playClickSound(soundEnabled);
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  if (variant === 'compact' && !isInstallable && !isIOS) {
    return null;
  }

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleAction}
          aria-label="Zainstaluj aplikację Nauczalnik na telefonie"
          className="btn-3d inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-3 text-white text-xs font-extrabold whitespace-nowrap cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Zainstaluj</span>
        </button>
      ) : (
        <div className="rounded-2xl dune-card p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#15803D]/14 dark:bg-[#15803D]/25 border border-[#15803D]/30 flex items-center justify-center text-[#15803D] dark:text-[#34D399] shrink-0">
              <Smartphone className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
                Nauczalnik na telefonie
              </h2>
              <p className="mt-1 text-xs text-[#5C4934] dark:text-[#C8B594] leading-relaxed">
                Dodaj aplikację do ekranu głównego, aby uczyć się jak w natywnej aplikacji — także offline.
              </p>
              <button
                type="button"
                onClick={handleAction}
                className="btn-3d mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-xs font-extrabold text-white cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isInstallable
                    ? 'Zainstaluj aplikację teraz'
                    : 'Zainstaluj na telefonie'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="animate-dune-modal w-full max-w-md rounded-tl-3xl rounded-tr-xl rounded-br-3xl rounded-bl-xl dune-card p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#15803D]/14 dark:bg-[#15803D]/25 border border-[#15803D]/30 flex items-center justify-center text-[#15803D] dark:text-[#34D399]">
                  <Smartphone className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]"
                >
                  Zainstaluj Nauczalnik na telefonie
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setShowGuideModal(false);
                }}
                aria-label="Zamknij instrukcję instalacji"
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-[#5C4934] dark:text-[#D1C1AA]">
              {isIOS ? (
                <div className="rounded-xl bg-[#F4ECDC] dark:bg-[#221C17] border border-[#DFCFAE] dark:border-[#3A3024] p-4 space-y-2">
                  <p className="font-bold text-[#1E1810] dark:text-[#F4ECE0] flex items-center gap-1.5">
                    <Share className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" aria-hidden="true" />
                    <span>iPhone / iPad (Safari):</span>
                  </p>
                  <p>1. Stuknij ikonę <strong>Udostępnij</strong> na pasku Safari.</p>
                  <p>2. Przewiń w dół i wybierz <strong>Do ekranu początkowego</strong>.</p>
                  <p>3. Zatwierdź przyciskiem <strong>Dodaj</strong> w prawym górnym rogu.</p>
                </div>
              ) : (
                <>
                  <div className="rounded-xl bg-[#F4ECDC] dark:bg-[#221C17] border border-[#DFCFAE] dark:border-[#3A3024] p-4 space-y-1.5">
                    <p className="font-bold text-[#1E1810] dark:text-[#F4ECE0]">
                      Android (Chrome / Edge):
                    </p>
                    <p>1. Otwórz menu przeglądarki (ikona <strong>⋮</strong> w prawym górnym rogu).</p>
                    <p>2. Wybierz <strong>Zainstaluj aplikację</strong> lub <strong>Dodaj do ekranu głównego</strong>.</p>
                  </div>
                  <div className="rounded-xl bg-[#F4ECDC] dark:bg-[#221C17] border border-[#DFCFAE] dark:border-[#3A3024] p-4 space-y-1.5">
                    <p className="font-bold text-[#1E1810] dark:text-[#F4ECE0]">
                      iPhone / iPad (Safari):
                    </p>
                    <p>Stuknij <strong>Udostępnij</strong> na dolnym pasku i wybierz <strong>Do ekranu początkowego</strong>.</p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                setShowGuideModal(false);
              }}
              className="btn-3d mt-5 w-full py-3 rounded-xl bg-[#C2621A] hover:bg-[#A85314] border border-[#7C3A0D] border-b-4 text-white font-extrabold text-sm cursor-pointer"
            >
              Rozumiem
            </button>
          </div>
        </div>
      )}
    </>
  );
};
