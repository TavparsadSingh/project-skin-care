import type { MetadataRoute } from "next";
import { isPlaceholderOrigin, site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  if (isPlaceholderOrigin) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
