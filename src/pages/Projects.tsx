import { motion } from "framer-motion";
import { Github, ExternalLink } from "lucide-react";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { TagPill, Reveal } from "@/components/primitives";
import { Button } from "@/components/ui/button";
import { revealSection } from "@/lib/motion";

const GITHUB_USER = "kuldeep27396";

type Project = {
  /** Readable title — never the repository slug */
  title: string;
  description: string;
  tech: string[];
  github?: string;
  liveApp?: string;
  /** Name of the live link's destination when it is not an app (e.g. "Chrome Web Store") */
  liveLabel?: string;
  aboutUrl?: string;
  /** Proof worth a glance — "12k+ views", "Published on Chrome Web Store" */
  highlight?: string;
  featured?: boolean;
};

const projects: Project[] = [
  {
    title: "Agentic PDF RAG",
    description:
      "Serverless RAG pipeline for document chat with page-level citations. Features hierarchical chunking, multi-model LLM routing, and session-scoped privacy.",
    tech: ["FastAPI", "Redis", "Next.js 15", "RAG", "Milvus"],
    github: "https://github.com/kuldeep27396/agentic-rag",
    liveApp: "https://agentic-pdf-rag.vercel.app",
    aboutUrl: "https://agentic-pdf-rag.vercel.app/about",
    featured: true,
  },
  {
    title: "PR Review Agent",
    description:
      "Automated code review agent that analyzes PR sections, generates architectural flowcharts, and suggests actionable fixes under 10 seconds.",
    tech: ["FastAPI", "LangGraph", "LLMs", "Automation"],
    github: "https://github.com/kuldeep27396/pr-review-agent",
    liveApp: "https://github.com/apps/staffreview",
    liveLabel: "GitHub App",
    highlight: "Published as a GitHub App",
  },
  {
    title: "YouTube to Perplexity AI",
    description:
      "Browser extension that summarizes YouTube content with AI-assisted prompts and a lightweight product-style user experience.",
    tech: ["JavaScript", "Browser Extension", "Perplexity", "Product Build"],
    github: "https://github.com/kuldeep27396/youtube-summary-with-perplexity-extension",
    liveApp: "https://chromewebstore.google.com/detail/youtube-to-perplexity-ai/jgoiaakanloefcjgaecbmmifbnhecppl",
    liveLabel: "Chrome Web Store",
    highlight: "Published on the Chrome Web Store",
  },
  {
    title: "Technical Writing Newsletter",
    description:
      "A professional engineering newsletter with 12k+ views, focusing on the intersection of distributed systems, data engineering, and AI architecture.",
    tech: ["Technical Writing", "System Design", "Newsletter", "Architecture"],
    liveApp: "https://www.linkedin.com/newsletters/software-data-engineering-6983848189787271168/",
    liveLabel: "LinkedIn Newsletter",
    highlight: "12k+ views",
  },
  {
    title: "SplitKro",
    description:
      "Personal expense-sharing application built with product thinking, backend flows, and practical full-stack engineering tradeoffs.",
    tech: ["Full Stack", "Backend", "Product Build", "Application Design"],
    github: "https://github.com/kuldeep27396/SplitKro",
  },
  {
    title: "Real-Time E-Commerce Analytics",
    description:
      "Streaming analytics project around real-time e-commerce events, focused on event processing and operational insights.",
    tech: ["Apache Flink", "Streaming", "Analytics", "Kafka"],
    github: "https://github.com/kuldeep27396/RealTime-ECommerce-Analytics-Flink",
  },
  {
    title: "Airflow Deployment Patterns",
    description:
      "Collection of Airflow deployment and DAG patterns shaped around practical orchestration and production-oriented workflow design.",
    tech: ["Apache Airflow", "Python", "Orchestration", "Deployment"],
    github: "https://github.com/kuldeep27396/airflow-projects-deployed",
  },
];

/** "owner/repo" from a GitHub URL — shown under the title as the real name. */
const repoName = (url?: string) => url?.replace("https://github.com/", "") ?? "";

/** Every link leaves the site; say so for screen readers. */
const OpensInNewTab = () => <span className="sr-only">(opens in new tab)</span>;

/* 44px hit areas without growing the row: the padding is pulled back with negative margins. */
const primaryLink =
  "-my-1 inline-flex items-center gap-1.5 py-3 text-sm font-medium text-primary hover:underline";
const secondaryLink =
  "-my-1 link-ink inline-flex items-center gap-1.5 py-3 text-sm font-medium text-foreground";

/** One terracotta link per card — the one that shows the work (the live app, else the
    source). The rest are ink with an underline, so the accent stays an accent. */
const ProjectLinks = ({ project }: { project: Project }) => {
  const sourceIsPrimary = !project.liveApp;

  return (
    <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-4">
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Source code for ${project.title} on GitHub (opens in new tab)`}
          className={sourceIsPrimary ? primaryLink : secondaryLink}
        >
          <Github className="h-4 w-4" aria-hidden="true" />
          Source Code
          <OpensInNewTab />
        </a>
      )}
      {project.liveApp && (
        <a
          href={project.liveApp}
          target="_blank"
          rel="noopener noreferrer"
          className={primaryLink}
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          {project.liveLabel ?? "Live App"}
          <OpensInNewTab />
        </a>
      )}
      {project.aboutUrl && (
        <a
          href={project.aboutUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={secondaryLink}
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          About &amp; Architecture
          <OpensInNewTab />
        </a>
      )}
    </div>
  );
};

const Projects = () => {
  const featured = projects.find((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <Layout>
      <PageMeta
        title="GitHub & Personal Projects"
        description="Kuldeep Pal’s GitHub and personal projects: an agentic PDF RAG pipeline, a PR review agent published as a GitHub App, a Chrome extension, a data and AI newsletter."
        path="/projects"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="GitHub & Personal Projects"
            lede="A selection of personal projects from my public GitHub profile, spanning backend services, AI tooling, real-time data engineering, and browser products."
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

          {/* The featured project is a band, not a tall card: what it is on the left, what it
              does and where to see it on the right, so the list below starts sooner. */}
          {featured && (
            <Reveal>
              <article className="rounded-2xl bg-card p-5 shadow-card sm:p-6 md:grid md:grid-cols-[18rem_minmax(0,1fr)] md:gap-x-8 lg:grid-cols-[24rem_minmax(0,1fr)] lg:gap-x-12">
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold sm:text-2xl">{featured.title}</h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-medium text-primary">Featured project</span>
                    {featured.github && (
                      <span className="break-words font-mono text-xs text-muted-foreground">{repoName(featured.github)}</span>
                    )}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {featured.tech.map((t) => (
                      <TagPill key={t}>{t}</TagPill>
                    ))}
                  </div>
                </div>
                <div className="mt-5 min-w-0 md:mt-0">
                  <p className="text-measure text-sm leading-relaxed text-muted-foreground md:text-base">
                    {featured.description}
                  </p>
                  <ProjectLinks project={featured} />
                </div>
              </article>
            </Reveal>
          )}

          <h2 className="mb-3 mt-8 text-xl font-semibold sm:mt-10 sm:text-2xl">More projects</h2>

          {/* Three to a row from xl; at lg a third of the page is narrower than a phone and the text
              gets cramped. Each card keeps its whole description; the stack is one line of names
              instead of a second row of pills, which is what made the cards tall.
              The grid arrives whole; the cards never stagger and, not being links, never lift */}
          <motion.div {...revealSection} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rest.map((project) => (
              <article
                key={project.title}
                className="flex min-w-0 flex-col rounded-xl bg-card p-5 shadow-soft"
              >
                <h3 className="text-lg font-semibold">{project.title}</h3>
                {/* The full repository name is in `title`; in a third of the page it would otherwise
                    break mid-word onto a second line */}
                {project.github && (
                  <p
                    className="mt-0.5 truncate font-mono text-xs text-muted-foreground"
                    title={repoName(project.github)}
                  >
                    {repoName(project.github)}
                  </p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                  {project.highlight && (
                    <span className="inline-flex items-center rounded-full bg-tone-backend-bg px-2.5 py-1 text-xs font-semibold text-tone-backend-fg">
                      {project.highlight}
                    </span>
                  )}
                  {/* The stack always starts a new line, so a card with a pill and a card without one keep the same rhythm */}
                  <span className="basis-full text-xs font-medium leading-relaxed text-muted-foreground">
                    {project.tech.join(" · ")}
                  </span>
                </div>
                <ProjectLinks project={project} />
              </article>
            ))}
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Projects;
