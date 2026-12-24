import React, { useState } from 'react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Edit3,
  Flame,
  Globe2,
  HelpCircle,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  Star,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import {
  AvatarTone,
  CourseModule,
  UserProfile,
  UserProgress,
} from '../types/course';
import { COURSES_CATALOG } from '../data/coursesCatalog';
import { CharacterMood } from '../utils/characterLogic';
import {
  computeCharacterCodex,
  resolveValidCompanionId,
} from '../utils/characterCodexLogic';
import {
  calculateCourseScore,
  formatCourseScorePl,
  getLeagueStatus,
  getModuleProgress,
} from '../utils/courseLogic';
import {
  computeAchievements,
  formatJoinDatePl,
  getAverageAccuracy,
} from '../utils/profileLogic';
import {
  AppUpdateStatus,
  performInPlaceAppUpdate,
} from '../utils/appUpdateLogic';
import { playClickSound } from '../utils/soundEffects';
import { AnimatedCharacterSvg } from './AnimatedCharacterSvg';
import { CourseFlagBadge } from './CourseFlagBadge';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  profile: UserProfile;
  progress: UserProgress;
  modules: CourseModule[];
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onOpenCourses: () => void;
  onOpenTutorial: () => void;
  onLogout: () => void;
  onResetProgress: () => void;
  onBackToPath: () => void;
}

const TONE_ACCENT: Record<AvatarTone, string> = {
  emerald: 'text-[#15803D] dark:text-[#34D399]',
  sky: 'text-[#0284C7] dark:text-[#38BDF8]',
  amber: 'text-[#C2621A] dark:text-[#F59E0B]',
  violet: 'text-[#7C3AED] dark:text-[#A78BFA]',
  rose: 'text-[#BE123C] dark:text-[#FB7185]',
};

const TONE_SWATCHES: Array<{ id: AvatarTone; label: string; bg: string }> = [
  { id: 'emerald', label: 'Szmaragdowy', bg: 'bg-[#15803D]' },
  { id: 'sky', label: 'Błękitny', bg: 'bg-[#0284C7]' },
  { id: 'amber', label: 'Przyprawowy', bg: 'bg-[#C2621A]' },
  { id: 'violet', label: 'Fioletowy', bg: 'bg-[#7C3AED]' },
  { id: 'rose', label: 'Malinowy', bg: 'bg-[#BE123C]' },
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  progress,
  modules,
  onUpdateProfile,
  onOpenCourses,
  onOpenTutorial,
  onLogout,
  onResetProgress,
  onBackToPath,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);
  const [draftTone, setDraftTone] = useState<AvatarTone>(profile.avatarTone);
  const [confirmReset, setConfirmReset] = useState(false);
  const [previewMood, setPreviewMood] = useState<CharacterMood>('idle');
  const [updateStatus, setUpdateStatus] = useState<AppUpdateStatus>('idle');

  const handleUpdateApp = async () => {
    if (updateStatus === 'checking' || updateStatus === 'refreshing') return;
    playClickSound(progress.soundEnabled);
    setUpdateStatus('checking');
    try {
      await performInPlaceAppUpdate({ reloadPage: false });
      setUpdateStatus('refreshing');
      window.setTimeout(() => {
        window.location.reload();
      }, 350);
    } catch {
      setUpdateStatus('error');
    }
  };

  const league = getLeagueStatus(progress.xp);
  const achievements = computeAchievements(progress, modules);
  const codexEntries = computeCharacterCodex(progress);
  const unlockedCastCount = codexEntries.filter((c) => c.unlocked).length;
  const activeCompanionId = resolveValidCompanionId(profile.companionId);
  const avgAccuracy = getAverageAccuracy(progress);
  const activeCourse =
    COURSES_CATALOG.find((c) => c.id === profile.activeCourseId) ??
    COURSES_CATALOG[0];

  const totalNodes = modules.reduce((sum, m) => sum + m.nodes.length, 0);
  const mod1Stats = getModuleProgress(modules[0], progress);
  const courseScore = formatCourseScorePl(calculateCourseScore(modules, progress));

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (trimmed.length < 2) return;
    playClickSound(progress.soundEnabled);
    onUpdateProfile({
      displayName: trimmed.slice(0, 32),
      avatarTone: draftTone,
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Asymmetric Profile Hero (Background-free Companion Character) */}
      <section
        aria-label="Profil użytkownika"
        className="rounded-3xl dune-card p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="animate-dune-float shrink-0">
              <AnimatedCharacterSvg
                character={activeCompanionId}
                mood="happy"
                className="w-32 h-32 sm:w-40 sm:h-40"
              />
            </div>

            <div className="min-w-0">
              <p className={`text-[11px] font-extrabold tracking-[0.14em] uppercase ${TONE_ACCENT[profile.avatarTone]}`}>
                Podróżnik kursu
              </p>
              <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-black text-[#1E1810] dark:text-[#F4ECE0] truncate">
                {profile.displayName}
              </h1>
              <p className="text-sm font-bold text-[#7D684E] dark:text-[#B8A58C]">
                @{profile.username}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#5C4934] dark:text-[#C8B594]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#8E7554]" aria-hidden="true" />
                  <span>Dołączył(a): {formatJoinDatePl(profile.joinedAt)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CourseFlagBadge courseId={activeCourse.id} className="w-4 h-3" />
                  <span>Uczy się: {activeCourse.namePl}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                playClickSound(progress.soundEnabled);
                setDraftName(profile.displayName);
                setDraftTone(profile.avatarTone);
                setIsEditing((prev) => !prev);
              }}
              className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] border border-[#B45309] border-b-4 text-xs font-black text-[#231B12] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEditing ? 'Anuluj' : 'Edytuj profil'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClickSound(progress.soundEnabled);
                onLogout();
              }}
              className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F4ECDC] hover:bg-[#FBEAE8] dark:bg-[#221C16] dark:hover:bg-[#331819] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-4 text-xs font-black text-[#BE123C] dark:text-[#FB7185] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Wyloguj się</span>
            </button>
          </div>
        </div>

        {isEditing && (
          <form
            onSubmit={handleSaveEdit}
            className="mt-6 pt-6 border-t border-[#DFCFAE] dark:border-[#3A3024] grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
          >
            <div className="sm:col-span-5">
              <label
                htmlFor="edit-profile-name"
                className="block text-xs font-bold text-[#5C4934] dark:text-[#C8B594] mb-1.5"
              >
                Nowe imię
              </label>
              <input
                id="edit-profile-name"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={32}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFE4D0] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#4A3D2D] text-base sm:text-sm font-semibold text-[#1E1810] dark:text-[#F4ECE0]"
              />
            </div>

            <div className="sm:col-span-4">
              <span className="block text-xs font-bold text-[#5C4934] dark:text-[#C8B594] mb-2">
                Akcent profilu
              </span>
              <div className="flex items-center gap-2">
                {TONE_SWATCHES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      playClickSound(progress.soundEnabled);
                      setDraftTone(s.id);
                    }}
                    aria-label={`Kolor ${s.label}`}
                    className={`w-8 h-8 rounded-full ${s.bg} cursor-pointer ${
                      draftTone === s.id
                        ? 'ring-2 ring-offset-2 ring-[#231B12] dark:ring-[#F4ECE0] dark:ring-offset-[#171310]'
                        : 'opacity-75'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                className="btn-3d w-full py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] border border-[#14532D] border-b-4 text-[#FAF5EA] font-extrabold text-xs cursor-pointer"
              >
                Zapisz zmiany
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Statistics Grid */}
      <section aria-labelledby="profile-stats-heading">
        <h2
          id="profile-stats-heading"
          className="font-display text-lg font-extrabold text-[#1E1810] dark:text-[#F4ECE0] mb-3"
        >
          Statystyki
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl dune-card p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#C2621A] border border-[#7C3A0D] flex items-center justify-center text-[#FAF5EA] shrink-0">
              <Flame className="w-6 h-6 fill-current" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-xl font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                {progress.streak}
              </p>
              <p className="text-xs font-bold text-[#6B5A45] dark:text-[#B8A58C]">
                Seria dni
              </p>
            </div>
          </div>

          <div className="rounded-2xl dune-card p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0284C7] border border-[#075985] flex items-center justify-center text-white shrink-0">
              <Star className="w-6 h-6 fill-current" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-xl font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                {progress.xp}
              </p>
              <p className="text-xs font-bold text-[#6B5A45] dark:text-[#B8A58C]">
                Łączne XP
              </p>
            </div>
          </div>

          <div className="rounded-2xl dune-card p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#15803D] border border-[#14532D] flex items-center justify-center text-[#FAF5EA] shrink-0">
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0] leading-tight">
                {league.name}
              </p>
              <p className="text-xs font-bold text-[#6B5A45] dark:text-[#B8A58C] tabular-nums">
                Liga {league.tierIndex}/{league.totalTiers}
              </p>
            </div>
          </div>

          <div className="rounded-2xl dune-card p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#B45309] border border-[#92400E] flex items-center justify-center text-[#FAF5EA] shrink-0">
              <Target className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-xl font-black text-[#1E1810] dark:text-[#F4ECE0] tabular-nums">
                {progress.completedNodeIds.length}/{totalNodes}
              </p>
              <p className="text-xs font-bold text-[#6B5A45] dark:text-[#B8A58C] tabular-nums">
                {avgAccuracy !== null ? `Śr. dokładność: ${avgAccuracy}%` : 'Ukończone kroki'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Kronika Postaci Pustyni — 14-Character Codex & Companion Selector */}
      <section
        aria-labelledby="profile-codex-heading"
        className="rounded-3xl dune-card p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DFCFAE] dark:border-[#3A3024]">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
              <h2
                id="profile-codex-heading"
                className="font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]"
              >
                Kronika Postaci Pustyni
              </h2>
              <span className="text-xs font-black text-[#15803D] dark:text-[#34D399] tabular-nums ml-1">
                {unlockedCastCount}/{codexEntries.length}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-[#5C4934] dark:text-[#C8B594]">
              Zdobywaj punkty XP i kroki na ścieżce, aby odblokować nowych towarzyszy i podglądać ich animacje.
            </p>
          </div>

          {/* Interactive Mood Preview Switcher */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EFE4D0] dark:bg-[#201A15] border border-[#C8B594] dark:border-[#3A3024] shrink-0">
            {(
              [
                ['idle', 'Spokój'],
                ['speaking', 'Mówi'],
                ['thinking', 'Myśli'],
                ['happy', 'Radość'],
                ['sad', 'Smutek'],
              ] as const
            ).map(([mKey, mLabel]) => (
              <button
                key={mKey}
                type="button"
                onClick={() => {
                  playClickSound(progress.soundEnabled);
                  setPreviewMood(mKey);
                }}
                aria-pressed={previewMood === mKey}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  previewMood === mKey
                    ? 'bg-[#C2621A] text-[#FAF5EA]'
                    : 'text-[#5C4934] dark:text-[#C8B594] hover:text-[#1E1810] dark:hover:text-[#F4ECE0]'
                }`}
              >
                {mLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {codexEntries.map((entry) => {
            const isSelected = activeCompanionId === entry.id;
            const pct = Math.min(
              100,
              Math.round((entry.progressCurrent / entry.progressTarget) * 100)
            );
            return (
              <div
                key={entry.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isSelected
                    ? 'bg-[#F5E4C3]/75 dark:bg-[#2B2012]/80 border-[#C2621A] dark:border-[#F59E0B]'
                    : entry.unlocked
                    ? 'bg-[#F4ECDC] dark:bg-[#201A15] border-[#C8B594] dark:border-[#3A3024]'
                    : 'bg-[#EFE4D0]/65 dark:bg-[#191511] border-[#D6C5A7] dark:border-[#2E261C]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`shrink-0 -ml-1 ${entry.unlocked ? '' : 'opacity-65 grayscale-[35%]'}`}>
                    <AnimatedCharacterSvg
                      character={entry.id}
                      mood={previewMood}
                      className="w-24 h-26"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[10px] font-black uppercase tracking-[0.1em] ${entry.accentTextClass}`}>
                      {entry.roleLabel}
                    </p>
                    <p className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0] truncate">
                      {entry.name}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#5C4934] dark:text-[#C8B594] leading-snug">
                      {entry.motto}
                    </p>
                  </div>
                </div>

                {entry.unlocked ? (
                  <button
                    type="button"
                    disabled={isSelected}
                    onClick={() => {
                      playClickSound(progress.soundEnabled);
                      onUpdateProfile({ companionId: entry.id });
                    }}
                    className={`w-full py-2 px-3 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      isSelected
                        ? 'bg-[#15803D] border-[#14532D] text-[#FAF5EA] cursor-default'
                        : 'btn-3d bg-[#FAF5EA] hover:bg-[#EFE6D5] dark:bg-[#2B231B] dark:hover:bg-[#382E24] border-[#BBA47E] dark:border-[#4A3D2D] border-b-2 text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />}
                    <span>{isSelected ? 'Aktywny towarzysz' : 'Ustaw jako towarzysza'}</span>
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#7D684E] dark:text-[#A89B87]">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{entry.unlockRequirementLabel}</span>
                      </span>
                      <span className="tabular-nums shrink-0">
                        {entry.progressCurrent}/{entry.progressTarget}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#DFCFAE] dark:bg-[#2A221A] overflow-hidden">
                      <div
                        className="dune-gloss-fill h-full rounded-full bg-[#C2621A] dark:bg-[#F59E0B]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Achievements */}
        <section
          aria-labelledby="profile-achievements-heading"
          className="lg:col-span-7 rounded-2xl dune-card p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#C2621A] dark:text-[#F59E0B]" aria-hidden="true" />
            <h2
              id="profile-achievements-heading"
              className="font-display text-lg font-black text-[#1E1810] dark:text-[#F4ECE0]"
            >
              Osiągnięcia
            </h2>
          </div>

          <ul className="mt-4 space-y-3">
            {achievements.map((item) => {
              const pct = Math.min(100, Math.round((item.current / item.target) * 100));
              return (
                <li
                  key={item.id}
                  className={`rounded-2xl border p-4 ${
                    item.unlocked
                      ? 'bg-[#15803D]/10 dark:bg-[#15803D]/20 border-[#15803D]/50'
                      : 'bg-[#F4ECDC] dark:bg-[#221C16] border-[#C8B594] dark:border-[#3A3024]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                          item.unlocked
                            ? 'bg-[#15803D] border-[#14532D] text-[#FAF5EA]'
                            : 'bg-[#E5D8C1] dark:bg-[#2C241C] border-[#BBA47E] dark:border-[#4A3D2D] text-[#6B5A45] dark:text-[#B8A58C]'
                        }`}
                      >
                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0]">
                          {item.title}
                        </p>
                        <p className="text-xs font-medium text-[#5C4934] dark:text-[#C8B594]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#3D3124] dark:text-[#F4ECE0] tabular-nums shrink-0">
                      {item.current}/{item.target}
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 rounded-full bg-[#E5D8C1] dark:bg-[#262019] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
                    <div
                      className={`dune-gloss-fill h-full rounded-full transition-all duration-300 ${
                        item.unlocked ? 'bg-[#15803D] dark:bg-[#34D399]' : 'bg-[#C2621A] dark:bg-[#F59E0B]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Courses & PWA Install & Reset */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl dune-card p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
                <h2 className="font-display text-base font-black text-[#1E1810] dark:text-[#F4ECE0]">
                  Aktywny kurs
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClickSound(progress.soundEnabled);
                  onOpenCourses();
                }}
                className="text-xs font-black text-[#C2621A] dark:text-[#F59E0B] hover:underline cursor-pointer"
              >
                Wszystkie kursy
              </button>
            </div>

            <div className="mt-3 rounded-xl bg-[#F4ECDC] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#4A3D2D] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CourseFlagBadge courseId={activeCourse.id} className="w-9 h-6" />
                <div>
                  <p className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0]">
                    {activeCourse.namePl} ({activeCourse.nativeName})
                  </p>
                  <p className="text-xs font-medium text-[#5C4934] dark:text-[#C8B594] tabular-nums">
                    Wynik Nauczalnika: <strong className="text-[#15803D] dark:text-[#34D399]">{courseScore}</strong> · Moduł 1: {mod1Stats.completed}/{mod1Stats.total}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playClickSound(progress.soundEnabled);
                  onBackToPath();
                }}
                className="btn-3d px-3 py-1.5 rounded-xl bg-[#C2621A] hover:bg-[#A85314] border border-[#7C3A0D] border-b-3 text-[#FAF5EA] text-xs font-black cursor-pointer shrink-0"
              >
                Ucz się
              </button>
            </div>
          </section>

          <PWAInstallButton variant="card" soundEnabled={progress.soundEnabled} />

          <section className="rounded-2xl dune-card p-5" aria-labelledby="profile-update-heading">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="profile-update-heading"
                  className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0]"
                >
                  Wersja aplikacji i ikona
                </h2>
                <p className="mt-1 text-xs font-medium text-[#5C4934] dark:text-[#C8B594] leading-relaxed">
                  Pobiera najnowszą wersję aplikacji bez jej zamykania (Twój postęp nauki pozostaje bezpieczny).
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#7D684E] dark:text-[#A89B87] leading-relaxed">
                  Uwaga: systemy iOS i Android zapamiętują ikonę na pulpicie z momentu instalacji — aby zmienić samą ikonę na ekranie głównym telefonu, usuń skrót i dodaj go ponownie.
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="profile-update-btn"
                disabled={updateStatus === 'checking' || updateStatus === 'refreshing'}
                onClick={() => {
                  void handleUpdateApp();
                }}
                className="btn-3d inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-75 border border-[#075985] border-b-4 text-xs font-black text-white cursor-pointer disabled:cursor-wait"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    updateStatus === 'checking' || updateStatus === 'refreshing'
                      ? 'animate-spin'
                      : ''
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {updateStatus === 'checking'
                    ? 'Sprawdzam aktualizację...'
                    : updateStatus === 'refreshing'
                    ? 'Odświeżam aplikację...'
                    : 'Aktualizuj'}
                </span>
              </button>

              {updateStatus === 'error' && (
                <span className="text-xs font-bold text-[#BE123C] dark:text-[#FB7185]">
                  Nie udało się odświeżyć — spróbuj ponownie.
                </span>
              )}
            </div>
          </section>

          <section className="rounded-2xl dune-card p-5">
            <h2 className="font-display text-sm font-black text-[#1E1810] dark:text-[#F4ECE0]">
              Dane na urządzeniu
            </h2>
            <p className="mt-1 text-xs font-medium text-[#5C4934] dark:text-[#C8B594]">
              Możesz w dowolnym momencie wyzerować lokalny postęp nauki i zacząć od nowa.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playClickSound(progress.soundEnabled);
                  onOpenTutorial();
                }}
                className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] border border-[#B45309] border-b-3 text-xs font-black text-[#231B12] cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Samouczek z pandą</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(progress.soundEnabled);
                    setConfirmReset(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#BE123C] dark:text-[#FB7185] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Wyzeruj postępy kursu</span>
                </button>
              ) : null}
            </div>
            {confirmReset && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(progress.soundEnabled);
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="btn-3d px-3 py-1.5 rounded-xl bg-[#BE123C] hover:bg-[#9F1239] border border-[#881337] border-b-3 text-white text-xs font-black cursor-pointer"
                >
                  Potwierdź reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(progress.soundEnabled);
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#EFE4D0] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#4A3D2D] text-xs font-bold text-[#5C4934] dark:text-[#D1C1AA] cursor-pointer"
                >
                  Anuluj
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
