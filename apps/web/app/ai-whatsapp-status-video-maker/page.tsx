import type { Metadata } from "next";

import { PresetPage } from "@/components/PresetPage";
import { landingBySlug } from "@/lib/presets";

const slug = "ai-whatsapp-status-video-maker";
const landing = landingBySlug(slug);

export const metadata: Metadata = { title: landing.title, description: landing.lede };

export default function Page() {
  return <PresetPage slug={slug} />;
}
