import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import {
  BoundedTtsCache,
  TTS_VOICE_MAP,
  buildTtsCacheKey,
  parseRetryAfterMs,
  parseTtsRequest,
} from './server/ttsConfig';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta (@google/genai 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsCache = new BoundedTtsCache<Buffer>(250);
const inFlightTts = new Map<string, Promise<Buffer>>();

// Persistent disk cache so precious Free Tier quota is never spent twice on the same phrase.
const TTS_DISK_CACHE_DIR = path.resolve(__dirname, '.tts-cache');
try {
  fs.mkdirSync(TTS_DISK_CACHE_DIR, { recursive: true });
} catch {
  // Ignore if filesystem is read-only; in-memory cache still operates.
}

function getDiskCachePath(cacheKey: string): string | null {
  const hash = crypto.createHash('sha256').update(cacheKey).digest('hex');
  const resolved = path.resolve(TTS_DISK_CACHE_DIR, `${hash}.wav`);
  if (!resolved.startsWith(TTS_DISK_CACHE_DIR + path.sep)) return null;
  return resolved;
}

function readDiskCache(cacheKey: string): Buffer | null {
  const filePath = getDiskCachePath(cacheKey);
  if (!filePath) return null;
  try {
    if (!fs.existsSync(filePath)) return null;
    const data = fs.readFileSync(filePath);
    return data.length > 64 ? data : null;
  } catch {
    return null;
  }
}

function writeDiskCache(cacheKey: string, wav: Buffer): void {
  const filePath = getDiskCachePath(cacheKey);
  if (!filePath) return;
  try {
    fs.writeFileSync(filePath, wav);
  } catch {
    // Ignore disk write failures on read-only environments.
  }
}

// Circuit breaker for upstream 429 quota limits so we don't keep hammering Gemini or spamming logs.
let quotaBlockedUntil = 0;

function getQuotaStatus() {
  const now = Date.now();
  const remainingMs = Math.max(0, quotaBlockedUntil - now);
  return {
    quotaLimited: remainingMs > 0,
    retryAfterMs: remainingMs,
    retryUntil: remainingMs > 0 ? quotaBlockedUntil : null,
  };
}

// Simple per-IP sliding window rate guard (60 requests per 60 seconds).
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 60;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  // Prevent unbounded growth if many distinct IPs connect over time.
  if (ipHits.size > 1000) {
    for (const [k, list] of ipHits.entries()) {
      const kept = list.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (kept.length === 0) ipHits.delete(k);
      else ipHits.set(k, kept);
    }
  }
  return false;
}

async function synthesizeItalianWav(
  text: string,
  voiceConfig: (typeof TTS_VOICE_MAP)[keyof typeof TTS_VOICE_MAP]
): Promise<Buffer> {
  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style: voiceConfig.style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: voiceConfig.language,
          voice: voiceConfig.voice,
        },
      ],
    },
    store: false,
  });

  const base64Audio = interaction.output_audio?.data;
  if (!base64Audio) {
    throw new Error('Empty audio payload from TTS service');
  }
  return Buffer.from(base64Audio, 'base64');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/tts/status', (_req, res) => {
    const quota = getQuotaStatus();
    res.json({
      available: Boolean(process.env.GEMINI_API_KEY),
      ...quota,
    });
  });

  app.post('/api/tts', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Zbyt wiele zapytań audio. Spróbuj za chwilę.',
        code: 'CLIENT_RATE_LIMIT',
        retryAfterMs: 15_000,
      });
      return;
    }

    const parsed = parseTtsRequest(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const { text, preset } = parsed;
    const voiceConfig = TTS_VOICE_MAP[preset];
    const cacheKey = buildTtsCacheKey(preset, text);

    // Always serve cached clips (memory first, then disk), even during an upstream quota cooldown.
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'HIT');
      res.setHeader('X-TTS-Voice', voiceConfig.voice);
      res.send(cached);
      return;
    }

    const diskCached = readDiskCache(cacheKey);
    if (diskCached) {
      ttsCache.set(cacheKey, diskCached);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'DISK');
      res.setHeader('X-TTS-Voice', voiceConfig.voice);
      res.send(diskCached);
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Usługa lektora studyjnego nie jest obecnie dostępna.',
        code: 'TTS_UNAVAILABLE',
        retryAfterMs: 5 * 60_000,
      });
      return;
    }

    const quota = getQuotaStatus();
    if (quota.quotaLimited) {
      res.setHeader('Retry-After', String(Math.ceil(quota.retryAfterMs / 1000)));
      res.status(429).json({
        error: 'Dzienny limit nagrań studyjnych został osiągnięty — używamy głosu urządzenia.',
        code: 'TTS_QUOTA_EXCEEDED',
        retryAfterMs: quota.retryAfterMs,
        retryUntil: quota.retryUntil,
      });
      return;
    }

    try {
      let pending = inFlightTts.get(cacheKey);
      if (!pending) {
        pending = synthesizeItalianWav(text, voiceConfig).finally(() => {
          inFlightTts.delete(cacheKey);
        });
        inFlightTts.set(cacheKey, pending);
      }

      const wavBuffer = await pending;
      ttsCache.set(cacheKey, wavBuffer);
      writeDiskCache(cacheKey, wavBuffer);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'MISS');
      res.setHeader('X-TTS-Voice', voiceConfig.voice);
      res.send(wavBuffer);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : /429|RESOURCE_EXHAUSTED|rate limit/i.test(message)
          ? 429
          : 0;

      if (status === 429 || /RESOURCE_EXHAUSTED|rate limit/i.test(message)) {
        const retryAfterMs = parseRetryAfterMs(message, 60 * 60_000);
        const alreadyBlocked = quotaBlockedUntil > Date.now();
        quotaBlockedUntil = Date.now() + retryAfterMs;
        if (!alreadyBlocked) {
          console.warn(
            `[TTS cooldown] Free-tier rate limit reached; pausing upstream TTS requests for ${Math.ceil(retryAfterMs / 60_000)} min and using browser voice fallback.`
          );
        }
        res.setHeader('Retry-After', String(Math.ceil(retryAfterMs / 1000)));
        res.status(429).json({
          error: 'Dzienny limit nagrań studyjnych został osiągnięty — używamy głosu urządzenia.',
          code: 'TTS_QUOTA_EXCEEDED',
          retryAfterMs,
          retryUntil: quotaBlockedUntil,
        });
        return;
      }

      console.warn('[TTS warning]', status || 'upstream', message || 'request failed');
      res.status(502).json({
        error: 'Nie udało się wygenerować nagrania lektora.',
        code: 'TTS_UPSTREAM_ERROR',
      });
    }
  });

  if (!IS_PROD) {
    // Vite 8 injects /@vite/client even when hmr/ws are false in middleware mode,
    // which attempts ws://localhost:24678 and logs console errors. Serve a clean
    // no-op ESM stub preserving Vite client's exports and style injection helpers.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
export class ErrorOverlay extends HTMLElement {}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url) return url;
  return url.includes('?') ? url + '&' + queryToInject : url + '?' + queryToInject;
}
export function updateStyle(id, content) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector('style[data-vite-dev-id="' + id.replace(/"/g, '\\\\"') + '"]');
  if (!el) {
    el = document.createElement('style');
    el.setAttribute('data-vite-dev-id', id);
    document.head.appendChild(el);
  }
  el.textContent = content;
}
export function removeStyle(id) {
  if (typeof document === 'undefined') return;
  const el = document.querySelector('style[data-vite-dev-id="' + id.replace(/"/g, '\\\\"') + '"]');
  if (el) el.remove();
}
`);
    });

    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nauczalnik server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
