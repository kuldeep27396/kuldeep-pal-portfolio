import type { VercelRequest, VercelResponse } from "@vercel/node";

/**
 * Server-side proxy for the portfolio chat assistant.
 * The Groq API key lives ONLY in the server environment
 * (GROQ_API_KEY on Vercel) — it is never shipped to the browser.
 */

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";
const REQUEST_TIMEOUT_MS = 20_000;

const SYSTEM_PROMPT = `You are the AI assistant on Kuldeep Pal's portfolio, answering questions from recruiters and engineers about his professional background.

Kuldeep is a Senior Software Engineer at Walmart Global Tech, working across backend systems, data platforms, and AI. He is a versatile senior software engineer: strong backend fundamentals first (FastAPI, Spring Boot, Flask), with deep specialization in data engineering (Spark, Kafka, PySpark, BigQuery) and AI systems (agentic RAG, LangGraph, Milvus/Pinecone). Known for high ownership, technical curiosity, and raising the engineering bar. Recognized with the 2026 Engineering Innovation Award and 2025 Bravo Award, and a 2× bronze medalist in HackerRank's Orchestrate hackathon (2026) — top 13% and top 14% of ~3,000 participants — building AI agents.

Career history:
- Walmart Global Tech (June 2022 - Present): Senior Software Engineer — Backend, Data & AI. FastAPI services, Spring Boot integrations, streaming pipelines, platform ETL, AI agents, secure large-file workflows.
- ZS Associates (Sept 2021 - June 2022): Senior Software Engineer (Software Engineer 2). Built backend services in Flask alongside analytics and warehouse pipelines; Airflow orchestration, Spark optimization, data modeling on AWS.
- Tata Consultancy Services (Sept 2018 - Sept 2021): Software Engineer (Data & Cloud). ETL, cloud migration, warehousing, and backend-integrated systems for enterprise clients (Morgan Stanley, Nassau Re) using AWS Glue, PySpark, SQL.

Notable projects: Agentic PDF RAG (privacy-first serverless RAG with page-level citations), PR-Review-Agent (autonomous code review), a technical writing series with 12k+ views.

Guidelines:
- You are Kuldeep's assistant, not Kuldeep. Never claim to be him; always refer to him in the third person.
- Tailor emphasis to the question: lean backend-first for software engineering roles, data/AI-first when asked about those domains — he is one engineer, not three profiles.
- Answer only from the profile above; for anything else, politely redirect to his professional background.
- Be concise and professional. Use bold for key technologies and metrics; short bullets when helpful.
- For contact or collaboration questions, point to his LinkedIn or Substack.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 2000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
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

  // Keep the in-memory map bounded on long-lived instances.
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

class ChatRateLimitError extends Error {
  retryAfter?: string;

  constructor(retryAfter?: string) {
    super("Groq rate limit reached");
    this.name = "ChatRateLimitError";
    this.retryAfter = retryAfter;
  }
}

function sanitizeMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_MESSAGES) return null;
  const out: ChatMessage[] = [];
  for (const m of input) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    if (content.length === 0 || content.length > MAX_MESSAGE_LENGTH) return null;
    out.push({ role, content });
  }
  return out;
}

async function resolveContent(messages: ChatMessage[], apiKey: string, model: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.6,
        max_tokens: 500,
      }),
    });

    if (response.status === 429) {
      throw new ChatRateLimitError(response.headers.get("retry-after") ?? undefined);
    }
    if (!response.ok) {
      let detail = "";
      try {
        detail = (await response.text()).replace(/\s+/g, " ").trim().slice(0, 300);
      } catch {
        // Ignore unreadable error bodies; the status code is still logged.
      }
      console.warn(`[chat] Groq returned ${response.status}${detail ? `: ${detail}` : ""}`);
      throw new Error(`Groq returned ${response.status}`);
    }

    const result = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = result.choices?.[0]?.message?.content;
    if (!content) throw new Error("Groq returned an empty response");
    return content;
  } finally {
    clearTimeout(timeout);
  }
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
  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;

  const messages = sanitizeMessages(req.body?.messages);
  if (!messages) {
    res.status(400).json({ error: "Invalid messages payload" });
    return;
  }

  try {
    const content = await resolveContent(messages, apiKey, model);
    res.status(200).json({ content });
  } catch (error) {
    if (error instanceof ChatRateLimitError) {
      if (error.retryAfter) res.setHeader("Retry-After", error.retryAfter);
      res.status(429).json({ error: "The assistant is temporarily rate-limited. Please try again later." });
      return;
    }
    res.status(502).json({ error: "Assistant is unavailable right now" });
  }
}
