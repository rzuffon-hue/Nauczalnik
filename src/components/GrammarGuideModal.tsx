import React from 'react';
import { ArrowLeft, BookOpen, X } from 'lucide-react';
import { GRAMMAR_GUIDE, GrammarRuleCard } from '../data/italianCourse';

interface GrammarGuideModalProps {
  isOpen: boolean;
  variant?: 'modal' | 'page';
  rules?: GrammarRuleCard[];
  languageLabel?: string;
  onClose: () => void;
}

export const GrammarGuideModal: React.FC<GrammarGuideModalProps> = ({
  isOpen,
  variant = 'modal',
  rules = GRAMMAR_GUIDE,
  languageLabel = 'języka włoskiego',
  onClose,
}) => {
  if (!isOpen) return null;

  const isPage = variant === 'page';

  const content = (
    <div
      className={
        isPage
          ? 'w-full rounded-3xl dune-card p-5 sm:p-6'
          : 'animate-dune-modal w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-tl-3xl rounded-tr-xl rounded-br-3xl rounded-bl-xl dune-card p-6'
      }
    >
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFCFAE] dark:border-[#3A3024]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#15803D]/14 dark:bg-[#15803D]/25 border border-[#15803D]/30 flex items-center justify-center text-[#15803D] dark:text-[#34D399] shrink-0">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1
              id="grammar-guide-title"
              className="font-display text-xl sm:text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]"
            >
              Ściągawka gramatyczna
            </h1>
            <p className="text-sm text-[#5C4934] dark:text-[#C8B594]">
              Najważniejsze reguły {languageLabel} od poziomu Intro do B2.
            </p>
          </div>
        </div>
        {!isPage && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij ściągawkę gramatyczną"
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="mt-5 space-y-6">
        {rules.map((rule) => (
          <section
            key={rule.id}
            className="pb-5 border-b last:border-b-0 border-[#DFCFAE] dark:border-[#3A3024]"
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#C2621A] dark:text-[#F59E0B]">
              {rule.moduleRef}
            </p>
            <h2 className="mt-1 font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]">
              {rule.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#5C4934] dark:text-[#D1C1AA] leading-relaxed">
              {rule.summary}
            </p>
            <ul className="mt-3 space-y-1.5">
              {rule.examples.map((ex, idx) => (
                <li
                  key={idx}
                  className="flex flex-wrap items-baseline justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F4ECDC] dark:bg-[#221C17] border border-[#DFCFAE] dark:border-[#3A3024] text-sm"
                >
                  <span className="font-bold text-[#1E1810] dark:text-[#F4ECE0]">
                    {ex.it}
                  </span>
                  <span className="text-[#5C4934] dark:text-[#C8B594]">
                    {ex.pl}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );

  if (isPage) {
    return (
      <div className="max-w-3xl mx-auto space-y-4" data-testid="grammar-page">
        <button
          type="button"
          onClick={onClose}
          className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EFE6D5] hover:bg-[#E6D9C2] dark:bg-[#241D17] dark:hover:bg-[#2D251E] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Wróć na ścieżkę</span>
        </button>
        {content}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grammar-guide-title"
    >
      {content}
    </div>
  );
};
