import React, { useState } from 'react';
import { Check, Lock, Sparkles, X } from 'lucide-react';
import { COURSES_CATALOG } from '../data/coursesCatalog';
import { CourseLanguageId } from '../types/course';
import { playClickSound } from '../utils/soundEffects';
import { CourseFlagBadge } from './CourseFlagBadge';

interface CourseSelectorModalProps {
  isOpen: boolean;
  activeCourseId: CourseLanguageId;
  soundEnabled: boolean;
  onSelectCourse: (courseId: CourseLanguageId) => void;
  onClose: () => void;
}

export const CourseSelectorModal: React.FC<CourseSelectorModalProps> = ({
  isOpen,
  activeCourseId,
  soundEnabled,
  onSelectCourse,
  onClose,
}) => {
  const [upcomingNotice, setUpcomingNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B09]/76"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-selector-title"
    >
      <div className="animate-dune-modal w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-tl-3xl rounded-tr-xl rounded-br-3xl rounded-bl-xl dune-card p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DFCFAE] dark:border-[#3A3024]">
          <div>
            <h2
              id="course-selector-title"
              className="font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]"
            >
              Wybierz kurs językowy
            </h2>
            <p className="mt-1 text-sm text-[#5C4934] dark:text-[#C8B594]">
              Uczysz się z języka polskiego. Przełączaj się swobodnie między włoskim i angielskim — postęp zapisuje się osobno dla każdego języka!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onClose();
            }}
            aria-label="Zamknij wybór kursów"
            className="w-11 h-11 inline-flex items-center justify-center rounded-xl text-[#665847] hover:text-[#1E1810] hover:bg-[#EFE6D5] dark:text-[#A89B87] dark:hover:text-[#F4ECE0] dark:hover:bg-[#221C17] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {upcomingNotice && (
          <div className="mt-4 rounded-xl bg-[#EFE1C6] dark:bg-[#261F18] border border-[#C2621A]/50 px-4 py-3 text-xs font-bold text-[#9A481B] dark:text-[#FBBF24] flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{upcomingNotice}</span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COURSES_CATALOG.map((course) => {
            const isSelected = course.id === activeCourseId && course.active;
            if (course.active) {
              return (
                <button
                  key={course.id}
                  type="button"
                  data-testid={`select-course-${course.id}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    onSelectCourse(course.id);
                    onClose();
                  }}
                  className={`btn-3d text-left p-4.5 min-h-[120px] rounded-tl-2xl rounded-tr-md rounded-br-2xl rounded-bl-md border-2 border-b-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#EAF3E5] dark:bg-[#142419] border-[#15803D] dark:border-[#34D399]'
                      : 'bg-[#F4ECDC] hover:bg-[#EADDC4] dark:bg-[#201A15] dark:hover:bg-[#282019] border-[#C8B594] dark:border-[#3A3024]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CourseFlagBadge courseId={course.id} className="w-8 h-5" />
                      <div>
                        <p className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
                          {course.namePl}
                        </p>
                        <p className="text-xs font-medium text-[#665847] dark:text-[#A89B87]">
                          {course.nativeName}
                        </p>
                      </div>
                    </div>
                    {isSelected ? (
                      <span
                        aria-label="Wybrany kurs"
                        className="w-7 h-7 rounded-full bg-[#15803D] text-white inline-flex items-center justify-center shrink-0"
                      >
                        <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                      </span>
                    ) : (
                      <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-[#0284C7]/12 text-[#0369A1] dark:text-[#38BDF8] shrink-0">
                        Wybierz
                      </span>
                    )}
                  </div>
                  <p className={`mt-3 text-xs font-extrabold ${isSelected ? 'text-[#15803D] dark:text-[#34D399]' : 'text-[#0284C7] dark:text-[#38BDF8]'}`}>
                    {course.cefrRange} · {isSelected ? 'Aktywny kurs' : 'Dostępny'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C4934] dark:text-[#C8B594]">
                    {course.tagline}
                  </p>
                </button>
              );
            }

            return (
              <button
                key={course.id}
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setUpcomingNotice(
                    `Kurs „${course.namePl}” (${course.cefrRange}) jest w przygotowaniu na przyszłe aktualizacje.`
                  );
                }}
                className="text-left p-4 rounded-tl-2xl rounded-tr-md rounded-br-2xl rounded-bl-md border border-[#DFCFAE] dark:border-[#3A3024] bg-[#F4ECDC]/65 dark:bg-[#201A15]/60 opacity-75 hover:opacity-95 transition-opacity cursor-not-allowed"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <CourseFlagBadge courseId={course.id} className="w-8 h-5 grayscale-[30%]" />
                    <div>
                      <p className="font-display text-base font-bold text-[#3D3124] dark:text-[#E5D8C1]">
                        {course.namePl}
                      </p>
                      <p className="text-xs text-[#665847] dark:text-[#A89B87]">
                        {course.nativeName}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#665847] dark:text-[#A89B87]">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Wkrótce</span>
                  </span>
                </div>
                <p className="mt-3 text-xs font-semibold text-[#665847] dark:text-[#A89B87]">
                  {course.cefrRange} · Niedostępny
                </p>
                <p className="mt-0.5 text-xs text-[#665847] dark:text-[#A89B87]">
                  {course.tagline}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
