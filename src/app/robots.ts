import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Private pages carry noindex instead of being blocked here, because a blocked page can still be listed.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE}/sitemap.xml` };
}
