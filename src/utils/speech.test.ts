import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_SPEECH_BASE_RATE,
  DEVICE_VOICE_ONLY,
  VOICE_PRESET_CONFIG,
  computeAudioPlaybackRate,
  getSpeechVoicePreference,
  getTtsClientCacheKey,
  resolveSpeechParams,
  selectItalianVoice,
  setSpeechVoicePreference,
  shouldAttemptServerTts,
} from './speech';
import {
  BoundedTtsCache,
  TTS_MAX_TEXT_LENGTH,
  TTS_VOICE_MAP,
  buildTtsCacheKey,
  formatCooldownRemainingPl,
  parseRetryAfterMs,
  parseTtsRequest,
} from '../../server/ttsConfig';
import { createInitialProgress, loadProgress } from './courseLogic';

test('resolveSpeechParams tunes younger and male narrator presets distinctly from standard and calm', () => {
  const std = resolveSpeechParams(0.92, 'standard');
  const young = resolveSpeechParams(0.92, 'young');
  const male = resolveSpeechParams(0.92, 'male');
  const calm = resolveSpeechParams(0.92, 'calm');

  assert.equal(std.pitch, 1.0);
  assert.ok(young.pitch > std.pitch, 'Young voice preset should raise pitch');
  assert.ok(young.rate > std.rate, 'Young voice preset should feel slightly livelier');
  assert.ok(male.pitch < calm.pitch, 'Male voice preset should be distinctly lower than calm/standard');
  assert.ok(calm.pitch < std.pitch, 'Calm voice preset should lower pitch');
  assert.ok(calm.rate < std.rate, 'Calm voice preset should speak slightly slower');

  // Extreme inputs stay clamped safely
  const clampedHigh = resolveSpeechParams(2.0, 'young');
  const clampedLow = resolveSpeechParams(0.2, 'calm');
  assert.ok(clampedHigh.rate <= 1.35);
  assert.ok(clampedLow.rate >= 0.5);
});

test('selectItalianVoice prefers younger/brighter voice for young preset, male voice for male/calm, and honors explicit URI', () => {
  const voices = [
    { name: 'English US', lang: 'en-US', voiceURI: 'en-1', default: true },
    { name: 'Luca', lang: 'it-IT', voiceURI: 'it-luca' },
    { name: 'Alice', lang: 'it-IT', voiceURI: 'it-alice' },
    { name: 'Google italiano', lang: 'it-IT', voiceURI: 'it-google' },
  ];

  assert.equal(selectItalianVoice(voices, 'young')?.name, 'Alice');
  assert.equal(selectItalianVoice(voices, 'male')?.name, 'Luca');
  assert.equal(selectItalianVoice(voices, 'calm')?.name, 'Luca');
  assert.equal(selectItalianVoice(voices, 'standard')?.name, 'Google italiano');
  assert.equal(selectItalianVoice(voices, 'young', 'it-luca')?.name, 'Luca');
  assert.equal(
    selectItalianVoice([{ name: 'English', lang: 'en-US', voiceURI: 'en' }], 'young'),
    null
  );
});

test('voice preference setter and courseLogic persistence handle narrator options safely', () => {
  setSpeechVoicePreference({ preset: 'young', voiceURI: 'it-alice' });
  assert.deepEqual(getSpeechVoicePreference(), { preset: 'young', voiceURI: 'it-alice' });
  assert.equal(VOICE_PRESET_CONFIG.young.label, 'Młodsza osoba');
  assert.equal(VOICE_PRESET_CONFIG.male.label, 'Lektor męski');

  setSpeechVoicePreference({ preset: 'male', voiceURI: 'it-luca' });
  assert.deepEqual(getSpeechVoicePreference(), { preset: 'male', voiceURI: 'it-luca' });

  setSpeechVoicePreference({ preset: 'standard', voiceURI: null });
  assert.deepEqual(getSpeechVoicePreference(), { preset: 'standard', voiceURI: null });

  const initial = createInitialProgress();
  assert.equal(initial.voicePreset, 'standard');
  assert.equal(initial.voiceURI, null);

  // loadProgress hydrates saved voicePreset & voiceURI
  const prevWindow = (globalThis as unknown as { window?: unknown }).window;
  const mockStore: Record<string, string> = {
    ciaolingo_progress_v2: JSON.stringify({
      ...initial,
      voicePreset: 'male',
      voiceURI: 'it-luca',
    }),
  };
  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => mockStore[k] ?? null,
      setItem: (k: string, v: string) => {
        mockStore[k] = v;
      },
      removeItem: (k: string) => {
        delete mockStore[k];
      },
    },
  };
  try {
    const loaded = loadProgress();
    assert.equal(loaded.voicePreset, 'male');
    assert.equal(loaded.voiceURI, 'it-luca');
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as unknown as { window?: unknown }).window;
    } else {
      (globalThis as unknown as { window?: unknown }).window = prevWindow;
    }
  }
});

test('TTS_VOICE_MAP assigns 4 completely distinct studio voices for each narrator preset', () => {
  const voices = [
    TTS_VOICE_MAP.standard.voice,
    TTS_VOICE_MAP.young.voice,
    TTS_VOICE_MAP.male.voice,
    TTS_VOICE_MAP.calm.voice,
  ];
  assert.equal(new Set(voices).size, 4, 'Every preset must map to a unique TTS voice');
  assert.equal(TTS_VOICE_MAP.young.voice, 'Zephyr');
  assert.equal(TTS_VOICE_MAP.male.voice, 'Fenrir');
  assert.equal(TTS_VOICE_MAP.standard.voice, 'Kore');
  assert.equal(TTS_VOICE_MAP.calm.voice, 'Charon');
});

test('parseTtsRequest validates input cleanly and normalizes text/presets', () => {
  assert.deepEqual(parseTtsRequest({ text: '  Ciao!   Come stai? ', preset: 'male' }), {
    ok: true,
    text: 'Ciao! Come stai?',
    preset: 'male',
  });
  assert.deepEqual(parseTtsRequest({ text: 'Buongiorno', preset: 'unknown' }), {
    ok: true,
    text: 'Buongiorno',
    preset: 'standard',
  });
  assert.equal(parseTtsRequest(null).ok, false);
  assert.equal(parseTtsRequest({ text: '   ' }).ok, false);
  assert.equal(parseTtsRequest({ text: 123 }).ok, false);
  assert.equal(parseTtsRequest({ text: 'a'.repeat(TTS_MAX_TEXT_LENGTH + 1) }).ok, false);
});

test('BoundedTtsCache evicts least-recently-used entries and keys separate presets cleanly', () => {
  const cache = new BoundedTtsCache<string>(2);
  const kYoung = buildTtsCacheKey('young', 'Ciao!  Andiamo!');
  const kMale = buildTtsCacheKey('male', 'Ciao! Andiamo!');
  assert.notEqual(kYoung, kMale);
  assert.equal(getTtsClientCacheKey('young', 'Ciao!   Andiamo!'), kYoung);

  cache.set('a', '1');
  cache.set('b', '2');
  assert.equal(cache.get('a'), '1'); // refresh 'a'
  cache.set('c', '3'); // evicts 'b'
  assert.equal(cache.size, 2);
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), '1');
  assert.equal(cache.get('c'), '3');
});

test('computeAudioPlaybackRate preserves natural speed for normal audio and slows smoothly for turtle mode', () => {
  assert.equal(computeAudioPlaybackRate(), 1.0);
  assert.equal(computeAudioPlaybackRate(DEFAULT_SPEECH_BASE_RATE), 1.0);
  assert.ok(computeAudioPlaybackRate(0.68) < 0.8);
  assert.ok(computeAudioPlaybackRate(0.68) >= 0.65);
  assert.equal(computeAudioPlaybackRate(0.1), 0.65);
  assert.equal(computeAudioPlaybackRate(3.0), 1.35);
});

test('parseRetryAfterMs extracts Gemini 429 retry durations accurately and falls back safely', () => {
  const msg = '429 Rate limit exceeded. Please retry in 13h30m11s or upgrade your tier.';
  assert.equal(parseRetryAfterMs(msg), (13 * 3600 + 30 * 60 + 11) * 1000);
  assert.equal(parseRetryAfterMs('Please retry in 45.2s.'), 45_200);
  assert.equal(parseRetryAfterMs('Please retry in 2m.'), 120_000);
  assert.equal(parseRetryAfterMs('No duration here', 90_000), 90_000);
  assert.equal(parseRetryAfterMs('Please retry in 99h.'), 24 * 60 * 60 * 1000);
});

test('formatCooldownRemainingPl formats remaining time clearly in Polish', () => {
  assert.equal(formatCooldownRemainingPl(15_000), '15 s');
  assert.equal(formatCooldownRemainingPl(125_000), '3 min');
  assert.equal(formatCooldownRemainingPl(2 * 3600_000), '2 godz.');
  assert.equal(formatCooldownRemainingPl((13 * 3600 + 30 * 60) * 1000), '13 godz. 30 min');
});

test('shouldAttemptServerTts skips server requests during active cooldown or manual device override', () => {
  const now = 1_000_000;
  assert.equal(shouldAttemptServerTts(now, 0, null), true);
  assert.equal(shouldAttemptServerTts(now, now - 100, null), true);
  assert.equal(shouldAttemptServerTts(now, now + 5000, null), false);
  assert.equal(shouldAttemptServerTts(now, 0, 'it-alice'), false);
});

test('DEVICE_VOICE_ONLY locks playback strictly to built-in device speech', () => {
  assert.equal(DEVICE_VOICE_ONLY, true);
});



