import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, OG_IMAGE_PATH, absoluteUrl, isNoIndexPath } from "@/lib/site";

/**
 * Sitewide head defaults (overridden by each page's <Seo>) and noindex for private routes.
 * The matching static tags in index.html carry data-rh so Helmet replaces them instead of duplicating.
 */
const SiteHead = () => {
  const { pathname } = useLocation();
  return (
    <Helmet defaultTitle={DEFAULT_TITLE}>
      <meta name="description" content={DEFAULT_DESCRIPTION} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={DEFAULT_TITLE} />
      <meta property="og:description" content={DEFAULT_DESCRIPTION} />
      <meta property="og:image" content={absoluteUrl(OG_IMAGE_PATH)} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={DEFAULT_TITLE} />
      <meta name="twitter:description" content={DEFAULT_DESCRIPTION} />
      <meta name="twitter:image" content={absoluteUrl(OG_IMAGE_PATH)} />
      {isNoIndexPath(pathname) && <meta name="robots" content="noindex, nofollow" />}
    </Helmet>
  );
};

export default SiteHead;
