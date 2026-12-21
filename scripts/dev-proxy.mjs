/**
 * Lightweight local stand-in for the Vercel serverless functions.
 * It keeps the Groq API key on the server while Vite proxies /api requests
 * to this process during local development.
 */
import http from "node:http";
import { readFileSync } from "node:fs";

try {
  for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
    const match = line.match(/^\s*([\w.]+)\s*=\s*(.*)?\s*$/);
    if (match && !line.trim().startsWith("#")) {
      const key = match[1];
      const value = (match[2] ?? "").replace(/^["']|["']$/g, "");
      if (!(key in process.env)) process.env[key] = value;
    }
  }
} catch {
  // no .env.local — the key check below reports it
}

const PORT = Number(process.env.CHAT_PROXY_PORT) || 8787;
const API_KEY = process.env.GROQ_API_KEY;
const CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const TRANSCRIBE_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const CHAT_MODEL = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b";
const TRANSCRIBE_MODEL = process.env.GROQ_TRANSCRIPTION_MODEL?.trim() || "whisper-large-v3-turbo";
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;

const SYSTEM_PROMPT =
  "You are the AI assistant on Kuldeep Pal's portfolio. You are not Kuldeep; never claim to be him and refer to him in the third person. " +
  "Answer questions from recruiters and engineers about his professional background: Senior Software Engineer (Data & AI) at Walmart Global Tech — data " +
  "engineering, AI agents (RAG, LangGraph), and backend systems (FastAPI, Spring Boot, Spark, Kafka). " +
  "Be concise and professional. For unrelated topics, politely redirect to his background.";

if (!API_KEY) {
  console.error("[dev-proxy] GROQ_API_KEY is not set. Add it to .env.local.");
  process.exit(1);
}

const json = (res, status, body, headers = {}) => {
  res.writeHead(status, { "Content-Type": "application/json", ...headers }).end(JSON.stringify(body));
};

const readBody = async (req) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  return JSON.parse(body);
};

const handleChat = async (req, res) => {
  let body;
  try {
    body = await readBody(req);
  } catch {
    json(res, 400, { error: "Invalid JSON" });
    return;
  }
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    json(res, 400, { error: "Invalid messages" });
    return;
  }

  try {
    const upstream = await fetch(CHAT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20_000),
      body: JSON.stringify({
        model: CHAT_MODEL,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...body.messages.slice(-20)],
        temperature: 0.6,
        max_tokens: 500,
      }),
    });
    if (upstream.status === 429) {
      const retryAfter = upstream.headers.get("retry-after");
      json(res, 429, { error: "The assistant is temporarily rate-limited. Please try again later." }, retryAfter ? { "Retry-After": retryAfter } : {});
      return;
    }
    if (!upstream.ok) {
      console.warn(`[dev-proxy] Groq chat returned ${upstream.status}`);
      json(res, 502, { error: "Assistant unavailable" });
      return;
    }
    const result = await upstream.json();
    const content = result?.choices?.[0]?.message?.content;
    if (!content) {
      json(res, 502, { error: "Assistant unavailable" });
      return;
    }
    json(res, 200, { content });
  } catch (error) {
    console.warn("[dev-proxy] Groq chat failed", error instanceof Error ? error.name : "unknown error");
    json(res, 502, { error: "Assistant unavailable" });
  }
};

const handleTranscription = async (req, res) => {
  let body;
  try {
    body = await readBody(req);
  } catch {
    json(res, 400, { error: "Invalid JSON" });
    return;
  }
  if (typeof body.audio !== "string" || !body.audio) {
    json(res, 400, { error: "Audio is required" });
    return;
  }

  const mimeType = typeof body.mimeType === "string" ? body.mimeType.split(";")[0].toLowerCase() : "audio/webm";
  const extensions = {
    "audio/flac": "flac",
    "audio/mp4": "mp4",
    "audio/m4a": "m4a",
    "audio/mpeg": "mp3",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/webm": "webm",
  };
  if (!extensions[mimeType]) {
    json(res, 400, { error: "Unsupported audio format" });
    return;
  }

  const audio = Buffer.from(body.audio, "base64");
  if (!audio.length || audio.length > MAX_AUDIO_BYTES) {
    json(res, 400, { error: "Audio must be smaller than 3 MB" });
    return;
  }

  const form = new FormData();
  form.append("file", new Blob([audio], { type: mimeType }), `recording.${extensions[mimeType]}`);
  form.append("model", TRANSCRIBE_MODEL);
  form.append("response_format", "json");

  try {
    const upstream = await fetch(TRANSCRIBE_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${API_KEY}` },
      body: form,
      signal: AbortSignal.timeout(25_000),
    });
    if (upstream.status === 429) {
      const retryAfter = upstream.headers.get("retry-after");
      json(res, 429, { error: "Voice transcription is temporarily rate-limited. Please try again." }, retryAfter ? { "Retry-After": retryAfter } : {});
      return;
    }
    if (!upstream.ok) {
      console.warn(`[dev-proxy] Groq transcription returned ${upstream.status}`);
      json(res, 502, { error: "Voice transcription is unavailable right now." });
      return;
    }
    const result = await upstream.json();
    if (!result?.text?.trim()) {
      json(res, 502, { error: "No speech was detected." });
      return;
    }
    json(res, 200, { text: result.text.trim() });
  } catch (error) {
    console.warn("[dev-proxy] Groq transcription failed", error instanceof Error ? error.name : "unknown error");
    json(res, 502, { error: "Voice transcription is unavailable right now." });
  }
};

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }
  if (req.method !== "POST") {
    json(res, 405, { error: "Method not allowed" });
    return;
  }
  if (req.url === "/api/chat") return handleChat(req, res);
  if (req.url === "/api/transcribe") return handleTranscription(req, res);
  json(res, 404, { error: "Not found" });
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`[dev-proxy] port ${PORT} is already in use — is another dev proxy running?`);
    process.exit(1);
  }
  throw error;
});

server.listen(PORT, () => {
  console.log(`[dev-proxy] Groq proxy listening on http://localhost:${PORT} (/api/chat, /api/transcribe)`);
});
