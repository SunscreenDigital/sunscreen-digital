// ===========================================
// SITE CONFIGURATION
// Reads from src/content/settings/site.json
// ===========================================

import siteData from "../content/settings/site.json";

const defaults = {
  business: {
    name: "Sunscreen Digital",
    fullName: "Sunscreen Digital",
    tagline: "Helping Businesses Get Noticed On Screens and Online",
    description:
      "Full-service local marketing agency offering indoor digital billboards, website design, SEO, PPC, and social media management.",
  },
  location: {
    city: "St. Augustine",
    state: "FL",
    stateFull: "Florida",
    address: "701 Market St Ste 111 Office E, St. Augustine, FL 32095",
    fullAddress: "701 Market St Ste 111 Office E, St. Augustine, Florida 32095",
  },
  contact: {
    email: "contact@sunscreendigital.com",
    phone: "9043737234",
    phoneFormatted: "(904) 373-7234",
  },
  colors: {
    primary: "#003048",
    secondary: "#00d8f0",
    tertiary: "#ffc000",
    quaternary: "#ffffff",
  },
  logo: {
    src: "/logo/sunscreen-digital-logo.avif",
    whiteSrc: "/logo/sunscreen-digital-logo.avif",
    alt: "Sunscreen Digital logo",
  },
  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
    twitter: "",
    youtube: "",
    google: "",
  },
  seo: {
    siteName: "Sunscreen Digital",
    defaultTitle: "Sunscreen Digital | Digital Marketing in St. Augustine, FL",
    defaultDescription:
      "Full-service local marketing agency offering indoor digital billboards, website design, SEO, PPC, and social media management.",
    keywords: "digital marketing, indoor billboards, website design, SEO, PPC",
    siteUrl: "https://www.sunscreendigital.com",
    ogImage: "/logo/sunscreen-digital-logo.avif",
    twitterHandle: "",
  },
  analytics: { googleAnalyticsId: "", googleSiteVerification: "" },
};

// ─── URL Resolution Chain (Vercel-aware) ─────────────────────────────────────
function normalizeUrl(u: string | undefined | null): string | null {
  if (!u) return null;
  const t = String(u).trim();
  if (!t) return null;
  const withProto = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  return withProto.replace(/\/+$/, "");
}

const env = import.meta.env as Record<string, string | undefined>;
const SETTINGS_URL = normalizeUrl(siteData.seo?.siteUrl) ?? normalizeUrl(defaults.seo.siteUrl);
const PLACEHOLDER =
  !SETTINGS_URL ||
  /example\.com$/.test(SETTINGS_URL) ||
  /\.vercel\.app$/.test(SETTINGS_URL);

const RESOLVED_SITE_URL =
  normalizeUrl(env.PUBLIC_SITE_URL) ||
  normalizeUrl(env.SITE_URL) ||
  (PLACEHOLDER
    ? normalizeUrl(env.VERCEL_PROJECT_PRODUCTION_URL) ||
      normalizeUrl(env.VERCEL_URL) ||
      SETTINGS_URL
    : SETTINGS_URL) ||
  "https://example.com";

export const siteConfig = {
  team: ((siteData as { team?: { name: string; jobTitle: string; image?: string; description?: string; alumniOf?: string; sameAs?: string[] }[] }).team || []) as {
    name: string;
    jobTitle: string;
    image?: string;
    description?: string;
    alumniOf?: string;
    sameAs?: string[];
  }[],
  business: {
    name: siteData.business?.name || defaults.business.name,
    fullName: siteData.business?.fullName || defaults.business.fullName,
    tagline: siteData.business?.tagline || defaults.business.tagline,
    description: siteData.business?.description || defaults.business.description,
    // One plain sentence naming the business, what it offers and where (built from the
    // same facts as description); shown near the top of each page.
    intro:
      (siteData.business as { intro?: string })?.intro ||
      `${siteData.business?.name || defaults.business.name} is a marketing company based in ${
        siteData.location?.city || defaults.location.city
      }, ${(siteData.location as { stateFull?: string })?.stateFull || defaults.location.stateFull}, offering tailored digital marketing and advertising solutions.`,
  },

  location: {
    city: siteData.location?.city || defaults.location.city,
    state: siteData.location?.state || defaults.location.state,
    stateFull:
      (siteData.location as { stateFull?: string })?.stateFull ||
      defaults.location.stateFull,
    address: siteData.location?.address || defaults.location.address,
    fullAddress: siteData.location?.fullAddress || defaults.location.fullAddress,
    // What visitors read on the page: no office/suite suffix. fullAddress above is
    // the exact Business Profile form and is used only for structured data and llms.txt.
    displayFullAddress:
      (siteData.location as { displayFullAddress?: string })?.displayFullAddress ||
      siteData.location?.fullAddress ||
      defaults.location.fullAddress,
    // pin of the Google Business Profile (optional)
    latitude: (siteData.location as { latitude?: number })?.latitude,
    longitude: (siteData.location as { longitude?: number })?.longitude,
    mapUrl: (siteData.location as { mapUrl?: string })?.mapUrl || "",
    serviceAreas: ((siteData.location as { serviceAreas?: string[] })?.serviceAreas || []) as string[],
    // IANA zone of the business, used for times in form emails
    timeZone: (siteData.location as { timeZone?: string })?.timeZone || "UTC",
  },

  // Opening hours as published on the Google Business Profile. Days that are not
  // listed are closed. Used for structured data and llms.txt.
  hours: (
    (siteData as { hours?: { days: string[]; opens: string; closes: string }[] }).hours ?? []
  ).filter((h) => Array.isArray(h.days) && h.days.length && h.opens && h.closes),

  contact: {
    email: siteData.contact?.email || defaults.contact.email,
    phone: siteData.contact?.phone || defaults.contact.phone,
    phoneFormatted: siteData.contact?.phoneFormatted || defaults.contact.phoneFormatted,
    phoneE164: "",
  },

  colors: {
    primary: siteData.colors?.primary || defaults.colors.primary,
    secondary: siteData.colors?.secondary || defaults.colors.secondary,
    tertiary: siteData.colors?.tertiary || defaults.colors.tertiary,
    quaternary: siteData.colors?.quaternary || defaults.colors.quaternary,
  },

  logo: {
    src: siteData.logo?.src || defaults.logo.src,
    whiteSrc:
      (siteData.logo as { whiteSrc?: string })?.whiteSrc ||
      siteData.logo?.src ||
      defaults.logo.whiteSrc,
    // PNG for form emails: mail clients can't display AVIF
    emailSrc: (siteData.logo as { emailSrc?: string })?.emailSrc || "",
    alt: siteData.logo?.alt || defaults.logo.alt,
  },

  social: {
    facebook: siteData.social?.facebook || "",
    instagram: siteData.social?.instagram || "",
    linkedin: siteData.social?.linkedin || "",
    twitter: siteData.social?.twitter || "",
    youtube: siteData.social?.youtube || "",
    google: (siteData.social as { google?: string } | undefined)?.google || "",
  },

  seo: {
    siteName: siteData.seo?.siteName || defaults.seo.siteName,
    defaultTitle: siteData.seo?.defaultTitle || defaults.seo.defaultTitle,
    defaultDescription:
      siteData.seo?.defaultDescription || defaults.seo.defaultDescription,
    keywords: siteData.seo?.keywords || defaults.seo.keywords,
    siteUrl: RESOLVED_SITE_URL,
    ogImage: siteData.seo?.ogImage || defaults.seo.ogImage,
    twitterHandle: siteData.seo?.twitterHandle || defaults.seo.twitterHandle,
    // optional, only used in structured data when set (e.g. "$$"); never invented
    priceRange: (siteData.seo as { priceRange?: string })?.priceRange || "",
  },

  analytics: {
    googleAnalyticsId: siteData.analytics?.googleAnalyticsId || "",
    // Search Console ownership token (the content of google-site-verification)
    googleSiteVerification:
      (siteData.analytics as { googleSiteVerification?: string })?.googleSiteVerification || "",
  },

  // Forms are delivered by the shared email router (see docs/EMAIL_ROUTER.md).
  // The Turnstile site key is public; it comes from the router's admin dashboard
  // (client page) once this site is registered there.
  emailRouter: {
    url: (
      (siteData as { emailRouter?: { url?: string } }).emailRouter?.url ||
      "https://email-router-lake.vercel.app"
    ).replace(/\/+$/, ""),
    siteId:
      (siteData as { emailRouter?: { siteId?: string } }).emailRouter?.siteId ||
      "sunscreen-digital",
    turnstileSiteKey:
      (siteData as { emailRouter?: { turnstileSiteKey?: string } }).emailRouter
        ?.turnstileSiteKey || "",
  },

  // Single source of truth for the Google My Maps venue list shown beside the
  // map. MapSection falls back to this when a section has no `locations`.
  integrations: {
    googleMapsEmbedUrl:
      (siteData as { integrations?: { googleMapsEmbedUrl?: string } })
        .integrations?.googleMapsEmbedUrl || "",
    mapLocations: ((
      siteData as {
        integrations?: {
          mapLocations?: { name: string; address?: string; url?: string }[];
        };
      }
    ).integrations?.mapLocations || []) as {
      name: string;
      address?: string;
      url?: string;
    }[],
  },
};

// ─── Phone ──────────────────────────────────────────────────────────────────
// Numbers are stored as digits ("9043737234"). tel: links and structured data
// use the international form ("+19043737234"); the page text keeps phoneFormatted.
export function toE164(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return phone.startsWith("+") ? phone : `+${digits}`;
}

siteConfig.contact.phoneE164 = toE164(siteConfig.contact.phone);

// ─── Token Replacement Helpers ──────────────────────────────────────────────
export function getLocationText(text: string) {
  return text
    .replaceAll("{city}", siteConfig.location.city)
    .replaceAll("{state}", siteConfig.location.state)
    .replaceAll("{stateFull}", siteConfig.location.stateFull)
    .replaceAll("{business}", siteConfig.business.name)
    .replaceAll("{email}", siteConfig.contact.email)
    .replaceAll("{phone}", siteConfig.contact.phone)
    .replaceAll("{phoneFormatted}", siteConfig.contact.phoneFormatted)
    .replaceAll("{address}", siteConfig.location.displayFullAddress);
}

// Recursively replace tokens in all string values of an object/array
export function localizeData<T>(data: T): T {
  if (typeof data === "string") return getLocationText(data) as T;
  if (Array.isArray(data)) return data.map((item) => localizeData(item)) as T;
  if (data !== null && typeof data === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      result[key] = localizeData(value);
    }
    return result as T;
  }
  return data;
}

// Localize metadata block with optional extra tokens (e.g. {location})
export function localizeMetadata(
  meta: any,
  extras: Record<string, string> = {}
) {
  if (!meta) return meta;
  const apply = (s: string | undefined) => {
    if (!s) return s;
    let out = getLocationText(s);
    for (const [k, v] of Object.entries(extras)) {
      out = out.replaceAll(`{${k}}`, v);
    }
    return out;
  };
  return {
    ...meta,
    title: apply(meta.title),
    description: apply(meta.description),
    keywords: apply(meta.keywords),
  };
}
