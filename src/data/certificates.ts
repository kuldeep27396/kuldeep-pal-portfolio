// Certification data — extracted from the page component for maintainability.

export type CredentialType = "award" | "certification";

export type Certification = {
  title: string;
  issuer: string;
  issued: string;
  expires?: string;
  credentialId?: string;
  skills?: string[];
  credentialUrl?: string;
  /** Issuer brand mark (see public/company-logos, public/skill-logos); falls back to a tinted icon */
  logo?: string;
  /** One-line context (used mainly for internal awards) */
  note?: string;
  /** Awards/career milestones render with a chip and sort to their date like everything else */
  type?: CredentialType;
};

/** issuer -> logo map, applied where a credential has no explicit logo.
 *  `wordmark: true` marks logos that contain the issuer name — render those
 *  without the adjacent text label. Everything else is an icon + name. */
const issuerLogos: Record<string, { src: string; wordmark?: boolean }> = {
  "Walmart Global Tech": { src: "/company-logos/walmart.svg", wordmark: true },
  LangChain: { src: "/skill-logos/langchain.svg" },
  Astronomer: { src: "/skill-logos/apacheairflow.svg" },
  HackerRank: { src: "/company-logos/hackerrank.png" },
  LinkedIn: { src: "/company-logos/linkedin.svg", wordmark: true },
  Databricks: { src: "/company-logos/databricks.png" },
  Udemy: { src: "/company-logos/udemy.svg", wordmark: true },
  Udacity: { src: "/company-logos/udacity.svg", wordmark: true },
  "Amazon Web Services (AWS)": { src: "/company-logos/aws.svg" },
  "The Linux Foundation": { src: "/company-logos/linuxfoundation.png" },
};

// Flat credential list — the ledger's source of truth. Add new entries to
// the group that matches their year; they flow into the sorted list below.
const certificationGroups: Array<{ year: string; items: Certification[] }> = [
  {
    year: "2026",
    items: [
      {
        title: "Top 5 — Global Tech Hackathon",
        issuer: "Walmart Global Tech",
        issued: "Jun 2026",
        skills: ["AI Agents", "Multi-Tenancy", "Innovation"],
        note: "Top 5 finalist & Winner Spotlight — multi-tenant AI SRE platform",
        type: "award",
      },
      {
        title: "Engineering Innovation Award",
        issuer: "Walmart Global Tech",
        issued: "Mar 2026",
        skills: ["Innovation", "Architecture", "AI Agents"],
        note: "Internal award for AI-agent architecture, cloud cost & token optimization",
        type: "award",
      },
      {
        title: "Hackathon — 2× Bronze Medalist (Top 13%)",
        issuer: "HackerRank",
        issued: "2026",
        skills: ["AI Agent"],
        note: "Top 13% & top 14% of ~3,000 participants across two Orchestrate editions — building AI agents",
        credentialUrl: "https://www.hackerrank.com/profile/kuldeep27396",
        type: "award",
      },
      {
        title: "Hands-on Approach to AI for Real-World Applications",
        issuer: "IIT Kharagpur",
        issued: "2026",
        note: "2026 – 2027 (In progress) · 6-month certificate program with capstone · Sponsored by Walmart",
        skills: ["AI/ML", "Agents", "LLMs"],
        credentialUrl: "https://www.tcsion.com/hub/iit-kgp-certificate-program/hands-on-approach-to-ai/",
      },
      {
        title: "Programming with Generative AI",
        issuer: "IIT Guwahati (Coursera)",
        issued: "2026",
        credentialUrl: "https://www.coursera.org/account/accomplishments/verify/SYFP45DX9H14",
        skills: ["GenAI", "LLMs"],
      },
      {
        title: "Best-In-Class: GenAI Accelerator Program",
        issuer: "Global Tech Academy / upGrad (Coursera)",
        issued: "2026",
        credentialUrl: "https://www.coursera.org/account/accomplishments/verify/S5HAQVH6Q4QC",
        skills: ["GenAI", "AI Agents"],
      },
      {
        title: "Software Engineer Certificate (Coding, SQL, REST API)",
        issuer: "HackerRank",
        issued: "2026",
        credentialId: "1de3cd060620",
        skills: ["SQL", "Data Structures", "REST API"],
      },
    ],
  },
  {
    year: "2025",
    items: [
      {
        title: "LangGraph",
        issuer: "LangChain",
        issued: "Oct 2025",
        expires: "Oct 2034",
        credentialId: "brypjmrlds",
        skills: ["GenAI", "LangChain"],
      },
      {
        title: "Data Streaming Engineer",
        issuer: "Confluent",
        issued: "Jul 2025",
        expires: "Jul 2027",
        credentialId: "155446074",
        skills: ["Apache Spark Streaming", "Distributed Systems"],
        credentialUrl:
          "https://sei.caveon.com/score/WyI5NWViYjIxNS1jYjI3LTRiNzYtOWFhOC0zNDkxZjE4YWQ3NTMiLGZhbHNlXQ.XH3TIHdTob_vh-KjljqRutd8y60",
      },
      {
        title: "DAG Authoring for Apache Airflow",
        issuer: "Astronomer",
        issued: "Mar 2025",
        credentialId: "34d34e84-dc09-4240-9e62-de866d30e7ca",
        skills: ["Apache Airflow"],
      },
      {
        title: "Apache Iceberg: 101",
        issuer: "Dremio",
        issued: "Mar 2025",
        credentialId: "66acfa3e81a4aaa8cb03029b",
        skills: ["Apache Iceberg"],
      },
      {
        title: "SQL Certificate",
        issuer: "HackerRank",
        issued: "Jan 2025",
        credentialId: "94bc0149665e",
        skills: ["Data Systems"],
      },
      {
        title: "L3 to L4 Career Promotion",
        issuer: "Walmart Global Tech",
        issued: "Apr 2025",
        skills: ["Seniority", "Ownership", "Technical Leadership"],
        note: "Career promotion for ownership and technical leadership",
        type: "award",
      },
      {
        title: "2× Bravo Award — Excellence in Execution",
        issuer: "Walmart Global Tech",
        issued: "Jan 2025",
        skills: ["Execution", "Reliability"],
        note: "Won twice — internal award for excellence in execution",
        type: "award",
      },
    ],
  },
  {
    year: "2024",
    items: [
      {
        title: "Academy Accreditation - Databricks Fundamentals",
        issuer: "Databricks",
        issued: "Nov 2024",
        expires: "Nov 2025",
        credentialId: "122644714",
        skills: ["Apache Spark", "PySpark"],
      },
      {
        title: "Spring: Spring Security",
        issuer: "LinkedIn",
        issued: "Sep 2024",
        skills: ["Spring Framework", "Spring Boot"],
      },
      {
        title: "Kubernetes: Microservices (2018)",
        issuer: "LinkedIn",
        issued: "Jun 2024",
        skills: ["Reliability", "Server Side", "Microservices"],
      },
      {
        title: "Data Structures & Algorithms Mini-Course",
        issuer: "Back To Back SWE",
        issued: "Jan 2024",
        skills: ["Algorithms", "Data Structures"],
      },
      {
        title: "Walmart Impact Award",
        issuer: "Walmart Global Tech",
        issued: "Dec 2024",
        skills: ["Cost Optimization", "Mentoring"],
        note: "Internal award for cost optimization & mentoring recognition",
        type: "award",
      },
    ],
  },
  {
    year: "2023",
    items: [
      {
        title: "Academy Accreditation - Generative AI Fundamentals",
        issuer: "Databricks",
        issued: "Jul 2023",
        expires: "Jul 2025",
        credentialId: "78724246",
      },
    ],
  },
  {
    year: "2022",
    items: [
      {
        title: "Scala 3 & Functional Programming Essentials",
        issuer: "Rock the JVM",
        issued: "Oct 2022",
        credentialId: "cert_qr6m6xw6",
        skills: ["Scala", "Apache Spark Streaming"],
      },
      {
        title: "Elasticsearch Masterclass",
        issuer: "Udemy",
        issued: "Sep 2022",
        credentialId: "UC-088e0343-f1ba-4466-ae3d-de2c52ea0dbd",
        skills: ["Elasticsearch"],
      },
      {
        title: "The Practices of High-Performing Employees",
        issuer: "LinkedIn",
        issued: "Oct 2022",
      },
      {
        title: "Astronomer Certification for Apache Airflow Fundamentals",
        issuer: "Astronomer",
        issued: "Feb 2022",
        credentialId: "204f85a3-f256-44b1-9f81-3077cc1e341a",
        skills: ["Apache Airflow"],
      },
    ],
  },
  {
    year: "2021",
    items: [
      {
        title: "ML and Data Foundations on AWS",
        issuer: "Udacity",
        issued: "Oct 2021",
        skills: ["Python"],
      },
      {
        title: "Problem Solving",
        issuer: "HackerRank",
        issued: "Dec 2021",
        credentialId: "0eacd252bc7e",
        skills: ["Python"],
      },
      {
        title: "Apache Spark Essential Training",
        issuer: "LinkedIn",
        issued: "Aug 2021",
        skills: ["SQL", "Apache Spark Streaming"],
      },
      {
        title: "Interpersonal Communication",
        issuer: "LinkedIn",
        issued: "Aug 2021",
      },
      {
        title: "CutShort Certified Data Science - Basic",
        issuer: "Cutshort",
        issued: "May 2021",
        credentialId: "46159",
      },
      {
        title: "Data Analytics on AWS",
        issuer: "Amazon Web Services (AWS)",
        issued: "Apr 2021",
        credentialId: "wZ_7a6qPyEu5dfaWTcSrGQ2",
        skills: ["SQL"],
      },
      {
        title: "SQL",
        issuer: "HackerRank",
        issued: "Apr 2021",
        credentialId: "83ba8d31178f",
        skills: ["SQL", "MySQL"],
      },
    ],
  },
  {
    year: "2020",
    items: [
      {
        title: "Python for Data Science and Machine Learning Bootcamp",
        issuer: "Udemy",
        issued: "Sep 2020",
        credentialId: "UC-71092ea2-6f90-44e5-b7ee-ebc4a3969d6a",
        skills: ["Python"],
      },
      {
        title: "Python Basic",
        issuer: "HackerRank",
        issued: "Jul 2020",
        credentialId: "504D41D89016",
        skills: ["Python"],
      },
    ],
  },
  {
    year: "Earlier / Undated",
    items: [
      {
        title: "Introduction to Linux (edX)",
        issuer: "The Linux Foundation",
        issued: "Date not listed",
        credentialId: "e14a964141504f15869757115a76947e",
      },
    ],
  },
];

/** Resolve a credential's logo: explicit field first, then issuer match. */
export const issuerLogo = (
  cert: Certification,
): { src: string; wordmark?: boolean } | undefined => cert.logo !== undefined
  ? { src: cert.logo }
  : issuerLogos[cert.issuer];

/**
 * Certifications are grouped by domain (not by year) so the page reads as a
 * capability map — nothing reads as "old". Titles below must cover every
 * certification; anything unmapped falls into Professional.
 */
export type CredentialDomain = "Backend" | "Data" | "AI & ML" | "Professional";

const domainByTitle: Record<string, CredentialDomain> = {
  // Backend — services, APIs, systems, CS fundamentals
  "Software Engineer Certificate (Coding, SQL, REST API)": "Backend",
  "Spring: Spring Security": "Backend",
  "Kubernetes: Microservices (2018)": "Backend",
  "Data Structures & Algorithms Mini-Course": "Backend",
  "Problem Solving": "Backend",
  "Python Basic": "Backend",
  "Introduction to Linux (edX)": "Backend",
  // Data — pipelines, streaming, warehousing, SQL, search
  "Data Streaming Engineer": "Data",
  "DAG Authoring for Apache Airflow": "Data",
  "Apache Iceberg: 101": "Data",
  "SQL Certificate": "Data",
  "Academy Accreditation - Databricks Fundamentals": "Data",
  "Scala 3 & Functional Programming Essentials": "Data",
  "Elasticsearch Masterclass": "Data",
  "Astronomer Certification for Apache Airflow Fundamentals": "Data",
  "Apache Spark Essential Training": "Data",
  "Data Analytics on AWS": "Data",
  SQL: "Data",
  // AI & ML — machine learning, GenAI, agents
  "Hands-on Approach to AI for Real-World Applications": "AI & ML",
  "Programming with Generative AI": "AI & ML",
  "Best-In-Class: GenAI Accelerator Program": "AI & ML",
  LangGraph: "AI & ML",
  "Academy Accreditation - Generative AI Fundamentals": "AI & ML",
  "ML and Data Foundations on AWS": "AI & ML",
  "CutShort Certified Data Science - Basic": "AI & ML",
  "Python for Data Science and Machine Learning Bootcamp": "AI & ML",
  // Professional — craft, communication, product
  "The Practices of High-Performing Employees": "Professional",
  "Interpersonal Communication": "Professional",
};

export const domainOf = (cert: Certification): CredentialDomain =>
  domainByTitle[cert.title] ?? "Professional";

const MONTHS: Record<string, number> = {
  Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6,
  Jul: 7, Aug: 8, Sep: 9, Sept: 9, Oct: 10, Nov: 11, Dec: 12,
};

/** "Mar 2026" -> 202603; year-only ("2026") sorts last within its year; undated sorts last overall. */
const dateRank = (issued: string): number => {
  const [mon, year] = issued.split(" ");
  const y = Number(year);
  if (!y) return 0;
  return y * 100 + (MONTHS[mon] ?? 12);
};

/** Every credential, newest first — the ledger order. */
export const allCredentials: Certification[] = certificationGroups
  .flatMap((group) => group.items)
  .sort((a, b) => dateRank(b.issued) - dateRank(a.issued));

/** Walmart/employer awards — rendered as hero cards. */
export const awards = allCredentials.filter((c) => c.type === "award");

/** Professional certifications — rendered as the ledger. */
export const certifications = allCredentials.filter((c) => c.type !== "award");
