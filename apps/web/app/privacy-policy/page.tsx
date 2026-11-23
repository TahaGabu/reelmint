import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What ReelMint stores when you generate a video.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 leading-7 text-[#d5e4ee]">
      <h1 className="text-4xl font-semibold tracking-tight text-[#f3f7f8]">Privacy policy</h1>
      <p className="mt-4">ReelMint does not ask for an account, email, or phone number.</p>
      <p className="mt-4">
        The browser or Android app creates a random device id and stores it on that device. The server uses it only to count how many free clips that device has used today.
      </p>
      <p className="mt-4">
        Your prompt is sent to Replicate so the prunaai/p-video model can render the clip. Replicate processes that prompt under its own terms. The finished MP4 is saved on the machine that hosts this app.
      </p>
      <p className="mt-4">
        This app does not sell personal data. Do not put secrets, private names, or anything you would not want a video model to receive into the prompt.
      </p>
    </article>
  );
}
