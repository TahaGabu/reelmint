import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { TERMS } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms of Use", description: "Rules for using this free AI video generator." };

export default function TermsPage() {
  return <LegalPage doc={TERMS} />;
}
