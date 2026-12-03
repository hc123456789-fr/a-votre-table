import type { ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { absoluteUrl } from "@/lib/site";

interface SeoProps {
  title?: string;
  description?: string;
  /** Route path used for the canonical and og:url (self-referencing). */
  path?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
  children?: ReactNode;
}

const Seo = ({ title, description, path, noindex, jsonLd, children }: SeoProps) => (
  <Helmet>
    {title && <title>{title}</title>}
    {title && <meta property="og:title" content={title} />}
    {title && <meta name="twitter:title" content={title} />}
    {description && <meta name="description" content={description} />}
    {description && <meta property="og:description" content={description} />}
    {description && <meta name="twitter:description" content={description} />}
    {path && <link rel="canonical" href={absoluteUrl(path)} />}
    {path && <meta property="og:url" content={absoluteUrl(path)} />}
    {noindex && <meta name="robots" content="noindex, nofollow" />}
    {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    {children}
  </Helmet>
);

export default Seo;
