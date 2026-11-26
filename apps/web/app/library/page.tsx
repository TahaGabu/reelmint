import type { Metadata } from "next";

import { Library } from "@/components/Library";

export const metadata: Metadata = {
  title: "Library",
  description: "Your AI video generator clips, saved in this browser.",
  robots: { index: false, follow: false },
};

export default function LibraryPage() {
  return (
    <section className="page">
      <p className="eyebrow">Your clips</p>
      <h1 className="page-title">Library</h1>
      <Library />
    </section>
  );
}
