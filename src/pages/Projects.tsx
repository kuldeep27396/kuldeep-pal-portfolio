import { motion } from "framer-motion";
import { ChevronRight, ExternalLink, Github } from "lucide-react";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { revealSection } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useState } from "react";

const GITHUB_USER = "kuldeep27396";

type Project = {
  /** Readable title — never the repository slug */
  title: string;
  /** One line in the table */
  tagline: string;
  /** How it works, in the builder's voice. Every fact comes from the project's own
      repository — nothing here is invented. Shown when the row is open. */
  details: string[];
  tech: string[];
  github?: string;
  /** Where it can be used or read, when that is not the source */
  liveApp?: string;
  liveLabel?: string;
  /** Year of the last push on GitHub. Flagship backend & AI projects lead; the rest are newest first. */
  year?: string;
};

/* Flagship backend & AI systems pinned first; remaining public projects newest first. */
const projects: Project[] = [
  {
    title: "Nucleus",
    tagline: "Self-hosted enterprise AI search",
    details: [
      "A multi-tenant internal search engine that a company runs inside its own VPC, with PostgreSQL row-level security deciding what each person may see.",
      "Hybrid search: PostgreSQL full-text (tsvector) for exact matches and pgvector HNSW for semantic search, ranked together.",
      "Brings its own LLM: requests route through an internal LLM gateway (LiteLLM proxy, Ollama, Azure or OpenAI) — retention stays under your own provider and account settings.",
      "Answers must cite their documents, and every query is written to an append-only audit log.",
    ],
    tech: ["TypeScript", "PostgreSQL", "pgvector"],
    github: "https://github.com/kuldeep27396/nucleus-search-engine",
    year: "2026",
  },
  {
    title: "PR Review Agent",
    tagline: "A GitHub App that reviews pull requests",
    details: [
      "A FastAPI service behind a GitHub App webhook: it verifies the webhook signature, fetches the pull request, analyses the diff and posts a review.",
      "Maps each review to a GitHub verdict — approve, comment or request changes — with an AI-generated summary and a suggested test plan.",
      "Diff-first review with an LLM provider layer for Groq and OpenAI, and fallback between providers.",
      "Configured per repository in .pr_review_agent.toml: file filters, skipping trivial changes, inline comments on added lines only, and a cap on comment count.",
      "Incremental reviews, protection against duplicate delivery, filtering of generated files, and replies to review comments.",
      "Runs with Docker, Railway, Render and GitHub Actions.",
    ],
    tech: ["Python", "FastAPI", "OpenAI"],
    github: "https://github.com/kuldeep27396/pr-review-agent",
    liveApp: "https://github.com/apps/staffreview",
    liveLabel: "GitHub App",
    year: "2026",
  },
  {
    title: "ElderLink",
    tagline: "Family health-coordination platform",
    details: [
      "A platform for coordinating a parent's health when the family lives apart, built as a public demo of a private production codebase — no secrets, no personal data.",
      "One monorepo: a Next.js web app, a FastAPI API (Pydantic v2), shared OpenAPI contracts and the Supabase migrations that own the schema.",
      "CI runs lint, tests, SQL lint, a documentation gate and a secret scan; SonarCloud holds the quality gate.",
    ],
    tech: ["Next.js", "FastAPI", "Supabase"],
    github: "https://github.com/kuldeep27396/ElderLink-demo",
    year: "2026",
  },
  {
    title: "AI Notification Router",
    tagline: "WhatsApp notifications triaged by AI",
    details: [
      "Reads each incoming WhatsApp text, image poster or voice note (OCR and speech-to-text) and decides, per person, whether to notify now, digest for later or mute.",
      "A cost-aware cascade: deterministic rules settle the clear cases, and an LLM agent reasons over the ambiguous remainder.",
      "Guardrails against prompt injection in untrusted message content.",
      "Designed top down, with HLD and LLD architecture documents and a build-from-scratch guide.",
    ],
    tech: ["Python", "OCR", "LLM agents"],
    github: "https://github.com/kuldeep27396/ai-notification-router",
    year: "2026",
  },
  {
    title: "Real-Time E-Commerce Analytics",
    tagline: "Clickstream events from Kafka to ClickHouse",
    details: [
      "Clickstream events stream from a generator API at about 10,000 JSON messages a second into Confluent Cloud Kafka.",
      "Hands-on with Kafka topics, partitions, consumer groups and SASL_SSL security.",
      "A Python stream consumer with batching and error handling writes every event into ClickHouse (MergeTree engine).",
      "Stream processing is plain Python today — Apache Flink and Grafana dashboards are the next steps.",
    ],
    tech: ["Python", "Kafka", "ClickHouse"],
    github: "https://github.com/kuldeep27396/RealTime-ECommerce-Analytics-Flink",
    year: "2026",
  },
  {
    title: "StratCraft AI",
    tagline: "AI marketing strategies, as a SaaS",
    details: [
      "Takes a business's data and a client questionnaire and writes a marketing strategy with AI agents.",
      "FastAPI and PostgreSQL behind LangGraph agents; a Next.js 14, TypeScript and Tailwind front end; one monorepo.",
      "A working MVP end to end — the questionnaire goes in, a full marketing strategy comes out.",
    ],
    tech: ["FastAPI", "LangGraph", "Next.js"],
    github: "https://github.com/kuldeep27396/strat-craft-ai-service",
    year: "2026",
  },
  {
    title: "AIGenius Ticketing",
    tagline: "Support tickets answered with RAG",
    details: [
      "Classifies incoming support tickets and drafts replies grounded in your own documents (RAG).",
      "Tracks response and resolution SLAs in real time, with automated alerts; the SLA rules live in a YAML file.",
      "Works with Groq, OpenAI or Z.AI, with automatic fallback between them.",
      "Deployed on Render. The first visit after a quiet period can take a minute.",
    ],
    tech: ["Python", "FastAPI", "RAG"],
    github: "https://github.com/kuldeep27396/aigenius-ticketing",
    liveApp: "https://aigenius-ticketing.onrender.com",
    liveLabel: "Live",
    year: "2026",
  },
  {
    title: "YouTube to Perplexity AI",
    tagline: "Perplexity summaries of YouTube videos",
    details: [
      "One click sends a YouTube video to Perplexity AI with a structured prompt, and the query submits itself.",
      "Returns summaries, key insights and actionable takeaways.",
      "Privacy first: no data collection, no tracking, nothing personal stored.",
      "Published on the Chrome Web Store with 80+ installs and ~83% user retention.",
    ],
    tech: ["Chrome extension", "JavaScript"],
    github: "https://github.com/kuldeep27396/youtube-summary-with-perplexity-extension",
    liveApp: "https://chromewebstore.google.com/detail/youtube-to-perplexity-ai/jgoiaakanloefcjgaecbmmifbnhecppl",
    liveLabel: "Web Store",
    year: "2025",
  },
  {
    title: "Social Media Monitor MCP",
    tagline: "Social listening as an MCP server",
    details: [
      "Keyword monitoring across Twitter/X, Reddit and Meta, exposed to AI assistants through the Model Context Protocol.",
      "Sentiment analysis, engagement metrics and trending-pattern analysis.",
      "SQLite for storage, with CSV and JSON export and historical analysis.",
    ],
    tech: ["Python", "MCP server"],
    github: "https://github.com/kuldeep27396/social-media-mcp",
    year: "2025",
  },
  {
    title: "Airflow DAG Patterns",
    tagline: "25 Airflow DAGs, deployed on Astronomer",
    details: [
      "From TaskFlow basics to sensors, branching, task groups, Jinja templating and scheduling patterns.",
      "ETL and ML pipelines, database operations, custom operators, retries and error handling.",
      "All 25 DAGs are deployed and tested on Astronomer Cloud.",
    ],
    tech: ["Python", "Apache Airflow"],
    github: "https://github.com/kuldeep27396/airflow-projects-deployed",
    year: "2025",
  },
  {
    title: "SplitKro",
    tagline: "Expense sharing with debt simplification",
    details: [
      "Groups and shared expenses, split equally, by exact amount or by percentage.",
      "Balances are simplified to as few repayments as possible, with a record of settlements.",
      "Designed before it was built: requirements, low-level and high-level design, and Swagger API documentation.",
    ],
    tech: ["Java", "Spring Boot", "PostgreSQL"],
    github: "https://github.com/kuldeep27396/SplitKro",
    year: "2024",
  },
  {
    title: "Hotstar Popularity Pipeline",
    tagline: "Trending content with Kafka and Flink",
    details: [
      "Tracks which movies, shows and live events are being watched, as it happens.",
      "A generator simulates 20,000 watch events a minute into Kafka; Apache Flink computes content popularity in real time; Grafana shows the result.",
      "Built to the design shared in Hotstar's engineering blog on real-time popularity pipelines.",
    ],
    tech: ["Python", "Flink", "Kafka"],
    github: "https://github.com/kuldeep27396/hotstar-disney-realtime-popularity-pipeline",
    year: "2024",
  },
  {
    title: "Engineering Newsletter",
    tagline: "12k+ views on software & AI engineering",
    details: [
      "A professional newsletter where software engineering, AI, and distributed systems meet.",
      "Published as a LinkedIn newsletter; the newest posts are listed on the Blogs page.",
    ],
    tech: ["Technical writing", "Software & AI Engineering", "Distributed Systems"],
    liveApp: "https://www.linkedin.com/newsletters/software-ai-engineering-6983848189787271168/",
    liveLabel: "Newsletter",
  },
];

/** Every link leaves the site; say so for screen readers. */
const OpensInNewTab = () => <span className="sr-only">(opens in new tab)</span>;

/* One grid for every row, so the columns line up. Phones and tablets stack a row over three
   lines; from lg it is one 44px line, with Stack and Links split into their own columns from xl.
   The first column is 32px wide, and the 44px button in it reaches 12px into the row's padding. */
const ROW_GRID =
  "grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-4 py-2 lg:grid-cols-[2rem_17rem_minmax(0,1fr)_2.75rem_12rem] lg:h-11 lg:gap-x-4 lg:py-0 xl:grid-cols-[2rem_17rem_minmax(0,1fr)_2.75rem_11rem_13rem] xl:gap-x-6";

const ProjectRow = ({
  project,
  index,
  open,
  onToggle,
}: {
  project: Project;
  index: number;
  open: boolean;
  onToggle: () => void;
}) => {
  const panelId = `project-details-${index}`;

  return (
    <li className="border-b border-border/50 last:border-b-0">
      <div className={ROW_GRID}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? "Hide" : "Show"} the details of ${project.title}`}
          className="-ml-3 flex h-11 w-11 row-span-3 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:row-span-1"
        >
          <ChevronRight
            className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-90")}
            aria-hidden="true"
          />
        </button>

        <h2 className="col-start-2 row-start-1 min-w-0 truncate text-base font-semibold lg:text-lg" title={project.title}>
          {project.title}
        </h2>
        <span className="tnum col-start-3 row-start-1 text-xs text-muted-foreground lg:col-start-4 lg:text-right">
          {project.year ? (
            <>
              <span className="sr-only">Last updated </span>
              {project.year}
            </>
          ) : (
            <>
              <span className="sr-only">Ongoing</span>
              <span aria-hidden="true">—</span>
            </>
          )}
        </span>
        <p
          className="col-span-2 col-start-2 row-start-2 min-w-0 text-sm text-muted-foreground lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:truncate"
          title={project.tagline}
        >
          {project.tagline}
        </p>

        {/* Its own column from xl, so the Stack header sits over the values it labels */}
        <span
          className="hidden min-w-0 truncate text-xs font-medium text-muted-foreground xl:col-start-5 xl:row-start-1 xl:block"
          title={project.tech.join(" · ")}
        >
          {project.tech.join(" · ")}
        </span>

        <div className="col-span-2 col-start-2 row-start-3 flex min-w-0 items-center justify-between gap-x-4 lg:col-span-1 lg:col-start-5 lg:row-start-1 lg:justify-end xl:col-start-6">
          <div className="flex shrink-0 items-center gap-x-4">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Source code for ${project.title} on GitHub (opens in new tab)`}
                className="link-ink inline-flex h-11 items-center gap-1.5 text-sm font-medium text-foreground"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                Source
              </a>
            )}
            {project.liveApp && (
              <a
                href={project.liveApp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title}: ${project.liveLabel ?? "live app"} (opens in new tab)`}
                className="inline-flex h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {project.liveLabel ?? "Live"}
                <OpensInNewTab />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* The stack is repeated here in full: the column is cut on narrow screens and absent on phones.
          3.75rem puts the panel's text under the row's text, not 4px to its left. */}
      <div id={panelId} hidden={!open} className="pb-5 pl-[3.75rem] pr-4 pt-1 lg:pl-16">
        <p className="text-xs font-medium leading-relaxed text-muted-foreground">{project.tech.join(" · ")}</p>
        <ul className="mt-2 max-w-[70ch] space-y-1.5">
          {project.details.map((detail) => (
            <li key={detail} className="flex gap-2.5 text-sm leading-relaxed text-foreground/85">
              <span className="mt-[0.65em] h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              {detail}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
};

const Projects = () => {
  // One row is open at a time, so the table stays a table
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Layout>
      <PageMeta
        title="Backend, AI & Data Engineering Projects"
        description="Kuldeep Pal’s public projects: a self-hosted enterprise AI search engine, a GitHub App that reviews pull requests, real-time pipelines and more."
        path="/projects"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="GitHub & Personal Projects"
            lede="Flagship backend & AI systems lead; the rest follow, newest first. Open a row for the details."
            action={
              <Button variant="outline" className="justify-center gap-2" asChild>
                <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" aria-hidden="true" />
                  View All on GitHub
                  <OpensInNewTab />
                </a>
              </Button>
            }
          />

          {/* One box, one height per row, no row above the others. The box arrives whole; nothing in it staggers */}
          <motion.div
            {...revealSection}
            className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-soft"
          >
            <div
              aria-hidden="true"
              className="hidden h-10 grid-cols-[2rem_17rem_minmax(0,1fr)_2.75rem_12rem] items-center gap-x-4 border-b border-border/50 bg-muted/40 px-4 text-xs font-medium uppercase tracking-widest text-muted-foreground lg:grid xl:grid-cols-[2rem_17rem_minmax(0,1fr)_2.75rem_11rem_13rem] xl:gap-x-6"
            >
              <span className="col-start-2">Project</span>
              <span className="col-start-3">What it is</span>
              {/* "Year" not "Updated": the label must fit the 44px column it heads */}
              <span className="col-start-4 lg:text-right">Year</span>
              <span className="hidden xl:col-start-5 xl:block">Stack</span>
              <span className="lg:col-start-5 lg:text-right xl:col-start-6">Links</span>
            </div>
            <ul>
              {projects.map((project, index) => (
                <ProjectRow
                  key={project.title}
                  project={project}
                  index={index}
                  open={openIndex === index}
                  onToggle={() => setOpenIndex(openIndex === index ? null : index)}
                />
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Projects;
