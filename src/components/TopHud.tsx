import React from 'react';
import {
  ChevronDown,
  Flame,
  Heart,
  HelpCircle,
  Moon,
  Snowflake,
  Sparkles,
  Star,
  Sun,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AvatarTone,
  CourseLanguageId,
  ThemeMode,
  UserProfile,
} from '../types/course';
import { COURSES_CATALOG } from '../data/coursesCatalog';
import { formatCourseScorePl } from '../utils/courseLogic';
import { playClickSound } from '../utils/soundEffects';
import { CourseFlagBadge } from './CourseFlagBadge';

interface TopHudProps {
  profile: UserProfile;
  activeTab: 'learn' | 'quests' | 'profile';
  courseScore: number;
  streak: number;
  xp: number;
  hearts: number;
  maxHearts: number;
  theme: ThemeMode;
  soundEnabled: boolean;
  onSelectTab: (tab: 'learn' | 'quests' | 'profile') => void;
  onOpenCourseModal: () => void;
  onOpenHeartsModal: () => void;
  onOpenTutorial: () => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
}

const AVATAR_CHIP_BG: Record<AvatarTone, string> = {
  emerald: 'bg-[#15803D] text-[#FAF5EA]',
  sky: 'bg-[#0284C7] text-white',
  amber: 'bg-[#C2621A] text-[#FAF5EA]',
  violet: 'bg-[#7C3AED] text-white',
  rose: 'bg-[#BE123C] text-white',
};

export const TopHud: React.FC<TopHudProps> = ({
  profile,
  activeTab,
  courseScore,
  streak,
  xp,
  hearts,
  maxHearts,
  theme,
  soundEnabled,
  onSelectTab,
  onOpenCourseModal,
  onOpenHeartsModal,
  onOpenTutorial,
  onToggleTheme,
  onToggleSound,
}) => {
  const activeCourse =
    COURSES_CATALOG.find((c) => c.id === (profile.activeCourseId as CourseLanguageId)) ??
    COURSES_CATALOG[0];

  const formattedScore = formatCourseScorePl(courseScore);

  return (
    <header className="sticky top-0 z-30 w-full max-w-full overflow-x-clip border-b border-[#D8C9AF]/85 dark:border-[#2F271E] bg-[#FAF5EA]/95 dark:bg-[#14110E]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6">
        <div className="h-[60px] sm:h-[66px] flex items-center justify-between gap-1.5 sm:gap-4">
          {/* Left Zone: Avatar + Flag/Score + Brand */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onSelectTab(activeTab === 'profile' ? 'learn' : 'profile');
              }}
              aria-label={
                activeTab === 'profile'
                  ? 'Wróć do ścieżki nauki'
                  : `Otwórz profil użytkownika ${profile.displayName}`
              }
              aria-pressed={activeTab === 'profile'}
              className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-transform active:scale-95 cursor-pointer shrink-0 shadow-xs ${
                activeTab === 'profile'
                  ? 'border-[#0284C7] ring-2 ring-[#0284C7]/30'
                  : 'border-[#D8C9AF] dark:border-[#3A3024]'
              } ${AVATAR_CHIP_BG[profile.avatarTone]}`}
            >
              <span className="text-sm sm:text-base font-black">
                {profile.displayName.charAt(0).toUpperCase() || (
                  <User className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
            </button>

            <button
              type="button"
              data-tour-id="hud-course"
              onClick={() => {
                playClickSound(soundEnabled);
                onOpenCourseModal();
              }}
              aria-label={`Wybierz kurs językowy. Aktualny: ${activeCourse.namePl}, wynik ${formattedScore}`}
              title="Wybierz kurs językowy"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 py-1.5 min-h-[40px] rounded-xl hover:bg-[#EFE4D0] dark:hover:bg-[#221C16] text-xs sm:text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <CourseFlagBadge courseId={activeCourse.id} className="w-5 h-3.5 sm:w-6 sm:h-4 rounded-[3px]" />
              <span className="tabular-nums">{formattedScore}</span>
              <ChevronDown className="w-3 h-3 text-[#7D684E] dark:text-[#B8A58C]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound(soundEnabled);
                onSelectTab('learn');
              }}
              aria-label="Nauczalnik — strona główna kursu"
              className="hidden md:inline-flex items-center shrink-0 cursor-pointer group ml-1"
            >
              <span className="font-display text-lg font-black tracking-[0.06em] whitespace-nowrap uppercase text-[#15803D] dark:text-[#4ADE80] group-hover:opacity-85 transition-opacity">
                Nauczalnik
              </span>
            </button>
          </div>

          {/* Right Zone: Grouped Metric Capsule + Clean Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
            <div
              data-tour-id="hud-stats"
              className="flex items-center gap-2.5 sm:gap-4 rounded-2xl bg-[#EFE4D0]/65 dark:bg-[#1F1914]/90 duo:bg-[#F7F7F7] winter:bg-[#E2F1FC]/90 border border-[#D8C9AF]/80 dark:border-[#362C22] duo:border-[#E5E5E5] winter:border-[#B4D5EC] px-2.5 sm:px-3.5 h-10 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:shadow-none duo:shadow-none"
            >
              <div
                className={`flex items-center gap-1 text-xs sm:text-sm font-black tabular-nums whitespace-nowrap ${
                  streak > 0
                    ? 'text-[#D97706] dark:text-[#FBBF24]'
                    : 'text-[#8E7554] dark:text-[#786550]'
                }`}
                title="Seria dni nauki z rzędu"
                aria-label={`Seria: ${streak} dni`}
              >
                <Flame
                  className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${
                    streak > 0
                      ? 'fill-[#F59E0B] text-[#D97706] dark:fill-[#FBBF24] dark:text-[#FBBF24]'
                      : 'fill-[#C8B594]/40 text-[#8E7554] dark:text-[#786550]'
                  }`}
                  aria-hidden="true"
                />
                <span>{streak}</span>
              </div>

              <div
                className="flex items-center gap-1 text-xs sm:text-sm font-black text-[#0284C7] dark:text-[#38BDF8] tabular-nums whitespace-nowrap"
                title="Łączne punkty XP"
                aria-label={`Punkty XP: ${xp}`}
              >
                <Star
                  className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 fill-[#0284C7] text-[#0284C7] dark:fill-[#38BDF8] dark:text-[#38BDF8]"
                  aria-hidden="true"
                />
                <span>{xp}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onOpenHeartsModal();
                }}
                title="Zarządzaj sercami (życiami)"
                aria-label={`Serca: ${hearts} z ${maxHearts}. Kliknij, aby zobaczyć szczegóły żyć`}
                className="flex items-center gap-1 text-xs sm:text-sm font-black tabular-nums whitespace-nowrap rounded-lg px-1 -mx-1 py-1 text-[#E11D48] dark:text-[#FB7185] hover:bg-[#E11D48]/10 transition-colors cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 ${
                    hearts > 0 ? 'fill-[#E11D48] text-[#E11D48] dark:fill-[#FB7185] dark:text-[#FB7185]' : 'text-[#E11D48]/50'
                  }`}
                  aria-hidden="true"
                />
                <span>{hearts}</span>
              </button>
            </div>

            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onOpenTutorial();
                }}
                aria-label="Samouczek z pandą"
                title="Samouczek z pandą"
                className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-xl hover:bg-[#EFE4D0] dark:hover:bg-[#221C16] text-[#9E491B] dark:text-[#F59E0B] cursor-pointer transition-colors"
              >
                <HelpCircle className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickSound(!soundEnabled);
                  onToggleSound();
                }}
                aria-label={soundEnabled ? 'Wycisz efekty dźwiękowe' : 'Włącz efekty dźwiękowe'}
                aria-pressed={soundEnabled}
                title={soundEnabled ? 'Efekty dźwiękowe włączone' : 'Efekty dźwiękowe wyciszone'}
                className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl hover:bg-[#EFE4D0] dark:hover:bg-[#221C16] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer transition-colors"
              >
                {soundEnabled ? (
                  <Volume2 className="w-[18px] h-[18px] text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-[18px] h-[18px] text-[#8E7554]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  onToggleTheme();
                }}
                aria-label={
                  theme === 'light'
                    ? 'Styl: Diuna jasna. Przełącz na styl Diuna ciemna'
                    : theme === 'dark'
                      ? 'Styl: Diuna ciemna. Przełącz na styl Duo'
                      : theme === 'duo'
                        ? 'Styl: Duo. Przełącz na styl Zima'
                        : 'Styl: Zima. Przełącz na styl Diuna jasna'
                }
                title={
                  theme === 'light'
                    ? 'Diuna jasna → Diuna ciemna'
                    : theme === 'dark'
                      ? 'Diuna ciemna → Styl Duo'
                      : theme === 'duo'
                        ? 'Styl Duo → Zima'
                        : 'Zima → Diuna jasna'
                }
                className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl hover:bg-[#EFE4D0] dark:hover:bg-[#221C16] text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer transition-colors"
              >
                {theme === 'light' ? (
                  <Moon className="w-[18px] h-[18px] text-[#5C4934]" aria-hidden="true" />
                ) : theme === 'dark' ? (
                  <Sparkles className="w-[18px] h-[18px] text-[#58CC02]" aria-hidden="true" />
                ) : theme === 'duo' ? (
                  <Snowflake className="w-[18px] h-[18px] text-[#0284C7]" aria-hidden="true" />
                ) : (
                  <Sun className="w-[18px] h-[18px] text-[#FF9600]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
