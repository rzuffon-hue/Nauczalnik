// server.ts
import "dotenv/config";
import crypto from "crypto";
import fs from "fs";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// server/ttsConfig.ts
var TTS_MAX_TEXT_LENGTH = 500;
var TTS_VOICE_MAP = {
  standard: {
    voice: "Kore",
    style: "Clear, natural, articulate native Italian language teacher",
    language: "it-IT"
  },
  young: {
    voice: "Zephyr",
    style: "Bright, youthful, cheerful young native Italian speaker",
    language: "it-IT"
  },
  male: {
    voice: "Fenrir",
    style: "Clear, warm, natural male native Italian speaker",
    language: "it-IT"
  },
  calm: {
    voice: "Charon",
    style: "Calm, deep, gentle, slightly slower native Italian speaker",
    language: "it-IT"
  }
};
function isValidTtsPreset(value) {
  return value === "standard" || value === "young" || value === "male" || value === "calm";
}
function normalizeTtsText(text) {
  return text.replace(/\s+/g, " ").trim();
}
function parseTtsRequest(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Nieprawid\u0142owe \u017C\u0105danie audio." };
  }
  const record = body;
  if (typeof record.text !== "string") {
    return { ok: false, error: "Brak tekstu do odczytania." };
  }
  const cleaned = normalizeTtsText(record.text);
  if (cleaned.length === 0) {
    return { ok: false, error: "Tekst do odczytania jest pusty." };
  }
  if (cleaned.length > TTS_MAX_TEXT_LENGTH) {
    return { ok: false, error: `Tekst jest zbyt d\u0142ugi (maks. ${TTS_MAX_TEXT_LENGTH} znak\xF3w).` };
  }
  const preset = isValidTtsPreset(record.preset) ? record.preset : "standard";
  return { ok: true, text: cleaned, preset };
}
function buildTtsCacheKey(preset, text) {
  return `${preset}::${normalizeTtsText(text)}`;
}
var BoundedTtsCache = class {
  constructor(maxEntries) {
    this.maxEntries = maxEntries;
    this.store = /* @__PURE__ */ new Map();
  }
  get(key) {
    const existing = this.store.get(key);
    if (existing === void 0) return void 0;
    this.store.delete(key);
    this.store.set(key, existing);
    return existing;
  }
  set(key, value) {
    if (this.store.has(key)) {
      this.store.delete(key);
    }
    this.store.set(key, value);
    while (this.store.size > this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey === void 0) break;
      this.store.delete(oldestKey);
    }
  }
  get size() {
    return this.store.size;
  }
};
var DEFAULT_RETRY_AFTER_MS = 6e4;
var MAX_RETRY_AFTER_MS = 24 * 60 * 60 * 1e3;
function parseRetryAfterMs(message, fallbackMs = DEFAULT_RETRY_AFTER_MS) {
  if (!message) return fallbackMs;
  const match = message.match(/retry in\s+(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+(?:\.\d+)?)s)?/i);
  if (match && (match[1] || match[2] || match[3])) {
    const hours = Number(match[1] || 0);
    const minutes = Number(match[2] || 0);
    const seconds = Number(match[3] || 0);
    const totalMs = Math.round((hours * 3600 + minutes * 60 + seconds) * 1e3);
    if (totalMs > 0) {
      return Math.min(MAX_RETRY_AFTER_MS, totalMs);
    }
  }
  return fallbackMs;
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT || 3e3);
var IS_PROD = process.env.NODE_ENV === "production";
var audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
});
var ttsCache = new BoundedTtsCache(250);
var inFlightTts = /* @__PURE__ */ new Map();
var TTS_DISK_CACHE_DIR = path.resolve(__dirname, ".tts-cache");
try {
  fs.mkdirSync(TTS_DISK_CACHE_DIR, { recursive: true });
} catch {
}
function getDiskCachePath(cacheKey) {
  const hash = crypto.createHash("sha256").update(cacheKey).digest("hex");
  const resolved = path.resolve(TTS_DISK_CACHE_DIR, `${hash}.wav`);
  if (!resolved.startsWith(TTS_DISK_CACHE_DIR + path.sep)) return null;
  return resolved;
}
function readDiskCache(cacheKey) {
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
function writeDiskCache(cacheKey, wav) {
  const filePath = getDiskCachePath(cacheKey);
  if (!filePath) return;
  try {
    fs.writeFileSync(filePath, wav);
  } catch {
  }
}
var quotaBlockedUntil = 0;
function getQuotaStatus() {
  const now = Date.now();
  const remainingMs = Math.max(0, quotaBlockedUntil - now);
  return {
    quotaLimited: remainingMs > 0,
    retryAfterMs: remainingMs,
    retryUntil: remainingMs > 0 ? quotaBlockedUntil : null
  };
}
var RATE_WINDOW_MS = 6e4;
var RATE_LIMIT_MAX = 60;
var ipHits = /* @__PURE__ */ new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 1e3) {
    for (const [k, list] of ipHits.entries()) {
      const kept = list.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (kept.length === 0) ipHits.delete(k);
      else ipHits.set(k, kept);
    }
  }
  return false;
}
async function synthesizeItalianWav(text, voiceConfig) {
  const interaction = await audioAi.interactions.create({
    model: "gemini-3.8-flash-lite-tts",
    input: [
      {
        type: "text",
        text,
        annotations: [
          {
            type: "speech_metadata",
            style: voiceConfig.style
          }
        ]
      }
    ],
    response_format: { type: "audio" },
    generation_config: {
      speech_config: [
        {
          language: voiceConfig.language,
          voice: voiceConfig.voice
        }
      ]
    },
    store: false
  });
  const base64Audio = interaction.output_audio?.data;
  if (!base64Audio) {
    throw new Error("Empty audio payload from TTS service");
  }
  return Buffer.from(base64Audio, "base64");
}
async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "16kb" }));
  app.get("/api/tts/status", (_req, res) => {
    const quota = getQuotaStatus();
    res.json({
      available: Boolean(process.env.GEMINI_API_KEY),
      ...quota
    });
  });
  app.post("/api/tts", async (req, res) => {
    const clientIp = req.ip || "unknown";
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: "Zbyt wiele zapyta\u0144 audio. Spr\xF3buj za chwil\u0119.",
        code: "CLIENT_RATE_LIMIT",
        retryAfterMs: 15e3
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
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.setHeader("X-TTS-Cache", "HIT");
      res.setHeader("X-TTS-Voice", voiceConfig.voice);
      res.send(cached);
      return;
    }
    const diskCached = readDiskCache(cacheKey);
    if (diskCached) {
      ttsCache.set(cacheKey, diskCached);
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.setHeader("X-TTS-Cache", "DISK");
      res.setHeader("X-TTS-Voice", voiceConfig.voice);
      res.send(diskCached);
      return;
    }
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: "Us\u0142uga lektora studyjnego nie jest obecnie dost\u0119pna.",
        code: "TTS_UNAVAILABLE",
        retryAfterMs: 5 * 6e4
      });
      return;
    }
    const quota = getQuotaStatus();
    if (quota.quotaLimited) {
      res.setHeader("Retry-After", String(Math.ceil(quota.retryAfterMs / 1e3)));
      res.status(429).json({
        error: "Dzienny limit nagra\u0144 studyjnych zosta\u0142 osi\u0105gni\u0119ty \u2014 u\u017Cywamy g\u0142osu urz\u0105dzenia.",
        code: "TTS_QUOTA_EXCEEDED",
        retryAfterMs: quota.retryAfterMs,
        retryUntil: quota.retryUntil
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
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.setHeader("X-TTS-Cache", "MISS");
      res.setHeader("X-TTS-Voice", voiceConfig.voice);
      res.send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      const status = typeof err === "object" && err !== null && "status" in err ? Number(err.status) : /429|RESOURCE_EXHAUSTED|rate limit/i.test(message) ? 429 : 0;
      if (status === 429 || /RESOURCE_EXHAUSTED|rate limit/i.test(message)) {
        const retryAfterMs = parseRetryAfterMs(message, 60 * 6e4);
        const alreadyBlocked = quotaBlockedUntil > Date.now();
        quotaBlockedUntil = Date.now() + retryAfterMs;
        if (!alreadyBlocked) {
          console.warn(
            `[TTS cooldown] Free-tier rate limit reached; pausing upstream TTS requests for ${Math.ceil(retryAfterMs / 6e4)} min and using browser voice fallback.`
          );
        }
        res.setHeader("Retry-After", String(Math.ceil(retryAfterMs / 1e3)));
        res.status(429).json({
          error: "Dzienny limit nagra\u0144 studyjnych zosta\u0142 osi\u0105gni\u0119ty \u2014 u\u017Cywamy g\u0142osu urz\u0105dzenia.",
          code: "TTS_QUOTA_EXCEEDED",
          retryAfterMs,
          retryUntil: quotaBlockedUntil
        });
        return;
      }
      console.warn("[TTS warning]", status || "upstream", message || "request failed");
      res.status(502).json({
        error: "Nie uda\u0142o si\u0119 wygenerowa\u0107 nagrania lektora.",
        code: "TTS_UPSTREAM_ERROR"
      });
    }
  });
  if (!IS_PROD) {
    app.get("/@vite/client", (_req, res) => {
      res.setHeader("Content-Type", "application/javascript; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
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
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Nauczalnik server listening on http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
