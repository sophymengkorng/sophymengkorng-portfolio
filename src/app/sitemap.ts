import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/**
 * Only `/`: the section routes serve the same document and declare `/` as
 * their canonical, so listing them would hand crawlers duplicates.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: new URL("/", siteConfig.url).toString(),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
