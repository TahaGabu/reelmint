import { GetStarted } from "@/components/GetStarted";
import { Studio } from "@/components/Studio";
import { presetById } from "@/lib/presets";

export default async function Home({ searchParams }: { searchParams: Promise<{ preset?: string }> }) {
  const params = await searchParams;
  const preset = presetById(params.preset);
  return (
    <GetStarted>
    <section className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="reel-hero">
        <div className="reel-hero-iris" aria-hidden="true" />
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#f0b429]">Five seconds. One gate.</p>
        <h1 className="relative mt-3 max-w-3xl text-5xl font-semibold tracking-tight sm:text-6xl">
          <span className="line-rise">Light the frame.</span>
          <span className="line-rise delay">Mint the reel.</span>
        </h1>
        <p className="relative mt-4 max-w-xl leading-7 text-[#b7c3c8]">
          ReelMint develops a single 5-second shot from your prompt with prunaai/p-video. This page and the Android app each send that shot to Replicate themselves.
        </p>
      </div>
      <div className="mt-6">
        <Studio initialPrompt={preset?.prompt ?? ""} initialAspect={preset?.aspect ?? "9:16"} />
      </div>
    </section>
    </GetStarted>
  );
}
