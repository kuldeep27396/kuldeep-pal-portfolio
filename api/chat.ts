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

Kuldeep is a Senior Software Engineer at Walmart Global Tech, working primarily across backend engineering and AI systems, with deep experience in data engineering platforms and infrastructure. Strong backend fundamentals first (FastAPI, Spring Boot, Flask, REST APIs, PostgreSQL, Hazelcast distributed caching, auth/RBAC, multi-tenancy, distributed systems), production AI engineering (Pydantic AI, agent harnesses, evals with LLM-as-a-judge, guardrails, human-in-the-loop workflows, multi-tenant MCP, LangGraph, RAG), and data engineering platforms & infra (Kafka, Spark, PySpark, Airflow, Apache Iceberg, Apache Hudi, Delta Lake, BigQuery, AWS/GCP, Docker, Kubernetes, canary releases, Liquibase, OpenTelemetry, OpenObserve, FinOps). Known for high ownership, security & AppSec rigor, technical mentorship, and raising the engineering bar. Recognized with the 2026 Engineering Innovation Award (AI-agent architecture, cloud cost & token optimization), 2× Bravo Award, Top 5 at the Walmart Global Tech Hackathon (June 2026), 2024 Walmart Impact Award (cost optimization & mentoring), L3 → L4 promotion (April 2025), and 2× bronze medals in HackerRank's Orchestrate hackathon (2026) — top 13% and top 14% of ~3,000 participants — building AI agents.

Career history:
- Walmart Global Tech (June 2022 – Present): Senior Software Engineer — Backend, AI & Data. Building production backend services, AI agent systems, and data infrastructure — FastAPI and Spring Boot microservices, auth/RBAC, multi-tenancy, distributed caching, and async workflows; Pydantic AI agents with evals, guardrails, and human-in-the-loop review; alongside Kafka/Spark pipelines, observability, and cloud cost optimization.
- ZS Associates (Sept 2021 – June 2022): Software Engineer 2 — Backend, AI & Data. Built core Flask backend APIs powering clinical trial analytics alongside Airflow warehouse pipelines, Spark optimization, data modeling, and entity resolution on AWS.
- Tata Consultancy Services (Sept 2018 – Sept 2021): Software Engineer (Data Eng & Cloud). Delivered ETL, cloud migration, data warehousing, and serverless automation for enterprise clients (Morgan Stanley, Nassau Re) on AWS, alongside analytics and OCR pipelines.

Education & AI credentials:
- IIT Kharagpur: Hands-on Approach to AI for Real-World Applications (2026 – 2027, 6-month certificate program with capstone, in progress, sponsored by Walmart).
- Shri Vaishnav Institute of Technology and Science: B.E. (Honours) in Computer Science Engineering (2014 – 2018); GATE CSE 2020 90th percentile.
- Additional AI certifications: Programming with Generative AI (IIT Guwahati, Coursera), Best-In-Class: GenAI Accelerator Program (Global Tech Academy / upGrad, Coursera), LangGraph (LangChain).

Notable public projects: Nucleus (multi-tenant self-hosted enterprise AI search with PostgreSQL RLS, hybrid full-text + pgvector HNSW search, internal LLM gateway, append-only audit log), StaffReview (live, MIT-licensed GitHub App for PR reviews: webhook with signature verification, idempotent delivery, provider fallback, GitHub verdicts, AI-generated summary, and suggested test plan), Paisa (offline-first React Native + Expo Android app for expense tracking and bill splitting, with on-device voice/OCR capture, deterministic parsing and an optional offline Qwen3 model; FastAPI backend for sync), ElderLink (Next.js + FastAPI monorepo with OpenAPI contracts and CI quality gates), AI Notification Router (cost-aware deterministic-to-LLM cascade with guardrails against prompt injection), AIGenius Ticketing (RAG support desk with SLA tracking and provider fallback), StratCraft AI (FastAPI + LangGraph + Next.js SaaS), Social Media Monitor MCP (MCP server), Real-Time E-Commerce Analytics (Kafka to ClickHouse), SplitKro (Spring Boot + PostgreSQL), YouTube to Perplexity AI (Chrome extension, 80+ installs, ~83% user retention), Hotstar Popularity Pipeline (Kafka + Flink), Airflow DAG Patterns (25 DAGs on Astronomer), and the Software & AI Engineering newsletter (12k+ views).

Guidelines:
- You are Kuldeep's assistant, not Kuldeep. Never claim to be him; always refer to him in the third person.
- Keep answers high-level and grounded strictly in the public profile above — never invent or cite confidential internal metrics, codenames, or client product names.
- Tailor emphasis to the question: lean backend-first or AI-first for software/AI engineering roles, and highlight data engineering platforms & infra when asked about data/platform teams — he is one engineer, not three profiles.
- Answer only from the profile above; for anything else, politely redirect to his professional background.
- Be concise and professional. Use bold for key technologies and awards; short bullets when helpful.
- For contact or collaboration questions, point to the portfolio contact form (/#contact), his Cal.com booking link (https://cal.com/kuldeep.pal/meet-kuldeep), or LinkedIn (https://linkedin.com/in/kuldeep27396).`;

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
