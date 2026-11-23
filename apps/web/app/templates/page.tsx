import type { Metadata } from "next";
import Link from "next/link";

import { LANDINGS, PRESETS } from "@/lib/presets";

export const metadata: Metadata = {
  title: "Templates",
  description: "Vertical video prompts for Shorts, Reels, anime, Hindi stories, and status clips.",
};

export default function TemplatesPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="text-4xl font-semibold tracking-tight">Templates</h1>
      <p className="mt-3 max-w-2xl text-[#91a9ba]">Pick a starting prompt, then change it before you render.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {PRESETS.map((preset) => (
          <Link key={preset.id} href={`/?preset=${preset.id}`} className="rounded-2xl border border-white/10 bg-[#0d1e2c]/80 p-4 hover:border-[#70e2d2]/50">
            <h2 className="text-xl font-semibold">{preset.label}</h2>
            <p className="mt-2 text-sm leading-6 text-[#91a9ba]">{preset.prompt}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-10 text-2xl font-semibold">Topic pages</h2>
      <ul className="mt-4 grid gap-3">
        {LANDINGS.map((landing) => (
          <li key={landing.slug}>
            <Link className="text-[#70e2d2]" href={`/${landing.slug}`}>
              {landing.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
