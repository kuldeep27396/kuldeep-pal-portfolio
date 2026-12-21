import { motion } from "framer-motion";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/primitives";
import { revealSection } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useState } from "react";

type Recommendation = {
  name: string;
  headline: string;
  date: string;
  context: string;
  content: string;
  /** A portrait from public/recommenders/. Without one the card is unchanged: no initials,
      no placeholder. */
  photo?: string;
};

const recommendations: Recommendation[] = [
  {
    name: "Nimin Prabha Sasidharan",
    headline:
      "Senior Manager, Agentic Workflow Architecture & Simulation @ Walmart | AI-Native Platforms | Driving Scalable Intelligent Operations",
    date: "March 20, 2026",
    context: "Senior colleague, not his manager",
    content:
      "I have worked closely with Kuldeep for over 3 years and he is one of the most proactive and intellectually curious engineers I have worked with.\n\nHe came in as a data engineer and organically grew into full stack development not because it was asked of him but because he identified gaps and filled them. That kind of ownership is hard to teach.\n\nWhat really stood out was his work around coding agents. When the team was still figuring out how to approach AI-assisted development, Kuldeep went deep on it, experimented, and came back with concrete standards and guidelines that the whole team adopted. He raised the bar on how we write and review code using coding agents and the velocity improvement was noticeable.\n\nHe is technically sharp, collaborative and the kind of engineer who makes the people around him better. I would work with him again without hesitation.",
  },
  {
    name: "Payal Ghosal",
    headline:
      "Financial Analyst - Technology Lead in Siemens | Tableau | Power BI | SQL | ETL | Ex Synechron | Ex Accenture | Ex TCSer",
    date: "February 13, 2024",
    context: "Same team",
    content:
      "I have had the pleasure of working closely with Kuldeep Pal for over a year at TCS, where he has consistently demonstrated exceptional expertise in the field of Big Data Analytics, Programming (Python) and Cloud technologies. Kuldeep's dedication to his work, combined with his extensive knowledge, makes him an invaluable asset to any team.\n\nKuldeep is a highly skilled Data Engineer with a keen eye for detail and a proactive approach to problem-solving. He possesses a deep understanding of designing and implementing scalable data pipelines for both batch processing and real-time streaming, which has significantly contributed to the success of our projects at Walmart.\n\nThroughout our collaboration, Kuldeep has showcased his proficiency in various technologies, including Python, PySpark, SQL, AWS, and GCP, among others. His ability to adapt to new technologies and methodologies has been instrumental in delivering high-quality solutions to complex business challenges.\n\nMoreover, Kuldeep's commitment to continuous learning and innovation is truly commendable. He actively seeks out opportunities to expand his knowledge and skill set, which reflects his dedication to personal and professional growth.\n\nIn addition to his technical expertise, Kuldeep is a reliable team player and an excellent communicator. He effectively collaborates with cross-functional teams, demonstrates strong leadership qualities, and consistently delivers results that exceed expectations.\n\nI have no hesitation in recommending Kuldeep Pal for any role that requires a talented and experienced Senior Data Engineer. He would be a valuable addition to any organization, and I am confident that he will continue to excel in his career endeavors.",
  },
  {
    name: "Rahul Patel",
    headline: "Faculty at Sunstone",
    date: "February 22, 2023",
    context: "His teacher",
    content:
      "I am writing to highly recommend my former student, Kuldeep, for any opportunity that he may pursue. Kuldeep completed his B.Tech in Computer Science from our institution over a period of 4 years. During his time here, Kuldeep was an outstanding student who consistently demonstrated exceptional skills and knowledge in his field.\n\nSince graduating, Kuldeep has worked as a Data Engineer at Walmart, where he has excelled in his role. He has extensive experience in building data warehouses and data lakes using modern cloud platforms and technologies. He is highly skilled in implementing and automating data pipelines, ETL processes, data cleaning, processing, and standardization using machine learning and NLP techniques. Additionally, he has expertise in data migration, both homogenous and heterogenous.\n\nKuldeep has extensive experience working with various technologies, including Python, PySpark, SQL, Pandas, AWS, Redshift, RDS, PostgreSQL, MySQL, S3, Cloud Data Store, AWS Glue & EMR, Airflow, Tableau, Excel, Hadoop, Hive, Spark, NLP, Jupyter Notebook, and data structures. He has demonstrated his ability to design and develop complex data pipelines and data processing systems, making him an asset to any organization.\n\nKuldeep's excellent communication skills, strong work ethic, and ability to work well under pressure have made him a valuable member of the Walmart team. He is a team player who is always willing to lend a hand and collaborate with his colleagues. His strong problem-solving skills and attention to detail have been instrumental in delivering high-quality work.\n\nOverall, I am confident that Kuldeep would be an asset to any team or organization. He is a highly skilled and dedicated individual with a strong work ethic, passion for learning, and impressive skill set. I highly recommend him without hesitation.",
  },
  {
    name: "Sundarm Soni",
    headline:
      "SDE - III (Full Stack Web Developer) @ Morgan Stanley | Ex-Tide | Ex-HCLite | Ex-TCSer | Angular | React | Typescript | Javascript | Rxjs | Microfrontends | BFF | GCP | 2x OCI Certified",
    date: "August 1, 2022",
    context: "Different teams",
    content:
      "Kuldeep is an excellent resource, and a master at Data Engineering. He is one of the most valuable person I came across with. He is dedicated hard and smart worker. He has an easiness to build interpersonal relations with others. He is always capable of adapting new work environments. He is a quick learner with excellent fundamentals. I am sure he will be a real gem for any organisation and clients with whom he will be working with.",
  },
  {
    name: "Srisakhi Sengupta",
    headline: "Senior Manager at Morgan Stanley",
    date: "April 25, 2019",
    context: "His manager",
    content:
      "I had the chance to work with Kuldeep for almost 6 months in TCS, collaborating in a sales and trading, middle office, production support project. It's rare that you come across a standout talent like Kuldeep. He has sound technical knowledge and is always keen to learn new things. He has the ability to juggle between multiple tasks and is a man of his words. He is a team player. As a team member, Kuldeep earns my highest recommendation.",
  },
  {
    name: "Aishwarya Mahajan",
    headline: "Deep Learning Engineer | Computer Vision | Generative AI | NIT Calicut",
    date: "April 13, 2019",
    context: "Same team",
    content:
      "Few people have the opportunity to work with someone 'Ridiculously efficient' like Kuldeep. I had the pleasure of working with Kuldeep collaborating on several project and I'm fairly impressed by the proficiency he commands on his skills. No matter how tense a meeting, Kuldeep made sure everyone left with a smile. He demonstrates enthusiasm, resourcefulness and critical thinking in unusual situations to accomplish the end goal. Kuldeep would be an asset to any company.",
  },
  {
    name: "Divyesh Kuchekar",
    headline: "Data Engineering @ NTT",
    date: "July 26, 2018",
    context: "Classmate",
    content:
      "I know Kuldeep as a hard working, very serious and motivated team player. He is a great networker and focused guy. He is perfectly a good asset for any organization as he is good in software development and have good experience in multiple projects. He is always ready for any kind of support when needed.",
  },
];

const LINKEDIN_URL = "https://www.linkedin.com/in/kuldeep27396/details/recommendations/";

/** The lead quote previews to two paragraphs in a wide column; a card previews to about four lines. */
const LEAD_PREVIEW_LENGTH = 360;
const CARD_PREVIEW_LENGTH = 220;

/** The longest run of whole sentences within `limit` characters, so a preview never stops
    mid-sentence or mid-word. A first sentence longer than the limit is cut at a word. */
const previewOf = (text: string, limit: number) => {
  if (text.length <= limit) return { text, clipped: false };
  const head = text.slice(0, limit);
  const sentenceEnds = Array.from(head.matchAll(/[.!?](?=\s)/g));
  const cut = sentenceEnds.length ? sentenceEnds[sentenceEnds.length - 1].index + 1 : head.lastIndexOf(" ");
  return { text: head.slice(0, cut).trimEnd(), clipped: true };
};

/** A LinkedIn headline is a pipe-separated keyword wall; the first segment is the job. */
const jobTitleOf = (headline: string) => headline.split(" | ")[0];

/** Who said it: the portrait when there is one, the name, the job, then date and relationship. */
const Attribution = ({ recommendation, lead = false }: { recommendation: Recommendation; lead?: boolean }) => (
  <header className="flex items-start gap-3">
    {recommendation.photo && (
      <img
        src={recommendation.photo}
        alt=""
        width={48}
        height={48}
        loading="lazy"
        className="h-12 w-12 shrink-0 rounded-full object-cover"
      />
    )}
    <div className="min-w-0">
      <h2 className={cn("font-semibold", lead ? "text-xl sm:text-2xl" : "text-lg")}>{recommendation.name}</h2>
      {/* Left to wrap: cutting a long job line would hide its employer, which is the part that counts */}
      <p className="mt-0.5 text-sm leading-snug text-muted-foreground" title={recommendation.headline}>
        {jobTitleOf(recommendation.headline)}
      </p>
      <p className="tnum mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-relaxed text-muted-foreground">
        <span>{recommendation.date}</span>
        {/* The separator travels with the context, so it never dangles at a line end */}
        <span className="inline-flex gap-3">
          <span aria-hidden="true">·</span>
          <span>{recommendation.context}</span>
        </span>
      </p>
    </div>
  </header>
);

/* The quotes are the page's content, not metadata — full ink at reading size. They carry
   real quotation marks: each paragraph opens one, the last one closes it. Every opening mark
   hangs outside the measure — a first-line indent of the mark's own width, 0.44em in Inter —
   so each paragraph's first word lines up with the lines below it instead of sitting a mark
   behind them. */
const QuoteText = ({ text, lead = false }: { text: string; lead?: boolean }) => {
  const paragraphs = text.split("\n\n");
  return (
    <div className={cn("space-y-4", lead && "max-w-[60ch]")}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="-indent-[0.44em] text-[15px] leading-relaxed text-foreground/85 sm:text-base">
          &ldquo;{paragraph}
          {index === paragraphs.length - 1 ? <>&rdquo;</> : null}
        </p>
      ))}
    </div>
  );
};

/** The newest, most relevant quote opens the page at full width: who said it in a left column,
    the quote held to a reading measure beside it. A long quote expands in place. */
const LeadRecommendation = ({ recommendation }: { recommendation: Recommendation }) => {
  const [expanded, setExpanded] = useState(false);
  const preview = previewOf(recommendation.content, LEAD_PREVIEW_LENGTH);
  const text = preview.clipped && !expanded ? preview.text : recommendation.content;

  return (
    <article className="rounded-2xl bg-card p-6 shadow-card sm:p-8 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-16">
      <Attribution recommendation={recommendation} lead />
      <div className="mt-5 lg:mt-0">
        <QuoteText text={text} lead />
        {preview.clipped ? (
          <button
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            // Named for whose quote it opens: seven buttons all called "Read full recommendation" tell a
            // screen-reader user nothing about which one this is
            aria-label={expanded ? undefined : `Read full recommendation from ${recommendation.name}`}
            className="-my-1 mt-4 inline-flex items-center gap-1 py-3 text-sm font-medium text-primary hover:underline"
          >
            {expanded ? "Show less" : "Read full recommendation"}
            {expanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
    </article>
  );
};

/** Every other quote is a card three to a row. In a third of the page a full quote would run
    forty lines, so the rest opens in a dialog at a reading measure. */
const RecommendationCard = ({ recommendation }: { recommendation: Recommendation }) => {
  const preview = previewOf(recommendation.content, CARD_PREVIEW_LENGTH);

  return (
    <article className="flex min-w-0 flex-col rounded-xl bg-card p-5 shadow-soft">
      <Attribution recommendation={recommendation} />
      <div className="mt-4">
        <QuoteText text={preview.text} />
      </div>
      {preview.clipped ? (
        <div className="mt-auto flex pt-1">
          <Dialog>
            <DialogTrigger asChild>
              <button
                aria-label={`Read full recommendation from ${recommendation.name}`}
                className="-my-1 inline-flex items-center gap-1 py-3 text-sm font-medium text-primary hover:underline"
              >
                Read full recommendation
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </DialogTrigger>
            {/* The heading and the close button stay put; only the quote scrolls. On a phone there
                is no Escape key, so a close button that scrolls away would leave no way out. */}
            <DialogContent className="flex max-h-[85vh] w-[calc(100%-2rem)] max-w-2xl flex-col gap-0 overflow-hidden rounded-xl border-border/70 bg-card p-0 shadow-card sm:rounded-2xl">
              <div className="border-b border-border/60 px-6 pb-4 pt-6 sm:px-8 sm:pb-5 sm:pt-8">
                <DialogTitle className="pr-10 text-xl font-semibold leading-snug sm:text-2xl">
                  {recommendation.name}
                </DialogTitle>
                <DialogDescription className="mt-1 leading-relaxed">
                  {jobTitleOf(recommendation.headline)} &middot; {recommendation.date} &middot;{" "}
                  {recommendation.context}
                </DialogDescription>
              </div>
              <div className="overflow-y-auto px-6 pb-6 pt-5 sm:px-8 sm:pb-8">
                <QuoteText text={recommendation.content} />
                <div className="mt-2">
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="-my-1 inline-flex items-center gap-1.5 py-3 text-sm font-medium text-primary hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    View on LinkedIn
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      ) : null}
    </article>
  );
};

const Recommendations = () => {
  const [lead, ...rest] = recommendations;

  return (
    <Layout>
      <PageMeta
        title="Recommendations from Managers & Teammates"
        description="Recommendations Kuldeep Pal received on LinkedIn from teammates, managers, teachers and collaborators, quoted in full."
        path="/recommendations"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="LinkedIn Recommendations"
            lede={`${recommendations.length} recommendations received on LinkedIn from teammates, managers, teachers, and collaborators.`}
            action={
              <Button variant="outline" className="justify-center gap-2" asChild>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  View on LinkedIn
                  <span className="sr-only">(opens in new tab)</span>
                </a>
              </Button>
            }
          />

          {/* The lead arrives on its own; the grid behind it arrives whole and never staggers */}
          {lead ? (
            <Reveal>
              <LeadRecommendation recommendation={lead} />
            </Reveal>
          ) : null}

          <motion.div {...revealSection} className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rest.map((recommendation) => (
              <RecommendationCard
                key={`${recommendation.name}-${recommendation.date}`}
                recommendation={recommendation}
              />
            ))}
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Recommendations;
