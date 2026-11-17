import type { APIRoute } from "astro";
import { siteConfig } from "~/config/site";
import jacksonvilleData from "~/data/locations/jacksonville.json";
import stAugustineData from "~/data/locations/st-augustine.json";
import daytonaData from "~/data/locations/daytona.json";
import palmCoastData from "~/data/locations/palm-coast.json";

// slug = the page path under /locations/, city = display name from the data
const locations = [
  { slug: "jacksonville", data: jacksonvilleData },
  { slug: "st-augustine", data: stAugustineData },
  { slug: "daytona", data: daytonaData },
  { slug: "palm-coast", data: palmCoastData },
]
  .map(({ slug, data }) => ({ slug, city: (data as any).city as string | undefined }))
  .filter((l): l is { slug: string; city: string } => Boolean(l.city));

const hoursLine = siteConfig.hours
  .map((h) => {
    const days = h.days.length > 1 ? `${h.days[0]}–${h.days[h.days.length - 1]}` : h.days[0];
    return `
- Hours: ${days}, ${h.opens}–${h.closes}`;
  })
  .join("");

const teamLine = siteConfig.team.length
  ? `

Leadership: ${siteConfig.team.map((t) => `${t.name}, ${t.jobTitle}`).join("; ")}.`
  : "";

const body = () => `# ${siteConfig.business.name} - Digital Marketing, Websites, SEO & Social Media in ${siteConfig.location.city}

> Family-owned digital marketing agency in ${siteConfig.location.city}, ${siteConfig.location.stateFull}: website design, SEO, social media, photo and video production, paid advertising and indoor billboard advertising.

## About Us

${siteConfig.business.name} is a full-service digital marketing agency based in ${siteConfig.location.city}, ${siteConfig.location.stateFull}. We help local businesses grow through website design, SEO, social media, paid advertising, photo and video production and indoor billboard advertising.${teamLine}

## Services

### Foundational Marketing Services
- Website Design & Development: SEO-friendly, mobile-ready sites — [/solutions/foundational/website-design](${siteConfig.seo.siteUrl}/solutions/foundational/website-design)
- Google Business Profile Management: Local search optimization — [/solutions/foundational/google-business-profile](${siteConfig.seo.siteUrl}/solutions/foundational/google-business-profile)
- Social Media Management: Strategic content and engagement — [/solutions/foundational/social-media-management](${siteConfig.seo.siteUrl}/solutions/foundational/social-media-management)
- Design Services: Professional graphic design — [/solutions/foundational/design-services](${siteConfig.seo.siteUrl}/solutions/foundational/design-services)
- Photo & Video Production: Professional photo and video content designed around your business and its goals, for your website, social media and digital advertising — [/solutions/foundational/photo-video-production](${siteConfig.seo.siteUrl}/solutions/foundational/photo-video-production)

### Lead Generation Services
- Pay-Per-Click Advertising: Google Ads that drive conversions — [/solutions/lead-gen/pay-per-click](${siteConfig.seo.siteUrl}/solutions/lead-gen/pay-per-click)
- Social Media Advertising: Targeted ads on Facebook, Instagram, LinkedIn — [/solutions/lead-gen/social-media-advertising](${siteConfig.seo.siteUrl}/solutions/lead-gen/social-media-advertising)

### Branding & Awareness Services
- Connected TV & OTT Ads: Non-skippable streaming TV ads — [/solutions/branding-awareness/connected-tv](${siteConfig.seo.siteUrl}/solutions/branding-awareness/connected-tv)
- Display Advertising & Geofencing: Location-targeted digital ads — [/solutions/branding-awareness/display-geofencing](${siteConfig.seo.siteUrl}/solutions/branding-awareness/display-geofencing)
- Streaming Audio Ads: Podcast and music streaming advertising — [/solutions/branding-awareness/streaming-audio](${siteConfig.seo.siteUrl}/solutions/branding-awareness/streaming-audio)

### Indoor Billboard Advertising
- Screen Advertising: Hyper-local digital screens in high-traffic venues — [/indoor-billboards/screen-advertising](${siteConfig.seo.siteUrl}/indoor-billboards/screen-advertising)
- Venue Network Locations: See where ads appear — [/indoor-billboards/locations](${siteConfig.seo.siteUrl}/indoor-billboards/locations)
- Become a Venue Partner: Host a billboard in your business — [/indoor-billboards/become-a-venue-partner](${siteConfig.seo.siteUrl}/indoor-billboards/become-a-venue-partner)

## Service Areas

We serve businesses throughout ${siteConfig.location.stateFull}, including:
${locations.map((l) => `- [${l.city}, ${siteConfig.location.state}](${siteConfig.seo.siteUrl}/locations/${l.slug})`).join("\n")}

## Key Pages

- [Home](${siteConfig.seo.siteUrl}/) — overview
- [About Us](${siteConfig.seo.siteUrl}/about-us) — team and approach
- [All Solutions](${siteConfig.seo.siteUrl}/solutions) — full service catalog
- [Locations](${siteConfig.seo.siteUrl}/indoor-billboards/locations) — indoor screen venues and the cities we serve
- [Case Studies](${siteConfig.seo.siteUrl}/about-us/case-studies) — results for local businesses
- [Contact](${siteConfig.seo.siteUrl}/contact-us) — request a consultation

## Contact Information

- Website: ${siteConfig.seo.siteUrl}
- Email: ${siteConfig.contact.email}
- Phone: ${siteConfig.contact.phoneFormatted}
- Location: ${siteConfig.location.fullAddress}${hoursLine}
- Service Type: B2B Marketing Services
`;

export const GET: APIRoute = () => {
  return new Response(body(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
