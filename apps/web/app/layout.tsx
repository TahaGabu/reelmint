import type { Metadata, Viewport } from "next";

import { PwaRegister } from "@/components/PwaRegister";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Free AI Video Generator", template: "%s | Free AI Video Generator" },
  description: "Free AI video generator from text. Turn one prompt into a 5-second 1080p video with sound for Reels, Shorts, and Status. No account.",
  applicationName: "AI Video Generator",
  openGraph: {
    title: "Free AI Video Generator from Text",
    description: "Free AI video generator from text. Type a scene and get a 5-second 1080p video with sound.",
    siteName: "AI Video Generator",
  },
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
