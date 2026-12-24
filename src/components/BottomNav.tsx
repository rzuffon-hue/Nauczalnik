import React from 'react';
import { ThemeMode } from '../types/course';
import { playClickSound } from '../utils/soundEffects';

export type BottomNavActiveKey =
  | 'learn'
  | 'quests'
  | 'minigames'
  | 'practice'
  | 'vocab'
  | 'grammar'
  | 'profile';

interface BottomNavProps {
  activeItem: BottomNavActiveKey;
  hasClaimableQuests: boolean;
  theme?: ThemeMode;
  soundEnabled: boolean;
  onSelectTab: (tab: 'learn' | 'quests' | 'profile') => void;
  onOpenMiniGames: () => void;
  onOpenPracticeHub: () => void;
  onOpenVocabModal: () => void;
  onOpenGrammarGuide: () => void;
}

const INK = '#231B12';
const WINTER_INK = '#0F2740';

const LearnNavSvg: React.FC<{ frozen?: boolean }> = ({ frozen = false }) => {
  const ink = frozen ? WINTER_INK : INK;
  return (
    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px]" fill="none" aria-hidden="true">
      <ellipse cx="18" cy="31.2" rx="11.5" ry="2.2" fill={ink} fillOpacity="0.16" />
      <rect
        x="7"
        y="15.5"
        width="22"
        height="14.5"
        rx="3.2"
        fill={frozen ? '#EFF8FF' : '#FAF5EA'}
        stroke={ink}
        strokeWidth="2.1"
      />
      <rect x="8.1" y="26.2" width="19.8" height="2.8" rx="1" fill={frozen ? '#BAE6FD' : '#E8DCC4'} />
      <rect
        x="23"
        y="6.8"
        width="4.4"
        height="6.8"
        rx="1.2"
        fill={frozen ? '#64748B' : '#C2621A'}
        stroke={ink}
        strokeWidth="1.9"
      />
      <path
        d="M4.2 17.5L18 6.2L31.8 17.5C32.4 18 32 19 31.2 19H4.8C4 19 3.6 18 4.2 17.5Z"
        fill={frozen ? '#0284C7' : '#4DAE1C'}
        stroke={ink}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Roof highlight or crisp snow blanket in winter */}
      {frozen ? (
        <path
          d="M5.6 17.2C8.4 13.6 13.5 9.6 18 6.9C22.4 9.5 27.6 13.6 30.4 17.2C28.8 18.4 26.8 16.5 24.5 17.2C22.3 17.9 20.6 15.8 18 16.6C15.5 17.3 13.4 15.8 11.2 17.1C9.2 18.2 7.1 17.8 5.6 17.2Z"
          fill="#FFFFFF"
          fillOpacity="0.92"
        />
      ) : (
        <path d="M10.5 15L18 9L22.5 12.6" stroke="#BBF7D0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      <circle cx="18" cy="14.8" r="2.1" fill={frozen ? '#FEF08A' : '#FDE68A'} stroke={ink} strokeWidth="1.5" />
      <path
        d="M14.2 30V23.8C14.2 21.7 15.9 20 18 20C20.1 20 21.8 21.7 21.8 23.8V30H14.2Z"
        fill={frozen ? '#0369A1' : '#D97706'}
        stroke={ink}
        strokeWidth="1.9"
      />
      <circle cx="19.8" cy="25.8" r="0.9" fill="#FEF3C7" />
      <circle cx="6.2" cy="28.6" r="2.6" fill={frozen ? '#E0F2FE' : '#22C55E'} stroke={ink} strokeWidth="1.5" />
    </svg>
  );
};

const QuestsNavSvg: React.FC<{ frozen?: boolean }> = ({ frozen = false }) => {
  const ink = frozen ? WINTER_INK : INK;
  return (
    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px]" fill="none" aria-hidden="true">
      <ellipse cx="18" cy="31.2" rx="11" ry="2.2" fill={ink} fillOpacity="0.16" />
      <path
        d="M18 11.2C14.8 6.4 9.5 6.8 10.6 10.8C11.2 12.8 14.5 12.6 18 11.2Z"
        fill={frozen ? '#0EA5E9' : '#E11D48'}
        stroke={ink}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M18 11.2C21.2 6.4 26.5 6.8 25.4 10.8C24.8 12.8 21.5 12.6 18 11.2Z"
        fill={frozen ? '#7DD3FC' : '#FB7185'}
        stroke={ink}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect
        x="7"
        y="16.2"
        width="22"
        height="13.8"
        rx="3"
        fill={frozen ? '#BAE6FD' : '#F59E0B'}
        stroke={ink}
        strokeWidth="2.1"
      />
      <path
        d="M8.2 26.2H27.8V27.6C27.8 28.4 27.1 29 26.3 29H9.7C8.9 29 8.2 28.4 8.2 27.6V26.2Z"
        fill={frozen ? '#7DD3FC' : '#D97706'}
      />
      <rect
        x="15.5"
        y="16.2"
        width="5"
        height="13.8"
        fill={frozen ? '#0284C7' : '#E11D48'}
        stroke={ink}
        strokeWidth="1.8"
      />
      <rect
        x="5.2"
        y="11"
        width="25.6"
        height="6.2"
        rx="2.4"
        fill={frozen ? '#E0F2FE' : '#FCD34D'}
        stroke={ink}
        strokeWidth="2.1"
      />
      <rect
        x="15.5"
        y="11"
        width="5"
        height="6.2"
        fill={frozen ? '#0284C7' : '#E11D48'}
        stroke={ink}
        strokeWidth="1.8"
      />
      <path d="M8.4 13.5H13.4" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      {frozen && (
        <path d="M22.2 13.4H27.8" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      )}
      <circle cx="18" cy="11.2" r="2.3" fill={frozen ? '#0369A1' : '#BE123C'} stroke={ink} strokeWidth="1.7" />
      <path
        d="M29.8 5.2L30.5 7.1L32.4 7.8L30.5 8.5L29.8 10.4L29.1 8.5L27.2 7.8L29.1 7.1L29.8 5.2Z"
        fill={frozen ? '#38BDF8' : '#FBBF24'}
      />
    </svg>
  );
};

const MiniGamesNavSvg: React.FC<{ frozen?: boolean }> = ({ frozen = false }) => {
  const ink = frozen ? WINTER_INK : INK;
  return (
    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px]" fill="none" aria-hidden="true">
      <ellipse cx="18" cy="30.6" rx="12.5" ry="2.2" fill={ink} fillOpacity="0.16" />
      <path d="M18 11.5V8.5C18 7.4 18.9 6.5 20 6.5H21.2" stroke={ink} strokeWidth="2" strokeLinecap="round" />
      <circle cx="22.8" cy="6.5" r="1.6" fill={frozen ? '#7DD3FC' : '#FBBF24'} stroke={ink} strokeWidth="1.2" />
      <path
        d="M11 11.8H25C29.4 11.8 32.8 15.6 32.2 20.3L31.4 25.4C30.9 28.4 27.9 29.8 25.6 28L23 25.5C22.2 24.8 21.1 24.4 20 24.4H16C14.9 24.4 13.8 24.8 13 25.5L10.4 28C8.1 29.8 5.1 28.4 4.6 25.4L3.8 20.3C3.2 15.6 6.6 11.8 11 11.8Z"
        fill={frozen ? '#3B82F6' : '#7C3AED'}
        stroke={ink}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 14.3H26.4"
        stroke={frozen ? '#FFFFFF' : '#DDD6FE'}
        strokeWidth={frozen ? '2.4' : '1.9'}
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M10.4 16.5H12.4V18.5H14.4V20.5H12.4V22.5H10.4V20.5H8.4V18.5H10.4V16.5Z"
        fill={frozen ? '#E0F2FE' : '#FDE68A'}
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="24.2" cy="17.2" r="1.9" fill="#38BDF8" stroke={ink} strokeWidth="1.4" />
      <circle cx="27.2" cy="20.2" r="1.9" fill={frozen ? '#A5F3FC' : '#FB7185'} stroke={ink} strokeWidth="1.4" />
      <circle cx="21.4" cy="20.2" r="1.9" fill="#E0F2FE" stroke={ink} strokeWidth="1.4" />
      <circle cx="24.2" cy="22.8" r="1.6" fill={frozen ? '#FFFFFF' : '#FACC15'} stroke={ink} strokeWidth="1.3" />
    </svg>
  );
};

const PracticeNavSvg: React.FC<{ frozen?: boolean }> = ({ frozen = false }) => {
  const ink = frozen ? WINTER_INK : INK;
  return (
    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px]" fill="none" aria-hidden="true">
      <ellipse cx="18" cy="30.6" rx="12" ry="2.2" fill={ink} fillOpacity="0.16" />
      <g transform="rotate(-24 18 18)">
        <rect
          x="7"
          y="15.7"
          width="22"
          height="4.6"
          rx="2.3"
          fill={frozen ? '#E0F2FE' : '#CBD5E1'}
          stroke={ink}
          strokeWidth="1.9"
        />
        <path d="M12.5 17.3H23.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        <rect
          x="3.5"
          y="11.2"
          width="4.4"
          height="13.6"
          rx="2.1"
          fill={frozen ? '#0369A1' : '#BE123C'}
          stroke={ink}
          strokeWidth="1.9"
        />
        <rect
          x="7.4"
          y="8.8"
          width="5.2"
          height="18.4"
          rx="2.3"
          fill={frozen ? '#38BDF8' : '#F43F5E'}
          stroke={ink}
          strokeWidth="2"
        />
        <path d="M9.1 11.4V19" stroke={frozen ? '#FFFFFF' : '#FECDD3'} strokeWidth="1.5" strokeLinecap="round" />
        <rect
          x="23.4"
          y="8.8"
          width="5.2"
          height="18.4"
          rx="2.3"
          fill={frozen ? '#38BDF8' : '#F43F5E'}
          stroke={ink}
          strokeWidth="2"
        />
        <rect
          x="28.1"
          y="11.2"
          width="4.4"
          height="13.6"
          rx="2.1"
          fill={frozen ? '#0369A1' : '#BE123C'}
          stroke={ink}
          strokeWidth="1.9"
        />
        <path d="M25.1 11.4V19" stroke={frozen ? '#FFFFFF' : '#FECDD3'} strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <path
        d="M28.5 5.4L29.2 7.2L31 7.9L29.2 8.6L28.5 10.4L27.8 8.6L26 7.9L27.8 7.2L28.5 5.4Z"
        fill={frozen ? '#7DD3FC' : '#F59E0B'}
      />
    </svg>
  );
};

const VocabNavSvg: React.FC<{ frozen?: boolean }> = ({ frozen = false }) => {
  const ink = frozen ? WINTER_INK : INK;
  return (
    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px]" fill="none" aria-hidden="true">
      <ellipse cx="18" cy="31.2" rx="11.5" ry="2.1" fill={ink} fillOpacity="0.16" />
      <g transform="rotate(-10 15 19)">
        <rect x="7" y="7.8" width="18" height="22" rx="3.2" fill={frozen ? '#0369A1' : '#0284C7'} stroke={ink} strokeWidth="2" />
      </g>
      <g transform="rotate(6 20 19)">
        <rect x="10.8" y="7.2" width="18" height="22" rx="3.2" fill={frozen ? '#7DD3FC' : '#38BDF8'} stroke={ink} strokeWidth="2" />
      </g>
      <rect x="9.5" y="9.5" width="18" height="20.5" rx="3.2" fill={frozen ? '#F0F9FF' : '#FAF5EA'} stroke={ink} strokeWidth="2.1" />
      <path d="M10.6 13.8V12.6C10.6 11.5 11.5 10.6 12.6 10.6H24.4C25.5 10.6 26.4 11.5 26.4 12.6V13.8H10.6Z" fill={frozen ? '#38BDF8' : '#0EA5E9'} />
      <path d="M21 9.5H25V16L23 14.5L21 16V9.5Z" fill={frozen ? '#0284C7' : '#F59E0B'} stroke={ink} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M13 18.8H22" stroke="#0369A1" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M13 22.8H24" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13 26.2H19.5" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};

const GrammarNavSvg: React.FC<{ frozen?: boolean }> = ({ frozen = false }) => {
  const ink = frozen ? WINTER_INK : INK;
  return (
    <svg viewBox="0 0 36 36" className="w-[30px] h-[30px]" fill="none" aria-hidden="true">
      <ellipse cx="18" cy="31.2" rx="12" ry="2.2" fill={ink} fillOpacity="0.16" />
      <rect
        x="4.5"
        y="8.8"
        width="27"
        height="20.4"
        rx="3.2"
        fill={frozen ? '#0284C7' : '#C2621A'}
        stroke={ink}
        strokeWidth="2.1"
      />
      <path
        d="M7 10.6C7 10 7.5 9.5 8.1 9.5H15.2C16.8 9.5 18 10.6 18 12.2V26.8C18 25.8 16.9 25 15.6 25H8.1C7.5 25 7 24.5 7 23.9V10.6Z"
        fill={frozen ? '#F0F9FF' : '#FAF5EA'}
        stroke={ink}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M29 10.6C29 10 28.5 9.5 27.9 9.5H20.8C19.2 9.5 18 10.6 18 12.2V26.8C18 25.8 19.1 25 20.4 25H27.9C28.5 25 29 24.5 29 23.9V10.6Z"
        fill={frozen ? '#FFFFFF' : '#FFFBEB'}
        stroke={ink}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9.8 14H15.2" stroke={frozen ? '#0369A1' : '#9A3412'} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M9.8 17.5H15.2" stroke={frozen ? '#93C5FD' : '#C8B594'} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.8 20.8H14" stroke={frozen ? '#93C5FD' : '#C8B594'} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20.8 14H26.2" stroke={frozen ? '#0284C7' : '#15803D'} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M20.8 17.5H26.2" stroke={frozen ? '#93C5FD' : '#C8B594'} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20.8 20.8H25" stroke={frozen ? '#93C5FD' : '#C8B594'} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M21.2 24.2H24.6V31L22.9 29.4L21.2 31V24.2Z" fill={frozen ? '#0EA5E9' : '#E11D48'} stroke={ink} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({
  activeItem,
  hasClaimableQuests,
  theme = 'winter',
  soundEnabled,
  onSelectTab,
  onOpenMiniGames,
  onOpenPracticeHub,
  onOpenVocabModal,
  onOpenGrammarGuide,
}) => {
  const isWinter = theme === 'winter';
  const isDuo = theme === 'duo';
  const isDark = theme === 'dark';

  const barSurfaceClass = isWinter
    ? 'border-t-2 border-[#7DD3FC] bg-gradient-to-b from-[#EFF8FF]/94 via-[#DCF0FD]/96 to-[#CBE7FA]/98 backdrop-blur-xl shadow-[inset_0_2px_0_rgba(255,255,255,0.95),0_-10px_28px_-10px_rgba(3,105,161,0.3)]'
    : isDuo
    ? 'border-t-2 border-[#E5E5E5] bg-white/98 backdrop-blur-md shadow-[0_-6px_20px_-10px_rgba(0,0,0,0.12)]'
    : isDark
    ? 'border-t-2 border-[#382D22] bg-[#16120E]/98 backdrop-blur-md shadow-[inset_0_1px_0_rgba(245,158,11,0.12),0_-8px_24px_-8px_rgba(0,0,0,0.55)]'
    : 'border-t-2 border-[#D8C9AF] bg-[#FAF5EA]/98 backdrop-blur-md shadow-[0_-8px_24px_-10px_rgba(35,27,18,0.18)]';

  const inactiveLabelClass = isWinter
    ? 'text-[#2B4B69]'
    : isDuo
    ? 'text-[#6B7280]'
    : isDark
    ? 'text-[#B8A58C]'
    : 'text-[#66533D]';

  const inactiveHoverClass = isWinter
    ? 'hover:bg-white/60'
    : isDuo
    ? 'hover:bg-[#F3F4F6]'
    : isDark
    ? 'hover:bg-[#241E18]'
    : 'hover:bg-[#EFE4D0]/75';

  const items: Array<{
    key: BottomNavActiveKey;
    label: string;
    tourId?: string;
    testId?: string;
    onClick: () => void;
    icon: React.ReactNode;
    activeTile: string;
    activeText: string;
    badge?: boolean;
  }> = [
    {
      key: 'learn',
      label: 'Nauka',
      onClick: () => onSelectTab('learn'),
      icon: <LearnNavSvg frozen={isWinter} />,
      activeTile: isWinter
        ? 'bg-gradient-to-b from-white to-[#CDEAFE] border-[#38BDF8] border-b-[#0284C7] shadow-[0_3px_10px_-2px_rgba(2,132,199,0.35)]'
        : isDuo
        ? 'bg-[#D7FFB8] border-[#58CC02] border-b-[#46A302]'
        : isDark
        ? 'bg-[#172D12] border-[#4ADE80]/60 border-b-[#16A34A]'
        : 'bg-[#E7F5DC] border-[#16A34A]/65 border-b-[#15803D]',
      activeText: isWinter
        ? 'text-[#0369A1]'
        : isDuo
        ? 'text-[#46A302]'
        : isDark
        ? 'text-[#4ADE80]'
        : 'text-[#15803D]',
    },
    {
      key: 'quests',
      label: 'Misje',
      tourId: 'nav-quests',
      onClick: () => onSelectTab('quests'),
      icon: <QuestsNavSvg frozen={isWinter} />,
      activeTile: isWinter
        ? 'bg-gradient-to-b from-white to-[#CDEAFE] border-[#38BDF8] border-b-[#0284C7] shadow-[0_3px_10px_-2px_rgba(2,132,199,0.35)]'
        : isDuo
        ? 'bg-[#FFF5D6] border-[#FFC800] border-b-[#E5A400]'
        : isDark
        ? 'bg-[#33220B] border-[#FBBF24]/60 border-b-[#D97706]'
        : 'bg-[#FEF3C7] border-[#F59E0B]/75 border-b-[#D97706]',
      activeText: isWinter
        ? 'text-[#0369A1]'
        : isDuo
        ? 'text-[#D97706]'
        : isDark
        ? 'text-[#FBBF24]'
        : 'text-[#B45309]',
      badge: hasClaimableQuests,
    },
    {
      key: 'minigames',
      label: 'Mini-gry',
      testId: 'bottom-minigames-btn',
      onClick: onOpenMiniGames,
      icon: <MiniGamesNavSvg frozen={isWinter} />,
      activeTile: isWinter
        ? 'bg-gradient-to-b from-white to-[#CDEAFE] border-[#38BDF8] border-b-[#0284C7] shadow-[0_3px_10px_-2px_rgba(2,132,199,0.35)]'
        : isDuo
        ? 'bg-[#F3E8FF] border-[#CE82FF] border-b-[#A560E8]'
        : isDark
        ? 'bg-[#2B163D] border-[#C084FC]/60 border-b-[#7C3AED]'
        : 'bg-[#F3E8FF] border-[#8B5CF6]/70 border-b-[#6D28D9]',
      activeText: isWinter
        ? 'text-[#0369A1]'
        : isDuo
        ? 'text-[#9333EA]'
        : isDark
        ? 'text-[#C084FC]'
        : 'text-[#6D28D9]',
    },
    {
      key: 'practice',
      label: 'Ćwiczenia',
      tourId: 'action-practice',
      onClick: onOpenPracticeHub,
      icon: <PracticeNavSvg frozen={isWinter} />,
      activeTile: isWinter
        ? 'bg-gradient-to-b from-white to-[#CDEAFE] border-[#38BDF8] border-b-[#0284C7] shadow-[0_3px_10px_-2px_rgba(2,132,199,0.35)]'
        : isDuo
        ? 'bg-[#FFE5E5] border-[#FF4B4B] border-b-[#EA2B2B]'
        : isDark
        ? 'bg-[#38141D] border-[#FB7185]/60 border-b-[#E11D48]'
        : 'bg-[#FFE4E6] border-[#F43F5E]/65 border-b-[#BE123C]',
      activeText: isWinter
        ? 'text-[#0369A1]'
        : isDuo
        ? 'text-[#DC2626]'
        : isDark
        ? 'text-[#FB7185]'
        : 'text-[#BE123C]',
    },
    {
      key: 'vocab',
      label: 'Słownik',
      tourId: 'action-vocab',
      onClick: onOpenVocabModal,
      icon: <VocabNavSvg frozen={isWinter} />,
      activeTile: isWinter
        ? 'bg-gradient-to-b from-white to-[#CDEAFE] border-[#38BDF8] border-b-[#0284C7] shadow-[0_3px_10px_-2px_rgba(2,132,199,0.35)]'
        : isDuo
        ? 'bg-[#DDF4FF] border-[#1CB0F6] border-b-[#1899D6]'
        : isDark
        ? 'bg-[#0C293D] border-[#38BDF8]/60 border-b-[#0284C7]'
        : 'bg-[#E0F2FE] border-[#0EA5E9]/70 border-b-[#0369A1]',
      activeText: isWinter
        ? 'text-[#0369A1]'
        : isDuo
        ? 'text-[#0284C7]'
        : isDark
        ? 'text-[#38BDF8]'
        : 'text-[#0369A1]',
    },
    {
      key: 'grammar',
      label: 'Gramatyka',
      tourId: 'action-grammar',
      onClick: onOpenGrammarGuide,
      icon: <GrammarNavSvg frozen={isWinter} />,
      activeTile: isWinter
        ? 'bg-gradient-to-b from-white to-[#CDEAFE] border-[#38BDF8] border-b-[#0284C7] shadow-[0_3px_10px_-2px_rgba(2,132,199,0.35)]'
        : isDuo
        ? 'bg-[#FFF0DC] border-[#FF9600] border-b-[#D97706]'
        : isDark
        ? 'bg-[#331D0D] border-[#FBBF24]/60 border-b-[#C2410C]'
        : 'bg-[#FFEDD5] border-[#EA580C]/65 border-b-[#C2410C]',
      activeText: isWinter
        ? 'text-[#0369A1]'
        : isDuo
        ? 'text-[#C2410C]'
        : isDark
        ? 'text-[#FBBF24]'
        : 'text-[#9A3412]',
    },
  ];

  return (
    <div
      data-testid="bottom-nav"
      data-theme-skin={theme}
      className={`lg:hidden fixed bottom-0 inset-x-0 z-30 rounded-t-3xl pb-[env(safe-area-inset-bottom)] ${barSurfaceClass}`}
    >
      {/* Frozen snowdrift rim, hanging icicles & frost crystals strictly in Winter mode */}
      {isWinter && (
        <>
          <svg
            viewBox="0 0 390 28"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[9px] inset-x-3 w-[calc(100%-1.5rem)] h-[28px] z-0 drop-shadow-[0_2px_3px_rgba(2,132,199,0.28)]"
          >
            <defs>
              <linearGradient id="nav-icicle-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                <stop offset="45%" stopColor="#BAE6FD" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.88" />
              </linearGradient>
              <linearGradient id="nav-snow-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#E0F2FE" />
              </linearGradient>
            </defs>

            {/* Translucent hanging icicles descending clearly below the top rim */}
            <path d="M26 10 L32 10 L29 22 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M58 10 L63 10 L60.5 18 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M98 10 L106 10 L102 25.5 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M138 10 L143 10 L140.5 19 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M170 10 L177 10 L173.5 23.5 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M214 10 L219 10 L216.5 17.5 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M244 10 L252 10 L248 26 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M290 10 L295 10 L292.5 18.5 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M318 10 L325 10 L321.5 23 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />
            <path d="M356 10 L362 10 L359 20 Z" fill="url(#nav-icicle-grad)" stroke="#7DD3FC" strokeWidth="0.6" strokeLinejoin="round" />

            {/* White specular shine lines on larger icicles */}
            <path d="M28.2 11.5 L28.9 18" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.9" />
            <path d="M101 11.5 L101.9 21.5" stroke="#FFFFFF" strokeWidth="0.9" strokeLinecap="round" opacity="0.9" />
            <path d="M172.6 11.5 L173.3 19.5" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.9" />
            <path d="M247 11.5 L247.9 21.5" stroke="#FFFFFF" strokeWidth="0.9" strokeLinecap="round" opacity="0.9" />
            <path d="M320.6 11.5 L321.3 19" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" opacity="0.9" />

            {/* Plush scalloped snowdrift cap resting along the top rim */}
            <path
              d="M0 10 C12 2, 28 2, 42 8 C54 1, 76 1, 90 8 C108 1, 130 2, 146 8 C164 0, 190 1, 206 8 C222 2, 246 1, 264 8 C282 1, 306 2, 324 8 C340 2, 366 2, 390 10 C376 12, 362 11, 348 12.5 C330 14, 312 11, 294 12.5 C276 14, 256 10.5, 238 12.5 C218 14, 198 11, 178 12.5 C158 14, 138 11, 118 12.5 C98 14, 78 11, 58 12.5 C38 14, 18 11.5, 0 10 Z"
              fill="url(#nav-snow-grad)"
              stroke="#7DD3FC"
              strokeWidth="0.85"
              strokeLinejoin="round"
            />
          </svg>
          {/* Subtle corner frost crystals inside the glass shelf */}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute left-1.5 bottom-1.5 w-6 h-6 text-[#38BDF8]/30 z-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-3 w-4 h-4 text-[#0284C7]/25 z-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" />
          </svg>
        </>
      )}

      <nav
        aria-label="Nawigacja dolna"
        className="relative z-10 max-w-lg mx-auto h-[78px] px-1.5 grid grid-cols-6 items-center gap-0.5"
      >
        {items.map((item) => {
          const isActive = activeItem === item.key;
          return (
            <button
              key={item.key}
              type="button"
              data-tour-id={item.tourId}
              data-testid={item.testId}
              onClick={() => {
                playClickSound(soundEnabled);
                item.onClick();
              }}
              aria-current={isActive ? 'page' : undefined}
              className="group relative min-h-[66px] flex flex-col items-center justify-center gap-1 rounded-2xl px-0.5 cursor-pointer transition-transform active:scale-95"
            >
              <span
                className={`relative w-[46px] h-[42px] rounded-2xl flex items-center justify-center transition-all duration-200 ${
                  isActive
                    ? `border-2 border-b-[4px] -translate-y-0.5 shadow-sm ${item.activeTile}`
                    : `border-2 border-transparent ${inactiveHoverClass}`
                }`}
              >
                <span
                  className={`inline-flex transition-transform duration-200 ${
                    isActive
                      ? 'animate-nav-icon-pop scale-[1.06]'
                      : 'scale-[0.94] opacity-90 group-hover:scale-100 group-hover:opacity-100'
                  }`}
                >
                  {item.icon}
                </span>
                {item.badge && (
                  <span
                    className="absolute -top-1 -right-1 flex h-2.5 w-2.5"
                    aria-label="Dostępna nagroda"
                  >
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E11D48] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#E11D48] border-2 border-white dark:border-[#16120E]" />
                  </span>
                )}
              </span>
              <span
                className={`text-[10px] font-black tracking-[-0.015em] leading-none whitespace-nowrap transition-colors ${
                  isActive ? item.activeText : inactiveLabelClass
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
