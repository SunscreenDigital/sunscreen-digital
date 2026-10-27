import type { APIRoute } from "astro";
import { siteConfig } from "~/config/site";
import { listCaseStudies } from "~/lib/case-studies";

// Case study detail pages are server-rendered, so @astrojs/sitemap can't see
// them at build time. This sitemap lists them live and is linked from
// sitemap-index.xml via `customSitemaps` in astro.config.
export const prerender = false;

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const GET: APIRoute = async () => {
  let entries = "";
  try {
    const studies = await listCaseStudies();
    entries = studies
      .filter((cs) => cs.slug)
      .map((cs) => {
        const loc = new URL(
          `/about-us/case-studies/${encodeURIComponent(cs.slug)}`,
          siteConfig.seo.siteUrl
        ).href;
        const lastmod = cs.updated_at ? new Date(cs.updated_at) : null;
        return `  <url><loc>${escapeXml(loc)}</loc>${
          lastmod && !isNaN(lastmod.getTime())
            ? `<lastmod>${lastmod.toISOString()}</lastmod>`
            : ""
        }</url>`;
      })
      .join("\n");
  } catch (error) {
    // An empty sitemap is better than a 500 that Search Console flags
    console.error("Case study sitemap:", error);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
};
