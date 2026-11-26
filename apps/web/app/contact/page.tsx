import type { Metadata } from "next";

import { SupportButton } from "@/components/SupportButton";

export const metadata: Metadata = { title: "Support", description: "Get help with the free AI video generator or report a problem." };

export default function ContactPage() {
  const email = process.env.CONTACT_EMAIL?.trim();
  return (
    <article className="page legal">
      <p className="eyebrow">Help</p>
      <h1 className="page-title">Support</h1>
      <p className="legal-intro">Something not working, or found a clip that breaks the rules? Tell us here. We read every message.</p>
      <div className="mt-6">
        <SupportButton />
      </div>
      <section>
        <h2>Report a clip</h2>
        <p>Open the clip in your Library, or on the result screen right after it renders, and choose Report. The clip is removed from your device and the team reviews the report.</p>
      </section>
      {email ? (
        <section>
          <h2>Email</h2>
          <p>
            Write to <a href={`mailto:${email}`}>{email}</a>.
          </p>
        </section>
      ) : null}
    </article>
  );
}
