import { motion } from "framer-motion";
import { MapPin, GraduationCap, FileCheck } from "lucide-react";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { Card, TagPill, Reveal } from "@/components/primitives";
import { revealSection } from "@/lib/motion";

// Role titles are balanced like headings. In "Software Engineer 2 — …" the level and the dash
// are joined with no-break spaces (U+00A0), so the balance cannot split "Engineer 2" or leave
// "AI" alone on the last line. The longer Walmart title keeps its dash free: glued, it would
// take three lines on a 320px screen.
/** Semantic pastel tones from docs/DESIGN.md §2 — every pair stays ≥4.5:1 in light and dark mode. */
const TONE = {
  backend: "bg-tone-backend-bg text-tone-backend-fg",
  ai: "bg-tone-ai-bg text-tone-ai-fg",
  data: "bg-tone-data-bg text-tone-data-fg",
  cloud: "bg-tone-cloud-bg text-tone-cloud-fg",
  craft: "bg-tone-craft-bg text-tone-craft-fg",
  platform: "bg-tone-platform-bg text-tone-platform-fg",
} as const;

const skillTone: Record<string, string> = {
  // Backend
  FastAPI: TONE.backend,
  "Spring Boot": TONE.backend,
  Flask: TONE.backend,
  "REST APIs": TONE.backend,
  Microservices: TONE.backend,
  "System Design": TONE.backend,
  Hazelcast: TONE.backend,
  "Auth & RBAC": TONE.backend,
  "Multi-Tenancy": TONE.backend,
  // AI
  "Pydantic AI": TONE.ai,
  "AI Agents": TONE.ai,
  RAG: TONE.ai,
  Evals: TONE.ai,
  Guardrails: TONE.ai,
  "Multi-Tenant MCP": TONE.ai,
  LangGraph: TONE.ai,
  // Data
  Kafka: TONE.data,
  Spark: TONE.data,
  "Spark SQL": TONE.data,
  PySpark: TONE.data,
  Airflow: TONE.data,
  BigQuery: TONE.data,
  PostgreSQL: TONE.data,
  Redshift: TONE.data,
  "Data Lake": TONE.data,
  Warehousing: TONE.data,
  "Data Modeling": TONE.data,
  "Entity Resolution": TONE.data,
  ETL: TONE.data,
  SQL: TONE.data,
  "Data Quality": TONE.data,
  // Cloud & Infra
  Kubernetes: TONE.cloud,
  "AWS Glue": TONE.cloud,
  Lambda: TONE.cloud,
  "Step Functions": TONE.cloud,
  Athena: TONE.cloud,
  "AWS EMR": TONE.cloud,
  "Cloud Migration": TONE.cloud,
  // Languages & Craft
  Python: TONE.craft,
  // Platform & Ops
  OpenObserve: TONE.platform,
  FinOps: TONE.platform,
};

const experiences = [
  {
    company: "Walmart Global Tech",
    logo: "/company-logos/walmart.svg",
    location: "Bengaluru, India",
    role: "Senior Software Engineer — Backend, AI & Data",
    period: "Jun 2022 – Present",
    summary:
      "Building production backend services, AI agent systems, and data infrastructure across FastAPI and Spring Boot microservices, auth/RBAC, multi\u2011tenancy, distributed caching, and async workflows. Also shipping Pydantic AI agents with evals, guardrails, and human\u2011in\u2011the\u2011loop review alongside Kafka/Spark pipelines, observability, and cloud cost optimization.",
    tech: [
      "FastAPI", "Spring Boot", "REST APIs", "Microservices", "System Design", "Hazelcast",
      "Auth & RBAC", "Multi-Tenancy", "Pydantic AI", "AI Agents", "RAG", "Evals",
      "Guardrails", "Multi-Tenant MCP", "LangGraph", "Kafka", "Spark", "BigQuery",
      "PostgreSQL", "Kubernetes", "OpenObserve", "FinOps",
    ],
  },
  {
    company: "ZS Associates",
    logo: "/company-logos/zs.svg",
    location: "Pune, India",
    role: "Software Engineer\u00A02\u00A0— Backend, AI & Data",
    period: "Sep 2021 – Jun 2022",
    summary:
      "Built core Flask backend APIs powering clinical trial analytics alongside Airflow warehouse pipelines, Spark optimization, data modeling, and entity resolution on AWS.",
    tech: [
      "Flask", "Python", "REST APIs", "System Design", "Airflow", "Spark",
      "Spark SQL", "Entity Resolution", "Data Modeling", "Warehousing", "AWS EMR", "SQL",
    ],
  },
  {
    company: "Tata Consultancy Services",
    logo: "/company-logos/tcs.svg",
    location: "Pune, India",
    role: "Software Engineer (Data Eng & Cloud)",
    period: "Sep 2018 – Sep 2021",
    clients: [
      { name: "Morgan Stanley", logo: "/company-logos/morganstanley.png", wordmark: true, solid: true },
      { name: "Nassau Re", logo: "/company-logos/nassau.png", wordmark: true },
    ],
    summary:
      "Delivered ETL, cloud migration, data warehousing, and serverless automation for enterprise clients on AWS, alongside analytics and OCR pipelines.",
    tech: [
      "AWS Glue", "Lambda", "Step Functions", "Athena", "Redshift", "Data Lake",
      "ETL", "PySpark", "Python", "SQL", "Data Quality", "Cloud Migration",
    ],
  },
];

const Experience = () => {
  return (
    <Layout>
      <PageMeta
        title="Work Experience — Walmart Global Tech, ZS, TCS"
        description="Kuldeep Pal’s work experience: Senior Software Engineer at Walmart Global Tech, with earlier backend, AI and data roles at ZS Associates and TCS."
        path="/experience"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="Work Experience"
            lede="Experience across product companies and consulting environments, focused on software engineering — backend services, production AI systems, and data engineering platforms & infra."
          />

          <div className="relative">
            {/* Timeline rail — brand gradient from terracotta to teal */}
            <div
              className="absolute left-[7px] top-2 bottom-2 w-px bg-gradient-to-b from-primary via-primary/50 to-secondary/40"
              aria-hidden="true"
            />

            {/* The timeline arrives whole; the cards inside never stagger */}
            <motion.ol {...revealSection} className="space-y-8">
              {experiences.map((exp) => (
                <li key={exp.company} className="relative pl-10">
                  <span
                    className="absolute left-0 top-7 h-[15px] w-[15px] rounded-full border-2 border-primary bg-background"
                    aria-hidden="true"
                  />
                  <Card className="p-5 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
                      <div className="flex items-center gap-3">
                        <img
                          src={exp.logo}
                          alt={`${exp.company} logo`}
                          className="h-6 w-auto max-w-[110px] object-contain sm:h-7 sm:max-w-[120px]"
                          loading="lazy"
                        />
                        <h2 className="text-lg font-semibold sm:text-2xl">{exp.company}</h2>
                      </div>
                      <p className="tnum text-sm text-muted-foreground">{exp.period}</p>
                    </div>
                    {/* A role title is a heading in everything but tag: balanced like the headings */}
                    <p className="mt-1 font-medium text-balance">{exp.role}</p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {exp.location}
                    </p>
                    {exp.clients ? (
                      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-muted-foreground">
                        <span>Clients:</span>
                        {exp.clients.map((client) =>
                          client.wordmark && client.logo ? (
                            // Wordmark logos speak their own name — render at
                            // readable width, no adjacent text
                            "solid" in client && client.solid ? (
                              <img
                                key={client.name}
                                src={client.logo}
                                alt={client.name}
                                className="h-7 w-auto rounded-md object-contain"
                                loading="lazy"
                              />
                            ) : (
                              <span
                                key={client.name}
                                className="inline-flex h-7 items-center rounded-full bg-muted px-3"
                              >
                                <img
                                  src={client.logo}
                                  alt={client.name}
                                  className="h-4 w-auto object-contain"
                                  loading="lazy"
                                />
                              </span>
                            )
                          ) : (
                            <span
                              key={client.name}
                              className="inline-flex h-7 items-center gap-1.5 rounded-full bg-muted px-3"
                            >
                              {client.logo ? (
                                <img src={client.logo} alt="" className="h-4 w-4 object-contain" loading="lazy" />
                              ) : null}
                              <span className="text-xs font-medium text-foreground">{client.name}</span>
                            </span>
                          ),
                        )}
                      </p>
                    ) : null}
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground md:text-base">
                      {exp.summary}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {exp.tech.map((item) => (
                        <TagPill key={item} className={skillTone[item]}>
                          {item}
                        </TagPill>
                      ))}
                    </div>
                  </Card>
                </li>
              ))}
            </motion.ol>
          </div>

          {/* Same left edge as the role cards above (they sit inside the timeline's pl-10) */}
          <Reveal delay={0.1} className="mt-12 pl-10">
            <h2 className="mb-4 text-xl font-semibold sm:text-2xl">Education</h2>
            <div className="space-y-6">
              <Card className="p-5 sm:p-7">
                <div className="flex flex-wrap items-start gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tone-ai-bg text-tone-ai-fg">
                    <GraduationCap className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold sm:text-2xl">IIT Kharagpur</h3>
                    <p className="mt-1 font-medium text-balance">Hands-on Approach to AI for Real-World Applications</p>
                    <p className="tnum mt-1 text-sm text-muted-foreground">
                      2026 – 2027 (In progress) · 6-month certificate program with capstone · Sponsored by Walmart
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-5 sm:p-7">
                <div className="flex flex-wrap items-start gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tone-frontend-bg text-tone-frontend-fg">
                    <GraduationCap className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold sm:text-2xl">Shri Vaishnav Institute of Technology and Science</h3>
                    <p className="mt-1 font-medium text-balance">B.E. (Honours) in Computer&nbsp;Science Engineering</p>
                    <p className="tnum mt-1 text-sm text-muted-foreground">
                      Jul 2014 – Jul 2018 · Indore, MP, India
                    </p>
                    <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                      <FileCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="tnum">GATE CSE 2020 · 90th Percentile</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </Reveal>
        </div>
      </div>
    </Layout>
  );
};

export default Experience;
