import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { BellPlus, BookOpen, ChevronRight, ExternalLink, Mail, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TagPill } from "@/components/primitives";
import { revealSection } from "@/lib/motion";
import { sourceLinks, articles, type ArticleItem } from "@/data/articles.generated";
import { decodeEntities } from "@/lib/text";
import { cn } from "@/lib/utils";

const SUBSCRIBE_URL = "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=6983848189787271168";

/** Medium's CDN intermittently refuses cross-origin loads (its responses can carry a
    Cross-Origin-Resource-Policy header, and Chrome then drops the image), so every cover it
    serves is also kept locally. The keys are the exact URLs the article sync writes; a post
    that syncs later falls back to its source mark if the CDN ever fails it. */
const LOCAL_COVERS: Record<string, string> = {
  "https://cdn-images-1.medium.com/max/200/1*SsE9xOMiHVVtPM7Z5KyNPg.png": "/covers/1-SsE9xOMiHVVtPM7Z5KyNPg.png",
  "https://cdn-images-1.medium.com/max/1024/1*BDzCPHR8cW_pYN7-P7YlaA.jpeg": "/covers/1-BDzCPHR8cW_pYN7-P7YlaA.jpeg",
  "https://cdn-images-1.medium.com/max/1500/1*WI9HsgUnvj4I6k5ETs2g1g.jpeg": "/covers/1-WI9HsgUnvj4I6k5ETs2g1g.jpeg",
  "https://cdn-images-1.medium.com/max/864/1*wa4TCa0sFQc67Xigmtlx7A.png": "/covers/1-wa4TCa0sFQc67Xigmtlx7A.png",
  "https://cdn-images-1.medium.com/max/1024/1*W_RSt7-S61XF5uX4esfrCg.jpeg": "/covers/1-W_RSt7-S61XF5uX4esfrCg.jpeg",
  "https://cdn-images-1.medium.com/max/1024/1*ylIFbpPzVf72PDYP2Wjp2w.png": "/covers/1-ylIFbpPzVf72PDYP2Wjp2w.png",
  "https://cdn-images-1.medium.com/max/1024/0*L3qHrPisPLYGegWb": "/covers/0-L3qHrPisPLYGegWb.jpeg",
  "https://cdn-images-1.medium.com/max/1024/0*RNu_quptS9DSJeTU.png": "/covers/0-RNu_quptS9DSJeTU.png",
  "https://cdn-images-1.medium.com/max/1024/0*xe8LRNjF6nhzzAQY.jpg": "/covers/0-xe8LRNjF6nhzzAQY.jpg",
  "https://cdn-images-1.medium.com/max/1024/0*0Ed5pcZSNhJorH7y.jpg": "/covers/0-0Ed5pcZSNhJorH7y.jpg",
};

const coverSrc = (article: ArticleItem) => (article.image ? LOCAL_COVERS[article.image] ?? article.image : undefined);

/** One list, newest first — like the projects table, the date is the only ranking. */
const posts = [...articles].sort((a, b) => b.isoDate.localeCompare(a.isoDate));

/** The brand mark of each source, in its own colour — the rule the skill badges follow. */
const SOURCE_META: Record<ArticleItem["source"], { logo: string }> = {
  linkedin: { logo: "/source-logos/linkedin.svg" },
  medium: { logo: "/source-logos/medium.svg" },
  substack: { logo: "/source-logos/substack.svg" },
};

/** Medium excerpts often open by repeating the title; start where the title ends. */
const excerptOf = (article: ArticleItem) => {
  const description = decodeEntities(article.description);
  const title = decodeEntities(article.title);
  if (title.trim().split(/\s+/).length < 3) return description;

  // Compare letters and digits only, so "A : B" matches "A: B"
  const target = title.toLowerCase().replace(/[^a-z0-9]/g, "");
  let seen = "";
  let index = 0;
  while (index < description.length && seen.length < target.length) {
    const character = description[index].toLowerCase();
    if (/[a-z0-9]/.test(character)) seen += character;
    index += 1;
  }
  return seen === target ? description.slice(index).trimStart() : description;
};

/** Where else the writing lives. Quiet links — Subscribe is the page's one primary action. */
const profiles = [
  { label: "LinkedIn Newsletter", href: sourceLinks.linkedin, icon: Newspaper },
  { label: "Medium", href: sourceLinks.medium, icon: BookOpen },
  { label: "Substack", href: sourceLinks.substack, icon: Mail },
];

/** Every article and profile opens off-site; say so for screen readers. */
const OpensInNewTab = () => <span className="sr-only">(opens in new tab)</span>;

const Tags = ({ tags }: { tags: string[] }) => (
  <div className="flex flex-wrap gap-2">
    {tags.slice(0, 3).map((tag) => (
      <TagPill key={tag}>{tag}</TagPill>
    ))}
  </div>
);

/** How a cover sits in its 16:9 frame. A photo fills it. A banner or a logo is shown whole,
    because cropping one cuts it mid-wordmark. An image too small to fill the frame is shown
    at a size it stays sharp at, instead of being stretched. Whatever does not fill the frame
    sits on a blurred copy of itself, so it reads as a cover and not as an empty band.
    If the image fails to load, the source's brand mark takes its place. */
const Cover = ({ src, fallback }: { src: string; fallback?: string }) => {
  const [fit, setFit] = useState<"fill" | "whole" | "small">("fill");
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  const classify = (img: HTMLImageElement) => {
    if (!img.naturalWidth) return;
    if (img.naturalWidth < 480) setFit("small");
    else if (img.naturalWidth / img.naturalHeight > 1.9) setFit("whole");
  };

  // A cover that was already in the cache has no load event left to report
  useEffect(() => {
    const img = ref.current;
    if (img?.complete) classify(img);
  }, []);

  if (failed && fallback) {
    return (
      <div className="flex aspect-video w-full items-center justify-center overflow-hidden bg-muted">
        <img src={fallback} alt="" aria-hidden="true" className="h-12 w-12" />
      </div>
    );
  }

  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-muted">
      {fit !== "fill" ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl"
          loading="lazy"
          decoding="async"
        />
      ) : null}
      <img
        ref={ref}
        src={src}
        alt=""
        onLoad={(event) => classify(event.currentTarget)}
        onError={() => setFailed(true)}
        className={cn(
          "relative",
          fit === "fill" && "h-full w-full object-cover",
          fit === "whole" && "h-full w-full object-contain p-4 sm:p-6",
          fit === "small" && "w-40 rounded-xl shadow-soft",
        )}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
};

/* One grid for every row, so the columns line up. Phones stack a row over three lines:
   title, date · source, then the Read link; the cover mark spans all three, like the chevron.
   From lg it is one 44px line, with the source in its own column from xl. The last column is a
   fixed 4rem, not auto: an auto column sizes to its content, which differs between the header
   bar (a label) and a row (a link), and every column left of it would drift out from under its
   header. */
const ROW_GRID =
  "grid grid-cols-[2rem_2.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-0.5 px-4 py-2 lg:grid-cols-[2rem_2.75rem_6.5rem_minmax(0,1fr)_auto] lg:h-11 lg:gap-x-4 lg:py-0 xl:grid-cols-[2rem_2.75rem_6.5rem_minmax(0,1fr)_11rem_4rem]";

/** The row's mark: the post's own cover where it has one, else the source's brand mark.
    It spans the whole stacked row, like the chevron, so the two centre together.
    A cover that fails to load falls back to the brand mark rather than a broken glyph. */
const RowMark = ({ src, logo }: { src?: string; logo: string }) => {
  const [failed, setFailed] = useState(false);

  return (
    <span className="col-start-2 row-span-3 flex h-10 w-10 self-center items-center justify-center overflow-hidden rounded-lg bg-muted lg:row-span-1">
      {src && !failed ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-10 w-10 object-cover"
        />
      ) : (
        <img src={logo} alt="" aria-hidden="true" className="h-5 w-5" />
      )}
    </span>
  );
};

const BlogRow = ({
  article,
  index,
  open,
  onToggle,
}: {
  article: ArticleItem;
  index: number;
  open: boolean;
  onToggle: () => void;
}) => {
  const title = decodeEntities(article.title);
  const panelId = `post-summary-${index}`;
  const meta = SOURCE_META[article.source];
  const src = coverSrc(article);

  return (
    <li className="border-b border-border/50 last:border-b-0">
      <div className={ROW_GRID}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? "Hide" : "Show"} the summary of ${title}`}
          className="-ml-3 flex h-11 w-11 row-span-3 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:row-span-1"
        >
          <ChevronRight
            className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-90")}
            aria-hidden="true"
          />
        </button>

        <RowMark src={src} logo={meta.logo} />

        <h2 className="col-start-3 row-start-1 min-w-0 truncate text-base font-semibold lg:col-start-4 lg:text-lg" title={title}>
          {title}
        </h2>

        {/* Phones: the date and the source share the row's second line */}
        <p className="col-start-3 row-start-2 min-w-0 truncate text-xs text-muted-foreground lg:hidden">
          <span className="tnum">{article.date}</span> · {article.sourceLabel}
        </p>

        <span className="tnum hidden min-w-0 truncate text-xs text-muted-foreground lg:col-start-3 lg:row-start-1 lg:block">
          {article.date}
        </span>

        {/* The source column shows from xl; below that, the mark and the open row carry it */}
        <span className="hidden min-w-0 items-center gap-1.5 xl:col-start-5 xl:row-start-1 xl:flex">
          <img src={meta.logo} alt="" aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate text-xs font-medium text-muted-foreground" title={article.sourceLabel}>
            {article.sourceLabel}
          </span>
        </span>

        <div className="col-start-3 row-start-3 flex min-w-0 items-center justify-between gap-x-4 lg:col-start-5 lg:row-start-1 lg:justify-end xl:col-start-6">
          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Read ${title} on ${article.sourceLabel} (opens in new tab)`}
            className="inline-flex h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            Read
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <OpensInNewTab />
          </a>
        </div>
      </div>

      {/* The open row: the cover at a size it can be seen (where there is one), the summary, the tags */}
      <div id={panelId} hidden={!open} className="pb-5 pl-[3.75rem] pr-4 pt-1 lg:pl-16">
        <p className="tnum text-xs font-medium text-muted-foreground">
          {article.date} · {article.sourceLabel}
        </p>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
          {src ? (
            <div className="w-full shrink-0 sm:w-56">
              <Cover src={src} fallback={meta.logo} />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="max-w-[70ch] text-sm leading-relaxed text-foreground/85">{excerptOf(article)}</p>
            {article.tags.length > 0 ? (
              <div className="mt-3">
                <Tags tags={article.tags} />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </li>
  );
};

const Articles = () => {
  // One row is open at a time, so the table stays a table
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Layout>
      <PageMeta
        title="Blogs"
        description="What Kuldeep Pal writes about backend systems, data platforms and AI agents, from the LinkedIn newsletter, Medium and Substack."
        path="/articles"
      />
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <PageHeader
            backLink
            title="Blogs"
            lede={`What I write about backend systems, data platforms, and AI agents — ${posts.length} posts, newest first. Open a row for the summary.`}
            action={
              <Button className="justify-center gap-2" asChild>
                <a href={SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer">
                  <BellPlus className="w-4 h-4" aria-hidden="true" />
                  Subscribe on LinkedIn
                  <OpensInNewTab />
                </a>
              </Button>
            }
          />

          <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-1">
            {profiles.map(({ label, href, icon: Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="-my-1 inline-flex items-center gap-1.5 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <OpensInNewTab />
              </a>
            ))}
          </div>

          {posts.length > 0 ? (
            // One box, one height per row. The box arrives whole; nothing in it staggers
            <motion.div
              {...revealSection}
              className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-soft"
            >
              <div
                aria-hidden="true"
                className="hidden h-10 grid-cols-[2rem_2.75rem_6.5rem_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-border/50 bg-muted/40 px-4 text-xs font-medium uppercase tracking-widest text-muted-foreground lg:grid xl:grid-cols-[2rem_2.75rem_6.5rem_minmax(0,1fr)_11rem_4rem]"
              >
                <span className="col-start-3">Date</span>
                <span className="col-start-4">Post</span>
                <span className="hidden xl:col-start-5 xl:block">Source</span>
                <span className="lg:col-start-5 lg:text-right xl:col-start-6">Read</span>
              </div>
              <ul>
                {posts.map((article, index) => (
                  <BlogRow
                    key={article.link}
                    article={article}
                    index={index}
                    open={openIndex === index}
                    onToggle={() => setOpenIndex(openIndex === index ? null : index)}
                  />
                ))}
              </ul>
            </motion.div>
          ) : (
            <p className="rounded-xl bg-card p-6 text-muted-foreground shadow-soft">
              No posts have synced yet — the writing lives on the newsletters linked above.
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Articles;
