import type { MetadataRoute } from "next";
import { MODULES } from "@/lib/site";

const BASE_URL = process.env.NEXUS_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

/**
 * The sitemap is generated from the module registry so it cannot drift out of
 * sync with the routes that actually exist. Priority follows the module's
 * own release priority.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const home: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  const modules: MetadataRoute.Sitemap = MODULES.map((module) => ({
    url: `${BASE_URL}${module.href}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: module.priority === "P0" ? 0.9 : module.priority === "P1" ? 0.8 : 0.6,
  }));

  return [...home, ...modules];
}
