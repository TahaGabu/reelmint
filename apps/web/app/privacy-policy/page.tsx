import type { Metadata } from "next";

import { LegalPage } from "@/components/LegalPage";
import { PRIVACY } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What this free AI video generator sends, what stays on your device, and how to delete it.",
};

export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY} />;
}
