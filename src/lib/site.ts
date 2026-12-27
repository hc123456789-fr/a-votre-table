// Single source of truth for the public domain and SEO defaults.
// Imported by the app, vite.config.ts (index.html) and scripts/generate-sitemap.ts:
// keep this file free of "@/" imports and browser-only APIs.

export const SITE_URL = "https://a-votre-table.lovable.app";
export const SITE_NAME = "À Votre Table";

export const DEFAULT_TITLE = "À Votre Table — Chefs, traiteurs et extras à Paris";
export const DEFAULT_DESCRIPTION =
  "Un repas chez vous ou au bureau, un extra pour votre prestation : décrivez votre besoin, nous cherchons le bon chef, traiteur ou extra à Paris et en Île-de-France.";

/** Share image served from public/ (1200×630). */
export const OG_IMAGE_PATH = "/og-image.jpg";

/** Public, indexable static pages listed in public/sitemap.xml. */
export const PUBLIC_STATIC_PATHS: { path: string; changefreq: "daily" | "weekly" | "monthly" | "yearly"; priority: string }[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/entreprises", changefreq: "monthly", priority: "0.9" },
  { path: "/extras", changefreq: "monthly", priority: "0.9" },
  { path: "/devenir-extra", changefreq: "monthly", priority: "0.8" },
  { path: "/devenir-chef", changefreq: "monthly", priority: "0.8" },
  { path: "/comment-ca-marche", changefreq: "monthly", priority: "0.7" },
  { path: "/a-propos", changefreq: "monthly", priority: "0.6" },
  { path: "/faq", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "yearly", priority: "0.5" },
  { path: "/mentions-legales", changefreq: "yearly", priority: "0.2" },
  { path: "/confidentialite", changefreq: "yearly", priority: "0.2" },
];

/** Private or transactional pages that must never be indexed. */
export const NOINDEX_PATH_PREFIXES = ["/auth/", "/reset-password", "/dashboard/", "/admin", "/booking/", "/extras-jobs/post"];

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

export const isNoIndexPath = (pathname: string) =>
  NOINDEX_PATH_PREFIXES.some((prefix) =>
    prefix.endsWith("/")
      ? pathname.startsWith(prefix) || pathname === prefix.slice(0, -1)
      : pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

/** "Prénom, chef à domicile à [ville] — À Votre Table" */
export const chefPageTitle = (fullName?: string | null, location?: string | null) => {
  const firstName = (fullName || "").trim().split(/\s+/)[0] || "Chef";
  const city = (location || "").trim();
  return city
    ? `${firstName}, chef à domicile à ${city} — ${SITE_NAME}`
    : `${firstName}, chef à domicile — ${SITE_NAME}`;
};

export const chefPageDescription = (
  fullName?: string | null,
  location?: string | null,
  summary?: string | null,
) => {
  const firstName = (fullName || "").trim().split(/\s+/)[0] || "Ce chef";
  const city = (location || "").trim();
  const intro = `Réservez ${firstName}, chef privé à domicile${city ? ` à ${city}` : ""} : menus, tarifs et disponibilités.`;
  const text = (summary || "").replace(/\s+/g, " ").trim();
  const sentence = text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
  const full = sentence ? `${intro} ${sentence}` : intro;
  return full.length > 160 ? `${full.slice(0, 157).trimEnd()}…` : full;
};
