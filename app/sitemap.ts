import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

const BASE_URL = process.env.NEXUS_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/nlp", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/data-explorer", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/ml-studio", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/deep-learning", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/transformer-lab", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/gemini-lab", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/rag-studio", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/architecture", priority: 0.6, changeFrequency: "monthly" as const },
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
