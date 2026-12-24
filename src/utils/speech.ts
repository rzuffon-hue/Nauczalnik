import { VoicePreset } from '../types/course';

export type { VoicePreset };

export interface SpeechResult {
  supported: boolean;
  spoken: boolean;
  message?: string;
}

export interface SpeakOptions {
  rate?: number;
  preset?: VoicePreset;
  voiceURI?: string | null;
  onStart?: () => void;
}

export interface SpeechVoicePreference {
  preset: VoicePreset;
  voiceURI: string | null;
}

export interface VoicePresetMeta {
  id: VoicePreset;
  label: string;
  description: string;
  pitch: number;
  rateMultiplier: number;
}

export const VOICE_PRESET_CONFIG: Record<VoicePreset, VoicePresetMeta> = {
  standard: {
    id: 'standard',
    label: 'Standardowy',
    description: 'Naturalny, wyraźny głos',
    pitch: 1.0,
    rateMultiplier: 1.0,
  },
  young: {
    id: 'young',
    label: 'Młodsza osoba',
    description: 'Jaśniejszy, żywszy i lżejszy głos',
    pitch: 1.32,
    rateMultiplier: 1.07,
  },
  male: {
    id: 'male',
    label: 'Lektor męski',
    description: 'Wyraźny, niższy głos męski',
    pitch: 0.72,
    rateMultiplier: 0.96,
  },
  calm: {
    id: 'calm',
    label: 'Spokojny (niższy)',
    description: 'Głębszy, nieco wolniejszy głos',
    pitch: 0.82,
    rateMultiplier: 0.89,
  },
};

export interface VoiceLike {
  name: string;
  lang: string;
  voiceURI: string;
  default?: boolean;
}

const YOUNG_VOICE_HINTS = [
  'alice',
  'federica',
  'chiara',
  'giulia',
  'sofia',
  'elisa',
  'bianca',
  'isabella',
  'aurora',
  'emma',
  'valentina',
  'sara',
  'els',
  'siri',
  'google italiano',
];

const DEEP_VOICE_HINTS = [
  'luca',
  'paolo',
  'cosimo',
  'giorgio',
  'diego',
  'lorenzo',
  'marco',
  'matteo',
  'roberto',
  'pietro',
  'riccardo',
  'tommaso',
  'andrea',
  'alessandro',
  'emanuele',
  'federico',
  'davide',
];

let activeVoicePreference: SpeechVoicePreference = {
  preset: 'standard',
  voiceURI: null,
};

let activeSpeechLang: 'it-IT' | 'en-GB' = 'it-IT';

export function setSpeechLanguage(lang: 'it-IT' | 'en-GB'): void {
  activeSpeechLang = lang;
}

export function getSpeechLanguage(): 'it-IT' | 'en-GB' {
  return activeSpeechLang;
}

export function setSpeechVoicePreference(pref: Partial<SpeechVoicePreference>): void {
  const nextPreset: VoicePreset =
    pref.preset === 'young' || pref.preset === 'male' || pref.preset === 'calm'
      ? pref.preset
      : 'standard';
  const nextURI =
    pref.voiceURI !== undefined
      ? pref.voiceURI && pref.voiceURI.trim().length > 0
        ? pref.voiceURI
        : null
      : activeVoicePreference.voiceURI;
  activeVoicePreference = {
    preset: nextPreset,
    voiceURI: nextURI,
  };
}

export function getSpeechVoicePreference(): SpeechVoicePreference {
  return { ...activeVoicePreference };
}

export function resolveSpeechParams(
  baseRate: number,
  preset: VoicePreset
): { rate: number; pitch: number } {
  const meta = VOICE_PRESET_CONFIG[preset] ?? VOICE_PRESET_CONFIG.standard;
  const rate = Math.min(1.35, Math.max(0.5, Number((baseRate * meta.rateMultiplier).toFixed(3))));
  const pitch = Math.min(2.0, Math.max(0.5, meta.pitch));
  return { rate, pitch };
}

export function selectItalianVoice<T extends VoiceLike>(
  voices: readonly T[],
  preset: VoicePreset,
  preferredVoiceURI: string | null = null
): T | null {
  if (voices.length === 0) return null;

  if (preferredVoiceURI) {
    const exact = voices.find(
      (v) => v.voiceURI === preferredVoiceURI || v.name === preferredVoiceURI
    );
    if (exact) return exact;
  }

  const prefix = activeSpeechLang.toLowerCase().startsWith('en') ? 'en' : 'it';
  const matchingVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matchingVoices.length === 0) return null;
  const italianVoices = matchingVoices;

  const scoreVoice = (voice: T): number => {
    const lower = voice.name.toLowerCase();
    let score = voice.default ? 1 : 0;
    if (preset === 'young') {
      if (YOUNG_VOICE_HINTS.some((hint) => lower.includes(hint))) score += 10;
      if (DEEP_VOICE_HINTS.some((hint) => lower.includes(hint))) score -= 5;
      if (lower.includes('female') || lower.includes('donna') || lower.includes('ragazza')) {
        score += 6;
      }
      if (lower.includes('enhanced') || lower.includes('premium') || lower.includes('neural')) {
        score += 2;
      }
    } else if (preset === 'male' || preset === 'calm') {
      if (DEEP_VOICE_HINTS.some((hint) => lower.includes(hint))) score += 12;
      if (YOUNG_VOICE_HINTS.some((hint) => lower.includes(hint))) score -= 5;
      if (lower.includes('male') || lower.includes('uomo') || lower.includes('ragazzo')) score += 8;
      if (lower.includes('female') || lower.includes('donna')) score -= 6;
      if (lower.includes('enhanced') || lower.includes('premium') || lower.includes('neural')) {
        score += 2;
      }
    } else {
      if (lower.includes('enhanced') || lower.includes('premium') || lower.includes('neural')) {
        score += 4;
      }
      if (lower.includes('google italiano')) score += 3;
    }
    return score;
  };

  return [...italianVoices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? italianVoices[0];
}

export function getAvailableItalianVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  try {
    const voices = window.speechSynthesis.getVoices();
    const seen = new Set<string>();
    return voices
      .filter((v) => v.lang.toLowerCase().startsWith('it'))
      .filter((v) => {
        const key = v.voiceURI || v.name;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return [];
  }
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionConstructor() !== null;
}

export const DEFAULT_SPEECH_BASE_RATE = 0.92;
const TTS_CLIENT_CACHE_MAX = 150;
const TTS_FETCH_TIMEOUT_MS = 12_000;

interface CachedClientAudio {
  buffer: ArrayBuffer;
  objectUrl: string;
}

const clientAudioCache = new Map<string, CachedClientAudio>();
let activeSpeechSeq = 0;
let activeFetchAbort: AbortController | null = null;
let sharedAudioEl: HTMLAudioElement | null = null;
let sharedAudioCtx: AudioContext | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let activeFinishCallback: (() => void) | null = null;

export function getTtsClientCacheKey(preset: VoicePreset, text: string): string {
  return `${preset}::${text.replace(/\s+/g, ' ').trim()}`;
}

export function computeAudioPlaybackRate(requestedRate?: number): number {
  const effective = requestedRate ?? DEFAULT_SPEECH_BASE_RATE;
  return Math.min(1.35, Math.max(0.65, Number((effective / DEFAULT_SPEECH_BASE_RATE).toFixed(2))));
}

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (sharedAudioCtx) return sharedAudioCtx;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    sharedAudioCtx = new Ctor();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function unlockAudioForGesture(): void {
  const ctx = getSharedAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

function getSharedAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof window.Audio === 'undefined') return null;
  if (!sharedAudioEl) {
    sharedAudioEl = new window.Audio();
    sharedAudioEl.preload = 'auto';
  }
  return sharedAudioEl;
}

function setClientCachedAudio(key: string, buffer: ArrayBuffer): CachedClientAudio {
  const existing = clientAudioCache.get(key);
  if (existing) {
    clientAudioCache.delete(key);
    clientAudioCache.set(key, existing);
    return existing;
  }
  const blob = new Blob([buffer], { type: 'audio/wav' });
  const objectUrl = URL.createObjectURL(blob);
  const entry: CachedClientAudio = { buffer, objectUrl };
  clientAudioCache.set(key, entry);
  while (clientAudioCache.size > TTS_CLIENT_CACHE_MAX) {
    const oldestKey = clientAudioCache.keys().next().value;
    if (oldestKey === undefined) break;
    const oldest = clientAudioCache.get(oldestKey);
    if (oldest) {
      try {
        URL.revokeObjectURL(oldest.objectUrl);
      } catch {
        // Ignore revoke errors
      }
    }
    clientAudioCache.delete(oldestKey);
  }
  return entry;
}

function getClientCachedAudio(key: string): CachedClientAudio | undefined {
  const existing = clientAudioCache.get(key);
  if (!existing) return undefined;
  clientAudioCache.delete(key);
  clientAudioCache.set(key, existing);
  return existing;
}

function stopCurrentPlaybackOnly(): void {
  if (activeFetchAbort) {
    activeFetchAbort.abort();
    activeFetchAbort = null;
  }
  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
      // Ignore already-stopped source
    }
    activeBufferSource = null;
  }
  if (sharedAudioEl) {
    try {
      sharedAudioEl.onended = null;
      sharedAudioEl.onerror = null;
      sharedAudioEl.pause();
      sharedAudioEl.currentTime = 0;
    } catch {
      // Ignore element cleanup errors
    }
  }
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

export function stopAllSpeech(): void {
  activeSpeechSeq += 1;
  stopCurrentPlaybackOnly();
  const prevFinish = activeFinishCallback;
  activeFinishCallback = null;
  prevFinish?.();
}

function speakViaBrowserSynth(
  text: string,
  seq: number,
  preset: VoicePreset,
  preferredVoiceURI: string | null,
  baseRate: number,
  onStart?: () => void,
  onEnd?: () => void
): SpeechResult {
  if (!isSpeechSupported()) {
    if (seq === activeSpeechSeq) {
      onEnd?.();
    }
    return {
      supported: false,
      spoken: false,
      message:
        'Synteza mowy it-IT nie jest obsługiwana w tej przeglądarce. Skorzystaj z zapisu fonetycznego.',
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = activeSpeechLang;

    const { rate, pitch } = resolveSpeechParams(baseRate, preset);
    utterance.rate = rate;
    utterance.pitch = pitch;

    const voices = window.speechSynthesis.getVoices();
    const chosenVoice = selectItalianVoice(voices, preset, preferredVoiceURI);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      if (activeFinishCallback === finish) {
        activeFinishCallback = null;
      }
      onEnd?.();
    };
    activeFinishCallback = finish;

    const fallbackMs = rate < 0.75 ? 7000 : 4500;
    const timer = window.setTimeout(finish, fallbackMs);

    utterance.onend = finish;
    utterance.onerror = finish;

    onStart?.();
    window.speechSynthesis.speak(utterance);
    return {
      supported: true,
      spoken: true,
    };
  } catch {
    onEnd?.();
    return {
      supported: false,
      spoken: false,
      message: 'Nie udało się uruchomić audio. Sprawdź zapis fonetyczny poniżej.',
    };
  }
}

async function playWithAudioContextFallback(
  buffer: ArrayBuffer,
  playbackRate: number,
  seq: number,
  finish: () => void,
  onStart?: () => void
): Promise<boolean> {
  const ctx = getSharedAudioContext();
  if (!ctx) return false;
  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (seq !== activeSpeechSeq) return true;
    const decoded = await ctx.decodeAudioData(buffer.slice(0));
    if (seq !== activeSpeechSeq) return true;
    const source = ctx.createBufferSource();
    source.buffer = decoded;
    source.playbackRate.value = playbackRate;
    source.connect(ctx.destination);
    activeBufferSource = source;
    source.onended = () => {
      if (activeBufferSource === source) {
        activeBufferSource = null;
      }
      finish();
    };
    onStart?.();
    source.start(0);
    return true;
  } catch {
    return false;
  }
}

function playCachedWav(
  entry: CachedClientAudio,
  playbackRate: number,
  seq: number,
  text: string,
  preset: VoicePreset,
  preferredVoiceURI: string | null,
  baseRate: number,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (seq !== activeSpeechSeq) return;

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    if (activeFinishCallback === finish) {
      activeFinishCallback = null;
    }
    onEnd?.();
  };
  activeFinishCallback = finish;

  const audio = getSharedAudioElement();
  if (!audio) {
    void playWithAudioContextFallback(entry.buffer, playbackRate, seq, finish, onStart).then(
      (played) => {
        if (!played && seq === activeSpeechSeq) {
          speakViaBrowserSynth(text, seq, preset, preferredVoiceURI, baseRate, onStart, onEnd);
        }
      }
    );
    return;
  }

  audio.src = entry.objectUrl;
  audio.playbackRate = playbackRate;
  const pitchSafeAudio = audio as HTMLAudioElement & {
    preservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
    mozPreservesPitch?: boolean;
  };
  pitchSafeAudio.preservesPitch = true;
  pitchSafeAudio.webkitPreservesPitch = true;
  pitchSafeAudio.mozPreservesPitch = true;

  audio.onended = () => finish();
  audio.onerror = () => {
    if (seq !== activeSpeechSeq) return;
    void playWithAudioContextFallback(entry.buffer, playbackRate, seq, finish, onStart).then(
      (played) => {
        if (!played && seq === activeSpeechSeq) {
          speakViaBrowserSynth(text, seq, preset, preferredVoiceURI, baseRate, onStart, onEnd);
        }
      }
    );
  };

  onStart?.();
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      if (seq !== activeSpeechSeq) return;
      void playWithAudioContextFallback(entry.buffer, playbackRate, seq, finish, undefined).then(
        (played) => {
          if (!played && seq === activeSpeechSeq) {
            speakViaBrowserSynth(text, seq, preset, preferredVoiceURI, baseRate, onStart, onEnd);
          }
        }
      );
    });
  }
}

const TTS_COOLDOWN_STORAGE_KEY = 'ciaolingo_tts_cooldown_until_v1';

export interface TtsQuotaStatus {
  quotaLimited: boolean;
  retryUntil: number | null;
}

let ttsCooldownUntil = 0;
let ttsStatusSynced = false;
const ttsQuotaListeners = new Set<(status: TtsQuotaStatus) => void>();

function readStoredCooldownUntil(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.sessionStorage?.getItem(TTS_COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > Date.now() ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredCooldownUntil(until: number): void {
  if (typeof window === 'undefined') return;
  try {
    if (until > Date.now()) {
      window.sessionStorage?.setItem(TTS_COOLDOWN_STORAGE_KEY, String(until));
    } else {
      window.sessionStorage?.removeItem(TTS_COOLDOWN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function notifyTtsQuotaListeners(): void {
  const status = getTtsQuotaStatus();
  for (const listener of ttsQuotaListeners) {
    listener(status);
  }
}

export function setTtsCooldownUntil(until: number): void {
  const next = Number.isFinite(until) && until > Date.now() ? until : 0;
  const changed = next !== ttsCooldownUntil;
  ttsCooldownUntil = next;
  writeStoredCooldownUntil(next);
  if (changed) {
    notifyTtsQuotaListeners();
  }
}

export function getTtsQuotaStatus(): TtsQuotaStatus {
  const effective = Math.max(ttsCooldownUntil, readStoredCooldownUntil());
  if (effective > Date.now()) {
    ttsCooldownUntil = effective;
    return { quotaLimited: true, retryUntil: effective };
  }
  if (ttsCooldownUntil !== 0) {
    ttsCooldownUntil = 0;
    writeStoredCooldownUntil(0);
  }
  return { quotaLimited: false, retryUntil: null };
}

export function subscribeTtsQuotaStatus(listener: (status: TtsQuotaStatus) => void): () => void {
  ttsQuotaListeners.add(listener);
  return () => {
    ttsQuotaListeners.delete(listener);
  };
}

export function shouldAttemptServerTts(
  nowMs: number,
  cooldownUntilMs: number,
  preferredVoiceURI: string | null
): boolean {
  if (preferredVoiceURI) return false;
  return cooldownUntilMs <= nowMs;
}

export async function syncTtsStatus(force = false): Promise<TtsQuotaStatus> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return getTtsQuotaStatus();
  }
  if (ttsStatusSynced && !force) {
    return getTtsQuotaStatus();
  }
  ttsStatusSynced = true;
  try {
    const res = await fetch('/api/tts/status');
    if (!res.ok) return getTtsQuotaStatus();
    const data = (await res.json()) as {
      available?: boolean;
      quotaLimited?: boolean;
      retryUntil?: number | null;
    };
    if (data.available === false) {
      setTtsCooldownUntil(Date.now() + 5 * 60_000);
    } else if (data.quotaLimited && typeof data.retryUntil === 'number') {
      setTtsCooldownUntil(data.retryUntil);
    } else if (data.quotaLimited === false) {
      setTtsCooldownUntil(0);
    }
  } catch {
    // Ignore transient offline status checks
  }
  return getTtsQuotaStatus();
}

export const DEVICE_VOICE_ONLY = true;

export function speakItalian(
  text: string,
  onEnd?: () => void,
  options?: SpeakOptions
): SpeechResult {
  if (typeof window === 'undefined') {
    onEnd?.();
    return {
      supported: false,
      spoken: false,
      message: 'Audio jest dostępne tylko w przeglądarce.',
    };
  }

  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    onEnd?.();
    return { supported: true, spoken: false };
  }

  const baseRate = options?.rate ?? DEFAULT_SPEECH_BASE_RATE;
  const onStart = options?.onStart;

  // Cancel any prior audio or fetch and advance sequence.
  const prevFinish = activeFinishCallback;
  activeFinishCallback = null;
  activeSpeechSeq += 1;
  const seq = activeSpeechSeq;
  stopCurrentPlaybackOnly();
  prevFinish?.();

  // Locked to the device's built-in Italian voice for instant, offline, zero-error playback.
  if (DEVICE_VOICE_ONLY) {
    return speakViaBrowserSynth(normalized, seq, 'standard', null, baseRate, onStart, onEnd);
  }

  const preset = options?.preset ?? activeVoicePreference.preset;
  const preferredVoiceURI =
    options?.voiceURI !== undefined ? options.voiceURI : activeVoicePreference.voiceURI;
  const playbackRate = computeAudioPlaybackRate(baseRate);

  // If the user explicitly chose a specific device voice from the dropdown, honor it directly.
  if (preferredVoiceURI) {
    return speakViaBrowserSynth(normalized, seq, preset, preferredVoiceURI, baseRate, onStart, onEnd);
  }

  // Unlock AudioContext inside the user gesture for reliable iOS Safari playback after fetch.
  unlockAudioForGesture();

  const cacheKey = getTtsClientCacheKey(preset, normalized);
  const cached = getClientCachedAudio(cacheKey);
  if (cached) {
    playCachedWav(
      cached,
      playbackRate,
      seq,
      normalized,
      preset,
      null,
      baseRate,
      onStart,
      onEnd
    );
    return { supported: true, spoken: true };
  }

  // Skip upstream request immediately when studio TTS quota is in cooldown so clicks never spam 429s.
  const quota = getTtsQuotaStatus();
  if (!shouldAttemptServerTts(Date.now(), quota.retryUntil ?? 0, null)) {
    return speakViaBrowserSynth(normalized, seq, preset, null, baseRate, onStart, onEnd);
  }

  // Fetch distinct studio narrator WAV from /api/tts; fall back gracefully to browser synth if offline/unavailable.
  if (typeof fetch === 'function') {
    const controller = new AbortController();
    activeFetchAbort = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), TTS_FETCH_TIMEOUT_MS);

    void fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: normalized, preset }),
      signal: controller.signal,
    })
      .then(async (res) => {
        window.clearTimeout(timeoutId);
        if (!res.ok) {
          if (res.status === 429 || res.status === 503) {
            try {
              const payload = (await res.json()) as {
                code?: string;
                retryAfterMs?: number;
                retryUntil?: number;
              };
              if (payload.code === 'TTS_QUOTA_EXCEEDED' || payload.code === 'TTS_UNAVAILABLE') {
                const nextUntil =
                  typeof payload.retryUntil === 'number'
                    ? payload.retryUntil
                    : Date.now() + (typeof payload.retryAfterMs === 'number' ? payload.retryAfterMs : 60 * 60_000);
                setTtsCooldownUntil(nextUntil);
              }
            } catch {
              if (res.status === 503) {
                setTtsCooldownUntil(Date.now() + 5 * 60_000);
              }
            }
          }
          throw new Error(`TTS HTTP ${res.status}`);
        }
        const buffer = await res.arrayBuffer();
        if (buffer.byteLength < 64) {
          throw new Error('TTS buffer too small');
        }
        if (activeFetchAbort === controller) {
          activeFetchAbort = null;
        }
        const entry = setClientCachedAudio(cacheKey, buffer);
        if (seq !== activeSpeechSeq) return;
        playCachedWav(
          entry,
          playbackRate,
          seq,
          normalized,
          preset,
          null,
          baseRate,
          onStart,
          onEnd
        );
      })
      .catch(() => {
        window.clearTimeout(timeoutId);
        if (activeFetchAbort === controller) {
          activeFetchAbort = null;
        }
        if (seq !== activeSpeechSeq) return;
        speakViaBrowserSynth(normalized, seq, preset, null, baseRate, onStart, onEnd);
      });

    return { supported: true, spoken: true };
  }

  return speakViaBrowserSynth(normalized, seq, preset, null, baseRate, onStart, onEnd);
}

export interface RecognitionSession {
  supported: boolean;
  stop: () => void;
  abort: () => void;
}

export function startItalianRecognition(callbacks: {
  onStart?: () => void;
  onResult: (transcripts: string[], isFinal: boolean) => void;
  onError: (message: string) => void;
  onEnd?: () => void;
}): RecognitionSession {
  const RecognitionCtor = getRecognitionConstructor();
  if (!RecognitionCtor) {
    callbacks.onError(
      'Rozpoznawanie mowy przez mikrofon nie jest obsługiwane w tej przeglądarce. Możesz kliknąć „Nie mogę teraz mówić”.'
    );
    callbacks.onEnd?.();
    return {
      supported: false,
      stop: () => {},
      abort: () => {},
    };
  }

  try {
    stopAllSpeech();

    const recognition = new RecognitionCtor();
    recognition.lang = activeSpeechLang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 3;

    let ended = false;
    const notifyEnd = () => {
      if (ended) return;
      ended = true;
      callbacks.onEnd?.();
    };

    recognition.onstart = () => {
      callbacks.onStart?.();
    };

    recognition.onresult = (event) => {
      const transcripts: string[] = [];
      let anyFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) anyFinal = true;
        for (let alt = 0; alt < result.length; alt++) {
          const text = result[alt]?.transcript?.trim();
          if (text && !transcripts.includes(text)) {
            transcripts.push(text);
          }
        }
      }
      if (transcripts.length > 0) {
        callbacks.onResult(transcripts, anyFinal);
      }
    };

    recognition.onerror = (event) => {
      const code = event.error;
      if (code === 'aborted') {
        notifyEnd();
        return;
      }
      let message = 'Nie udało się rozpoznać mowy. Spróbuj ponownie.';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        message =
          'Brak dostępu do mikrofonu. Zezwól na mikrofon w ustawieniach przeglądarki lub kliknij „Nie mogę teraz mówić”.';
      } else if (code === 'no-speech') {
        message = 'Nie usłyszano głosu. Naciśnij przycisk i powiedz zwrot głośniej.';
      } else if (code === 'audio-capture') {
        message = 'Nie wykryto sprawnego mikrofonu na urządzeniu.';
      } else if (code === 'network') {
        message = 'Rozpoznawanie mowy wymaga połączenia z siecią. Spróbuj ponownie lub pomiń zadanie.';
      }
      callbacks.onError(message);
      notifyEnd();
    };

    recognition.onend = () => {
      notifyEnd();
    };

    recognition.start();

    return {
      supported: true,
      stop: () => {
        try {
          recognition.stop();
        } catch {
          notifyEnd();
        }
      },
      abort: () => {
        try {
          recognition.abort();
        } catch {
          notifyEnd();
        }
      },
    };
  } catch {
    callbacks.onError(
      'Nie udało się uruchomić mikrofonu. Sprawdź uprawnienia lub pomiń to ćwiczenie.'
    );
    callbacks.onEnd?.();
    return {
      supported: false,
      stop: () => {},
      abort: () => {},
    };
  }
}
