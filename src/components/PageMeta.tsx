import { Helmet } from "react-helmet-async";

const SITE_NAME = "Kuldeep Pal";
const SITE_URL = "https://kuldeep-pal.in";
const DEFAULT_DESCRIPTION =
  "Senior Software Engineer building production software across backend systems, data platforms, and AI.";
const DEFAULT_OG_IMAGE = "/og.png";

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
  // A title that already names the site (the home page) is the whole title
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const url = `${SITE_URL}${path}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={url} />

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE_URL}${image}`} />
      <meta property="og:site_name" content={SITE_NAME} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@kuldeep27396" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${SITE_URL}${image}`} />
    </Helmet>
  );
};
