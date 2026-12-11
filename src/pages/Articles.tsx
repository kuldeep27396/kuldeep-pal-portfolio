import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Layout, PageHeader } from "@/components/layout/Layout";
import { PageMeta } from "@/components/PageMeta";
import { BellPlus, BookOpen, ExternalLink, Mail, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TagPill } from "@/components/primitives";
import { sourceLinks, articles, type ArticleItem } from "@/data/articles.generated";
import { decodeEntities } from "@/lib/text";
import { cn } from "@/lib/utils";

const SUBSCRIBE_URL = "https://www.linkedin.com/build-relation/newsletter-follow?entityUrn=6983848189787271168";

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

/** The newest post leads the page as a large title card. */
const FeaturedArticle = ({ article }: { article: ArticleItem }) => {
  const title = decodeEntities(article.title);

  return (
    <a
      href={article.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-2xl bg-card p-6 shadow-card transition-shadow hover:shadow-lift sm:p-10"
    >
      <p className="font-hand text-2xl leading-none text-primary sm:text-3xl">I&rsquo;d start with this one.</p>
      <h2 className="mt-2 max-w-[34ch] text-2xl font-medium leading-tight sm:text-4xl">
        {title}
        <OpensInNewTab />
      </h2>
      <p className="mt-4 text-measure text-sm leading-relaxed text-muted-foreground sm:text-base">
        {excerptOf(article)}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <span className="tnum text-sm text-muted-foreground">{article.date}</span>
        <Tags tags={article.tags} />
      </div>
      <span className="mt-5 inline-flex items-center gap-1.5 py-1.5 text-sm font-medium text-primary">
        Read on {article.sourceLabel}
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        <OpensInNewTab />
      </span>
    </a>
  );
};

/** Newsletter posts carry no cover, so they read as dated rows — a ledger, not ragged cards. */
const ArticleRow = ({ article }: { article: ArticleItem }) => {
  const title = decodeEntities(article.title);

  return (
    <li>
      <a
        href={article.link}
        target="_blank"
        rel="noopener noreferrer"
        className="group grid gap-x-6 gap-y-1.5 rounded-xl bg-card p-5 shadow-soft transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:p-6"
      >
        <p className="tnum text-sm text-muted-foreground sm:pt-1">{article.date}</p>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-snug transition-colors group-hover:text-primary">
            {title}
            <OpensInNewTab />
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground line-clamp-2">
            {excerptOf(article)}
          </p>
          <div className="mt-3">
            <Tags tags={article.tags} />
          </div>
        </div>
      </a>
    </li>
  );
};

/** How a cover sits in its 16:9 frame. A photo fills it. A banner or a logo is shown whole,
    because cropping one cuts it mid-wordmark. An image too small to fill the frame is shown
    at a size it stays sharp at, instead of being stretched. Whatever does not fill the frame
    sits on a blurred copy of itself, so it reads as a cover and not as an empty band. */
const Cover = ({ src }: { src: string }) => {
  const [fit, setFit] = useState<"fill" | "whole" | "small">("fill");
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

  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-muted">
      {fit !== "fill" ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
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
        className={cn(
          "relative transition-transform duration-300 group-hover:scale-[1.03]",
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

/** Posts with a cover image get the visual card. The title sits right below the
    cover, so the image is decorative and carries no alt text of its own. */
const ArticleCard = ({ article }: { article: ArticleItem }) => {
  const title = decodeEntities(article.title);

  return (
    <li>
      <a
        href={article.link}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-soft transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-lift"
      >
        {article.image ? <Cover src={article.image} /> : null}
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="tnum text-xs font-medium text-muted-foreground">{article.date}</p>
          <h3 className="mb-3 mt-2 text-lg font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-primary">
            {title}
            <OpensInNewTab />
          </h3>
          <p className="mb-4 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
            {excerptOf(article)}
          </p>
          <Tags tags={article.tags} />
        </div>
      </a>
    </li>
  );
};

const SectionTitle = ({ title, count }: { title: string; count: number }) => (
  <div className="mb-4 flex items-baseline gap-3">
    <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
    <span className="tnum text-xs text-muted-foreground">
      {count} post{count === 1 ? "" : "s"}
    </span>
  </div>
);

const Articles = () => {
  const [featured, ...rest] = articles;
  // Posts from the featured post's source render as rows (newsletter posts have
  // no cover); every other source renders as cover cards, so no row mixes shapes.
  const rows = rest.filter((article) => article.source === featured?.source);
  const cards = rest.filter((article) => article.source !== featured?.source);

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
            lede="What I write about backend systems, data platforms, and AI agents — from my LinkedIn newsletter, Medium, and Substack."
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

          {featured ? (
            <>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 }}
              >
                <FeaturedArticle article={featured} />
              </motion.div>

              {rows.length > 0 ? (
                <section className="mt-14 sm:mt-20" aria-label={`From the ${featured.sourceLabel}`}>
                  <SectionTitle title={`From the ${featured.sourceLabel}`} count={rows.length} />
                  <ol className="flex flex-col gap-3">
                    {rows.map((article, index) => (
                      <ArticleRow key={`${article.title}-${index}`} article={article} />
                    ))}
                  </ol>
                </section>
              ) : null}

              {cards.length > 0 ? (
                <section className="mt-14 sm:mt-20" aria-label={`On ${cards[0].sourceLabel}`}>
                  <SectionTitle title={`On ${cards[0].sourceLabel}`} count={cards.length} />
                  <ul className="grid gap-5 md:grid-cols-2">
                    {cards.map((article, index) => (
                      <ArticleCard key={`${article.title}-${index}`} article={article} />
                    ))}
                  </ul>
                </section>
              ) : null}
            </>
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
