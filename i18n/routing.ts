import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["sr", "en"],
  defaultLocale: "sr",
  // Serbian lives at "/", English at "/en".
  localePrefix: "as-needed",
  // Always serve Serbian at "/" regardless of browser language.
  localeDetection: false,
  // The pages already emit hreflang <link>s with the production URL (lib/seo.ts);
  // the middleware's Link header would repeat them with the request host.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
