import type { Metadata } from "next";

import { GetStarted } from "@/components/GetStarted";
import { Studio } from "@/components/Studio";
import { presetById } from "@/lib/presets";

export const metadata: Metadata = {
  title: { absolute: "Free AI Video Generator from Text" },
  description: "Free AI video generator from text. Type one scene and get a 5-second 1080p clip with sound for YouTube Shorts, Instagram Reels, and WhatsApp Status.",
};

export default async function Home({ searchParams }: { searchParams: Promise<{ preset?: string }> }) {
  const params = await searchParams;
  const preset = presetById(params.preset);
  return (
    <GetStarted>
      <section className="page">
        <div className="hero">
          <p className="eyebrow">Text to video · first clip on us</p>
          <h1>
            <span className="line-rise">Free AI video generator from text</span>
            <span className="line-rise delay">Type a scene. Get a 5-second film.</span>
          </h1>
          <p className="hero-lede">Cinematic 1080p clips with sound for Reels, Shorts, and Status. No account and nothing to install.</p>
        </div>
        <Studio initialPrompt={preset?.prompt ?? ""} initialAspect={preset?.aspect ?? "9:16"} />
      </section>
    </GetStarted>
  );
}
