import type { Metadata, Viewport } from "next";

import { PwaRegister } from "@/components/PwaRegister";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ReelMint", template: "%s · ReelMint" },
  description: "Free 5-second AI videos from a text prompt. The web app and Android app share one Replicate model.",
  applicationName: "ReelMint",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#07121d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen text-[#f3f7f8] antialiased">
        <PwaRegister />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
