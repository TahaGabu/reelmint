import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { GUIDELINES } from "@/lib/legal";

export const metadata: Metadata = { title: "Content Guidelines", description: "What you can and cannot create with this free AI video generator." };

export default function GuidelinesPage() {
  return <LegalPage doc={GUIDELINES} />;
}
