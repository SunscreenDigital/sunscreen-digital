// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import vercel from "@astrojs/vercel";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { readingTimeRemarkPlugin } from "./src/lib/frontmatter";
import configIntegration from "./vendor/integration/index";
import icon from "astro-icon";
import { readFileSync } from "fs";
import { resolve } from "path";

const siteJsonAbsolute = resolve("./src/content/settings/site.json");
const siteData = JSON.parse(readFileSync(siteJsonAbsolute, "utf-8"));

/** @param {string | undefined | null} u */
function normalizeUrl(u) {
  if (!u) return null;
  const t = String(u).trim();
  if (!t) return null;
  const withProto = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  return withProto.replace(/\/+$/, "");
}

const SETTINGS_URL = normalizeUrl(siteData.seo?.siteUrl);
const PLACEHOLDER =
  !SETTINGS_URL ||
  /example\.com$/.test(SETTINGS_URL) ||
  /\.vercel\.app$/.test(SETTINGS_URL);

const SITE_URL =
  normalizeUrl(process.env.PUBLIC_SITE_URL) ||
  normalizeUrl(process.env.SITE_URL) ||
  (PLACEHOLDER
    ? normalizeUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
      normalizeUrl(process.env.VERCEL_URL) ||
      SETTINGS_URL
    : SETTINGS_URL) ||
  "https://example.com";

// https://astro.build/config
export default defineConfig({
  // Adapter enables on-demand (server-rendered) pages — used by the case-studies
  // routes (prerender=false) so admin edits appear without a rebuild. All other
  // pages stay static (output defaults to 'static').
  adapter: vercel(),
  site: SITE_URL,
  integrations: [
    mdx(),
    icon(),
    sitemap({
      // case study detail pages are server-rendered; their sitemap is built live
      customSitemaps: [`${SITE_URL}/sitemap-case-studies.xml`],
      // price lists are shared with clients by direct link only
      filter: (page) => !/\/pricing(-10)?\/?$/.test(page),
      // canonical URLs have no trailing slash (see BaseLayout), so list the same form
      serialize: (item) => ({
        ...item,
        url: item.url.length > 1 && item.url.endsWith("/") && !/^https?:\/\/[^/]+\/$/.test(item.url)
          ? item.url.slice(0, -1)
          : item.url,
      }),
    }),
    configIntegration(),
  ],
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Poppins",
      cssVariable: "--font-poppins",
      fallbacks: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/Poppins-Regular.woff2"],
            weight: 400,
            style: "normal",
          },
          {
            src: ["./src/assets/fonts/Poppins-SemiBold.woff2"],
            weight: 600,
            style: "normal",
          },
          {
            src: ["./src/assets/fonts/Poppins-Bold.woff2"],
            weight: 700,
            style: "normal",
          },
        ],
      },
    },
  ],
  image: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "~": "/src",
      },
    },
    build: {
      cssMinify: true,
      minify: "terser",
      terserOptions: {
        compress: {
          drop_console: true,
        },
      },
    },
  },
  markdown: {
    remarkPlugins: [readingTimeRemarkPlugin],
  },
  compressHTML: true,
  build: {
    inlineStylesheets: "always",
  },
});
