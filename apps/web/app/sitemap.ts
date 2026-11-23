import type { MetadataRoute } from "next";

import { LANDINGS } from "@/lib/presets";

const paths = ["", "/templates", "/about", "/privacy-policy", "/terms", "/contact", ...LANDINGS.map((item) => `/${item.slug}`)];

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:8030").replace(/\/$/, "");
  return paths.map((path) => ({ url: `${origin}${path || "/"}`, lastModified: new Date("2026-11-23") }));
}
