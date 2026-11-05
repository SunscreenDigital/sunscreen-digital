// ============================================
// SCHEMA FACTORIES (JSON-LD)
// One <script> per entity. No @graph wrapper.
// ============================================

import { siteConfig, toE164 } from "~/config/site";

const siteUrl = siteConfig.seo.siteUrl.replace(/\/$/, "");
const sameAs = Object.values(siteConfig.social).filter(Boolean) as string[];

function absoluteUrl(path: string) {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${p}`;
}

function absoluteImage(path?: string) {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return absoluteUrl(path);
}

// Split the configured one-line address ("701 Market St Ste 111, St Augustine,
// FL 32095") into schema.org fields. Only values present in the config are used.
function streetAddress() {
  const street = siteConfig.location.address.split(",")[0]?.trim();
  const postalCode = siteConfig.location.address.match(/\b\d{5}\b/)?.[0];
  return {
    ...(street && { streetAddress: street }),
    ...(postalCode && { postalCode }),
  };
}

// ─── Primary LocalBusiness (physical presence) ──────────────────────────────
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}#localbusiness`,
    name: siteConfig.business.name,
    image: absoluteImage(siteConfig.seo.ogImage),
    logo: absoluteImage(siteConfig.logo.src),
    description: siteConfig.business.description,
    url: siteUrl,
    telephone: siteConfig.contact.phoneE164,
    email: siteConfig.contact.email,
    address: {
      "@type": "PostalAddress",
      ...streetAddress(),
      addressLocality: siteConfig.location.city,
      addressRegion: siteConfig.location.state,
      addressCountry: "US",
    },
    ...(typeof siteConfig.location.latitude === "number" &&
      typeof siteConfig.location.longitude === "number" && {
        geo: {
          "@type": "GeoCoordinates",
          latitude: siteConfig.location.latitude,
          longitude: siteConfig.location.longitude,
        },
      }),
    ...(siteConfig.location.mapUrl && { hasMap: siteConfig.location.mapUrl }),
    ...(siteConfig.hours.length && {
      openingHoursSpecification: siteConfig.hours.map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.days,
        opens: h.opens,
        closes: h.closes,
      })),
    }),
    // only emitted when a real value is set in site.json (seo.priceRange)
    ...(siteConfig.seo.priceRange && { priceRange: siteConfig.seo.priceRange }),
    areaServed: (siteConfig.location.serviceAreas.length ? siteConfig.location.serviceAreas : [siteConfig.location.city]).map((name) => ({
      "@type": "City",
      name,
    })),
    ...(siteConfig.team[0] && { founder: { "@id": personId(siteConfig.team[0].name) } }),
    sameAs,
  };
}

// ─── Brand / Organization (web entity, publisher target) ────────────────────
export function brandOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.business.name,
    alternateName: siteConfig.seo.siteName,
    url: siteUrl,
    logo: absoluteImage(siteConfig.logo.src),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.contact.phoneE164,
      contactType: "customer service",
      areaServed: "US",
      availableLanguage: ["en"],
    },
    sameAs,
  };
}

// ─── WebSite ─────────────────────────────────────────────────────────────────
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}#website`,
    name: siteConfig.business.name,
    url: siteUrl,
    publisher: { "@type": "Organization", name: siteConfig.business.name, url: siteUrl },
  };
}

// ─── WebPage ─────────────────────────────────────────────────────────────────
export function webPageSchema(opts: {
  url: string;
  name: string;
  description?: string;
  image?: string;
  type?: "WebPage" | "AboutPage" | "ContactPage";
  datePublished?: string;
  dateModified?: string;
}) {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": opts.type ?? "WebPage",
    "@id": `${absoluteUrl(opts.url)}#webpage`,
    url: absoluteUrl(opts.url),
    name: opts.name,
    description: opts.description,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      url: siteUrl,
      name: siteConfig.business.name,
    },
    inLanguage: "en-US",
    publisher: { "@type": "Organization", name: siteConfig.business.name, url: siteUrl },
  };
  if (opts.datePublished) schema.datePublished = opts.datePublished;
  if (opts.dateModified) schema.dateModified = opts.dateModified;
  if (opts.image) schema.primaryImageOfPage = { "@type": "ImageObject", url: absoluteImage(opts.image) };
  return schema;
}

// ─── Breadcrumb ──────────────────────────────────────────────────────────────
export function breadcrumbSchema(items: Array<{ name: string; url?: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: absoluteUrl(item.url) } : {}),
    })),
  };
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────
export function faqSchema(faqs: Array<{ question: string; answer: string }>) {
  if (!faqs?.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer.replace(/<[^>]*>/g, ""),
      },
    })),
  };
}

// ─── ItemList (index pages that link out to a set of child pages) ───────────
export function itemListSchema(opts: {
  name: string;
  items: Array<{ name: string; url: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: opts.name,
    numberOfItems: opts.items.length,
    itemListElement: opts.items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: absoluteUrl(item.url),
    })),
  };
}

// ─── Service (per solution/billboard slug) ──────────────────────────────────
export function serviceSchema(opts: {
  name: string;
  description?: string;
  url: string;
  serviceType?: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.url),
    ...(opts.serviceType && { serviceType: opts.serviceType }),
    provider: {
      "@type": "Organization",
      name: siteConfig.business.name,
      url: siteUrl,
    },
    areaServed: { "@type": "City", name: siteConfig.location.city },
    ...(opts.image && { image: absoluteImage(opts.image) }),
  };
}

// ─── Per-city page ───────────────────────────────────────────────────────────
// Only the city with the real office gets a LocalBusiness (with the real
// address). Other cities are service areas: marking them up as a LocalBusiness
// would claim an office/address there, so they get a Service served by the main
// business instead.
export function localBusinessForCity(opts: {
  city: string;
  url: string;
  description?: string;
}) {
  const isHq = opts.city.trim().toLowerCase() === siteConfig.location.city.trim().toLowerCase();

  if (!isHq) {
    return {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${absoluteUrl(opts.url)}#service`,
      name: `${siteConfig.business.name} – ${opts.city}`,
      serviceType: "Digital marketing",
      url: absoluteUrl(opts.url),
      description:
        opts.description ||
        `Digital marketing services in ${opts.city}, ${siteConfig.location.stateFull}.`,
      provider: { "@id": `${siteUrl}#localbusiness` },
      areaServed: { "@type": "City", name: opts.city },
    };
  }

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${absoluteUrl(opts.url)}#localbusiness`,
    name: siteConfig.business.name,
    parentOrganization: { "@id": `${siteUrl}#localbusiness` },
    url: absoluteUrl(opts.url),
    image: absoluteImage(siteConfig.seo.ogImage),
    logo: absoluteImage(siteConfig.logo.src),
    telephone: siteConfig.contact.phoneE164,
    email: siteConfig.contact.email,
    description:
      opts.description ||
      `Digital marketing services in ${opts.city}, ${siteConfig.location.stateFull}.`,
    address: {
      "@type": "PostalAddress",
      ...streetAddress(),
      addressLocality: siteConfig.location.city,
      addressRegion: siteConfig.location.state,
      addressCountry: "US",
    },
    areaServed: { "@type": "City", name: opts.city },
    ...(typeof siteConfig.location.latitude === "number" &&
      typeof siteConfig.location.longitude === "number" && {
        geo: {
          "@type": "GeoCoordinates",
          latitude: siteConfig.location.latitude,
          longitude: siteConfig.location.longitude,
        },
      }),
    ...(siteConfig.location.mapUrl && { hasMap: siteConfig.location.mapUrl }),
    ...(siteConfig.hours.length && {
      openingHoursSpecification: siteConfig.hours.map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.days,
        opens: h.opens,
        closes: h.closes,
      })),
    }),
    sameAs,
  };
}

// ─── VideoObject (only facts present in the page data; no invented dates) ──
export function videoSchema(opts: {
  name: string;
  description?: string;
  contentUrl: string;
  thumbnailUrl?: string;
  duration?: string;
  uploadDate?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: opts.name,
    ...(opts.description && { description: opts.description }),
    contentUrl: absoluteUrl(opts.contentUrl),
    ...(opts.thumbnailUrl && { thumbnailUrl: [absoluteImage(opts.thumbnailUrl)] }),
    ...(opts.duration && { duration: opts.duration }),
    ...(opts.uploadDate && { uploadDate: opts.uploadDate }),
    publisher: { "@type": "Organization", name: siteConfig.business.name, url: siteUrl },
  };
}

// ─── Person (e.g. the owner introduced on the About page) ───────────────────
const personId = (name: string) => `${siteUrl}#person-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

export function personSchema(opts: { name: string; jobTitle?: string; image?: string; description?: string; alumniOf?: string; sameAs?: string[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId(opts.name),
    name: opts.name,
    ...(opts.jobTitle && { jobTitle: opts.jobTitle }),
    ...(opts.image && { image: absoluteImage(opts.image) }),
    ...(opts.description && { description: opts.description }),
    ...(opts.alumniOf && { alumniOf: { "@type": "CollegeOrUniversity", name: opts.alumniOf } }),
    ...(opts.sameAs?.length && { sameAs: opts.sameAs }),
    url: absoluteUrl("/about-us"),
    worksFor: { "@id": `${siteUrl}#localbusiness` },
  };
}
