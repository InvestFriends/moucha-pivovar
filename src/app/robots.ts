import type { MetadataRoute } from "next";
import { isPublic, siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  if (!isPublic) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
