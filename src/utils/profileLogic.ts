import {
  AchievementItem,
  AvatarTone,
  CourseModule,
  UserProfile,
  UserProgress,
} from '../types/course';
import { getModuleProgress, getTodayIsoDate } from './courseLogic';

export const PROFILE_STORAGE_KEY = 'nauczalnik_profile_v1';

const AVATAR_TONES: AvatarTone[] = ['emerald', 'sky', 'amber', 'violet', 'rose'];

export function normalizeUsername(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_]/g, '');
  return cleaned.length > 0 ? cleaned.slice(0, 20) : 'uczen';
}

export function createUserProfile(
  displayName: string,
  usernameInput?: string,
  avatarTone: AvatarTone = 'emerald',
  now: Date = new Date()
): UserProfile {
  const cleanName = displayName.trim().slice(0, 32) || 'Uczeń';
  const cleanHandle = normalizeUsername(usernameInput?.trim() || cleanName);
  return {
    displayName: cleanName,
    username: cleanHandle,
    avatarTone: AVATAR_TONES.includes(avatarTone) ? avatarTone : 'emerald',
    joinedAt: getTodayIsoDate(now),
    activeCourseId: 'it',
    companionId: 'panda',
  };
}

export function loadProfile(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (typeof parsed.displayName !== 'string' || !parsed.displayName.trim()) {
      return null;
    }
    return {
      displayName: parsed.displayName.trim().slice(0, 32),
      username:
        typeof parsed.username === 'string' && parsed.username.trim()
          ? normalizeUsername(parsed.username)
          : normalizeUsername(parsed.displayName),
      avatarTone: AVATAR_TONES.includes(parsed.avatarTone as AvatarTone)
        ? (parsed.avatarTone as AvatarTone)
        : 'emerald',
      joinedAt:
        typeof parsed.joinedAt === 'string' ? parsed.joinedAt : getTodayIsoDate(),
      activeCourseId: parsed.activeCourseId === 'en' ? 'en' : 'it',
      companionId:
        typeof parsed.companionId === 'string' && parsed.companionId.trim()
          ? parsed.companionId.trim()
          : 'panda',
    };
  } catch {
    return null;
  }
}

export function saveProfile(profile: UserProfile | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!profile) {
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    }
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

export function formatJoinDatePl(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const months = [
    'styczeń',
    'luty',
    'marzec',
    'kwiecień',
    'maj',
    'czerwiec',
    'lipiec',
    'sierpień',
    'wrzesień',
    'październik',
    'listopad',
    'grudzień',
  ];
  const monthName = months[monthIdx];
  return monthName ? `${monthName} ${year}` : isoDate;
}

export function getAverageAccuracy(progress: UserProgress): number | null {
  const values = Object.values(progress.nodeBestAccuracy);
  if (values.length === 0) return null;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / values.length);
}

export function computeAchievements(
  progress: UserProgress,
  modules: CourseModule[]
): AchievementItem[] {
  const completedCount = progress.completedNodeIds.length;
  const perfectCount = Object.values(progress.nodeBestAccuracy).filter(
    (acc) => acc === 100
  ).length;
  const firstMod = modules[0];
  const mod1Stats = firstMod
    ? getModuleProgress(firstMod, progress)
    : { completed: 0, total: 8, percent: 0 };

  return [
    {
      id: 'first-lesson',
      title: 'Pierwszy krok',
      description: 'Ukończ pierwszą lekcję lub historię',
      current: Math.min(1, completedCount),
      target: 1,
      unlocked: completedCount >= 1,
    },
    {
      id: 'streak-7',
      title: 'Płomień wytrwałości',
      description: 'Utrzymaj serię nauki przez 7 dni z rzędu',
      current: Math.min(7, progress.streak),
      target: 7,
      unlocked: progress.streak >= 7,
    },
    {
      id: 'xp-100',
      title: 'Kolekcjoner XP',
      description: 'Zdobądź łącznie 100 punktów XP',
      current: Math.min(100, progress.xp),
      target: 100,
      unlocked: progress.xp >= 100,
    },
    {
      id: 'perfectionist',
      title: 'Perfekcjonista',
      description: 'Zdobądź 100% dokładności w 3 lekcjach',
      current: Math.min(3, perfectCount),
      target: 3,
      unlocked: perfectCount >= 3,
    },
    {
      id: 'module-1-master',
      title: 'Mistrz podstaw',
      description: 'Ukończ wszystkie kroki w Module 1',
      current: mod1Stats.completed,
      target: mod1Stats.total,
      unlocked: mod1Stats.total > 0 && mod1Stats.completed >= mod1Stats.total,
    },
    {
      id: 'legendary-master',
      title: 'Legenda włoskiego',
      description: 'Zdobądź Poziom Legendarny w 3 lekcjach',
      current: Math.min(3, progress.legendaryNodeIds.length),
      target: 3,
      unlocked: progress.legendaryNodeIds.length >= 3,
    },
  ];
}
