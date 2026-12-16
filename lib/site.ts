/** Company contact details used across sections. */

export const PHONE = {
  display: "+381 61 1808614",
  href: "tel:+381611808614",
} as const;

export const EMAIL = "info@superecruiter.rs";
// Display city comes from messages (Common.city) so EN shows "Belgrade, Serbia".
export const CITY_SR = "Beograd";

// Same number as PHONE, used for WhatsApp and Viber.
const MESSAGING_NUMBER = "381611808614";
export const WHATSAPP_HREF = `https://wa.me/${MESSAGING_NUMBER}`;
export const VIBER_HREF = `viber://chat?number=%2B${MESSAGING_NUMBER}`;

// TODO: Instagram and Facebook URLs.
export const SOCIAL = {
  linkedin: "https://www.linkedin.com/in/vladan-teofilovic-87162621/",
  instagram: "#",
  facebook: "#",
} as const;

// TODO: confirm the production domain (used for canonical URLs, sitemap, OG).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://superecruiter.rs").replace(/\/$/, "");

/** Serbian tax ID (PIB) and company registration number (MB). */
export const COMPANY_IDS = { pib: "115027094", mb: "22106759" } as const;
