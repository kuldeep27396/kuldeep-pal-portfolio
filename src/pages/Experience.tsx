import { motion } from "framer-motion";
import { MapPin, GraduationCap, FileCheck, ExternalLink } from "lucide-react";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { Card, TagPill, Reveal } from "@/components/primitives";
import { revealSection } from "@/lib/motion";

// Role titles are balanced like headings. In "Software Engineer 2 — …" the level and the dash
// are joined with no-break spaces (U+00A0), so the balance cannot split "Engineer 2" or leave
// "AI" alone on the last line. The longer Walmart title keeps its dash free: glued, it would
// take three lines on a 320px screen.
const experiences = [
  {
    company: "Walmart Global Tech",
    logo: "/company-logos/walmart.svg",
    location: "Bengaluru, India",
    role: "Senior Software Engineer — Backend, AI & Data",
    period: "Jun 2022 – Present",
    summary:
      "Building production backend services, AI agent systems, and data infrastructure — FastAPI and Spring Boot microservices, auth/RBAC, multi-tenancy, distributed caching, and async workflows; Pydantic AI agents with evals, guardrails, and human-in-the-loop review; alongside Kafka/Spark pipelines, observability, and cloud cost optimization.",
    tech: ["FastAPI", "Spring Boot", "Pydantic AI", "LangGraph", "Hazelcast", "Kafka", "Spark", "BigQuery", "GCS"],
  },
  {
    company: "ZS Associates",
    logo: "/company-logos/zs.svg",
    location: "Pune, India",
    role: "Software Engineer\u00A02\u00A0— Backend, Data & AI",
    period: "Sep 2021 – Jun 2022",
    summary:
      "Built core Flask backend APIs powering clinical trial analytics alongside Airflow warehouse pipelines, Spark optimization, data modeling, and entity resolution on AWS.",
    tech: ["Flask", "Python", "Airflow", "Spark", "AWS", "Data Modeling", "SQL"],
  },
  {
    company: "Tata Consultancy Services",
    logo: "/company-logos/tcs.svg",
    location: "Pune, India",
    role: "Software Engineer (Data Eng & Cloud)",
    period: "Sep 2018 – Sep 2021",
    clients: [
      { name: "Morgan Stanley", logo: "/company-logos/morganstanley.svg", wordmark: true },
      { name: "Nassau Re", logo: "/company-logos/nassau.png" },
    ],
    summary:
      "Delivered ETL, cloud migration, data warehousing, and serverless automation for enterprise clients on AWS, alongside analytics and OCR pipelines.",
    tech: ["AWS Glue", "Lambda", "Step Functions", "PySpark", "SQL", "Redshift"],
  },
];

const Experience = () => {
  return (
    <Layout>
      <PageMeta
        title="Work Experience"
        description="Kuldeep Pal’s work experience: Senior Software Engineer at Walmart Global Tech, with earlier roles at ZS Associates and TCS, across backend services, AI systems and data platforms."
        path="/experience"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="Work Experience"
            lede="Experience across product companies and consulting environments, focused on software engineering — backend services, production AI systems, and data platforms & infrastructure."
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
                          className="h-7 w-auto max-w-[120px] object-contain"
                          loading="lazy"
                        />
                        <h2 className="text-xl sm:text-2xl font-semibold">{exp.company}</h2>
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
                          client.wordmark ? (
                            // Wordmark logos speak their own name — render at
                            // readable width, no adjacent text
                            <span
                              key={client.name}
                              className="inline-flex items-center rounded-full bg-muted px-3 py-1.5"
                            >
                              <img
                                src={client.logo}
                                alt={client.name}
                                className="h-4 w-auto object-contain"
                                loading="lazy"
                              />
                            </span>
                          ) : (
                            <span
                              key={client.name}
                              className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1"
                            >
                              <img src={client.logo} alt="" className="h-4 w-4 object-contain" loading="lazy" />
                              <span className="text-xs font-medium text-foreground">{client.name}</span>
                            </span>
                          ),
                        )}
                      </p>
                    ) : null}
                    <p className="mt-4 text-measure text-sm leading-relaxed text-muted-foreground md:text-base">
                      {exp.summary}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {exp.tech.map((item) => (
                        <TagPill key={item}>{item}</TagPill>
                      ))}
                    </div>
                  </Card>
                </li>
              ))}
            </motion.ol>
          </div>

          {/* Same left edge as the role cards above (they sit inside the timeline's pl-10) */}
          <Reveal delay={0.1} className="mt-12 space-y-6 pl-10">
            <Card className="p-5 sm:p-7">
              <div className="flex flex-wrap items-start gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tone-ai-bg text-tone-ai-fg">
                  <GraduationCap className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold sm:text-2xl">IIT Kharagpur</h2>
                  <p className="mt-1 font-medium text-balance">Hands-on Approach to AI for Real-World Applications</p>
                  <p className="tnum mt-1 text-sm text-muted-foreground">
                    2026 – 2027 · 6-month certificate program with capstone · Sponsored by Walmart
                  </p>
                  <a
                    href="https://www.tcsion.com/hub/iit-kgp-certificate-program/hands-on-approach-to-ai/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="-my-1 mt-2 inline-flex items-center gap-1.5 py-3 text-sm font-medium text-primary hover:underline"
                  >
                    View Program
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </div>
              </div>
            </Card>

            <Card className="p-5 sm:p-7">
              <div className="flex flex-wrap items-start gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tone-frontend-bg text-tone-frontend-fg">
                  <GraduationCap className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold sm:text-2xl">Shri Vaishnav Institute of Technology and Science</h2>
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
          </Reveal>
        </div>
      </div>
    </Layout>
  );
};

export default Experience;
