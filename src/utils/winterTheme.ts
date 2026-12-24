import { ThemeMode } from '../types/course';

export const THEME_CYCLE: readonly ThemeMode[] = ['light', 'dark', 'duo', 'winter'];

export function getNextThemeMode(current: ThemeMode): ThemeMode {
  const idx = THEME_CYCLE.indexOf(current);
  if (idx === -1) return 'light';
  return THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
}

export function isWinterTheme(theme: ThemeMode): boolean {
  return theme === 'winter';
}

export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'duo' || value === 'winter';
}

const ICE_CRACK_PATHS: readonly string[] = [
  'M18 2 L24 19 L14 31 L27 48 M24 19 L40 24 L48 16 M14 31 L3 36',
  'M4 14 L21 20 L27 11 L38 4 M21 20 L18 37 L31 46 M21 20 L44 33',
  'M43 6 L29 21 L34 33 L46 42 M29 21 L12 18 L4 29 M34 33 L16 45',
  'M25 3 L21 17 L32 28 L23 47 M21 17 L6 23 M32 28 L46 21',
];

/**
 * Deterministic jagged SVG path for cracked ice overlay on tiles and path nodes.
 */
export function getIceCrackPath(seed: number): string {
  const normalized = Math.abs(Math.trunc(seed)) % ICE_CRACK_PATHS.length;
  return ICE_CRACK_PATHS[normalized];
}

export interface SnowFlakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  driftPx: number;
}

/**
 * Deterministic lightweight snowflake distribution for the winter backdrop.
 */
export const WINTER_SNOWFLAKES: readonly SnowFlakeSpec[] = Array.from(
  { length: 22 },
  (_, i) => ({
    id: i,
    leftPct: ((i * 37 + 11) % 98) + 1,
    sizePx: 3 + (i % 4) * 1.4,
    durationSec: 11 + (i % 7) * 2.1,
    delaySec: -((i * 2.3) % 16),
    opacity: 0.38 + (i % 4) * 0.14,
    driftPx: (i % 2 === 0 ? 1 : -1) * (10 + (i % 5) * 6),
  })
);
