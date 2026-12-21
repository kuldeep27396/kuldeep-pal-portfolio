import type { VercelRequest, VercelResponse } from "@vercel/node";

const GROQ_TRANSCRIPTION_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const DEFAULT_MODEL = "whisper-large-v3-turbo";
// Vercel caps function request bodies at 4.5 MB by default. Base64 adds ~33%,
// so keep raw audio at 3 MiB to keep the JSON payload under that limit.
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
// Leave headroom under the 30s maxDuration in vercel.json for the response.
const REQUEST_TIMEOUT_MS = 25_000;

const EXTENSIONS: Record<string, string> = {
  "audio/flac": "flac",
  "audio/mp4": "mp4",
  "audio/m4a": "m4a",
  "audio/mpeg": "mp3",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/webm": "webm",
};

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 6;
const rateLimitStore = new Map<string, number[]>();

function isSameOriginRequest(req: VercelRequest): boolean {
  const forwardedHost = req.headers["x-forwarded-host"];
  const hostHeader = (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) ?? req.headers.host;
  const host = (Array.isArray(hostHeader) ? hostHeader[0] : hostHeader)?.split(",")[0]?.trim().toLowerCase();
  if (!host) return false;

  const originHeader = req.headers.origin ?? req.headers.referer;
  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
  if (!origin) return false;

  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

function enforceRateLimit(req: VercelRequest, res: VercelResponse): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const forwarded = req.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const key = raw?.split(",")[0]?.trim() || req.socket?.remoteAddress || "unknown";

  if (rateLimitStore.size > 5000) {
    for (const [bucketKey, timestamps] of rateLimitStore) {
      const active = timestamps.filter((t) => t > cutoff);
      if (active.length === 0) rateLimitStore.delete(bucketKey);
      else rateLimitStore.set(bucketKey, active);
    }
  }

  const active = (rateLimitStore.get(key) ?? []).filter((t) => t > cutoff);
  if (active.length >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfter = Math.max(1, Math.ceil((active[0] + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateLimitStore.set(key, active);
    res.setHeader("Retry-After", String(retryAfter));
    res.status(429).json({ error: "Too many requests. Please try again later." });
    return false;
  }

  active.push(now);
  rateLimitStore.set(key, active);
  return true;
}

function badRequest(res: VercelResponse, error: string) {
  res.status(400).json({ error });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  if (!isSameOriginRequest(req)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  if (!enforceRateLimit(req, res)) return;

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Assistant is not configured" });
    return;
  }

  const body = req.body as { audio?: unknown; mimeType?: unknown } | undefined;
  if (typeof body?.audio !== "string" || !body.audio) {
    badRequest(res, "Audio is required");
    return;
  }

  const mimeType =
    typeof body.mimeType === "string" ? body.mimeType.split(";")[0].toLowerCase() : "audio/webm";
  const extension = EXTENSIONS[mimeType];
  if (!extension) {
    badRequest(res, "Unsupported audio format");
    return;
  }

  let audio: Buffer;
  try {
    audio = Buffer.from(body.audio, "base64");
  } catch {
    badRequest(res, "Invalid audio");
    return;
  }
  if (!audio.length || audio.length > MAX_AUDIO_BYTES) {
    badRequest(res, "Audio must be smaller than 3 MB");
    return;
  }

  const form = new FormData();
  form.append("file", new Blob([audio], { type: mimeType }), `recording.${extension}`);
  form.append("model", process.env.GROQ_TRANSCRIPTION_MODEL?.trim() || DEFAULT_MODEL);
  form.append("response_format", "json");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_TRANSCRIPTION_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: controller.signal,
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get("retry-after");
      if (retryAfter) res.setHeader("Retry-After", retryAfter);
      res.status(429).json({ error: "Voice transcription is temporarily rate-limited. Please try again." });
      return;
    }
    if (!response.ok) {
      let detail = "";
      try {
        detail = (await response.text()).replace(/\s+/g, " ").trim().slice(0, 300);
      } catch {
        // Ignore unreadable error bodies; the status code is still logged.
      }
      console.warn(`[transcribe] Groq returned ${response.status}${detail ? `: ${detail}` : ""}`);
      res.status(502).json({ error: "Voice transcription is unavailable right now." });
      return;
    }

    const result = (await response.json()) as { text?: string };
    if (!result.text?.trim()) {
      res.status(502).json({ error: "No speech was detected." });
      return;
    }
    res.status(200).json({ text: result.text.trim() });
  } catch (error) {
    console.warn("[transcribe] Groq request failed", error instanceof Error ? error.name : "unknown error");
    res.status(502).json({ error: "Voice transcription is unavailable right now." });
  } finally {
    clearTimeout(timeout);
  }
}
