// Runs before `vite dev` and `vite build` (predev/prebuild hooks).
// Writes public/sitemap.xml and keeps the Sitemap line of public/robots.txt on SITE_URL.
import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { PUBLIC_STATIC_PATHS, SITE_URL } from "../src/lib/site";

const urls = PUBLIC_STATIC_PATHS.map((e) =>
  [
    "  <url>",
    `    <loc>${SITE_URL}${e.path}</loc>`,
    `    <changefreq>${e.changefreq}</changefreq>`,
    `    <priority>${e.priority}</priority>`,
    "  </url>",
  ].join("\n"),
);

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls,
  "</urlset>",
  "",
].join("\n");
writeFileSync(resolve("public/sitemap.xml"), xml);

const robotsPath = resolve("public/robots.txt");
const robots = readFileSync(robotsPath, "utf8")
  .split("\n")
  .filter((line) => !/^Sitemap:/i.test(line))
  .join("\n")
  .trimEnd();
writeFileSync(robotsPath, `${robots}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`sitemap.xml written (${PUBLIC_STATIC_PATHS.length} entries)`);
