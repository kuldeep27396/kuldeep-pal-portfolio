import { motion } from "framer-motion";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { ExternalLink, ChevronDown, ChevronUp, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

const recommendations = [
  {
    name: "Nimin Prabha Sasidharan",
    headline:
      "Senior Manager, Agentic Workflow Architecture & Simulation @ Walmart | AI-Native Platforms | Driving Scalable Intelligent Operations",
    date: "March 20, 2026",
    context: "Nimin Prabha was senior to Kuldeep but didn’t manage Kuldeep directly",
    content:
      "I have worked closely with Kuldeep for over 3 years and he is one of the most proactive and intellectually curious engineers I have worked with.\n\nHe came in as a data engineer and organically grew into full stack development not because it was asked of him but because he identified gaps and filled them. That kind of ownership is hard to teach.\n\nWhat really stood out was his work around coding agents. When the team was still figuring out how to approach AI-assisted development, Kuldeep went deep on it, experimented, and came back with concrete standards and guidelines that the whole team adopted. He raised the bar on how we write and review code using coding agents and the velocity improvement was noticeable.\n\nHe is technically sharp, collaborative and the kind of engineer who makes the people around him better. I would work with him again without hesitation.",
  },
  {
    name: "Payal Ghosal",
    headline:
      "Financial Analyst - Technology Lead in Siemens | Tableau | Power BI | SQL | ETL | Ex Synechron | Ex Accenture | Ex TCSer",
    date: "February 13, 2024",
    context: "Payal worked with Kuldeep on the same team",
    content:
      "I have had the pleasure of working closely with Kuldeep Pal for over a year at TCS, where he has consistently demonstrated exceptional expertise in the field of Big Data Analytics, Programming (Python) and Cloud technologies. Kuldeep's dedication to his work, combined with his extensive knowledge, makes him an invaluable asset to any team.\n\nKuldeep is a highly skilled Data Engineer with a keen eye for detail and a proactive approach to problem-solving. He possesses a deep understanding of designing and implementing scalable data pipelines for both batch processing and real-time streaming, which has significantly contributed to the success of our projects at Walmart.\n\nThroughout our collaboration, Kuldeep has showcased his proficiency in various technologies, including Python, PySpark, SQL, AWS, and GCP, among others. His ability to adapt to new technologies and methodologies has been instrumental in delivering high-quality solutions to complex business challenges.\n\nMoreover, Kuldeep's commitment to continuous learning and innovation is truly commendable. He actively seeks out opportunities to expand his knowledge and skill set, which reflects his dedication to personal and professional growth.\n\nIn addition to his technical expertise, Kuldeep is a reliable team player and an excellent communicator. He effectively collaborates with cross-functional teams, demonstrates strong leadership qualities, and consistently delivers results that exceed expectations.\n\nI have no hesitation in recommending Kuldeep Pal for any role that requires a talented and experienced Senior Data Engineer. He would be a valuable addition to any organization, and I am confident that he will continue to excel in his career endeavors.",
  },
  {
    name: "Rahul Patel",
    headline: "Faculty at Sunstone",
    date: "February 22, 2023",
    context: "Rahul was Kuldeep’s teacher",
    content:
      "I am writing to highly recommend my former student, Kuldeep, for any opportunity that he may pursue. Kuldeep completed his B.Tech in Computer Science from our institution over a period of 4 years. During his time here, Kuldeep was an outstanding student who consistently demonstrated exceptional skills and knowledge in his field.\n\nSince graduating, Kuldeep has worked as a Data Engineer at Walmart, where he has excelled in his role. He has extensive experience in building data warehouses and data lakes using modern cloud platforms and technologies. He is highly skilled in implementing and automating data pipelines, ETL processes, data cleaning, processing, and standardization using machine learning and NLP techniques. Additionally, he has expertise in data migration, both homogenous and heterogenous.\n\nKuldeep has extensive experience working with various technologies, including Python, PySpark, SQL, Pandas, AWS, Redshift, RDS, PostgreSQL, MySQL, S3, Cloud Data Store, AWS Glue & EMR, Airflow, Tableau, Excel, Hadoop, Hive, Spark, NLP, Jupyter Notebook, and data structures. He has demonstrated his ability to design and develop complex data pipelines and data processing systems, making him an asset to any organization.\n\nKuldeep's excellent communication skills, strong work ethic, and ability to work well under pressure have made him a valuable member of the Walmart team. He is a team player who is always willing to lend a hand and collaborate with his colleagues. His strong problem-solving skills and attention to detail have been instrumental in delivering high-quality work.\n\nOverall, I am confident that Kuldeep would be an asset to any team or organization. He is a highly skilled and dedicated individual with a strong work ethic, passion for learning, and impressive skill set. I highly recommend him without hesitation.",
  },
  {
    name: "Sundarm Soni",
    headline:
      "SDE - III (Full Stack Web Developer) @ Morgan Stanley | Ex-Tide | Ex-HCLite | Ex-TCSer | Angular | React | Typescript | Javascript | Rxjs | Microfrontends | BFF | GCP | 2x OCI Certified",
    date: "August 1, 2022",
    context: "Sundarm worked with Kuldeep but on different teams",
    content:
      "Kuldeep is an excellent resource, and a master at Data Engineering. He is one of the most valuable person I came across with. He is dedicated hard and smart worker. He has an easiness to build interpersonal relations with others. He is always capable of adapting new work environments. He is a quick learner with excellent fundamentals. I am sure he will be a real gem for any organisation and clients with whom he will be working with.",
  },
  {
    name: "Srisakhi Sengupta",
    headline: "Senior Manager at Morgan Stanley",
    date: "April 25, 2019",
    context: "Srisakhi managed Kuldeep directly",
    content:
      "I had the chance to work with Kuldeep for almost 6 months in TCS, collaborating in a sales and trading, middle office, production support project. It's rare that you come across a standout talent like Kuldeep. He has sound technical knowledge and is always keen to learn new things. He has the ability to juggle between multiple tasks and is a man of his words. He is a team player. As a team member, Kuldeep earns my highest recommendation.",
  },
  {
    name: "Aishwarya Mahajan",
    headline: "Deep Learning Engineer | Computer Vision | Generative AI | NIT Calicut",
    date: "April 13, 2019",
    context: "Aishwarya worked with Kuldeep on the same team",
    content:
      "Few people have the opportunity to work with someone 'Ridiculously efficient' like Kuldeep. I had the pleasure of working with Kuldeep collaborating on several project and I'm fairly impressed by the proficiency he commands on his skills. No matter how tense a meeting, Kuldeep made sure everyone left with a smile. He demonstrates enthusiasm, resourcefulness and critical thinking in unusual situations to accomplish the end goal. Kuldeep would be an asset to any company.",
  },
  {
    name: "Divyesh Kuchekar",
    headline: "Data Engineering @ NTT",
    date: "July 26, 2018",
    context: "Divyesh and Kuldeep studied together",
    content:
      "I know Kuldeep as a hard working, very serious and motivated team player. He is a great networker and focused guy. He is perfectly a good asset for any organization as he is good in software development and have good experience in multiple projects. He is always ready for any kind of support when needed.",
  },
];

const PREVIEW_LENGTH = 360;

/** Cut a long quote at its last sentence end, so a preview never stops mid-word.
    The end may be followed by a space or a paragraph break. */
const previewOf = (text: string) => {
  if (text.length <= PREVIEW_LENGTH) return { text, clipped: false };
  const head = text.slice(0, PREVIEW_LENGTH);
  const sentenceEnds = Array.from(head.matchAll(/[.!?](?=\s)/g));
  const sentenceEnd = sentenceEnds.length ? sentenceEnds[sentenceEnds.length - 1].index : -1;
  const cut = sentenceEnd > PREVIEW_LENGTH * 0.6 ? sentenceEnd + 1 : head.lastIndexOf(" ");
  return { text: head.slice(0, cut).trimEnd(), clipped: true };
};

/** A LinkedIn headline is a pipe-separated keyword wall; the first segment is the job. */
const jobTitleOf = (headline: string) => headline.split(" | ")[0];

const RecommendationCard = ({
  recommendation,
  index,
  lead = false,
}: {
  recommendation: (typeof recommendations)[0];
  index: number;
  /** The newest, most relevant quote opens the page at full width */
  lead?: boolean;
}) => {
  const [expanded, setExpanded] = useState(false);
  const preview = previewOf(recommendation.content);
  const displayContent = preview.clipped && !expanded ? preview.text : recommendation.content;

  const glyph = <Quote className="mb-4 h-6 w-6 text-primary/30" aria-hidden="true" />;

  const attribution = (
    <>
      <div className="mb-4">
        <h2 className={cn("font-semibold", lead ? "text-xl sm:text-2xl" : "text-lg")}>{recommendation.name}</h2>
        <p className="mt-0.5 text-sm text-muted-foreground" title={recommendation.headline}>
          {jobTitleOf(recommendation.headline)}
        </p>
      </div>

      <div className="tnum mb-4 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-relaxed text-muted-foreground">
        <span>{recommendation.date}</span>
        {/* The separator travels with the context, so it never dangles at a line end */}
        <span className="inline-flex gap-3">
          <span aria-hidden="true">·</span>
          <span>{recommendation.context}</span>
        </span>
      </div>
    </>
  );

  /* The quotes are the page's content, not metadata — full ink at reading size.
     A full-width card would run ~100 characters per line; `ch` is a zero's width,
     which is wider than an average letter, so 60ch reads as about 75 characters. */
  const quote = (
    <div className={cn("space-y-4", lead && "max-w-[60ch]")}>
      {displayContent.split("\n\n").map((paragraph, paragraphIndex) => (
        <p
          key={`${recommendation.name}-${paragraphIndex}`}
          className="text-[15px] leading-relaxed text-foreground/85 sm:text-base"
        >
          {paragraph}
        </p>
      ))}
    </div>
  );

  const toggle = preview.clipped ? (
    <button
      onClick={() => setExpanded((value) => !value)}
      aria-expanded={expanded}
      className="mt-4 inline-flex items-center gap-1 py-1.5 text-sm font-medium text-primary hover:underline"
    >
      {expanded ? (
        <>
          Show less
          <ChevronUp className="w-4 h-4" />
        </>
      ) : (
        <>
          Read full recommendation
          <ChevronDown className="w-4 h-4" />
        </>
      )}
    </button>
  ) : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className={cn("rounded-xl bg-card p-5 shadow-soft sm:p-6", lead && "md:col-span-2 md:p-8")}
    >
      {glyph}

      {lead ? (
        // Who said it beside the quote, so the full width is used without long lines
        <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
          <header>{attribution}</header>
          <div>
            {quote}
            {toggle}
          </div>
        </div>
      ) : (
        <>
          <header>{attribution}</header>
          {quote}
          {toggle}
        </>
      )}
    </motion.article>
  );
};

const Recommendations = () => {
  return (
    <Layout>
      <PageMeta
        title="LinkedIn Recommendations"
        path="/recommendations"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="LinkedIn Recommendations"
            lede="Public recommendations received on LinkedIn from teammates, managers, teachers, and collaborators."
          />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="mb-8 flex flex-wrap items-center justify-between gap-5 rounded-xl bg-card p-5 shadow-soft sm:p-6"
          >
            <h2 className="text-xl font-semibold sm:text-2xl">
              <span className="tnum">{recommendations.length}</span> received recommendations
            </h2>
            <Button variant="outline" className="w-full justify-center gap-2 sm:w-auto" asChild>
              <a href="https://www.linkedin.com/in/kuldeep27396/details/recommendations/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4" />
                Open LinkedIn Recommendations
                <span className="sr-only">(opens in new tab)</span>
              </a>
            </Button>
          </motion.div>

          <div className="grid gap-4 md:grid-cols-2">
            {recommendations.map((recommendation, index) => (
              <RecommendationCard
                key={`${recommendation.name}-${recommendation.date}`}
                recommendation={recommendation}
                index={index}
                lead={index === 0}
              />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Recommendations;
