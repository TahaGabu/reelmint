import { Studio } from "@/components/Studio";
import { landingBySlug, presetById } from "@/lib/presets";

export function PresetPage({ slug }: { slug: string }) {
  const landing = landingBySlug(slug);
  const preset = presetById(landing.preset);
  return (
    <section className="page">
      <div className="hero">
        <p className="eyebrow">Free generator</p>
        <h1 className="page-title">{landing.title}</h1>
        <p className="hero-lede">{landing.lede}</p>
      </div>
      <Studio initialPrompt={preset?.prompt ?? ""} initialAspect={preset?.aspect ?? "9:16"} />
    </section>
  );
}
