import { Helmet } from "react-helmet-async";
import { useEffect } from "react";

const SITE_NAME = "Kuldeep Pal";
const SITE_URL = "https://www.kuldeep-pal.in";
const DEFAULT_DESCRIPTION =
  "Senior Software Engineer building production software across backend systems, AI systems, and data engineering platforms & infra.";
const DEFAULT_OG_IMAGE = "/og.png";

/**
 * index.html already carries the description and the social tags, for crawlers that never run
 * scripts. Change those in place. Rendering a second copy instead would leave the page's own
 * description first in the document, and a search engine free to pick either.
 */
const setMeta = (key: string, content: string) => {
  const attribute = key.startsWith("og:") ? "property" : "name";
  const selector = `meta[${attribute}="${key}"]`;
  const existing = document.head.querySelector<HTMLMetaElement>(selector);
  if (existing) {
    if (existing.content !== content) existing.content = content;
    return;
  }
  const meta = document.createElement("meta");
  meta.setAttribute(attribute, key);
  meta.content = content;
  document.head.appendChild(meta);
};

/**
 * Per-route document head: title, description, canonical URL, and social cards.
 * Every page passes its own description: seven pages sharing one sentence gives a search
 * result nothing to tell them apart by. Token and copy rules live in docs/DESIGN.md;
 * deployment env vars in ENV_SETUP.md. The ProfilePage structured data sits in index.html,
 * where crawlers that never run scripts can read it.
 */
export const PageMeta = ({
  title,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_OG_IMAGE,
  path = "",
  noindex = false,
}: {
  title: string;
  description?: string;
  image?: string;
  path?: string;
  noindex?: boolean;
}) => {
  // The name leads every title: search engines keep "Kuldeep Pal | …", while a generic
  // "Work Experience | …" is more likely to be rewritten into a result that drops the name.
  // A title that already names the site is used as is.
  const fullTitle = title.includes(SITE_NAME) ? title : `${SITE_NAME} | ${title}`;
  const url = `${SITE_URL}${path}`;
  const imageUrl = `${SITE_URL}${image}`;

  useEffect(() => {
    setMeta("description", description);
    setMeta("og:title", fullTitle);
    setMeta("og:description", description);
    setMeta("og:url", url);
    setMeta("og:image", imageUrl);
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", description);
    setMeta("twitter:image", imageUrl);
  }, [description, fullTitle, url, imageUrl]);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={url} />
    </Helmet>
  );
};
