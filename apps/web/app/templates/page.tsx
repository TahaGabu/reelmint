import type { Metadata } from "next";
import Link from "next/link";

import { Icon } from "@/components/Icon";
import { LANDINGS, PRESETS } from "@/lib/presets";

export const metadata: Metadata = {
  title: "Templates",
  description: "Vertical video prompts for Shorts, Reels, anime, Hindi stories, and status clips.",
};

const TINTS: Record<string, string> = {
  motivational: "linear-gradient(135deg,#f0b429,#a3471f)",
  anime: "linear-gradient(135deg,#ff7eb6,#4b2bd6)",
  devotional: "linear-gradient(135deg,#ffb347,#7a2e0e)",
  product: "linear-gradient(135deg,#7ef0d8,#145a64)",
  facts: "linear-gradient(135deg,#6fb7ff,#1b2c7a)",
  hindi: "linear-gradient(135deg,#ffcf7e,#5c3a14)",
  status: "linear-gradient(135deg,#ffd166,#3b1d06)",
};

export default function TemplatesPage() {
  return (
    <section className="page">
      <p className="eyebrow">Start faster</p>
      <h1 className="page-title">Templates</h1>
      <p className="hero-lede">Pick a starting prompt, then change any word before you generate.</p>
      <div className="template-grid">
        {PRESETS.map((preset) => (
          <Link key={preset.id} href={`/?preset=${preset.id}`} className="template-card">
            <span className="template-art" style={{ background: TINTS[preset.id] }}>
              <Icon name="play" size={18} />
            </span>
            <span>
              <strong>{preset.label}</strong>
              <span className="muted">{preset.prompt}</span>
            </span>
          </Link>
        ))}
      </div>
      <h2 className="section-title">Made for</h2>
      <div className="topic-row">
        {LANDINGS.map((landing) => (
          <Link key={landing.slug} href={`/${landing.slug}`} className="topic">
            {landing.title}
          </Link>
        ))}
      </div>
    </section>
  );
}
