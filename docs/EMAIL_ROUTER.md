# Email router and DNS runbook

How the website's forms are delivered, and what has to be set up outside this repo
to go live. Written for whoever onboards or maintains this site.

## How forms are delivered

The contact form (`src/components/sections/FormSection.astro`) does not send email
itself. In the browser it:

1. builds a branded HTML email from the form values (`src/lib/formEmail.ts`, every
   value is HTML-escaped),
2. attaches a Cloudflare Turnstile token and a honeypot field,
3. `POST`s it to the shared router: `{router url}/api/contact`.

The router (separate project: `email-router`) checks the origin, rate-limits,
verifies Turnstile, looks the site up **in its Supabase `clients` table** and sends the
email through Resend to the recipients stored for this site. Edge Config is not used;
clients are managed in the router's admin dashboard (`/admin`).

Config for this site lives in `src/content/settings/site.json`:

```json
"emailRouter": {
  "url": "https://email-router-lake.vercel.app",
  "siteId": "sunscreen-digital",
  "turnstileSiteKey": ""
}
```

`turnstileSiteKey` is public (it is rendered in the page). It comes from the router's
admin dashboard (client page). If it is ever empty, the form shows a friendly
"isn't available right now" message instead of failing silently.

## 1. Register this site in the router (admin dashboard)

Log in to `{router url}/admin`, then **Clients, New client**:

| Field | Value |
|---|---|
| Site ID | `sunscreen-digital` (must match `emailRouter.siteId`) |
| Name | Sunscreen Digital |
| Recipients (`to`) | `brian@sunscreendigital.com` (the address in `site.json`, confirm before saving) |
| Allowed origins | `https://sunscreendigital.com` (the `www.` twin is allowed automatically), plus the Vercel preview/production URL of this project if forms should work there |
| Turnstile widget | Automatic (the router adds the hostnames to a Cloudflare widget), or pick one manually |

`http://localhost:4321` and `http://127.0.0.1:4321` are added automatically, so the
form also works with `npm run dev`.

After saving, open the client page and copy the **Site key**. Paste it into
`emailRouter.turnstileSiteKey` in `site.json`, commit, deploy.

## 2. Test

```bash
# router is up
curl https://email-router-lake.vercel.app/api/health

# site is registered (anything but 404 "Unknown site" means it is; 400/403 are expected here)
curl -s -X POST https://email-router-lake.vercel.app/api/contact \
  -H "Content-Type: application/json" -H "Origin: https://sunscreendigital.com" \
  -d '{"siteId":"sunscreen-digital","formId":"contact-us","turnstileToken":"x","honeypot":"","html":"<p>t</p>"}'
```

Then submit the real form on the live site and confirm the email arrives (check spam
the first time; replies go straight to the visitor because `replyTo` is their email).

Response codes the form handles: `400` check the form, `403` verification or origin
rejected, `429` too many attempts (5 per minute per IP), anything else generic error.

## 3. DNS (sunscreendigital.com)

State found on 2026-10-26 (before the move):

| Record | Value | Notes |
|---|---|---|
| Nameservers | `ns1.siteground.net`, `ns2.siteground.net` | DNS is managed in SiteGround |
| `A @` | `34.174.225.23` | old SiteGround site |
| `A www` | `34.174.225.23` | old SiteGround site |
| `MX @` | `1 smtp.google.com`, `15 oxjnvhimiofmbidbpmsy77nhkjnis5rykyp7knsbrdpbllv46ibq.mx-verification.google.com` | Google Workspace mail, **keep** |
| `TXT @` | `v=spf1 +a include:_spf.google.com include:sunscreendigital.com.spf.auto.dnssmarthost.net +mx ~all` | SPF, **keep** |
| `TXT @` | `google-site-verification=...` | Google verification, **keep** |
| `TXT _dmarc` | `v=DMARC1; p=none; aspf=r; adkim=r;` | DMARC, **keep** |

Only the website records change. **Do not touch MX or TXT**, or the team's mailboxes stop
receiving mail.

Recommended (lowest risk): keep the nameservers at SiteGround and edit two records there.

1. In the Vercel project for this site, **Settings, Domains**: add `sunscreendigital.com`
   and `www.sunscreendigital.com`. Vercel shows the exact values to use.
2. In SiteGround DNS, change:

   | Type | Name | Value |
   |---|---|---|
   | `A` | `@` | `76.76.21.21` (or the value Vercel shows) |
   | `CNAME` | `www` | `cname.vercel-dns.com` (or the value Vercel shows). Remove the existing `A www` first, a name can't be both |

3. Add the two domains in Vercel **separately** (the "Redirect apex domains to www" checkbox
   must be off): `sunscreendigital.com` connected to Production, then `www.sunscreendigital.com`
   set to "Redirect to Another Domain" > `sunscreendigital.com` with a 308 Permanent redirect.
   The apex is the canonical URL in `site.json` (canonical tags, sitemap, schema, router
   allowed origins), so `www` must redirect to the apex, not the other way round.
   Wait for Vercel to show both as valid and issue the certificate (minutes to an hour).
4. Lower the TTL on `A @` and `A www` to 300 beforehand if you want a quick rollback.

If the nameservers are moved to Vercel or Cloudflare instead, recreate **every** record
above (MX, both TXT at the apex, DMARC) in the new zone before switching, then verify.

Sending mail from the router needs no DNS changes on this domain: the router sends from
its own verified domain (SPF, DKIM, DMARC for that domain are set up on the router side).

## Checklist

- [x] Site registered in the router admin (`sunscreen-digital`)
- [x] `emailRouter.turnstileSiteKey` filled in (deploy it)
- [ ] Test submission received by the recipient
- [ ] Vercel domains added and verified
- [ ] SiteGround `A @` and `www` switched, MX/TXT untouched
- [ ] `https://sunscreendigital.com` and `https://www.sunscreendigital.com` both load over https
- [ ] Mail still arrives at `@sunscreendigital.com` addresses after the switch
