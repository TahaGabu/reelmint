import type { Metadata } from "next";

export const metadata: Metadata = { title: "About", description: "How ReelMint makes free 5-second AI videos." };

export default function AboutPage() {
  return (
    <article className="page legal">
      <p className="eyebrow">About</p>
      <h1 className="page-title">A film gate for one shot</h1>
      <p className="legal-intro">ReelMint turns a sentence into a 5-second, 1080p AI video with sound, on the web and on Android.</p>
      <section>
        <h2>How it works</h2>
        <p>You describe one shot. Your device sends that prompt to the prunaai/p-video model on Replicate, and the finished clip is saved in your library on the same device.</p>
      </section>
      <section>
        <h2>Free every day</h2>
        <p>Each device gets 3 free clips a day with no account. A clip that fails or that you cancel is not counted.</p>
      </section>
      <section>
        <h2>Safety</h2>
        <p>Sexual prompts and prompts that put minors at risk are refused before they are sent, the model's safety filter always stays on, and every clip has a Report button.</p>
      </section>
    </article>
  );
}
