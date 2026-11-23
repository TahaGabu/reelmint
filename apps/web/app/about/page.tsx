import type { Metadata } from "next";

export const metadata: Metadata = { title: "About", description: "How ReelMint generates free short videos." };

export default function AboutPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 leading-7 text-[#d5e4ee]">
      <h1 className="text-4xl font-semibold tracking-tight text-[#f3f7f8]">About</h1>
      <p className="mt-4">
        ReelMint is a free front end for a 5-second text-to-video clip. The web app and the Android app both call one API. That API sends the prompt to the Replicate model prunaai/p-video, the same model used by the local shorts studio.
      </p>
      <p className="mt-4">
        The person who runs the server pays Replicate. Visitors get a small daily allowance so one busy day cannot drain the account. The model safety filter stays on, and sexual or nude prompts are refused before they are sent.
      </p>
      <p className="mt-4">
        When FFmpeg is installed on the server, the saved MP4 gets a small Made with ReelMint corner mark. The Android project lives in apps/mobile and opens the same generator.
      </p>
    </article>
  );
}
