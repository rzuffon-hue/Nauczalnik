import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Volume2, X } from 'lucide-react';
import {
  TUTORIAL_STEPS,
  TargetRect,
  clampTutorialStepIndex,
  computeComicCalloutLayout,
} from '../utils/tutorialLogic';
import { playCelebrationSound, playClickSound } from '../utils/soundEffects';
import { speakItalian } from '../utils/speech';
import { ITALIAN_ACCENT_CHARS } from './ItalianKeyboard';
import { MascotSvg } from './MascotSvg';

interface PandaTutorialModalProps {
  isOpen: boolean;
  soundEnabled: boolean;
  displayName?: string;
  onComplete: () => void;
}

function findVisibleTourElement(targetId: string): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const candidates = document.querySelectorAll<HTMLElement>(`[data-tour-id="${targetId}"]`);
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

function toTargetRect(el: HTMLElement): TargetRect {
  const r = el.getBoundingClientRect();
  return {
    top: r.top,
    left: r.left,
    width: r.width,
    height: r.height,
    bottom: r.bottom,
    right: r.right,
  };
}

export const PandaTutorialModal: React.FC<PandaTutorialModalProps> = ({
  isOpen,
  soundEnabled,
  displayName,
  onComplete,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1200,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [bubbleHeight, setBubbleHeight] = useState(270);
  const [sampleMessage, setSampleMessage] = useState<string | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  const safeStepIndex = clampTutorialStepIndex(stepIndex);
  const step = TUTORIAL_STEPS[safeStepIndex];
  const totalSteps = TUTORIAL_STEPS.length;
  const isFirst = safeStepIndex === 0;
  const isLast = safeStepIndex === totalSteps - 1;
  const isLegendaryStep = step.id === 'legendary';

  const measureTarget = useCallback(() => {
    if (!isOpen) return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });
    const el = findVisibleTourElement(step.targetId);
    setTargetRect(el ? toTargetRect(el) : null);
  }, [isOpen, step.targetId]);

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
      setSampleMessage(null);
    }
  }, [isOpen]);

  // Scroll non-sticky targets smoothly into view when step changes, then keep spotlight locked
  useEffect(() => {
    if (!isOpen) return;
    const el = findVisibleTourElement(step.targetId);
    if (el) {
      const r = el.getBoundingClientRect();
      const isStickyTopOrBottom = step.targetId.startsWith('hud-') || step.targetId === 'nav-quests';
      if (!isStickyTopOrBottom && (r.top < 78 || r.bottom > window.innerHeight - 96)) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setTargetRect(toTargetRect(el));
    } else {
      setTargetRect(null);
    }

    const interval = window.setInterval(measureTarget, 80);
    const stopPoll = window.setTimeout(() => window.clearInterval(interval), 560);

    window.addEventListener('scroll', measureTarget, true);
    window.addEventListener('resize', measureTarget);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(stopPoll);
      window.removeEventListener('scroll', measureTarget, true);
      window.removeEventListener('resize', measureTarget);
    };
  }, [isOpen, step.targetId, measureTarget]);

  useLayoutEffect(() => {
    if (!isOpen || !bubbleRef.current) return;
    const h = bubbleRef.current.getBoundingClientRect().height;
    if (h > 0 && Math.abs(h - bubbleHeight) > 2) {
      setBubbleHeight(Math.ceil(h));
    }
  }, [isOpen, safeStepIndex, sampleMessage, targetRect, viewport.width, bubbleHeight]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onComplete();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSampleMessage(null);
        setStepIndex((prev) => clampTutorialStepIndex(prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSampleMessage(null);
        setStepIndex((prev) => clampTutorialStepIndex(prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onComplete]);

  if (!isOpen) return null;

  const layout = computeComicCalloutLayout(targetRect, viewport, bubbleHeight);

  const handlePrev = () => {
    if (isFirst) return;
    playClickSound(soundEnabled);
    setSampleMessage(null);
    setStepIndex((prev) => clampTutorialStepIndex(prev - 1));
  };

  const handleNext = () => {
    setSampleMessage(null);
    if (isLast) {
      playCelebrationSound(soundEnabled);
      onComplete();
      return;
    }
    playClickSound(soundEnabled);
    setStepIndex((prev) => clampTutorialStepIndex(prev + 1));
  };

  const handleSkip = () => {
    playClickSound(soundEnabled);
    onComplete();
  };

  const handlePlaySample = () => {
    playClickSound(soundEnabled);
    const phrase = 'Un caffè, per favore';
    const res = speakItalian(phrase, undefined, { rate: 0.95 });
    if (!res.supported) {
      setSampleMessage(res.message ?? 'Audio niedostępne w tej przeglądarce.');
    } else {
      setSampleMessage(`Odtwarzam: „${phrase}”`);
    }
  };

  const bubbleBg = isLegendaryStep
    ? 'bg-gradient-to-br from-[#FBF3E2] via-[#F6E6C2] to-[#EED5A0] text-[#2A1A10] border-[#B45309]'
    : 'bg-[#FAF5EA] dark:bg-[#171310] text-[#1E1810] dark:text-[#F4ECE0] border-[#BBA47E] dark:border-[#4A3D2D]';

  const tailFillColor = isLegendaryStep ? '#F6E6C2' : 'currentColor';
  const tailStrokeColor = isLegendaryStep ? '#B45309' : '#BBA47E';

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="panda-tutorial-title"
    >
      {/* Dimmed Backdrop / Real-Icon Spotlight Cutout */}
      {targetRect ? (
        <div
          aria-hidden="true"
          className={`fixed pointer-events-none rounded-2xl transition-all duration-300 ease-out ${
            isLegendaryStep
              ? 'ring-4 ring-[#F59E0B]'
              : 'ring-4 ring-[#C2621A]'
          }`}
          style={{
            top: Math.max(2, targetRect.top - 6),
            left: Math.max(2, targetRect.left - 6),
            width: targetRect.width + 12,
            height: targetRect.height + 12,
            boxShadow: '0 0 0 9999px rgba(13, 11, 9, 0.65)',
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-[#0D0B09]/65 pointer-events-none"
        />
      )}

      {/* Hopping Panda + Dune Speech Monolith */}
      <div
        ref={bubbleRef}
        className={`fixed z-50 transition-[top,left] duration-300 ease-out rounded-3xl border-[2px] p-4 sm:p-5 shadow-[0_18px_40px_-14px_rgba(35,27,18,0.45)] ${bubbleBg}`}
        style={{
          top: layout.bubbleTop,
          left: layout.bubbleLeft,
          width: layout.bubbleWidth,
          maxHeight: 'calc(100vh - 28px)',
        }}
      >
        {/* Pointer Tail */}
        {targetRect && layout.placement === 'below' && (
          <svg
            aria-hidden="true"
            width="28"
            height="16"
            viewBox="0 0 28 16"
            className="absolute -top-[16px] pointer-events-none text-[#FAF5EA] dark:text-[#171310]"
            style={{ left: layout.tailOffsetX - 14 }}
          >
            <path d="M2 16 L14 2 L26 16 Z" fill={tailFillColor} />
            <path
              d="M2 16 L14 2 L26 16"
              fill="none"
              stroke={tailStrokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
              className="dark:stroke-[#4A3D2D]"
            />
          </svg>
        )}

        {targetRect && layout.placement === 'above' && (
          <svg
            aria-hidden="true"
            width="28"
            height="16"
            viewBox="0 0 28 16"
            className="absolute -bottom-[16px] pointer-events-none text-[#FAF5EA] dark:text-[#171310]"
            style={{ left: layout.tailOffsetX - 14 }}
          >
            <path d="M2 0 L14 14 L26 0 Z" fill={tailFillColor} />
            <path
              d="M2 0 L14 14 L26 0"
              fill="none"
              stroke={tailStrokeColor}
              strokeWidth="2.5"
              strokeLinejoin="round"
              className="dark:stroke-[#4A3D2D]"
            />
          </svg>
        )}

        {/* Top Bar: Step Counter + Skip + Close */}
        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex items-center gap-1.5 text-xs font-extrabold tabular-nums ${
              isLegendaryStep ? 'text-[#92400E]' : 'text-[#7D684E] dark:text-[#B8A58C]'
            }`}
          >
            <span>
              Krok {step.stepNumber} z {totalSteps}
            </span>
            <span aria-hidden="true">·</span>
            <span>{step.category}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleSkip}
              className={`px-2 py-1 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                isLegendaryStep
                  ? 'text-[#92400E] hover:bg-[#F59E0B]/20'
                  : 'text-[#6B5A45] hover:text-[#1E1810] hover:bg-[#EFE4D0] dark:text-[#B8A58C] dark:hover:text-[#F4ECE0] dark:hover:bg-[#241E18]'
              }`}
            >
              Pomiń
            </button>
            <button
              type="button"
              onClick={handleSkip}
              aria-label="Zamknij samouczek"
              className={`w-8 h-8 inline-flex items-center justify-center rounded-lg cursor-pointer ${
                isLegendaryStep
                  ? 'text-[#92400E] hover:bg-[#F59E0B]/20'
                  : 'text-[#6B5A45] hover:text-[#1E1810] hover:bg-[#EFE4D0] dark:text-[#B8A58C] dark:hover:text-[#F4ECE0] dark:hover:bg-[#241E18]'
              }`}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Hopping Background-Free Panda + Editorial Copy */}
        <div
          className={`mt-2.5 flex items-center gap-3 ${
            layout.pandaOnLeft ? 'flex-row' : 'flex-row-reverse'
          }`}
        >
          <div
            key={step.id}
            className="animate-panda-hop shrink-0 flex items-center justify-center"
          >
            <MascotSvg mood={step.mood} className="w-24 h-24 sm:w-28 sm:h-28" />
          </div>

          <div className="flex-1 min-w-0">
            <p
              className={`text-[11px] font-extrabold uppercase tracking-[0.1em] ${
                isLegendaryStep
                  ? 'text-[#9A481B]'
                  : 'text-[#C2621A] dark:text-[#F59E0B]'
              }`}
            >
              {isFirst && displayName && displayName !== 'Gość'
                ? `${step.pandaGreeting} Cześć, ${displayName}!`
                : step.pandaGreeting}
            </p>
            <h2
              id="panda-tutorial-title"
              className="mt-0.5 font-display text-base sm:text-lg font-extrabold leading-snug text-balance"
            >
              {step.title}
            </h2>
            <p
              className={`mt-1.5 text-xs sm:text-sm leading-relaxed ${
                isLegendaryStep
                  ? 'text-[#78350F]'
                  : 'text-[#5C4934] dark:text-[#C8B594]'
              }`}
            >
              „{step.pandaSpeech}”
            </p>
          </div>
        </div>

        {/* Quick Inline Feature Demos for Audio & Golden Legendary Keyboard */}
        {step.id === 'practice' && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-3 py-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
              {sampleMessage ?? 'Posłuchaj przykładu it-IT:'}
            </span>
            <button
              type="button"
              onClick={handlePlaySample}
              className="btn-3d inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 border-b-3 border-b-sky-700 text-white text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Un caffè</span>
            </button>
          </div>
        )}

        {step.id === 'legendary' && (
          <div className="mt-3 grid grid-cols-7 gap-1">
            {ITALIAN_ACCENT_CHARS.map((ch) => (
              <div
                key={ch}
                className="h-7 rounded-lg bg-white border border-amber-400 border-b-2 border-b-amber-500 text-amber-950 font-extrabold text-xs flex items-center justify-center"
              >
                {ch}
              </div>
            ))}
          </div>
        )}

        {/* Footer: Dots + Back / Next */}
        <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1" role="group" aria-label="Wybierz krok samouczka">
            {TUTORIAL_STEPS.map((s, idx) => {
              const active = idx === safeStepIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setSampleMessage(null);
                    setStepIndex(idx);
                  }}
                  aria-label={`Krok ${s.stepNumber}: ${s.category}`}
                  aria-current={active ? 'step' : undefined}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    active
                      ? isLegendaryStep
                        ? 'w-5 bg-amber-600'
                        : 'w-5 bg-emerald-500'
                      : isLegendaryStep
                      ? 'w-2 bg-amber-300 hover:bg-amber-400'
                      : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={isFirst}
              className={`btn-3d min-h-[40px] px-3 py-1.5 rounded-xl border border-b-3 text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isLegendaryStep
                  ? 'bg-white hover:bg-amber-50 border-amber-300 border-b-amber-400 text-amber-950'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 border-b-slate-300 dark:border-b-slate-950 text-slate-700 dark:text-slate-200'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Wstecz</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className={`btn-3d min-h-[40px] px-4 py-1.5 rounded-xl border-b-3 text-xs font-extrabold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                isLegendaryStep
                  ? 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 border-b-amber-700 text-amber-950'
                  : 'bg-emerald-500 hover:bg-emerald-400 border-b-emerald-700 text-white'
              }`}
            >
              <span>{isLast ? 'Zaczynamy naukę!' : 'Dalej'}</span>
              {!isLast && <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
