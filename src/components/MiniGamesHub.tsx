import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ChevronRight,
  Gamepad2,
  Grid,
  Grid3X3,
  Hash,
  Layers,
  Snowflake,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { CourseLanguageId, CourseModule, UserProgress } from '../types/course';
import { getCourseLanguageCopy, getIceBridgeLevels } from '../data/courseRegistry';
import { ARTICLES_LEVELS } from '../utils/articlesGameLogic';
import { BLITZ_LEVELS } from '../utils/blitzPairsLogic';
import { CROSSWORD_LEVELS } from '../utils/crosswordLogic';
import { WORD_SEARCH_LEVELS } from '../utils/wordSearchLogic';
import { WORDLE_LEVELS } from '../utils/wordleLogic';
import { buildWordtrisFreeLevels, buildWordtrisTargetLevels } from '../utils/wordtrisLogic';
import { playClickSound } from '../utils/soundEffects';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { ArticlesSortGame } from './ArticlesSortGame';
import { BlitzPairsGame } from './BlitzPairsGame';
import { CrosswordGame } from './CrosswordGame';
import { IceBridgeGame } from './IceBridgeGame';
import { ItalianWordleGame } from './ItalianWordleGame';
import { WordSearchGame } from './WordSearchGame';
import { WordtrisFreeGame } from './WordtrisFreeGame';
import { WordtrisTargetGame } from './WordtrisTargetGame';

export type MiniGameId =
  | 'wordsearch'
  | 'crossword'
  | 'wordle'
  | 'blitz'
  | 'articles'
  | 'icebridge'
  | 'wordtris-target'
  | 'wordtris-free';

function pluralPoziomy(count: number): string {
  if (count === 1) return 'poziom';
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return 'poziomy';
  }
  return 'poziomów';
}

/* Item 16: Crisp miniature SVG board previews for each mini-game on the shelf */
const MiniGameThumb: React.FC<{ gameId: MiniGameId }> = ({ gameId }) => {
  switch (gameId) {
    case 'wordsearch':
      return (
        <svg viewBox="0 0 64 50" className="w-16 h-[50px] shrink-0 rounded-xl shadow-xs" aria-hidden="true">
          <rect width="64" height="50" rx="10" fill="#FFF7ED" stroke="#D97706" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const hl = (r === 1 && c <= 2) || (r === 2 && c === 2);
              return (
                <rect
                  key={`${r}-${c}`}
                  x={9 + c * 12}
                  y={6 + r * 10}
                  width="9.5"
                  height="8"
                  rx="2.2"
                  fill={hl ? '#C2621A' : '#F3E3CD'}
                />
              );
            })
          )}
          <line x1="12" y1="20" x2="40" y2="20" stroke="#FEF3C7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'crossword':
      return (
        <svg viewBox="0 0 64 50" className="w-16 h-[50px] shrink-0 rounded-xl shadow-xs" aria-hidden="true">
          <rect width="64" height="50" rx="10" fill="#F0F9FF" stroke="#0284C7" strokeWidth="1.5" />
          <rect x="8" y="8" width="11" height="10" rx="2" fill="#0284C7" />
          <rect x="20" y="8" width="11" height="10" rx="2" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1" />
          <rect x="32" y="8" width="11" height="10" rx="2" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1" />
          <rect x="44" y="8" width="11" height="10" rx="2" fill="#0284C7" />
          <rect x="20" y="20" width="11" height="10" rx="2" fill="#38BDF8" />
          <rect x="20" y="32" width="11" height="10" rx="2" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1" />
          <rect x="32" y="32" width="11" height="10" rx="2" fill="#FFFFFF" stroke="#7DD3FC" strokeWidth="1" />
          <rect x="44" y="32" width="11" height="10" rx="2" fill="#0284C7" />
        </svg>
      );
    case 'wordle':
      return (
        <svg viewBox="0 0 64 50" className="w-16 h-[50px] shrink-0 rounded-xl shadow-xs" aria-hidden="true">
          <rect width="64" height="50" rx="10" fill="#F0FDF4" stroke="#15803D" strokeWidth="1.5" />
          {['#E2E8F0', '#F59E0B', '#E2E8F0', '#15803D', '#E2E8F0'].map((col, i) => (
            <rect key={`r1-${i}`} x={6 + i * 10.6} y="8" width="9" height="10" rx="2" fill={col} />
          ))}
          {['#15803D', '#F59E0B', '#15803D', '#15803D', '#E2E8F0'].map((col, i) => (
            <rect key={`r2-${i}`} x={6 + i * 10.6} y="20" width="9" height="10" rx="2" fill={col} />
          ))}
          {['#15803D', '#15803D', '#15803D', '#15803D', '#15803D'].map((col, i) => (
            <rect key={`r3-${i}`} x={6 + i * 10.6} y="32" width="9" height="10" rx="2" fill={col} />
          ))}
        </svg>
      );
    case 'blitz':
      return (
        <svg viewBox="0 0 64 50" className="w-16 h-[50px] shrink-0 rounded-xl shadow-xs" aria-hidden="true">
          <rect width="64" height="50" rx="10" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.5" />
          <rect x="7" y="9" width="21" height="13" rx="3.5" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
          <rect x="36" y="9" width="21" height="13" rx="3.5" fill="#FDE68A" stroke="#D97706" strokeWidth="1" />
          <rect x="7" y="28" width="21" height="13" rx="3.5" fill="#FFFFFF" stroke="#E2B96F" strokeWidth="1" />
          <rect x="36" y="28" width="21" height="13" rx="3.5" fill="#FFFFFF" stroke="#E2B96F" strokeWidth="1" />
          <path d="M35 16L29 26H33L29 35L38 23H33.5L35 16Z" fill="#D97706" />
        </svg>
      );
    case 'articles':
      return (
        <svg viewBox="0 0 64 50" className="w-16 h-[50px] shrink-0 rounded-xl shadow-xs" aria-hidden="true">
          <rect width="64" height="50" rx="10" fill="#FAF5FF" stroke="#7C3AED" strokeWidth="1.5" />
          <rect x="7" y="10" width="23" height="13" rx="6.5" fill="#7C3AED" />
          <text x="18.5" y="19.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">il</text>
          <rect x="34" y="10" width="23" height="13" rx="6.5" fill="#C084FC" />
          <text x="45.5" y="19.5" textAnchor="middle" fill="#2E1065" fontSize="9" fontWeight="900">la</text>
          <rect x="7" y="27" width="23" height="13" rx="6.5" fill="#DDD6FE" />
          <text x="18.5" y="36.5" textAnchor="middle" fill="#4C1D95" fontSize="9" fontWeight="900">lo</text>
          <rect x="34" y="27" width="23" height="13" rx="6.5" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="0.9" />
          <text x="45.5" y="36.5" textAnchor="middle" fill="#5B21B6" fontSize="9" fontWeight="900">l’</text>
        </svg>
      );
    case 'icebridge':
      return (
        <svg viewBox="0 0 64 50" className="w-16 h-[50px] shrink-0 rounded-xl shadow-xs" aria-hidden="true">
          <rect width="64" height="50" rx="10" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.5" />
          <path d="M0 32 Q16 26 32 32 T64 32 V50 H0 Z" fill="#0284C7" />
          <rect x="5" y="23" width="12" height="5" rx="1.5" fill="#D97706" />
          <rect x="20" y="23" width="12" height="5" rx="1.5" fill="#F59E0B" />
          <rect x="35" y="23" width="12" height="5" rx="1.5" fill="#E0F2FE" fillOpacity="0.65" stroke="#BAE6FD" strokeDasharray="2 1" />
          <circle cx="11" cy="17" r="4.5" fill="#FAF5EA" />
          <circle cx="53" cy="14" r="3" fill="#E0F2FE" fillOpacity="0.85" />
        </svg>
      );
    case 'wordtris-target':
      return (
        <svg viewBox="0 0 64 50" className="w-16 h-[50px] shrink-0 rounded-xl shadow-xs" aria-hidden="true">
          <rect width="64" height="50" rx="10" fill="#261711" stroke="#D97706" strokeWidth="1.5" />
          <line x1="22" y1="6" x2="22" y2="34" stroke="#FBBF24" strokeOpacity="0.16" />
          <line x1="32" y1="6" x2="32" y2="34" stroke="#FBBF24" strokeOpacity="0.16" />
          <line x1="42" y1="6" x2="42" y2="34" stroke="#FBBF24" strokeOpacity="0.16" />
          <rect x="23" y="10" width="9" height="9" rx="2" fill="#FBBF24" />
          <text x="27.5" y="17.5" textAnchor="middle" fill="#1E140E" fontSize="6.5" fontWeight="900">A</text>
          <rect x="12" y="34" width="9" height="9" rx="2" fill="#15803D" />
          <rect x="23" y="34" width="9" height="9" rx="2" fill="#FAF5EA" fillOpacity="0.25" />
          <rect x="34" y="34" width="9" height="9" rx="2" fill="#15803D" />
          <rect x="45" y="34" width="9" height="9" rx="2" fill="#FAF5EA" fillOpacity="0.25" />
        </svg>
      );
    case 'wordtris-free':
      return (
        <svg viewBox="0 0 64 50" className="w-16 h-[50px] shrink-0 rounded-xl shadow-xs" aria-hidden="true">
          <rect width="64" height="50" rx="10" fill="#0B1D31" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="27" y="8" width="9" height="9" rx="2" fill="#FCD34D" />
          <rect x="9" y="34" width="9" height="9" rx="2" fill="#F8FAFC" />
          <rect x="19" y="34" width="9" height="9" rx="2" fill="#FEF3C7" />
          <rect x="29" y="34" width="9" height="9" rx="2" fill="#F8FAFC" />
          <rect x="39" y="34" width="9" height="9" rx="2" fill="#FACC15" />
          <rect x="39" y="24" width="9" height="9" rx="2" fill="#FACC15" />
          <rect x="39" y="14" width="9" height="9" rx="2" fill="#FACC15" />
        </svg>
      );
  }
};

interface MiniGameTileConfig {
  id: MiniGameId;
  order: number;
  title: string;
  categoryLabel: string;
  metaTag: string;
  description: string;
  doneCount: number;
  totalCount: number;
  accentBarClass: string;
  accentTextClass: string;
  iconBoxClass: string;
  icon: React.ReactNode;
}

interface MiniGamesHubProps {
  variant?: 'modal' | 'page';
  initialGame?: MiniGameId | null;
  courseId?: CourseLanguageId;
  modules?: CourseModule[];
  activeModuleId?: string;
  progress: UserProgress;
  onCompleteWordSearch: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onCompleteCrossword: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onCompleteWordle: (
    levelId: string,
    xpEarned: number,
    studySeconds: number,
    isDaily: boolean
  ) => void;
  onCompleteBlitz: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onCompleteArticles: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onCompleteIceBridge: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onCompleteWordtrisTarget: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onCompleteWordtrisFree: (levelId: string, xpEarned: number, studySeconds: number) => void;
  onClose: () => void;
}

export const MiniGamesHub: React.FC<MiniGamesHubProps> = ({
  variant = 'modal',
  initialGame = null,
  courseId = 'it',
  modules = [],
  activeModuleId,
  progress,
  onCompleteWordSearch,
  onCompleteCrossword,
  onCompleteWordle,
  onCompleteBlitz,
  onCompleteArticles,
  onCompleteIceBridge,
  onCompleteWordtrisTarget,
  onCompleteWordtrisFree,
  onClose,
}) => {
  const [activeGame, setActiveGame] = useState<MiniGameId | null>(initialGame);
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const soundEnabled = progress.soundEnabled;
  const languageCopy = useMemo(() => getCourseLanguageCopy(courseId), [courseId]);
  const iceBridgeLevels = useMemo(() => getIceBridgeLevels(courseId), [courseId]);
  const wordtrisTargetLevels = useMemo(
    () => buildWordtrisTargetLevels(modules, courseId),
    [courseId, modules]
  );
  const wordtrisFreeLevels = useMemo(
    () => buildWordtrisFreeLevels(modules, courseId),
    [courseId, modules]
  );

  const wsFiltered = useMemo(
    () =>
      moduleFilter === 'all'
        ? WORD_SEARCH_LEVELS
        : WORD_SEARCH_LEVELS.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter]
  );
  const cwFiltered = useMemo(
    () =>
      moduleFilter === 'all'
        ? CROSSWORD_LEVELS
        : CROSSWORD_LEVELS.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter]
  );
  const wlFiltered = useMemo(
    () =>
      moduleFilter === 'all'
        ? WORDLE_LEVELS
        : WORDLE_LEVELS.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter]
  );
  const blitzFiltered = useMemo(
    () =>
      moduleFilter === 'all'
        ? BLITZ_LEVELS
        : BLITZ_LEVELS.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter]
  );
  const articlesFiltered = useMemo(
    () =>
      moduleFilter === 'all'
        ? ARTICLES_LEVELS
        : ARTICLES_LEVELS.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter]
  );
  const iceBridgeFiltered = useMemo(
    () =>
      moduleFilter === 'all'
        ? iceBridgeLevels
        : iceBridgeLevels.filter((l) => l.moduleId === moduleFilter),
    [iceBridgeLevels, moduleFilter]
  );
  const wtTargetFiltered = useMemo(
    () =>
      moduleFilter === 'all'
        ? wordtrisTargetLevels
        : wordtrisTargetLevels.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter, wordtrisTargetLevels]
  );
  const wtFreeFiltered = useMemo(
    () =>
      moduleFilter === 'all'
        ? wordtrisFreeLevels
        : wordtrisFreeLevels.filter((l) => l.moduleId === moduleFilter),
    [moduleFilter, wordtrisFreeLevels]
  );

  const wsDoneIds = progress.completedWordSearchIds ?? [];
  const cwDoneIds = progress.completedCrosswordIds ?? [];
  const wlDoneIds = progress.completedWordleIds ?? [];
  const blitzDoneIds = progress.completedBlitzIds ?? [];
  const articlesDoneIds = progress.completedArticlesIds ?? [];
  const iceBridgeDoneIds = progress.completedIceBridgeIds ?? [];
  const wtTargetDoneIds = progress.completedWordtrisTargetIds ?? [];
  const wtFreeDoneIds = progress.completedWordtrisFreeIds ?? [];

  const wsDone = wsFiltered.filter((l) => wsDoneIds.includes(l.id)).length;
  const cwDone = cwFiltered.filter((l) => cwDoneIds.includes(l.id)).length;
  const wlDone = wlFiltered.filter((l) => wlDoneIds.includes(l.id)).length;
  const blitzDone = blitzFiltered.filter((l) => blitzDoneIds.includes(l.id)).length;
  const articlesDone = articlesFiltered.filter((l) => articlesDoneIds.includes(l.id)).length;
  const iceBridgeDone = iceBridgeFiltered.filter((l) => iceBridgeDoneIds.includes(l.id)).length;
  const wtTargetDone = wtTargetFiltered.filter((l) => wtTargetDoneIds.includes(l.id)).length;
  const wtFreeDone = wtFreeFiltered.filter((l) => wtFreeDoneIds.includes(l.id)).length;
  const totalSolved =
    wsDone + cwDone + wlDone + blitzDone + articlesDone + iceBridgeDone + wtTargetDone + wtFreeDone;
  const totalAll =
    wsFiltered.length +
    cwFiltered.length +
    wlFiltered.length +
    blitzFiltered.length +
    articlesFiltered.length +
    iceBridgeFiltered.length +
    wtTargetFiltered.length +
    wtFreeFiltered.length;

  const selectedModule = modules.find((m) => m.id === moduleFilter) ?? null;

  const gameTiles: MiniGameTileConfig[] = [
    {
      id: 'wordsearch',
      order: 1,
      title: 'Wykreślanka Piaskowa',
      categoryLabel: 'Słownictwo',
      metaTag: '6×6–9×9',
      description:
        'Szukaj włoskich słów poziomo, pionowo, na skos i wspak — z przeciąganiem po literach i 3 podpowiedziami.',
      doneCount: wsDone,
      totalCount: wsFiltered.length,
      accentBarClass: 'bg-[#C2621A] dark:bg-[#F59E0B]',
      accentTextClass: 'text-[#C2621A] dark:text-[#F59E0B]',
      iconBoxClass: 'bg-[#C2621A] border-[#7C2D12] text-[#FAF5EA]',
      icon: <Grid3X3 className="w-6 h-6" aria-hidden="true" />,
    },
    {
      id: 'crossword',
      order: 2,
      title: 'Włoska Krzyżówka Pustynna',
      categoryLabel: 'Pisownia',
      metaTag: 'Wskazówki PL',
      description:
        'Rozwiązuj krzyżujące się hasła z wybranego modułu przy użyciu klawiatury ekranowej z 1 szansą poprawy.',
      doneCount: cwDone,
      totalCount: cwFiltered.length,
      accentBarClass: 'bg-[#0284C7] dark:bg-[#38BDF8]',
      accentTextClass: 'text-[#0284C7] dark:text-[#38BDF8]',
      iconBoxClass: 'bg-[#0284C7] border-[#075985] text-white',
      icon: <Grid className="w-6 h-6" aria-hidden="true" />,
    },
    {
      id: 'wordle',
      order: 3,
      title: 'Włoskie Wordle (5 liter)',
      categoryLabel: 'Logika',
      metaTag: 'Słowo Dnia',
      description:
        'Odgadnij 5-literowe włoskie słowo w 6 próbach z kolorowymi podpowiedziami liter i odsłuchem wymowy.',
      doneCount: wlDone,
      totalCount: wlFiltered.length,
      accentBarClass: 'bg-[#15803D] dark:bg-[#34D399]',
      accentTextClass: 'text-[#15803D] dark:text-[#34D399]',
      iconBoxClass: 'bg-[#15803D] border-[#14532D] text-[#FAF5EA]',
      icon: <Hash className="w-6 h-6" aria-hidden="true" />,
    },
    {
      id: 'blitz',
      order: 4,
      title: 'Szybkie Pary na Czas (Blitz)',
      categoryLabel: 'Refleks',
      metaTag: '45s Combo',
      description:
        'Łącz fale po 4 pary włosko-polskie w 45 sekund i buduj mnożnik punktów kombo (×2, ×3, ×4).',
      doneCount: blitzDone,
      totalCount: blitzFiltered.length,
      accentBarClass: 'bg-[#B45309] dark:bg-[#FBBF24]',
      accentTextClass: 'text-[#B45309] dark:text-[#FBBF24]',
      iconBoxClass: 'bg-[#D97706] border-[#92400E] text-white',
      icon: <Zap className="w-6 h-6 fill-current" aria-hidden="true" />,
    },
    {
      id: 'articles',
      order: 5,
      title: 'Układanka Rodzajników (il / la / lo / l’)',
      categoryLabel: 'Gramatyka',
      metaTag: 'il · la · lo · l’',
      description:
        'Dopasuj właściwy rodzajnik określony do włoskich rzeczowników z jasnym wyjaśnieniem wyjątków.',
      doneCount: articlesDone,
      totalCount: articlesFiltered.length,
      accentBarClass: 'bg-[#7E22CE] dark:bg-[#C084FC]',
      accentTextClass: 'text-[#7E22CE] dark:text-[#C084FC]',
      iconBoxClass: 'bg-[#7C3AED] border-[#4C1D95] text-white',
      icon: <BookOpenCheck className="w-6 h-6" aria-hidden="true" />,
    },
    {
      id: 'icebridge',
      order: courseId === 'en' ? 1 : 6,
      title: 'Most przez Zamarznięte Jezioro',
      categoryLabel: courseId === 'en' ? 'Angielski · Przeprawa' : 'Przeprawa',
      metaTag: 'Zimowy most',
      description:
        courseId === 'en'
          ? 'Buduj most dla zwierzaka odpowiadając na pytania po angielsku — błąd pęka lód! Wytrzymasz 3 pęknięcia.'
          : 'Poprawna odpowiedź kładzie kolejną deskę mostu dla zwierzaka — błąd pęka lód! Wytrzymasz 3 pęknięcia.',
      doneCount: iceBridgeDone,
      totalCount: iceBridgeFiltered.length,
      accentBarClass: 'bg-[#0284C7] dark:bg-[#38BDF8]',
      accentTextClass: 'text-[#0284C7] dark:text-[#38BDF8]',
      iconBoxClass: 'bg-[#0284C7] border-[#075985] text-white',
      icon: <Snowflake className="w-6 h-6" aria-hidden="true" />,
    },
    {
      id: 'wordtris-target',
      order: courseId === 'en' ? 2 : 7,
      title: 'Tetris Słów (Celowy)',
      categoryLabel: courseId === 'en' ? 'Angielski · Zręczność' : 'Zręczność',
      metaTag: 'Litery spadają',
      description:
        courseId === 'en'
          ? 'Spadające litery do konkretnego angielskiego słowa z polską podpowiedzią i wymową na końcu.'
          : 'Spadające litery do konkretnego włoskiego słowa z polską podpowiedzią, audio i dużymi przyciskami.',
      doneCount: wtTargetDone,
      totalCount: wtTargetFiltered.length,
      accentBarClass: 'bg-[#0369A1] dark:bg-[#38BDF8]',
      accentTextClass: 'text-[#0369A1] dark:text-[#38BDF8]',
      iconBoxClass: 'bg-[#0369A1] border-[#075985] text-white',
      icon: <Layers className="w-6 h-6" aria-hidden="true" />,
    },
    {
      id: 'wordtris-free',
      order: courseId === 'en' ? 3 : 8,
      title: 'Wordtris (Swobodny)',
      categoryLabel: courseId === 'en' ? 'Angielski · Arcade' : 'Arcade',
      metaTag: '7×9 Kaskada',
      description:
        courseId === 'en'
          ? 'Układaj dowolne angielskie słowa (od 3 liter) poziomo, wspak lub pionowo z kaskadą punktów!'
          : 'Układaj dowolne włoskie słowa (od 3 liter) poziomo, wspak lub pionowo — znikają z kaskadą punktów!',
      doneCount: wtFreeDone,
      totalCount: wtFreeFiltered.length,
      accentBarClass: 'bg-[#7C3AED] dark:bg-[#C084FC]',
      accentTextClass: 'text-[#7C3AED] dark:text-[#C084FC]',
      iconBoxClass: 'bg-[#7C3AED] border-[#4C1D95] text-white',
      icon: <Sparkles className="w-6 h-6" aria-hidden="true" />,
    },
  ];
  const orderedGameTiles =
    courseId === 'en'
      ? [
          gameTiles[5], // icebridge
          gameTiles[6], // wordtris-target
          gameTiles[7], // wordtris-free
          ...gameTiles.slice(0, 5).map((tile, i) => ({
            ...tile,
            order: i + 4,
            categoryLabel: `${tile.categoryLabel} · Włoski`,
          })),
        ]
      : gameTiles;

  const isPage = variant === 'page';

  return (
    <div
      className={
        isPage
          ? 'max-w-3xl mx-auto space-y-5'
          : 'fixed inset-0 z-50 dune-canvas overflow-y-auto'
      }
      data-testid="mini-games-hub"
      role={isPage ? undefined : 'dialog'}
      aria-modal={isPage ? undefined : 'true'}
      aria-label={`${languageCopy.adjPlural} Mini-gry Językowe`}
    >
      {/* Clean Top Bar (inline when embedded in page so TopHud & BottomNav stay visible) */}
      <header
        className={
          isPage
            ? 'flex items-center justify-between gap-3'
            : 'sticky top-0 z-30 border-b border-[#BBA47E] dark:border-[#3A3024] bg-[#FAF5EA]/95 dark:bg-[#171310]/95 backdrop-blur-md'
        }
      >
        <div
          className={
            isPage
              ? 'w-full flex items-center justify-between gap-3'
              : 'max-w-3xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3'
          }
        >
          <button
            type="button"
            data-testid="minigames-close-btn"
            onClick={() => {
              playClickSound(soundEnabled);
              onClose();
            }}
            className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 min-h-[48px] rounded-2xl bg-[#EFE6D5] dark:bg-[#241D17] border-2 border-b-[4px] border-[#BBA47E] dark:border-[#4A3D2D] text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span>Wróć do kursu</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
            <Trophy className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
            <span>
              Ukończono {totalSolved}/{totalAll}{' '}
              {selectedModule ? `(Moduł ${selectedModule.number})` : pluralPoziomy(totalAll)}
            </span>
          </div>
        </div>
      </header>

      {activeGame === 'wordsearch' && (
        <WordSearchGame
          modules={modules}
          activeModuleId={activeModuleId}
          initialModuleFilter={moduleFilter}
          completedLevelIds={wsDoneIds}
          soundEnabled={soundEnabled}
          onCompleteLevel={onCompleteWordSearch}
          onBackToHub={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'crossword' && (
        <CrosswordGame
          modules={modules}
          activeModuleId={activeModuleId}
          initialModuleFilter={moduleFilter}
          completedLevelIds={cwDoneIds}
          soundEnabled={soundEnabled}
          onCompleteLevel={onCompleteCrossword}
          onBackToHub={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'wordle' && (
        <ItalianWordleGame
          modules={modules}
          activeModuleId={activeModuleId}
          initialModuleFilter={moduleFilter}
          completedLevelIds={wlDoneIds}
          dailySolvedDate={progress.wordleDailySolvedDate ?? null}
          soundEnabled={soundEnabled}
          onCompleteLevel={onCompleteWordle}
          onBackToHub={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'blitz' && (
        <BlitzPairsGame
          modules={modules}
          activeModuleId={activeModuleId}
          initialModuleFilter={moduleFilter}
          completedLevelIds={blitzDoneIds}
          soundEnabled={soundEnabled}
          onCompleteLevel={onCompleteBlitz}
          onBackToHub={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'articles' && (
        <ArticlesSortGame
          modules={modules}
          activeModuleId={activeModuleId}
          initialModuleFilter={moduleFilter}
          completedLevelIds={articlesDoneIds}
          soundEnabled={soundEnabled}
          onCompleteLevel={onCompleteArticles}
          onBackToHub={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'icebridge' && (
        <IceBridgeGame
          modules={modules}
          activeModuleId={activeModuleId}
          initialModuleFilter={moduleFilter}
          levels={iceBridgeLevels}
          courseId={courseId}
          completedLevelIds={iceBridgeDoneIds}
          soundEnabled={soundEnabled}
          onCompleteLevel={onCompleteIceBridge}
          onBackToHub={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'wordtris-target' && (
        <WordtrisTargetGame
          modules={modules}
          activeModuleId={activeModuleId}
          initialModuleFilter={moduleFilter}
          levels={wordtrisTargetLevels}
          courseId={courseId}
          theme={progress.theme}
          completedLevelIds={wtTargetDoneIds}
          soundEnabled={soundEnabled}
          onCompleteLevel={onCompleteWordtrisTarget}
          onBackToHub={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'wordtris-free' && (
        <WordtrisFreeGame
          modules={modules}
          activeModuleId={activeModuleId}
          initialModuleFilter={moduleFilter}
          levels={wordtrisFreeLevels}
          courseId={courseId}
          theme={progress.theme}
          completedLevelIds={wtFreeDoneIds}
          soundEnabled={soundEnabled}
          onCompleteLevel={onCompleteWordtrisFree}
          onBackToHub={() => setActiveGame(null)}
        />
      )}

      {activeGame === null && (
        <div
          className={
            isPage
              ? 'space-y-5'
              : 'max-w-3xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5'
          }
        >
          {/* Homepage-Style Module Banner + Integrated Module Filter */}
          <section className="relative overflow-hidden rounded-2xl border-2 border-b-[5px] bg-gradient-to-br from-[#9A3412] via-[#C2621A] to-[#D97706] border-[#7C2D12] border-b-[#59200C] dark:from-[#1F1610] dark:via-[#3B2212] dark:to-[#6A3211] dark:border-[#5C3419] dark:border-b-[#120B07] duo:from-[#46A302] duo:via-[#58CC02] duo:to-[#69D816] duo:border-[#46A302] duo:border-b-[#368002] winter:from-[#0C4A6E] winter:via-[#0284C7] winter:to-[#0EA5E9] winter:border-[#7DD3FC] winter:border-b-[#075985] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_-12px_rgba(35,27,18,0.35)] winter:shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_10px_24px_-10px_rgba(2,132,199,0.38)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/14 to-transparent"
            />

            <div className="relative z-10 px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-[0.12em] uppercase text-[#FEF3C7] duo:text-[#ECFCCB] winter:text-[#E0F2FE]">
                  <Gamepad2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gry Językowe Arrakis · Moduły 1–{modules.length || 12}</span>
                </p>
                <h1 className="mt-0.5 font-display text-xl sm:text-2xl font-black tracking-tight text-white">
                  {languageCopy.adjPlural} Mini-gry Słowne
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-white/90 max-w-xl">
                  Wybierz grę lub przefiltruj poziomy pod konkretny moduł kursu.
                </p>
              </div>

              <AnimatedCharacterSvg
                character="valeria"
                mood="happy"
                className="w-20 h-22 sm:w-24 sm:h-26 shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,0.25)]"
              />
            </div>

            {modules.length > 0 && (
              <div
                className="relative z-10 px-4 sm:px-6 py-3 border-t-2 border-black/18 bg-black/16 flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Filtruj mini-gry według modułu kursu"
              >
                <button
                  type="button"
                  data-testid="hub-module-filter-all"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setModuleFilter('all');
                  }}
                  className={`px-4 py-2 min-h-[40px] rounded-xl text-sm font-black cursor-pointer transition-colors ${
                    moduleFilter === 'all'
                      ? 'bg-white text-[#9A3412] dark:text-[#7C2D12] duo:text-[#3E8E02] winter:text-[#0369A1] shadow-xs'
                      : 'bg-black/20 hover:bg-black/30 text-white/95'
                  }`}
                >
                  Wszystkie (
                  {WORD_SEARCH_LEVELS.length +
                    CROSSWORD_LEVELS.length +
                    WORDLE_LEVELS.length +
                    BLITZ_LEVELS.length +
                    ARTICLES_LEVELS.length +
                    iceBridgeLevels.length +
                    wordtrisTargetLevels.length +
                    wordtrisFreeLevels.length}
                  )
                </button>
                {modules.map((mod) => {
                  const active = moduleFilter === mod.id;
                  const isCurrentCourseMod = activeModuleId === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      data-testid={`hub-module-filter-${mod.id}`}
                      title={`Moduł ${mod.number}: ${mod.title}`}
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setModuleFilter(mod.id);
                      }}
                      className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-black cursor-pointer transition-colors ${
                        active
                          ? 'bg-white text-[#9A3412] dark:text-[#7C2D12] duo:text-[#3E8E02] winter:text-[#0369A1] shadow-xs'
                          : isCurrentCourseMod
                          ? 'bg-[#FEF3C7]/25 winter:bg-[#E0F2FE]/25 border border-[#FEF3C7]/60 winter:border-[#E0F2FE]/70 text-white hover:bg-[#FEF3C7]/35 winter:hover:bg-[#E0F2FE]/35'
                          : 'bg-black/20 hover:bg-black/30 text-white/90'
                      }`}
                    >
                      M{mod.number}
                      {isCurrentCourseMod ? ' · Twój' : ''}
                    </button>
                  );
                })}
                {selectedModule && (
                  <span className="ml-1 text-xs font-bold text-[#FEF3C7] duo:text-[#ECFCCB] winter:text-[#E0F2FE]">
                    Moduł {selectedModule.number}: {selectedModule.title}
                  </span>
                )}
              </div>
            )}
          </section>

          {/* Item 16: Polecane na dziś quick-pick strip */}
          {(() => {
            const recommended = orderedGameTiles
              .filter((g) => g.doneCount < g.totalCount)
              .slice(0, 3);
            if (recommended.length === 0) return null;
            return (
              <section className="space-y-2" data-testid="minigames-recommended">
                <div className="flex items-center gap-1.5 px-0.5">
                  <Sparkles className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                  <h2 className="text-xs font-black uppercase tracking-[0.12em] text-[#5C4934] dark:text-[#C8B594]">
                    Polecane na dziś
                  </h2>
                </div>
                <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1">
                  {recommended.map((game) => (
                    <button
                      key={`rec-${game.id}`}
                      type="button"
                      onClick={() => {
                        playClickSound(soundEnabled);
                        setActiveGame(game.id);
                      }}
                      className="btn-3d shrink-0 w-[166px] sm:flex-1 text-left p-2.5 rounded-2xl border border-b-[3px] border-[#C8B594] dark:border-[#3A3024] bg-[#FAF5EA] hover:bg-[#F1E6D0] dark:bg-[#201A15] dark:hover:bg-[#2A221B] flex flex-col gap-2 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <MiniGameThumb gameId={game.id} />
                        <span className={`text-[10px] font-black tabular-nums ${game.accentTextClass}`}>
                          {game.doneCount}/{game.totalCount}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-xs font-black text-[#1E1810] dark:text-[#F4ECE0] truncate">
                          {game.title}
                        </p>
                        <p className="text-[10px] font-semibold text-[#665847] dark:text-[#A89B87] truncate">
                          {game.metaTag}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Uniform Game Shelf with Crisp Miniature Artwork */}
          <div className="grid gap-3.5 sm:gap-4" data-testid="minigames-uniform-list">
            {orderedGameTiles.map((game) => {
              const percent =
                game.totalCount > 0 ? Math.round((game.doneCount / game.totalCount) * 100) : 0;
              const isFinished = game.doneCount === game.totalCount && game.totalCount > 0;

              return (
                <button
                  key={game.id}
                  type="button"
                  data-testid={`hub-launch-${game.id}`}
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setActiveGame(game.id);
                  }}
                  className="group btn-3d w-full text-left p-4 sm:p-5 rounded-tl-2xl rounded-tr-md rounded-br-2xl rounded-bl-md border border-b-4 transition-colors cursor-pointer bg-[#F4ECDC] hover:bg-[#EADDC4] dark:bg-[#201A15] dark:hover:bg-[#282019] border-[#C8B594] dark:border-[#3A3024]"
                >
                  <div className="flex items-start justify-between gap-3 sm:gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="shrink-0 mt-0.5 rounded-xl ring-1 ring-black/5 dark:ring-white/10 shadow-xs overflow-hidden">
                        <MiniGameThumb gameId={game.id} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#665847] dark:text-[#A89B87]">
                          <span className={`font-extrabold ${game.accentTextClass}`}>
                            {game.categoryLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{game.metaTag}</span>
                        </div>

                        <h2 className="mt-0.5 font-display text-base sm:text-lg font-black text-[#1E1810] dark:text-[#F4ECE0] leading-snug">
                          {game.title}
                        </h2>

                        <p className="mt-1 text-xs sm:text-sm text-[#5C4934] dark:text-[#D1C1AA] leading-relaxed">
                          {game.description}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 mt-1">
                      {isFinished ? (
                        <CheckCircle2
                          className="w-5 h-5 text-[#15803D] dark:text-[#34D399]"
                          aria-label="Wszystkie poziomy ukończone"
                        />
                      ) : (
                        <ChevronRight
                          className="w-5 h-5 text-[#8E7554] dark:text-[#A89B87] group-hover:translate-x-0.5 transition-transform"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center gap-3">
                    <div className="flex-1 h-2.5 rounded-full bg-[#E5D8C1] dark:bg-[#171310] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
                      <div
                        className={`dune-gloss-fill h-full rounded-full transition-all duration-300 ${game.accentBarClass}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-[#5C4934] dark:text-[#C8B594] tabular-nums shrink-0">
                      {game.doneCount}/{game.totalCount} {pluralPoziomy(game.totalCount)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
