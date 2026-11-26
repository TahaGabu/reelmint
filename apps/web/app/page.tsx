import { GetStarted } from "@/components/GetStarted";
import { Studio } from "@/components/Studio";
import { presetById } from "@/lib/presets";

export default async function Home({ searchParams }: { searchParams: Promise<{ preset?: string }> }) {
  const params = await searchParams;
  const preset = presetById(params.preset);
  return (
    <GetStarted>
      <section className="page">
        <div className="hero">
          <p className="eyebrow">Free AI video · first clip on us</p>
          <h1>
            <span className="line-rise">Type a scene.</span>
            <span className="line-rise delay">Get a 5-second film.</span>
          </h1>
          <p className="hero-lede">Cinematic 1080p clips with sound for Reels, Shorts, and Status. No account and nothing to install.</p>
        </div>
        <Studio initialPrompt={preset?.prompt ?? ""} initialAspect={preset?.aspect ?? "9:16"} />
      </section>
    </GetStarted>
  );
}
