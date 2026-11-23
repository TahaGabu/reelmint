import { Studio } from "@/components/Studio";
import { presetById } from "@/lib/presets";

export default async function Home({ searchParams }: { searchParams: Promise<{ preset?: string }> }) {
  const params = await searchParams;
  const preset = presetById(params.preset);
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[#70e2d2]">Web and Android</p>
      <h1 className="mt-2 max-w-3xl text-5xl font-semibold tracking-tight">
        One prompt.
        <span className="block text-[#70e2d2]">A 5-second video.</span>
      </h1>
      <p className="mt-3 max-w-2xl leading-7 text-[#91a9ba]">
        ReelMint uses the prunaai/p-video model on Replicate, the same video generator as the shorts studio. The Android app calls this server. A few clips are free on this device each day.
      </p>
      <div className="mt-8">
        <Studio initialPrompt={preset?.prompt ?? ""} initialAspect={preset?.aspect ?? "9:16"} />
      </div>
    </section>
  );
}
