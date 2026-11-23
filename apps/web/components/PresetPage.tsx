import { Studio } from "@/components/Studio";
import { landingBySlug, presetById } from "@/lib/presets";

export function PresetPage({ slug }: { slug: string }) {
  const landing = landingBySlug(slug);
  const preset = presetById(landing.preset);
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[#70e2d2]">Free generator</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight">{landing.title}</h1>
      <p className="mt-3 max-w-2xl leading-7 text-[#91a9ba]">{landing.lede}</p>
      <div className="mt-8">
        <Studio initialPrompt={preset?.prompt ?? ""} initialAspect={preset?.aspect ?? "9:16"} />
      </div>
    </section>
  );
}
