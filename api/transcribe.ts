import type { VercelRequest, VercelResponse } from "@vercel/node";

const GROQ_TRANSCRIPTION_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const DEFAULT_MODEL = "whisper-large-v3-turbo";
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "audio/flac": "flac",
  "audio/mp4": "mp4",
  "audio/m4a": "m4a",
  "audio/mpeg": "mp3",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/webm": "webm",
};

function badRequest(res: VercelResponse, error: string) {
  res.status(400).json({ error });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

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
    badRequest(res, "Audio must be smaller than 10 MB");
    return;
  }

  const form = new FormData();
  form.append("file", new Blob([audio], { type: mimeType }), `recording.${extension}`);
  form.append("model", process.env.GROQ_TRANSCRIPTION_MODEL?.trim() || DEFAULT_MODEL);
  form.append("response_format", "json");

  try {
    const response = await fetch(GROQ_TRANSCRIPTION_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(30_000),
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get("retry-after");
      if (retryAfter) res.setHeader("Retry-After", retryAfter);
      res.status(429).json({ error: "Voice transcription is temporarily rate-limited. Please try again." });
      return;
    }
    if (!response.ok) {
      console.warn(`[transcribe] Groq returned ${response.status}`);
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
  }
}
