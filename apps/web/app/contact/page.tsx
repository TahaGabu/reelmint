import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact", description: "How to reach the person running ReelMint." };

export default function ContactPage() {
  const email = process.env.CONTACT_EMAIL?.trim();
  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 leading-7 text-[#d5e4ee]">
      <h1 className="text-4xl font-semibold tracking-tight text-[#f3f7f8]">Contact</h1>
      {email ? (
        <p className="mt-4">
          Email <a className="text-[#70e2d2]" href={`mailto:${email}`}>{email}</a> about this generator.
        </p>
      ) : (
        <p className="mt-4">
          No public contact email is set yet. The operator can add CONTACT_EMAIL to apps/web/.env.local before publishing the site.
        </p>
      )}
    </article>
  );
}
