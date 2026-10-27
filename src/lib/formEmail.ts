/**
 * Builds the pieces of an email-router submission from a website form.
 *
 * The router only forwards: this site builds the branded HTML itself. Every
 * visitor-supplied value is escaped before it goes into the HTML so a
 * submission can't inject markup into the recipient's mailbox. Inline styles
 * and table layout only (email clients strip <style> blocks and flexbox).
 */

/**
 * `kind` decides where a field is shown: name/email/phone make up the sender
 * card at the top, long (textarea) fields get their own quoted block, anything
 * else goes in the details list.
 */
export type FormEmailField = {
  label: string;
  value: string;
  kind?: "name" | "email" | "phone" | "long";
};

export type FormEmailBrand = {
  siteName: string;
  /** Brand colours as hex, used inline in the email. */
  primary: string;
  accent: string;
  secondary?: string;
  /** Absolute URL of a PNG/JPG logo (mail clients can't show AVIF/SVG). */
  logoUrl?: string;
};

export type FormEmailOptions = {
  /** Visitor's email: adds a "Reply to …" button. */
  replyTo?: string;
  submittedAt?: Date;
  /** IANA zone the submission time is shown in (the business's own). */
  timeZone?: string;
};

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

function formatWhen(date: Date, timeZone = "UTC"): string {
  const opts: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  };
  try {
    return date.toLocaleString("en-US", { ...opts, timeZone });
  } catch {
    return date.toLocaleString("en-US", { ...opts, timeZone: "UTC" });
  }
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

const FONT = "'Poppins','Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const INK = "#0f172a";
const MUTED = "#64748b";
const LINE = "#e2e8f0";

const eyebrow = (text: string) =>
  `<div style="font:600 11px/1.4 ${FONT};letter-spacing:0.12em;text-transform:uppercase;color:${MUTED};">${escapeHtml(text)}</div>`;

export function buildEmailHtml(
  heading: string,
  fields: FormEmailField[],
  brand: FormEmailBrand,
  options: FormEmailOptions = {}
): string {
  const { replyTo, submittedAt = new Date(), timeZone } = options;
  const filled = fields.filter((f) => f.value.trim() !== "");
  const byKind = (kind: FormEmailField["kind"]) => filled.find((f) => f.kind === kind)?.value.trim();

  const name = byKind("name");
  const email = byKind("email") || replyTo;
  const phone = byKind("phone");
  const longFields = filled.filter((f) => f.kind === "long");
  const otherFields = filled.filter((f) => !f.kind);
  const firstName = name?.split(/\s+/)[0];
  const secondary = brand.secondary || brand.accent;

  const logo = brand.logoUrl
    ? `
          <tr>
            <td align="center" style="padding:36px 32px 4px;">
              <img src="${escapeHtml(brand.logoUrl)}" width="112" alt="${escapeHtml(brand.siteName)}" style="display:block;margin:0 auto;width:112px;max-width:112px;height:auto;border:0;outline:none;text-decoration:none;" />
            </td>
          </tr>`
    : "";

  const contactLinks = [
    email
      ? `<a href="mailto:${escapeHtml(email)}" style="color:${brand.primary};text-decoration:none;">${escapeHtml(email)}</a>`
      : "",
    phone
      ? `<a href="tel:${escapeHtml(phone.replace(/[^\d+]/g, ""))}" style="color:${brand.primary};text-decoration:none;">${escapeHtml(phone)}</a>`
      : "",
  ]
    .filter(Boolean)
    .join("<br />");

  const senderCard =
    name || email || phone
      ? `
          <tr>
            <td style="padding:0 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid ${LINE};border-radius:14px;">
                <tr>
                  <td width="52" valign="middle" style="padding:18px 0 18px 18px;">
                    <div style="width:48px;height:48px;line-height:48px;border-radius:50%;background:${brand.primary};color:${brand.accent};text-align:center;font:700 17px/48px ${FONT};">${escapeHtml(initials(name || email || "?"))}</div>
                  </td>
                  <td valign="middle" style="padding:18px 18px 18px 14px;">
                    <div style="font:600 16px/1.4 ${FONT};color:${INK};">${escapeHtml(name || "Website visitor")}</div>
                    ${contactLinks ? `<div style="font:14px/1.6 ${FONT};color:${MUTED};margin-top:2px;word-break:break-word;">${contactLinks}</div>` : ""}
                  </td>
                </tr>
              </table>
            </td>
          </tr>`
      : "";

  const details = otherFields.length
    ? `
          <tr>
            <td style="padding:16px 32px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${otherFields
                .map(
                  (f, i) => `
                <tr>
                  <td style="padding:12px 0;${i ? `border-top:1px solid ${LINE};` : ""}">
                    ${eyebrow(f.label)}
                    <div style="font:15px/1.6 ${FONT};color:${INK};margin-top:4px;word-break:break-word;">${escapeHtml(f.value)}</div>
                  </td>
                </tr>`
                )
                .join("")}
              </table>
            </td>
          </tr>`
    : "";

  const longBlocks = longFields
    .map(
      (f) => `
          <tr>
            <td style="padding:24px 32px 0;">
              ${eyebrow(f.label)}
              <div style="margin-top:10px;padding:18px 20px;background:#fffdf5;border-left:3px solid ${brand.accent};border-radius:0 12px 12px 0;font:15px/1.7 ${FONT};color:${INK};white-space:pre-wrap;word-break:break-word;">${escapeHtml(f.value)}</div>
            </td>
          </tr>`
    )
    .join("");

  const buttons = email
    ? `<a href="mailto:${escapeHtml(email)}" style="display:inline-block;padding:13px 32px;border-radius:999px;background:${brand.primary};color:#ffffff;font:600 14px ${FONT};text-decoration:none;">Reply to ${escapeHtml(firstName || "sender")}</a>`
    : "";

  const intro = name
    ? `${escapeHtml(name)} reached out through the ${escapeHtml(brand.siteName)} website.`
    : `Someone reached out through the ${escapeHtml(brand.siteName)} website.`;

  // Inbox preview line; padded so clients don't pull in body text after it.
  const previewSource = longFields[0]?.value || filled.map((f) => f.value).join(" · ");
  const preview = escapeHtml(previewSource.replace(/\s+/g, " ").slice(0, 140));

  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
  </head>
  <body style="margin:0;padding:0;background:#eef2f6;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preview}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f6;">
      <tr>
        <td align="center" style="padding:40px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid ${LINE};border-radius:20px;overflow:hidden;">
          <tr>
            <td style="height:5px;line-height:5px;font-size:0;background-color:${brand.accent};background-image:linear-gradient(90deg,${brand.accent},${secondary});">&nbsp;</td>
          </tr>${logo}
          <tr>
            <td align="center" style="padding:${brand.logoUrl ? "20px" : "40px"} 32px 28px;">
              <div style="font:700 26px/1.25 ${FONT};color:${brand.primary};">${escapeHtml(heading)}</div>
              <div style="font:15px/1.6 ${FONT};color:${MUTED};margin-top:8px;">${intro}</div>
            </td>
          </tr>${senderCard}${details}${longBlocks}${
            buttons
              ? `
          <tr>
            <td align="center" style="padding:28px 28px 36px;">${buttons}</td>
          </tr>`
              : `
          <tr><td style="height:36px;line-height:36px;font-size:0;">&nbsp;</td></tr>`
          }
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
            <tr>
              <td align="center" style="padding:20px 24px 0;font:12px/1.7 ${FONT};color:${MUTED};">
                Submitted ${escapeHtml(formatWhen(submittedAt, timeZone))} via the ${escapeHtml(brand.siteName)} website.${
                  email ? `<br />Reply to this email to respond directly to ${escapeHtml(email)}.` : ""
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/** Plain-text twin of the HTML body. */
export function buildEmailText(fields: FormEmailField[]): string {
  return fields
    .filter((f) => f.value.trim() !== "")
    .map((f) => `${f.label}: ${f.value}`)
    .join("\n")
    .slice(0, 4000);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_RE.test(value);
}
