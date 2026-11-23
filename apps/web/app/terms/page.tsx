import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms", description: "Rules for using the free ReelMint video generator." };

export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 leading-7 text-[#d5e4ee]">
      <h1 className="text-4xl font-semibold tracking-tight text-[#f3f7f8]">Terms</h1>
      <p className="mt-4">
        ReelMint gives each device a limited number of free 5-second clips per day. The default is 3. A clip that Replicate accepts counts toward that allowance.
      </p>
      <p className="mt-4">
        Do not submit sexual content, nude content, content involving minors, or anything illegal. Those prompts are blocked, and the model safety filter stays enabled.
      </p>
      <p className="mt-4">
        Generated video can be wrong, blurry, or different from the prompt. You are responsible for how you publish it. The server may add a Made with ReelMint watermark.
      </p>
      <p className="mt-4">The service is free to open. Rendering still spends the operator Replicate account, so the daily cap can change.</p>
    </article>
  );
}
