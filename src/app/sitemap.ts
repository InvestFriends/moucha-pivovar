import type { MetadataRoute } from "next";
import { isPublic, siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return isPublic ? [{ url: `${siteUrl}/` }] : [];
}
