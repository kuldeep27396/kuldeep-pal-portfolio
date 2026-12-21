import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const outputFile = path.join(projectRoot, "src/data/articles.generated.ts");
// The newest post alone, so the home page can link to it without loading the whole list
const latestOutputFile = path.join(projectRoot, "src/data/latest-article.generated.ts");
// LinkedIn publishes no feed for newsletters, so its editions are listed by hand here and
// merged on every sync. Add a new edition to this file; nothing else needs to change.
const linkedinEditionsFile = path.join(projectRoot, "scripts/linkedin-editions.json");

const SOURCE_LINKS = {
  linkedin: "https://www.linkedin.com/newsletters/software-ai-engineering-6983848189787271168/",
  medium: "https://kuldeep27396.medium.com/",
  substack: "https://kuldeeppal.substack.com/",
};

const MEDIUM_RSS_URL = process.env.MEDIUM_RSS_URL ?? "https://kuldeep27396.medium.com/feed";
const SUBSTACK_RSS_URL = process.env.SUBSTACK_RSS_URL ?? "https://kuldeeppal.substack.com/feed";
const LINKEDIN_NEWSLETTER_RSS_URL = process.env.LINKEDIN_NEWSLETTER_RSS_URL ?? "";

const decodeHtml = (value = "") =>
  value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();

const stripTags = (value = "") =>
  decodeHtml(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const getFirstMatch = (xml, patterns) => {
  for (const pattern of patterns) {
    const match = xml.match(pattern);
    if (match?.[1]) {
      return decodeHtml(match[1]);
    }
  }
  return "";
};

const getMatches = (xml, pattern) =>
  [...xml.matchAll(pattern)].map((match) => decodeHtml(match[1]).trim()).filter(Boolean);

/** Medium's feed hands out thumbnails (`…/max/200/…`). The same path serves the full-size
    cover, and asking for more returns the largest that exists. */
const fullSizeCover = (url) => url.replace(/\/max\/\d+\//, "/max/1024/");

const parseImage = (itemXml) => {
  const directUrl = getFirstMatch(itemXml, [
    /<media:content[^>]*url="([^"]+)"/i,
    /<media:thumbnail[^>]*url="([^"]+)"/i,
    /<enclosure[^>]*url="([^"]+)"/i,
  ]);
  if (directUrl) {
    return fullSizeCover(directUrl);
  }

  const htmlBlob =
    getFirstMatch(itemXml, [/<content:encoded>([\s\S]*?)<\/content:encoded>/i]) ||
    getFirstMatch(itemXml, [/<description>([\s\S]*?)<\/description>/i]);
  const imgMatch = htmlBlob.match(/<img[^>]+src="([^"]+)"/i);
  return imgMatch ? fullSizeCover(imgMatch[1]) : "";
};

const extractItems = (xml) => {
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

  return itemMatches
    .map((itemXml) => {
      const title = stripTags(getFirstMatch(itemXml, [/<title>([\s\S]*?)<\/title>/i]));
      const link = getFirstMatch(itemXml, [/<link>([\s\S]*?)<\/link>/i]);
      const pubDate = getFirstMatch(itemXml, [/<pubDate>([\s\S]*?)<\/pubDate>/i]);
      const content =
        getFirstMatch(itemXml, [/<content:encoded>([\s\S]*?)<\/content:encoded>/i]) ||
        getFirstMatch(itemXml, [/<description>([\s\S]*?)<\/description>/i]);
      const description = stripTags(content);
      const categories = getMatches(itemXml, /<category>([\s\S]*?)<\/category>/gi);
      const image = parseImage(itemXml);

      return {
        title,
        link,
        pubDate,
        description,
        tags: categories.slice(0, 6),
        image,
      };
    })
    .filter((item) => item.title && item.link);
};

const summarize = (value) => {
  if (!value) {
    return "";
  }
  if (value.length <= 180) {
    return value;
  }
  return `${value.slice(0, 177).trim()}...`;
};

const formatDate = (value) => {
  if (!value) {
    return "";
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const normalize = (items, source) =>
  items.map((item) => ({
    title: item.title,
    source,
    sourceLabel: source === "linkedin" ? "LinkedIn Newsletter" : source === "medium" ? "Medium" : "Substack",
    date: formatDate(item.pubDate),
    isoDate: item.pubDate ? new Date(item.pubDate).toISOString() : "",
    description: summarize(item.description),
    tags: item.tags,
    link: item.link,
    image: item.image,
  }));

const fetchFeed = async (url) => {
  const response = await fetch(url, {
    headers: {
      "user-agent": "kuldeep-light-canvas-feed-sync/1.0",
      accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
    },
  });

  if (!response.ok) {
    throw new Error(`Feed request failed: ${response.status} ${response.statusText}`);
  }

  return response.text();
};

const buildHighlightTags = (articles) => {
  const priority = ["LinkedIn Newsletter", "Medium", "Data Engineering", "Backend", "AI"];
  const dynamicTags = Array.from(
    new Set(
      articles
        .flatMap((article) => article.tags)
        .filter(Boolean),
    ),
  ).slice(0, 10);

  return Array.from(new Set([...priority, ...dynamicTags])).slice(0, 12);
};

const serializeModule = ({ articles, highlightTags, lastUpdated }) => `export type ArticleItem = {
  title: string;
  source: "linkedin" | "medium" | "substack";
  sourceLabel: string;
  date: string;
  isoDate: string;
  description: string;
  tags: string[];
  link: string;
  image?: string;
};

export const sourceLinks = ${JSON.stringify(SOURCE_LINKS, null, 2)} as const;

export const highlightTags = ${JSON.stringify(highlightTags, null, 2)} as const;

export const lastUpdated = ${JSON.stringify(lastUpdated)};

export const articles: ArticleItem[] = ${JSON.stringify(articles, null, 2)};
`;

const main = async () => {
  await mkdir(path.dirname(outputFile), { recursive: true });

  const results = [];
  const errors = [];
  
  let existingArticles = [];
  try {
    const existingContent = await readFile(outputFile, "utf8");
    // Extract the JSON array from the generated file using regex.
    // The array is the last statement in the file, so anchor greedily to the
    // end to avoid a false stop when a description contains "];".
    const match = existingContent.match(/export const articles: ArticleItem\[\] = (\[[\s\S]*\]);\s*$/);
    if (match && match[1]) {
      existingArticles = JSON.parse(match[1]);
    }
  } catch (error) {
    // Ignore read errors (file might not exist)
  }

  try {
    const mediumXml = await fetchFeed(MEDIUM_RSS_URL);
    results.push(...normalize(extractItems(mediumXml), "medium"));
  } catch (error) {
    errors.push(`Medium sync failed: ${error.message}`);
  }

  if (SUBSTACK_RSS_URL) {
    try {
      const substackXml = await fetchFeed(SUBSTACK_RSS_URL);
      results.push(...normalize(extractItems(substackXml), "substack"));
    } catch (error) {
      errors.push(`Substack sync failed: ${error.message}`);
    }
  }

  // Curated LinkedIn editions always merge (newest first within the file); a feed, when
  // configured, adds or refreshes entries on top of them.
  try {
    const editions = JSON.parse(await readFile(linkedinEditionsFile, "utf8"));
    const curated = editions
      .filter((item) => item.title && item.link)
      .map((item) => ({
        title: item.title,
        source: "linkedin",
        sourceLabel: "LinkedIn Newsletter",
        date: item.date,
        isoDate: item.isoDate,
        description: summarize(item.description),
        tags: item.tags ?? [],
        link: item.link,
        image: item.image,
      }));
    results.push(...curated);
  } catch (error) {
    errors.push(`LinkedIn editions file failed: ${error.message}`);
  }

  if (LINKEDIN_NEWSLETTER_RSS_URL) {
    try {
      const linkedinXml = await fetchFeed(LINKEDIN_NEWSLETTER_RSS_URL);
      results.push(...normalize(extractItems(linkedinXml), "linkedin"));
    } catch (error) {
      errors.push(`LinkedIn sync failed: ${error.message}`);
    }
  } else {
    errors.push("LinkedIn feed not configured; merged the curated editions in scripts/linkedin-editions.json.");
  }

  if (!results.length && !existingArticles.length) {
    throw new Error(`No articles fetched.\n${errors.join("\n")}`);
  }

  // Merge new results with existing articles, newer ones will overwrite older ones with same link
  const allItems = [...existingArticles, ...results];
  const deduped = Array.from(new Map(allItems.map((item) => [item.link, item])).values()).sort((a, b) =>
    (b.isoDate || "").localeCompare(a.isoDate || ""),
  );

  const moduleContent = serializeModule({
    articles: deduped,
    highlightTags: buildHighlightTags(deduped),
    lastUpdated: new Date().toISOString(),
  });

  await writeFile(outputFile, moduleContent, "utf8");

  const newest = deduped[0];
  const latestModule = `// Generated by scripts/sync-articles.mjs — do not edit.
import type { ArticleItem } from "./articles.generated";

export const latestArticle: Pick<ArticleItem, "title" | "link" | "date" | "sourceLabel"> = ${JSON.stringify(
  {
    title: newest.title,
    link: newest.link,
    date: newest.date,
    sourceLabel: newest.sourceLabel,
  },
  null,
  2)};
`;
  await writeFile(latestOutputFile, latestModule, "utf8");

  console.log(`Synced ${deduped.length} articles to ${path.relative(projectRoot, outputFile)}`);
  errors.forEach((message) => console.warn(message));
};

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
