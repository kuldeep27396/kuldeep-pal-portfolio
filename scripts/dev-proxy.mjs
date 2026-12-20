/**
 * Lightweight local stand-in for the Vercel serverless function (api/chat.ts).
 * Purpose: allow the chat assistant to work during local development without
 * ever shipping the API key to the browser.
 *
 * Usage:
 *   OPENROUTER_API_KEY=sk-or-... node scripts/dev-proxy.mjs
 * (Vite's dev server already proxies /api -> http://localhost:8787.)
 *
 * This is a simplified emulation of the production function — the deployed
 * api/chat.ts remains the source of truth for prompt and model fallback.
 */
import http from "node:http";
import { readFileSync } from "node:fs";

// Load .env.local (KEY=VALUE lines) so a plain `npm run dev:proxy` works.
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
  // no .env.local — the OPENROUTER_API_KEY check below reports it
}

const PORT = process.env.PORT ?? 8787;
const API_KEY = process.env.OPENROUTER_API_KEY;

// Mirrors api/chat.ts: use an explicitly configured model first, then
// OpenRouter's free router and currently-free models discovered from /models.
const configuredModel = process.env.OPENROUTER_MODEL?.trim();
const PRIORITY_MODELS = configuredModel ? [configuredModel, "openrouter/free"] : ["openrouter/free"];
const MODELS_URL = "https://openrouter.ai/api/v1/models";
const PER_MODEL_TIMEOUT_MS = 20_000;
const TOTAL_BUDGET_MS = 25_000;
const MAX_PARALLEL_MODELS = 5;
const PREFERRED_FREE_MODELS = [
  "liquid/lfm-3-1.7b:free",
  "nvidia/nemotron-3.5-super-vl:free",
  "nvidia/nemotron-3.5-lightning:free",
  "recursive/flint-v1.1:free",
  "z-ai/glm-5.3:free",
];

const SYSTEM_PROMPT =
  "You are the AI assistant on Kuldeep Pal's portfolio. You are not Kuldeep; never claim to be him and refer to him in the third person. " +
  "Answer questions from recruiters and engineers about his professional background: Senior Software Engineer (Data & AI) at Walmart Global Tech — data " +
  "engineering, AI agents (RAG, LangGraph), and backend systems (FastAPI, Spring Boot, Spark, Kafka). " +
  "Be concise and professional. For unrelated topics, politely redirect to his background.";

class ChatRateLimitError extends Error {}

if (!API_KEY) {
  console.error("[dev-proxy] OPENROUTER_API_KEY is not set. Add it to .env.local and load it, e.g.:");
  console.error("[dev-proxy]   env $(grep -v '^#' .env.local | xargs) node scripts/dev-proxy.mjs");
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204).end();
    return;
  }

  if (req.method !== "POST" || req.url !== "/api/chat") {
    res.writeHead(404, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "Not found" }));
    return;
  }

  let body = "";
  for await (const chunk of req) body += chunk;
  let messages;
  try {
    ({ messages } = JSON.parse(body));
  } catch {
    res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "Invalid JSON" }));
    return;
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "Invalid messages" }));
    return;
  }

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  const models = new Set(PRIORITY_MODELS);
  try {
    const modelsResp = await fetch(MODELS_URL, {
      signal: AbortSignal.timeout(Math.min(5_000, Math.max(1, deadline - Date.now()))),
    });
    if (modelsResp.ok) {
      const { data } = await modelsResp.json();
      for (const m of data ?? []) {
        if (!m.id.endsWith(":free")) continue;
        // Tool-only free models reject a plain chat request (no tools array).
        if (Array.isArray(m.supported_parameters) && !m.supported_parameters.includes("temperature")) continue;
        models.add(m.id);
      }
    }
  } catch {
    // fall back to the priority list only
  }

  // Race a small set of current free models. A single free provider can be
  // rate-limited or slow; sequential retries can exhaust the whole budget
  // before reaching a healthy provider.
  const candidates = [
    ...new Set([
      ...PRIORITY_MODELS,
      ...PREFERRED_FREE_MODELS.filter((model) => models.has(model)),
      ...models,
    ]),
  ].slice(0, MAX_PARALLEL_MODELS);
  const allRequests = new AbortController();
  let sawRateLimit = false;
  const requestModel = async (model) => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new Error("chat budget exhausted");
    const timeout = new AbortController();
    const timer = setTimeout(
      () => timeout.abort(),
      Math.min(PER_MODEL_TIMEOUT_MS, remaining),
    );
    try {
      const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.any([allRequests.signal, timeout.signal]),
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
          temperature: 0.6,
          max_tokens: 500,
        }),
      });

      if (upstream.status === 429) {
        sawRateLimit = true;
        throw new ChatRateLimitError(`${model}: rate limited`);
      }
      if (upstream.ok) {
        const result = await upstream.json();
        const content = result?.choices?.[0]?.message?.content;
        if (content) {
          return content;
        }
        throw new Error("empty response");
      }
      throw new Error(`HTTP ${upstream.status}`);
    } catch (error) {
      if (error instanceof ChatRateLimitError) throw error;
      throw new Error(`${model}: ${error instanceof Error ? error.message : "unknown error"}`);
    } finally {
      clearTimeout(timer);
    }
  }

  try {
    const content = await Promise.any(candidates.map(requestModel));
    allRequests.abort();
    res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ content }));
  } catch (error) {
    allRequests.abort();
    if (sawRateLimit) {
      res
        .writeHead(429, { "Content-Type": "application/json" })
        .end(JSON.stringify({ error: "The assistant is temporarily rate-limited. Please try again later." }));
      return;
    }
    console.warn("[dev-proxy] all model attempts failed", error);
    res.writeHead(502, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "Assistant unavailable" }));
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`[dev-proxy] port ${PORT} is already in use — is another dev proxy running?`);
    process.exit(1);
  }
  throw error;
});

server.listen(PORT, () => {
  console.log(`[dev-proxy] chat proxy listening on http://localhost:${PORT} (/api/chat)`);
});
