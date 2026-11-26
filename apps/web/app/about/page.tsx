import type { Metadata } from "next";

export const metadata: Metadata = { title: "About", description: "How this free AI video generator makes 5-second videos from text." };

export default function AboutPage() {
  return (
    <article className="page legal">
      <p className="eyebrow">About</p>
      <h1 className="page-title">A film gate for one shot</h1>
      <p className="legal-intro">AI Video Generator turns a sentence into a 5-second, 1080p AI video with sound, on the web and on Android.</p>
      <section>
        <h2>How it works</h2>
        <p>You describe one shot. Your device sends that prompt to the prunaai/p-video model on Replicate, and the finished clip is saved in your library on the same device.</p>
      </section>
      <section>
        <h2>Free to start</h2>
        <p>The first clip on a device is free, with no account. After that, each clip costs 1 credit. Watching a short ad to the end earns 1 credit, and you can watch again to save more. A clip that fails or that you cancel returns the credit.</p>
      </section>
      <section>
        <h2>Safety</h2>
        <p>Sexual prompts and prompts that put minors at risk are refused before they are sent, the model's safety filter always stays on, and every clip has a Report button.</p>
      </section>
    </article>
  );
}
