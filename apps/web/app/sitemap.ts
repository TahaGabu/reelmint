import type { MetadataRoute } from "next";

import { siteOrigin } from "@/lib/site";
import { LANDINGS } from "@/lib/presets";

const pages: Array<{
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/templates", changeFrequency: "weekly", priority: 0.8 },
  ...LANDINGS.map((item) => ({
    path: `/${item.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  })),
  { path: "/about", changeFrequency: "monthly", priority: 0.4 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.4 },
  { path: "/content-guidelines", changeFrequency: "monthly", priority: 0.3 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin();
  return pages.map((page) => ({
    url: new URL(page.path, `${origin}/`).toString(),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
