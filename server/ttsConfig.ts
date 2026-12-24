export type TtsVoicePreset = 'standard' | 'young' | 'male' | 'calm';

export interface TtsVoiceConfig {
  voice: 'Kore' | 'Zephyr' | 'Fenrir' | 'Charon';
  style: string;
  language: string;
}

export const TTS_MAX_TEXT_LENGTH = 500;

export const TTS_VOICE_MAP: Record<TtsVoicePreset, TtsVoiceConfig> = {
  standard: {
    voice: 'Kore',
    style: 'Clear, natural, articulate native Italian language teacher',
    language: 'it-IT',
  },
  young: {
    voice: 'Zephyr',
    style: 'Bright, youthful, cheerful young native Italian speaker',
    language: 'it-IT',
  },
  male: {
    voice: 'Fenrir',
    style: 'Clear, warm, natural male native Italian speaker',
    language: 'it-IT',
  },
  calm: {
    voice: 'Charon',
    style: 'Calm, deep, gentle, slightly slower native Italian speaker',
    language: 'it-IT',
  },
};

export function isValidTtsPreset(value: unknown): value is TtsVoicePreset {
  return value === 'standard' || value === 'young' || value === 'male' || value === 'calm';
}

export function normalizeTtsText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export type ParseTtsResult =
  | { ok: true; text: string; preset: TtsVoicePreset }
  | { ok: false; error: string };

export function parseTtsRequest(body: unknown): ParseTtsResult {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Nieprawidłowe żądanie audio.' };
  }
  const record = body as { text?: unknown; preset?: unknown };
  if (typeof record.text !== 'string') {
    return { ok: false, error: 'Brak tekstu do odczytania.' };
  }
  const cleaned = normalizeTtsText(record.text);
  if (cleaned.length === 0) {
    return { ok: false, error: 'Tekst do odczytania jest pusty.' };
  }
  if (cleaned.length > TTS_MAX_TEXT_LENGTH) {
    return { ok: false, error: `Tekst jest zbyt długi (maks. ${TTS_MAX_TEXT_LENGTH} znaków).` };
  }
  const preset: TtsVoicePreset = isValidTtsPreset(record.preset) ? record.preset : 'standard';
  return { ok: true, text: cleaned, preset };
}

export function buildTtsCacheKey(preset: TtsVoicePreset, text: string): string {
  return `${preset}::${normalizeTtsText(text)}`;
}

export class BoundedTtsCache<T> {
  private readonly store = new Map<string, T>();

  constructor(private readonly maxEntries: number) {}

  get(key: string): T | undefined {
    const existing = this.store.get(key);
    if (existing === undefined) return undefined;
    this.store.delete(key);
    this.store.set(key, existing);
    return existing;
  }

  set(key: string, value: T): void {
    if (this.store.has(key)) {
      this.store.delete(key);
    }
    this.store.set(key, value);
    while (this.store.size > this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey === undefined) break;
      this.store.delete(oldestKey);
    }
  }

  get size(): number {
    return this.store.size;
  }
}

const DEFAULT_RETRY_AFTER_MS = 60_000;
const MAX_RETRY_AFTER_MS = 24 * 60 * 60 * 1000;

export function parseRetryAfterMs(message: string, fallbackMs = DEFAULT_RETRY_AFTER_MS): number {
  if (!message) return fallbackMs;
  const match = message.match(/retry in\s+(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+(?:\.\d+)?)s)?/i);
  if (match && (match[1] || match[2] || match[3])) {
    const hours = Number(match[1] || 0);
    const minutes = Number(match[2] || 0);
    const seconds = Number(match[3] || 0);
    const totalMs = Math.round((hours * 3600 + minutes * 60 + seconds) * 1000);
    if (totalMs > 0) {
      return Math.min(MAX_RETRY_AFTER_MS, totalMs);
    }
  }
  return fallbackMs;
}

export function formatCooldownRemainingPl(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  if (totalSec < 60) return `${totalSec} s`;
  const totalMin = Math.ceil(totalSec / 60);
  if (totalMin < 60) return `${totalMin} min`;
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return mins > 0 ? `${hours} godz. ${mins} min` : `${hours} godz.`;
}

