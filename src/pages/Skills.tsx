import { motion } from "framer-motion";
import { Code2, Database, Brain, Server, Cloud, Workflow, Boxes } from "lucide-react";
import { cn } from "@/lib/utils";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { revealSection } from "@/lib/motion";

/** Skills with an official mark get it; everything else is name-only. */
const skillLogos: Record<string, string> = {
  PySpark: "/skill-logos/apachespark.svg",
  Spark: "/skill-logos/apachespark.svg",
  Kafka: "/skill-logos/apachekafka.svg",
  Airflow: "/skill-logos/apacheairflow.svg",
  BigQuery: "/skill-logos/googlebigquery.svg",
  LangGraph: "/skill-logos/langgraph.svg",
  FastAPI: "/skill-logos/fastapi.svg",
  "Spring Boot": "/skill-logos/springboot.svg",
  Python: "/skill-logos/python.svg",
  Java: "/skill-logos/java.svg",
  Scala: "/skill-logos/scala.svg",
  GCP: "/skill-logos/googlecloud.svg",
  GCS: "/skill-logos/gcs.svg",
  Docker: "/skill-logos/docker.svg",
  Kubernetes: "/skill-logos/kubernetes.svg",
  Git: "/skill-logos/git.svg",
  Flask: "/skill-logos/flask.svg",
  "Pydantic AI": "/skill-logos/pydantic.svg",
  AWS: "/company-logos/aws.svg",
  S3: "/skill-logos/amazons3.svg",
  Redshift: "/skill-logos/amazonredshift.svg",
  "Azure SQL": "/skill-logos/microsoftazure.svg",
  Elasticsearch: "/skill-logos/elasticsearch.svg",
  Milvus: "/skill-logos/milvus.svg",
  PostgreSQL: "/skill-logos/postgresql.svg",
  "GitHub Actions": "/skill-logos/githubactions.svg",
  OpenTelemetry: "/skill-logos/opentelemetry.svg",
  "Apache Iceberg": "/skill-logos/apacheiceberg.svg",
  "Apache Hudi": "/skill-logos/apachehudi.png",
  "AWS Lambda": "/skill-logos/awslambda.svg",
};

const skillCategories = [
  {
    title: "Backend Engineering",
    icon: Server,
    description: "Production backend delivery, APIs, and distributed reliability.",
    tone: "bg-tone-backend-bg text-tone-backend-fg",
    skills: ["FastAPI", "Spring Boot", "Flask", "REST APIs", "Microservices", "System Design", "Event-Driven", "Kafka", "Hazelcast", "Auth & RBAC"],
  },
  {
    title: "Programming",
    icon: Code2,
    description: "Languages used across backend, AI, and data platform work.",
    tone: "bg-tone-craft-bg text-tone-craft-fg",
    skills: ["Python", "SQL", "Java", "Scala", "Shell Scripting"],
  },
  {
    title: "AI Engineering & Agents",
    icon: Brain,
    description: "Production LLM systems, agent harnesses, and eval-backed reliability.",
    tone: "bg-tone-ai-bg text-tone-ai-fg",
    skills: ["AI Agents", "Agent Harnesses", "Pydantic AI", "Evals (LLM-as-a-Judge)", "Guardrails", "Human-in-the-Loop", "Multi-Tenant MCP", "LangGraph", "RAG", "Agent Workflows"],
  },
  {
    title: "Data Engineering Platforms & Infra",
    icon: Database,
    description: "Streaming, lakehouse platforms, and batch data infrastructure.",
    tone: "bg-tone-data-bg text-tone-data-fg",
    skills: ["Kafka", "Spark", "PySpark", "Airflow", "Apache Iceberg", "Apache Hudi", "Delta Lake", "Lakehouse", "Data Modeling", "BigQuery"],
  },
  {
    title: "Cloud and Infra",
    icon: Cloud,
    description: "Delivery and operations across AWS, GCP, and containers.",
    tone: "bg-tone-cloud-bg text-tone-cloud-fg",
    skills: ["AWS", "GCP", "Docker", "Kubernetes", "CI/CD", "GitHub Actions", "Canary Releases", "Liquibase", "AWS Lambda", "S3", "GCS", "Git"],
  },
  {
    title: "Databases and Search",
    icon: Boxes,
    description: "OLTP, analytical, vector, and search stores.",
    tone: "bg-tone-frontend-bg text-tone-frontend-fg",
    skills: ["PostgreSQL", "pgvector", "FAISS", "Elasticsearch", "Redshift", "Azure SQL", "Milvus"],
  },
  {
    title: "Platform Workflow",
    icon: Workflow,
    description: "Observability, reliability, cost efficiency, and engineering craft.",
    tone: "bg-tone-platform-bg text-tone-platform-fg",
    skills: ["Observability", "OpenTelemetry", "OpenObserve", "Security & AppSec", "FinOps", "Multi-Tenancy", "Idempotency", "Platform Reliability", "Technical Mentorship"],
  },
];

const categorySlug = (title: string) => title.replace(/[^a-z]/gi, "-").toLowerCase();

const SkillBadge = ({ skill }: { skill: string }) => {
  const logo = skillLogos[skill];

  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-[13px] font-medium text-foreground">
      {/* Official mark in a chip-sized circle; the name is adjacent text, so the logo needs no alt */}
      {logo ? (
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background" aria-hidden="true">
          <img src={logo} alt="" className="h-4 w-4 object-contain" loading="lazy" />
        </span>
      ) : null}
      <span>{skill}</span>
    </span>
  );
};

const Skills = () => {
  return (
    <Layout>
      <PageMeta
        title="Skills — Backend, AI Engineering & Data"
        description="Kuldeep Pal’s tech stack: backend engineering, AI engineering & agents, data engineering platforms & infra, cloud, databases, and platform workflow."
        path="/skills"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="Tech Stack & Focus Areas"
            lede="The stack I reach for across backend services, AI systems, and data engineering platforms & infra."
          />

          {/* The categories arrive whole; they never stagger */}
          <motion.div {...revealSection} className="grid gap-4 md:grid-cols-2">
            {skillCategories.map((category, index) => {
              // Backend is the craft, so it leads with the full first row
              const leads = index === 0;

              return (
                <section
                  key={category.title}
                  className={cn("rounded-xl bg-card p-5 shadow-soft sm:p-6", leads && "md:col-span-2")}
                  aria-labelledby={`skills-${categorySlug(category.title)}`}
                >
                  <div className="mb-5 flex items-start gap-4">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${category.tone}`}>
                      <category.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2
                        id={`skills-${categorySlug(category.title)}`}
                        className="text-xl font-semibold sm:text-2xl"
                      >
                        {category.title}
                      </h2>
                      <p className="mt-0.5 text-sm text-muted-foreground">{category.description}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill) => (
                      <SkillBadge key={skill} skill={skill} />
                    ))}
                  </div>
                </section>
              );
            })}
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Skills;
