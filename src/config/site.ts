export const site = {
  /**
   * Placeholder brand values. Replace each value below before launch.
   * Nothing in this object is real brand information.
   */
  name: "Skincare",
  description:
    "Skincare and beauty products for customers in India. Brand description to be supplied.",
  url: "https://example.com",
  email: "hello@example.com",
  locale: "en-IN",
  currency: "INR",
  twitterHandle: "@example",
  nav: [
    // The catalogue routes do not exist yet. Until they do, the only safe
    // destination is the homepage, so this link does not produce a 404.
    { label: "Shop", href: "/" },
  ],
} as const;

/**
 * True while the site origin is still the placeholder. Used to keep the
 * scaffold out of search indexes and to label placeholder metadata.
 */
export const isPlaceholderOrigin = site.url === "https://example.com";

export type SiteNavItem = (typeof site.nav)[number];
