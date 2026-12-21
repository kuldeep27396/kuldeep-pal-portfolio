import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Bot, Database, Hammer, Server } from "lucide-react";
import { latestArticle } from "@/data/latest-article.generated";
import { decodeEntities } from "@/lib/text";
import { fadeInUp } from "@/lib/motion";

/**
 * Single statement panel: the pitch + a fact strip inside the same card.
 * Facts are capability claims (not tenure math) — see docs/DESIGN.md §7.
 * Each fact links to the page that backs it, so the home page leads to the work.
 */
const facts = [
  {
    icon: Server,
    tone: "bg-tone-backend-bg text-tone-backend-fg",
    title: "Backend & distributed systems",
    detail: "FastAPI · Spring Boot · APIs, RBAC, caching & reliability",
    to: "/experience",
    page: "Experience",
  },
  {
    icon: Bot,
    tone: "bg-tone-ai-bg text-tone-ai-fg",
    title: "AI agents in production",
    detail: "Pydantic AI, agent harnesses, evals, guardrails & RAG",
    to: "/projects",
    page: "Projects",
  },
  {
    icon: Database,
    tone: "bg-tone-data-bg text-tone-data-fg",
    title: "Data platforms & infrastructure",
    detail: "Kafka & Spark pipelines, lakehouse, data modeling & FinOps",
    to: "/projects",
    page: "Projects",
  },
] as const;

export const Stats = () => {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto w-full max-w-6xl">
        <motion.div {...fadeInUp} className="rounded-2xl bg-card p-6 shadow-card sm:p-10">
          {/* Two columns only from lg. At tablet width the split left the statement a 60% column,
              which broke its heading five lines deep with one word alone on the fourth. */}
          <div className="lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-center lg:gap-10">
            <div>
              <h2 className="max-w-[24ch] font-display text-3xl font-semibold leading-[1.08] sm:text-4xl md:text-5xl">
                8+ years building production software across backend, AI &amp; data.
              </h2>
              <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                End-to-end ownership — from API and platform design to AI agents and data infrastructure,
                and the product decisions that ship them.
              </p>
            </div>

            {/* Builder block — backend depth plus full-product shipping. Below the statement it
                takes the full width of the card, as a band; beside it, it takes its column. */}
            <div className="mt-6 rounded-xl border border-border/60 bg-tone-frontend-bg/50 p-5 lg:mt-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-card text-tone-frontend-fg shadow-soft">
                <Hammer className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-semibold">Product Builder, end to end</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Backend is my craft. For UI, I design and build with AI-assisted development well enough
                to ship — fixing bugs anywhere in the stack and taking whole applications to production
                single-handedly.
              </p>
            </div>
          </div>

          {/* The strip appears with the card; each fact is a link to the page that proves it.
              The padding with matching negative margins keeps the row where it was and gives
              the link a taller hit area. Three across only from lg: in a third of a tablet the
              text wrapped four lines deep. */}
          <div className="mt-8 grid gap-5 border-t border-border/60 pt-6 lg:grid-cols-3">
            {facts.map((fact) => (
              <Link key={fact.title} to={fact.to} className="group -my-2 flex items-center gap-3.5 rounded-xl py-2">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${fact.tone}`}>
                  <fact.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="sr-only">Open the {fact.page} page: </span>
                  {/* The arrow rides with the words, so it follows the last one instead of drifting to the column's edge */}
                  <span className="block text-sm font-semibold underline-offset-4 group-hover:underline">
                    {fact.title}
                    <ArrowUpRight
                      className="ml-0.5 inline-block h-3.5 w-3.5 align-[-3px] text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">{fact.detail}</span>
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-x-6 gap-y-1 text-sm sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="leading-relaxed">
                <a
                  href={latestArticle.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  // 44px hit area without moving the row: the padding is pulled back with matching negative margins
                  className="link-ink -my-3.5 inline py-3.5 font-medium text-foreground"
                >
                  {decodeEntities(latestArticle.title)}
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">Newest post, {latestArticle.date}</p>
            </div>
            <Link
              to="/articles"
              className="-my-1 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              All posts
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
