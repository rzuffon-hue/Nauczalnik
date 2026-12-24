import React, { useState } from 'react';
import { ArrowRight, Globe2, Lock, Moon, Snowflake, Sparkles, Sun, UserCheck } from 'lucide-react';
import { AvatarTone, CourseLanguageId, ThemeMode, UserProfile } from '../types/course';
import { COURSES_CATALOG } from '../data/coursesCatalog';
import { createUserProfile, normalizeUsername } from '../utils/profileLogic';
import { playClickSound } from '../utils/soundEffects';
import { CourseFlagBadge } from './CourseFlagBadge';
import { MascotSvg } from './MascotSvg';

interface StartupSplashProps {
  message?: string;
}

export const StartupSplash: React.FC<StartupSplashProps> = ({
  message = 'Ładowanie Nauczalnika i Twoich lekcji...',
}) => {
  return (
    <div
      role="status"
      aria-label="Ładowanie aplikacji Nauczalnik"
      className="min-h-screen flex flex-col items-center justify-center p-6 dune-canvas text-center"
    >
      <MascotSvg mood="normal" className="w-44 h-44" />
      <h1 className="mt-3 font-display text-3xl sm:text-4xl font-black tracking-[0.08em] uppercase text-[#9E491B] dark:text-[#F59E0B]">
        Nauczalnik
      </h1>
      <p className="mt-2.5 text-sm font-semibold text-[#5C4934] dark:text-[#C8B594]">
        {message}
      </p>
      <div className="mt-6 w-56 h-2.5 rounded-full bg-[#E5D8C1] dark:bg-[#262019] border border-[#BBA47E] dark:border-[#3A3024] overflow-hidden">
        <div className="h-full w-2/3 rounded-full bg-[#C2621A] dark:bg-[#F59E0B] transition-all duration-500" />
      </div>
    </div>
  );
};

interface LoginScreenProps {
  theme: ThemeMode;
  soundEnabled: boolean;
  activeCourseId: CourseLanguageId;
  onToggleTheme: () => void;
  onOpenCourses: () => void;
  onLogin: (profile: UserProfile) => void;
}

const TONE_SWATCHES: Array<{ id: AvatarTone; label: string; bg: string }> = [
  { id: 'emerald', label: 'Szmaragdowy', bg: 'bg-[#15803D]' },
  { id: 'sky', label: 'Błękitny', bg: 'bg-[#0284C7]' },
  { id: 'amber', label: 'Przyprawowy', bg: 'bg-[#C2621A]' },
  { id: 'violet', label: 'Fioletowy', bg: 'bg-[#7C3AED]' },
  { id: 'rose', label: 'Malinowy', bg: 'bg-[#BE123C]' },
];

export const LoginScreen: React.FC<LoginScreenProps> = ({
  theme,
  soundEnabled,
  activeCourseId,
  onToggleTheme,
  onOpenCourses,
  onLogin,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [avatarTone, setAvatarTone] = useState<AvatarTone>('amber');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (trimmed.length < 2) {
      setErrorMsg('Wpisz swoje imię lub pseudonim (minimum 2 znaki).');
      return;
    }
    playClickSound(soundEnabled);
    setErrorMsg(null);
    onLogin({ ...createUserProfile(trimmed, username, avatarTone), activeCourseId });
  };

  const handleGuestLogin = () => {
    playClickSound(soundEnabled);
    onLogin({ ...createUserProfile('Gość', 'gosc', avatarTone), activeCourseId });
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col dune-canvas text-[#1E1810] dark:text-[#F4ECE0]">
      <header className="max-w-5xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/icon.svg"
            alt=""
            className="w-8 h-8 rounded-lg border border-[#BBA47E] dark:border-[#3A3024] shrink-0"
            aria-hidden="true"
          />
          <span className="font-display text-lg font-black tracking-[0.07em] uppercase text-[#9E491B] dark:text-[#F59E0B]">
            Nauczalnik
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playClickSound(soundEnabled);
              onOpenCourses();
            }}
            className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF5EA] dark:bg-[#201A15] border border-[#BBA47E] dark:border-[#3A3024] border-b-3 text-xs font-extrabold text-[#1E1810] dark:text-[#F4ECE0] cursor-pointer"
          >
            <Globe2 className="w-4 h-4 text-[#15803D] dark:text-[#34D399]" aria-hidden="true" />
            <span>Kursy</span>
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
            className="btn-3d inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#FAF5EA] dark:bg-[#201A15] border border-[#BBA47E] dark:border-[#3A3024] border-b-3 cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-[#5C4934]" aria-hidden="true" />
            ) : theme === 'dark' ? (
              <Sparkles className="w-4 h-4 text-[#58CC02]" aria-hidden="true" />
            ) : theme === 'duo' ? (
              <Snowflake className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4 text-[#FF9600]" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Panda (Large & Background-Free) */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <div className="inline-flex justify-center lg:justify-start">
              <MascotSvg mood="normal" className="w-48 h-48 sm:w-60 sm:h-60" />
            </div>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl font-black tracking-tight text-[#1E1810] dark:text-[#F4ECE0] text-balance">
              Ucz się języków z pandą w{' '}
              <span className="text-[#C2621A] dark:text-[#F59E0B]">Nauczalniku</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base font-medium text-[#5C4934] dark:text-[#C8B594] leading-relaxed max-w-md mx-auto lg:mx-0">
              Krótkie lekcje, dialogi w pustynnym rytmie, wymowa i system żyć. Wszystko działa na Twoim urządzeniu — nawet bez internetu.
            </p>

            {/* Quick Course Preview Strip */}
            <div className="mt-6 rounded-2xl dune-card p-4 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold tracking-wider uppercase text-[#7D684E] dark:text-[#B8A58C]">
                  Dostępne i planowane kursy
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    onOpenCourses();
                  }}
                  className="text-xs font-black text-[#C2621A] dark:text-[#F59E0B] hover:underline cursor-pointer"
                >
                  Zobacz wszystkie
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {COURSES_CATALOG.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      onOpenCourses();
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      c.active
                        ? 'bg-[#C2621A] border-[#9A481B] text-[#FAF5EA]'
                        : 'bg-[#F4ECDC] dark:bg-[#221C16] border-[#C8B594] dark:border-[#3A3024] text-[#7D684E] dark:text-[#B8A58C]'
                    }`}
                  >
                    <CourseFlagBadge courseId={c.id} className="w-5 h-3.5" />
                    <span>{c.namePl}</span>
                    {!c.active && <Lock className="w-3 h-3" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Login Card */}
          <div className="lg:col-span-6">
            <section
              aria-labelledby="login-card-title"
              className="rounded-3xl dune-card p-6 sm:p-8"
            >
              <h2
                id="login-card-title"
                className="font-display text-2xl font-black text-[#1E1810] dark:text-[#F4ECE0]"
              >
                Zaloguj się do profilu
              </h2>
              <p className="mt-1 text-sm font-medium text-[#5C4934] dark:text-[#C8B594]">
                Utwórz swój profil ucznia na tym urządzeniu, aby śledzić serię, XP i odznaki.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="login-display-name"
                    className="block text-xs font-bold text-[#5C4934] dark:text-[#C8B594] mb-1.5"
                  >
                    Imię lub pseudonim
                  </label>
                  <input
                    id="login-display-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="np. Kamil"
                    maxLength={32}
                    autoComplete="name"
                    className="w-full px-4 py-3 rounded-xl bg-[#F4ECDC] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#4A3D2D] text-base sm:text-sm font-semibold text-[#1E1810] dark:text-[#F4ECE0] placeholder:text-[#8E7554] focus:outline-2 focus:outline-[#C2621A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-xs font-bold text-[#5C4934] dark:text-[#C8B594] mb-1.5"
                  >
                    Identyfikator profilu (opcjonalnie)
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={`@${normalizeUsername(displayName || 'uczen')}`}
                    maxLength={24}
                    autoComplete="username"
                    className="w-full px-4 py-3 rounded-xl bg-[#F4ECDC] dark:bg-[#221C16] border border-[#BBA47E] dark:border-[#4A3D2D] text-base sm:text-sm font-semibold text-[#1E1810] dark:text-[#F4ECE0] placeholder:text-[#8E7554] focus:outline-2 focus:outline-[#C2621A]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-bold text-[#5C4934] dark:text-[#C8B594] mb-2">
                    Akcent Twojego profilu
                  </span>
                  <div className="flex items-center gap-2.5">
                    {TONE_SWATCHES.map((swatch) => {
                      const active = avatarTone === swatch.id;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            setAvatarTone(swatch.id);
                          }}
                          aria-label={`Wybierz kolor ${swatch.label}`}
                          aria-pressed={active}
                          className={`w-9 h-9 rounded-full ${swatch.bg} cursor-pointer transition-transform ${
                            active
                              ? 'ring-3 ring-offset-2 ring-[#231B12] dark:ring-[#F4ECE0] dark:ring-offset-[#171310] scale-110'
                              : 'opacity-80 hover:opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-bold text-[#BE123C] dark:text-[#FB7185]">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-2 space-y-2.5">
                  <button
                    type="submit"
                    className="btn-3d w-full py-3.5 px-5 rounded-2xl bg-[#C2621A] hover:bg-[#A85314] border border-[#7C3A0D] border-b-4 text-[#FAF5EA] font-black text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Zaloguj się i zacznij naukę</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleGuestLogin}
                    className="btn-3d w-full py-3 px-5 rounded-2xl bg-[#F4ECDC] hover:bg-[#EADDC4] dark:bg-[#221C16] dark:hover:bg-[#2C241C] border border-[#BBA47E] dark:border-[#4A3D2D] border-b-4 text-[#1E1810] dark:text-[#F4ECE0] font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Kontynuuj jako gość</span>
                  </button>
                </div>
              </form>

              <p className="mt-4 text-center text-xs text-[#7D684E] dark:text-[#B8A58C]">
                Profil i postępy są zapisywane lokalnie na Twoim urządzeniu.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};
