import { motion } from "framer-motion";
import { Github, ExternalLink, FolderGit2 } from "lucide-react";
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
      "A professional engineering newsletter with over 12k+ views, focusing on the intersection of distributed systems, data engineering, and AI architecture.",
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
    title: "Apache Pinot Real-Time OLAP",
    description:
      "Architectural exploration and deployment of Apache Pinot for real-time analytical queries on massive streaming datasets.",
    tech: ["Apache Pinot", "Real-time OLAP", "Streaming", "Presto/Trino"],
    github: "https://github.com/kuldeep27396/Apache-Pinot-with-Kafka-Realtime-OLAP",
  },
  {
    title: "Airflow Deployment Patterns",
    description:
      "Collection of Airflow deployment and DAG patterns shaped around practical orchestration and production-oriented workflow design.",
    tech: ["Apache Airflow", "Python", "Orchestration", "Deployment"],
    github: "https://github.com/kuldeep27396/airflow-projects-deployed",
  },
  {
    title: "Data Engineering Notebooks",
    description:
      "Personal notebooks and mini-projects covering Spark, streaming, warehousing, and hands-on data engineering practice.",
    tech: ["Spark", "Kafka", "SQL", "Data Engineering"],
    github: "https://github.com/kuldeep27396/All-Data-engineering-Notebooks-Projects",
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
          aria-label={`Source code for ${project.title} on GitHub`}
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
      <PageMeta title="GitHub & Personal Projects" path="/projects" />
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

          {featured && (
            <Reveal>
              <article className="rounded-2xl bg-card p-6 shadow-card sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-tone-backend-bg text-tone-backend-fg">
                    <FolderGit2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xl font-semibold sm:text-2xl">{featured.title}</h2>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="font-medium text-primary">Featured project</span>
                      {featured.github && (
                        <span className="break-words font-mono text-xs text-muted-foreground">{repoName(featured.github)}</span>
                      )}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-measure text-sm leading-relaxed text-muted-foreground md:text-base">
                  {featured.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {featured.tech.map((t) => (
                    <TagPill key={t}>{t}</TagPill>
                  ))}
                </div>
                <ProjectLinks project={featured} />
              </article>
            </Reveal>
          )}

          <div className="mb-4 mt-12 flex items-baseline gap-3 sm:mt-16">
            <h2 className="text-xl font-semibold sm:text-2xl">More projects</h2>
            <span className="tnum text-xs text-muted-foreground">
              {rest.length} repositor{rest.length === 1 ? "y" : "ies"}
            </span>
          </div>

          {/* The grid arrives whole; the cards never stagger and, not being links, never lift */}
          <motion.div {...revealSection} className="grid gap-4 md:grid-cols-2">
            {rest.map((project) => (
              <article
                key={project.title}
                className="flex min-w-0 flex-col rounded-xl bg-card p-5 shadow-soft sm:p-6"
              >
                <h3 className="text-lg font-semibold">{project.title}</h3>
                {/* A grid item is only as narrow as its longest unbreakable word, so the repo name wraps */}
                {project.github && (
                  <p className="mt-0.5 break-words font-mono text-xs leading-relaxed text-muted-foreground">{repoName(project.github)}</p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.tech.map((t) => (
                    <TagPill key={t}>{t}</TagPill>
                  ))}
                  {project.highlight && (
                    <span className="inline-flex items-center rounded-full bg-tone-backend-bg px-2.5 py-1 text-xs font-semibold text-tone-backend-fg">
                      {project.highlight}
                    </span>
                  )}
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
